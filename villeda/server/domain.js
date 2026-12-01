'use strict';
// Reglas de negocio compartidas: etapas, saldos, propuestas, aceptación idempotente.
const { HttpError, bad, notFound, forbidden, fromC, toC, localDay, addDays, clip } = require('./util');
const A = require('./auth');

const ETAPAS = {
  venta: ['prospecto', 'seguimiento', 'propuesta', 'aceptada', 'proyecto', 'entregado', 'cobrado'],
  reparacion: ['solicitud', 'evaluacion', 'visita', 'cotizacion', 'orden', 'cierre', 'cobro', 'cobrado'],
  arquitectura: ['solicitud', 'levantamiento', 'propuesta', 'aceptada', 'proyecto', 'entrega', 'cobro', 'cobrado'],
};
const TERMINAL = (tipo) => ETAPAS[tipo][ETAPAS[tipo].length - 1];
const TIPOS_EMPRESA = { villeda: ['venta'], isoval: ['reparacion', 'arquitectura'] };
const ORIGENES = ['Instagram', 'WhatsApp', 'Referido', 'Sitio web', 'Campaña', 'Evento', 'Otro'];
const CATEGORIAS_ITEM = ['servicio', 'material', 'mano_obra', 'traslado', 'honorarios', 'otro'];

function stageIdx(tipo, etapa) { return ETAPAS[tipo].indexOf(etapa); }

function logActivity(db, { opp, tipo = 'sistema', texto, estado = 'guardado', canal = null, fecha_proxima = null, user = null }) {
  const r = db.run('INSERT INTO activities(opp_id,client_id,empresa,tipo,texto,estado,canal,fecha_proxima,created_by) VALUES(?,?,?,?,?,?,?,?,?)',
    opp.id, opp.client_id, opp.empresa, tipo, texto, estado, canal, fecha_proxima, user?.id ?? null);
  return Number(r.lastInsertRowid);
}

function getOpp(db, user, id) {
  const o = db.get('SELECT * FROM opps WHERE id=?', id);
  if (!o || !A.canClient(db, user, o.client_id)) throw notFound('Expediente no encontrado');
  return o;
}

function setEtapa(db, opp, etapa, user, nota) {
  const idx = stageIdx(opp.tipo, etapa);
  if (idx < 0) throw bad(`Etapa inválida para ${opp.tipo}`);
  if (etapa === opp.etapa) return;
  const max = Math.max(opp.etapa_max, idx);
  const closed = etapa === TERMINAL(opp.tipo) ? new Date().toISOString() : null;
  db.run("UPDATE opps SET etapa=?, etapa_max=?, closed_at=COALESCE(?,closed_at), updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", etapa, max, closed, opp.id);
  logActivity(db, { opp, tipo: 'etapa', texto: nota || `Etapa: ${opp.etapa} → ${etapa}`, user });
  opp.etapa = etapa; opp.etapa_max = max;
}

/* ---------- Dinero ---------- */
function proposalItems(db, id) { return db.all('SELECT * FROM proposal_items WHERE proposal_id=? ORDER BY pos,id', id); }
const itemsTotal = (items) => items.reduce((s, i) => s + Math.round(i.cantidad * i.precio_c), 0);

function balance(db, projectId) {
  const p = db.get('SELECT pr.*, pp.total_c, pp.anticipo_pct FROM projects pr JOIN proposals pp ON pp.id=pr.proposal_id WHERE pr.id=?', projectId);
  if (!p) return null;
  const ap = db.get("SELECT COALESCE(SUM(importe_c),0) s FROM change_orders WHERE project_id=? AND estado='aprobado'", projectId).s;
  const pe = db.get("SELECT COALESCE(SUM(importe_c),0) s FROM change_orders WHERE project_id=? AND estado='pendiente'", projectId).s;
  const pagado = db.get("SELECT COALESCE(SUM(monto_c),0) s FROM movements WHERE project_id=? AND tipo='ingreso'", projectId).s;
  const total = p.total_c + ap;
  const anticipo = Math.round(p.total_c * p.anticipo_pct / 100);
  const hayAnticipo = db.get("SELECT 1 x FROM movements WHERE project_id=? AND tipo='ingreso' AND categoria='anticipo'", projectId);
  return {
    project_id: projectId, acordado: fromC(p.total_c), cambios_aprobados: fromC(ap), cambios_pendientes: fromC(pe),
    total: fromC(total), pagado: fromC(pagado), saldo: fromC(total - pagado), anticipo_requerido: fromC(anticipo),
    anticipo_pendiente: hayAnticipo ? 0 : fromC(Math.max(0, anticipo - pagado)), _saldo_c: total - pagado,
  };
}
const publicBalance = ({ _saldo_c, ...b }) => b;

