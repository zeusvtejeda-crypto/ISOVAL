'use strict';
const EMP = { '': 'Detectar empresa', villeda: 'VILLEDA Inc.', isoval: 'ISOVAL', reserva_agave: 'Reserva Agave', cacao_en_caja: 'Cacao en Caja', brite_choice_dental: 'Brite Choice Dental', escuela_folklorica: 'Escuela Folklórica Tepic', laris_bakehouse: 'Laris Bakehouse', asi_es_jalisco: 'Así Es Jalisco', clientes: 'Nuevos clientes', personal: 'Finanzas personales', universidad: 'Universidad' };
const TABS = [['inicio', 'Inicio', '⌂'], ['aprobaciones', 'Aprobar', '✓'], ['_cmd'], ['empresas', 'Empresas', '▦'], ['mas', 'Más', '⋯']];
const MODULES = ['Asistente IA', 'Finanzas', 'Ventas', 'Inventario', 'Marketing', 'Generador de imágenes', 'Generador de videos', 'Automatizaciones', 'Clientes', 'Prospectos', 'Proyectos web', 'Calendario', 'Documentos', 'Reportes', 'Notificaciones', 'Configuración'];
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LS = { get: (k, d) => JSON.parse(localStorage.getItem('vaios:' + k) ?? 'null') ?? d, set: (k, v) => localStorage.setItem('vaios:' + k, JSON.stringify(v)) };
let tab = 'inicio', att = [];
// El token vive solo en este dispositivo (localStorage); nunca va en el código ni en el repo.
async function api(path, opt = {}) {
  const { base = '', token = '' } = LS.get('conn', {});
  const r = await fetch(base + path, { ...opt, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' } });
  if (!r.ok) throw new Error(r.status);
  return r.status === 204 ? null : r.json();
}
async function flushOutbox() { // cola local: si el iMac/red no responde, se reintenta
  const q = LS.get('outbox', []), left = [];
  for (const c of q) { try { await api('/api/commands', { method: 'POST', body: JSON.stringify(c) }); } catch { left.push(c); } }
  LS.set('outbox', left); return left.length;
}
function nav() {
  $('#nav').innerHTML = TABS.map(([id, l, i]) => id === '_cmd' ? '<button id="cmd" aria-label="Nuevo comando">＋</button>' : `<button data-t="${id}" aria-current="${tab === id}"><div style="font-size:20px">${i}</div>${l}</button>`).join('');
  $('#nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.id === 'cmd' ? openCmd() : (tab = b.dataset.t, render()); };
}
async function render() {
  nav(); $('#title').textContent = { inicio: 'Inicio', aprobaciones: 'Aprobaciones', empresas: 'Empresas', mas: 'Módulos' }[tab];
  const v = $('#view'); let jobs = [], err = '';
  try { jobs = await api('/api/commands'); } catch (e) { err = e.message === '401' || !LS.get('conn') ? 'Configura la conexión (Más → Configuración).' : 'iMac sin conexión. Los comandos se guardan y se envían al reconectar.'; }
  $('#sub').textContent = err || `${jobs.filter(j => j.status === 'queued' || j.status === 'running').length} en cola · pendientes de aprobar: ${jobs.filter(j => j.status === 'awaiting_approval' || j.status === 'needs_clarification').length}`;
  const card = j => `<div class="card"><b>${esc(EMP[j.empresa] ?? 'Sin empresa')}</b> <span class="badge s-${j.status}">${j.status}</span><div>${esc(j.text)}</div>${j.amount ? `<small>Importe: $${j.amount}</small>` : ''}${JSON.parse(j.questions || '[]').map(q => `<small>❓ ${esc(q)}</small>`).join('')}${j.status === 'awaiting_approval' ? `<div class="row"><button class="btn p" data-a="approve" data-id="${j.id}">Confirmar</button><button class="btn" data-a="reject" data-id="${j.id}">Rechazar</button></div>` : ''}${j.status === 'needs_clarification' ? `<div class="row"><input placeholder="Respuesta" data-ans="${j.id}"><button class="btn" data-a="answer" data-id="${j.id}">Enviar</button></div>` : ''}</div>`;
  if (tab === 'inicio') v.innerHTML = `<div class="grid">${jobs.slice(0, 12).map(card).join('') || '<div class="card">Sin comandos todavía. Toca ＋.</div>'}</div>`;
  if (tab === 'aprobaciones') v.innerHTML = jobs.filter(j => ['awaiting_approval', 'needs_clarification'].includes(j.status)).map(card).join('') || '<div class="card">Nada pendiente.</div>';
  if (tab === 'empresas') v.innerHTML = `<div class="grid">${Object.entries(EMP).filter(([k]) => k).map(([k, n]) => `<button class="card" data-emp="${k}"><b>${esc(n)}</b><small>${jobs.filter(j => j.empresa === k).length} movimientos</small></button>`).join('')}</div>`;
  if (tab === 'mas') { const c = LS.get('conn', {}); v.innerHTML = `<div class="grid">${MODULES.map(m => `<div class="card">${m}<small>Se activa por fases (ver PROGRESS.md)</small></div>`).join('')}</div><div class="card"><b>Conexión</b><input id="base" placeholder="https://tu-imac.tailnet.ts.net" value="${esc(c.base)}"><input id="tok" type="password" placeholder="Token" value="${esc(c.token)}" style="margin-top:8px"><div class="row"><button class="btn p" id="save">Guardar</button></div></div>`; $('#save').onclick = () => { LS.set('conn', { base: $('#base').value.trim().replace(/\/$/, ''), token: $('#tok').value.trim() }); render(); }; }
}
$('#view').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const body = b.dataset.a === 'answer' ? JSON.stringify({ answer: document.querySelector(`[data-ans="${b.dataset.id}"]`).value }) : '{}';
  try { await api(`/api/commands/${b.dataset.id}/${b.dataset.a}`, { method: 'POST', body }); } catch { alert('No se pudo enviar.'); } render();
});
function openCmd() {
  $('#emp').innerHTML = Object.entries(EMP).map(([k, n]) => `<option value="${k}">${n}</option>`).join(''); att = []; $('#att').textContent = ''; $('#txt').value = ''; $('#dlg').showModal();
}
$('#img').onchange = async e => { for (const f of e.target.files) { const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(f); }); att.push({ ext: (f.name.split('.').pop() || 'jpg').toLowerCase().slice(0, 4), b64 }); } $('#att').textContent = att.length + ' imagen(es)'; };
$('#mic').onclick = () => { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return alert('Usa el micrófono del teclado de iOS.'); const r = new SR(); r.lang = 'es-MX'; r.onresult = e => { $('#txt').value += ' ' + e.results[0][0].transcript; }; r.start(); };
$('#send').onclick = async () => {
  const text = $('#txt').value.trim(); if (!text) return;
  LS.set('outbox', [...LS.get('outbox', []), { text, empresa: $('#emp').value || undefined, attachments: att }]);
  $('#dlg').close(); await flushOutbox(); render();
};
addEventListener('online', () => flushOutbox().then(render));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
render();
