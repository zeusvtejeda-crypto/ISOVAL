'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const A = require('./auth');
const D = require('./domain');
const U = require('./util');
const { bad, notFound, forbidden, HttpError, clip, norm, digits, fromC, toC, localDay, addDays, isDay } = U;

class Resp { constructor(status, body) { this.status = status; this.body = body; } }
const created = (b) => new Resp(201, b);

module.exports = function routesA(R, { db, uploads }) {
  /* ---------- Sesión ---------- */
  R.post('/api/login', ({ body, ip, setCookie }) => {
    const t = A.login(db, body.email, body.password, ip); setCookie(t);
    return A.userFromToken(db, t) && publicUser(A.userFromToken(db, t));
  }, { auth: false });
  R.post('/api/logout', ({ token, setCookie }) => { db.run('DELETE FROM sessions WHERE token=?', token); setCookie(''); return { ok: true }; });
  R.get('/api/yo', ({ user }) => publicUser(user));
  const publicUser = (u) => ({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, empresas: A.empresasVisibles(u), personal: A.isOwner(u), finanzas: A.EMPRESAS.filter((e) => A.puedeFinanzas(u, e)), feed_token: A.isOwner(u) || u.rol === 'colaborador' ? u.feed_token : null });

  /* ---------- Clientes ---------- */
  function dupes(c, empresa, excludeId = 0) {
    const rows = db.all('SELECT id,nombre,contacto,telefono,email,empresa FROM clients WHERE empresa=? AND id<>?', empresa, excludeId);
    const n = norm(c.nombre); const tel = digits(c.telefono).slice(-10); const em = (c.email || '').toLowerCase();
    return rows.filter((r) => norm(r.nombre) === n || (tel.length >= 8 && digits(r.telefono).slice(-10) === tel) || (em && (r.email || '').toLowerCase() === em));
  }
  R.get('/api/clientes', ({ user, query }) => {
    const sc = A.scope(user, 'c.empresa', 'c.id');
    const w = [sc.sql]; const p = [...sc.params];
    if (query.empresa) { w.push('c.empresa=?'); p.push(query.empresa); }
    if (query.q) { w.push('(c.nombre LIKE ? OR c.contacto LIKE ? OR c.telefono LIKE ?)'); const q = `%${query.q}%`; p.push(q, q, q); }
    return db.all(`SELECT c.id,c.empresa,c.nombre,c.contacto,c.telefono,c.origen FROM clients c WHERE ${w.join(' AND ')} ORDER BY c.nombre LIMIT 200`, ...p);
  });
  R.post('/api/clientes', ({ user, body }) => {
    const empresa = body.empresa; A.assertEmpresa(user, empresa);
    const nombre = clip(body.nombre, 160); if (!nombre) throw bad('Nombre requerido');
    const data = { nombre, telefono: clip(body.telefono, 40), email: clip(body.email, 120) };
    const d = dupes(data, empresa);
    if (d.length && !body.forzar) throw new HttpError(409, 'Posible duplicado', { duplicados: d });
    const r = db.run('INSERT INTO clients(empresa,nombre,contacto,telefono,email,direccion,origen,notas,created_by) VALUES(?,?,?,?,?,?,?,?,?)',
      empresa, nombre, clip(body.contacto, 120), data.telefono, data.email, clip(body.direccion, 240), clip(body.origen, 60), clip(body.notas, 2000), user.id);
    return created({ id: Number(r.lastInsertRowid) });
  });
  R.get('/api/clientes/:id', ({ user, params }) => {
    if (!A.canClient(db, user, +params.id)) throw notFound('Cliente no encontrado');
    return db.get('SELECT * FROM clients WHERE id=?', +params.id);
  });
  R.patch('/api/clientes/:id', ({ user, params, body }) => {
    if (!A.canClient(db, user, +params.id)) throw notFound('Cliente no encontrado');
    for (const k of ['nombre', 'contacto', 'telefono', 'email', 'direccion', 'origen', 'notas']) if (k in body) db.run(`UPDATE clients SET ${k}=? WHERE id=?`, clip(body[k], k === 'notas' ? 2000 : 240), +params.id);
    return { ok: true };
  });

  /* ---------- Oportunidades / expedientes ---------- */
  const oppOut = (o) => ({ ...o, valor_estimado: o.valor_estimado_c == null ? null : fromC(o.valor_estimado_c), valor_estimado_c: undefined });
  R.get('/api/oportunidades', ({ user, query }) => {
    const sc = A.scope(user, 'o.empresa', 'o.client_id');
    const w = [sc.sql]; const p = [...sc.params];
    if (query.empresa) { w.push('o.empresa=?'); p.push(query.empresa); }
    if (query.tipo) { w.push('o.tipo=?'); p.push(query.tipo); }
    if (query.estado === 'abiertas') w.push('o.closed_at IS NULL AND o.etapa<>\'perdida\'');
    if (query.etapa) { w.push('o.etapa=?'); p.push(query.etapa); }
    if (query.client_id) { w.push('o.client_id=?'); p.push(+query.client_id); }
    if (query.q) { w.push('(o.titulo LIKE ? OR c.nombre LIKE ?)'); p.push(`%${query.q}%`, `%${query.q}%`); }
    const lim = Math.min(+query.limit || 100, 200); const off = Math.max(+query.offset || 0, 0);
    const rows = db.all(`SELECT o.id,o.empresa,o.tipo,o.titulo,o.etapa,o.origen,o.servicio,o.proxima_accion,o.proxima_fecha,o.client_id,o.valor_estimado_c,o.updated_at,o.closed_at,c.nombre cliente,c.telefono
      FROM opps o JOIN clients c ON c.id=o.client_id WHERE ${w.join(' AND ')} ORDER BY o.closed_at IS NOT NULL, COALESCE(o.proxima_fecha,'9999') ASC, o.updated_at DESC LIMIT ? OFFSET ?`, ...p, lim, off);
    return rows.map(oppOut);
  });
  R.post('/api/oportunidades', ({ user, body }) => {
    const empresa = body.empresa; A.assertEmpresa(user, empresa);
    const tipo = body.tipo || D.TIPOS_EMPRESA[empresa][0];
    if (!D.TIPOS_EMPRESA[empresa].includes(tipo)) throw bad(`Tipo inválido para ${empresa}`);
    return db.tx(() => {
      let clientId = body.client_id ? +body.client_id : null;
      if (clientId) { const c = A.canClient(db, user, clientId); if (!c || c.empresa !== empresa) throw notFound('Cliente no encontrado'); }
      else {
        const nc = body.cliente || {}; const nombre = clip(nc.nombre, 160); if (!nombre) throw bad('Indica el cliente o empresa');
        const d = dupes({ nombre, telefono: nc.telefono, email: nc.email }, empresa);
        if (d.length && !body.forzar) throw new HttpError(409, 'Posible duplicado', { duplicados: d });
        clientId = Number(db.run('INSERT INTO clients(empresa,nombre,contacto,telefono,email,direccion,origen,created_by) VALUES(?,?,?,?,?,?,?,?)',
          empresa, nombre, clip(nc.contacto, 120), clip(nc.telefono, 40), clip(nc.email, 120), clip(nc.direccion, 240), clip(body.origen, 60), user.id).lastInsertRowid);
      }
      const etapa = D.ETAPAS[tipo][0];
      const titulo = clip(body.titulo, 160) || clip(body.servicio, 160) || clip(body.necesidad, 160) || 'Nuevo expediente';
      const campana = body.campana_id ? +body.campana_id : null;
      const r = db.run(`INSERT INTO opps(empresa,client_id,tipo,titulo,etapa,origen,necesidad,servicio,responsable_id,proxima_accion,proxima_fecha,campana_id,valor_estimado_c,ubicacion,lat,lng)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, empresa, clientId, tipo, titulo, etapa, clip(body.origen, 60), clip(body.necesidad, 2000), clip(body.servicio, 160),
        body.responsable_id ? +body.responsable_id : user.id, clip(body.proxima_accion, 200), isDay(body.proxima_fecha) ? body.proxima_fecha : null, campana,
        body.valor_estimado != null && body.valor_estimado !== '' ? toC(body.valor_estimado) : null, clip(body.ubicacion, 240), Number.isFinite(+body.lat) && body.lat !== undefined && body.lat !== '' ? +body.lat : null, Number.isFinite(+body.lng) && body.lng !== undefined && body.lng !== '' ? +body.lng : null);
      const id = Number(r.lastInsertRowid);
      D.logActivity(db, { opp: { id, client_id: clientId, empresa }, texto: 'Expediente creado', user });
      return created({ id, client_id: clientId });
    });
  });
  R.get('/api/oportunidades/:id', ({ user, params }) => {
    const o = D.getOpp(db, user, +params.id);
    const cliente = db.get('SELECT id,nombre,contacto,telefono,email,direccion FROM clients WHERE id=?', o.client_id);
    const actividades = db.all('SELECT id,tipo,texto,estado,canal,fecha_proxima,enviado_at,created_at FROM activities WHERE opp_id=? ORDER BY id DESC LIMIT 60', o.id);
    const propuestas = db.all('SELECT id,version,estado,titulo,total_c,vigencia,grupo FROM proposals WHERE opp_id=? ORDER BY grupo,version DESC', o.id).map((p) => ({ ...p, total: fromC(p.total_c), total_c: undefined }));
    const citas = db.all("SELECT id,titulo,tipo,inicio,fin,tz,ubicacion,estado FROM appointments WHERE opp_id=? ORDER BY inicio", o.id).map(citaOut);
    const proyecto = db.get('SELECT id,nombre,estado,tipo,preview_url FROM projects WHERE opp_id=?', o.id);
    const archivos = db.all('SELECT id,nombre,mime,size,created_at FROM attachments WHERE entity=? AND entity_id=? ORDER BY id', 'opp', o.id);
    return { ...oppOut(o), cliente, actividades, propuestas, citas, proyecto, archivos, etapas: D.ETAPAS[o.tipo] };
  });
  R.patch('/api/oportunidades/:id', ({ user, params, body }) => {
    const o = D.getOpp(db, user, +params.id);
    return db.tx(() => {
      for (const k of ['titulo', 'necesidad', 'servicio', 'origen', 'proxima_accion', 'ubicacion']) if (k in body) db.run(`UPDATE opps SET ${k}=? WHERE id=?`, clip(body[k], 2000), o.id);
      if ('proxima_fecha' in body) { if (body.proxima_fecha && !isDay(body.proxima_fecha)) throw bad('Fecha inválida'); db.run('UPDATE opps SET proxima_fecha=? WHERE id=?', body.proxima_fecha || null, o.id); }
      if ('campana_id' in body) db.run('UPDATE opps SET campana_id=? WHERE id=?', body.campana_id ? +body.campana_id : null, o.id);
      if ('lat' in body) db.run('UPDATE opps SET lat=?, lng=? WHERE id=?', Number.isFinite(+body.lat) ? +body.lat : null, Number.isFinite(+body.lng) ? +body.lng : null, o.id);
      if (body.etapa && body.etapa !== o.etapa) {
        if (body.etapa === 'aceptada' || body.etapa === 'proyecto' || body.etapa === 'orden') throw bad('Esta etapa se alcanza aceptando la propuesta (acción explícita).');
        if (body.etapa === 'perdida') { db.run("UPDATE opps SET etapa='perdida', motivo_perdida=?, closed_at=? WHERE id=?", clip(body.motivo_perdida, 300) || 'Sin motivo', new Date().toISOString(), o.id); D.logActivity(db, { opp: o, texto: `Perdida: ${body.motivo_perdida || 'sin motivo'}`, user }); }
        else {
          if (body.etapa === TERM(o) && !db.get('SELECT 1 x FROM projects WHERE opp_id=?', o.id)) throw bad('Registra el cobro desde el proyecto.');
          if (body.etapa === 'cierre' && !db.get("SELECT 1 x FROM attachments WHERE entity='opp' AND entity_id=? AND nombre='cierre'", o.id) && !body.forzar) throw bad('Sube al menos una foto de evidencia de cierre.');
          D.setEtapa(db, o, body.etapa, user);
        }
      }
      db.run("UPDATE opps SET updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", o.id);
      return { ok: true };
    });
  });
  const TERM = (o) => D.TERMINAL(o.tipo);
  R.post('/api/oportunidades/:id/actividades', ({ user, params, body }) => {
    const o = D.getOpp(db, user, +params.id);
    const texto = clip(body.texto, 2000); if (!texto) throw bad('Escribe la nota');
    const id = D.logActivity(db, { opp: o, tipo: 'nota', texto, user });
    if (body.proxima_fecha && isDay(body.proxima_fecha)) db.run('UPDATE opps SET proxima_fecha=?, proxima_accion=COALESCE(?,proxima_accion) WHERE id=?', body.proxima_fecha, clip(body.proxima_accion, 200), o.id);
    return created({ id });
  });
  R.post('/api/actividades/:id/enviado', ({ user, params, body }) => {
    const a = db.get('SELECT * FROM activities WHERE id=?', +params.id);
    if (!a || !A.canClient(db, user, a.client_id)) throw notFound();
    if (body.confirmo !== true) throw bad('Confirma que ya enviaste el mensaje (confirmo: true)');
    db.run("UPDATE activities SET estado='enviado', enviado_at=? WHERE id=?", new Date().toISOString(), a.id);
    return { ok: true };
  });

  /* ---------- Vista comercial VILLEDA ---------- */
  R.get('/api/ventas/resumen', ({ user }) => {
    A.assertEmpresa(user, 'villeda');
    const hoy = localDay(); const lim = addDays(hoy, 3);
    const base = `FROM opps o JOIN clients c ON c.id=o.client_id WHERE o.empresa='villeda'`;
    const abiertas = "o.closed_at IS NULL AND o.etapa<>'perdida'";
    const sel = 'o.id,o.titulo,o.etapa,o.proxima_accion,o.proxima_fecha,o.client_id,c.nombre cliente,c.telefono';
    const seguimientos = db.all(`SELECT ${sel} ${base} AND ${abiertas} AND o.etapa IN('prospecto','seguimiento','propuesta') AND o.proxima_fecha<=? ORDER BY o.proxima_fecha`, hoy);
    const sinAccion = db.all(`SELECT ${sel} ${base} AND ${abiertas} AND o.etapa IN('prospecto','seguimiento','propuesta') AND o.proxima_fecha IS NULL ORDER BY o.updated_at`);
    const porVencer = db.all(`SELECT p.id,p.titulo,p.vigencia,p.total_c,p.opp_id,c.nombre cliente FROM proposals p JOIN clients c ON c.id=p.client_id WHERE p.empresa='villeda' AND p.estado IN('borrador','enviada') AND p.vigencia<=? ORDER BY p.vigencia`, lim)
      .map((p) => ({ ...p, total: fromC(p.total_c), total_c: undefined, vencida: p.vigencia < hoy }));
    const proys = db.all("SELECT pr.id,pr.nombre,pr.opp_id,c.nombre cliente FROM projects pr JOIN clients c ON c.id=pr.client_id WHERE pr.empresa='villeda'");
    const anticipos = []; for (const pr of proys) { const b = D.balance(db, pr.id); if (b.anticipo_pendiente > 0) anticipos.push({ ...pr, anticipo_pendiente: b.anticipo_pendiente, anticipo_requerido: b.anticipo_requerido }); }
    // Conversión por etapa (etapa_max alcanzada)
    const E = D.ETAPAS.venta;
    const g = db.all("SELECT etapa_max m, COUNT(*) n FROM opps WHERE empresa='villeda' GROUP BY etapa_max");
    const total = g.reduce((a, r) => a + r.n, 0); const cuenta = E.map((_, i) => g.filter((r) => r.m >= i).reduce((a, r) => a + r.n, 0));
    const etapas = E.map((e, i) => ({ etapa: e, n: cuenta[i], pct_total: total ? Math.round(cuenta[i] / total * 100) : 0, pct_anterior: i === 0 ? 100 : cuenta[i - 1] ? Math.round(cuenta[i] / cuenta[i - 1] * 100) : 0 }));
    const por_origen = db.all("SELECT COALESCE(origen,'Desconocido') origen, COUNT(*) prospectos, SUM(etapa_max>=?) ventas FROM opps WHERE empresa='villeda' GROUP BY 1 ORDER BY 2 DESC", E.indexOf('aceptada'));
    const perdidas = db.get("SELECT COUNT(*) n FROM opps WHERE empresa='villeda' AND etapa='perdida'").n;
    return { hoy, seguimientos, sin_proxima_accion: sinAccion, propuestas_por_vencer: porVencer, anticipos_pendientes: anticipos, conversion: { total, etapas, perdidas, por_origen } };
  });

  /* ---------- Propuestas ---------- */
  R.post('/api/oportunidades/:id/propuestas', ({ user, params, body }) => {
    const o = D.getOpp(db, user, +params.id);
    return created({ id: D.crearPropuesta(db, user, o, body) });
  });
  R.get('/api/propuestas/:id', ({ user, params }) => D.proposalOut(db, D.loadProposal(db, user, +params.id)));
  R.get('/api/propuestas/:id/texto', ({ user, params }) => {
    const p = D.loadProposal(db, user, +params.id); const o = db.get('SELECT * FROM opps WHERE id=?', p.opp_id);
    return { texto: D.textoPropuesta(db, p, o, db.get('SELECT * FROM clients WHERE id=?', p.client_id)) };
  });
  R.put('/api/propuestas/:id', ({ user, params, body }) => {
    const p = D.loadProposal(db, user, +params.id);
    if (p.estado !== 'borrador') throw new HttpError(409, 'Solo se edita un borrador. Crea una nueva versión.');
    const items = D.validItems(body.items);
    db.tx(() => {
      db.run('UPDATE proposals SET titulo=?,alcance=?,anticipo_pct=?,revisiones=?,vigencia=? WHERE id=?', clip(body.titulo, 160) || p.titulo, clip(body.alcance, 4000), Number(body.anticipo_pct ?? p.anticipo_pct), Math.round(Number(body.revisiones ?? p.revisiones)), clip(body.vigencia, 10) || p.vigencia, p.id);
      D.writeItems(db, p.id, items);
    });
    return { ok: true };
  });
  R.post('/api/propuestas/:id/version', ({ user, params, body }) => {
    const p = D.loadProposal(db, user, +params.id);
    if (p.estado === 'aceptada') throw new HttpError(409, 'La versión aceptada se conserva sin cambios.');
    return db.tx(() => {
      const last = db.get('SELECT MAX(version) v FROM proposals WHERE grupo=?', p.grupo).v;
      const r = db.run('INSERT INTO proposals(empresa,opp_id,client_id,grupo,version,titulo,alcance,anticipo_pct,revisiones,vigencia) VALUES(?,?,?,?,?,?,?,?,?,?)',
        p.empresa, p.opp_id, p.client_id, p.grupo, last + 1, p.titulo, p.alcance, p.anticipo_pct, p.revisiones, clip(body.vigencia, 10) || addDays(localDay(), 15));
      const id = Number(r.lastInsertRowid);
      D.writeItems(db, id, D.proposalItems(db, p.id).map((i) => ({ ...i })));
      db.run("UPDATE proposals SET estado='reemplazada' WHERE id=? AND estado IN('borrador','enviada','rechazada')", p.id);
      return created({ id });
    });
  });
  R.post('/api/propuestas/:id/enviada', ({ user, params, body }) => {
    const p = D.loadProposal(db, user, +params.id);
    if (body.confirmo !== true) throw bad('Confirma que ya la compartiste con el cliente (confirmo: true)');
    if (!['borrador', 'enviada'].includes(p.estado)) throw new HttpError(409, `La propuesta está ${p.estado}`);
    db.run("UPDATE proposals SET estado='enviada', enviada_at=COALESCE(enviada_at,?) WHERE id=?", new Date().toISOString(), p.id);
    return { ok: true };
  });
  R.post('/api/propuestas/:id/rechazar', ({ user, params }) => {
    const p = D.loadProposal(db, user, +params.id);
    if (p.estado === 'aceptada') throw new HttpError(409, 'Ya fue aceptada');
    db.run("UPDATE proposals SET estado='rechazada' WHERE id=?", p.id); return { ok: true };
  });
  R.post('/api/propuestas/:id/aceptar', ({ user, params, body }) => D.aceptarPropuesta(db, user, +params.id, body));
  R.get('/api/propuestas/:id/aceptada', ({ user, params }) => {
    const p = D.loadProposal(db, user, +params.id); if (!p.snapshot) throw notFound('Aún no se acepta');
    return JSON.parse(p.snapshot);
  });

  /* ---------- Proyectos, entregables, cambios y pagos ---------- */
  function loadProject(user, id) {
    const p = db.get('SELECT * FROM projects WHERE id=?', id);
    if (!p || !A.canClient(db, user, p.client_id)) throw notFound('Proyecto no encontrado'); return p;
  }
  const wrapP = (fn) => fn;
  R.get('/api/proyectos', wrapP(({ user, query }) => {
    const sc = A.scope(user, 'pr.empresa', 'pr.client_id');
    const w = [sc.sql]; const p = [...sc.params]; if (query.empresa) { w.push('pr.empresa=?'); p.push(query.empresa); }
    return db.all(`SELECT pr.id,pr.empresa,pr.nombre,pr.tipo,pr.estado,pr.client_id,c.nombre cliente,
      (SELECT COUNT(*) FROM deliverables d WHERE d.project_id=pr.id) entregables,
      (SELECT COUNT(*) FROM deliverables d WHERE d.project_id=pr.id AND d.estado='entregado') entregados
      FROM projects pr JOIN clients c ON c.id=pr.client_id WHERE ${w.join(' AND ')} ORDER BY pr.id DESC LIMIT 100`, ...p);
  }));
  R.get('/api/proyectos/:id', wrapP(({ user, params }) => {
    const pr = loadProject(user, +params.id);
    const fin = A.puedeFinanzas(user, pr.empresa);
    return {
      ...pr, cliente: db.get('SELECT id,nombre FROM clients WHERE id=?', pr.client_id),
      entregables: db.all('SELECT * FROM deliverables WHERE project_id=? ORDER BY item_id,n', pr.id),
      cambios: db.all('SELECT id,descripcion,importe_c,fecha,estado,resuelto_at FROM change_orders WHERE project_id=? ORDER BY id', pr.id).map((c) => ({ ...c, importe: fromC(c.importe_c), importe_c: undefined })),
      pagos: fin ? db.all("SELECT id,categoria,concepto,monto_c,fecha,metodo FROM movements WHERE project_id=? AND tipo='ingreso' ORDER BY fecha,id", pr.id).map((m) => ({ ...m, monto: fromC(m.monto_c), monto_c: undefined })) : null,
      balance: fin ? D.publicBalance(D.balance(db, pr.id)) : null,
      propuesta: D.proposalOut(db, db.get('SELECT * FROM proposals WHERE id=?', pr.proposal_id)),
      tareas: db.all("SELECT id,titulo,hecha,fecha FROM tasks WHERE ref_tipo='proyecto' AND ref_id=? AND owner_user_id=? ORDER BY id", pr.id, user.id),
    };
  }));
  R.patch('/api/proyectos/:id', wrapP(({ user, params, body }) => {
    const pr = loadProject(user, +params.id);
    if ('preview_url' in body) { const u = clip(body.preview_url, 300); if (u && !/^https?:\/\//i.test(u)) throw bad('La vista previa debe iniciar con http(s)://'); db.run('UPDATE projects SET preview_url=? WHERE id=?', u, pr.id); }
    if (body.estado) db.run('UPDATE projects SET estado=? WHERE id=?', clip(body.estado, 30), pr.id);
    return { ok: true };
  }));
  R.patch('/api/entregables/:id', ({ user, params, body }) => {
    const d = db.get('SELECT d.*, pr.client_id FROM deliverables d JOIN projects pr ON pr.id=d.project_id WHERE d.id=?', +params.id);
    if (!d || !A.canClient(db, user, d.client_id)) throw notFound();
    if ('fecha_entrega' in body) { if (body.fecha_entrega && !isDay(body.fecha_entrega)) throw bad('Fecha inválida'); db.run('UPDATE deliverables SET fecha_entrega=? WHERE id=?', body.fecha_entrega || null, d.id); }
    if (body.estado) { if (!['pendiente', 'en_proceso', 'entregado'].includes(body.estado)) throw bad('Estado inválido'); db.run('UPDATE deliverables SET estado=?, entregado_at=? WHERE id=?', body.estado, body.estado === 'entregado' ? new Date().toISOString() : null, d.id); }
    return { ok: true };
  });
  R.post('/api/proyectos/:id/cambios', wrapP(({ user, params, body }) => {
    const pr = loadProject(user, +params.id);
    if (!A.puedeFinanzas(user, pr.empresa)) throw forbidden();
    const desc = clip(body.descripcion, 300); if (!desc) throw bad('Describe el cambio');
    const imp = toC(body.importe);
    const r = db.run('INSERT INTO change_orders(project_id,descripcion,importe_c,fecha,created_by) VALUES(?,?,?,?,?)', pr.id, desc, imp, isDay(body.fecha) ? body.fecha : localDay(), user.id);
    D.logActivity(db, { opp: db.get('SELECT * FROM opps WHERE id=?', pr.opp_id), texto: `Cambio de alcance propuesto: ${desc} (${fromC(imp)} MXN) — pendiente de aprobación`, user });
    return created({ id: Number(r.lastInsertRowid) });
  }));
  R.patch('/api/cambios/:id', ({ user, params, body }) => {
    const c = db.get('SELECT c.*, pr.client_id, pr.empresa, pr.opp_id FROM change_orders c JOIN projects pr ON pr.id=c.project_id WHERE c.id=?', +params.id);
    if (!c || !A.canClient(db, user, c.client_id)) throw notFound();
    if (!A.puedeFinanzas(user, c.empresa)) throw forbidden();
    if (!['aprobado', 'rechazado'].includes(body.estado)) throw bad('Estado inválido');
    if (c.estado !== 'pendiente') throw new HttpError(409, `El cambio ya está ${c.estado}`);
    db.tx(() => {
      db.run('UPDATE change_orders SET estado=?, resuelto_at=? WHERE id=?', body.estado, new Date().toISOString(), c.id);
      D.logActivity(db, { opp: db.get('SELECT * FROM opps WHERE id=?', c.opp_id), texto: `Cambio ${body.estado}: ${c.descripcion} (${fromC(c.importe_c)} MXN)`, user });
    });
    return { ok: true, balance: D.publicBalance(D.balance(db, c.project_id)) };
  });
  R.post('/api/proyectos/:id/pagos', wrapP(({ user, params, body }) => {
    loadProject(user, +params.id);
    return created(D.registrarPago(db, user, +params.id, body));
  }));

  /* ---------- Ficha de cliente: acuerdos, cambios, pagos, saldo y próximo compromiso ---------- */
  R.get('/api/clientes/:id/ficha', ({ user, params }) => {
    const cid = +params.id; const c = A.canClient(db, user, cid); if (!c) throw notFound('Cliente no encontrado');
    const cliente = db.get('SELECT * FROM clients WHERE id=?', cid);
    const fin = A.puedeFinanzas(user, c.empresa);
    const acuerdos = db.all("SELECT id,titulo,version,total_c,anticipo_pct,revisiones,accepted_at FROM proposals WHERE client_id=? AND estado='aceptada' ORDER BY accepted_at", cid).map((p) => ({ ...p, total: fromC(p.total_c), total_c: undefined }));
    const proyectos = db.all('SELECT id,nombre,tipo,estado,opp_id FROM projects WHERE client_id=? ORDER BY id', cid).map((p) => ({ ...p, balance: fin ? D.publicBalance(D.balance(db, p.id)) : null }));
    const cambios = db.all('SELECT co.id,co.descripcion,co.importe_c,co.fecha,co.estado,co.project_id FROM change_orders co JOIN projects pr ON pr.id=co.project_id WHERE pr.client_id=? ORDER BY co.id', cid).map((x) => ({ ...x, importe: fromC(x.importe_c), importe_c: undefined }));
    const pagos = fin ? db.all("SELECT id,categoria,concepto,monto_c,fecha,project_id FROM movements WHERE client_id=? AND tipo='ingreso' ORDER BY fecha,id", cid).map((m) => ({ ...m, monto: fromC(m.monto_c), monto_c: undefined })) : null;
    const saldo = fin ? proyectos.reduce((s, p) => s + (p.balance?.saldo || 0), 0) : null;
    const prox = db.get("SELECT id,titulo,inicio,tz,tipo,opp_id FROM appointments WHERE client_id=? AND estado='programada' AND inicio>=? ORDER BY inicio LIMIT 1", cid, new Date().toISOString());
    const opps = db.all('SELECT id,tipo,titulo,etapa,proxima_accion,proxima_fecha FROM opps WHERE client_id=? ORDER BY id DESC', cid);
    return { cliente, acuerdos, proyectos, cambios, pagos, saldo_por_cobrar: saldo, proximo_compromiso: prox ? citaOut(prox) : (opps.find((o) => o.proxima_fecha && !['cobrado', 'perdida'].includes(o.etapa)) || null), expedientes: opps, archivos: db.all("SELECT id,nombre,mime,entity,entity_id FROM attachments WHERE client_id=? ORDER BY id DESC LIMIT 40", cid) };
  });

  /* ---------- Finanzas ---------- */
  R.get('/api/finanzas', ({ user, query }) => {
    const empresa = query.empresa || 'villeda';
    if (!['villeda', 'isoval', 'personal'].includes(empresa)) throw bad('Empresa inválida');
    if (!A.puedeFinanzas(user, empresa)) throw forbidden('Sin permiso de finanzas');
    if (empresa === 'personal') {
      const m = db.all("SELECT id,tipo,categoria,concepto,monto_c,fecha FROM movements WHERE empresa='personal' AND owner_user_id=? ORDER BY fecha DESC,id DESC LIMIT 100", user.id).map(mv);
      const ing = m.filter((x) => x.tipo === 'ingreso').reduce((s, x) => s + x.monto, 0); const gas = m.filter((x) => x.tipo === 'gasto').reduce((s, x) => s + x.monto, 0);
      return { empresa, movimientos: m, ingresos: ing, gastos: gas, balance: ing - gas };
    }
    const proyectos = db.all('SELECT pr.id,pr.nombre,c.nombre cliente FROM projects pr JOIN clients c ON c.id=pr.client_id WHERE pr.empresa=?', empresa)
      .map((p) => ({ ...p, ...D.publicBalance(D.balance(db, p.id)) }));
    const sum = (cond) => fromC(db.get(`SELECT COALESCE(SUM(monto_c),0) s FROM movements WHERE empresa=? AND ${cond}`, empresa).s);
    const aceptado = proyectos.reduce((s, p) => s + p.total, 0);
    return {
      empresa, aceptado, anticipos: sum("tipo='ingreso' AND categoria='anticipo'"), pagos_parciales: sum("tipo='ingreso' AND categoria IN('parcial','final')"), gastos: sum("tipo='gasto'"),
      ingresos: sum("tipo='ingreso'"), por_cobrar: proyectos.reduce((s, p) => s + p.saldo, 0), proyectos: proyectos.filter((p) => p.saldo > 0 || true),
      movimientos: db.all('SELECT id,tipo,categoria,concepto,monto_c,fecha,project_id FROM movements WHERE empresa=? ORDER BY fecha DESC,id DESC LIMIT 100', empresa).map(mv),
    };
  });
  const mv = (m) => ({ ...m, monto: fromC(m.monto_c), monto_c: undefined });
  R.post('/api/movimientos', ({ user, body }) => {
    const empresa = body.empresa; if (!['villeda', 'isoval', 'personal'].includes(empresa)) throw bad('Empresa inválida');
    if (!A.puedeFinanzas(user, empresa)) throw forbidden('Sin permiso de finanzas');
    if (!['gasto', 'ingreso'].includes(body.tipo)) throw bad('Tipo inválido');
    if (body.tipo === 'ingreso' && empresa !== 'personal') throw bad('Los cobros de clientes se registran desde el proyecto');
    const c = toC(body.monto); if (c <= 0) throw bad('Importe inválido');
    const r = db.run('INSERT INTO movements(empresa,tipo,categoria,concepto,monto_c,fecha,owner_user_id,project_id) VALUES(?,?,?,?,?,?,?,?)', empresa, body.tipo, clip(body.categoria, 40) || body.tipo, clip(body.concepto, 200), c, isDay(body.fecha) ? body.fecha : localDay(), user.id, null);
    return created({ id: Number(r.lastInsertRowid) });
  });

  /* ---------- Archivos (fotos, logo, evidencia) ---------- */
  const MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
  R.post('/api/archivos', ({ user, body }) => {
    const ext = MIME[body.mime]; if (!ext) throw bad('Tipo de archivo no permitido');
    const buf = Buffer.from(String(body.data || '').replace(/^data:[^,]*,/, ''), 'base64');
    if (!buf.length || buf.length > 6e6) throw bad('Archivo vacío o mayor a 6 MB');
    let clientId = null; const ent = body.entity; const eid = +body.entity_id;
    if (ent === 'opp') clientId = D.getOpp(db, user, eid).client_id;
    else if (ent === 'brand') { const b = db.get('SELECT client_id FROM brands WHERE id=?', eid); if (!b || !A.canClient(db, user, b.client_id)) throw notFound(); clientId = b.client_id; }
    else if (ent === 'project') { const p = db.get('SELECT client_id FROM projects WHERE id=?', eid); if (!p || !A.canClient(db, user, p.client_id)) throw notFound(); clientId = p.client_id; }
    else throw bad('Entidad inválida');
    const file = `${crypto.randomUUID()}.${ext}`; fs.writeFileSync(path.join(uploads, file), buf);
    const r = db.run('INSERT INTO attachments(entity,entity_id,nombre,mime,file,size,client_id,created_by) VALUES(?,?,?,?,?,?,?,?)', ent, eid, clip(body.nombre, 80), body.mime, file, buf.length, clientId, user.id);
    return created({ id: Number(r.lastInsertRowid) });
  });
  R.get('/api/archivos/:id', ({ user, params }) => {
    const a = db.get('SELECT * FROM attachments WHERE id=?', +params.id);
    if (!a || !a.client_id || !A.canClient(db, user, a.client_id)) throw notFound();
    return { __raw: fs.readFileSync(path.join(uploads, a.file)), mime: a.mime };
  });

  return { Resp, created, publicUser };
};
module.exports.Resp = Resp;

function citaOut(c) {
  const { localDay: ld, localHM: lh } = U; const d = new Date(c.inicio); const e = c.fin ? new Date(c.fin) : null;
  return { ...c, fecha: ld(d, c.tz), hora: lh(d, c.tz), hora_fin: e ? lh(e, c.tz) : null, inicio_local: `${ld(d, c.tz)}T${lh(d, c.tz)}` };
}
module.exports.citaOut = citaOut;
