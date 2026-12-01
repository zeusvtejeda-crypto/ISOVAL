'use strict';
/* VILLEDA — vistas: ventas, ISOVAL, expedientes, propuestas, proyectos, clientes, finanzas, asistentes, ajustes */
const ETAPAS = {
  venta: ['prospecto', 'seguimiento', 'propuesta', 'aceptada', 'proyecto', 'entregado', 'cobrado'],
  reparacion: ['solicitud', 'evaluacion', 'visita', 'cotizacion', 'orden', 'cierre', 'cobro', 'cobrado'],
  arquitectura: ['solicitud', 'levantamiento', 'propuesta', 'aceptada', 'proyecto', 'entrega', 'cobro', 'cobrado'],
};
const ORIGENES = ['Instagram', 'WhatsApp', 'Referido', 'Sitio web', 'Campaña', 'Evento', 'Otro'];
const secUrl = (e) => (e === 'villeda' ? 'ventas' : 'isoval');
const expUrl = (o) => `/app/${secUrl(o.empresa)}/exp/${o.id}`;
const back = (href, t) => `<a class="btn sm" href="${href}">‹ ${t}</a>`;
const fecha = (d) => (d ? fmtShort(d) : '—');

/* ---------- Fotos (se reducen antes de subir) ---------- */
function resizeImage(file, max = 1280) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.75)); };
    img.onerror = () => rej(new Error('No se pudo leer la foto')); img.src = url;
  });
}
async function subirFoto(file, entity, id, nombre) { const data = await resizeImage(file); return POST('/api/archivos', { entity, entity_id: id, nombre, mime: 'image/jpeg', data }); }
V.acts.foto = (el) => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; if (el.dataset.capture) inp.capture = 'environment';
  inp.onchange = async () => { toast('Subiendo…'); try { for (const f of inp.files) await subirFoto(f, el.dataset.entity, +el.dataset.id, el.dataset.nombre || 'foto'); toast('Foto guardada'); refresh(); } catch (e) { toast(e.message, 4000); } }; inp.click(); };
const gallery = (files) => (files?.length ? `<div class="gal">${files.filter((f) => f.mime?.startsWith('image/')).map((f) => `<a href="/api/archivos/${f.id}" target="_blank"><img loading="lazy" decoding="async" alt="${esc(f.nombre || 'foto')}" src="/api/archivos/${f.id}"></a>`).join('')}</div>` : '');

/* ---------- Ventas (VILLEDA) ---------- */
route(/^\/app\/ventas$/, async (_m, q) => {
  const etapa = q.etapa || '';
  const [res, list] = await Promise.all([GET('/api/ventas/resumen'), GET(`/api/oportunidades?empresa=villeda&limit=100${etapa ? '&etapa=' + etapa : '&estado=abiertas'}`)]);
  const L = (arr, f) => (arr.length ? arr.map(f).join('') : '<div class="note">Nada pendiente 🎉</div>');
  const seg = L(res.seguimientos, (s) => `<a class="card link row" href="/app/ventas/exp/${s.id}"><div class="grow"><b>${esc(s.cliente)}</b><div class="sm mut">${esc(s.proxima_accion || s.titulo)}</div></div>${pill(s.proxima_fecha < res.hoy ? 'vencido' : 'hoy', s.proxima_fecha < res.hoy ? 'bad' : 'warn')}</a>`);
  const ven = L(res.propuestas_por_vencer, (p) => `<a class="card link row" href="/app/propuesta/${p.id}"><div class="grow"><b>${esc(p.cliente)}</b><div class="sm mut">${esc(p.titulo)} · ${mx(p.total)}</div></div>${pill(p.vencida ? 'vencida' : 'vence ' + fecha(p.vigencia), p.vencida ? 'bad' : 'warn')}</a>`);
  const ant = L(res.anticipos_pendientes, (p) => `<a class="card link row" href="/app/proyecto/${p.id}"><div class="grow"><b>${esc(p.cliente)}</b><div class="sm mut">${esc(p.nombre)}</div></div><b>${mx(p.anticipo_pendiente)}</b></a>`);
  const sin = L(res.sin_proxima_accion, (s) => `<a class="card link row" href="/app/ventas/exp/${s.id}"><div class="grow"><b>${esc(s.cliente)}</b><div class="sm mut">${esc(s.titulo)} · ${stageName(s.etapa)}</div></div>${pill('sin próxima acción', 'warn')}</a>`);
  const cv = res.conversion;
  const conv = `<div class="card"><table class="tbl"><tr><th>Etapa</th><th class="right">Llegaron</th><th class="right">vs. anterior</th></tr>${cv.etapas.map((e) => `<tr><td>${stageName(e.etapa)}</td><td class="right">${e.n}</td><td class="right">${e.pct_anterior}%</td></tr>`).join('')}</table><div class="xs mut" style="margin-top:6px">Perdidas: ${cv.perdidas} · Total registrados: ${cv.total}</div></div>
   <div class="card"><b class="sm">Conversión por origen</b><table class="tbl">${cv.por_origen.map((o) => `<tr><td>${esc(o.origen)}</td><td class="right">${o.prospectos} prosp.</td><td class="right">${o.ventas} ventas</td></tr>`).join('')}</table></div>`;
  const chips = ['', ...ETAPAS.venta.slice(0, 5), 'perdida'].map((e) => `<a class="chip ${etapa === e ? 'on' : ''}" href="/app/ventas${e ? '?etapa=' + e : ''}">${e ? stageName(e) : 'Abiertas'}</a>`).join('');
  const rows = list.map((o) => `<a class="card link" href="/app/ventas/exp/${o.id}"><div class="row sb"><b class="ell">${esc(o.cliente)}</b>${pill(stageName(o.etapa))}</div><div class="sm mut ell">${esc(o.titulo)}</div><div class="xs mut">${o.proxima_accion ? esc(o.proxima_accion) + ' · ' + fecha(o.proxima_fecha) : 'Sin próxima acción'} · ${esc(o.origen || 'Origen desconocido')}</div></a>`).join('');
  return { title: 'Ventas', html: `<div class="row sb"><h1>Ventas</h1><a class="btn pri sm" href="/app/nuevo?empresa=villeda">+ Prospecto</a></div>
  <h2>Seguimientos de hoy y vencidos <span class="pill">${res.seguimientos.length}</span></h2>${seg}<h2>Propuestas por vencer</h2>${ven}<h2>Anticipos pendientes</h2>${ant}<h2>Sin próxima acción</h2>${sin}
  <h2>Conversión</h2>${conv}<h2>Pipeline</h2><div class="chips">${chips}</div>${rows || '<div class="note">Sin registros.</div>'}` };
}, 'ventas');

/* ---------- ISOVAL ---------- */
route(/^\/app\/isoval$/, async (_m, q) => {
  const tipo = q.tipo || ''; const full = V.me.empresas.includes('isoval');
  const [list, ag, fin] = await Promise.all([GET(`/api/oportunidades?${full ? 'empresa=isoval&' : ''}limit=100${tipo ? '&tipo=' + tipo : ''}&estado=${q.cerrados ? '' : 'abiertas'}`), GET('/api/agenda'), V.me.finanzas.includes('isoval') ? GET('/api/finanzas?empresa=isoval') : null]);
  const visitas = ag.dias.flatMap((d) => d.citas).filter((c) => c.empresa === 'isoval');
  const chips = [['', 'Todo'], ['reparacion', 'Reparaciones'], ['arquitectura', 'Arquitectura']].map(([k, t]) => `<a class="chip ${tipo === k ? 'on' : ''}" href="/app/isoval${k ? '?tipo=' + k : ''}">${t}</a>`).join('');
  return { title: 'ISOVAL', html: `<div class="row sb"><h1>ISOVAL</h1>${full ? '<a class="btn pri sm" href="/app/nuevo?empresa=isoval">+ Solicitud</a>' : ''}</div>
  ${fin ? `<div class="grid3"><div class="kpi"><div class="l">Aceptado</div><div class="n">${mx(fin.aceptado)}</div></div><div class="kpi"><div class="l">Por cobrar</div><div class="n">${mx(fin.por_cobrar)}</div></div></div>` : ''}
  <h2>Visitas de la semana</h2>${visitas.map((c) => `<div class="card row"><div class="b" style="min-width:92px">${esc(fmtShort(c.fecha))}<br>${c.hora}</div><a class="grow" href="${c.opp_id ? `/app/isoval/exp/${c.opp_id}` : '/app/agenda'}"><b>${esc(c.titulo)}</b><div class="sm mut">${esc(c.cliente || '')}</div></a><button class="btn sm" data-act="reprog" data-id="${c.id}">Reprogramar</button></div>`).join('') || '<div class="note">Sin visitas esta semana.</div>'}
  <h2>Expedientes</h2><div class="chips">${chips}</div>${list.map((o) => `<a class="card link" href="/app/isoval/exp/${o.id}"><div class="row sb"><b class="ell">${esc(o.cliente)}</b>${pill(stageName(o.etapa))}</div><div class="sm mut ell">${o.tipo === 'reparacion' ? '🔧' : '📐'} ${esc(o.titulo)}</div><div class="xs mut">${o.proxima_accion ? esc(o.proxima_accion) + ' · ' + fecha(o.proxima_fecha) : 'Sin próxima acción'}</div></a>`).join('') || '<div class="note">Sin expedientes.</div>'}` };
}, 'isoval');

