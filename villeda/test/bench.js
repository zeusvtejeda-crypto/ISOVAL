'use strict';
// Medición con 20,000 expedientes ficticios: índices y compresión (mismas condiciones antes/después).
const { createApp } = require('../server/server');
const A = require('../server/auth'); const U = require('../server/util'); const zlib = require('node:zlib');
(async () => {
  const app = createApp({ dbFile: ':memory:' }); const db = app.db;
  A.createUser(db, { email: 'z@t.mx', nombre: 'Z', password: 'clave-segura-1', rol: 'owner' });
  const hoy = U.localDay(); db.raw.exec('BEGIN');
  const ic = db.raw.prepare('INSERT INTO clients(empresa,nombre,telefono) VALUES(?,?,?)'); const io = db.raw.prepare("INSERT INTO opps(empresa,client_id,tipo,titulo,etapa,etapa_max,proxima_accion,proxima_fecha,closed_at) VALUES(?,?,?,?,?,?,?,?,?)");
  for (let i = 1; i <= 20000; i++) { const e = i % 3 ? 'villeda' : 'isoval'; ic.run(e, 'Cliente ' + i, '311' + String(i).padStart(7, '0')); io.run(e, i, e === 'villeda' ? 'venta' : 'reparacion', 'Trabajo ' + i, e === 'villeda' ? 'seguimiento' : 'evaluacion', 1, 'Seguir', U.addDays(hoy, (i % 40) - 20), i % 5 === 0 ? '2026-01-01' : null); }
  db.raw.exec('COMMIT');
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${app.server.address().port}`;
  const lg = await fetch(base + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'z@t.mx', password: 'clave-segura-1' }) }); const ck = lg.headers.get('set-cookie').split(';')[0];
  const t = async (p, n = 30) => { const xs = []; for (let i = 0; i < n; i++) { const s = process.hrtime.bigint(); const r = await fetch(base + p, { headers: { cookie: ck } }); await r.arrayBuffer(); xs.push(Number(process.hrtime.bigint() - s) / 1e6); } xs.sort((a, b) => a - b); return xs[Math.floor(n / 2)]; };
  const paths = ['/api/dia', '/api/ventas/resumen', '/api/oportunidades?empresa=villeda&estado=abiertas&limit=100'];
  const med = async () => Object.fromEntries(await Promise.all(paths.map(async (p) => [p, +(await t(p)).toFixed(1)])).then((a) => a));
  const idx = db.all("SELECT name,sql FROM sqlite_master WHERE type='index' AND name LIKE 'ix_%' AND tbl_name IN ('opps','deliverables','appointments','tasks','proposals')");
  for (const i of idx) db.raw.exec(`DROP INDEX ${i.name}`);
  const antes = {}; for (const p of paths) antes[p] = +(await t(p)).toFixed(1);
  for (const i of idx) db.raw.exec(i.sql);
  const despues = {}; for (const p of paths) despues[p] = +(await t(p)).toFixed(1);
  console.table(paths.map((p) => ({ endpoint: p.slice(0, 55), 'sin índices (ms, mediana)': antes[p], 'con índices (ms)': despues[p] })));
  const raw = await (await fetch(base + '/api/oportunidades?empresa=villeda&estado=abiertas&limit=100', { headers: { cookie: ck, 'accept-encoding': 'identity' } })).arrayBuffer();
  console.log(`Lista de 100 prospectos: ${raw.byteLength} B sin comprimir → ${zlib.gzipSync(Buffer.from(raw)).length} B gzip`);
  const fs = require('node:fs'); let tot = 0, gz = 0; for (const f of ['app.js', 'views.js', 'boot.js', 'styles.css', 'index.html']) { const b = fs.readFileSync(__dirname + '/../public/' + f); tot += b.length; gz += zlib.gzipSync(b).length; }
  console.log(`Código del panel: ${(tot / 1024).toFixed(0)} KB → ${(gz / 1024).toFixed(0)} KB gzip, 0 dependencias, 0 fuentes externas`);
  app.server.close();
})();