function registrarPago(db, user, projectId, { monto, fecha, metodo, categoria, concepto, forzar }) {
  const proj = db.get('SELECT * FROM projects WHERE id=?', projectId);
  if (!proj || !A.canClient(db, user, proj.client_id)) throw notFound('Proyecto no encontrado');
  if (!A.puedeFinanzas(user, proj.empresa)) throw forbidden('Sin permiso de finanzas');
  const c = toC(monto); if (c <= 0) throw bad('El pago debe ser mayor a cero');
  return db.tx(() => {
    const b = balance(db, projectId);
    if (c > b._saldo_c && !forzar) throw new HttpError(409, `El pago excede el saldo (${b.saldo}).`, { saldo: b.saldo });
    const prev = db.get("SELECT COUNT(*) n FROM movements WHERE project_id=? AND tipo='ingreso'", projectId).n;
    let cat = categoria;
    if (!['anticipo', 'parcial', 'final'].includes(cat)) cat = c >= b._saldo_c ? 'final' : prev === 0 ? 'anticipo' : 'parcial';
    const r = db.run('INSERT INTO movements(empresa,tipo,categoria,concepto,monto_c,fecha,client_id,project_id,owner_user_id,metodo) VALUES(?,?,?,?,?,?,?,?,?,?)',
      proj.empresa, 'ingreso', cat, clip(concepto, 200) || `Pago ${cat}`, c, fecha || localDay(), proj.client_id, projectId, user.id, clip(metodo, 40));
    const after = balance(db, projectId);
    const opp = db.get('SELECT * FROM opps WHERE id=?', proj.opp_id);
    logActivity(db, { opp, texto: `Pago ${cat}: ${fromC(c)} MXN. Saldo: ${after.saldo} MXN`, user });
    if (after._saldo_c <= 0 && after.cambios_pendientes === 0) setEtapa(db, opp, TERMINAL(opp.tipo), user, 'Cobro completo');
    return { id: Number(r.lastInsertRowid), categoria: cat, balance: publicBalance(after) };
  });
}

/* ---------- Propuestas ---------- */
function loadProposal(db, user, id) {
  const p = db.get('SELECT * FROM proposals WHERE id=?', id);
  if (!p || !A.canClient(db, user, p.client_id)) throw notFound('Propuesta no encontrada');
  return p;
}
function proposalOut(db, p) {
  const items = proposalItems(db, p.id).map((i) => ({ ...i, precio: fromC(i.precio_c), importe: fromC(Math.round(i.cantidad * i.precio_c)), precio_c: undefined }));
  const anticipo = fromC(Math.round(p.total_c * p.anticipo_pct / 100));
  const proyecto = db.get('SELECT id FROM projects WHERE proposal_id=?', p.id);
  return { ...p, snapshot: undefined, total_c: undefined, total: fromC(p.total_c), anticipo, items, proyecto_id: proyecto?.id ?? null, aceptada_version: !!p.snapshot };
}
function validItems(arr) {
  if (!Array.isArray(arr) || !arr.length) throw bad('Agrega al menos un concepto');
  return arr.map((i, n) => {
    const d = clip(i.descripcion, 200); if (!d) throw bad(`Concepto ${n + 1} sin descripción`);
    const cant = Number(i.cantidad ?? 1); if (!(cant > 0) || cant > 1000) throw bad(`Cantidad inválida en "${d}"`);
    const cat = CATEGORIAS_ITEM.includes(i.categoria) ? i.categoria : 'servicio';
    return { descripcion: d, cantidad: cant, precio_c: toC(i.precio ?? 0), categoria: cat, entregable: i.entregable ? 1 : 0, etapa: clip(i.etapa, 80) };
  });
}
function writeItems(db, proposalId, items) {
  db.run('DELETE FROM proposal_items WHERE proposal_id=?', proposalId);
  items.forEach((i, pos) => db.run('INSERT INTO proposal_items(proposal_id,categoria,descripcion,cantidad,precio_c,entregable,etapa,pos) VALUES(?,?,?,?,?,?,?,?)',
    proposalId, i.categoria, i.descripcion, i.cantidad, i.precio_c, i.entregable, i.etapa, pos));
  db.run('UPDATE proposals SET total_c=? WHERE id=?', itemsTotal(items), proposalId);
}

function crearPropuesta(db, user, opp, b) {
  const items = validItems(b.items);
  return db.tx(() => {
    const pct = Number(b.anticipo_pct ?? 50); if (!(pct >= 0 && pct <= 100)) throw bad('Anticipo entre 0 y 100%');
    const r = db.run('INSERT INTO proposals(empresa,opp_id,client_id,grupo,version,titulo,alcance,anticipo_pct,revisiones,vigencia) VALUES(?,?,?,0,1,?,?,?,?,?)',
      opp.empresa, opp.id, opp.client_id, clip(b.titulo, 160) || opp.titulo, clip(b.alcance, 4000), pct, Math.max(0, Math.round(Number(b.revisiones ?? 2))), clip(b.vigencia, 10) || addDays(localDay(), 15));
    const id = Number(r.lastInsertRowid);
    db.run('UPDATE proposals SET grupo=? WHERE id=?', id, id);
    writeItems(db, id, items);
    if (opp.tipo !== 'reparacion' && opp.etapa_max < stageIdx(opp.tipo, 'propuesta') && stageIdx(opp.tipo, opp.etapa) < stageIdx(opp.tipo, 'propuesta')) setEtapa(db, opp, 'propuesta', user);
    if (opp.tipo === 'reparacion' && stageIdx('reparacion', opp.etapa) < stageIdx('reparacion', 'cotizacion')) setEtapa(db, opp, 'cotizacion', user);
    return id;
  });
}

