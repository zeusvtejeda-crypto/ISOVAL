'use strict';
// Asistentes: cada uno recibe contexto real (BD), ejecuta una acción, guarda el resultado y se puede revisar después.
const A = require('./auth');
const D = require('./domain');
const AI = require('./ai');
const { bad, notFound, forbidden, HttpError, clip, fromC, localDay, addDays, isDay, norm } = require('./util');

const guardar = (db, user, o) => Number(db.run('INSERT INTO outputs(tipo,empresa,client_id,opp_id,project_id,titulo,contenido,provider,created_by) VALUES(?,?,?,?,?,?,?,?,?)',
  o.tipo, o.empresa, o.client_id ?? null, o.opp_id ?? null, o.project_id ?? null, o.titulo, JSON.stringify(o.contenido), o.provider || 'local', user.id).lastInsertRowid);
const diasDesde = (iso) => Math.floor((Date.now() - Date.parse(iso)) / 864e5);

/* ---------------- Ventas ---------------- */
async function ventas(db, user, b) {
  const o = D.getOpp(db, user, +b.opp_id);
  if (o.empresa !== 'villeda') throw bad('El asistente de ventas aplica a VILLEDA');
  const c = db.get('SELECT * FROM clients WHERE id=?', o.client_id);
  const acts = db.all("SELECT tipo,texto,estado,created_at FROM activities WHERE opp_id=? AND tipo<>'etapa' ORDER BY id DESC LIMIT 8", o.id);
  const prop = db.get("SELECT * FROM proposals WHERE opp_id=? AND estado IN('enviada','borrador','aceptada') ORDER BY version DESC LIMIT 1", o.id);
  const hoy = localDay();
  const ultimo = acts[0]?.created_at || o.created_at; const dias = diasDesde(ultimo);
  const nombre = (c.contacto || c.nombre).split(' ')[0];
  let msg; let situacion;
  const proj = db.get('SELECT id FROM projects WHERE opp_id=?', o.id); const bal = proj && A.puedeFinanzas(user, 'villeda') ? D.balance(db, proj.id) : null;
  if (bal && bal.anticipo_pendiente > 0) { situacion = 'anticipo_pendiente'; msg = `Hola ${nombre}, gracias por aceptar la propuesta de ${o.titulo}. Para arrancar solo falta el anticipo de $${bal.anticipo_pendiente.toLocaleString('es-MX')} MXN. ¿Te paso los datos para el depósito?`; }
  else if (prop?.estado === 'enviada') { situacion = 'propuesta_enviada'; msg = `Hola ${nombre}, ¿pudiste revisar la propuesta de ${o.titulo}? ${prop.vigencia ? `Está vigente hasta el ${prop.vigencia}. ` : ''}Si quieres ajustamos algo del alcance. ¿Te llamo hoy o mañana para resolver dudas?`; }
  else if (prop?.estado === 'borrador') { situacion = 'propuesta_borrador'; msg = `Hola ${nombre}, ya tengo lista la propuesta de ${o.titulo}. ¿Te la envío por aquí o prefieres que la revisemos en una llamada de 10 minutos?`; }
  else if (dias >= 7) { situacion = 'reactivar'; msg = `Hola ${nombre}, hace unos días hablamos de ${o.servicio || o.titulo}. ¿Sigue siendo una prioridad para ti? Con gusto retomamos y te preparo una propuesta clara.`; }
  else { situacion = 'primer_contacto'; msg = `Hola ${nombre}, soy Zeus de VILLEDA. Vi tu interés en ${o.servicio || o.titulo}${o.necesidad ? ` (${o.necesidad.slice(0, 90)})` : ''}. Para prepararte una propuesta a la medida, ¿me confirmas objetivo y fecha ideal de arranque?`; }
  let provider = 'local';
  const ia = b.mensaje ? null : await AI.complete('Eres Zeus Villegas de VILLEDA (branding, contenido, webs, campañas y automatizaciones). Escribe un seguimiento breve por WhatsApp en español de México, cercano y profesional, sin inventar precios ni fechas. Devuelve solo el mensaje.', `Cliente: ${c.nombre}. Contacto: ${nombre}. Etapa: ${o.etapa}. Necesidad: ${o.necesidad || '-'}. Historial reciente:\n${acts.map((a) => `- ${a.created_at.slice(0, 10)} ${a.texto}`).join('\n')}\nBorrador base:\n${msg}`);
  if (b.mensaje) msg = clip(b.mensaje, 2000);
  if (ia) { msg = ia.text.trim(); provider = ia.provider; }
  const fecha = isDay(b.fecha_proxima) ? b.fecha_proxima : addDays(hoy, 3);
  const contenido = { mensaje: msg, situacion, telefono: c.telefono, contexto: { etapa: o.etapa, dias_sin_contacto: dias, ultima_actividad: acts[0]?.texto || null, propuesta: prop ? `${prop.estado} v${prop.version}` : null }, fecha_proxima: fecha };
  let actividad_id = null; let salida_id = null;
  if (b.guardar) {
    db.tx(() => {
      actividad_id = D.logActivity(db, { opp: o, tipo: 'seguimiento', texto: msg, estado: 'borrador', canal: 'whatsapp', fecha_proxima: fecha, user });
      db.run("UPDATE opps SET proxima_fecha=?, proxima_accion='Enviar seguimiento (borrador guardado)', updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", fecha, o.id);
      salida_id = guardar(db, user, { tipo: 'ventas', empresa: 'villeda', client_id: o.client_id, opp_id: o.id, titulo: `Seguimiento a ${c.nombre}`, contenido: { ...contenido, actividad_id }, provider });
    });
  }
  return { resultado: contenido, actividad_id, salida_id, provider, conexion_faltante: provider === 'local' ? AI.status().falta : null, guardado: !!b.guardar };
}

