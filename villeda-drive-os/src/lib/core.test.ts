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

import { can, needsStepUp, MATRIX } from "./rbac";
import { verifyMercadoPago, verifyStripe } from "./webhooks";
import { applyVerifiedPayment } from "./payments";
import { certCode, certFolio, signUrl, verifySigned } from "./signing";
import { limited } from "./ratelimit";
import { COMPETENCIES, pending, progress, reinforcement } from "./evaluations";
import { createHmac } from "node:crypto";

describe("RBAC", () => {
  it("mínimo privilegio", () => {
    expect(can("instructor", "finanzas", "ver")).toBe(false);
    expect(can("recepcion", "finanzas", "ver")).toBe(false);
    expect(can("contador", "finanzas", "exportar")).toBe(true);
    expect(can("contador", "caja", "crear")).toBe(false);
    expect(can("superadmin_tecnico", "datos_personales", "ver")).toBe(false);
    expect(can("superadmin_tecnico", "finanzas", "ver")).toBe(false);
    expect(can("propietario", "finanzas", "administrar")).toBe(true);
    expect(needsStepUp("finanzas", "exportar")).toBe(true);
    expect(Object.keys(MATRIX).length).toBe(13);
  });
});
describe("webhooks", () => {
  const body = '{"id":"evt_1"}';
  const stripeHdr = (t: number, s = "sk") => `t=${t},v1=${createHmac("sha256", s).update(`${t}.${body}`).digest("hex")}`;
  it("Stripe: firma válida, alterada, caducada", () => {
    expect(verifyStripe(body, stripeHdr(1000), "sk", 1100)).toBe(true);
    expect(verifyStripe(body + " ", stripeHdr(1000), "sk", 1100)).toBe(false);
    expect(verifyStripe(body, stripeHdr(1000, "otro"), "sk", 1100)).toBe(false);
    expect(verifyStripe(body, stripeHdr(1000), "sk", 5000)).toBe(false);
    expect(verifyStripe(body, null, "sk")).toBe(false);
    expect(verifyStripe(body, stripeHdr(1000), "", 1100)).toBe(false);
  });
  it("Mercado Pago: manifest firmado", () => {
    const ts = 1700000000000, v1 = createHmac("sha256", "s").update(`id:abc;request-id:rq1;ts:${ts};`).digest("hex");
    const o = { xSignature: `ts=${ts},v1=${v1}`, xRequestId: "rq1", dataId: "ABC", secret: "s", nowMs: ts + 1000 };
    expect(verifyMercadoPago(o)).toBe(true);
    expect(verifyMercadoPago({ ...o, dataId: "zzz" })).toBe(false);
    expect(verifyMercadoPago({ ...o, nowMs: ts + 9e6 })).toBe(false);
  });
  it("pago verificado es idempotente (evento repetido)", () => {
    const L = new Ledger(), W = new CreditWallet(), seen = new Set<string>();
    const ev = { provider: "stripe" as const, eventId: "evt_9", studentId: "a1", amountCents: 96000, creditsPurchased: 10, date: "2026-12-07" };
    expect(applyVerifiedPayment(ev, L, W, seen).applied).toBe(true);
    expect(applyVerifiedPayment(ev, L, W, seen).applied).toBe(false);
    expect(L.balance("2100")).toBe(96000); expect(W.balance("a1")).toBe(10);
    expect(() => applyVerifiedPayment({ ...ev, eventId: "x", amountCents: -5 }, L, W, seen)).toThrow();
  });
});
describe("firmas y límites", () => {
  it("URL firmada caduca y no se puede alterar", () => {
    const u = signUrl("/docs/1", "k", 60, 1000); const q = new URL("http://x" + u).searchParams;
    expect(verifySigned("/docs/1", q.get("exp"), q.get("sig"), "k", 1030)).toBe(true);
    expect(verifySigned("/docs/1", q.get("exp"), q.get("sig"), "k", 1100)).toBe(false);
    expect(verifySigned("/docs/2", q.get("exp"), q.get("sig"), "k", 1030)).toBe(false);
  });
  it("código de constancia verificable", () => {
    const c = certCode("CERT-0001", "k"); expect(certFolio(c, "k")).toBe("CERT-0001");
    expect(certFolio("CERT-0002." + c.split(".")[1], "k")).toBeNull(); expect(certFolio(c, "")).toBeNull();
  });
  it("rate limit", () => { let n = 0; for (let i = 0; i < 7; i++) if (limited("ip", 5, 1000, 1)) n++; expect(n).toBe(2); });
});
describe("evaluaciones", () => {
  it("progreso, pendientes y refuerzo", () => {
    expect(progress({})).toBe(0);
    const all = Object.fromEntries(COMPETENCIES.map((c) => [c, 4])); expect(progress(all)).toBe(100);
    const s = { "Reversa": 1, "Dirección": 4 } as const; expect(reinforcement(s)).toEqual(["Reversa"]); expect(pending(s).length).toBe(COMPETENCIES.length - 2);
  });
});

