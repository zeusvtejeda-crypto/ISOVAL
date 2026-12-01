'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server/server');
const A = require('../server/auth');
const U = require('../server/util');
const { interpretar } = require('../server/captura');

let base; let app; const jars = {};
async function api(who, method, path, body, headers = {}) {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(jars[who] ? { cookie: jars[who] } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie'); if (sc) jars[who] = sc.split(';')[0];
  const txt = await r.text(); let j; try { j = JSON.parse(txt); } catch { j = txt; }
  return { s: r.status, j, h: r.headers };
}
const ok = (r, s = 200) => { assert.equal(r.s, s, JSON.stringify(r.j)); return r.j; };

test.before(async () => {
  app = createApp({ dbFile: ':memory:' });
  await new Promise((res) => app.server.listen(0, '127.0.0.1', res));
  base = `http://127.0.0.1:${app.server.address().port}`;
  const db = app.db;
  A.createUser(db, { email: 'zeus@test.mx', nombre: 'Zeus', password: 'clave-segura-1', rol: 'owner' });
  A.createUser(db, { email: 'colab@test.mx', nombre: 'Colab', password: 'clave-segura-2', rol: 'colaborador', empresas: ['isoval'] });
  A.createUser(db, { email: 'lim@test.mx', nombre: 'Limitado', password: 'clave-segura-3', rol: 'limitado' });
  ok(await api('zeus', 'POST', '/api/login', { email: 'zeus@test.mx', password: 'clave-segura-1' }));
  ok(await api('colab', 'POST', '/api/login', { email: 'colab@test.mx', password: 'clave-segura-2' }));
  ok(await api('lim', 'POST', '/api/login', { email: 'lim@test.mx', password: 'clave-segura-3' }));
});
test.after(() => app.server.close());

test('zona horaria: America/Mazatlan conserva la hora', () => {
  assert.equal(U.localToUtc('2026-12-03T10:00'), '2026-12-03T17:00:00.000Z');
  assert.equal(U.localHM(new Date('2026-12-03T17:00:00Z')), '10:00');
  assert.equal(U.localDay(new Date('2026-12-04T06:30:00Z')), '2026-12-03'); // 23:30 en Tepic
  assert.equal(U.toISO('2026-07-01T09:00:00-07:00'), '2026-07-01T16:00:00.000Z');
});

test('captura rápida interpreta fecha y empresa', () => {
  const p = interpretar('El jueves confirmar la visita de ISOVAL', '2026-12-01');
  assert.equal(p.fecha, '2026-12-03'); assert.equal(p.empresa, 'isoval'); assert.match(p.titulo, /confirmar la visita/i);
  assert.equal(interpretar('mañana a las 4 llamar a Marisol', '2026-12-01').hora, '16:00');
  assert.equal(interpretar('Gimnasio pierna hoy', '2026-12-01').categoria, 'gimnasio');
});

test('autenticación: sin sesión no hay datos', async () => {
  assert.equal((await api('anon', 'GET', '/api/dia')).s, 401);
  assert.equal((await api('anon', 'POST', '/api/login', { email: 'zeus@test.mx', password: 'mala' })).s, 401);
});

let villedaOpp; let propId; let proyectoId;
test('A. VILLEDA: prospecto → propuesta → aceptar una sola vez', async () => {
  const r = ok(await api('zeus', 'POST', '/api/oportunidades', { empresa: 'villeda', cliente: { nombre: 'Café Aurora', contacto: 'Marisol Peña', telefono: '311 555 0101' }, origen: 'Instagram', necesidad: 'Contenido y landing', servicio: 'Contenido', proxima_accion: 'Enviar propuesta', proxima_fecha: U.addDays(U.localDay(), -1) }), 201);
  villedaOpp = r.id;
  // duplicado
  const dup = await api('zeus', 'POST', '/api/oportunidades', { empresa: 'villeda', cliente: { nombre: 'cafe aurora' } });
  assert.equal(dup.s, 409); assert.equal(dup.j.duplicados.length, 1);
  propId = ok(await api('zeus', 'POST', `/api/oportunidades/${villedaOpp}/propuestas`, { titulo: '4 carruseles + landing', alcance: 'Contenido mensual y página', anticipo_pct: 50, revisiones: 2, items: [
    { descripcion: 'Carrusel', cantidad: 4, precio: 800, entregable: true }, { descripcion: 'Landing page', cantidad: 1, precio: 6000, entregable: true }] }), 201).id;
  const p = ok(await api('zeus', 'GET', `/api/propuestas/${propId}`));
  assert.equal(p.total, 9200); assert.equal(p.anticipo, 4600);
  assert.equal((await api('zeus', 'POST', `/api/propuestas/${propId}/aceptar`, {})).s, 400, 'sin confirmación explícita no acepta');
  // doble clic simultáneo (con y sin llave) + reintento
  const key = 'k-acept-1';
  const res = await Promise.all([1, 2, 3].map(() => api('zeus', 'POST', `/api/propuestas/${propId}/aceptar`, { confirmar: true }, { 'idempotency-key': key })));
  const res2 = await Promise.all([1, 2].map(() => api('zeus', 'POST', `/api/propuestas/${propId}/aceptar`, { confirmar: true })));
  for (const x of [...res, ...res2]) assert.equal(x.s, 200, JSON.stringify(x.j));
  proyectoId = res[0].j.proyecto_id;
  assert.ok([...res, ...res2].every((x) => x.j.proyecto_id === proyectoId));
  const n = app.db.get('SELECT (SELECT COUNT(*) FROM projects) p, (SELECT COUNT(*) FROM deliverables) d');
  assert.deepEqual({ ...n }, { p: 1, d: 5 });
  const proy = ok(await api('zeus', 'GET', `/api/proyectos/${proyectoId}`));
  assert.equal(proy.entregables.length, 5);
  assert.equal(ok(await api('zeus', 'GET', `/api/propuestas/${propId}/aceptada`)).items.length, 2, 'conserva la versión aceptada');
  assert.equal((await api('zeus', 'PUT', `/api/propuestas/${propId}`, { items: [{ descripcion: 'x', precio: 1 }] })).s, 409, 'la aceptada no se edita');
  const opp = ok(await api('zeus', 'GET', `/api/oportunidades/${villedaOpp}`)); assert.equal(opp.etapa, 'proyecto');
});

test('A. Vista comercial: seguimientos, anticipos y conversión (origen desconocido)', async () => {
  ok(await api('zeus', 'POST', '/api/oportunidades', { empresa: 'villeda', cliente: { nombre: 'Dental Nayar' }, servicio: 'Web' }), 201);
  const v = ok(await api('zeus', 'GET', '/api/ventas/resumen'));
  assert.equal(v.anticipos_pendientes.length, 1); assert.equal(v.anticipos_pendientes[0].anticipo_pendiente, 4600);
  assert.equal(v.sin_proxima_accion.length, 1);
  assert.ok(v.conversion.por_origen.some((o) => o.origen === 'Desconocido'));
  const e = Object.fromEntries(v.conversion.etapas.map((x) => [x.etapa, x.n])); assert.equal(e.prospecto, 2); assert.equal(e.proyecto, 1);
  const vig = ok(await api('zeus', 'POST', `/api/oportunidades`, { empresa: 'villeda', cliente: { nombre: 'Gym Titán' }, proxima_accion: 'x', proxima_fecha: U.addDays(U.localDay(), 5) }), 201);
  const pid = ok(await api('zeus', 'POST', `/api/oportunidades/${vig.id}/propuestas`, { vigencia: U.addDays(U.localDay(), 2), items: [{ descripcion: 'Logo', precio: 1000 }] }), 201).id;
  ok(await api('zeus', 'POST', `/api/propuestas/${pid}/enviada`, { confirmo: true }));
  assert.equal(ok(await api('zeus', 'GET', '/api/ventas/resumen')).propuestas_por_vencer.length, 1);
});

let isovalOpp; let isovalProj; let isovalClient;
test('B. ISOVAL: $8,000 aceptada, anticipo $3,000, adicional $1,200', async () => {
  const r = ok(await api('zeus', 'POST', '/api/oportunidades', { empresa: 'isoval', tipo: 'reparacion', cliente: { nombre: 'Familia Ochoa', telefono: '311 777 0000' }, titulo: 'Filtración en azotea', ubicacion: 'Tepic, Nay.', lat: 21.5, lng: -104.89 }), 201);
  isovalOpp = r.id; isovalClient = r.client_id;
  const pid = ok(await api('zeus', 'POST', `/api/oportunidades/${isovalOpp}/propuestas`, { titulo: 'Impermeabilizado', anticipo_pct: 40, items: [
    { descripcion: 'Impermeabilizante', categoria: 'material', cantidad: 2, precio: 1500 }, { descripcion: 'Mano de obra', categoria: 'mano_obra', precio: 4000 }, { descripcion: 'Traslado', categoria: 'traslado', precio: 1000 }] }), 201).id;
  const acc = ok(await api('zeus', 'POST', `/api/propuestas/${pid}/aceptar`, { confirmar: true })); isovalProj = acc.proyecto_id;
  assert.equal(acc.entregables, 0);
  assert.equal(ok(await api('zeus', 'GET', `/api/oportunidades/${isovalOpp}`)).etapa, 'orden');
  const p1 = ok(await api('zeus', 'POST', `/api/proyectos/${isovalProj}/pagos`, { monto: 3000, metodo: 'transferencia' }), 201); assert.equal(p1.categoria, 'anticipo');
  const ch = ok(await api('zeus', 'POST', `/api/proyectos/${isovalProj}/cambios`, { descripcion: 'Reparar bajada pluvial', importe: 1200 }), 201).id;
  let b = ok(await api('zeus', 'GET', `/api/proyectos/${isovalProj}`)).balance; assert.equal(b.saldo, 5000); assert.equal(b.cambios_pendientes, 1200);
  assert.equal((await api('zeus', 'POST', `/api/proyectos/${isovalProj}/pagos`, { monto: 9000 })).s, 409, 'no permite exceder el saldo');
  ok(await api('zeus', 'PATCH', `/api/cambios/${ch}`, { estado: 'aprobado' }));
  b = ok(await api('zeus', 'GET', `/api/proyectos/${isovalProj}`)).balance; assert.equal(b.saldo, 6200);
  assert.equal((await api('zeus', 'PATCH', `/api/cambios/${ch}`, { estado: 'rechazado' })).s, 409);
  const key = { 'idempotency-key': 'pago-final-1' };
  const pf = await Promise.all([api('zeus', 'POST', `/api/proyectos/${isovalProj}/pagos`, { monto: 6200 }, key), api('zeus', 'POST', `/api/proyectos/${isovalProj}/pagos`, { monto: 6200 }, key)]);
  assert.ok(pf.every((x) => x.s === 201));
  const f = ok(await api('zeus', 'GET', `/api/proyectos/${isovalProj}`));
  assert.equal(f.balance.saldo, 0); assert.equal(f.pagos.length, 2); assert.deepEqual(f.pagos.map((x) => x.monto), [3000, 6200]);
  assert.equal(ok(await api('zeus', 'GET', `/api/oportunidades/${isovalOpp}`)).etapa, 'cobrado');
  const ficha = ok(await api('zeus', 'GET', `/api/clientes/${isovalClient}/ficha`));
  assert.equal(ficha.saldo_por_cobrar, 0); assert.equal(ficha.pagos.length, 2); assert.equal(ficha.cambios[0].estado, 'aprobado'); assert.equal(ficha.acuerdos[0].total, 8000 - 0 + 0 || 8000);
  const fin = ok(await api('zeus', 'GET', '/api/finanzas?empresa=isoval')); assert.equal(fin.aceptado, 9200); assert.equal(fin.por_cobrar, 0); assert.equal(fin.anticipos, 3000);
});

test('C. Agenda: reprogramar la misma cita en expediente, agenda y Mi día', async () => {
  const o = ok(await api('zeus', 'POST', '/api/oportunidades', { empresa: 'isoval', tipo: 'reparacion', cliente: { nombre: 'Casa Lomas' }, titulo: 'Grieta en muro' }), 201).id;
  const hoy = U.localDay(); const manana = U.addDays(hoy, 1);
  const cid = ok(await api('zeus', 'POST', '/api/citas', { opp_id: o, titulo: 'Visita Casa Lomas', tipo: 'visita', inicio: `${hoy}T10:00`, ubicacion: 'Lomas' }), 201).id;
  assert.equal(ok(await api('zeus', 'GET', `/api/oportunidades/${o}`)).etapa, 'visita');
  let dia = ok(await api('zeus', 'GET', '/api/dia')); assert.equal(dia.citas.filter((c) => c.id === cid)[0].hora, '10:00');
  const nueva = ok(await api('zeus', 'PATCH', `/api/citas/${cid}`, { inicio: `${manana}T15:30` }));
  assert.equal(nueva.id, cid); assert.equal(nueva.hora, '15:30'); assert.equal(nueva.inicio, U.localToUtc(`${manana}T15:30`));
  dia = ok(await api('zeus', 'GET', '/api/dia')); assert.equal(dia.citas.filter((c) => c.id === cid).length, 0, 'ya no aparece hoy');
  const sem = ok(await api('zeus', 'GET', `/api/agenda?semana=${manana}`));
  const todas = sem.dias.flatMap((d) => d.citas).filter((c) => c.titulo === 'Visita Casa Lomas'); assert.equal(todas.length, 1); assert.equal(todas[0].hora, '15:30'); assert.equal(todas[0].fecha, manana);
  const exp = ok(await api('zeus', 'GET', `/api/oportunidades/${o}`)); assert.equal(exp.citas.length, 1); assert.equal(exp.citas[0].inicio_local, `${manana}T15:30`);
  assert.equal(app.db.get('SELECT COUNT(*) n FROM appointments WHERE opp_id=?', o).n, 1);
  assert.ok(exp.actividades.some((a) => /reprogramada/i.test(a.texto)));
  const ics = await (await fetch(`${base}/agenda.ics?t=${app.db.get("SELECT feed_token t FROM users WHERE email='zeus@test.mx'").t}`)).text();
  assert.match(ics, /BEGIN:VCALENDAR/); assert.match(ics, new RegExp(`DTSTART:${manana.replace(/-/g, '')}T223000Z`));
  assert.equal((await fetch(`${base}/agenda.ics?t=nope`)).status, 404);
});

test('D. Privacidad: limitado y colaborador no ven finanzas personales ni expedientes ajenos', async () => {
  const ficha = ok(await api('zeus', 'POST', '/api/movimientos', { empresa: 'personal', tipo: 'gasto', categoria: 'casa', concepto: 'Renta', monto: 8000 }), 201);
  ok(await api('zeus', 'POST', '/api/tareas', { titulo: 'Tarea personal secreta', categoria: 'personal' }), 201);
  const limUser = app.db.get("SELECT id FROM users WHERE email='lim@test.mx'").id;
  app.db.run('INSERT INTO client_access(user_id,client_id) VALUES(?,?)', limUser, isovalClient);
  for (const who of ['lim', 'colab']) for (const emp of ['personal', 'villeda']) assert.equal((await api(who, 'GET', `/api/finanzas?empresa=${emp}`)).s, 403, `${who} ${emp}`);
  assert.equal((await api('lim', 'GET', '/api/finanzas?empresa=isoval')).s, 403);
  assert.equal((await api('lim', 'POST', '/api/movimientos', { empresa: 'personal', tipo: 'gasto', monto: 1 })).s, 403);
  // limitado: ve solo su expediente
  assert.equal((await api('lim', 'GET', `/api/oportunidades/${isovalOpp}`)).s, 200);
  assert.equal((await api('lim', 'GET', `/api/oportunidades/${villedaOpp}`)).s, 404);
  assert.equal((await api('lim', 'GET', `/api/propuestas/${propId}`)).s, 404);
  assert.equal((await api('lim', 'GET', `/api/proyectos/${proyectoId}`)).s, 404);
  assert.equal((await api('lim', 'GET', `/api/clientes/${isovalClient}/ficha`)).s, 200);
  const fch = (await api('lim', 'GET', `/api/clientes/${isovalClient}/ficha`)).j; assert.equal(fch.pagos, null); assert.equal(fch.saldo_por_cobrar, null);
  const pr = (await api('lim', 'GET', `/api/proyectos/${isovalProj}`)).j; assert.equal(pr.balance, null); assert.equal(pr.pagos, null);
  assert.equal((await api('lim', 'POST', `/api/proyectos/${isovalProj}/pagos`, { monto: 1 })).s, 403);
  assert.equal((await api('lim', 'GET', '/api/oportunidades')).j.every((x) => x.client_id === isovalClient), true);
  assert.equal((await api('lim', 'GET', '/api/clientes')).j.length, 1);
  assert.equal((await api('lim', 'POST', '/api/oportunidades', { empresa: 'villeda', cliente: { nombre: 'X' } })).s, 403);
  // colaborador ISOVAL: no VILLEDA
  assert.equal((await api('colab', 'GET', `/api/oportunidades/${villedaOpp}`)).s, 404);
  assert.equal((await api('colab', 'GET', '/api/ventas/resumen')).s, 403);
  assert.equal((await api('colab', 'GET', `/api/oportunidades/${isovalOpp}`)).s, 200);
  assert.equal((await api('colab', 'GET', `/api/clientes/${isovalClient}/ficha`)).j.pagos, null);
  // Mi día no filtra datos privados
  for (const who of ['lim', 'colab']) { const d = ok(await api(who, 'GET', '/api/dia')); assert.ok(!JSON.stringify(d).includes('secreta')); assert.equal(d.por_cobrar, null); }
  assert.equal((await api('colab', 'POST', '/api/tareas', { titulo: 'x', categoria: 'gimnasio' })).s, 403);
  assert.equal((await api('colab', 'POST', '/api/citas', { titulo: 'gym', tipo: 'gimnasio', inicio: '2026-12-02T07:00' })).s, 403);
  // personal del dueño sí funciona
  assert.equal(ok(await api('zeus', 'GET', '/api/finanzas?empresa=personal')).gastos, 8000);
  // archivos ajenos
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const f = ok(await api('zeus', 'POST', '/api/archivos', { entity: 'opp', entity_id: villedaOpp, mime: 'image/png', data: png, nombre: 'solicitud' }), 201);
  assert.equal((await api('lim', 'GET', `/api/archivos/${f.id}`)).s, 404);
  assert.equal((await api('zeus', 'GET', `/api/archivos/${f.id}`)).s, 200);
  assert.equal((await api('zeus', 'POST', '/api/archivos', { entity: 'opp', entity_id: villedaOpp, mime: 'text/html', data: 'PGI+' })).s, 400);
  // asistentes con permisos
  assert.equal((await api('lim', 'POST', '/api/asistentes/ventas', { opp_id: villedaOpp })).s, 404);
  assert.equal((await api('lim', 'POST', '/api/asistentes/finanzas', { empresa: 'isoval' })).s, 403);
  // integraciones y salidas
  assert.equal((await api('lim', 'GET', '/api/asistentes/salidas?tipo=ventas')).j.length, 0);
});

test('E. Asistentes: ejecutan, guardan en el cliente/proyecto correcto y se consultan después', async () => {
  // Ventas: borrador con fecha, no se marca enviado sin confirmación
  const fecha = U.addDays(U.localDay(), 2);
  const v = ok(await api('zeus', 'POST', '/api/asistentes/ventas', { opp_id: villedaOpp, guardar: true, fecha_proxima: fecha }));
  assert.equal(v.guardado, true); assert.ok(v.resultado.mensaje.length > 20); assert.equal(v.resultado.situacion, 'anticipo_pendiente');
  assert.equal(v.conexion_faltante, process.env.AI_PROVIDER === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'GEMINI_API_KEY');
  const opp = ok(await api('zeus', 'GET', `/api/oportunidades/${villedaOpp}`));
  const borr = opp.actividades.find((a) => a.id === v.actividad_id); assert.equal(borr.estado, 'borrador'); assert.equal(opp.proxima_fecha, fecha);
  assert.equal((await api('zeus', 'POST', `/api/actividades/${v.actividad_id}/enviado`, {})).s, 400);
  ok(await api('zeus', 'POST', `/api/actividades/${v.actividad_id}/enviado`, { confirmo: true }));
  assert.equal(ok(await api('zeus', 'GET', `/api/oportunidades/${villedaOpp}`)).actividades.find((a) => a.id === v.actividad_id).estado, 'enviado');
  // Contenido: exige marca aprobada
  const cid = app.db.get('SELECT client_id c FROM opps WHERE id=?', villedaOpp).c;
  assert.equal((await api('zeus', 'POST', '/api/asistentes/contenido', { client_id: cid })).s, 409);
  ok(await api('zeus', 'PUT', `/api/marcas/${cid}`, { voz: 'Cálida y cercana. Café de especialidad local.', aprobado: true }));
  const c1 = ok(await api('zeus', 'POST', '/api/asistentes/contenido', { client_id: cid, piezas: 4 }));
  assert.equal(c1.resultado.proyecto_id, proyectoId); assert.equal(c1.resultado.piezas.length, 4); assert.ok(c1.resultado.faltantes.some((f) => /logo/i.test(f)));
  const c2 = ok(await api('zeus', 'POST', '/api/asistentes/contenido', { client_id: cid, piezas: 4 }));
  const t1 = new Set(c1.resultado.piezas.map((p) => p.tema)); assert.ok(c2.resultado.piezas.every((p) => !t1.has(p.tema)), 'no repite temas');
  const hist = ok(await api('zeus', 'GET', `/api/asistentes/salidas?tipo=contenido&project_id=${proyectoId}`)); assert.equal(hist.length, 2);
  // Web: tareas ligadas al proyecto, idempotente
  const w1 = ok(await api('zeus', 'POST', '/api/asistentes/web', { project_id: proyectoId })); assert.ok(w1.resultado.tareas_nuevas >= 4);
  const w2 = ok(await api('zeus', 'POST', '/api/asistentes/web', { project_id: proyectoId })); assert.equal(w2.resultado.tareas_nuevas, 0);
  assert.ok(ok(await api('zeus', 'GET', `/api/proyectos/${proyectoId}`)).tareas.length >= 4);
  ok(await api('zeus', 'PATCH', `/api/proyectos/${proyectoId}`, { preview_url: 'https://preview.example.com/aurora' }));
  assert.equal((await api('zeus', 'PATCH', `/api/proyectos/${proyectoId}`, { preview_url: 'javascript:alert(1)' })).s, 400);
  // Campañas: calcula solo con datos suficientes
  const camp = ok(await api('zeus', 'POST', '/api/campanas', { nombre: 'Meta Dic', inversion: 2000 }), 201).id;
  let cs = ok(await api('zeus', 'GET', '/api/campanas')); assert.equal(cs[0].costo_por_consulta, null);
  ok(await api('zeus', 'PATCH', `/api/oportunidades/${villedaOpp}`, { campana_id: camp }));
  cs = ok(await api('zeus', 'GET', '/api/campanas')); assert.equal(cs[0].consultas, 1); assert.equal(cs[0].costo_por_consulta, 2000); assert.equal(cs[0].ventas, 1); assert.equal(cs[0].costo_por_venta, 2000);
  ok(await api('zeus', 'POST', '/api/asistentes/campanas', {}));
  // Finanzas y personal
  ok(await api('zeus', 'POST', '/api/movimientos', { empresa: 'villeda', tipo: 'gasto', categoria: 'software', concepto: 'Hosting', monto: 300 }), 201);
  const fz = ok(await api('zeus', 'POST', '/api/asistentes/finanzas', { empresa: 'villeda' })).resultado;
  assert.equal(fz.aceptado, 9200); assert.equal(fz.gastos, 300); assert.equal(fz.por_cobrar, 9200);
  const fin = ok(await api('zeus', 'GET', '/api/finanzas?empresa=villeda')); assert.equal(fin.gastos, 300); assert.equal(fin.anticipos, 0);
  ok(await api('zeus', 'POST', '/api/tareas', { titulo: 'Gimnasio: pecho', categoria: 'gimnasio', fecha: U.localDay() }), 201);
  const ps = ok(await api('zeus', 'POST', '/api/asistentes/personal', {})).resultado.items;
  assert.ok(ps.some((i) => i.grupo === 'gimnasio') && ps.every((i) => i.ruta.startsWith('/app')));
  // integraciones: estado real
  const ints = ok(await api('zeus', 'GET', '/api/integraciones')); assert.equal(ints.find((i) => i.id === 'caldav').estado, 'no_conectado');
});

test('Mi día: prioridades, captura rápida y tareas', async () => {
  const hoy = U.localDay();
  const cap = ok(await api('zeus', 'POST', '/api/captura/interpretar', { texto: 'El jueves confirmar la visita de Casa Lomas' }));
  assert.ok(cap.fecha); assert.ok(cap.expedientes.some((e) => /Casa Lomas/.test(e.cliente)));
  const t = ok(await api('zeus', 'POST', '/api/tareas', { titulo: cap.titulo, fecha: cap.fecha, opp_id: cap.expedientes[0].id, prioridad: true }), 201).id;
  const d = ok(await api('zeus', 'GET', `/api/dia?fecha=${cap.fecha}`)); assert.ok(d.tareas.some((x) => x.id === t && x.ruta.includes('/exp/')));
  assert.ok(d.prioridades.length <= 3 && d.prioridades[0].marcada);
  for (let i = 0; i < 2; i++) ok(await api('zeus', 'POST', '/api/tareas', { titulo: 'P' + i, prioridad: true, fecha: hoy }), 201);
  assert.equal((await api('zeus', 'POST', '/api/tareas', { titulo: 'P4', prioridad: true })).s, 409, 'máximo 3 prioridades');
  assert.equal((await api('zeus', 'PATCH', `/api/tareas/${t}`, { prioridad: true })).s, 200);
  ok(await api('zeus', 'POST', '/api/oportunidades', { empresa: 'villeda', cliente: { nombre: 'Vencido SA' }, proxima_accion: 'Responder', proxima_fecha: U.addDays(hoy, -2) }), 201);
  const dia = ok(await api('zeus', 'GET', '/api/dia'));
  assert.ok(dia.seguimientos.some((s) => s.vencido), 'seguimientos vencidos'); assert.ok(dia.tz === 'America/Mazatlan');
  ok(await api('zeus', 'PATCH', `/api/tareas/${t}`, { hecha: true }));
  const sp = ok(await api('zeus', 'POST', `/api/seguimientos/${villedaOpp}/posponer`, { fecha: U.addDays(hoy, 4) })); assert.equal(sp.fecha, U.addDays(hoy, 4));
});

test('Etapas: reglas de aceptación y cierre', async () => {
  const o = ok(await api('zeus', 'POST', '/api/oportunidades', { empresa: 'isoval', tipo: 'reparacion', cliente: { nombre: 'Taller Pérez' } }), 201).id;
  assert.equal((await api('zeus', 'PATCH', `/api/oportunidades/${o}`, { etapa: 'orden' })).s, 400);
  assert.equal((await api('zeus', 'PATCH', `/api/oportunidades/${o}`, { etapa: 'cierre' })).s, 400, 'cierre requiere evidencia');
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  ok(await api('zeus', 'POST', '/api/archivos', { entity: 'opp', entity_id: o, mime: 'image/png', data: png, nombre: 'cierre' }), 201);
  ok(await api('zeus', 'PATCH', `/api/oportunidades/${o}`, { etapa: 'cierre' }));
  ok(await api('zeus', 'PATCH', `/api/oportunidades/${o}`, { etapa: 'perdida', motivo_perdida: 'No contestó' }));
  assert.equal(ok(await api('zeus', 'GET', `/api/oportunidades/${o}`)).etapa, 'perdida');
});
