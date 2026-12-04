import type { Block, Booking, Branch, Instructor, Prospect, Service, Student, Vehicle } from "./types";
import { toCents } from "./money";
import { addMin, fromLocal, toLocal } from "./time";
import type { World } from "./booking";

/** TODOS los datos de este archivo son FICTICIOS y solo existen en el entorno de demostración. */
const week = (a: number, b: number, days = [1, 2, 3, 4, 5, 6]) => Object.fromEntries(days.map((d) => [d, [a * 60, b * 60] as [number, number]]));

export const services: Service[] = [
  { id: "s1", name: "Clase individual (demo)", description: "Una sesión práctica de 1 hora.", price: toCents(350), classes: 1, durationMin: 60, transmission: "ambas", depositBps: 10000, active: true, level: "principiante", unitCost: toCents(150) },
  { id: "s2", name: "Paquete Principiante · 10 clases (demo)", description: "Desde cero hasta circular con seguridad.", price: toCents(3200), classes: 10, durationMin: 60, transmission: "ambas", depositBps: 3000, active: true, level: "principiante", unitCost: toCents(1500) },
  { id: "s3", name: "Perfeccionamiento · 6 clases (demo)", description: "Ciudad, carretera y estacionamiento.", price: toCents(2300), classes: 6, durationMin: 60, transmission: "ambas", depositBps: 3000, active: true, level: "intermedio", unitCost: toCents(900) },
  { id: "s4", name: "Vence el miedo · 8 clases (demo)", description: "Acompañamiento gradual y paciente.", price: toCents(3000), classes: 8, durationMin: 60, transmission: "automatico", depositBps: 3000, active: true, level: "especial", unitCost: toCents(1200) },
  { id: "s5", name: "Curso intensivo estándar (demo)", description: "Transmisión manual en 2 semanas.", price: toCents(4800), classes: 14, durationMin: 60, transmission: "estandar", depositBps: 4000, active: true, level: "avanzado", unitCost: toCents(2100) },
];

export const branch: Branch = {
  id: "b1", name: "Sucursal Centro Tepic (demo)", timezone: "America/Mazatlan", address: "Dirección por configurar",
  opHours: { 1: [8 * 60, 20 * 60], 2: [8 * 60, 20 * 60], 3: [8 * 60, 20 * 60], 4: [8 * 60, 20 * 60], 5: [8 * 60, 20 * 60], 6: [8 * 60, 15 * 60] },
  holidays: ["2026-12-25", "2027-01-01"], meetingPoints: ["Oficina central (demo)", "Punto de encuentro 2 (demo)"],
};

export const instructors: Instructor[] = [
  { id: "i1", name: "Instructor Demo A", branchId: "b1", transmissions: ["automatico", "estandar"], weekly: week(8, 18), timeOff: [], rating: 4.9, licenseExpires: "2028-03-01" },
  { id: "i2", name: "Instructora Demo B", branchId: "b1", transmissions: ["automatico"], weekly: week(10, 20), timeOff: [], rating: 4.8, licenseExpires: "2027-09-15" },
  { id: "i3", name: "Instructor Demo C", branchId: "b1", transmissions: ["estandar", "automatico"], weekly: week(8, 15), timeOff: [], rating: 4.7, licenseExpires: "2027-06-30" },
];

export const vehicles: Vehicle[] = [
  { id: "v1", label: "Auto Demo 1 · Automático", transmission: "automatico", branchId: "b1", status: "disponible", insuranceExpires: "2027-05-01", circulationCardExpires: "2027-12-31", km: 48210, nextServiceKm: 50000, dualControl: true, criticalFault: false },
  { id: "v2", label: "Auto Demo 2 · Estándar", transmission: "estandar", branchId: "b1", status: "disponible", insuranceExpires: "2027-02-10", circulationCardExpires: "2027-12-31", km: 71940, nextServiceKm: 75000, dualControl: true, criticalFault: false },
  { id: "v3", label: "Auto Demo 3 · Automático", transmission: "automatico", branchId: "b1", status: "mantenimiento", insuranceExpires: "2027-08-20", circulationCardExpires: "2027-12-31", km: 30112, nextServiceKm: 30000, dualControl: true, criticalFault: false },
];