/* ---------------- Contenido ---------------- */
const TEMAS = ['Presentación de la marca', 'El problema que resolvemos', 'Caso de éxito (antes y después)', 'Preguntas frecuentes', 'Detrás de cámaras', 'Testimonio de cliente', 'Promoción del mes', 'Errores comunes del sector', 'Guía rápida paso a paso', 'Novedades y lanzamientos', 'Mitos vs. realidad', 'Equipo y valores'];
async function contenido(db, user, b) {
  const clientId = +b.client_id; const c = A.canClient(db, user, clientId); if (!c || c.empresa !== 'villeda') throw notFound('Cliente no encontrado');
  const marca = db.get('SELECT * FROM brands WHERE client_id=?', clientId);
  if (!marca) throw new HttpError(409, 'Falta la ficha de la marca (voz, logo y fotos).');
  if (!marca.aprobado) throw new HttpError(409, 'La ficha de marca no está aprobada. Apruébala antes de generar contenido.');
  let pr;
  if (b.project_id) pr = db.get('SELECT * FROM projects WHERE id=? AND client_id=?', +b.project_id, clientId);
  else pr = db.get("SELECT pr.* FROM projects pr WHERE pr.client_id=? AND EXISTS(SELECT 1 FROM deliverables d WHERE d.project_id=pr.id AND d.titulo LIKE '%arrusel%') ORDER BY pr.id DESC", clientId);
  if (!pr) throw new HttpError(409, 'Indica el proyecto del cliente donde se guardará el borrador.');
  const n = Math.min(Math.max(Math.round(+b.piezas || 4), 1), 12);
  const logo = db.get("SELECT id FROM attachments WHERE entity='brand' AND entity_id=? AND nombre='logo'", marca.id);
  const fotos = db.get("SELECT COUNT(*) n FROM attachments WHERE entity='brand' AND entity_id=? AND nombre<>'logo'", marca.id).n;
  const faltantes = [];
  if (!logo) faltantes.push('Logo aprobado de la marca'); if (fotos < n) faltantes.push(`Fotos aprobadas: hay ${fotos}, se necesitan ${n}`); if (!marca.voz) faltantes.push('Voz/tono de la marca');
  const previos = db.all("SELECT contenido FROM outputs WHERE tipo='contenido' AND client_id=? ORDER BY id DESC LIMIT 20", clientId);
  const usados = new Set(previos.flatMap((p) => (JSON.parse(p.contenido).piezas || []).map((x) => norm(x.tema))));
  const libres = TEMAS.filter((t) => !usados.has(norm(t)));
  const elegidos = (libres.length >= n ? libres : [...libres, ...TEMAS.filter((t) => usados.has(norm(t)))]).slice(0, n);
  const voz = marca.voz ? marca.voz.split('.')[0] : 'cercana y profesional';
  const piezas = elegidos.map((tema, i) => ({
    n: i + 1, formato: 'Carrusel', tema, titulo: `${tema}: ${marca.nombre}`,
    copy: `${i === 0 ? '¿Sabías esto? ' : ''}${tema} con el estilo de ${marca.nombre} (${voz.toLowerCase()}). Slide 1 gancho, slides 2-4 desarrollo, slide 5 llamada a la acción.`,
    cta: i === n - 1 ? 'Escríbenos por WhatsApp para cotizar' : 'Guarda y comparte esta publicación', materiales: ['Logo', i < fotos ? `Foto aprobada #${i + 1}` : 'FALTA: foto para esta pieza'],
  }));
  const res = { concepto: `Serie de ${n} carruseles para ${marca.nombre}: ${voz.toLowerCase()}, de lo general (marca) a lo específico (oferta).`, piezas, orden: piezas.map((p) => `${p.n}. ${p.tema}`), faltantes, temas_evitados: [...usados], proyecto_id: pr.id };
  let provider = 'local';
  const ia = await AI.complete('Eres estratega de contenido de VILLEDA. Mejora el copy de cada pieza sin repetir temas anteriores. Devuelve JSON array de strings (un copy por pieza).', `Marca: ${marca.nombre}. Voz: ${marca.voz || '-'}.\nPiezas: ${piezas.map((p) => p.tema).join('; ')}\nTemas ya usados: ${[...usados].join('; ') || 'ninguno'}`);
  if (ia) { try { const arr = JSON.parse(ia.text.match(/\[[\s\S]*\]/)[0]); arr.forEach((t, i) => { if (res.piezas[i] && typeof t === 'string') res.piezas[i].copy = t; }); provider = ia.provider; } catch { /* conserva copy local */ } }
  const salida_id = guardar(db, user, { tipo: 'contenido', empresa: 'villeda', client_id: clientId, project_id: pr.id, titulo: `Contenido: ${marca.nombre} (${n} piezas)`, contenido: res, provider });
  return { resultado: res, salida_id, provider, conexion_faltante: provider === 'local' ? AI.status().falta : null, guardado: true };
}