/* ---------- Nuevo prospecto / solicitud ---------- */
route(/^\/app\/nuevo$/, async (_m, q) => {
  const emp = q.empresa === 'isoval' ? 'isoval' : 'villeda'; const isv = emp === 'isoval';
  const html = `<div class="row">${back(isv ? '/app/isoval' : '/app/ventas', 'Volver')}<h1 class="grow" style="margin:0">${isv ? 'Nueva solicitud' : 'Nuevo prospecto'}</h1></div>
  <form id="nf" style="margin-top:10px"><input type="hidden" name="empresa" value="${emp}">
  ${isv ? `<label>Tipo de trabajo</label><select name="tipo"><option value="reparacion">Reparación / mantenimiento</option><option value="arquitectura">Arquitectura / construcción</option></select>` : ''}
  <label>${isv ? 'Cliente' : 'Empresa o cliente'}</label><input name="nombre" required autocomplete="organization">
  <div class="grid2"><div><label>Contacto</label><input name="contacto" autocomplete="name"></div><div><label>Teléfono / WhatsApp</label><input name="telefono" type="tel" inputmode="tel" autocomplete="tel"></div></div>
  <div class="grid2"><div><label>Origen</label><select name="origen"><option value="">Desconocido</option>${ORIGENES.map((o) => `<option>${o}</option>`).join('')}</select></div><div><label>${isv ? 'Servicio' : 'Servicio de interés'}</label><input name="servicio" placeholder="${isv ? 'Impermeabilizado' : 'Contenido, web…'}"></div></div>
  <label>Necesidad</label><textarea name="necesidad" placeholder="¿Qué necesita?"></textarea>
  ${isv ? `<label>Ubicación</label><div class="row"><input name="ubicacion" placeholder="Dirección o referencia" class="grow"><button type="button" class="btn" data-act="geo">📍</button></div><input type="hidden" name="lat"><input type="hidden" name="lng"><div class="xs mut" id="geo"></div>` : ''}
  <div class="grid2"><div><label>Próxima acción</label><input name="proxima_accion" value="${isv ? 'Evaluar solicitud' : 'Dar seguimiento'}"></div><div><label>Fecha</label><input type="date" name="proxima_fecha" value="${addDays(todayStr(), 2)}"></div></div>
  ${isv ? `<label>Fotos del problema (opcional)</label><input type="file" name="fotos" accept="image/*" multiple capture="environment">` : ''}
  <div class="actionbar"><button class="btn pri" type="submit">Guardar</button></div></form>`;
  return { title: 'Nuevo', html, bind(v) {
    const f = $('#nf', v);
    bindForm(f, async (d, key) => {
      const body = { empresa: d.empresa, tipo: d.tipo, cliente: { nombre: d.nombre, contacto: d.contacto, telefono: d.telefono }, origen: d.origen || null, servicio: d.servicio, titulo: d.servicio || d.nombre, necesidad: d.necesidad, proxima_accion: d.proxima_accion, proxima_fecha: d.proxima_fecha, ubicacion: d.ubicacion, lat: d.lat, lng: d.lng };
      const crear = async (extra = {}) => {
        const r = await POST('/api/oportunidades', { ...body, ...extra }, key + (extra.forzar ? 'f' : '') + (extra.client_id || ''));
        const files = f.elements.fotos?.files; if (files?.length) { toast('Subiendo fotos…'); for (const x of files) await subirFoto(x, 'opp', r.id, 'solicitud'); }
        toast('Guardado'); go(`/app/${secUrl(d.empresa)}/exp/${r.id}`);
      };
      try { await crear(); } catch (e) {
        if (e.data?.duplicados) {
          const s = sheet(`<h3>Posible duplicado</h3><p class="mut sm">Ya existe un registro parecido:</p>${e.data.duplicados.map((c) => `<div class="card row"><div class="grow"><b>${esc(c.nombre)}</b><div class="sm mut">${esc(c.contacto || '')} ${esc(c.telefono || '')}</div></div><button class="btn sm pri" data-use="${c.id}">Usar este</button></div>`).join('')}<button class="btn block" data-force style="margin-top:6px">Crear uno nuevo de todos modos</button>`);
          $$('[data-use]', s).forEach((b) => (b.onclick = async () => { closeSheet(); await crear({ client_id: +b.dataset.use }).catch((x) => toast(x.message, 4000)); }));
          $('[data-force]', s).onclick = async () => { closeSheet(); await crear({ forzar: true }).catch((x) => toast(x.message, 4000)); };
          const err = new Error('dup'); err.silent = true; throw err;
        }
        throw e;
      }
    }, { draftKey: 'nuevo-' + emp });
  } };
});
V.acts.geo = (el) => { const f = el.closest('form'); $('#geo', f).textContent = 'Buscando ubicación…';
  navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => { f.elements.lat.value = p.coords.latitude.toFixed(6); f.elements.lng.value = p.coords.longitude.toFixed(6); if (!f.elements.ubicacion.value) f.elements.ubicacion.value = 'Ubicación actual'; $('#geo', f).textContent = `Ubicación guardada (${f.elements.lat.value}, ${f.elements.lng.value})`; }, () => { $('#geo', f).textContent = 'No se pudo obtener la ubicación. Escribe la dirección.'; }, { enableHighAccuracy: true, timeout: 10000 }) : ($('#geo', f).textContent = 'Este dispositivo no permite ubicación.'); };

