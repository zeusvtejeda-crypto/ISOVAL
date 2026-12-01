'use strict';
const A = require('./auth');
const D = require('./domain');
const U = require('./util');
const AI = require('./ai');
const Cap = require('./captura');
const Asist = require('./assistants');
const { citaOut } = require('./routes-a');
const { bad, notFound, forbidden, HttpError, clip, fromC, toC, localDay, localToUtc, toISO, addDays, weekStart, isDay, TZ } = U;

module.exports = function routesB(R, { db, Resp }) {
  const created = (b) => new Resp(201, b);

  /* ---------- Visibilidad de agenda ---------- */
  function citaScope(user, alias = 'a') {
    const sc = A.scope(user, `${alias}.empresa`, `${alias}.client_id`);
    if (A.isOwner(user)) return { sql: `(${sc.sql} OR (${alias}.empresa='personal' AND ${alias}.owner_user_id=?))`, params: [...sc.params, user.id] };
    return sc;
  }
  const dayBounds = (day) => [localToUtc(`${day}T00:00`), localToUtc(`${addDays(day, 1)}T00:00`)];
  function citasEntre(user, d1, d2) {
    const [a] = dayBounds(d1); const [b] = dayBounds(addDays(d2, 1));
    const sc = citaScope(user);
    return db.all(`SELECT a.*, c.nombre cliente FROM appointments a LEFT JOIN clients c ON c.id=a.client_id
      WHERE ${sc.sql} AND a.inicio>=? AND a.inicio<? AND a.estado<>'cancelada' ORDER BY a.inicio`, ...sc.params, a, b).map(citaOut);
  }
  const rutaOpp = (o) => `/app/${o.empresa === 'villeda' ? 'ventas' : 'isoval'}/exp/${o.id}`;

  /* ---------- Mi día (una sola petición) ---------- */
  R.get('/api/dia', ({ user, query }) => {
    const hoy = isDay(query.fecha) ? query.fecha : localDay();
    const citas = citasEntre(user, hoy, hoy).map((c) => ({ ...c, ruta: c.opp_id ? `/app/${c.empresa === 'villeda' ? 'ventas' : 'isoval'}/exp/${c.opp_id}` : '/app/agenda' }));
    const sc = A.scope(user, 'o.empresa', 'o.client_id');
    const seg = db.all(`SELECT o.id,o.empresa,o.titulo,o.etapa,o.proxima_accion,o.proxima_fecha,c.nombre cliente,c.telefono
      FROM opps o JOIN clients c ON c.id=o.client_id WHERE ${sc.sql} AND o.closed_at IS NULL AND o.etapa<>'perdida' AND o.proxima_fecha<=? ORDER BY o.proxima_fecha LIMIT 40`, ...sc.params, hoy)
      .map((o) => ({ ...o, vencido: o.proxima_fecha < hoy, ruta: rutaOpp(o) }));
    const sd = A.scope(user, 'pr.empresa', 'pr.client_id');
    const entregas = db.all(`SELECT d.id,d.titulo,d.fecha_entrega,d.estado,pr.id project_id,pr.empresa,c.nombre cliente
      FROM deliverables d JOIN projects pr ON pr.id=d.project_id JOIN clients c ON c.id=pr.client_id
      WHERE ${sd.sql} AND d.estado<>'entregado' AND d.fecha_entrega<=? ORDER BY d.fecha_entrega LIMIT 40`, ...sd.params, hoy)
      .map((d) => ({ ...d, vencida: d.fecha_entrega < hoy, ruta: `/app/proyecto/${d.project_id}` }));
    const tareas = db.all(`SELECT t.*, c.nombre cliente FROM tasks t LEFT JOIN clients c ON c.id=t.client_id
      WHERE t.owner_user_id=? AND t.hecha=0 AND (t.fecha IS NULL OR t.fecha<=?) ORDER BY t.prioridad DESC, t.fecha, t.hora LIMIT 60`, user.id, hoy)
      .filter((t) => t.empresa !== 'personal' || A.isOwner(user)).map((t) => ({ ...t, vencida: !!t.fecha && t.fecha < hoy, ruta: taskRoute(t) }));
    // Tres prioridades: marcadas por ti; si faltan, sugeridas por reglas (vencidos primero)
    const marcadas = tareas.filter((t) => t.prioridad).slice(0, 3).map((t) => ({ tipo: 'tarea', id: t.id, titulo: t.titulo, sub: t.cliente || t.categoria, ruta: t.ruta, marcada: true }));
    const sugeridas = [
      ...seg.filter((s) => s.vencido).map((s) => ({ tipo: 'seguimiento', id: s.id, titulo: `Responder a ${s.cliente}`, sub: s.proxima_accion || s.titulo, ruta: s.ruta })),
      ...entregas.map((e) => ({ tipo: 'entrega', id: e.id, titulo: `Entregar: ${e.titulo}`, sub: e.cliente, ruta: e.ruta })),
      ...seg.filter((s) => !s.vencido).map((s) => ({ tipo: 'seguimiento', id: s.id, titulo: `Seguimiento: ${s.cliente}`, sub: s.proxima_accion || s.titulo, ruta: s.ruta })),
    ];
    const prioridades = [...marcadas, ...sugeridas.slice(0, 3 - marcadas.length).map((s) => ({ ...s, sugerida: true }))];
    const por_cobrar = A.puedeFinanzas(user, 'villeda') || A.puedeFinanzas(user, 'isoval') ? porCobrarTotal(user) : null;
    return { hoy, tz: TZ, citas, prioridades, seguimientos: seg, entregas, tareas, por_cobrar };
  });
  function porCobrarTotal(user) {
    const sc = A.scope(user, 'pr.empresa', 'pr.client_id');
    return db.all(`SELECT pr.id,pr.empresa FROM projects pr WHERE ${sc.sql}`, ...sc.params).filter((p) => A.puedeFinanzas(user, p.empresa)).reduce((s, p) => s + D.balance(db, p.id).saldo, 0);
  }
  const taskRoute = (t) => t.ref_tipo === 'opp' ? `/app/${t.empresa === 'villeda' ? 'ventas' : 'isoval'}/exp/${t.ref_id}` : t.ref_tipo === 'proyecto' ? `/app/proyecto/${t.ref_id}` : `/app/tarea/${t.id}`;

  /* ---------- Captura rápida ---------- */
  R.post('/api/captura/interpretar', ({ user, body }) => {
    const texto = clip(body.texto, 400); if (!texto) throw bad('Escribe algo');
    const p = Cap.interpretar(texto);
    return { ...p, expedientes: Cap.sugerirExpedientes(db, user, p, A.scope), puede_personal: A.isOwner(user) };
  });

  /* ---------- Tareas ---------- */
  const taskScopeOk = (user, t) => t && t.owner_user_id === user.id;
  R.get('/api/tareas', ({ user, query }) => db.all(`SELECT * FROM tasks WHERE owner_user_id=? AND hecha=? ORDER BY COALESCE(fecha,'9999'), hora LIMIT 200`, user.id, query.hechas ? 1 : 0).filter((t) => t.empresa !== 'personal' || A.isOwner(user)));
  R.get('/api/tareas/:id', ({ user, params }) => { const t = db.get('SELECT * FROM tasks WHERE id=?', +params.id); if (!taskScopeOk(user, t)) throw notFound(); return t; });
  R.post('/api/tareas', ({ user, body }) => {
    const titulo = clip(body.titulo, 200); if (!titulo) throw bad('Título requerido');
    let empresa = body.empresa || 'villeda'; let clientId = null; let refT = null; let refId = null;
    if (body.opp_id) { const o = D.getOpp(db, user, +body.opp_id); empresa = o.empresa; clientId = o.client_id; refT = 'opp'; refId = o.id; }
    else if (body.project_id) { const p = db.get('SELECT * FROM projects WHERE id=?', +body.project_id); if (!p || !A.canClient(db, user, p.client_id)) throw notFound(); empresa = p.empresa; clientId = p.client_id; refT = 'proyecto'; refId = p.id; }
    const categoria = ['cliente', 'tec', 'personal', 'gimnasio'].includes(body.categoria) ? body.categoria : 'cliente';
    if (categoria !== 'cliente') empresa = 'personal';
    if (empresa === 'personal' && !A.isOwner(user)) throw forbidden('Sin permiso para tareas personales');
    if (empresa !== 'personal') A.assertEmpresa(user, empresa);
    if (body.fecha && !isDay(body.fecha)) throw bad('Fecha inválida');
    if (body.prioridad && db.get('SELECT COUNT(*) n FROM tasks WHERE owner_user_id=? AND hecha=0 AND prioridad=1', user.id).n >= 3) throw new HttpError(409, 'Ya tienes 3 prioridades. Quita una primero.');
    const r = db.run('INSERT INTO tasks(empresa,titulo,categoria,fecha,hora,prioridad,ref_tipo,ref_id,client_id,owner_user_id) VALUES(?,?,?,?,?,?,?,?,?,?)',
      empresa, titulo, categoria, body.fecha || null, /^\d\d:\d\d$/.test(body.hora || '') ? body.hora : null, body.prioridad ? 1 : 0, refT, refId, clientId, user.id);
    return created({ id: Number(r.lastInsertRowid) });
  });
  R.patch('/api/tareas/:id', ({ user, params, body }) => {
    const t = db.get('SELECT * FROM tasks WHERE id=?', +params.id); if (!taskScopeOk(user, t)) throw notFound();
    if ('hecha' in body) db.run('UPDATE tasks SET hecha=? WHERE id=?', body.hecha ? 1 : 0, t.id);
    if ('fecha' in body) { if (body.fecha && !isDay(body.fecha)) throw bad('Fecha inválida'); db.run('UPDATE tasks SET fecha=? WHERE id=?', body.fecha || null, t.id); }
    if ('prioridad' in body) {
      if (body.prioridad && db.get('SELECT COUNT(*) n FROM tasks WHERE owner_user_id=? AND hecha=0 AND prioridad=1 AND id<>?', user.id, t.id).n >= 3) throw new HttpError(409, 'Ya tienes 3 prioridades. Quita una primero.');
      db.run('UPDATE tasks SET prioridad=? WHERE id=?', body.prioridad ? 1 : 0, t.id);
    }
    if (body.titulo) db.run('UPDATE tasks SET titulo=? WHERE id=?', clip(body.titulo, 200), t.id);
    return { ok: true };
  });
  R.post('/api/seguimientos/:oppId/posponer', ({ user, params, body }) => {
    const o = D.getOpp(db, user, +params.oppId); const f = isDay(body.fecha) ? body.fecha : addDays(localDay(), 1);
    db.run('UPDATE opps SET proxima_fecha=? WHERE id=?', f, o.id); D.logActivity(db, { opp: o, texto: `Seguimiento pospuesto al ${f}`, user }); return { ok: true, fecha: f };
  });

  /* ---------- Citas / agenda ---------- */
  function loadCita(user, id) {
    const c = db.get('SELECT * FROM appointments WHERE id=?', id); if (!c) throw notFound('Cita no encontrada');
    if (c.empresa === 'personal') { if (!(A.isOwner(user) && c.owner_user_id === user.id)) throw notFound('Cita no encontrada'); }
    else if (c.client_id ? !A.canClient(db, user, c.client_id) : !A.empresasVisibles(user).includes(c.empresa)) throw notFound('Cita no encontrada');
    return c;
  }
  R.get('/api/agenda', ({ user, query }) => {
    const ini = isDay(query.semana) ? weekStart(query.semana) : weekStart(localDay()); const fin = addDays(ini, 6);
    const citas = citasEntre(user, ini, fin);
    const sd = A.scope(user, 'pr.empresa', 'pr.client_id');
    const entregas = db.all(`SELECT d.id,d.titulo,d.fecha_entrega fecha,pr.id project_id,c.nombre cliente FROM deliverables d JOIN projects pr ON pr.id=d.project_id JOIN clients c ON c.id=pr.client_id
      WHERE ${sd.sql} AND d.estado<>'entregado' AND d.fecha_entrega BETWEEN ? AND ?`, ...sd.params, ini, fin).map((e) => ({ ...e, ruta: `/app/proyecto/${e.project_id}` }));
    const tareas = db.all('SELECT * FROM tasks WHERE owner_user_id=? AND hecha=0 AND fecha BETWEEN ? AND ?', user.id, ini, fin).filter((t) => t.empresa !== 'personal' || A.isOwner(user)).map((t) => ({ ...t, ruta: taskRoute(t) }));
    const dias = []; for (let i = 0; i < 7; i++) { const d = addDays(ini, i); dias.push({ fecha: d, citas: citas.filter((c) => c.fecha === d), entregas: entregas.filter((e) => e.fecha === d), tareas: tareas.filter((t) => t.fecha === d) }); }
    return { desde: ini, hasta: fin, tz: TZ, dias };
  });
  R.post('/api/citas', ({ user, body }) => {
    const titulo = clip(body.titulo, 160); if (!titulo) throw bad('Título requerido');
    let empresa = body.empresa; let clientId = body.client_id ? +body.client_id : null; let oppId = null; let o = null;
    if (body.opp_id) { o = D.getOpp(db, user, +body.opp_id); empresa = o.empresa; clientId = o.client_id; oppId = o.id; }
    else if (clientId) { const c = A.canClient(db, user, clientId); if (!c) throw notFound('Cliente no encontrado'); empresa = c.empresa; }
    const tipo = ['visita', 'reunion', 'entrega', 'tec', 'gimnasio', 'personal'].includes(body.tipo) ? body.tipo : 'visita';
    if (['tec', 'gimnasio', 'personal'].includes(tipo)) empresa = 'personal';
    if (empresa === 'personal') { if (!A.isOwner(user)) throw forbidden(); } else A.assertEmpresa(user, empresa);
    const ini = toISO(String(body.inicio || ''), TZ); const dur = Math.min(Math.max(+body.duracion_min || 60, 5), 1440);
    const fin = new Date(new Date(ini).getTime() + dur * 60000).toISOString();
    return db.tx(() => {
      const r = db.run('INSERT INTO appointments(empresa,client_id,opp_id,titulo,tipo,inicio,fin,tz,ubicacion,notas,owner_user_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
        empresa, clientId, oppId, titulo, tipo, ini, fin, TZ, clip(body.ubicacion, 240), clip(body.notas, 1000), user.id);
      if (o && tipo === 'visita' && o.tipo === 'reparacion' && D.stageIdx('reparacion', o.etapa) < D.stageIdx('reparacion', 'visita')) D.setEtapa(db, o, 'visita', user);
      if (o) D.logActivity(db, { opp: o, texto: `Cita programada: ${titulo} · ${U.localDT(new Date(ini))}`, user });
      return created({ id: Number(r.lastInsertRowid) });
    });
  });
  R.get('/api/citas/:id', ({ user, params }) => citaOut(loadCita(user, +params.id)));
  // Reprogramar actualiza LA MISMA cita (expediente, agenda y Mi día leen este registro).
  R.patch('/api/citas/:id', ({ user, params, body }) => {
    const c = loadCita(user, +params.id);
    return db.tx(() => {
      let ini = c.inicio; let fin = c.fin;
      if (body.inicio) {
        const dur = body.duracion_min ? Math.min(Math.max(+body.duracion_min, 5), 1440) : Math.round((new Date(c.fin) - new Date(c.inicio)) / 60000);
        ini = toISO(String(body.inicio), c.tz); fin = new Date(new Date(ini).getTime() + dur * 60000).toISOString();
      }
      const estado = ['programada', 'realizada', 'cancelada'].includes(body.estado) ? body.estado : c.estado;
      db.run("UPDATE appointments SET inicio=?, fin=?, estado=?, titulo=COALESCE(?,titulo), ubicacion=COALESCE(?,ubicacion), updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", ini, fin, estado, clip(body.titulo, 160), 'ubicacion' in body ? clip(body.ubicacion, 240) : null, c.id);
      if (c.opp_id) {
        const o = db.get('SELECT * FROM opps WHERE id=?', c.opp_id);
        if (ini !== c.inicio) D.logActivity(db, { opp: o, texto: `Visita reprogramada: ${U.localDT(new Date(c.inicio), c.tz).replace('T', ' ')} → ${U.localDT(new Date(ini), c.tz).replace('T', ' ')}`, user });
        if (estado !== c.estado) D.logActivity(db, { opp: o, texto: `Cita ${estado}`, user });
      }
      return citaOut(db.get('SELECT * FROM appointments WHERE id=?', c.id));
    });
  });

  /* ---------- Marcas y campañas ---------- */
  R.get('/api/marcas/:clientId', ({ user, params }) => {
    if (!A.canClient(db, user, +params.clientId)) throw notFound();
    const b = db.get('SELECT * FROM brands WHERE client_id=?', +params.clientId);
    return b ? { ...b, fotos: db.all("SELECT id,nombre FROM attachments WHERE entity='brand' AND entity_id=? AND nombre<>'logo'", b.id), logo: db.get("SELECT id FROM attachments WHERE entity='brand' AND entity_id=? AND nombre='logo' ORDER BY id DESC", b.id) } : null;
  });
  R.put('/api/marcas/:clientId', ({ user, params, body }) => {
    const c = A.canClient(db, user, +params.clientId); if (!c || c.empresa !== 'villeda') throw notFound();
    const cl = db.get('SELECT nombre FROM clients WHERE id=?', c.id);
    const ex = db.get('SELECT id FROM brands WHERE client_id=?', c.id);
    if (ex) db.run('UPDATE brands SET nombre=?, voz=?, aprobado=?, notas=? WHERE id=?', clip(body.nombre, 120) || cl.nombre, clip(body.voz, 1500), body.aprobado ? 1 : 0, clip(body.notas, 1500), ex.id);
    else db.run('INSERT INTO brands(client_id,nombre,voz,aprobado,notas) VALUES(?,?,?,?,?)', c.id, clip(body.nombre, 120) || cl.nombre, clip(body.voz, 1500), body.aprobado ? 1 : 0, clip(body.notas, 1500));
    return { ok: true, id: ex?.id || Number(db.get('SELECT id FROM brands WHERE client_id=?', c.id).id) };
  });
  R.get('/api/campanas', ({ user }) => { A.assertEmpresa(user, 'villeda'); return Asist.campanas(db); });
  R.post('/api/campanas', ({ user, body }) => {
    A.assertEmpresa(user, 'villeda'); const n = clip(body.nombre, 120); if (!n) throw bad('Nombre requerido');
    const r = db.run('INSERT INTO campaigns(empresa,client_id,nombre,inversion_c,consultas_reportadas,inicio,fin) VALUES(?,?,?,?,?,?,?)', 'villeda', body.client_id ? +body.client_id : null, n, toC(body.inversion || 0), body.consultas != null && body.consultas !== '' ? Math.round(+body.consultas) : null, isDay(body.inicio) ? body.inicio : null, isDay(body.fin) ? body.fin : null);
    return created({ id: Number(r.lastInsertRowid) });
  });

  /* ---------- Asistentes ---------- */
  R.get('/api/asistentes/salidas', ({ user, query }) => {
    const sc = A.scope(user, 'o.empresa', 'o.client_id');
    const w = [sc.sql, "o.empresa<>'personal'"]; const p = [...sc.params];
    if (query.tipo) { w.push('o.tipo=?'); p.push(query.tipo); }
    if (query.client_id) { w.push('o.client_id=?'); p.push(+query.client_id); }
    if (query.project_id) { w.push('o.project_id=?'); p.push(+query.project_id); }
    if (query.opp_id) { w.push('o.opp_id=?'); p.push(+query.opp_id); }
    const rows = db.all(`SELECT o.id,o.tipo,o.titulo,o.estado,o.provider,o.client_id,o.opp_id,o.project_id,o.created_at,o.contenido FROM outputs o WHERE ${w.join(' AND ')} ORDER BY o.id DESC LIMIT 30`, ...p);
    const hist = (query.tipo === 'finanzas' && !A.puedeFinanzas(user, 'villeda') && !A.puedeFinanzas(user, 'isoval')) ? [] : rows;
    return hist.map((r) => ({ ...r, contenido: JSON.parse(r.contenido) }));
  });
  R.post('/api/asistentes/:tipo', async ({ user, params, body }) => Asist.run(db, user, params.tipo, body));
  R.post('/api/salidas/:id/estado', ({ user, params, body }) => {
    const o = db.get('SELECT * FROM outputs WHERE id=?', +params.id);
    if (!o || (o.client_id && !A.canClient(db, user, o.client_id)) || (!o.client_id && o.created_by !== user.id)) throw notFound();
    if (!['borrador', 'aprobado', 'descartado'].includes(body.estado)) throw bad('Estado inválido (publicar/enviar requiere acción manual fuera de la app)');
    db.run('UPDATE outputs SET estado=? WHERE id=?', body.estado, o.id); return { ok: true };
  });

  /* ---------- Integraciones: estado real ---------- */
  R.get('/api/integraciones', ({ user }) => {
    const ia = AI.status(); const env = process.env;
    const wa = !!(env.WHATSAPP_TOKEN || env.WHATSAPP_TOKEN_ISOVAL) && !!(env.PHONE_ID_ISOVAL || env.PHONE_ID_VILLEDA);
    return [
      { id: 'ia', nombre: 'IA (redacción)', estado: ia.conectado ? 'conectado' : 'local', detalle: ia.detalle },
      { id: 'whatsapp_copiar', nombre: 'WhatsApp: copiar / abrir chat', estado: 'conectado', detalle: 'Copia el mensaje o abre wa.me con el texto listo. Un mensaje se marca como enviado solo cuando tú lo confirmas.' },
      { id: 'whatsapp_api', nombre: 'WhatsApp Cloud API (envío automático)', estado: wa ? 'configurado' : 'no_conectado', detalle: wa ? 'Credenciales presentes en el servidor. El envío desde este panel aún no está habilitado; el bot de whatsapp-assistant responde por su cuenta.' : 'Faltan WHATSAPP_TOKEN y PHONE_ID_*. Existe el bot en /whatsapp-assistant, pero no está enlazado a este panel.' },
      { id: 'ics', nombre: 'Calendario Apple / iCloud (suscripción)', estado: 'conectado', detalle: 'Suscripción .ics de solo lectura: agrega el enlace en Calendarios de iPhone/iPad/Mac. Se actualiza solo.' },
      { id: 'caldav', nombre: 'iCloud / CalDAV bidireccional', estado: 'no_conectado', detalle: 'No implementado: los cambios hechos en Calendarios de Apple no regresan a VILLEDA.' },
      { id: 'recordatorios', nombre: 'Recordatorios y Contactos de Apple', estado: 'no_conectado', detalle: 'No hay integración con Apple Recordatorios ni Contactos.' },
      { id: 'gcal', nombre: 'Google Calendar', estado: 'no_conectado', detalle: 'No conectado desde el panel.' },
    ].map((x) => x);
  });
};