/* ---------------- Web y sistemas ---------------- */
async function web(db, user, b) {
  const pr = db.get('SELECT * FROM projects WHERE id=?', +b.project_id);
  if (!pr || !A.canClient(db, user, pr.client_id)) throw notFound('Proyecto no encontrado');
  const items = D.proposalItems(db, pr.proposal_id); const requisitos = []; const tareas = []; const checks = [];
  for (const i of items) {
    const t = norm(i.descripcion);
    if (/landing|pagina|sitio|web/.test(t)) {
      requisitos.push(`${i.descripcion}: secciones (héroe, beneficios, prueba social, oferta, FAQ, contacto), formulario/WhatsApp, responsive móvil`);
      tareas.push(`Wireframe de ${i.descripcion}`, `Diseño visual de ${i.descripcion}`, `Maquetar ${i.descripcion} (móvil primero)`, `Conectar formulario/WhatsApp en ${i.descripcion}`, `Publicar vista previa de ${i.descripcion} y compartir con el cliente`);
      checks.push('Se ve bien en iPhone y Mac', 'Formulario/WhatsApp probado con un mensaje real', 'Carga < 3 s en 4G (imágenes optimizadas)', 'Títulos, descripción e imagen para compartir (SEO/OG)', 'Dominio y HTTPS configurados', 'Revisiones incluidas: ' + db.get('SELECT revisiones r FROM proposals WHERE id=?', pr.proposal_id).r);
    } else if (/automat|sistema|bot|crm/.test(t)) {
      requisitos.push(`${i.descripcion}: flujo disparador → acción → registro, manejo de errores, accesos del cliente`);
      tareas.push(`Mapear flujo de ${i.descripcion}`, `Construir ${i.descripcion}`, `Probar ${i.descripcion} con datos de prueba`); checks.push(`Prueba end-to-end de ${i.descripcion}`, 'Documentación de uso entregada');
    } else if (i.entregable) { requisitos.push(`${i.descripcion} × ${i.cantidad}: según alcance vendido`); }
  }
  if (!requisitos.length) throw new HttpError(409, 'El alcance vendido no contiene conceptos web/sistemas.');
  let nuevas = 0;
  db.tx(() => { for (const t of [...new Set(tareas)]) { if (!db.get("SELECT 1 x FROM tasks WHERE ref_tipo='proyecto' AND ref_id=? AND titulo=? AND owner_user_id=?", pr.id, t, user.id)) { db.run("INSERT INTO tasks(empresa,titulo,categoria,ref_tipo,ref_id,client_id,owner_user_id) VALUES(?,?,'cliente','proyecto',?,?,?)", pr.empresa, t, pr.id, pr.client_id, user.id); nuevas++; } } });
  const res = { requisitos, tareas: [...new Set(tareas)], checklist_entrega: [...new Set(checks)], preview_url: pr.preview_url || null, tareas_nuevas: nuevas, aviso_preview: pr.preview_url ? null : 'Falta registrar la vista previa en el proyecto.' };
  const salida_id = guardar(db, user, { tipo: 'web', empresa: pr.empresa, client_id: pr.client_id, project_id: pr.id, titulo: `Requisitos: ${pr.nombre}`, contenido: res });
  return { resultado: res, salida_id, provider: 'local', conexion_faltante: null, guardado: true };
}