/* ---------- Expediente ---------- */
route(/^\/app\/(ventas|isoval)\/exp\/(\d+)$/, async (m) => {
  const o = await GET(`/api/oportunidades/${m[2]}`); const sec = secUrl(o.empresa); const c = o.cliente; const i = o.etapas.indexOf(o.etapa);
  const abiertas = o.propuestas.filter((p) => !['reemplazada', 'rechazada'].includes(p.estado));
  const vigente = abiertas[0]; const esRep = o.tipo === 'reparacion'; const L = esRep ? 'Cotización' : 'Propuesta';
  const maps = mapsLink(o);
  let primary = '';
  if (o.proyecto) primary = `<a class="btn pri" href="/app/proyecto/${o.proyecto.id}">Abrir proyecto / cobro</a>`;
  else if (vigente) primary = `<a class="btn pri" href="/app/propuesta/${vigente.id}">Abrir ${L.toLowerCase()} v${vigente.version}</a>`;
  else if (esRep && !o.citas.length && o.etapa !== 'cotizacion') primary = `<button class="btn pri" data-act="nueva-cita" data-opp="${o.id}">Programar visita</button>`;
  else if (!['perdida', 'cobrado'].includes(o.etapa) && V.me.rol !== 'limitado') primary = `<a class="btn pri" href="/app/propuesta/nueva?opp=${o.id}">Preparar ${L.toLowerCase()}</a>`;
  const next = o.etapas[i + 1]; const canMove = next && !['aceptada', 'proyecto', 'orden', 'cobrado'].includes(next) && !['perdida', 'cobrado'].includes(o.etapa) && V.me.rol !== 'limitado';
  const fol = o.actividades.map((a) => `<div class="it"><div class="sm ${a.tipo === 'seguimiento' ? 'b' : ''}">${a.tipo === 'seguimiento' ? '💬 Seguimiento ' : ''}${a.estado === 'borrador' ? pill('borrador', 'warn') : a.estado === 'enviado' ? pill('enviado', 'ok') : ''}</div><div class="pre sm">${esc(a.texto)}</div>
     ${a.tipo === 'seguimiento' ? `<div class="row wrap" style="margin-top:4px"><button class="btn sm" data-act="copiar" data-t="${esc(a.texto)}">Copiar</button>${c.telefono ? `<a class="btn sm" target="_blank" rel="noopener" href="${waLink(c.telefono, a.texto)}">WhatsApp</a>` : ''}${a.estado === 'borrador' ? `<button class="btn sm" data-act="marcar-enviado" data-id="${a.id}">Ya lo envié</button>` : ''}</div>` : ''}<div class="xs mut">${new Date(a.created_at).toLocaleString('es-MX', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' })}</div></div>`).join('');
  return { title: o.titulo, html: `<div class="row">${back(`/app/${sec}`, sec === 'ventas' ? 'Ventas' : 'ISOVAL')}<span class="grow"></span>${empPill(o.empresa)}</div>
  <h1 style="margin-top:8px">${esc(o.titulo)}</h1>
  <div class="card"><div class="row sb"><a href="/app/cliente/${c.id}" class="b">${esc(c.nombre)} ›</a>${pill(stageName(o.etapa), o.etapa === 'perdida' ? 'bad' : '')}</div><div class="sm mut">${esc(c.contacto || '')} ${esc(c.telefono || '')}</div>
   <div class="row wrap" style="margin-top:8px">${c.telefono ? `<a class="btn sm grow" href="tel:${esc(c.telefono)}">Llamar</a><a class="btn sm grow" target="_blank" rel="noopener" href="${waLink(c.telefono)}">WhatsApp</a>` : ''}${maps ? `<a class="btn sm grow" target="_blank" rel="noopener" href="${maps}">Mapa</a>` : ''}</div>
   <div class="steps">${o.etapas.map((e, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>${canMove ? `<button class="btn sm" data-act="mover" data-id="${o.id}" data-etapa="${next}">Mover a ${stageName(next)} ›</button>` : ''} ${!['perdida', 'cobrado'].includes(o.etapa) && !o.proyecto && V.me.rol !== 'limitado' ? `<button class="btn sm bad" data-act="perdida" data-id="${o.id}">Marcar perdida</button>` : ''}</div>
  ${o.necesidad || o.ubicacion ? `<div class="card sm">${o.necesidad ? `<div><b>Necesidad:</b> ${esc(o.necesidad)}</div>` : ''}${o.ubicacion ? `<div><b>Ubicación:</b> ${esc(o.ubicacion)}</div>` : ''}<div class="mut">Origen: ${esc(o.origen || 'desconocido')}${o.servicio ? ' · ' + esc(o.servicio) : ''}</div></div>` : ''}
  <h2>Próxima acción</h2><form class="card" id="paf"><input name="proxima_accion" value="${esc(o.proxima_accion || '')}" placeholder="¿Qué sigue?"><div class="row" style="margin-top:8px"><input type="date" name="proxima_fecha" value="${esc(o.proxima_fecha || '')}"><button class="btn" type="submit">Guardar</button></div></form>
  <h2>${esRep ? 'Visitas' : 'Reuniones'} <button class="btn sm" data-act="nueva-cita" data-opp="${o.id}">+ Agendar</button></h2>${o.citas.map((x) => `<div class="card row"><div class="grow"><b>${esc(fmtShort(x.fecha))} · ${x.hora}</b><div class="sm mut">${esc(x.titulo)}${x.estado !== 'programada' ? ' · ' + x.estado : ''}</div></div>${x.estado === 'programada' ? `<button class="btn sm" data-act="reprog" data-id="${x.id}">Reprogramar</button>` : ''}</div>`).join('') || '<div class="note">Sin citas.</div>'}
  <h2>${L}s</h2>${o.propuestas.map((p) => `<a class="card link row" href="/app/propuesta/${p.id}"><div class="grow"><b>v${p.version} · ${esc(p.titulo)}</b><div class="sm mut">${p.vigencia ? 'Vigente hasta ' + fecha(p.vigencia) : ''}</div></div><div class="right"><b>${mx(p.total)}</b><div>${pill(p.estado, p.estado === 'aceptada' ? 'ok' : '')}</div></div></a>`).join('') || '<div class="note">Aún no hay.</div>'}
  <h2>Fotos y evidencia</h2><div class="row wrap" style="margin-bottom:8px"><button class="btn sm" data-act="foto" data-entity="opp" data-id="${o.id}" data-nombre="solicitud" data-capture="1">📷 Foto del problema</button>${esRep ? `<button class="btn sm" data-act="foto" data-entity="opp" data-id="${o.id}" data-nombre="cierre" data-capture="1">✅ Evidencia de cierre</button>` : ''}</div>${gallery(o.archivos)}
  <h2>Actividad</h2><form id="nf2" class="row"><input name="texto" placeholder="Agregar nota…" class="grow" required><button class="btn" type="submit">+</button></form><div class="tl" style="margin-top:12px">${fol}</div>
  ${o.empresa === 'villeda' && !['perdida', 'cobrado'].includes(o.etapa) ? `<a class="btn block" style="margin-top:10px" href="/app/asistentes/ventas?opp=${o.id}">💬 Preparar seguimiento con el asistente</a>` : ''}
  ${primary ? `<div class="actionbar">${primary}</div>` : ''}`,
  bind(v) {
    bindForm($('#paf', v), async (d) => { await PATCH(`/api/oportunidades/${o.id}`, { proxima_accion: d.proxima_accion, proxima_fecha: d.proxima_fecha || null }); toast('Próxima acción guardada'); refresh(); });
    bindForm($('#nf2', v), async (d) => { await POST(`/api/oportunidades/${o.id}/actividades`, d); refresh(); });
  } };
});
V.acts.copiar = (el) => copyText(el.dataset.t);
V.acts.mover = async (el) => { try { await PATCH(`/api/oportunidades/${el.dataset.id}`, { etapa: el.dataset.etapa }); toast('Etapa actualizada'); refresh(); } catch (e) { toast(e.message, 4500); } };
V.acts.perdida = (el) => { const s = sheet(`<h3>Marcar como perdida</h3><form id="pf"><label>Motivo</label><input name="motivo" placeholder="Precio, no respondió, otro proveedor…" required><div style="margin-top:12px"><button class="btn bad block" type="submit">Marcar perdida</button></div></form>`); bindForm($('#pf', s), async (d) => { await PATCH(`/api/oportunidades/${el.dataset.id}`, { etapa: 'perdida', motivo_perdida: d.motivo }); closeSheet(); refresh(); }); };
V.acts['marcar-enviado'] = (el) => confirmSheet('¿Ya enviaste el mensaje?', 'Solo se marca como enviado cuando tú lo confirmas.', 'Sí, ya lo envié', async () => { await POST(`/api/actividades/${el.dataset.id}/enviado`, { confirmo: true }); toast('Marcado como enviado'); refresh(); });

