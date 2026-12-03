// VILLEDA Business OS · API de datos en Neon (Postgres).
// Cada "espacio" (id secreto de 32 hex) guarda un documento JSON por rubro, con versión
// para detectar escrituras simultáneas desde dos dispositivos.
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const WS = /^[a-f0-9]{32}$/;
const RUBRO = /^[a-z]{2,30}$/;
const MAX = 4 * 1024 * 1024; // 4 MB por documento

let ready;
function ensure() {
  ready ??= sql`CREATE TABLE IF NOT EXISTS vos_docs (
      ws text NOT NULL,
      rubro text NOT NULL,
      doc jsonb NOT NULL,
      version integer NOT NULL DEFAULT 1,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (ws, rubro)
    )`.catch((e) => { ready = undefined; throw e; });
  return ready;
}

const send = (res, code, body) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(code).json(body);
};

export default async function handler(req, res) {
  try {
    await ensure();
    if (req.method === 'GET') {
      const { ws, rubro } = req.query;
      if (!WS.test(ws || '') || !RUBRO.test(rubro || '')) return send(res, 400, { error: 'parametros' });
      const [row] = await sql`SELECT doc, version, updated_at FROM vos_docs WHERE ws = ${ws} AND rubro = ${rubro}`;
      if (!row) return send(res, 200, { empty: true, version: 0 });
      return send(res, 200, { doc: row.doc, version: row.version, updatedAt: row.updated_at });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const { ws, rubro, doc, base } = body;
      if (!WS.test(ws || '') || !RUBRO.test(rubro || '')) return send(res, 400, { error: 'parametros' });
      if (!doc || doc.v !== 1 || !Array.isArray(doc.ventas) || !doc.cfg) return send(res, 400, { error: 'documento' });
      const json = JSON.stringify(doc);
      if (json.length > MAX) return send(res, 413, { error: 'muy grande' });
      const b = Number.isInteger(base) ? base : 0;

      // Inserta si no existe; si existe, solo actualiza cuando la versión coincide.
      const rows = await sql`
        INSERT INTO vos_docs (ws, rubro, doc, version) VALUES (${ws}, ${rubro}, ${json}::jsonb, 1)
        ON CONFLICT (ws, rubro) DO UPDATE
          SET doc = EXCLUDED.doc, version = vos_docs.version + 1, updated_at = now()
          WHERE vos_docs.version = ${b}
        RETURNING version, updated_at`;
      if (rows.length) return send(res, 200, { version: rows[0].version, updatedAt: rows[0].updated_at });

      const [cur] = await sql`SELECT doc, version, updated_at FROM vos_docs WHERE ws = ${ws} AND rubro = ${rubro}`;
      return send(res, 409, { error: 'conflicto', doc: cur.doc, version: cur.version, updatedAt: cur.updated_at });
    }

    res.setHeader('Allow', 'GET, PUT');
    return send(res, 405, { error: 'metodo' });
  } catch (e) {
    console.error('[api/db]', e);
    return send(res, 500, { error: 'servidor' });
  }
}