export const students: Student[] = [
  ["Alumno Demo 1", "automatico", "s2", 10, 4, 3200, 3200, "i1", 42], ["Alumna Demo 2", "automatico", "s4", 8, 2, 3000, 900, "i2", 25],
  ["Alumno Demo 3", "estandar", "s5", 14, 9, 4800, 4800, "i3", 66], ["Alumna Demo 4", "automatico", "s3", 6, 6, 2300, 2300, "i1", 100],
  ["Alumno Demo 5", "automatico", "s2", 10, 1, 3200, 960, "i2", 11],
].map(([n, t, s, ct, cu, pr, pd, i, pg], k) => ({
  id: `a${k + 1}`, name: n as string, phone: "000-000-0000", email: `demo${k + 1}@example.com`, transmission: t as Student["transmission"],
  serviceId: s as string, creditsTotal: ct as number, creditsUsed: cu as number, price: toCents(pr as number), paid: toCents(pd as number),
  instructorId: i as string, progress: pg as number, demo: true as const,
}));

export const prospects: Prospect[] = [
  { id: "p1", name: "Prospecto Demo 1", phone: "000", channel: "WhatsApp", interest: "Principiante", stage: "Prospecto nuevo", budget: toCents(3200), owner: "Ventas Demo", prob: 30, next: "Hoy" },
  { id: "p2", name: "Prospecto Demo 2", phone: "000", channel: "Facebook", interest: "Vence el miedo", stage: "Cotización enviada", budget: toCents(3000), owner: "Ventas Demo", prob: 55, next: "Mañana" },
  { id: "p3", name: "Prospecto Demo 3", phone: "000", channel: "Google Maps", interest: "Intensivo", stage: "Pendiente de anticipo", budget: toCents(4800), owner: "Ventas Demo", prob: 80, next: "Hoy" },
  { id: "p4", name: "Prospecto Demo 4", phone: "000", channel: "Recomendación", interest: "Perfeccionamiento", stage: "Seguimiento", budget: toCents(2300), owner: "Ventas Demo", prob: 45, next: "Viernes" },
  { id: "p5", name: "Prospecto Demo 5", phone: "000", channel: "Instagram", interest: "Principiante", stage: "Información enviada", budget: toCents(3200), owner: "Ventas Demo", prob: 35, next: "Hoy" },
  { id: "p6", name: "Prospecto Demo 6", phone: "000", channel: "Visita física", interest: "Principiante", stage: "Inscripción confirmada", budget: toCents(3200), owner: "Ventas Demo", prob: 100, next: "—" },
];
export const stages = ["Prospecto nuevo", "Contacto iniciado", "Información enviada", "Cotización enviada", "Seguimiento", "Pendiente de anticipo", "Inscripción confirmada", "Alumno activo", "Curso finalizado", "Cliente recurrente", "Cliente perdido"];

/** Construye el mundo demo en torno a `now` (ISO). Siguientes días hábiles con clases de ejemplo. */
export function makeWorld(now: string): World {
  const tz = branch.timezone;
  const today = toLocal(now, tz).date;
  const bookings: Booking[] = [];
  const sample: [number, number, string, string, string, string][] = [
    [1, 9, "a1", "i1", "v1", "s2"], [1, 11, "a3", "i3", "v2", "s5"], [1, 16, "a2", "i2", "v1", "s4"],
    [2, 10, "a5", "i2", "v1", "s2"], [2, 12, "a1", "i1", "v1", "s2"], [3, 9, "a3", "i3", "v2", "s5"],
  ];
  sample.forEach(([dd, h, st, ins, veh, svc], k) => {
    const d = new Date(`${today}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + dd);
    const date = d.toISOString().slice(0, 10);
    const start = fromLocal(date, h * 60, tz).toISOString();
    bookings.push({ id: `r${k + 1}`, studentId: st, serviceId: svc, instructorId: ins, vehicleId: veh, branchId: "b1", start, end: addMin(start, 60), status: "confirmada", source: "web", createdAt: now });
  });
  const blocks: Block[] = [];
  return { branch, services, instructors: structuredClone(instructors), vehicles: structuredClone(vehicles), bookings, blocks, now, rules: { bufferMin: 15, minNoticeMin: 120, slotStepMin: 60 } };
}