/* ---------- Propuesta / cotización ---------- */
const CATS = [['servicio', 'Servicio'], ['material', 'Material'], ['mano_obra', 'Mano de obra'], ['traslado', 'Traslado'], ['honorarios', 'Honorarios'], ['otro', 'Otro']];
function editor(state, onSave, { arq, label }) {
  const rows = () => state.items.map((it, k) => `<div class="item" data-k="${k}"><input class="full" data-f="descripcion" value="${esc(it.descripcion)}" placeholder="Concepto (ej. Carrusel)" aria-label="Concepto"><input data-f="cantidad" inputmode="decimal" value="${it.cantidad}" aria-label="Cantidad"><input data-f="precio" inputmode="decimal" value="${it.precio}" placeholder="Precio" aria-label="Precio unitario"><div class="row"><span class="xs mut right grow">${mx(it.cantidad * it.precio)}</span><button type="button" class="btn sm" data-del="${k}" aria-label="Quitar">✕</button></div>
    <select data-f="categoria" aria-label="Categoría">${CATS.map(([v, t]) => `<option value="${v}" ${it.categoria === v ? 'selected' : ''}>${t}</option>`).join('')}</select>${arq ? `<input data-f="etapa" value="${esc(it.etapa || '')}" placeholder="Etapa (ej. Anteproyecto)" aria-label="Etapa">` : '<span></span>'}<label class="row" style="margin:0"><input type="checkbox" data-f="entregable" ${it.entregable ? 'checked' : ''}> <span class="xs">Entregable</span></label></div>`).join('');
  const total = () => state.items.reduce((s, i) => s + i.cantidad * i.precio, 0);
  const html = `<form id="pe"><label>Título</label><input name="titulo" value="${esc(state.titulo)}" required><label>Alcance</label><textarea name="alcance" placeholder="Qué incluye y qué no">${esc(state.alcance)}</textarea>
  <div class="grid3"><div><label>Anticipo %</label><input name="anticipo_pct" inputmode="decimal" value="${state.anticipo_pct}"></div><div><label>Revisiones</label><input name="revisiones" inputmode="numeric" value="${state.revisiones}"></div><div><label>Vigencia</label><input type="date" name="vigencia" value="${esc(state.vigencia)}"></div></div>
  <h2>Conceptos</h2><div id="items">${rows()}</div><button type="button" class="btn sm" id="add">+ Concepto</button><div class="row sb" style="margin:12px 0"><b>Total</b><b class="big" id="tot">${mx(total())}</b></div><div class="actionbar"><button class="btn pri" type="submit">Guardar ${label}</button></div></form>`;
  const bind = (v) => {
    const f = $('#pe', v); const draft = () => { try { localStorage.setItem('draft:prop:' + state.key, JSON.stringify(state)); } catch { /* */ } };
    const sync = () => { $('#tot', v).textContent = mx(total()); draft(); };
    f.addEventListener('input', (e) => { const row = e.target.closest('.item'); if (row) { const it = state.items[+row.dataset.k]; const k = e.target.dataset.f; it[k] = e.target.type === 'checkbox' ? e.target.checked : ['cantidad', 'precio'].includes(k) ? parseFloat(String(e.target.value).replace(',', '.')) || 0 : e.target.value; $('.xs.mut', row).textContent = mx(it.cantidad * it.precio); } else if (e.target.name) state[e.target.name] = e.target.value; sync(); });
    $('#add', v).onclick = () => { state.items.push({ descripcion: '', cantidad: 1, precio: 0, categoria: 'servicio', entregable: false, etapa: '' }); $('#items', v).innerHTML = rows(); sync(); };
    f.addEventListener('click', (e) => { const d = e.target.closest('[data-del]'); if (d && state.items.length > 1) { state.items.splice(+d.dataset.del, 1); $('#items', v).innerHTML = rows(); sync(); } });
    bindForm(f, async (_d, key) => { state.titulo = f.elements.titulo.value; state.alcance = f.elements.alcance.value; state.anticipo_pct = +f.elements.anticipo_pct.value || 0; state.revisiones = +f.elements.revisiones.value || 0; state.vigencia = f.elements.vigencia.value; await onSave({ ...state, items: state.items.map((i) => ({ ...i })) }, key); localStorage.removeItem('draft:prop:' + state.key); });
  };
  return { html, bind };
}
route(/^\/app\/propuesta\/nueva$/, async (_m, q) => {
  const o = await GET(`/api/oportunidades/${q.opp}`); const arq = o.tipo === 'arquitectura'; const label = o.tipo === 'reparacion' ? 'cotización' : 'propuesta';
  let saved = null; try { saved = JSON.parse(localStorage.getItem('draft:prop:n' + o.id)); } catch { /* */ }
  const state = saved || { key: 'n' + o.id, titulo: o.titulo, alcance: '', anticipo_pct: o.tipo === 'reparacion' ? 40 : 50, revisiones: 2, vigencia: addDays(todayStr(), 15), items: [{ descripcion: '', cantidad: 1, precio: 0, categoria: o.empresa === 'villeda' ? 'servicio' : o.tipo === 'reparacion' ? 'mano_obra' : 'honorarios', entregable: o.empresa === 'villeda', etapa: '' }] };
  const e = editor(state, async (b, key) => { const r = await POST(`/api/oportunidades/${o.id}/propuestas`, b, key); toast('Guardada como borrador'); go(`/app/propuesta/${r.id}`); }, { arq, label });
  return { title: 'Nueva ' + label, html: `<div class="row">${back(expUrl(o), 'Expediente')}<h1 class="grow" style="margin:0">Nueva ${label}</h1></div><div class="sm mut" style="margin:6px 0">${esc(o.cliente.nombre)}${saved ? ' · borrador recuperado' : ''}</div>${e.html}`, bind: e.bind };
});
route(/^\/app\/propuesta\/(\d+)$/, async (m, q) => {
  const p = await GET(`/api/propuestas/${m[1]}`); const o = await GET(`/api/oportunidades/${p.opp_id}`); const arq = o.tipo === 'arquitectura'; const rep = o.tipo === 'reparacion'; const label = rep ? 'cotización' : 'propuesta';
  const head = `<div class="row">${back(expUrl(o), 'Expediente')}<span class="grow"></span>${pill(p.estado, p.estado === 'aceptada' ? 'ok' : p.estado === 'rechazada' || p.estado === 'reemplazada' ? 'bad' : '')}</div>`;
  if (p.estado === 'borrador') {
    const state = { key: 'e' + p.id, titulo: p.titulo, alcance: p.alcance || '', anticipo_pct: p.anticipo_pct, revisiones: p.revisiones, vigencia: p.vigencia || '', items: p.items.map((i) => ({ descripcion: i.descripcion, cantidad: i.cantidad, precio: i.precio, categoria: i.categoria, entregable: !!i.entregable, etapa: i.etapa || '' })) };
    try { const d = JSON.parse(localStorage.getItem('draft:prop:e' + p.id)); if (d) Object.assign(state, d); } catch { /* */ }
    const e = editor(state, async (b) => { await PUT(`/api/propuestas/${p.id}`, b); toast('Borrador guardado'); refresh(); }, { arq, label });
    return { title: p.titulo, html: `${head}<h1>${esc(o.cliente.nombre)} · v${p.version}</h1>${e.html.replace('<div class="actionbar">', '<div class="actionbar" style="bottom:calc(var(--tab) + var(--safe-b) + 56px)">')}
      <div class="actionbar"><button class="btn" data-act="copiar-prop" data-id="${p.id}">Copiar</button><button class="btn" data-act="prop-enviada" data-id="${p.id}">Ya la envié</button><button class="btn pri" data-act="aceptar" data-id="${p.id}" data-n="${p.items.filter((i) => i.entregable).reduce((s, i) => s + Math.round(i.cantidad), 0)}">Cliente aceptó</button></div>`, bind: e.bind };
  }
  const items = p.items.map((i) => `<div class="card row"><div class="grow"><b>${esc(i.descripcion)}</b><div class="xs mut">${i.cantidad} × ${mx(i.precio)} · ${esc(i.categoria)}${i.etapa ? ' · ' + esc(i.etapa) : ''}${i.entregable ? ' · entregable' : ''}</div></div><b>${mx(i.importe)}</b></div>`).join('');
  const act = p.estado === 'aceptada' ? `<a class="btn pri" href="/app/proyecto/${p.proyecto_id}">Abrir proyecto</a>` : p.estado === 'enviada' ? `<button class="btn" data-act="copiar-prop" data-id="${p.id}">Copiar</button><button class="btn pri" data-act="aceptar" data-id="${p.id}" data-n="${p.items.filter((i) => i.entregable).reduce((s, i) => s + Math.round(i.cantidad), 0)}">Cliente aceptó</button>` : `<button class="btn pri" data-act="nueva-version" data-id="${p.id}">Nueva versión</button>`;
  return { title: p.titulo, html: `${head}<h1>${esc(p.titulo)}</h1><div class="sm mut">${esc(o.cliente.nombre)} · v${p.version}${p.vigencia ? ' · vigente hasta ' + fecha(p.vigencia) : ''}${p.estado === 'aceptada' ? ' · versión aceptada (se conserva sin cambios)' : ''}</div>${p.alcance ? `<div class="card sm pre" style="margin-top:10px">${esc(p.alcance)}</div>` : ''}<h2>Conceptos</h2>${items}
   <div class="card"><div class="row sb"><span>Total</span><b class="big">${mx(p.total)}</b></div><div class="row sb sm mut"><span>Anticipo ${p.anticipo_pct}%</span><span>${mx(p.anticipo)}</span></div><div class="row sb sm mut"><span>Revisiones incluidas</span><span>${p.revisiones}</span></div></div>
   <div class="row wrap">${['enviada'].includes(p.estado) || p.estado === 'aceptada' ? `<button class="btn sm" data-act="copiar-prop" data-id="${p.id}">Copiar texto</button>` : ''}${p.estado === 'enviada' ? `<button class="btn sm bad" data-act="rechazar" data-id="${p.id}">Rechazada</button><button class="btn sm" data-act="nueva-version" data-id="${p.id}">Nueva versión</button>` : ''}</div><div class="actionbar">${act}</div>` };
});
V.acts['copiar-prop'] = async (el) => { const t = await GET(`/api/propuestas/${el.dataset.id}/texto`); await copyText(t.texto); };
V.acts['prop-enviada'] = (el) => confirmSheet('¿Ya la compartiste con el cliente?', 'Se marcará como enviada. La app no envía mensajes por ti.', 'Sí, ya la envié', async () => { await POST(`/api/propuestas/${el.dataset.id}/enviada`, { confirmo: true }); toast('Marcada como enviada'); refresh(); });
V.acts.rechazar = (el) => confirmSheet('¿El cliente la rechazó?', 'Podrás crear una nueva versión.', 'Marcar rechazada', async () => { await POST(`/api/propuestas/${el.dataset.id}/rechazar`); refresh(); });
V.acts['nueva-version'] = async (el) => { const r = await POST(`/api/propuestas/${el.dataset.id}/version`, {}); go(`/app/propuesta/${r.id}`); };
V.acts.aceptar = (el) => {
  const id = el.dataset.id; const key = uid();
  confirmSheet('Confirmar aceptación', `Se conserva esta versión tal como está, se crea <b>un solo proyecto</b> y ${+el.dataset.n ? `<b>${el.dataset.n} entregables</b>` : 'su orden de trabajo'}. Es una acción tuya y explícita.`, 'Sí, el cliente aceptó', async () => {
    const r = await POST(`/api/propuestas/${id}/aceptar`, { confirmar: true }, key); toast(r.repetida ? 'Ya estaba aceptada' : 'Proyecto creado'); go(`/app/proyecto/${r.proyecto_id}`);
  });
};

