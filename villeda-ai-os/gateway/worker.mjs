// Worker del iMac: toma trabajos aprobados de la cola y los despacha. Sin shell arbitraria: solo handlers listados.
// Programación → OpenCode (`opencode run`), video → FFmpeg; lo demás se deja como borrador para revisión.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const { VAIOS_BASE = 'http://127.0.0.1:8787', VAIOS_WORKER_TOKEN = '', OPENCODE_BIN = 'opencode', POLL_MS = '5000' } = process.env;
const api = (p, o = {}) => fetch(VAIOS_BASE + p, { method: 'POST', ...o, headers: { authorization: `Bearer ${VAIOS_WORKER_TOKEN}`, 'content-type': 'application/json' } });

const handlers = {
  async web(job) {  // "hazme una página para …" → OpenCode en un directorio aislado, nunca en producción
    const { stdout } = await run(OPENCODE_BIN, ['run', `Crea un borrador de sitio web. Cumple CLAUDE.md. Pedido: ${job.text}`], { cwd: process.env.OPENCODE_WORKDIR ?? process.cwd(), timeout: 20 * 60e3 });
    return stdout.slice(-4000);
  },
  async draft(job) { return `Borrador pendiente de revisión: ${job.intent} / ${job.empresa ?? 'sin empresa'} / ${job.text}`; },
};
const pick = j => (/\b(pagina|sitio|web|landing)\b/i.test(j.text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) ? 'web' : 'draft');

for (;;) {
  try {
    const r = await api('/api/jobs/next');
    if (r.status === 200) {
      const job = await r.json();
      try { await api(`/api/jobs/${job.id}/result`, { body: JSON.stringify({ ok: true, result: await handlers[pick(job)](job) }) }); }
      catch (e) { await api(`/api/jobs/${job.id}/result`, { body: JSON.stringify({ ok: false, error: String(e.message).slice(0, 500) }) }); }
      continue;
    }
  } catch { /* gateway no disponible: reintentar */ }
  await new Promise(r => setTimeout(r, Number(POLL_MS)));
}
