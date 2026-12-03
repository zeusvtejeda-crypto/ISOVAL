// Prueba de protección de datos de Business OS (localStorage).
// Uso: node scripts/qa-respaldo.cjs business-os   (requiere playwright)
// Verifica: datos ilegibles se conservan, restaurar valida y guarda copia, "Recuperar copia anterior",
// "Empezar en blanco" guarda copia, y cero errores JS en las 7 vistas. Sale con código 1 si falla.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || 'business-os');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); r.end(d); }); }).listen(0);
let fails = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
(async () => {
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('dialog', d => d.accept());
  const K = () => p.evaluate(() => 'vos:' + (localStorage.getItem('vos:rubro') || 'barberia') + ':db');
  const get = k => p.evaluate(k => localStorage.getItem(k), k);
  const keys = () => p.evaluate(() => Object.keys(localStorage));
  const ajustes = async () => { await p.evaluate(() => { location.hash = 'ajustes'; }); await p.waitForSelector('#bimp', { state: 'attached' }); };
  const subir = async obj => { await ajustes(); await p.setInputFiles('#bimp', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj)) }); await p.waitForTimeout(400); };

  await p.goto(url); await p.waitForTimeout(500);
  const key = await K();

  // 1. Datos ilegibles: no se pierden
  await p.evaluate(k => localStorage.setItem(k, '{"v":1,"ventas":[ROTO'), key); await p.reload(); await p.waitForTimeout(800);
  const rec = (await keys()).filter(k => k.startsWith(key + ':recuperado:'));
  ok(rec.length === 1 && (await get(rec[0])) === '{"v":1,"ventas":[ROTO', 'datos ilegibles se conservan en una copia');
  ok(JSON.parse(await get(key)).v === 1, 'la app arranca con datos válidos');

  // 2. Restaurar archivo incompleto: se rechaza sin tocar nada
  const antes = await get(key);
  await subir({ v: 1, ventas: [], cfg: {} });
  ok((await get(key)) === antes && !(await get(key + ':previo')), 'respaldo incompleto rechazado, datos intactos');
  await subir('no es json');
  ok((await get(key)) === antes, 'archivo no JSON rechazado');

  // 3. Restaurar válido: guarda copia de lo anterior
  const nuevo = JSON.parse(antes); nuevo.cfg.nombre = 'Restaurado QA'; nuevo.ventas = [];
  await subir(nuevo);
  ok(JSON.parse(await get(key)).cfg.nombre === 'Restaurado QA', 'respaldo válido restaurado');
  ok((await get(key + ':previo')) === antes, 'copia de lo anterior guardada antes de restaurar');

  // 4. Recuperar copia anterior (intercambia)
  await ajustes(); const btn = await p.$('#bprev'); ok(!!btn, 'botón "Recuperar copia anterior" visible');
  if (btn) { await btn.click(); await p.waitForTimeout(300);
    ok((await get(key)) === antes, 'copia anterior recuperada');
    ok(JSON.parse(await get(key + ':previo')).cfg.nombre === 'Restaurado QA', 'lo reemplazado queda como copia'); }

  // 5. Empezar en blanco: guarda copia
  await ajustes(); const pre = await get(key); await p.click('#rblank'); await p.waitForTimeout(300);
  ok((await get(key + ':previo')) === pre && JSON.parse(await get(key)).ventas.length === 0, '"Empezar en blanco" guarda copia antes de borrar');

  // 6. Sin errores JS en las 7 vistas
  for (const v of ['inicio', 'agenda', 'vender', 'clientes', 'gastos', 'reportes', 'ajustes']) { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(200); }
  ok(errs.length === 0, 'sin errores de consola' + (errs.length ? ': ' + errs.join(' | ') : ''));

  console.log(fails ? `FALLAS: ${fails}` : 'OK: protección de datos'); process.exitCode = fails ? 1 : 0;
  await b.close(); srv.close();
})();
