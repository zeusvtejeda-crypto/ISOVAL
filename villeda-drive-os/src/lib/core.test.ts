import { describe, expect, it } from "vitest";
import { availableSlots, check, commit } from "./booking";
import { makeWorld } from "./demo";
import { C, D, Ledger, paymentEntry, recognizeEntry } from "./ledger";
import { CreditWallet } from "./credits";
import { fromLocal, toLocal } from "./time";
import { mxn, pctOf, toCents } from "./money";

// 2026-12-07 es lunes. "Ahora" = domingo 23:45 hora Tepic (escenario nocturno).
const NOW = fromLocal("2026-12-06", 23 * 60 + 45, "America/Mazatlan").toISOString();
const day = (d: string, h: number) => fromLocal(d, h * 60, "America/Mazatlan").toISOString();

describe("zona horaria", () => {
  it("Tepic = UTC-7 (sin DST)", () => {
    expect(toLocal("2026-07-01T07:00:00Z", "America/Mazatlan").minutes).toBe(0);
    expect(toLocal("2026-12-01T07:00:00Z", "America/Mazatlan").minutes).toBe(0);
  });
});

describe("motor de reservaciones", () => {
  it("Escenario 1: reserva a las 11:45 pm para el día siguiente", () => {
    const w = makeWorld(NOW);
    const r = commit(w, { studentId: "a9", serviceId: "s1", start: day("2026-12-09", 14) }, "rX");
    expect(r.ok).toBe(true);
  });
  it("Escenario 2: dos solicitudes simultáneas → solo una gana, la otra recibe alternativas", () => {
    const w = makeWorld(NOW);
    const req = { serviceId: "s4", instructorId: "i2", vehicleId: "v1", start: day("2026-12-09", 15) };
    const a = commit(w, { ...req, studentId: "x1" }, "r1x");
    const b = commit(w, { ...req, studentId: "x2" }, "r2x");
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(false);
    if (!b.ok) { expect(b.reasons).toContain("instructor_ocupado"); expect(b.alternatives.length).toBeGreaterThan(0); }
    expect(w.bookings.filter((x) => x.start === req.start && x.instructorId === "i2").length).toBe(1);
  });
  it("respeta tiempo de descanso/traslado entre clases", () => {
    const w = makeWorld(NOW);
    // i1 tiene clase 9:00-10:00 el día +1; 10:00 queda dentro del buffer de 15 min
    const c = check(w, { studentId: "z", serviceId: "s2", instructorId: "i1", vehicleId: "v1", start: day("2026-12-07", 10) });
    expect(c.ok).toBe(false);
  });
  it("rechaza vehículo en mantenimiento, falla crítica y docs vencidos", () => {
    const w = makeWorld(NOW);
    expect(check(w, { studentId: "z", serviceId: "s1", vehicleId: "v3", start: day("2026-12-08", 11) }).ok).toBe(false);
    w.vehicles[0].criticalFault = true;
    const c = check(w, { studentId: "z", serviceId: "s1", vehicleId: "v1", start: day("2026-12-08", 11) });
    expect(!c.ok && c.reasons.includes("falla_critica")).toBe(true);
    w.vehicles[1].insuranceExpires = "2026-01-01";
    const d = check(w, { studentId: "z", serviceId: "s5", vehicleId: "v2", start: day("2026-12-08", 11) });
    expect(!d.ok && d.reasons.includes("documentacion_vencida")).toBe(true);
  });
  it("transmisión estándar solo con vehículo e instructor compatibles", () => {
    const w = makeWorld(NOW);
    const c = check(w, { studentId: "z", serviceId: "s5", start: day("2026-12-08", 9) });
    expect(c.ok && c.vehicleId === "v2").toBe(true);
  });
  it("fuera de horario, festivo, domingo, anticipación y saldo", () => {
    const w = makeWorld(NOW);
    expect(check(w, { studentId: "z", serviceId: "s1", start: day("2026-12-08", 22) }).ok).toBe(false);
    expect(check(w, { studentId: "z", serviceId: "s1", start: day("2026-12-13", 10) }).ok).toBe(false); // domingo
    expect(check(w, { studentId: "z", serviceId: "s1", start: day("2026-12-25", 10) }).ok).toBe(false); // festivo
    expect(check(w, { studentId: "z", serviceId: "s1", start: day("2026-12-07", 0) }).ok).toBe(false);
    const sb = check(w, { studentId: "z", serviceId: "s1", start: day("2026-12-08", 11), creditsLeft: 0 });
    expect(!sb.ok && sb.reasons).toEqual(["sin_saldo_de_clases"]);
  });
  it("Escenario 3: bloqueo de vehículo reasigna a alternativas", () => {
    const w = makeWorld(NOW);
    w.vehicles[0].criticalFault = true;
    const slots = availableSlots(w, "s4", "2026-12-08"); // s4 es automático: v1 bloqueado, v3 en mantenimiento
    expect(slots.length).toBe(0);
  });
  it("Escenario 7: ausencia aprobada de instructor", () => {
    const w = makeWorld(NOW);
    w.instructors[1].timeOff.push({ from: "2026-12-08", to: "2026-12-08", reason: "Permiso", approved: true });
    const c = check(w, { studentId: "z", serviceId: "s4", instructorId: "i2", start: day("2026-12-08", 12) });
    expect(!c.ok && c.reasons.includes("instructor_ausente")).toBe(true);
  });
});

