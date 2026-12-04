export interface Template { id: string; body: string; approved: boolean /* aprobada por el proveedor */ }
export const TEMPLATES: Template[] = [
  { id: "recordatorio_24h", body: "Hola {nombre}, te recordamos tu clase de manejo el {fecha} a las {hora}. Responde CANCELAR si no podrás asistir.", approved: false },
  { id: "confirmacion_reserva", body: "Hola {nombre}, tu reservación {folio} para el {fecha} a las {hora} está confirmada.", approved: false },
  { id: "saldo_pendiente", body: "Hola {nombre}, tienes un saldo pendiente de {monto}. Gracias por tu preferencia.", approved: false },
  { id: "encuesta", body: "Hola {nombre}, ¿cómo fue tu experiencia? Tu opinión sincera nos ayuda a mejorar.", approved: false },
];
export function render(t: Template, vars: Record<string, string>): string {
  return t.body.replace(/\{(\w+)\}/g, (_, k) => { if (!(k in vars)) throw new Error(`Falta variable ${k}`); return vars[k]; });
}
/** Reglas WhatsApp: sin consentimiento no se envía; fuera de la ventana de 24 h solo plantillas aprobadas. */
export function canSend(o: { consent: boolean; optedOut?: boolean; lastInboundAt?: string; now: string; template?: Template }): { ok: boolean; why?: string } {
  if (!o.consent || o.optedOut) return { ok: false, why: "sin_consentimiento" };
  const inWindow = o.lastInboundAt ? Date.parse(o.now) - Date.parse(o.lastInboundAt) < 24 * 3600e3 : false;
  if (inWindow) return { ok: true };
  return o.template?.approved ? { ok: true } : { ok: false, why: "requiere_plantilla_aprobada" };
}
export const reminderAt = (classStartIso: string, hoursBefore = 24) => new Date(Date.parse(classStartIso) - hoursBefore * 3600e3).toISOString();
export type Outbox = { id: number; to: string; template: string; text: string; status: "en_cola" | "bloqueado" | "enviado" | "fallido"; why?: string; attempts: number };
/** Envío real vía WhatsApp Cloud API; sin credenciales deja el mensaje EN COLA (no simula entrega). */
export async function dispatch(m: Outbox, env: { token?: string; phoneId?: string }, f: typeof fetch = fetch): Promise<Outbox> {
  if (!env.token || !env.phoneId) return { ...m, status: "en_cola", why: "proveedor_no_configurado" };
  const r = await f(`https://graph.facebook.com/v20.0/${env.phoneId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${env.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: m.to, type: "text", text: { body: m.text } }) });
  return r.ok ? { ...m, status: "enviado", attempts: m.attempts + 1 } : { ...m, status: m.attempts >= 2 ? "fallido" : "en_cola", attempts: m.attempts + 1, why: `http_${r.status}` };
}
