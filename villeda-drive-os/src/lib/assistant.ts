import { can, type Role } from "./rbac";
import { mxn } from "./money";
import type { Ledger } from "./ledger";
import type { World } from "./booking";
import type { Student } from "./types";
import { toLocal } from "./time";

/** Asistente ejecutivo SIN modelo de lenguaje: responde solo con datos reales del sistema y respeta permisos. Nunca inventa. */
export function answer(q: string, role: Role, ctx: { ledger: Ledger; world: World; students: Student[] }): string {
  const t = q.toLowerCase(); const { ledger, world, students } = ctx;
  const fin = can(role, "finanzas", "ver") || can(role, "dashboard", "ver");
  const deny = "No tienes permiso para consultar esa información.";
  if (/vend|ingres/.test(t)) return fin ? `Ingreso reconocido: ${mxn(ledger.balance("4100"))}. Anticipos por prestar: ${mxn(ledger.balance("2100"))}.` : deny;
  if (/pendient|deud|saldo|cobrar/.test(t)) {
    if (!can(role, "cobranza", "ver")) return deny;
    const d = students.filter((s) => s.price > s.paid); return d.length ? d.map((s) => `${s.name}: ${mxn(s.price - s.paid)}`).join("\n") : "Sin saldos pendientes.";
  }
  if (/ma[ñn]ana|clases/.test(t)) {
    if (!can(role, "agenda", "ver")) return deny;
    const tom = toLocal(new Date(Date.parse(world.now) + 86400000), world.branch.timezone).date;
    return `Clases mañana: ${world.bookings.filter((b) => ["confirmada", "pendiente"].includes(b.status) && toLocal(b.start, world.branch.timezone).date === tom).length}.`;
  }
  if (/gasolina|combustible/.test(t)) return fin ? `Gasto en combustible: ${mxn(ledger.balance("5100"))}.` : deny;
  if (/margen/.test(t)) return can(role, "cursos", "ver") ? world.services.map((s) => `${s.name}: ${Math.round(((s.price - s.unitCost) / s.price) * 100)}%`).join("\n") : deny;
  if (/ocupaci|instructor/.test(t)) { if (!can(role, "instructores", "ver")) return deny; return world.instructors.map((i) => `${i.name}: ${world.bookings.filter((b) => b.instructorId === i.id && b.status !== "cancelada").length} clases`).join("\n"); }
  return "No tengo datos para responder eso. Puedo informar: ventas, pendientes de pago, clases de mañana, combustible, margen por curso y ocupación de instructores.";
}
