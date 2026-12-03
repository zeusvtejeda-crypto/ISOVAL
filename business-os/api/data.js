// Datos del negocio por usuario y rubro, con control de versión (rev) para no pisar cambios de otro dispositivo.
// GET ?rubro=barberia → {rev, data} | 404   ·   PUT {rubro, rev, data} → {rev} | 409 {rev, data}
import { sql, ensureSchema, send, jsonOnly, session } from './_lib.js';

const RUBRO = /^[a-z]{2,24}$/;
const MAX = 3_000_000;

export default async function handler(req, res) {
  try {
    const uid = session(req);
    if (!uid) return send(res, 401, { error: 'Inicia sesión' });
    await ensureSchema();
    if (req.method === 'GET') {
      const rubro = String(req.query.rubro || '');
      if (!RUBRO.test(rubro)) return send(res, 400, { error: 'Rubro no válido' });
      const r = await sql`SELECT rev, data FROM vos_data WHERE user_id = ${uid} AND rubro = ${rubro}`;
      return r.length ? send(res, 200, r[0]) : send(res, 404, { error: 'Sin datos' });
    }
    if (req.method !== 'PUT' || !jsonOnly(req)) return send(res, 405, { error: 'Método no permitido' });
    const { rubro, rev, data } = req.body || {};
    if (!RUBRO.test(String(rubro))) return send(res, 400, { error: 'Rubro no válido' });
    if (!data || data.v !== 1 || !Array.isArray(data.ventas) || !Array.isArray(data.gastos) || !data.cfg) return send(res, 400, { error: 'Datos no válidos' });
    const body = JSON.stringify(data);
    if (body.length > MAX) return send(res, 413, { error: 'Los datos superan el límite de 3 MB' });
    const base = Number.isInteger(rev) ? rev : 0;
    // Inserta si no existe (base 0) o actualiza solo si la versión coincide.
    const r = base === 0
      ? await sql`INSERT INTO vos_data (user_id, rubro, rev, data) VALUES (${uid}, ${rubro}, 1, ${body}::jsonb)
          ON CONFLICT (user_id, rubro) DO NOTHING RETURNING rev`
      : await sql`UPDATE vos_data SET data = ${body}::jsonb, rev = rev + 1, updated_at = now()
          WHERE user_id = ${uid} AND rubro = ${rubro} AND rev = ${base} RETURNING rev`;
    if (r.length) return send(res, 200, { rev: r[0].rev });
    const cur = await sql`SELECT rev, data FROM vos_data WHERE user_id = ${uid} AND rubro = ${rubro}`;
    return send(res, 409, cur[0] || { rev: 0, data: null });
  } catch (e) {
    console.error('data', e);
    return send(res, e.status || 500, { error: 'Error del servidor' });
  }
}