/* ---------- Proyecto: entregables, cambios, pagos ---------- */
route(/^\/app\/proyecto\/(\d+)$/, async (m) => {
  const p = await GET(`/api/proyectos/${m[1]}`); const b = p.balance; const o = await GET(`/api/oportunidades/${p.opp_id}`);
  const fin = !!b; const canEdit = V.me.rol !== 'limitado';
  const ent = p.entregables.map((d) => `<div class="card row"><input type="checkbox" ${d.estado === 'entregado' ? 'checked' : ''} data-act="entregable" data-id="${d.id}" aria-label="Entregado" ${canEdit ? '' : 'disabled'}><div class="grow ${d.estado === 'entregado' ? 'mut' : ''}"><div>${esc(d.titulo)}</div><div class="xs mut">${d.fecha_entrega ? 'Entrega ' + fecha(d.fecha_entrega) : 'Sin fecha'}</div></div>${canEdit ? `<input type="date" style="width:150px" value="${esc(d.fecha_entrega || '')}" data-act="fecha-entrega" data-id="${d.id}" aria-label="Fecha de entrega">` : ''}</div>`).join('');
  return { title: p.nombre, html: `<div class="row">${back(expUrl(o), 'Expediente')}<span class="grow"></span>${empPill(p.empresa)}</div><h1>${esc(p.nombre)}</h1><a class="sm b" href="/app/cliente/${p.cliente.id}">${esc(p.cliente.nombre)} ›</a>
  ${fin ? `<div class="grid3" style="margin-top:10px"><div class="kpi"><div class="l">Acordado</div><div class="n">${mx(b.acordado)}</div></div><div class="kpi"><div class="l">Cambios aprobados</div><div class="n">${mx(b.cambios_aprobados)}</div></div><div class="kpi"><div class="l">Pagado</div><div class="n">${mx(b.pagado)}</div></div><div class="kpi"><div class="l">Saldo</div><div class="n" id="saldo" data-v="${b.saldo}">${mx(b.saldo)}</div></div></div>${b.cambios_pendientes ? `<div class="note" style="margin-top:8px">Cambios pendientes de aprobar: ${mx(b.cambios_pendientes)} (no afectan el saldo hasta aprobarse)</div>` : ''}${b.anticipo_pendiente ? `<div class="note" style="margin-top:8px">Anticipo pendiente: ${mx(b.anticipo_pendiente)}</div>` : ''}` : ''}
  ${fin ? `<h2>Pagos</h2>${p.pagos.map((x) => `<div class="card row"><div class="grow"><b>${esc(x.categoria)}</b><div class="xs mut">${fecha(x.fecha)} ${esc(x.metodo || '')}</div></div><b>${mx(x.monto)}</b></div>`).join('') || '<div class="note">Sin pagos registrados.</div>'}
  <h2>Cambios de alcance ${canEdit ? '<button class="btn sm" data-act="nuevo-cambio" data-id="' + p.id + '">+ Cambio</button>' : ''}</h2>${p.cambios.map((c) => `<div class="card"><div class="row"><div class="grow"><b>${esc(c.descripcion)}</b><div class="xs mut">${fecha(c.fecha)}</div></div><b>${mx(c.importe)}</b>${pill(c.estado, c.estado === 'aprobado' ? 'ok' : c.estado === 'rechazado' ? 'bad' : 'warn')}</div>${c.estado === 'pendiente' && canEdit ? `<div class="row" style="margin-top:8px"><button class="btn sm grow" data-act="cambio" data-id="${c.id}" data-e="rechazado">Rechazar</button><button class="btn sm pri grow" data-act="cambio" data-id="${c.id}" data-e="aprobado">Aprobar</button></div>` : ''}</div>`).join('') || '<div class="note">Sin cambios.</div>'}` : ''}
  ${p.entregables.length ? `<h2>Entregables (${p.entregables.filter((d) => d.estado === 'entregado').length}/${p.entregables.length})</h2>${ent}` : ''}
  ${p.empresa === 'villeda' ? `<h2>Vista previa y pendientes</h2><form class="card" id="prv"><label>Vista previa (URL)</label><input name="preview_url" type="url" inputmode="url" value="${esc(p.preview_url || '')}" placeholder="https://…"><div style="margin-top:8px" class="row"><button class="btn" type="submit">Guardar</button>${p.preview_url ? `<a class="btn" target="_blank" rel="noopener" href="${esc(p.preview_url)}">Abrir</a>` : ''}<a class="btn" href="/app/asistentes/web?project=${p.id}">Requisitos web</a></div></form>${p.tareas.map((t) => `<div class="card row"><input type="checkbox" ${t.hecha ? 'checked' : ''} data-act="tarea-hecha2" data-id="${t.id}"><span class="${t.hecha ? 'mut' : ''}">${esc(t.titulo)}</span></div>`).join('')}` : ''}
  ${fin && b.saldo > 0 && canEdit ? `<div class="actionbar"><button class="btn pri" data-act="pago" data-id="${p.id}" data-saldo="${b.saldo}">Registrar pago</button></div>` : ''}`,
  bind(v) { const f = $('#prv', v); f && bindForm(f, async (d) => { await PATCH(`/api/proyectos/${p.id}`, { preview_url: d.preview_url }); toast('Vista previa guardada'); refresh(); }); } };
});
V.acts.entregable = async (el) => { await PATCH(`/api/entregables/${el.dataset.id}`, { estado: el.checked ? 'entregado' : 'pendiente' }); refresh(); };
V.acts['fecha-entrega'] = () => {};
document.addEventListener('change', async (e) => { const el = e.target; if (el.dataset?.act === 'fecha-entrega') { await PATCH(`/api/entregables/${el.dataset.id}`, { fecha_entrega: el.value || null }); toast('Fecha guardada'); } if (el.dataset?.act === 'tarea-hecha2') { await PATCH(`/api/tareas/${el.dataset.id}`, { hecha: el.checked }); refresh(); } });
V.acts.cambio = async (el) => { try { await PATCH(`/api/cambios/${el.dataset.id}`, { estado: el.dataset.e }); toast(el.dataset.e === 'aprobado' ? 'Cambio aprobado' : 'Cambio rechazado'); refresh(); } catch (e) { toast(e.message, 4000); } };
V.acts['nuevo-cambio'] = (el) => { const s = sheet(`<h3>Cambio de alcance</h3><form id="cf"><label>Descripción</label><input name="descripcion" required><div class="grid2"><div><label>Importe (MXN)</label><input name="importe" inputmode="decimal" required></div><div><label>Fecha</label><input type="date" name="fecha" value="${todayStr()}"></div></div><div class="note" style="margin-top:8px">Queda pendiente: solo suma al saldo cuando lo apruebes.</div><div style="margin-top:12px"><button class="btn pri block" type="submit">Guardar cambio</button></div></form>`);
  bindForm($('#cf', s), async (d, key) => { await POST(`/api/proyectos/${el.dataset.id}/cambios`, { ...d, importe: parseFloat(String(d.importe).replace(/[$,]/g, '')) }, key); closeSheet(); toast('Cambio registrado (pendiente)'); refresh(); }); };
V.acts.pago = (el) => { const s = sheet(`<h3>Registrar pago</h3><p class="mut sm">Saldo actual: <b>${mx(+el.dataset.saldo)}</b></p><form id="pgf"><label>Monto (MXN)</label><input name="monto" inputmode="decimal" value="${el.dataset.saldo}" required autofocus><div class="grid2"><div><label>Fecha</label><input type="date" name="fecha" value="${todayStr()}"></div><div><label>Método</label><select name="metodo"><option>Transferencia</option><option>Efectivo</option><option>Depósito</option><option>Tarjeta</option></select></div></div><div style="margin-top:12px"><button class="btn pri block" type="submit">Registrar pago</button></div></form>`);
  bindForm($('#pgf', s), async (d, key) => { const r = await POST(`/api/proyectos/${el.dataset.id}/pagos`, { ...d, monto: parseFloat(String(d.monto).replace(/[$,]/g, '')) }, key); closeSheet(); toast(`Pago ${r.categoria} registrado. Saldo ${mx(r.balance.saldo)}`, 3500); refresh(); }); };