module.exports.icsFor = function icsFor(db, user) {
  const sc = A.isOwner(user) ? { sql: "(a.empresa IN ('villeda','isoval') OR (a.empresa='personal' AND a.owner_user_id=?))", params: [user.id] } : A.scope(user, 'a.empresa', 'a.client_id');
  const rows = db.all(`SELECT a.*, c.nombre cliente FROM appointments a LEFT JOIN clients c ON c.id=a.client_id WHERE ${sc.sql} AND a.estado<>'cancelada' AND a.inicio>=? ORDER BY a.inicio LIMIT 500`, ...sc.params, new Date(Date.now() - 30 * 864e5).toISOString());
  const f = (iso) => iso.replace(/[-:]/g, '').replace(/\.\d+/, '');
  const esc = (s) => String(s || '').replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VILLEDA//Agenda//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:VILLEDA', `X-WR-TIMEZONE:${TZ}`];
  for (const r of rows) L.push('BEGIN:VEVENT', `UID:cita-${r.id}@villeda`, `DTSTAMP:${f(new Date().toISOString())}`, `DTSTART:${f(r.inicio)}`, `DTEND:${f(r.fin)}`, `SUMMARY:${esc(r.titulo + (r.cliente ? ' · ' + r.cliente : ''))}`, ...(r.ubicacion ? [`LOCATION:${esc(r.ubicacion)}`] : []), `LAST-MODIFIED:${f(r.updated_at)}`, `SEQUENCE:${Math.floor((Date.parse(r.updated_at) - Date.parse(r.created_at)) / 1000)}`, 'END:VEVENT');
  L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
};