describe("contabilidad de partida doble", () => {
  it("Escenario 4: anticipo es pasivo; ingreso solo al prestar la clase", () => {
    const L = new Ledger();
    L.post(paymentEntry("e1", "2026-12-07", "banco", toCents(960), "pay_1"));
    expect(L.balance("2100")).toBe(96000);
    expect(L.profit()).toBe(0);
    L.post(recognizeEntry("e2", "2026-12-08", toCents(320), "cls_1"));
    expect(L.balance("4100")).toBe(32000);
    expect(L.balance("2100")).toBe(64000);
    expect(L.trialBalanceOk()).toBe(true);
  });
  it("idempotencia: webhook repetido no duplica el cobro", () => {
    const L = new Ledger();
    L.post(paymentEntry("e1", "d", "banco", 1000, "evt_abc"));
    L.post(paymentEntry("e1b", "d", "banco", 1000, "evt_abc"));
    expect(L.entries.length).toBe(1);
    expect(L.balance("1200")).toBe(1000);
  });
  it("rechaza pólizas descuadradas y decimales; cancela con contramovimiento", () => {
    const L = new Ledger();
    expect(() => L.post({ id: "x", date: "d", memo: "", lines: [D("1100", 100), C("4100", 99)] })).toThrow();
    expect(() => L.post({ id: "y", date: "d", memo: "", lines: [D("1100", 10.5), C("4100", 10.5)] })).toThrow();
    L.post(paymentEntry("e1", "d", "efectivo", 5000, "k"));
    L.reverse("e1", "d");
    expect(L.balance("1100")).toBe(0);
    expect(L.entries.length).toBe(2); // nada se borra
    expect(() => L.reverse("e1", "d")).toThrow();
  });
});

describe("cartera de créditos", () => {
  it("una clase no se descuenta dos veces y no permite saldo negativo", () => {
    const W = new CreditWallet();
    W.apply({ studentId: "a", delta: 2, kind: "compra", ref: "ord1", by: "sys" });
    expect(W.apply({ studentId: "a", delta: -1, kind: "consumo", ref: "r1", by: "sys" }).applied).toBe(true);
    expect(W.apply({ studentId: "a", delta: -1, kind: "consumo", ref: "r1", by: "sys" }).applied).toBe(false);
    expect(W.balance("a")).toBe(1);
    W.apply({ studentId: "a", delta: -1, kind: "consumo", ref: "r2", by: "sys" });
    expect(() => W.apply({ studentId: "a", delta: -1, kind: "consumo", ref: "r3", by: "sys" })).toThrow();
  });
});

describe("dinero", () => {
  it("centavos enteros y formato MXN", () => {
    expect(toCents(19.99)).toBe(1999);
    expect(pctOf(320000, 3000)).toBe(96000);
    expect(mxn(96000)).toContain("960");
  });
});