/* ---------- Ficha de cliente ---------- */
route(/^\/app\/cliente\/(\d+)$/, async (m) => {
  const f = await GET(`/api/clientes/${m[1]}/ficha`); const c = f.cliente; const pc = f.proximo_compromiso;
  return { title: c.nombre, html: `<div class="row"><button class="btn sm" data-act="atras">‹ Volver</button><span class="grow"></span>${empPill(c.empresa)}</div><h1>${esc(c.nombre)}</h1><div class="sm mut">${esc(c.contacto || '')} ${esc(c.telefono || '')} ${esc(c.email || '')}</div>
  <div class="row wrap" style="margin:8px 0">${c.telefono ? `<a class="btn sm grow" href="tel:${esc(c.telefono)}">Llamar</a><a class="btn sm grow" target="_blank" rel="noopener" href="${waLink(c.telefono)}">WhatsApp</a>` : ''}</div>
  <div class="grid3">${f.saldo_por_cobrar != null ? `<div class="kpi"><div class="l">Falta por cobrar</div><div class="n">${mx(f.saldo_por_cobrar)}</div></div>` : ''}<div class="kpi"><div class="l">Próximo compromiso</div><div class="n" style="font-size:1rem">${pc ? (pc.inicio_local ? `${esc(fmtShort(pc.fecha))} ${pc.hora}<div class="xs mut">${esc(pc.titulo)}</div>` : `${fecha(pc.proxima_fecha)}<div class="xs mut">${esc(pc.proxima_accion || pc.titulo)}</div>`) : 'Ninguno'}</div></div></div>
  <h2>Qué se acordó</h2>${f.acuerdos.map((a) => `<a class="card link row" href="/app/propuesta/${a.id}"><div class="grow"><b>${esc(a.titulo)}</b><div class="xs mut">v${a.version} · aceptada ${a.accepted_at ? fecha(a.accepted_at.slice(0, 10)) : ''} · anticipo ${a.anticipo_pct}% · ${a.revisiones} revisiones</div></div><b>${mx(a.total)}</b></a>`).join('') || '<div class="note">Sin propuestas aceptadas.</div>'}
  <h2>Qué cambió</h2>${f.cambios.map((x) => `<div class="card row"><div class="grow">${esc(x.descripcion)}<div class="xs mut">${fecha(x.fecha)}</div></div><b>${mx(x.importe)}</b>${pill(x.estado, x.estado === 'aprobado' ? 'ok' : x.estado === 'rechazado' ? 'bad' : 'warn')}</div>`).join('') || '<div class="note">Sin cambios de alcance.</div>'}
  ${f.pagos ? `<h2>Qué se ha pagado</h2>${f.pagos.map((x) => `<div class="card row"><div class="grow"><b>${esc(x.categoria)}</b><div class="xs mut">${fecha(x.fecha)}</div></div><b>${mx(x.monto)}</b></div>`).join('') || '<div class="note">Sin pagos.</div>'}` : ''}
  <h2>Proyectos</h2>${f.proyectos.map((p) => `<a class="card link row" href="/app/proyecto/${p.id}"><div class="grow"><b>${esc(p.nombre)}</b></div>${p.balance ? `<div class="right"><b>${mx(p.balance.saldo)}</b><div class="xs mut">saldo</div></div>` : ''}</a>`).join('') || '<div class="note">Sin proyectos.</div>'}
  <h2>Expedientes</h2>${f.expedientes.map((o) => `<a class="card link row" href="/app/${secUrl(c.empresa)}/exp/${o.id}"><div class="grow"><b>${esc(o.titulo)}</b></div>${pill(stageName(o.etapa))}</a>`).join('')}${gallery(f.archivos)}` };
});
V.acts.atras = (_e, ev) => { ev.preventDefault(); history.length > 1 ? history.back() : go('/app'); };

/* ---------- Finanzas ---------- */
route(/^\/app\/finanzas$/, async (_m, q) => {
  const emp = q.empresa || V.me.finanzas[0]; const d = await GET(`/api/finanzas?empresa=${emp}`);
  const chips = V.me.finanzas.map((e) => `<a class="chip ${emp === e ? 'on' : ''}" href="/app/finanzas?empresa=${e}">${EMP[e]}</a>`).join('');
  const movs = d.movimientos.map((m) => `<div class="card row"><div class="grow"><b>${esc(m.concepto || m.categoria)}</b><div class="xs mut">${fecha(m.fecha)} · ${esc(m.categoria)}</div></div><b style="color:var(--${m.tipo === 'gasto' ? 'bad' : 'ok'})">${m.tipo === 'gasto' ? '−' : '+'}${mx(m.monto)}</b></div>`).join('') || '<div class="note">Sin movimientos.</div>';
  const kp = emp === 'personal' ? `<div class="grid3"><div class="kpi"><div class="l">Ingresos</div><div class="n">${mx(d.ingresos)}</div></div><div class="kpi"><div class="l">Gastos</div><div class="n">${mx(d.gastos)}</div></div><div class="kpi"><div class="l">Balance</div><div class="n">${mx(d.balance)}</div></div></div>`
    : `<div class="grid3"><div class="kpi"><div class="l">Aceptado</div><div class="n">${mx(d.aceptado)}</div></div><div class="kpi"><div class="l">Anticipos</div><div class="n">${mx(d.anticipos)}</div></div><div class="kpi"><div class="l">Pagos parciales/finales</div><div class="n">${mx(d.pagos_parciales)}</div></div><div class="kpi"><div class="l">Gastos</div><div class="n">${mx(d.gastos)}</div></div><div class="kpi"><div class="l">Por cobrar</div><div class="n">${mx(d.por_cobrar)}</div></div></div>
    <h2>Saldos por proyecto</h2>${d.proyectos.map((p) => `<a class="card link row" href="/app/proyecto/${p.id}"><div class="grow"><b>${esc(p.cliente)}</b><div class="xs mut">${esc(p.nombre)} · pagado ${mx(p.pagado)}</div></div><b>${mx(p.saldo)}</b></a>`).join('') || '<div class="note">Sin proyectos.</div>'}`;
  return { title: 'Finanzas', html: `<div class="row sb"><h1>Finanzas</h1><button class="btn sm pri" data-act="nuevo-mov" data-emp="${emp}">+ ${emp === 'personal' ? 'Movimiento' : 'Gasto'}</button></div><div class="chips">${chips}</div>${kp}<h2>Movimientos</h2>${movs}` };
}, 'finanzas');
V.acts['nuevo-mov'] = (el) => { const emp = el.dataset.emp; const s = sheet(`<h3>${emp === 'personal' ? 'Movimiento personal' : 'Gasto de ' + EMP[emp]}</h3><form id="mf">${emp === 'personal' ? '<label>Tipo</label><select name="tipo"><option value="gasto">Gasto</option><option value="ingreso">Ingreso</option></select>' : '<input type="hidden" name="tipo" value="gasto">'}<label>Concepto</label><input name="concepto" required><div class="grid2"><div><label>Monto</label><input name="monto" inputmode="decimal" required></div><div><label>Categoría</label><input name="categoria" placeholder="software, material…"></div></div><div style="margin-top:12px"><button class="btn pri block" type="submit">Guardar</button></div></form>`);
  bindForm($('#mf', s), async (d, key) => { await POST('/api/movimientos', { ...d, empresa: emp, monto: parseFloat(String(d.monto).replace(/[$,]/g, '')) }, key); closeSheet(); toast('Movimiento guardado'); refresh(); }); };

/* ---------- Tarea ---------- */
route(/^\/app\/tarea\/(\d+)$/, async (m) => {
  const t = await GET(`/api/tareas/${m[1]}`);
  return { title: t.titulo, html: `<div class="row">${back('/app', 'Mi día')}<span class="grow"></span>${empPill(t.empresa)}</div><h1>${esc(t.titulo)}</h1><div class="card"><div class="sm mut">${esc(t.categoria)} · ${t.fecha ? fecha(t.fecha) : 'sin fecha'} ${esc(t.hora || '')}</div><div class="row" style="margin-top:10px"><button class="btn grow" data-act="tarea-hecha" data-id="${t.id}">Marcar hecha</button><button class="btn grow" data-act="tarea-prio" data-id="${t.id}" data-on="${t.prioridad ? 0 : 1}">${t.prioridad ? 'Quitar prioridad' : 'Hacer prioridad'}</button></div></div>` };
});

