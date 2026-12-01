'use strict';
/* VILLEDA — núcleo: API, router, utilidades, hojas, Mi día, captura rápida, agenda */
const V = (window.V = { me: null, routes: [], acts: {}, drafts: {} });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mx = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0);
const TZ = 'America/Mazatlan';
const todayStr = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
const addDays = (d, n) => { const [y, m, x] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, x + n)).toISOString().slice(0, 10); };
const fmtDay = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('es-MX', { ...o, timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const fmtShort = (d) => (d ? fmtDay(d, { weekday: 'short', day: 'numeric', month: 'short' }) : '—');
const EMP = { villeda: 'VILLEDA', isoval: 'ISOVAL', personal: 'Personal' };
const pill = (t, c = '') => `<span class="pill ${c}">${esc(t)}</span>`;
const empPill = (e) => pill(EMP[e] || e, e);
const waLink = (tel, text) => { let d = String(tel || '').replace(/\D/g, ''); if (d.length === 10) d = '52' + d; return `https://wa.me/${d}${text ? '?text=' + encodeURIComponent(text) : ''}`; };
const mapsLink = (o) => (o.lat != null ? `https://maps.apple.com/?ll=${o.lat},${o.lng}&q=${encodeURIComponent(o.ubicacion || 'Ubicación')}` : o.ubicacion ? `https://maps.apple.com/?q=${encodeURIComponent(o.ubicacion)}` : null);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
const stageName = (e) => ({ prospecto: 'Prospecto', seguimiento: 'Seguimiento', propuesta: 'Propuesta', aceptada: 'Aceptada', proyecto: 'Proyecto', entregado: 'Entregado', cobrado: 'Cobrado', perdida: 'Perdida', solicitud: 'Solicitud', evaluacion: 'Evaluación', visita: 'Visita', cotizacion: 'Cotización', orden: 'Orden de trabajo', cierre: 'Cierre', cobro: 'Cobro', levantamiento: 'Levantamiento', entrega: 'Entrega' }[e] || e);

/* ---------- API ---------- */
class ApiError extends Error { constructor(s, m, d) { super(m); this.status = s; this.data = d; } }
async function api(method, path, body, idem) {
  let r;
  try {
    r = await fetch(path, { method, credentials: 'same-origin', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(idem ? { 'idempotency-key': idem } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new ApiError(0, 'Sin conexión. Tus datos siguen en pantalla; reintenta cuando haya señal.'); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/api/login') { V.me = null; renderLogin(); throw new ApiError(401, 'Sesión vencida'); }
  if (!r.ok) throw new ApiError(r.status, j.error || 'Error', j);
  return j;
}
const GET = (p) => api('GET', p); const POST = (p, b, i) => api('POST', p, b ?? {}, i); const PATCH = (p, b) => api('PATCH', p, b); const PUT = (p, b) => api('PUT', p, b);
function toast(m, ms = 2600) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms); }
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch { /* */ } a.remove(); }
  toast('Copiado');
}

/* ---------- Hojas (bottom sheets) y formularios ---------- */
function sheet(html, { onClose } = {}) {
  closeSheet();
  const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'sheet';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
  document.body.appendChild(bg); bg._onClose = onClose;
  const f = $('input,textarea,select', bg); if (f && !/date|time/.test(f.type)) setTimeout(() => f.focus(), 50);
  return bg;
}
function closeSheet() { const s = $('#sheet'); if (s) { s._onClose && s._onClose(); s.remove(); } }
// Envía un formulario: bloquea doble clic, reutiliza la misma llave para reintentos y CONSERVA lo escrito si falla.
function bindForm(form, handler, { draftKey } = {}) {
  const key = uid();
  if (draftKey) {
    try { const d = JSON.parse(localStorage.getItem('draft:' + draftKey) || 'null'); if (d) for (const [k, v] of Object.entries(d)) { const el = form.elements[k]; if (el && el.type !== 'file') { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; } } } catch { /* */ }
    form.addEventListener('input', () => { try { const o = {}; for (const el of form.elements) if (el.name && el.type !== 'file') o[el.name] = el.type === 'checkbox' ? el.checked : el.value; localStorage.setItem('draft:' + draftKey, JSON.stringify(o)); } catch { /* */ } });
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (form.dataset.busy) return;
    const btn = $('button[type=submit]', form); const prev = btn && btn.textContent; form.dataset.busy = '1'; if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }
    $('.err', form)?.remove();
    try { await handler(Object.fromEntries(new FormData(form)), key, form); if (draftKey) localStorage.removeItem('draft:' + draftKey); }
    catch (err) {
      if (err.silent) return;
      const box = document.createElement('div'); box.className = 'err'; box.textContent = err.message; box.setAttribute('role', 'alert');
      (btn ? btn.parentElement : form).before(box); err.data?.duplicados && form.dispatchEvent(new CustomEvent('duplicados', { detail: err.data.duplicados }));
    } finally { delete form.dataset.busy; if (btn) { btn.disabled = false; btn.textContent = prev; } }
  });
}
const confirmSheet = (title, text, okLabel, onOk) => {
  const s = sheet(`<h3>${esc(title)}</h3><p class="mut">${text}</p><div class="row" style="margin-top:12px"><button class="btn grow" data-x>Cancelar</button><button class="btn pri grow" data-ok>${esc(okLabel)}</button></div>`);
  $('[data-x]', s).onclick = closeSheet;
  $('[data-ok]', s).onclick = async (e) => { e.target.disabled = true; e.target.textContent = 'Procesando…'; try { await onOk(); closeSheet(); } catch (err) { toast(err.message, 4000); e.target.disabled = false; e.target.textContent = okLabel; } };
};

