// Utilidades compartidas del backend (Vercel Functions, Node). Archivos con "_" no se publican como endpoint.
import { neon } from '@neondatabase/serverless';
import { createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(_scrypt);
export const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
const SECRET = process.env.SESSION_SECRET || '';
const COOKIE = 'vos_s';
const MAX_AGE = 60 * 60 * 24 * 30;

let ready = null;
export function ensureSchema() {
  if (!sql) throw Object.assign(new Error('db_off'), { status: 503 });
  if (!ready) ready = (async () => {
    await sql`CREATE TABLE IF NOT EXISTS vos_users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      name text NOT NULL DEFAULT '',
      pass_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS vos_data (
      user_id uuid NOT NULL REFERENCES vos_users(id) ON DELETE CASCADE,
      rubro text NOT NULL,
      rev integer NOT NULL DEFAULT 1,
      data jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, rubro))`;
    await sql`CREATE TABLE IF NOT EXISTS vos_limits (
      k text NOT NULL, day date NOT NULL DEFAULT current_date, n integer NOT NULL DEFAULT 0,
      PRIMARY KEY (k, day))`;
  })().catch(e => { ready = null; throw e; });
  return ready;
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

// Solo se aceptan escrituras JSON del mismo sitio (junto con SameSite=Lax, evita CSRF por formularios).
export function jsonOnly(req) {
  return (req.headers['content-type'] || '').includes('application/json');
}

export function ip(req) {
  return String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '0').split(',')[0].trim();
}

/* ── contraseñas ── */
export async function hashPass(p) {
  const salt = randomBytes(16);
  const h = await scrypt(p, salt, 64);
  return 'scrypt$' + salt.toString('base64') + '$' + h.toString('base64');
}
export async function checkPass(p, stored) {
  const [alg, s, h] = String(stored).split('$');
  if (alg !== 'scrypt' || !s || !h) return false;
  const want = Buffer.from(h, 'base64');
  const got = await scrypt(p, Buffer.from(s, 'base64'), want.length);
  return timingSafeEqual(want, got);
}

/* ── sesión: cookie httpOnly firmada con HMAC ── */
const b64u = b => Buffer.from(b).toString('base64url');
const sign = v => createHmac('sha256', SECRET).update(v).digest('base64url');
export function setSession(res, userId) {
  if (!SECRET) throw Object.assign(new Error('no_secret'), { status: 503 });
  const v = b64u(JSON.stringify({ u: userId, e: Math.floor(Date.now() / 1000) + MAX_AGE }));
  res.setHeader('Set-Cookie', `${COOKIE}=${v}.${sign(v)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE}`);
}
export function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
export function session(req) {
  if (!SECRET) return null;
  const m = String(req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return null;
  const [v, s] = m[1].split('.');
  if (!v || !s) return null;
  const a = Buffer.from(s), b = Buffer.from(sign(v));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(v, 'base64url').toString());
    return p.e > Date.now() / 1000 ? p.u : null;
  } catch { return null; }
}

/* ── límite diario por clave (IP o usuario) ── */
export async function hit(key, max) {
  const r = await sql`INSERT INTO vos_limits (k) VALUES (${key})
    ON CONFLICT (k, day) DO UPDATE SET n = vos_limits.n + 1 RETURNING n`;
  // primera inserción deja n=0, así que n cuenta los usos previos
  return r[0].n < max;
}

/* ── Ads Factory: módulo interno, solo para los correos de ADS_OWNER_EMAILS (separados por coma) ── */
export function adsEmail(email) {
  const ok = String(process.env.ADS_OWNER_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  return ok.includes(String(email || '').toLowerCase());
}
export async function adsOwner(req) {
  const uid = session(req);
  if (!uid || !sql) return null;
  await ensureSchema();
  const u = await sql`SELECT id, email FROM vos_users WHERE id = ${uid}`;
  return u.length && adsEmail(u[0].email) ? u[0].id : null;
}
