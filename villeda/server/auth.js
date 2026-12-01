'use strict';
const crypto = require('node:crypto');
const { HttpError, forbidden } = require('./util');

const hash = (pw) => { const salt = crypto.randomBytes(16); return `s1$${salt.toString('hex')}$${crypto.scryptSync(pw, salt, 32).toString('hex')}`; };
const verify = (pw, h) => {
  const [v, salt, key] = String(h).split('$'); if (v !== 's1') return false;
  const k = crypto.scryptSync(pw, Buffer.from(salt, 'hex'), 32);
  return crypto.timingSafeEqual(k, Buffer.from(key, 'hex'));
};
const token = () => crypto.randomBytes(32).toString('base64url');

function hydrate(u) { return u && { ...u, empresas: JSON.parse(u.empresas || '[]'), permisos: JSON.parse(u.permisos || '[]') }; }

function createUser(db, { email, nombre, password, rol = 'colaborador', empresas = [], permisos = [] }) {
  if (!password || password.length < 8) throw new HttpError(400, 'Contraseña mínima de 8 caracteres');
  const r = db.run('INSERT INTO users(email,nombre,pass_hash,rol,empresas,permisos,feed_token) VALUES(?,?,?,?,?,?,?)',
    email.toLowerCase().trim(), nombre, hash(password), rol, JSON.stringify(empresas), JSON.stringify(permisos), token());
  return Number(r.lastInsertRowid);
}

const attempts = new Map();
function login(db, email, password, ip = '') {
  const k = `${ip}|${String(email).toLowerCase()}`;
  const a = attempts.get(k) || { n: 0, t: Date.now() };
  if (Date.now() - a.t > 600000) { a.n = 0; a.t = Date.now(); }
  if (a.n >= 8) throw new HttpError(429, 'Demasiados intentos. Espera 10 minutos.');
  const u = db.get('SELECT * FROM users WHERE email=? AND activo=1', String(email).toLowerCase().trim());
  if (!u || !verify(String(password || ''), u.pass_hash)) { a.n++; attempts.set(k, a); throw new HttpError(401, 'Correo o contraseña incorrectos'); }
  attempts.delete(k);
  const t = token();
  db.run('INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)', t, u.id, new Date(Date.now() + 30 * 864e5).toISOString());
  return t;
}
function userFromToken(db, t) {
  if (!t) return null;
  const u = db.get(`SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires_at>? AND u.activo=1`, t, new Date().toISOString());
  return hydrate(u);
}

/* ---------- Permisos (siempre en servidor) ---------- */
const EMPRESAS = ['villeda', 'isoval'];
const isOwner = (u) => u.rol === 'owner';
function empresasVisibles(u) { return isOwner(u) ? EMPRESAS : u.rol === 'colaborador' ? u.empresas.filter((e) => EMPRESAS.includes(e)) : []; }
function puedeFinanzas(u, empresa) {
  if (empresa === 'personal') return isOwner(u);
  if (isOwner(u)) return true;
  return u.rol === 'colaborador' && u.permisos.includes('finanzas') && u.empresas.includes(empresa);
}
function assertEmpresa(u, empresa) { if (!empresasVisibles(u).includes(empresa)) throw forbidden(); }

// Fragmento SQL que limita filas a lo que el usuario puede ver.
function scope(u, ce = 'empresa', cc = 'client_id') {
  if (isOwner(u)) return { sql: `${ce} IN ('villeda','isoval')`, params: [] };
  if (u.rol === 'colaborador') { const e = empresasVisibles(u); return { sql: e.length ? `${ce} IN (${e.map(() => '?').join(',')})` : '0', params: e }; }
  return { sql: `${cc} IN (SELECT client_id FROM client_access WHERE user_id=?)`, params: [u.id] };
}
function canClient(db, u, clientId) {
  const c = db.get('SELECT id,empresa FROM clients WHERE id=?', clientId);
  if (!c) return null;
  if (isOwner(u)) return ['villeda', 'isoval'].includes(c.empresa) ? c : null;
  if (u.rol === 'colaborador') return empresasVisibles(u).includes(c.empresa) ? c : null;
  return db.get('SELECT 1 x FROM client_access WHERE user_id=? AND client_id=?', u.id, clientId) ? c : null;
}

module.exports = { hash, verify, token, createUser, login, userFromToken, hydrate, EMPRESAS, isOwner, empresasVisibles, puedeFinanzas, assertEmpresa, scope, canClient };