/* ---------------- Campañas ---------------- */
function campanas(db) {
  return db.all('SELECT * FROM campaigns ORDER BY id DESC').map((cp) => {
    const opps = db.all('SELECT id,etapa_max FROM opps WHERE campana_id=?', cp.id);
    const E = D.ETAPAS.venta; const consultas = opps.length; const propuestas = opps.filter((o) => o.etapa_max >= E.indexOf('propuesta')).length; const ventas = opps.filter((o) => o.etapa_max >= E.indexOf('aceptada')).length;
    const ids = opps.map((o) => o.id);
    const ingreso = ids.length ? fromC(db.get(`SELECT COALESCE(SUM(m.monto_c),0) s FROM movements m JOIN projects pr ON pr.id=m.project_id WHERE m.tipo='ingreso' AND pr.opp_id IN (${ids.join(',')})`).s) : 0;
    const inv = fromC(cp.inversion_c);
    return { id: cp.id, nombre: cp.nombre, inversion: inv, consultas, consultas_reportadas: cp.consultas_reportadas, propuestas, ventas, ingreso,
      costo_por_consulta: inv > 0 && consultas >= 1 ? +(inv / consultas).toFixed(2) : null, costo_por_venta: inv > 0 && ventas >= 1 ? +(inv / ventas).toFixed(2) : null, roas: inv > 0 && ventas >= 1 && ingreso > 0 ? +(ingreso / inv).toFixed(2) : null,
      nota: inv <= 0 ? 'Registra la inversión.' : consultas === 0 ? 'Aún no hay consultas ligadas: asigna la campaña en los prospectos.' : ventas === 0 ? 'Sin ventas aún: solo se calcula costo por consulta.' : null };
  });
}
async function campanasRun(db, user) {
  A.assertEmpresa(user, 'villeda'); const lista = campanas(db);
  const salida_id = guardar(db, user, { tipo: 'campanas', empresa: 'villeda', titulo: `Resultados de campañas ${localDay()}`, contenido: { campanas: lista } });
  return { resultado: { campanas: lista }, salida_id, provider: 'local', conexion_faltante: null, guardado: true };
}

/* ---------------- Finanzas ---------------- */
async function finanzas(db, user, b) {
  const empresa = b.empresa || 'villeda'; if (!A.puedeFinanzas(user, empresa)) throw forbidden('Sin permiso de finanzas');
  if (empresa === 'personal') throw bad('Los movimientos personales se consultan solo en Finanzas personales.');
  const proy = db.all('SELECT pr.id,pr.nombre,c.nombre cliente FROM projects pr JOIN clients c ON c.id=pr.client_id WHERE pr.empresa=?', empresa).map((p) => ({ ...p, ...D.publicBalance(D.balance(db, p.id)) }));
  const g = fromC(db.get("SELECT COALESCE(SUM(monto_c),0) s FROM movements WHERE empresa=? AND tipo='gasto'", empresa).s);
  const r = { empresa, aceptado: proy.reduce((s, p) => s + p.total, 0), pagado: proy.reduce((s, p) => s + p.pagado, 0), por_cobrar: proy.reduce((s, p) => s + p.saldo, 0), gastos: g, anticipos_pendientes: proy.filter((p) => p.anticipo_pendiente > 0).map((p) => ({ proyecto: p.nombre, cliente: p.cliente, monto: p.anticipo_pendiente })), cambios_pendientes: proy.filter((p) => p.cambios_pendientes).map((p) => ({ proyecto: p.nombre, monto: p.cambios_pendientes })), por_proyecto: proy };
  const salida_id = guardar(db, user, { tipo: 'finanzas', empresa, titulo: `Resumen ${empresa} ${localDay()}`, contenido: r });
  return { resultado: r, salida_id, provider: 'local', conexion_faltante: null, guardado: true };
}

