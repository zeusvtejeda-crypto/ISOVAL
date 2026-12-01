'use strict';
// Recorridos A–E desde la interfaz, en viewport de iPhone, con datos ficticios y base en memoria.
// Requiere Playwright (npm i -D playwright && npx playwright install chromium).
const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createApp } = require('../server/server');
const A = require('../server/auth');
const U = require('../server/util');

const SHOTS = process.env.SHOTS_DIR; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const log = (m) => console.log('  ✓ ' + m);
(async () => {
  const app = createApp({ dbFile: ':memory:' }); await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  A.createUser(app.db, { email: 'zeus@test.mx', nombre: 'Zeus Villegas', password: 'clave-segura-1', rol: 'owner' });
  A.createUser(app.db, { email: 'lim@test.mx', nombre: 'Externo', password: 'clave-segura-3', rol: 'limitado' });
  const browser = await chromium.launch();
  const iphone = { ...devices['iPhone 13'], timezoneId: 'America/Mazatlan', locale: 'es-MX' };
  const ctx = await browser.newContext(iphone); const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/favicon|40[134]|409/.test(m.text()) && errors.push(m.text()));
  const shot = async (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.png` });
  const noHScroll = async (n) => { const w = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(w[0] <= w[1] + 1, `scroll horizontal en ${n}: ${w}`); };
  const text = (s) => page.locator(s).first();
  const go = async (p) => { await page.goto(base + p); await page.waitForSelector('#view h1, .login', { timeout: 8000 }); };
  const fillItem = async (k, d, q, pr, ent) => { const row = page.locator('.item').nth(k); await row.locator('[data-f=descripcion]').fill(d); await row.locator('[data-f=cantidad]').fill(String(q)); await row.locator('[data-f=precio]').fill(String(pr)); if (ent) await row.locator('[data-f=entregable]').check(); };

  // ---- Login
  await page.goto(base + '/app'); await page.waitForSelector('.login');
  await page.fill('input[name=email]', 'zeus@test.mx'); await page.fill('input[name=password]', 'clave-segura-1'); await page.click('button[type=submit]');
  await page.waitForSelector('text=Citas de hoy'); await shot('01-mi-dia-vacio'); await noHScroll('Mi día'); log('login y Mi día');

  // ---- A. VILLEDA
  await go('/app/nuevo?empresa=villeda');
  await page.fill('input[name=nombre]', 'Café Aurora'); await page.fill('input[name=contacto]', 'Marisol Peña'); await page.fill('input[name=telefono]', '311 555 0101');
  await page.selectOption('select[name=origen]', 'Instagram'); await page.fill('input[name=servicio]', 'Contenido y landing'); await page.click('button[type=submit]');
  await page.waitForURL(/\/app\/ventas\/exp\/\d+/); await page.waitForSelector('text=Café Aurora'); const oppUrl = page.url(); await shot('02-prospecto'); await noHScroll('expediente');
  // duplicado
  await go('/app/nuevo?empresa=villeda'); await page.fill('input[name=nombre]', 'cafe aurora'); await page.click('button[type=submit]'); await page.waitForSelector('text=Posible duplicado'); await shot('03-duplicado'); await page.click('text=Usar este'); await page.waitForURL(/exp\/\d+/);
  assert.equal(app.db.get('SELECT COUNT(*) n FROM clients').n, 1); log('A: prospecto + aviso de duplicado');
  await page.goto(oppUrl); await page.click('.actionbar >> text=Preparar propuesta'); await page.waitForSelector('#pe');
  await page.fill('input[name=titulo]', '4 carruseles + landing'); await fillItem(0, 'Carrusel', 4, 800, true);
  await page.click('#add'); await fillItem(1, 'Landing page', 1, 6000, true); assert.match(await text('#tot').innerText(), /9,200/); await shot('04-editor-propuesta');
  // el borrador sobrevive a una recarga (no se pierde lo capturado)
  await page.reload(); await page.waitForSelector('#pe'); assert.equal(await page.locator('.item').count(), 2); assert.equal(await page.locator('.item').nth(0).locator('[data-f=descripcion]').inputValue(), 'Carrusel');
  await page.click('button[type=submit]'); await page.waitForURL(/\/app\/propuesta\/\d+$/); await page.waitForSelector('text=Cliente aceptó');
  const propUrl = page.url(); await shot('05-propuesta');
  await page.click('.actionbar >> text=Cliente aceptó'); await page.waitForSelector('text=Confirmar aceptación'); await shot('06-confirmar');
  await page.dblclick('[data-ok]'); await page.waitForURL(/\/app\/proyecto\/\d+/); await page.waitForSelector('text=Entregables (0/5)');
  const projUrl = page.url(); await shot('07-proyecto-villeda');
  for (let i = 0; i < 3; i++) await page.evaluate(async (id) => { await fetch(`/api/propuestas/${id}/aceptar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ confirmar: true }) }); }, propUrl.split('/').pop());
  await page.reload(); await page.waitForSelector('text=Entregables (0/5)');
  assert.deepEqual({ ...app.db.get('SELECT (SELECT COUNT(*) FROM projects) p,(SELECT COUNT(*) FROM deliverables) d') }, { p: 1, d: 5 }); log('A: aceptar con doble clic + 3 reintentos → 1 proyecto, 5 entregables');
  await go('/app/ventas'); await page.waitForSelector('text=Conversión'); await shot('08-ventas'); await noHScroll('ventas'); log('A: vista comercial');

  // ---- B. ISOVAL
  await go('/app/nuevo?empresa=isoval'); await page.fill('input[name=nombre]', 'Familia Ochoa'); await page.fill('input[name=telefono]', '311 777 0000'); await page.fill('input[name=servicio]', 'Impermeabilizado de azotea'); await page.fill('input[name=ubicacion]', 'Col. Centro, Tepic');
  await page.setInputFiles('input[name=fotos]', { name: 'fuga.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') });
  await page.click('button[type=submit]'); await page.waitForURL(/\/app\/isoval\/exp\/\d+/); await page.waitForSelector('.gal img'); const isoUrl = page.url(); await shot('09-isoval-solicitud'); log('B: solicitud con foto y ubicación');
  await page.click('.actionbar >> text=Programar visita'); await page.waitForSelector('#ncf'); await page.fill('#ncf input[name=titulo]', 'Visita de evaluación'); await page.fill('#ncf input[name=fecha]', U.localDay()); await page.fill('#ncf input[name=hora]', '10:00'); await page.click('#ncf button[type=submit]');
  await page.waitForSelector('text=Reprogramar'); await page.goto(isoUrl); await page.click('.actionbar >> text=Preparar cotización'); await page.waitForSelector('#pe');
  await fillItem(0, 'Impermeabilizado completo', 1, 8000, false); await page.locator('.item').nth(0).locator('[data-f=categoria]').selectOption('mano_obra'); await page.fill('input[name=anticipo_pct]', '40'); await page.click('button[type=submit]');
  await page.waitForURL(/\/app\/propuesta\/\d+$/); await page.click('.actionbar >> text=Cliente aceptó'); await page.click('[data-ok]'); await page.waitForURL(/\/app\/proyecto\/\d+/); await page.waitForSelector('text=Registrar pago');
  await page.click('text=Registrar pago'); await page.fill('#pgf input[name=monto]', '3000'); await page.click('#pgf button[type=submit]'); await page.waitForSelector('text=anticipo');
  await page.click('[data-act=nuevo-cambio]'); await page.fill('#cf input[name=descripcion]', 'Reparar bajada pluvial'); await page.fill('#cf input[name=importe]', '1200'); await page.click('#cf button[type=submit]'); await page.waitForSelector('text=pendiente');
  assert.match(await text('#saldo').innerText(), /5,000\.00/); await shot('10-saldo-5000'); log('B: saldo $5,000 con adicional pendiente');
  await page.click('[data-act=cambio][data-e=aprobado]'); await page.waitForFunction(() => /6,200\.00/.test(document.querySelector('#saldo')?.textContent || '')); await shot('11-saldo-6200'); log('B: saldo $6,200 tras aprobar');
  await page.click('text=Registrar pago'); assert.equal(await page.inputValue('#pgf input[name=monto]'), '6200'); await page.click('#pgf button[type=submit]'); await page.waitForFunction(() => /\$0\.00/.test(document.querySelector('#saldo')?.textContent || ''));
  assert.equal(await page.locator('h2:has-text("Pagos") ~ .card:has-text("anticipo"), h2:has-text("Pagos") ~ .card:has-text("final")').count() >= 2, true); await shot('12-saldo-cero'); await noHScroll('proyecto');
  const txt = await page.locator('#view').innerText(); assert.match(txt, /3,000\.00/); assert.match(txt, /6,200\.00/); log('B: pago final → saldo $0.00 con ambos pagos');
  const cliUrl = '/app/cliente/' + app.db.get("SELECT id FROM clients WHERE nombre='Familia Ochoa'").id; await go(cliUrl); await page.waitForSelector('text=Qué se acordó'); await shot('13-ficha-cliente'); await noHScroll('ficha'); log('B: ficha de cliente');

  // ---- C. Agenda
  const tomorrow = U.addDays(U.localDay(), 1);
  await page.goto(isoUrl); await page.click('[data-act=reprog]'); await page.waitForSelector('#rpf'); await page.fill('#rpf input[name=fecha]', tomorrow); await page.fill('#rpf input[name=hora]', '15:30'); await shot('14-reprogramar'); await page.click('#rpf button[type=submit]'); await page.waitForSelector('text=15:30');
  await go('/app'); await page.waitForSelector('text=Citas de hoy'); assert.equal(await page.locator('text=Visita de evaluación').count(), 0, 'Mi día no debe mostrarla hoy');
  await go(`/app/agenda?semana=${tomorrow}`); assert.equal(await page.locator('.card:has-text("Visita de evaluación")').count(), 1); assert.match(await text('.card:has-text("Visita de evaluación")').innerText(), /15:30/); await shot('15-agenda'); await noHScroll('agenda');
  await page.reload(); assert.equal(await page.locator('.card:has-text("Visita de evaluación")').count(), 1); assert.match(await text('.card:has-text("Visita de evaluación")').innerText(), /15:30/);
  // otro dispositivo en otra zona horaria
  const tokyo = await browser.newContext({ ...devices['iPad Pro 11'], timezoneId: 'Asia/Tokyo', locale: 'es-MX' }); const p2 = await tokyo.newPage();
  await p2.goto(base + '/app'); await p2.fill('input[name=email]', 'zeus@test.mx'); await p2.fill('input[name=password]', 'clave-segura-1'); await p2.click('button[type=submit]'); await p2.waitForSelector('text=Citas de hoy');
  await p2.goto(`${base}/app/agenda?semana=${tomorrow}`); await p2.waitForSelector('.card:has-text("Visita de evaluación")'); assert.match(await p2.locator('.card:has-text("Visita de evaluación")').first().innerText(), /15:30/);
  if (SHOTS) await p2.screenshot({ path: `${SHOTS}/16-ipad-tokyo.png` }); await tokyo.close(); log('C: una sola cita, 15:30 en Mi día/agenda, persiste tras recargar y se ve igual desde otra zona horaria');

  // ---- Captura rápida
  await go('/app'); await page.click('#fab'); await page.fill('#cqt', 'El jueves confirmar la visita de Café Aurora'); await page.click('#cq1 button[type=submit]'); await page.waitForSelector('#cqf'); await shot('17-captura');
  assert.match(await page.inputValue('#cqf input[name=fecha]'), /^\d{4}-\d\d-\d\d$/); assert.ok((await page.locator('#cqf select[name=opp_id] option').count()) >= 2); const fq = await page.inputValue('#cqf input[name=fecha]'); await page.click('#cqf button[type=submit]'); await page.waitForSelector('#cqf', { state: 'detached' }); await go('/app/agenda?semana=' + fq); await page.waitForSelector('text=Confirmar la visita'); await page.click('text=Confirmar la visita'); await page.waitForURL(/\/app\/ventas\/exp\/\d+/); log('Captura rápida: fecha interpretada, expediente sugerido, guardada');
  await go('/app'); await noHScroll('Mi día con datos'); await shot('18-mi-dia');

  // ---- E. Asistentes desde la navegación normal
  await go('/app/mas'); await page.click('#view a[href="/app/asistentes"]'); await page.waitForSelector('text=Preparar seguimiento');
  await page.selectOption('#aopp', oppUrl.split('/').pop()); await page.waitForSelector('#amsg'); await shot('19-asist-ventas'); await page.click('#asave'); await page.waitForSelector('text=Guardados'); await page.waitForFunction(() => document.querySelectorAll('.card .pre').length >= 1);
  await page.goto(oppUrl); await page.waitForSelector('text=Seguimiento'); assert.ok((await page.locator('text=borrador').count()) >= 1); log('E: ventas → borrador guardado en el prospecto');
  await go('/app/asistentes/contenido'); await page.fill('textarea[name=voz]', 'Cálida y cercana. Café de especialidad.'); await page.check('input[name=aprobado]'); await page.click('#mbf button[type=submit]'); await page.waitForSelector('text=aprobada');
  await page.click('#cgen'); await page.waitForSelector('text=Orden de piezas'); await shot('20-asist-contenido'); await page.reload(); await page.waitForSelector('text=Borradores guardados'); assert.ok((await page.locator('h2:has-text("Borradores guardados") ~ .card').count()) >= 1); log('E: contenido → borrador en el proyecto');
  await go('/app/asistentes/web'); await page.click('#wgen'); await page.waitForSelector('text=Comprobaciones de entrega'); await page.reload(); await page.waitForSelector('text=Checklist de entrega'); log('E: web → requisitos y tareas del proyecto');
  await go('/app/asistentes/campanas'); await page.waitForSelector('text=Campaña'); await go('/app/asistentes/finanzas'); await page.click('[data-act=gen-fin]'); await page.waitForSelector('text=Aceptado'); await page.reload(); await page.waitForSelector('text=Resúmenes guardados'); await go('/app/asistentes/personal'); await page.waitForSelector('text=Compromisos de clientes'); await shot('21-asist-personal'); log('E: campañas, finanzas y personal');
  await go('/app/ajustes'); await page.waitForSelector('text=No conectado'); await shot('22-ajustes'); await go('/app/finanzas'); await page.waitForSelector('text=Saldos por proyecto'); await shot('23-finanzas'); log('Ajustes con estado real de integraciones y Finanzas');

  // ---- D. Privacidad desde un usuario limitado
  const lim = await browser.newContext(iphone); const p3 = await lim.newPage();
  await p3.goto(base + '/app'); await p3.fill('input[name=email]', 'lim@test.mx'); await p3.fill('input[name=password]', 'clave-segura-3'); await p3.click('button[type=submit]'); await p3.waitForSelector('text=Citas de hoy');
  const oppId = oppUrl.split('/').pop(); const personalId = app.db.run("INSERT INTO movements(empresa,tipo,categoria,concepto,monto_c,fecha,owner_user_id) VALUES('personal','gasto','casa','Renta',800000,'2026-12-01',1)").lastInsertRowid;
  const r = await p3.evaluate(async ([o, prj]) => { const g = async (u) => (await fetch(u)).status; return { fin: await g('/api/finanzas?empresa=personal'), finv: await g('/api/finanzas?empresa=villeda'), opp: await g('/api/oportunidades/' + o), proy: await g('/api/proyectos/' + prj), cli: await g('/api/clientes/1/ficha'), lista: (await (await fetch('/api/oportunidades')).json()).length }; }, [oppId, projUrl.split('/').pop()]);
  assert.deepEqual(r, { fin: 403, finv: 403, opp: 404, proy: 404, cli: 404, lista: 0 });
  await p3.goto(`${base}/app/finanzas`); await p3.waitForSelector('.err, .note, #view h1', { timeout: 5000 }); assert.equal(await p3.locator('text=Renta').count(), 0); await p3.goto(`${base}/app/ventas/exp/${oppId}`); await p3.waitForSelector('.err'); assert.equal(await p3.locator('text=Café Aurora').count(), 0);
  log('D: usuario limitado sin finanzas ni expedientes ajenos (UI y API)'); await lim.close();

  assert.deepEqual(errors, [], 'errores de consola: ' + errors.join(' | '));
  await browser.close(); app.server.close(); console.log('\nUI: todos los recorridos pasaron');
})().catch((e) => { console.error('\nFALLÓ:', e); process.exit(1); });