function textoPropuesta(db, p, opp, cliente) {
  const o = proposalOut(db, p);
  const L = [`*${o.titulo}*`, `Cliente: ${cliente.nombre}`, `Versión ${o.version}${o.vigencia ? ` · vigente hasta ${o.vigencia}` : ''}`, ''];
  if (o.alcance) L.push('Alcance:', o.alcance, '');
  L.push('Conceptos:');
  for (const i of o.items) L.push(`• ${i.cantidad} × ${i.descripcion}${i.etapa ? ` [${i.etapa}]` : ''} — $${i.importe.toLocaleString('es-MX')}`);
  L.push('', `Total: $${o.total.toLocaleString('es-MX')} MXN`, `Anticipo (${o.anticipo_pct}%): $${o.anticipo.toLocaleString('es-MX')} MXN`, `Revisiones incluidas: ${o.revisiones}`);
  return L.join('\n');
}

/* Aceptación: una sola vez, aunque se repita (doble clic, recarga, reintento). */
function aceptarPropuesta(db, user, id, { confirmar }) {
  if (confirmar !== true) throw bad('La aceptación requiere confirmación explícita (confirmar: true)');
  const p0 = loadProposal(db, user, id);
  return db.tx(() => {
    const p = db.get('SELECT * FROM proposals WHERE id=?', id);
    const existing = db.get('SELECT * FROM projects WHERE proposal_id=?', id);
    if (p.estado === 'aceptada' && existing) return { repetida: true, proyecto_id: existing.id, entregables: db.get('SELECT COUNT(*) n FROM deliverables WHERE project_id=?', existing.id).n };
    if (p.estado === 'rechazada' || p.estado === 'reemplazada') throw new HttpError(409, `La propuesta está ${p.estado}; usa la versión vigente.`);
    const otra = db.get("SELECT id FROM proposals WHERE grupo=? AND estado='aceptada' AND id<>?", p.grupo, id);
    if (otra) throw new HttpError(409, 'Otra versión de esta propuesta ya fue aceptada.');
    const items = proposalItems(db, id);
    if (!items.length || p.total_c <= 0) throw bad('La propuesta no tiene importe');
    const opp = db.get('SELECT * FROM opps WHERE id=?', p.opp_id);
    const snap = JSON.stringify({ propuesta: { ...p, snapshot: undefined }, items, aceptada_por: user.id, aceptada_at: new Date().toISOString() });
    db.run("UPDATE proposals SET estado='aceptada', accepted_at=?, accepted_by=?, snapshot=? WHERE id=?", new Date().toISOString(), user.id, snap, id);
    db.run("UPDATE proposals SET estado='reemplazada' WHERE grupo=? AND id<>? AND estado IN('borrador','enviada')", p.grupo, id);
    const pr = db.run('INSERT INTO projects(empresa,client_id,opp_id,proposal_id,nombre,tipo) VALUES(?,?,?,?,?,?)',
      p.empresa, p.client_id, p.opp_id, id, p.titulo, opp.tipo);
    const pid = Number(pr.lastInsertRowid);
    let n = 0;
    for (const it of items.filter((i) => i.entregable)) {
      const qty = Math.max(1, Math.round(it.cantidad));
      for (let k = 1; k <= qty; k++) { db.run('INSERT INTO deliverables(project_id,item_id,n,titulo) VALUES(?,?,?,?)', pid, it.id, k, qty > 1 ? `${it.descripcion} (${k}/${qty})` : it.descripcion); n++; }
    }
    const target = opp.tipo === 'reparacion' ? 'orden' : 'proyecto';
    if (opp.tipo !== 'reparacion') { setEtapa(db, opp, 'aceptada', user, 'Propuesta aceptada'); }
    setEtapa(db, opp, target, user, opp.tipo === 'reparacion' ? 'Cotización aceptada: orden de trabajo creada' : `Proyecto creado con ${n} entregables`);
    db.run('UPDATE opps SET proxima_fecha=NULL, proxima_accion=NULL WHERE id=?', opp.id);
    return { repetida: false, proyecto_id: pid, entregables: n };
  });
}

module.exports = { ETAPAS, TERMINAL, TIPOS_EMPRESA, ORIGENES, stageIdx, logActivity, getOpp, setEtapa, proposalItems, balance, publicBalance, registrarPago, loadProposal, proposalOut, validItems, writeItems, crearPropuesta, textoPropuesta, aceptarPropuesta };
