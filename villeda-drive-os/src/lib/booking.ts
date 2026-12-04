import type { Block, Booking, Branch, Instructor, Service, Transmission, Vehicle } from "./types";
import { addMin, fromLocal, overlaps, toLocal } from "./time";

export interface World {
  branch: Branch; services: Service[]; instructors: Instructor[]; vehicles: Vehicle[];
  bookings: Booking[]; blocks: Block[]; now: string;
  /** Reglas configurables */
  rules: { bufferMin: number; minNoticeMin: number; slotStepMin: number };
}
export interface Request {
  studentId: string; serviceId: string; instructorId?: string; vehicleId?: string; start: string; creditsLeft?: number; transmission?: Transmission; meetingPoint?: string;
  source?: Booking["source"];
}
export type Reason =
  | "servicio_inactivo" | "fuera_horario_sucursal" | "dia_festivo" | "fuera_horario_instructor" | "instructor_ausente"
  | "instructor_ocupado" | "vehiculo_ocupado" | "vehiculo_no_disponible" | "vehiculo_incompatible" | "documentacion_vencida"
  | "falla_critica" | "bloqueo_administrativo" | "anticipacion_insuficiente" | "sin_saldo_de_clases" | "sin_recursos";
export type Check = { ok: true; instructorId: string; vehicleId: string; end: string } | { ok: false; reasons: Reason[] };

const active = (b: Booking) => b.status === "pendiente" || b.status === "confirmada";

function checkPair(w: World, r: Request, svc: Service, ins: Instructor, veh: Vehicle): Reason[] {
  const out: Reason[] = [];
  const end = addMin(r.start, svc.durationMin);
  const tz = w.branch.timezone;
  const s = toLocal(r.start, tz), e = toLocal(end, tz);
  const ob = w.branch.opHours[s.weekday];
  if (!ob || s.minutes < ob[0] || e.minutes > ob[1] || s.date !== e.date) out.push("fuera_horario_sucursal");
  if (w.branch.holidays.includes(s.date)) out.push("dia_festivo");
  const ih = ins.weekly[s.weekday];
  if (!ih || s.minutes < ih[0] || e.minutes > ih[1]) out.push("fuera_horario_instructor");
  if (ins.timeOff.some((t) => t.approved && s.date >= t.from && s.date <= t.to)) out.push("instructor_ausente");
  const buf = w.rules.bufferMin;
  const bS = addMin(r.start, -buf), bE = addMin(end, buf);
  const mine = w.bookings.filter(active);
  if (mine.some((b) => b.instructorId === ins.id && overlaps(bS, bE, b.start, b.end))) out.push("instructor_ocupado");
  if (mine.some((b) => b.vehicleId === veh.id && overlaps(bS, bE, b.start, b.end))) out.push("vehiculo_ocupado");
  if (veh.status === "mantenimiento" || veh.status === "fuera_de_servicio") out.push("vehiculo_no_disponible");
  if (veh.criticalFault) out.push("falla_critica");
  const need: Transmission | undefined = r.transmission ?? (svc.transmission === "ambas" ? undefined : svc.transmission);
  if ((svc.transmission !== "ambas" && r.transmission && r.transmission !== svc.transmission) || (need && (veh.transmission !== need || !ins.transmissions.includes(need)))) out.push("vehiculo_incompatible");
  const day = s.date;
  if (veh.insuranceExpires < day || veh.circulationCardExpires < day || ins.licenseExpires < day) out.push("documentacion_vencida");
  if (w.blocks.some((b) => (b.scope === "branch" || (b.scope === "instructor" && b.refId === ins.id) || (b.scope === "vehicle" && b.refId === veh.id)) && overlaps(r.start, end, b.start, b.end))) out.push("bloqueo_administrativo");
  return out;
}

