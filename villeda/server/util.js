'use strict';
const TZ = 'America/Mazatlan';

class HttpError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; }
}
const bad = (m, x) => new HttpError(400, m, x);
const forbidden = (m = 'Sin permiso') => new HttpError(403, m);
const notFound = (m = 'No encontrado') => new HttpError(404, m);

function parts(date, tz = TZ) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const o = {};
  for (const p of f.formatToParts(date)) o[p.type] = p.value;
  return o;
}
const localDay = (date = new Date(), tz = TZ) => { const p = parts(date, tz); return `${p.year}-${p.month}-${p.day}`; };
const localHM = (date, tz = TZ) => { const p = parts(date, tz); return `${p.hour}:${p.minute}`; };
const localDT = (date, tz = TZ) => `${localDay(date, tz)}T${localHM(date, tz)}`;

function tzOffsetMs(utcMs, tz) {
  const p = parts(new Date(utcMs), tz);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(utcMs / 1000) * 1000;
}
// 'YYYY-MM-DDTHH:mm' (hora de pared en tz) -> ISO UTC
function localToUtc(str, tz = TZ) {
  const m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/.exec(str);
  if (!m) throw bad('Fecha/hora inválida');
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let utc = guess - tzOffsetMs(guess, tz);
  utc = guess - tzOffsetMs(utc, tz);
  return new Date(utc).toISOString();
}
function toISO(s, tz = TZ) {
  if (typeof s !== 'string' || !s) throw bad('Fecha/hora requerida');
  if (/(Z|[+-]\d\d:?\d\d)$/.test(s)) { const d = new Date(s); if (isNaN(d)) throw bad('Fecha inválida'); return d.toISOString(); }
  return localToUtc(s, tz);
}
function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
const dow = (day) => new Date(day + 'T12:00:00Z').getUTCDay(); // 0=dom
function weekStart(day) { const w = (dow(day) + 6) % 7; return addDays(day, -w); }
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s + 'T12:00:00Z'));

const toC = (pesos) => { const n = Number(pesos); if (!Number.isFinite(n)) throw bad('Importe inválido'); return Math.round(n * 100); };
const fromC = (c) => (c || 0) / 100;
const mxn = (pesos) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(pesos);

const clip = (s, n = 500) => (s == null ? null : String(s).trim().slice(0, n) || null);
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const digits = (s) => String(s || '').replace(/\D/g, '');

module.exports = { TZ, HttpError, bad, forbidden, notFound, parts, localDay, localHM, localDT, localToUtc, toISO, addDays, dow, weekStart, isDay, toC, fromC, mxn, clip, norm, digits };
