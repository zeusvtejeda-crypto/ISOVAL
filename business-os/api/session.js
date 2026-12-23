// GET: estado de servicios y usuario actual. POST: {action: signup|login|logout, email, password, name}
import { sql, ensureSchema, send, jsonOnly, ip, hashPass, checkPass, setSession, clearSession, session, hit, adsEmail } from './_lib.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  const services = { db: !!sql && !!process.env.SESSION_SECRET, ai: !!(process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY2) };
  try {
    if (req.method === 'GET') {
      const uid = session(req);
      if (!uid || !services.db) return send(res, 200, { ...services, user: null });
      await ensureSchema();
      const u = await sql`SELECT id, email, name FROM vos_users WHERE id = ${uid}`;
      return send(res, 200, { ...services, user: u[0] || null, ads: adsEmail(u[0]?.email) });
    }
    if (req.method !== 'POST' || !jsonOnly(req)) return send(res, 405, { error: 'Método no permitido' });
    const { action } = req.body || {};
    if (action === 'logout') { clearSession(res); return send(res, 200, { ok: true }); }
    if (!services.db) return send(res, 503, { error: 'La base de datos no está configurada' });
    await ensureSchema();
    if (action === 'delete') {
      const uid = session(req);
      if (!uid) return send(res, 401, { error: 'Inicia sesión' });
      const r = await sql`SELECT pass_hash FROM vos_users WHERE id = ${uid}`;
      if (!r.length || !(await checkPass(String(req.body.password || ''), r[0].pass_hash))) return send(res, 401, { error: 'Contraseña incorrecta' });
      await sql`DELETE FROM vos_users WHERE id = ${uid}`; // borra también sus datos (ON DELETE CASCADE)
      clearSession(res);
      return send(res, 200, { ok: true });
    }
    const email = String(req.body.email || '').trim().toLowerCase();
    const pass = String(req.body.password || '');
    if (!EMAIL.test(email)) return send(res, 400, { error: 'Correo no válido' });
    if (pass.length < 8 || pass.length > 200) return send(res, 400, { error: 'La contraseña debe tener al menos 8 caracteres' });

    if (action === 'signup') {
      if (!(await hit('signup:' + ip(req), 5))) return send(res, 429, { error: 'Demasiados registros desde esta red hoy' });
      const name = String(req.body.name || '').trim().slice(0, 80);
      const h = await hashPass(pass);
      const r = await sql`INSERT INTO vos_users (email, name, pass_hash) VALUES (${email}, ${name}, ${h})
        ON CONFLICT (email) DO NOTHING RETURNING id, email, name`;
      if (!r.length) return send(res, 409, { error: 'Ese correo ya tiene cuenta. Inicia sesión.' });
      setSession(res, r[0].id);
      return send(res, 200, { ...services, user: r[0], ads: adsEmail(r[0].email) });
    }
    if (action === 'login') {
      if (!(await hit('login:' + ip(req), 30))) return send(res, 429, { error: 'Demasiados intentos. Intenta mañana.' });
      const r = await sql`SELECT id, email, name, pass_hash FROM vos_users WHERE email = ${email}`;
      if (!r.length || !(await checkPass(pass, r[0].pass_hash))) return send(res, 401, { error: 'Correo o contraseña incorrectos' });
      setSession(res, r[0].id);
      return send(res, 200, { ...services, user: { id: r[0].id, email: r[0].email, name: r[0].name }, ads: adsEmail(r[0].email) });
    }
    return send(res, 400, { error: 'Acción no válida' });
  } catch (e) {
    console.error('session', e);
    return send(res, e.status || 500, { error: 'Error del servidor' });
  }
}