/* ---------------- Organización personal ---------------- */
async function personal(db, user) {
  const hoy = localDay(); const fin = addDays(hoy, 7); const items = [];
  const sc = A.scope(user, 'o.empresa', 'o.client_id');
  for (const o of db.all(`SELECT o.id,o.empresa,o.proxima_fecha f,o.proxima_accion a,c.nombre FROM opps o JOIN clients c ON c.id=o.client_id WHERE ${sc.sql} AND o.closed_at IS NULL AND o.etapa<>'perdida' AND o.proxima_fecha<=? ORDER BY o.proxima_fecha`, ...sc.params, fin))
    items.push({ grupo: 'clientes', tipo: 'seguimiento', titulo: `${o.nombre}: ${o.a || 'dar seguimiento'}`, fecha: o.f, ruta: `/app/${o.empresa === 'villeda' ? 'ventas' : 'isoval'}/exp/${o.id}` });
  const sd = A.scope(user, 'pr.empresa', 'pr.client_id');
  for (const d of db.all(`SELECT d.id,d.titulo,d.fecha_entrega f,pr.id pid FROM deliverables d JOIN projects pr ON pr.id=d.project_id WHERE ${sd.sql} AND d.estado<>'entregado' AND d.fecha_entrega<=?`, ...sd.params, fin))
    items.push({ grupo: 'clientes', tipo: 'entrega', titulo: d.titulo, fecha: d.f, ruta: `/app/proyecto/${d.pid}` });
  for (const t of db.all('SELECT * FROM tasks WHERE owner_user_id=? AND hecha=0 AND (fecha IS NULL OR fecha<=?)', user.id, fin).filter((t) => t.empresa !== 'personal' || A.isOwner(user)))
    items.push({ grupo: t.categoria === 'cliente' ? 'clientes' : t.categoria === 'tec' ? 'tec' : t.categoria === 'gimnasio' ? 'gimnasio' : 'personal', tipo: 'tarea', titulo: t.titulo, fecha: t.fecha, ruta: t.ref_tipo === 'opp' ? `/app/${t.empresa === 'villeda' ? 'ventas' : 'isoval'}/exp/${t.ref_id}` : t.ref_tipo === 'proyecto' ? `/app/proyecto/${t.ref_id}` : `/app/tarea/${t.id}` });
  if (A.isOwner(user)) for (const c of db.all("SELECT id,titulo,tipo,inicio,tz FROM appointments WHERE empresa='personal' AND owner_user_id=? AND estado='programada' AND inicio>=? AND inicio<?", user.id, new Date().toISOString(), new Date(Date.now() + 8 * 864e5).toISOString()))
    items.push({ grupo: c.tipo === 'gimnasio' ? 'gimnasio' : c.tipo === 'tec' ? 'tec' : 'personal', tipo: 'cita', titulo: c.titulo, fecha: c.inicio.slice(0, 10), ruta: '/app/agenda' });
  items.sort((a, b) => String(a.fecha || '9999').localeCompare(String(b.fecha || '9999')));
  return { resultado: { desde: hoy, hasta: fin, items }, salida_id: null, provider: 'local', conexion_faltante: null, guardado: false };
}

async function run(db, user, tipo, body) {
  switch (tipo) {
    case 'ventas': return ventas(db, user, body);
    case 'contenido': return contenido(db, user, body);
    case 'web': return web(db, user, body);
    case 'campanas': return campanasRun(db, user);
    case 'finanzas': return finanzas(db, user, body);
    case 'personal': return personal(db, user);
    default: throw notFound('Asistente desconocido');
  }
}
module.exports = { run, campanas };
