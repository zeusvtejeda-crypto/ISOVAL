"use client";
import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { commit, availableSlots, slotGrid, type CommitResult, type World } from "./booking";
import { makeWorld, students as seedStudents } from "./demo";
import { Ledger, paymentEntry, recognizeEntry, D, C } from "./ledger";
import { pctOf, toCents } from "./money";
import type { Booking, Student, Transmission } from "./types";

export type Role = "propietario" | "recepcion" | "instructor" | "alumno";
export interface Note { id: number; at: string; text: string; sim: true }
export interface Payment { id: string; studentId: string; amount: number; method: string; at: string; sim: true; status: "aprobado" }

interface State { world: World; students: Student[]; ledger: Ledger; notes: Note[]; payments: Payment[]; role: Role; seq: number }

function init(): State {
  const now = new Date().toISOString();
  const world = makeWorld(now);
  const ledger = new Ledger();
  seedStudents.forEach((s, k) => {
    if (s.paid > 0) ledger.post(paymentEntry(`seed-p${k}`, now.slice(0, 10), k % 2 ? "efectivo" : "banco", s.paid, `seed-${s.id}`));
    if (s.creditsUsed > 0 && s.creditsTotal > 0) ledger.post(recognizeEntry(`seed-r${k}`, now.slice(0, 10), Math.round((s.price / s.creditsTotal) * s.creditsUsed), `seed-rec-${s.id}`));
  });
  ledger.post({ id: "seed-g1", date: now.slice(0, 10), memo: "Gasolina (demo)", lines: [D("5100", toCents(2850)), C("1100", toCents(2850))] });
  ledger.post({ id: "seed-g2", date: now.slice(0, 10), memo: "Renta local (demo)", lines: [D("5400", toCents(2500)), C("1200", toCents(2500))] });
  return { world, students: structuredClone(seedStudents), ledger, notes: [], payments: [], role: "propietario", seq: 1 };
}

type Action =
  | { t: "role"; role: Role }
  | { t: "book"; res: CommitResult; studentId: string; paid: number; method: string }
  | { t: "complete"; id: string }
  | { t: "cancel"; id: string }
  | { t: "fault"; vehicleId: string }
  | { t: "clearFault"; vehicleId: string }
  | { t: "reset" };

const note = (s: State, text: string): State => ({ ...s, seq: s.seq + 1, notes: [{ id: s.seq, at: new Date().toISOString(), text, sim: true as const }, ...s.notes].slice(0, 30) });

function reduce(s: State, a: Action): State {
  switch (a.t) {
    case "role": return { ...s, role: a.role };
    case "reset": return { ...init(), role: s.role };
    case "book": {
      if (!a.res.ok) return s;
      const b = a.res.booking;
      const today = s.world.now.slice(0, 10);
      const key = `pay-${b.id}`;
      s.ledger.post(paymentEntry(`e-${b.id}`, today, a.method === "efectivo" ? "efectivo" : "banco", a.paid, key));
      const pay: Payment = { id: `pg_${b.id}`, studentId: b.studentId, amount: a.paid, method: a.method, at: new Date().toISOString(), sim: true, status: "aprobado" };
      b.status = "confirmada";
      const next = { ...s, payments: [pay, ...s.payments] };
      return note(note(next, `WhatsApp (simulado): confirmación de reservación ${b.id} enviada al alumno.`), `Push (simulado): nueva clase en la agenda de ${s.world.instructors.find((i) => i.id === b.instructorId)?.name}.`);
    }
    case "complete": {
      const b = s.world.bookings.find((x) => x.id === a.id);
      if (!b || b.status === "completada") return s;
      const svc = s.world.services.find((x) => x.id === b.serviceId)!;
      b.status = "completada";
      s.ledger.post(recognizeEntry(`rec-${b.id}`, s.world.now.slice(0, 10), Math.round(svc.price / Math.max(1, svc.classes)), `rec-${b.id}`));
      return note({ ...s }, `Clase ${b.id} completada: ingreso reconocido y crédito descontado una sola vez.`);
    }
    case "cancel": {
      const b = s.world.bookings.find((x) => x.id === a.id);
      if (b) b.status = "cancelada";
      return note({ ...s }, `Reservación ${a.id} cancelada. Horario liberado y lista de espera notificada (simulado).`);
    }
    case "fault": {
      const v = s.world.vehicles.find((x) => x.id === a.vehicleId)!;
      v.criticalFault = true;
      const hit = s.world.bookings.filter((b) => b.vehicleId === v.id && b.status === "confirmada" && Date.parse(b.start) > Date.parse(s.world.now)).length;
      return note({ ...s }, `Falla crítica en ${v.label}: vehículo bloqueado. ${hit} clase(s) afectadas — ver sugerencias de reasignación.`);
    }
    case "clearFault": { const v = s.world.vehicles.find((x) => x.id === a.vehicleId)!; v.criticalFault = false; return note({ ...s }, `${v.label} liberado por responsable autorizado.`); }
  }
}

interface Ctx extends State {
  book(r: Omit<Parameters<typeof commit>[1], "source">, method: string): CommitResult;
  dispatch(a: Action): void;
  slots(serviceId: string, date: string, opts?: { instructorId?: string; transmission?: Transmission }): string[];
  grid(serviceId: string, date: string, opts?: { instructorId?: string; transmission?: Transmission }): ReturnType<typeof slotGrid>;
  depositFor(serviceId: string): number;
}
const C_ = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, undefined, init);
  const value = useMemo<Ctx>(() => ({
    ...state, dispatch,
    slots: (sv, d, o) => availableSlots(state.world, sv, d, o),
    grid: (sv, d, o) => slotGrid(state.world, sv, d, o),
    depositFor: (sv) => { const x = state.world.services.find((q) => q.id === sv)!; return pctOf(x.price, x.depositBps); },
    book: (r, method) => {
      const svc = state.world.services.find((x) => x.id === r.serviceId)!;
      const res = commit(state.world, { ...r, source: "web" }, `R${String(state.world.bookings.length + 1).padStart(4, "0")}`);
      dispatch({ t: "book", res, studentId: r.studentId, paid: pctOf(svc.price, svc.depositBps), method });
      return res;
    },
  }), [state]);
  return <C_.Provider value={value}>{children}</C_.Provider>;
}
export const useDemo = () => { const c = useContext(C_); if (!c) throw new Error("DemoProvider ausente"); return c; };
export type { Booking };
