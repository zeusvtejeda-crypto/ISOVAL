// Prueba de regresión mobile first: ninguna vista de Business OS se desplaza hacia los lados.
// Uso: node scripts/qa-sin-scroll-lateral.cjs business-os   (requiere playwright)
// Revisa 320/375/390/430 px, las 7 vistas y nombres de negocio largos. Sale con código 1 si falla.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = require('path').resolve(process.argv[2] || 'business-os');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); r.end(d); }); }).listen(0);
(async () => {
  const port = srv.address().port;
  const b = await chromium.launch(); let fails = 0;
  for (const w of [320, 375, 390, 430]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(600); await p.evaluate(() => { for (const k of Object.keys(localStorage)) { try { const v = localStorage.getItem(k); if (v && v.includes('"nombre"')) localStorage.setItem(k, v.replace(/"nombre":"([^"]*)"/g, '"nombre":"$1 Supercalifragilístico Hernández de la Peña Montenegro"')); } catch {} } }); await p.reload(); await p.waitForTimeout(500);
    const views = await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-go],[href^="#"]')].map(e => (e.getAttribute('data-go') || e.getAttribute('href') || '').replace('#', '')).filter(Boolean))]);
    for (const v of ['inicio','agenda','vender','clientes','gastos','reportes','ajustes']) {
      await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        const W = innerWidth, sw = document.documentElement.scrollWidth, bw = document.body.scrollWidth;
        const off = [...document.querySelectorAll('main *, body > *')].filter(e => { const s = getComputedStyle(e); if (s.position === 'fixed' || s.display === 'none') return false; let a = e.parentElement; while (a) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') { if (a !== document.body && a !== document.documentElement) return false; } a = a.parentElement; } const b = e.getBoundingClientRect(); return b.width > 0 && b.right > W + 1; }).slice(0, 3).map(e => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')} right=${Math.round(e.getBoundingClientRect().right)}`);
        return { sw, bw, W, off };
      });
      const bad = r.sw > r.W || r.bw > r.W || r.off.length;
      if (bad) { fails++; console.log(`✗ ${w}px #${v}`, JSON.stringify(r)); }
    }
    console.log(`${w}px: 7 vistas revisadas${errs.length ? ' · errores JS: ' + errs.join(' | ') : ''}`);
    await ctx.close();
  }
  console.log(fails ? `FALLAS: ${fails}` : 'OK: sin desbordamiento lateral'); process.exitCode = fails ? 1 : 0;
  await b.close(); srv.close();
})();