/** Valida una solicitud y asigna instructor/vehículo si no se especificaron. Función pura. */
export function check(w: World, r: Request): Check {
  const svc = w.services.find((x) => x.id === r.serviceId);
  if (!svc || !svc.active) return { ok: false, reasons: ["servicio_inactivo"] };
  if (Date.parse(r.start) - Date.parse(w.now) < w.rules.minNoticeMin * 60000) return { ok: false, reasons: ["anticipacion_insuficiente"] };
  if (r.creditsLeft !== undefined && r.creditsLeft <= 0) return { ok: false, reasons: ["sin_saldo_de_clases"] };
  const inss = w.instructors.filter((i) => i.branchId === w.branch.id && (!r.instructorId || i.id === r.instructorId));
  const vehs = w.vehicles.filter((v) => v.branchId === w.branch.id && (!r.vehicleId || v.id === r.vehicleId));
  if (!inss.length || !vehs.length) return { ok: false, reasons: ["sin_recursos"] };
  const all = new Set<Reason>();
  for (const i of inss) for (const v of vehs) {
    const rs = checkPair(w, r, svc, i, v);
    if (!rs.length) return { ok: true, instructorId: i.id, vehicleId: v.id, end: addMin(r.start, svc.durationMin) };
    rs.forEach((x) => all.add(x));
  }
  return { ok: false, reasons: [...all] };
}

/** Horarios libres de un día local (YYYY-MM-DD). */
export function availableSlots(w: World, serviceId: string, date: string, opts: { instructorId?: string; transmission?: Transmission } = {}): string[] {
  return slotGrid(w, serviceId, date, opts).filter((x) => x.available).map((x) => x.start);
}

/** Rejilla completa del día: cada horario operativo con su disponibilidad real (los ocupados se muestran deshabilitados). */
export function slotGrid(w: World, serviceId: string, date: string, opts: { instructorId?: string; transmission?: Transmission } = {}): { start: string; available: boolean; reasons: Reason[] }[] {
  const svc = w.services.find((s) => s.id === serviceId);
  if (!svc) return [];
  const tz = w.branch.timezone;
  const wd = toLocal(fromLocal(date, 12 * 60, tz), tz).weekday;
  const ob = w.branch.opHours[wd];
  if (!ob) return [];
  const out: { start: string; available: boolean; reasons: Reason[] }[] = [];
  for (let m = ob[0]; m + svc.durationMin <= ob[1]; m += w.rules.slotStepMin) {
    const start = fromLocal(date, m, tz).toISOString();
    const c = check(w, { studentId: "_", serviceId, start, instructorId: opts.instructorId, transmission: opts.transmission });
    out.push({ start, available: c.ok, reasons: c.ok ? [] : c.reasons });
  }
  return out;
}

export type CommitResult = { ok: true; booking: Booking } | { ok: false; reasons: Reason[]; alternatives: string[] };

/**
 * Compromete una reservación de forma atómica sobre el "mundo" mutable.
 * En JS el bloque es síncrono (sin await) → no hay intercalado; en producción el equivalente es
 * la restricción EXCLUDE USING gist en Postgres (ver supabase/migrations/0001) dentro de una transacción.
 */
export function commit(w: World, r: Request, id: string): CommitResult {
  const c = check(w, r); // se revalida SIEMPRE al confirmar (nunca se confía en la disponibilidad mostrada)
  if (!c.ok) {
    const date = toLocal(r.start, w.branch.timezone).date;
    return { ok: false, reasons: c.reasons, alternatives: availableSlots(w, r.serviceId, date, { transmission: r.transmission }).slice(0, 6) };
  }
  const booking: Booking = {
    id, studentId: r.studentId, serviceId: r.serviceId, instructorId: c.instructorId, vehicleId: c.vehicleId,
    branchId: w.branch.id, start: r.start, end: c.end, status: "pendiente", source: r.source ?? "web", createdAt: w.now, notes: r.meetingPoint,
  };
  w.bookings.push(booking);
  return { ok: true, booking };
}

export const reasonText: Record<Reason, string> = {
  servicio_inactivo: "El servicio no está disponible.", fuera_horario_sucursal: "Fuera del horario de operación de la sucursal.",
  dia_festivo: "Día festivo o sin operación.", fuera_horario_instructor: "Fuera del horario del instructor.",
  instructor_ausente: "El instructor no labora ese día.", instructor_ocupado: "El instructor ya tiene una clase en ese horario.",
  vehiculo_ocupado: "El vehículo ya está reservado.", vehiculo_no_disponible: "Vehículo en mantenimiento o fuera de servicio.",
  vehiculo_incompatible: "Sin vehículo/instructor compatible con la transmisión.", documentacion_vencida: "Documentación obligatoria vencida.",
  falla_critica: "Vehículo con falla crítica reportada.", bloqueo_administrativo: "Horario bloqueado por administración.",
  anticipacion_insuficiente: "Se requiere más anticipación para reservar.", sin_saldo_de_clases: "No hay clases disponibles en el saldo.",
  sin_recursos: "No hay instructores o vehículos en la sucursal.",
};