/* ---------- Router ---------- */
const route = (re, fn, tab) => V.routes.push({ re, fn, tab });
function go(path, replace) { if (location.pathname + location.search === path) return render(); history[replace ? 'replaceState' : 'pushState']({}, '', path); render(); }
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="/app"]'); if (a && !e.metaKey && !e.ctrlKey && a.target !== '_blank') { e.preventDefault(); go(a.getAttribute('href')); return; }
  const el = e.target.closest('[data-act]'); if (el) { const f = V.acts[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); } }
});
window.addEventListener('popstate', () => render());
let renderSeq = 0;
async function render() {
  const seq = ++renderSeq; closeSheet();
  if (!V.me) return renderLogin();
  const url = new URL(location.href); const path = url.pathname.replace(/\/+$/, '') || '/app';
  const r = V.routes.find((x) => x.re.test(path));
  shell(r?.tab || '');
  const view = $('#view'); const y = window.scrollY;
  view.innerHTML = '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  if (!r) { view.innerHTML = '<div class="card">Página no encontrada. <a href="/app" class="b">Ir a Mi día</a></div>'; return; }
  try {
    const out = await r.fn(path.match(r.re), Object.fromEntries(url.searchParams));
    if (seq !== renderSeq) return;
    view.innerHTML = out.html; out.bind && out.bind(view);
    document.title = (out.title || 'VILLEDA') + ' · VILLEDA'; window.scrollTo(0, out.keepScroll ? y : 0);
  } catch (e) { if (seq === renderSeq && e.status !== 401) view.innerHTML = `<div class="err">${esc(e.message)}</div><button class="btn" data-act="reload">Reintentar</button>`; }
}
V.acts.reload = () => render();
const refresh = () => { const y = window.scrollY; return render().then(() => window.scrollTo(0, y)); };

