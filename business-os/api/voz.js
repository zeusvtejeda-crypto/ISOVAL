// Voice OS: llamadas con Bland AI, solo para el dueño. La clave vive en el servidor.
// GET → estado, historial y bloqueados · POST {action: llamar|actualizar|bloquear|desbloquear}
import { sql, ensureSchema, send, jsonOnly, session, hit } from './_lib.js';

const API = 'https://api.bland.ai/v1/calls';
const MAX_MIN = 5;          // duración máxima por llamada
const USD_MIN = 0.14;       // plan gratuito de Bland; se reemplaza por el costo real al terminar
const MAX_DIA = 20;
const PHONE = /^\+(52\d{10}|1\d{10})$/; // México y EE. UU./Canadá
const KEY = () => process.env.BLAND_API_KEY || '';
const activa = () => !!KEY() && process.env.VOZ_ACTIVA === '1';   // sin esto, todo es simulacro
const tope = () => Number(process.env.VOZ_PRESUPUESTO_USD || 20);

const REGLAS = 'Eres un asistente virtual de VILLEDA Inc. Al iniciar, di que eres un asistente virtual y pregunta si es buen momento. ' +
  'Habla en el idioma de la persona. No compres, no contrates, no prometas precios ni compromisos: di que se confirmará después. ' +
  'Si piden no recibir llamadas, discúlpate, confirma y termina. Encargo: ';

let ready = null;
function schema() {
  if (!ready) ready = (async () => {
    await ensureSchema();
    await sql`CREATE TABLE IF NOT EXISTS vos_calls (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      phone text NOT NULL, name text NOT NULL DEFAULT '', task text NOT NULL,
      call_id text, status text NOT NULL, minutes numeric, cost numeric NOT NULL DEFAULT 0,
      summary text, transcript text, next_step text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS vos_dnc (phone text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now())`;
  })().catch(e => { ready = null; throw e; });
  return ready;
}

async function owner(req) {
  const uid = session(req), mail = String(process.env.VOZ_OWNER_EMAIL || '').trim().toLowerCase();
  if (!uid || !mail) return false;
  await schema();
  const r = await sql`SELECT email FROM vos_users WHERE id = ${uid}`;
  return r[0]?.email === mail;
}
const gastado = async () => Number((await sql`SELECT COALESCE(SUM(cost),0) AS t FROM vos_calls WHERE created_at >= date_trunc('month', now())`)[0].t);

export default async function handler(req, res) {
  try {
    if (!sql) return send(res, 503, { error: 'La base de datos no está configurada' });
    if (!(await owner(req))) return send(res, 403, { error: 'Solo el dueño puede usar Voice OS' });
    if (req.method === 'GET') {
      const calls = await sql`SELECT * FROM vos_calls ORDER BY created_at DESC LIMIT 100`;
      const dnc = (await sql`SELECT phone FROM vos_dnc ORDER BY created_at DESC`).map(r => r.phone);
      return send(res, 200, { activa: activa(), tope: tope(), gastado: await gastado(), calls, dnc });
    }
    if (req.method !== 'POST' || !jsonOnly(req)) return send(res, 405, { error: 'Método no permitido' });
    const b = req.body || {};
    const phone = String(b.phone || '').replace(/[^\d+]/g, '');

    if (b.action === 'bloquear' || b.action === 'desbloquear') {
      if (!PHONE.test(phone)) return send(res, 400, { error: 'Número no válido' });
      if (b.action === 'bloquear') await sql`INSERT INTO vos_dnc (phone) VALUES (${phone}) ON CONFLICT DO NOTHING`;
      else await sql`DELETE FROM vos_dnc WHERE phone = ${phone}`;
      return send(res, 200, { ok: true });
    }

    if (b.action === 'actualizar') {
      const r = await sql`SELECT id, call_id FROM vos_calls WHERE id::text = ${String(b.id)}`;
      if (!r[0]?.call_id) return send(res, 404, { error: 'Sin llamada real que consultar' });
      const x = await fetch(`${API}/${encodeURIComponent(r[0].call_id)}`, { headers: { authorization: KEY() } });
      if (!x.ok) return send(res, 502, { error: 'Bland no respondió' });
      const c = await x.json();
      if (c.completed) await sql`UPDATE vos_calls SET status = ${c.status || 'completed'}, minutes = ${c.call_length ?? 0},
        cost = ${c.price ?? 0}, summary = ${c.summary || ''}, transcript = ${c.concatenated_transcript || ''} WHERE id = ${r[0].id}`;
      return send(res, 200, { ok: true, completa: !!c.completed });
    }

    if (b.action !== 'llamar') return send(res, 400, { error: 'Acción no válida' });
    const task = String(b.task || '').trim().slice(0, 1500), name = String(b.name || '').trim().slice(0, 80);
    if (!PHONE.test(phone)) return send(res, 400, { error: 'Usa formato +52 o +1 con 10 dígitos' });
    if (!task) return send(res, 400, { error: 'Escribe el encargo' });
    if (b.confirm !== true) return send(res, 400, { error: 'Falta tu autorización' });
    if ((await sql`SELECT 1 FROM vos_dnc WHERE phone = ${phone}`).length) return send(res, 409, { error: 'Ese número pidió no recibir llamadas' });
    if ((await sql`SELECT 1 FROM vos_calls WHERE phone = ${phone} AND status <> 'error' AND created_at > now() - interval '10 minutes'`).length)
      return send(res, 409, { error: 'Ya hubo una llamada a ese número hace menos de 10 minutos' });
    const reserva = MAX_MIN * USD_MIN;
    if ((await gastado()) + reserva > tope()) return send(res, 402, { error: 'Llegaste al presupuesto del mes' });
    if (!(await hit('voz', MAX_DIA))) return send(res, 429, { error: 'Límite de llamadas de hoy' });

    const real = activa();
    const row = (await sql`INSERT INTO vos_calls (phone, name, task, status, cost)
      VALUES (${phone}, ${name}, ${task}, ${real ? 'en curso' : 'simulada'}, ${real ? reserva : 0}) RETURNING id`)[0];
    if (!real) return send(res, 200, { ok: true, simulada: true });

    // Si la red falla no sabemos si Bland marcó: la fila queda "en curso" y conserva la reserva.
    const x = await fetch(API, {
      method: 'POST',
      headers: { authorization: KEY(), 'content-type': 'application/json' },
      body: JSON.stringify({ phone_number: phone, task: REGLAS + task, language: 'auto', record: false, max_duration: MAX_MIN, voicemail: { action: 'hangup' } })
    });
    const j = await x.json().catch(() => ({}));
    if (!x.ok || !j.call_id) {
      await sql`UPDATE vos_calls SET status = 'error', cost = 0, summary = ${String(j.message || 'Bland rechazó la llamada')} WHERE id = ${row.id}`;
      return send(res, 502, { error: j.message || 'Bland rechazó la llamada' });
    }
    await sql`UPDATE vos_calls SET call_id = ${j.call_id} WHERE id = ${row.id}`;
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error('voz', e);
    return send(res, e.status || 500, { error: 'Error del servidor' });
  }
}
