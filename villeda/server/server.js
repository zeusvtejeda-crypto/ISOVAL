'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { open } = require('./db');
const A = require('./auth');
const { Router, readBody, send } = require('./http');
const { HttpError } = require('./util');
const routesA = require('./routes-a');
const routesB = require('./routes-b');

const PUB = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

function createApp({ dbFile = process.env.VILLEDA_DB || path.join(__dirname, '..', 'data', 'villeda.db'), uploads } = {}) {
  const db = open(dbFile);
  uploads ||= dbFile === ':memory:' ? fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'villeda-up-')) : path.join(path.dirname(dbFile), 'uploads');
  fs.mkdirSync(uploads, { recursive: true });
  if (!db.get('SELECT 1 x FROM users LIMIT 1') && process.env.VILLEDA_OWNER_EMAIL && process.env.VILLEDA_OWNER_PASSWORD)
    A.createUser(db, { email: process.env.VILLEDA_OWNER_EMAIL, nombre: process.env.VILLEDA_OWNER_NAME || 'Zeus Villegas', password: process.env.VILLEDA_OWNER_PASSWORD, rol: 'owner' });

  const R = new Router();
  const { Resp } = routesA(R, { db, uploads });
  routesB(R, { db, Resp });

  const etags = new Map();
  function serveStatic(req, res, file) {
    const full = path.join(PUB, file);
    if (!full.startsWith(PUB) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) return false;
    const buf = fs.readFileSync(full); const type = TYPES[path.extname(full)] || 'application/octet-stream';
    let tag = etags.get(full + buf.length); if (!tag) { tag = '"' + crypto.createHash('sha1').update(buf).digest('hex').slice(0, 20) + '"'; etags.set(full + buf.length, tag); }
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, { ETag: tag }); res.end(); return true; }
    send(req, res, 200, buf, { 'Content-Type': type, ETag: tag, 'Cache-Control': 'no-cache' });
    return true;
  }

  const inflight = new Map();
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x'); const p = url.pathname;
    try {
      const cookies = Object.fromEntries(String(req.headers.cookie || '').split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf('='); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
      const token = cookies.vsid || (/^Bearer (.+)$/.exec(req.headers.authorization || '') || [])[1] || null;

      if (req.method === 'GET' && p === '/agenda.ics') { // suscripción de calendario (token propio, solo lectura)
        const u = A.hydrate(db.get('SELECT * FROM users WHERE feed_token=? AND activo=1', url.searchParams.get('t') || '-'));
        if (!u) return send(req, res, 404, 'No encontrado', { 'Content-Type': 'text/plain' });
        return send(req, res, 200, routesB.icsFor(db, u), { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-cache' });
      }
      if (p.startsWith('/api/')) {
        if (req.method !== 'GET' && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) throw new HttpError(403, 'Origen no permitido');
        const m = R.match(req.method, p); if (!m) throw new HttpError(404, 'Ruta no encontrada');
        const user = m.r.opts.auth === false ? null : A.userFromToken(db, token);
        if (m.r.opts.auth !== false && !user) throw new HttpError(401, 'Inicia sesión');
        const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
        let cookieHeader = null;
        const ctx = {
          db, user, token, req, params: m.params, query: Object.fromEntries(url.searchParams), ip: req.socket.remoteAddress,
          body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {},
          setCookie: (t) => { cookieHeader = t ? `vsid=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}${secure}` : `vsid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`; },
        };
        const key = user && req.method !== 'GET' ? req.headers['idempotency-key'] : null;
        const run = async () => {
          if (key) { const prev = db.get('SELECT status,response FROM idem WHERE key=? AND user_id=?', key, user.id); if (prev) return { status: prev.status, body: JSON.parse(prev.response), replay: true }; }
          let out = await m.r.handler(ctx);
          const status = out instanceof Resp ? out.status : 200; if (out instanceof Resp) out = out.body;
          if (key && out && !out.__raw) db.run('INSERT OR IGNORE INTO idem(key,user_id,status,response) VALUES(?,?,?,?)', key, user.id, status, JSON.stringify(out ?? {}));
          return { status, body: out };
        };
        let result;
        if (key) { const k = `${user.id}|${key}`; if (!inflight.has(k)) inflight.set(k, run().finally(() => setTimeout(() => inflight.delete(k), 50))); result = await inflight.get(k); }
        else result = await run();
        const h = { 'Cache-Control': 'no-store' }; if (cookieHeader) h['Set-Cookie'] = cookieHeader; if (result.replay) h['Idempotent-Replay'] = 'true';
        if (result.body?.__raw) return send(req, res, 200, result.body.__raw, { ...h, 'Content-Type': result.body.mime, 'Cache-Control': 'private, max-age=3600' });
        return send(req, res, result.status, result.body ?? {}, h);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Método no permitido');
      if (p === '/') { res.writeHead(302, { Location: '/app' }); return res.end(); }
      if (p === '/sw.js') return serveStatic(req, res, 'sw.js') || send(req, res, 404, 'No encontrado');
      if (p.startsWith('/s/') && serveStatic(req, res, p.slice(3))) return;
      if (p === '/app' || p.startsWith('/app/')) return serveStatic(req, res, 'index.html');
      return send(req, res, 404, 'No encontrado', { 'Content-Type': 'text/plain; charset=utf-8' });
    } catch (e) {
      const status = e instanceof HttpError ? e.status : (/UNIQUE|CHECK|FOREIGN|NOT NULL/.test(String(e.message)) ? 409 : 500);
      if (status === 500) console.error(e);
      send(req, res, status, { error: status === 500 ? 'Error interno' : e instanceof HttpError ? e.message : 'Dato duplicado o inválido', ...(e.extra || {}) }, { 'Cache-Control': 'no-store' });
    }
  });
  return { server, db, uploads };
}

module.exports = { createApp };
if (require.main === module) {
  const { server, db } = createApp();
  const port = +process.env.PORT || 3100;
  server.listen(port, process.env.HOST || '0.0.0.0', () => {
    const n = db.get('SELECT COUNT(*) n FROM users').n;
    console.log(`VILLEDA escuchando en http://localhost:${port}/app`);
    if (!n) console.log('Sin usuarios. Crea el dueño: VILLEDA_OWNER_EMAIL=... VILLEDA_OWNER_PASSWORD=... node server/server.js  (o: node server/cli.js owner correo contraseña)');
  });
}