/* ---------- Shell / navegación ---------- */
const ICON = {
  dia: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.5"/>',
  ventas: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>', isoval: '<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', mas: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  finanzas: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 010 3.6h-3a1.8 1.8 0 000 3.6h4.5"/>', asistentes: '<path d="M12 3l2.2 5.5L20 10l-4.4 3.7L17 20l-5-3-5 3 1.4-6.3L4 10l5.8-1.5z"/>', ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1.3l2-1.5-2-3.4-2.3.9a7 7 0 00-2.2-1.3L14 3h-4l-.4 2.4a7 7 0 00-2.2 1.3l-2.3-.9-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .9.1 1.3l-2 1.5 2 3.4 2.3-.9c.7.6 1.4 1 2.2 1.3L10 21h4l.4-2.4c.8-.3 1.5-.7 2.2-1.3l2.3.9 2-3.4-2-1.5c.1-.4.1-.9.1-1.3z"/>',
};
const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
function navItems() {
  const me = V.me; const L = [['dia', 'Mi día', '/app']];
  if (me.empresas.includes('villeda')) L.push(['ventas', 'Ventas', '/app/ventas']);
  if (me.empresas.includes('isoval') || me.rol === 'limitado') L.push(['isoval', 'ISOVAL', '/app/isoval']);
  L.push(['agenda', 'Agenda', '/app/agenda']);
  return L;
}
function shell(tab) {
  if (!$('#view')) {
    $('#root').innerHTML = `<div class="shell"><nav class="side" id="side"></nav><main><div id="view"></div></main></div><nav class="tabbar" id="tabbar"></nav><button class="fab" id="fab" data-act="captura" aria-label="Captura rápida">+</button>`;
  }
  const items = navItems(); const more = [['finanzas', 'Finanzas', '/app/finanzas'], ['asistentes', 'Asistentes', '/app/asistentes'], ['ajustes', 'Ajustes', '/app/ajustes']].filter((x) => x[0] !== 'finanzas' || V.me.finanzas.length);
  $('#side').innerHTML = `<div class="brand">VILLEDA</div>` + [...items, ...more].map(([k, t, h]) => `<a href="${h}" class="${tab === k ? 'on' : ''}">${ic(k)}${t}</a>`).join('');
  $('#tabbar').innerHTML = [...items, ['mas', 'Más', '/app/mas']].map(([k, t, h]) => `<a href="${h}" class="${tab === k || (k === 'mas' && ['finanzas', 'asistentes', 'ajustes', 'mas'].includes(tab)) ? 'on' : ''}">${ic(k)}<span>${t}</span></a>`).join('');
  $('#fab').style.display = ['dia', 'ventas', 'isoval', 'agenda'].includes(tab) ? '' : 'none';
}
route(/^\/app\/mas$/, async () => {
  const L = [['finanzas', 'Finanzas', 'Cobros, gastos y saldos'], ['asistentes', 'Asistentes', 'Ventas, contenido, web, campañas, finanzas y personal'], ['ajustes', 'Ajustes e integraciones', 'Estado real de WhatsApp, calendario e IA']].filter((x) => x[0] !== 'finanzas' || V.me.finanzas.length);
  return { title: 'Más', html: `<h1>Más</h1>${L.map(([k, t, d]) => `<a class="card link row" href="/app/${k}"><span style="width:26px">${ic(k)}</span><span class="grow"><b>${t}</b><div class="sm mut">${d}</div></span></a>`).join('')}<button class="btn block bad" data-act="logout">Cerrar sesión</button>` };
}, 'mas');

/* ---------- Login ---------- */
function renderLogin() {
  $('#root').innerHTML = `<form class="login" id="lf"><h1>VILLEDA</h1><p class="mut">Operación de VILLEDA, ISOVAL y tu día.</p>
  <label for="em">Correo</label><input id="em" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="off" required>
  <label for="pw">Contraseña</label><input id="pw" name="password" type="password" autocomplete="current-password" required>
  <div style="margin-top:14px"><button class="btn pri block" type="submit">Entrar</button></div></form>`;
  bindForm($('#lf'), async (d) => { V.me = await POST('/api/login', d); history.replaceState({}, '', location.pathname.startsWith('/app') ? location.pathname + location.search : '/app'); render(); });
}
V.acts.logout = async () => { await POST('/api/logout'); V.me = null; renderLogin(); };