import { toCSV, csvCell } from "./reports";
import { prepayroll } from "./payroll";
import { aging, bucket } from "./collections";
import { cpl, cpa, roas, parseUtm, referralCode } from "./marketing";
import { TEMPLATES, canSend, dispatch, reminderAt, render } from "./messaging";
import { validarSolicitud } from "./cfdi";
import { BANK, grade } from "./quiz";
import { answer } from "./assistant";
import { Inventory } from "./inventory";
import { students as seedSt } from "./demo";

describe("fase 3", () => {
  it("CSV neutraliza fórmulas y escapa", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)"); expect(csvCell('a,"b"')).toBe('"a,""b"""'); expect(csvCell(-5)).toBe("-5");
    expect(toCSV(["a"], [["x"]], { title: "T", generated: "d", filters: "f" })).toContain("# Filtros: f");
  });
  it("prenómina por esquema", () => {
    const p = { hours: 10, classes: 20, sales: 100000 };
    expect(prepayroll({ kind: "fijo", monthly: 800000 }, p)).toBe(800000); expect(prepayroll({ kind: "hora", rate: 5000 }, p)).toBe(50000);
    expect(prepayroll({ kind: "clase", rate: 7000 }, p)).toBe(140000); expect(prepayroll({ kind: "comision", bps: 1000 }, p)).toBe(10000);
    expect(prepayroll({ kind: "mixto", base: 100000, perClass: 1000, bps: 500 }, { ...p, bonus: 100 })).toBe(100000 + 20000 + 5000 + 100);
  });
  it("antigüedad de saldos", () => {
    expect(bucket("2026-12-10", "2026-12-01")).toBe("al_corriente"); expect(bucket("2026-10-01", "2026-12-01")).toBe("60+");
    expect(aging([{ studentId: "a", amount: 100, due: "2026-11-20" }, { studentId: "b", amount: 50, due: "2027-01-01" }], "2026-12-01")).toMatchObject({ "1-30": 100, al_corriente: 50 });
  });
  it("marketing", () => {
    expect(cpl(10000, 4)).toBe(2500); expect(cpa(10000, 0)).toBeNull(); expect(roas(30000, 10000)).toBe(3);
    expect(parseUtm("/?utm_source=fb&utm_campaign=x")).toEqual({ source: "fb", medium: undefined, campaign: "x" }); expect(referralCode("Ñandú Ruiz", 7)).toBe("NAND-0007");
  });
  it("mensajería: consentimiento, ventana 24h y cola sin proveedor", async () => {
    const now = "2026-12-07T12:00:00Z", t = TEMPLATES[0];
    expect(canSend({ consent: false, now, template: { ...t, approved: true } }).ok).toBe(false);
    expect(canSend({ consent: true, now, template: t }).why).toBe("requiere_plantilla_aprobada");
    expect(canSend({ consent: true, now, template: { ...t, approved: true } }).ok).toBe(true);
    expect(canSend({ consent: true, now, lastInboundAt: "2026-12-07T01:00:00Z" }).ok).toBe(true);
    expect(render(t, { nombre: "A", fecha: "lun", hora: "9" })).toContain("A"); expect(() => render(t, {})).toThrow();
    expect(reminderAt("2026-12-08T16:00:00Z")).toBe("2026-12-07T16:00:00.000Z");
    const m = await dispatch({ id: 1, to: "52", template: "x", text: "t", status: "en_cola", attempts: 0 }, {});
    expect(m.status).toBe("en_cola"); expect(m.why).toBe("proveedor_no_configurado");
  });
  it("CFDI: solo valida formato", () => {
    const ok = { rfc: "XAXX010101000", nombre: "Público", cp: "63000", regimen: "612", usoCfdi: "G03", formaPago: "03", metodoPago: "PUE" as const, monto: 100 };
    expect(validarSolicitud(ok)).toEqual([]); expect(validarSolicitud({ ...ok, rfc: "123", cp: "1" }).length).toBe(2);
  });
  it("quiz e inventario", () => {
    expect(grade({ q1: 1, q2: 0, q3: 0, q4: 0 })).toMatchObject({ correct: 3, pct: 75, weak: ["Señalización"] }); expect(BANK.length).toBe(4);
    const I = new Inventory(), L = new Ledger(); I.add({ sku: "k", name: "Kit", min: 2, branch: "b1" });
    I.receive("k", 5, 50000, "OC1", L, "d"); I.receive("k", 5, 50000, "OC1", L, "d"); expect(L.balance("2200")).toBe(50000);
    I.out("k", 4, "r"); expect(I.low().length).toBe(1); expect(() => I.out("k", 9, "r")).toThrow(); expect(L.trialBalanceOk()).toBe(true);
  });
  it("asistente respeta permisos y no inventa", () => {
    const w = makeWorld("2026-12-04T20:00:00Z"), L = new Ledger();
    expect(answer("¿Cuánto vendimos hoy?", "instructor", { ledger: L, world: w, students: seedSt })).toContain("permiso");
    expect(answer("¿Cuánto vendimos hoy?", "propietario", { ledger: L, world: w, students: seedSt })).toContain("Ingreso");
    expect(answer("qué vehículo gasta más", "propietario", { ledger: L, world: w, students: seedSt })).toContain("No tengo datos");
  });
});

import { slotGrid } from "./booking";
describe("rejilla y preferencia de transmisión", () => {
  const W = () => makeWorld(NOW);
  it("la rejilla marca ocupados como no disponibles con motivo", () => {
    const g = slotGrid(W(), "s2", "2026-12-07"); // i1/v1 tienen clase 9:00 → sigue habiendo alternativas con i2/i3
    expect(g.length).toBe(12); expect(g.every((x) => typeof x.available === "boolean")).toBe(true);
    const w = W(); w.instructors.forEach((i) => (i.timeOff.push({ from: "2026-12-08", to: "2026-12-08", reason: "x", approved: true })));
    const all = slotGrid(w, "s2", "2026-12-08"); expect(all.every((x) => !x.available)).toBe(true); expect(all[0].reasons).toContain("instructor_ausente");
  });
  it("transmisión elegida filtra vehículo e instructor y se revalida al confirmar", () => {
    const w = W();
    const std = check(w, { studentId: "z", serviceId: "s2", start: day("2026-12-08", 9), transmission: "estandar" });
    expect(std.ok && std.vehicleId === "v2").toBe(true);
    expect(check(w, { studentId: "z", serviceId: "s4", start: day("2026-12-08", 9), transmission: "estandar" }).ok).toBe(false); // curso solo automático
    const a = commit(w, { studentId: "a", serviceId: "s2", start: day("2026-12-08", 14), transmission: "estandar", meetingPoint: "Oficina" }, "RA");
    const b = commit(w, { studentId: "b", serviceId: "s2", start: day("2026-12-08", 14), transmission: "estandar" }, "RB"); // v2 estándar ya ocupado
    expect(a.ok && a.booking.notes === "Oficina").toBe(true); expect(b.ok).toBe(false);
  });
});
