// VILLEDA AI OS gateway: API privada autenticada + cola persistente (SQLite) + bitácora.
// Escucha solo en 127.0.0.1; se expone al iPhone únicamente por Tailscale/Cloudflare Tunnel (ver docs/ARQUITECTURA.md).
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { timingSafeEqual, randomUUID } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { interpret } from './router.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const { VAIOS_TOKEN = '', VAIOS_WORKER_TOKEN = '', PORT = '8787', HOST = '127.0.0.1', DATA_DIR = join(here, 'data') } = process.env;
export function start(opts = {}) {
  const token = opts.token ?? VAIOS_TOKEN, wtoken = opts.workerToken ?? VAIOS_WORKER_TOKEN;
  if (token.length < 24 || wtoken.length < 24 || token === wtoken)
    throw new Error('Define VAIOS_TOKEN y VAIOS_WORKER_TOKEN distintos, de ≥24 caracteres (openssl rand -hex 32).');
  const dataDir = opts.dataDir ?? DATA_DIR;
  const db = new DatabaseSync(opts.dbPath ?? join(dataDir, 'queue.db'));
  db.exec(`CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, created TEXT, updated TEXT, text TEXT, intent TEXT, empresa TEXT,
    amount REAL, status TEXT, questions TEXT, attachments TEXT, result TEXT, attempts INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, ts TEXT, actor TEXT, action TEXT, job TEXT, detail TEXT);`);
  const now = () => new Date().toISOString();
  const audit = (actor, action, job, detail = '') => db.prepare('INSERT INTO audit(ts,actor,action,job,detail) VALUES(?,?,?,?,?)').run(now(), actor, action, job, detail);
  const eq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
  const hits = new Map();
  const limited = ip => { const t = Date.now(), h = (hits.get(ip) ?? []).filter(v => t - v < 60000); h.push(t); hits.set(ip, h); return h.length > 120; };
  const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  const body = req => new Promise((ok, no) => { let n = 0, b = []; req.on('data', c => { n += c.length; if (n > 12e6) { no(new Error('413')); req.destroy(); } else b.push(c); }); req.on('end', () => ok(Buffer.concat(b).toString())); });
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.css': 'text/css' };

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x'), p = url.pathname;
      if (limited(req.socket.remoteAddress)) return send(res, 429, { error: 'rate_limited' });
      if (!p.startsWith('/api/')) {            // PWA estática (sin datos sensibles; la API exige token)
        const f = normalize(p === '/' ? '/index.html' : p).replace(/^(\.\.[/\\])+/, '');
        const data = await readFile(join(here, '..', 'pwa', f)).catch(() => null);
        if (!data) return send(res, 404, { error: 'not_found' });
        res.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream', 'x-robots-tag': 'noindex, nofollow' });
        return res.end(data);
      }
      if (p === '/api/health') return send(res, 200, { ok: true });
      const bearer = (req.headers.authorization ?? '').replace(/^Bearer /, '');
      const actor = eq(bearer, token) ? 'client' : eq(bearer, wtoken) ? 'worker' : null;
      if (!actor) return send(res, 401, { error: 'unauthorized' });
      const m = req.method;

      if (p === '/api/commands' && m === 'POST' && actor === 'client') {
        const j = JSON.parse(await body(req));
        const text = String(j.text ?? '').trim().slice(0, 4000);
        if (!text) return send(res, 400, { error: 'text_required' });
        const r = interpret(text, j.empresa), id = randomUUID(), atts = [];
        for (const a of (j.attachments ?? []).slice(0, 6)) {
          const name = `${id}-${atts.length}${/^[a-z]{2,4}$/.test(a.ext ?? '') ? '.' + a.ext : ''}`;
          await mkdir(join(dataDir, 'uploads'), { recursive: true });
          await writeFile(join(dataDir, 'uploads', name), Buffer.from(String(a.b64 ?? ''), 'base64'));
          atts.push(name);
        }
        db.prepare('INSERT INTO jobs(id,created,updated,text,intent,empresa,amount,status,questions,attachments) VALUES(?,?,?,?,?,?,?,?,?,?)')
          .run(id, now(), now(), text, r.intent, r.empresa, r.amount, r.status, JSON.stringify(r.questions), JSON.stringify(atts));
        audit(actor, 'create', id, r.status);
        return send(res, 201, { id, ...r });
      }
      if (p === '/api/commands' && m === 'GET' && actor === 'client')
        return send(res, 200, db.prepare('SELECT * FROM jobs ORDER BY created DESC LIMIT 50').all());
      let mm;
      // Aclaración / aprobación desde el iPhone
      if ((mm = p.match(/^\/api\/commands\/([\w-]+)\/(approve|reject|answer)$/)) && m === 'POST' && actor === 'client') {
        const job = db.prepare('SELECT * FROM jobs WHERE id=?').get(mm[1]);
        if (!job) return send(res, 404, { error: 'not_found' });
        let status = job.status, empresa = job.empresa, amount = job.amount;
        if (mm[2] === 'reject') status = 'rejected';
        else if (mm[2] === 'answer') {
          const j = JSON.parse(await body(req)), r = interpret(`${job.text} ${j.answer ?? ''}`, j.empresa ?? job.empresa);
          ({ empresa, amount } = r); status = r.status;
          db.prepare('UPDATE jobs SET questions=? WHERE id=?').run(JSON.stringify(r.questions), job.id);
        } else if (job.status === 'awaiting_approval') status = 'queued';
        else return send(res, 409, { error: 'not_awaiting_approval' });
        db.prepare('UPDATE jobs SET status=?,empresa=?,amount=?,updated=? WHERE id=?').run(status, empresa, amount, now(), job.id);
        audit(actor, mm[2], job.id, status);
        return send(res, 200, { id: job.id, status });
      }
      // Worker (iMac): reclamar y reportar
      if (p === '/api/jobs/next' && m === 'POST' && actor === 'worker') {
        const job = db.prepare("SELECT * FROM jobs WHERE status='queued' ORDER BY created LIMIT 1").get();
        if (!job) return send(res, 204, {});
        db.prepare("UPDATE jobs SET status='running',attempts=attempts+1,updated=? WHERE id=?").run(now(), job.id);
        audit(actor, 'claim', job.id);
        return send(res, 200, job);
      }
      if ((mm = p.match(/^\/api\/jobs\/([\w-]+)\/result$/)) && m === 'POST' && actor === 'worker') {
        const j = JSON.parse(await body(req));
        db.prepare('UPDATE jobs SET status=?,result=?,updated=? WHERE id=?').run(j.ok ? 'done' : 'failed', JSON.stringify(j.result ?? j.error ?? null), now(), mm[1]);
        audit(actor, j.ok ? 'done' : 'failed', mm[1]);
        return send(res, 200, { ok: true });
      }
      if (p === '/api/audit' && m === 'GET' && actor === 'client')
        return send(res, 200, db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 100').all());
      send(res, 404, { error: 'not_found' });
    } catch (e) { send(res, e.message === '413' ? 413 : 400, { error: 'bad_request' }); }
  });
  return { server, db };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(DATA_DIR, { recursive: true });
  start().server.listen(Number(PORT), HOST, () => console.log(`VILLEDA AI OS gateway en http://${HOST}:${PORT}`));
}