/* ---------- Mi día ---------- */
route(/^\/app$/, async () => {
  const d = await GET('/api/dia'); const me = V.me;
  const ahora = new Intl.DateTimeFormat('es-MX', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const citas = d.citas.map((c) => `<div class="card"><div class="row"><div class="b" style="min-width:52px">${esc(c.hora)}</div><a class="grow" href="${esc(c.ruta)}"><div class="b">${esc(c.titulo)}</div><div class="sm mut">${esc(c.cliente || '')}${c.ubicacion ? ' · ' + esc(c.ubicacion) : ''}</div></a>${empPill(c.empresa)}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm grow" data-act="reprog" data-id="${c.id}">Reprogramar</button>${c.ubicacion ? `<a class="btn sm grow" target="_blank" rel="noopener" href="${mapsLink(c)}">Cómo llegar</a>` : ''}</div></div>`).join('');
  const tipoIcon = { seguimiento: '💬', entrega: '📦', tarea: '✅' };
  const prios = d.prioridades.map((p, i) => `<a class="card link row" href="${esc(p.ruta)}"><span class="b" style="font-size:1.3rem">${i + 1}</span><span class="grow"><b>${esc(p.titulo)}</b><div class="sm mut">${esc(p.sub || '')}</div></span>${p.sugerida ? pill('sugerida') : ''}</a>`).join('');
  const seg = d.seguimientos.map((s) => `<div class="card"><a class="row" href="${esc(s.ruta)}"><div class="grow"><div class="b">${esc(s.cliente)}</div><div class="sm mut">${esc(s.proxima_accion || s.titulo)}</div></div>${s.vencido ? pill('vencido ' + fmtShort(s.proxima_fecha), 'bad') : pill('hoy', 'warn')}${empPill(s.empresa)}</a>
    <div class="row wrap" style="margin-top:8px">${s.telefono ? `<a class="btn sm grow" target="_blank" rel="noopener" href="${waLink(s.telefono)}">WhatsApp</a>` : ''}${s.empresa === 'villeda' ? `<a class="btn sm grow" href="/app/asistentes/ventas?opp=${s.id}">Preparar mensaje</a>` : ''}<button class="btn sm grow" data-act="posponer" data-id="${s.id}">Mañana</button></div></div>`).join('');
  const ent = d.entregas.map((e) => `<div class="card row"><a class="grow" href="${esc(e.ruta)}"><div class="b">${esc(e.titulo)}</div><div class="sm mut">${esc(e.cliente)}${e.vencida ? ' · vencida' : ''}</div></a><button class="btn sm pri" data-act="entregado" data-id="${e.id}">Entregado</button></div>`).join('');
  const tar = d.tareas.map((t) => `<div class="card row"><input type="checkbox" data-act="tarea-hecha" data-id="${t.id}" aria-label="Hecha"><a class="grow" href="${esc(t.ruta)}"><div>${esc(t.titulo)}</div><div class="xs mut">${esc(t.cliente || t.categoria)}${t.fecha ? ' · ' + fmtShort(t.fecha) : ''}${t.vencida ? ' · vencida' : ''}</div></a><button class="btn sm" data-act="tarea-prio" data-id="${t.id}" data-on="${t.prioridad ? 0 : 1}" aria-label="Prioridad">${t.prioridad ? '★' : '☆'}</button></div>`).join('');
  return { title: 'Mi día', html: `<div class="row sb"><div><div class="mut sm">${esc(cap(ahora))}</div><h1>Hola, ${esc(me.nombre.split(' ')[0])}</h1></div>${d.por_cobrar != null ? `<a href="/app/finanzas" class="kpi"><div class="l">Por cobrar</div><div class="n">${mx(d.por_cobrar)}</div></a>` : ''}</div>
  <h2>Citas de hoy <span class="pill">${d.citas.length}</span></h2>${citas || '<div class="note">Sin citas hoy.</div>'}
  <h2>Tus 3 prioridades</h2>${prios || '<div class="note">Nada urgente. Marca con ☆ hasta 3 pendientes.</div>'}
  <h2>Seguimientos <span class="pill ${d.seguimientos.some((s) => s.vencido) ? 'bad' : ''}">${d.seguimientos.length}</span></h2>${seg || '<div class="note">Estás al día con tus seguimientos.</div>'}
  <h2>Entregas de hoy</h2>${ent || '<div class="note">Sin entregas pendientes.</div>'}
  <h2>Pendientes</h2>${tar || '<div class="note">Sin pendientes. Usa + para capturar uno.</div>'}` };
}, 'dia');
V.acts.posponer = async (el) => { await POST(`/api/seguimientos/${el.dataset.id}/posponer`, { fecha: addDays(todayStr(), 1) }); toast('Pospuesto a mañana'); refresh(); };
V.acts.entregado = async (el) => { await PATCH(`/api/entregables/${el.dataset.id}`, { estado: 'entregado' }); toast('Entrega registrada'); refresh(); };
V.acts['tarea-hecha'] = async (el) => { await PATCH(`/api/tareas/${el.dataset.id}`, { hecha: true }); toast('Hecho'); refresh(); };
V.acts['tarea-prio'] = async (el) => { try { await PATCH(`/api/tareas/${el.dataset.id}`, { prioridad: el.dataset.on === '1' }); refresh(); } catch (e) { toast(e.message, 3500); } };

/* ---------- Captura rápida ---------- */
V.acts.captura = (_el, _e, preset) => {
  const s = sheet(`<h3>Captura rápida</h3><form id="cq1"><label for="cqt">¿Qué necesitas recordar?</label><input id="cqt" name="texto" placeholder="El jueves confirmar la visita de ISOVAL" enterkeyhint="go" autocomplete="off" required value="${esc(preset || '')}"><div style="margin-top:10px"><button class="btn pri block" type="submit">Continuar</button></div></form><div id="cq2"></div>`);
  bindForm($('#cq1', s), async (d) => {
    const p = await POST('/api/captura/interpretar', d);
    const isCita = /visita|cita|junta|reuni/i.test(p.titulo) && !!p.hora;
    $('#cq1', s).style.display = 'none';
    $('#cq2', s).innerHTML = `<form id="cqf"><label>Título</label><input name="titulo" value="${esc(p.titulo)}" required>
      <div class="grid2"><div><label>Fecha</label><input type="date" name="fecha" value="${esc(p.fecha || '')}"></div><div><label>Hora</label><input type="time" name="hora" value="${esc(p.hora || '')}"></div></div>
      <label>Expediente</label><select name="opp_id"><option value="">Sin expediente</option>${p.expedientes.map((e, i) => `<option value="${e.id}" ${i === 0 ? 'selected' : ''}>${esc(e.cliente)} — ${esc(e.titulo)} (${EMP[e.empresa]})</option>`).join('')}</select>
      <div class="grid2"><div><label>Guardar como</label><select name="como"><option value="tarea">Tarea</option><option value="cita" ${isCita ? 'selected' : ''}>Cita con hora</option></select></div>
      <div><label>Categoría</label><select name="categoria"><option value="cliente" ${p.categoria === 'cliente' ? 'selected' : ''}>Cliente / trabajo</option>${p.puede_personal ? `<option value="tec" ${p.categoria === 'tec' ? 'selected' : ''}>Tec</option><option value="personal" ${p.categoria === 'personal' ? 'selected' : ''}>Personal</option><option value="gimnasio" ${p.categoria === 'gimnasio' ? 'selected' : ''}>Gimnasio</option>` : ''}</select></div></div>
      <label class="row" style="margin-top:12px"><input type="checkbox" name="prioridad"> Es una de mis 3 prioridades</label>
      <div style="margin-top:12px"><button class="btn pri block" type="submit">Guardar</button></div></form>`;
    bindForm($('#cqf', s), async (f, key) => {
      if (f.como === 'cita') {
        if (!f.fecha || !f.hora) throw new Error('Para una cita indica fecha y hora.');
        await POST('/api/citas', { titulo: f.titulo, tipo: f.categoria === 'cliente' ? 'visita' : f.categoria, inicio: `${f.fecha}T${f.hora}`, opp_id: f.opp_id || undefined }, key);
      } else await POST('/api/tareas', { titulo: f.titulo, fecha: f.fecha || null, hora: f.hora || null, opp_id: f.opp_id || undefined, categoria: f.categoria, prioridad: !!f.prioridad }, key);
      closeSheet(); toast('Guardado'); refresh();
    });
  });
};

/* ---------- Reprogramar / crear cita ---------- */
V.acts.reprog = async (el) => {
  const c = await GET(`/api/citas/${el.dataset.id}`);
  const s = sheet(`<h3>Reprogramar visita</h3><p class="mut sm">${esc(c.titulo)} · hora de Tepic (${TZ})</p><form id="rpf"><div class="grid2"><div><label>Fecha</label><input type="date" name="fecha" value="${c.fecha}" required></div><div><label>Hora</label><input type="time" name="hora" value="${c.hora}" required></div></div>
  <label>Duración (min)</label><input name="dur" inputmode="numeric" value="${Math.round((new Date(c.fin) - new Date(c.inicio)) / 60000)}">
  <div class="row" style="margin-top:14px"><button class="btn bad" type="button" data-cancelar>Cancelar cita</button><button class="btn pri grow" type="submit">Guardar nueva hora</button></div></form>`);
  bindForm($('#rpf', s), async (f) => { await PATCH(`/api/citas/${c.id}`, { inicio: `${f.fecha}T${f.hora}`, duracion_min: +f.dur || 60 }); closeSheet(); toast('Visita reprogramada'); refresh(); });
  $('[data-cancelar]', s).onclick = () => confirmSheet('¿Cancelar la cita?', 'Se quitará de la agenda y de Mi día.', 'Cancelar cita', async () => { await PATCH(`/api/citas/${c.id}`, { estado: 'cancelada' }); toast('Cita cancelada'); refresh(); });
};
V.nuevaCita = async (oppId) => {
  const opps = oppId ? [] : (await GET('/api/oportunidades?estado=abiertas&limit=100'));
  const s = sheet(`<h3>Nueva cita</h3><form id="ncf"><label>Título</label><input name="titulo" value="Visita" required>
  ${oppId ? '' : `<label>Expediente</label><select name="opp_id"><option value="">Sin expediente</option>${opps.map((o) => `<option value="${o.id}">${esc(o.cliente)} — ${esc(o.titulo)}</option>`).join('')}</select>`}
  <div class="grid2"><div><label>Fecha</label><input type="date" name="fecha" value="${todayStr()}" required></div><div><label>Hora</label><input type="time" name="hora" value="10:00" required></div></div>
  <label>Lugar</label><input name="ubicacion" autocomplete="street-address"><div style="margin-top:14px"><button class="btn pri block" type="submit">Programar</button></div></form>`);
  bindForm($('#ncf', s), async (f, key) => { await POST('/api/citas', { titulo: f.titulo, opp_id: oppId || f.opp_id || undefined, inicio: `${f.fecha}T${f.hora}`, ubicacion: f.ubicacion, tipo: 'visita' }, key); closeSheet(); toast('Cita programada'); refresh(); });
};
V.acts['nueva-cita'] = (el) => V.nuevaCita(el.dataset.opp ? +el.dataset.opp : null);

/* ---------- Agenda semanal ---------- */
route(/^\/app\/agenda$/, async (_m, q) => {
  const sem = q.semana || todayStr(); const a = await GET(`/api/agenda?semana=${sem}`); const hoy = todayStr();
  const dias = a.dias.map((d) => { const n = d.citas.length + d.entregas.length + d.tareas.length;
    return `<h2>${esc(cap(fmtDay(d.fecha)))} ${d.fecha === hoy ? pill('hoy', 'warn') : ''}</h2>${d.citas.map((c) => `<div class="card row"><div class="b" style="min-width:76px">${c.hora}–${c.hora_fin}</div><a class="grow" href="${c.opp_id ? `/app/${c.empresa === 'villeda' ? 'ventas' : 'isoval'}/exp/${c.opp_id}` : '/app/agenda'}"><b>${esc(c.titulo)}</b><div class="sm mut">${esc(c.cliente || '')}</div></a><button class="btn sm" data-act="reprog" data-id="${c.id}">Mover</button></div>`).join('')}
    ${d.entregas.map((e) => `<a class="card link row" href="${esc(e.ruta)}"><span>📦</span><span class="grow">${esc(e.titulo)}<div class="xs mut">${esc(e.cliente)}</div></span></a>`).join('')}${d.tareas.map((t) => `<a class="card link row" href="${esc(t.ruta)}"><span>✅</span><span class="grow">${esc(t.titulo)}</span></a>`).join('')}${n ? '' : '<div class="xs mut">Libre</div>'}`; }).join('');
  return { title: 'Agenda', html: `<div class="row sb"><h1>Agenda</h1><button class="btn sm pri" data-act="nueva-cita">+ Cita</button></div><div class="row sticky-h"><a class="btn sm" href="/app/agenda?semana=${addDays(a.desde, -7)}">‹</a><a class="btn sm grow" href="/app/agenda">Esta semana</a><a class="btn sm" href="/app/agenda?semana=${addDays(a.desde, 7)}">›</a></div><div class="xs mut" style="margin-top:6px">Semana del ${fmtShort(a.desde)} · hora de Tepic</div>${dias}` };
}, 'agenda');