/* ---------- Asistentes ---------- */
const ASIS = [['ventas', 'Ventas'], ['contenido', 'Contenido'], ['web', 'Web y sistemas'], ['campanas', 'Campañas'], ['finanzas', 'Finanzas'], ['personal', 'Personal']];
const asisChips = (t) => `<div class="chips">${ASIS.filter(([k]) => (k === 'personal' ? V.me.personal : k === 'finanzas' ? V.me.finanzas.length : V.me.empresas.length)).map(([k, n]) => `<a class="chip ${t === k ? 'on' : ''}" href="/app/asistentes/${k}">${n}</a>`).join('')}</div>`;
const ia = (r) => (r.conexion_faltante ? `<div class="note">Modo local (sin IA externa). Falta conexión: <b>${esc(r.conexion_faltante)}</b>. El resultado se guardó igual y puedes retomarlo.</div>` : '');
route(/^\/app\/asistentes$/, async () => { setTimeout(() => go('/app/asistentes/ventas', true)); return { html: '' }; }, 'asistentes');
route(/^\/app\/asistentes\/(\w+)$/, async (m, q) => {
  const t = m[1]; const head = `<h1>Asistentes</h1>${asisChips(t)}`;
  if (t === 'ventas') {
    const opps = (await GET('/api/oportunidades?empresa=villeda&estado=abiertas&limit=100'));
    const sel = q.opp || (opps[0] && opps[0].id); const hist = sel ? await GET(`/api/asistentes/salidas?tipo=ventas&opp_id=${sel}`) : [];
    return { title: 'Asistente de ventas', html: `${head}<div class="card"><label>Prospecto</label><select id="aopp">${opps.map((o) => `<option value="${o.id}" ${+sel === o.id ? 'selected' : ''}>${esc(o.cliente)} — ${esc(o.titulo)}</option>`).join('')}</select>
      <div class="grid2"><div><label>Próxima acción (fecha)</label><input type="date" id="afe" value="${addDays(todayStr(), 3)}"></div><div style="display:flex;align-items:flex-end"><button class="btn pri block" id="agen">Preparar seguimiento</button></div></div></div><div id="aout"></div>
      <h2>Guardados</h2>${hist.map((h) => `<div class="card"><div class="xs mut">${new Date(h.created_at).toLocaleString('es-MX', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' })}</div><div class="pre sm">${esc(h.contenido.mensaje)}</div><div class="row" style="margin-top:6px"><button class="btn sm" data-act="copiar" data-t="${esc(h.contenido.mensaje)}">Copiar</button><a class="btn sm" href="/app/ventas/exp/${h.opp_id}">Abrir expediente</a></div></div>`).join('') || '<div class="note">Aún no hay borradores.</div>'}`,
      bind(v) {
        const run = async () => { const out = $('#aout', v); out.innerHTML = '<div class="skel"></div>'; try {
          const r = await POST('/api/asistentes/ventas', { opp_id: +$('#aopp', v).value, guardar: false }); const x = r.resultado;
          out.innerHTML = `<div class="card"><div class="row wrap">${pill(x.contexto.etapa)}${pill(x.contexto.dias_sin_contacto + ' días sin contacto')}${x.contexto.propuesta ? pill('propuesta ' + x.contexto.propuesta) : ''}</div><label>Mensaje (editable)</label><textarea id="amsg" style="min-height:140px">${esc(x.mensaje)}</textarea><div class="row wrap" style="margin-top:8px"><button class="btn pri grow" id="asave">Guardar borrador</button><button class="btn grow" id="acopy">Copiar</button>${x.telefono ? `<a class="btn grow" id="awa" target="_blank" rel="noopener" href="${waLink(x.telefono, x.mensaje)}">WhatsApp</a>` : ''}</div><div class="xs mut" style="margin-top:6px">Guardar no envía nada. Marca “enviado” solo después de mandarlo.</div></div>${ia(r)}`;
          const msg = () => $('#amsg', v).value; $('#acopy', v).onclick = () => copyText(msg()); const wa = $('#awa', v); wa && wa.addEventListener('click', () => { wa.href = waLink(x.telefono, msg()); });
          $('#asave', v).onclick = async (e) => { e.target.disabled = true; try { await POST('/api/asistentes/ventas', { opp_id: +$('#aopp', v).value, guardar: true, mensaje: msg(), fecha_proxima: $('#afe', v).value }); toast('Borrador guardado en el prospecto'); refresh(); } catch (er) { toast(er.message, 4000); e.target.disabled = false; } };
        } catch (e) { out.innerHTML = `<div class="err">${esc(e.message)}</div>`; } };
        $('#agen', v).onclick = run; $('#aopp', v).onchange = (e) => go(`/app/asistentes/ventas?opp=${e.target.value}`); if (q.opp) run();
      } };
  }
  if (t === 'contenido') {
    const cs = (await GET('/api/clientes?empresa=villeda')); const cid = +(q.cliente || (cs[0] && cs[0].id) || 0);
    if (!cid) return { title: 'Contenido', html: `${head}<div class="note">Aún no hay clientes de VILLEDA.</div>` };
    const [marca0, proys, hist] = await Promise.all([GET(`/api/marcas/${cid}`), GET('/api/proyectos?empresa=villeda'), GET(`/api/asistentes/salidas?tipo=contenido&client_id=${cid}`)]);
    const marca = marca0 && marca0.id ? marca0 : null; const mine = proys.filter((p) => p.client_id === cid);
    return { title: 'Asistente de contenido', html: `${head}<div class="card"><label>Cliente / marca</label><select id="ccli">${cs.map((c) => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></div>
      <h2>Ficha de marca ${marca?.aprobado ? pill('aprobada', 'ok') : pill('sin aprobar', 'warn')}</h2><form class="card" id="mbf"><label>Voz y tono</label><textarea name="voz" placeholder="Cálida, directa, sin tecnicismos…">${esc(marca?.voz || '')}</textarea><label class="row"><input type="checkbox" name="aprobado" ${marca?.aprobado ? 'checked' : ''}> Marca aprobada por el cliente</label><button class="btn block" type="submit" style="margin-top:8px">Guardar ficha</button></form>
      ${marca ? `<div class="card"><div class="row sb"><b>Logo</b>${marca.logo ? pill('cargado', 'ok') : pill('falta', 'warn')}</div><div class="row wrap" style="margin:8px 0"><button class="btn sm" data-act="foto" data-entity="brand" data-id="${marca.id}" data-nombre="logo">Subir logo</button><button class="btn sm" data-act="foto" data-entity="brand" data-id="${marca.id}" data-nombre="foto">Subir fotos aprobadas</button></div>${gallery(marca.fotos.map((f) => ({ ...f, mime: 'image/jpeg' })))}${marca.logo ? `<img alt="Logo" src="/api/archivos/${marca.logo.id}" style="max-height:60px;margin-top:8px">` : ''}</div>` : ''}
      <h2>Generar</h2><div class="card"><label>Proyecto donde se guarda</label><select id="cpro">${mine.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('') || '<option value="">(sin proyecto: acepta una propuesta primero)</option>'}</select><label>Piezas</label><input id="cn" inputmode="numeric" value="4"><button class="btn pri block" id="cgen" style="margin-top:10px" ${mine.length ? '' : 'disabled'}>Generar borrador</button></div><div id="cout"></div>
      <h2>Borradores guardados</h2>${hist.map((h) => `<div class="card"><b>${esc(h.titulo)}</b><div class="xs mut">${new Date(h.created_at).toLocaleDateString('es-MX')} · ${esc(h.provider)}</div>${h.contenido.piezas.map((p) => `<div class="sm">${p.n}. ${esc(p.tema)}</div>`).join('')}${h.project_id ? `<a class="btn sm" style="margin-top:6px" href="/app/proyecto/${h.project_id}">Abrir proyecto</a>` : ''}</div>`).join('') || '<div class="note">Sin borradores.</div>'}`,
      bind(v) {
        $('#ccli', v).onchange = (e) => go(`/app/asistentes/contenido?cliente=${e.target.value}`);
        bindForm($('#mbf', v), async (d) => { await PUT(`/api/marcas/${cid}`, { voz: d.voz, aprobado: !!d.aprobado }); toast('Ficha guardada'); refresh(); });
        $('#cgen', v).onclick = async (e) => { e.target.disabled = true; const out = $('#cout', v); try { const r = await POST('/api/asistentes/contenido', { client_id: cid, project_id: +$('#cpro', v).value || undefined, piezas: +$('#cn', v).value || 4 }); const x = r.resultado;
          out.innerHTML = `<div class="card"><b>Concepto</b><p class="sm">${esc(x.concepto)}</p><b>Orden de piezas</b>${x.piezas.map((p) => `<div class="card"><div class="b">${p.n}. ${esc(p.tema)}</div><div class="sm pre">${esc(p.copy)}</div><div class="xs mut">CTA: ${esc(p.cta)} · ${p.materiales.map(esc).join(', ')}</div></div>`).join('')}${x.faltantes.length ? `<div class="note"><b>Materiales faltantes</b><br>${x.faltantes.map(esc).join('<br>')}</div>` : ''}${x.temas_evitados.length ? `<div class="xs mut" style="margin-top:6px">Temas ya usados (evitados): ${x.temas_evitados.map(esc).join(', ')}</div>` : ''}</div>${ia(r)}<div class="note">Guardado como borrador en el proyecto.</div>`; } catch (er) { out.innerHTML = `<div class="err">${esc(er.message)}</div>`; e.target.disabled = false; } };
      } };
  }
  if (t === 'web') {
    const all = await GET('/api/proyectos'); const proys = all.sort((a, b) => (a.empresa === 'villeda' ? 0 : 1) - (b.empresa === 'villeda' ? 0 : 1)); const pid = +(q.project || (proys[0] && proys[0].id) || 0);
    const hist = pid ? await GET(`/api/asistentes/salidas?tipo=web&project_id=${pid}`) : [];
    return { title: 'Web y sistemas', html: `${head}<div class="card"><label>Proyecto</label><select id="wp">${proys.map((p) => `<option value="${p.id}" ${p.id === pid ? 'selected' : ''}>${esc(p.cliente)} — ${esc(p.nombre)}</option>`).join('')}</select><button class="btn pri block" id="wgen" style="margin-top:10px" ${pid ? '' : 'disabled'}>Convertir alcance en requisitos y tareas</button></div><div id="wout"></div>
      <h2>Guardados</h2>${hist.map((h) => `<div class="card"><div class="xs mut">${new Date(h.created_at).toLocaleDateString('es-MX')}</div><b class="sm">Checklist de entrega</b>${h.contenido.checklist_entrega.map((c) => `<div class="sm">☐ ${esc(c)}</div>`).join('')}<a class="btn sm" style="margin-top:6px" href="/app/proyecto/${h.project_id}">Abrir proyecto</a></div>`).join('') || '<div class="note">Sin resultados guardados.</div>'}`,
      bind(v) { $('#wp', v) && ($('#wp', v).onchange = (e) => go(`/app/asistentes/web?project=${e.target.value}`));
        $('#wgen', v).onclick = async (e) => { e.target.disabled = true; try { const r = await POST('/api/asistentes/web', { project_id: +$('#wp', v).value }); const x = r.resultado; $('#wout', v).innerHTML = `<div class="card"><b>Requisitos</b>${x.requisitos.map((c) => `<div class="sm">• ${esc(c)}</div>`).join('')}<b style="display:block;margin-top:8px">Tareas (${x.tareas_nuevas} nuevas en el proyecto)</b>${x.tareas.map((c) => `<div class="sm">☐ ${esc(c)}</div>`).join('')}<b style="display:block;margin-top:8px">Comprobaciones de entrega</b>${x.checklist_entrega.map((c) => `<div class="sm">☐ ${esc(c)}</div>`).join('')}${x.aviso_preview ? `<div class="note" style="margin-top:8px">${esc(x.aviso_preview)}</div>` : ''}</div>`; e.target.disabled = false; } catch (er) { $('#wout', v).innerHTML = `<div class="err">${esc(er.message)}</div>`; e.target.disabled = false; } }; } };
  }
  if (t === 'campanas') {
    const cs = await GET('/api/campanas');
    return { title: 'Campañas', html: `${head}<div class="row sb"><span class="mut sm">Asigna la campaña desde el expediente para ligar consultas y ventas.</span><button class="btn sm pri" data-act="nueva-camp">+ Campaña</button></div>${cs.map((c) => `<div class="card"><div class="row sb"><b>${esc(c.nombre)}</b><b>${mx(c.inversion)}</b></div><div class="grid3" style="margin-top:8px"><div class="kpi"><div class="l">Consultas</div><div class="n">${c.consultas}</div></div><div class="kpi"><div class="l">Propuestas</div><div class="n">${c.propuestas}</div></div><div class="kpi"><div class="l">Ventas</div><div class="n">${c.ventas}</div></div><div class="kpi"><div class="l">Costo/consulta</div><div class="n">${c.costo_por_consulta == null ? '—' : mx(c.costo_por_consulta)}</div></div><div class="kpi"><div class="l">Costo/venta</div><div class="n">${c.costo_por_venta == null ? '—' : mx(c.costo_por_venta)}</div></div><div class="kpi"><div class="l">Retorno (ROAS)</div><div class="n">${c.roas == null ? '—' : c.roas + '×'}</div></div></div>${c.nota ? `<div class="note" style="margin-top:8px">${esc(c.nota)}</div>` : ''}</div>`).join('') || '<div class="note">Sin campañas.</div>'}${cs.length ? '<button class="btn block" data-act="guardar-camp">Guardar resultados de hoy</button>' : ''}` };
  }
  if (t === 'finanzas') {
    const emp = q.empresa || V.me.finanzas.filter((e) => e !== 'personal')[0]; if (!emp) return { title: 'Finanzas', html: `${head}<div class="note">No tienes permiso de finanzas de empresa.</div>` };
    const hist = await GET('/api/asistentes/salidas?tipo=finanzas');
    return { title: 'Asistente de finanzas', html: `${head}<div class="chips">${V.me.finanzas.filter((e) => e !== 'personal').map((e) => `<a class="chip ${emp === e ? 'on' : ''}" href="/app/asistentes/finanzas?empresa=${e}">${EMP[e]}</a>`).join('')}</div><button class="btn pri block" data-act="gen-fin" data-emp="${emp}">Generar resumen de ${EMP[emp]}</button><div id="fout" style="margin-top:10px"></div><div class="note">Los movimientos personales no se incluyen aquí: se consultan solo en Finanzas › Personal.</div>
      <h2>Resúmenes guardados</h2>${hist.map((h) => `<div class="card sm"><b>${esc(h.titulo)}</b><div>Aceptado ${mx(h.contenido.aceptado)} · Pagado ${mx(h.contenido.pagado)} · Por cobrar ${mx(h.contenido.por_cobrar)} · Gastos ${mx(h.contenido.gastos)}</div></div>`).join('') || '<div class="note">Sin resúmenes.</div>'}` };
  }
  if (t === 'personal') {
    const r = await POST('/api/asistentes/personal', {}); const G = { clientes: 'Compromisos de clientes', tec: 'Tec', personal: 'Tareas personales', gimnasio: 'Gimnasio' };
    return { title: 'Organización personal', html: `${head}<div class="note">Reúne los próximos 7 días. Cada elemento abre su registro original.</div>${Object.entries(G).map(([k, n]) => { const it = r.resultado.items.filter((i) => i.grupo === k); return `<h2>${n} <span class="pill">${it.length}</span></h2>${it.map((i) => `<a class="card link row" href="${esc(i.ruta)}"><span class="grow">${esc(i.titulo)}</span><span class="xs mut">${i.fecha ? fecha(i.fecha) : ''}</span></a>`).join('') || '<div class="note">Nada.</div>'}`; }).join('')}` };
  }
  return { html: `${head}<div class="note">Asistente no disponible.</div>` };
}, 'asistentes');
V.acts['nueva-camp'] = () => { const s = sheet(`<h3>Nueva campaña</h3><form id="cpf"><label>Nombre</label><input name="nombre" required><label>Inversión (MXN)</label><input name="inversion" inputmode="decimal" required><div style="margin-top:12px"><button class="btn pri block" type="submit">Guardar</button></div></form>`); bindForm($('#cpf', s), async (d, k) => { await POST('/api/campanas', { ...d, inversion: parseFloat(d.inversion) }, k); closeSheet(); refresh(); }); };
V.acts['guardar-camp'] = async () => { await POST('/api/asistentes/campanas'); toast('Resultados guardados'); };
V.acts['gen-fin'] = async (el) => { const r = await POST('/api/asistentes/finanzas', { empresa: el.dataset.emp }); const x = r.resultado; $('#fout').innerHTML = `<div class="grid3"><div class="kpi"><div class="l">Aceptado</div><div class="n">${mx(x.aceptado)}</div></div><div class="kpi"><div class="l">Pagado</div><div class="n">${mx(x.pagado)}</div></div><div class="kpi"><div class="l">Por cobrar</div><div class="n">${mx(x.por_cobrar)}</div></div><div class="kpi"><div class="l">Gastos</div><div class="n">${mx(x.gastos)}</div></div></div>${x.anticipos_pendientes.map((a) => `<div class="card sm">Anticipo pendiente: ${esc(a.cliente)} — ${mx(a.monto)}</div>`).join('')}`; toast('Resumen guardado'); };

/* ---------- Ajustes / integraciones ---------- */
route(/^\/app\/ajustes$/, async () => {
  const ints = await GET('/api/integraciones'); const feed = V.me.feed_token ? `${location.origin}/agenda.ics?t=${V.me.feed_token}` : null;
  const badge = { conectado: pill('Conectado', 'ok'), configurado: pill('Configurado', 'warn'), local: pill('Modo local', 'warn'), no_conectado: pill('No conectado', 'bad') };
  return { title: 'Ajustes', html: `<h1>Ajustes</h1><div class="card"><b>${esc(V.me.nombre)}</b><div class="sm mut">${esc(V.me.email)} · ${esc(V.me.rol)}</div><div class="xs mut">Zona horaria de operación: America/Mazatlan (Tepic)</div></div>
  <h2>Integraciones (estado real)</h2>${ints.map((i) => `<div class="card"><div class="row sb"><b>${esc(i.nombre)}</b>${badge[i.estado] || ''}</div><div class="sm mut">${esc(i.detalle)}</div></div>`).join('')}
  ${feed ? `<h2>Calendario en iPhone / iPad / Mac</h2><div class="card"><div class="sm mut">Suscríbete una vez y tus citas aparecen en Calendarios (solo lectura; se actualiza solo).</div><div class="row wrap" style="margin-top:8px"><a class="btn pri grow" href="${esc(feed.replace(/^https?:/, 'webcal:'))}">Suscribir en Calendarios</a><button class="btn grow" data-act="copiar" data-t="${esc(feed)}">Copiar enlace</button></div><div class="xs mut" style="margin-top:6px">El enlace es privado: no lo compartas.</div></div>` : ''}
  <h2>Instalar como app</h2><div class="note">iPhone/iPad: Safari › Compartir › “Agregar a pantalla de inicio”. Mac: Safari › Archivo › “Agregar al Dock”.</div><button class="btn block bad" data-act="logout" style="margin-top:12px">Cerrar sesión</button>` };
}, 'ajustes');
