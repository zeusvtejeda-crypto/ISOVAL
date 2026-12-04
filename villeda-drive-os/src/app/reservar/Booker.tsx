"use client";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AvailabilityCalendar, BookingConfirmation, BookingStepper, BookingSummary, CourseSelectionCard, TransmissionSelector, type Draft } from "@/components/dx/booking";
import { PremiumButton, PremiumInput, StatusIndicator } from "@/components/dx/ui";
import { fmtDT } from "@/components/ui";
import { reasonText, type CommitResult } from "@/lib/booking";
import { mxn } from "@/lib/money";
import { motion, reduced } from "@/lib/motion";
import { useDemo } from "@/lib/store";
import { toLocal } from "@/lib/time";
import type { Booking, Transmission } from "@/lib/types";

const LABELS = ["Experiencia", "Personaliza", "Agenda", "Tus datos", "Confirmar"];
const IDLE_MS = 20 * 60 * 1000;
const vName = (v: string) => (v.trim().length < 3 ? "Escribe tu nombre completo" : null);
const vPhone = (v: string) => (v.replace(/\D/g, "").length === 10 ? null : "Teléfono de 10 dígitos");
const vMail = (v: string) => (/^\S+@\S+\.\S+$/.test(v) ? null : "Correo no válido");

export function Booker() {
  const { world, grid, depositFor, book } = useDemo();
  const q = useSearchParams();
  const services = world.services.filter((s) => s.active);
  const [sid, setSid] = useState(() => (services.find((s) => s.id === q.get("s")) ?? services.find((s) => s.id === "s2") ?? services[0]).id);
  const [tx, setTx] = useState<Transmission | "cualquiera">("cualquiera");
  const [ins, setIns] = useState<string>("");
  const [point, setPoint] = useState(world.branch.meetingPoints[0] ?? "");
  const [date, setDate] = useState(""); const [slot, setSlot] = useState("");
  const [f, setF] = useState({ name: "", phone: "", email: "", ok: false });
  const [method, setMethod] = useState("tarjeta");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false); const [res, setRes] = useState<CommitResult | null>(null); const [err, setErr] = useState(false);
  const [expired, setExpired] = useState(false); const [sheet, setSheet] = useState(false);
  const svc = services.find((s) => s.id === sid)!; const tz = world.branch.timezone; const today = toLocal(world.now, tz).date;
  const dep = depositFor(sid);
  const opts = useMemo(() => ({ instructorId: ins || undefined, transmission: tx === "cualquiera" ? undefined : tx }), [ins, tx]);
  const getGrid = useCallback((d: string) => grid(sid, d, opts), [grid, sid, opts]);
  const draft: Draft = { service: svc, transmission: tx, point, slot, tz };
  const body = useRef<HTMLDivElement>(null);

  // sesión: la selección caduca tras 20 min sin actividad (la disponibilidad se revalida siempre al confirmar)
  const last = useRef(Date.now());
  useEffect(() => { last.current = Date.now(); }, [sid, tx, ins, point, date, slot, f, step]);
  useEffect(() => { const t = setInterval(() => { if (Date.now() - last.current > IDLE_MS && !res) setExpired(true); }, 15000); return () => clearInterval(t); }, [res]);

  // transición entre pasos (máscara + desplazamiento)
  useEffect(() => { const el = body.current; if (!el || reduced()) return; const { gsap } = motion(); const ctx = gsap.context(() => { gsap.fromTo(el, { opacity: 0, x: 40, clipPath: "inset(0 0 12% 0 round 24px)" }, { opacity: 1, x: 0, clipPath: "inset(0 0 0% 0 round 24px)", duration: 0.6, ease: "power3.out", clearProps: "clipPath" }); gsap.from(el.querySelectorAll(".dx-card"), { y: 30, opacity: 0, stagger: 0.07, duration: 0.7, ease: "power3.out", delay: 0.1 }); }, el); return () => ctx.revert(); }, [step]);

  const formOk = !vName(f.name) && !vPhone(f.phone) && !vMail(f.email);
  const canNext = step === 1 ? !!sid : step === 2 ? true : step === 3 ? !!slot : step === 4 ? formOk : f.ok;
  useEffect(() => { if (step === 3 && !date) { for (let i = 0; i < 21; i++) { const d = toLocal(new Date(Date.parse(world.now) + i * 86400000), tz).date; if (getGrid(d).some((x) => x.available)) { setDate(d); break; } } } }, [step, date, getGrid, world.now, tz]);
  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); };

  const confirm = async () => {
    setBusy(true); setErr(false);
    try {
      await new Promise((r) => setTimeout(r, 250)); // pasada asíncrona real: el servidor/BD revalida y confirma
      const r = book({ studentId: `web_${f.name.trim().toLowerCase().replace(/\W+/g, "_")}`, serviceId: sid, start: slot, instructorId: ins || undefined, transmission: tx === "cualquiera" ? undefined : tx, meetingPoint: point }, method);
      setRes(r);
    } catch { setErr(true); } finally { setBusy(false); }
  };
  const restart = () => { setExpired(false); setStep(1); setDate(""); setSlot(""); setRes(null); last.current = Date.now(); };

  if (expired) return (<div className="dx-panel dx-glass"><StatusIndicator kind="warn" title="Tu sesión expiró" action={<PremiumButton onClick={restart}>Empezar de nuevo</PremiumButton>}>Por seguridad y para liberar horarios, la selección caduca tras 20 minutos sin actividad.</StatusIndicator></div>);

  if (res?.ok) { const b: Booking = res.booking; const i = world.instructors.find((x) => x.id === b.instructorId); const v = world.vehicles.find((x) => x.id === b.vehicleId);
    return (<BookingConfirmation title="Reservación confirmada." actions={<><PremiumButton href="/demo?go=instructor" arrow>Ver en la agenda del instructor</PremiumButton><PremiumButton href="/" variant="ghost">Inicio</PremiumButton></>}>
      <p className="dx-muted">Folio <b style={{ color: "#F6F8FC" }}>{b.id}</b> · {fmtDT(b.start, tz)}</p>
      <div style={{ display: "grid", gap: ".6rem", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", width: "100%", maxWidth: 560, textAlign: "left" }}>
        <div className="dx-glass" style={{ padding: "1rem" }}><div className="dx-kicker">Instructor</div><b>{i?.name}</b></div><div className="dx-glass" style={{ padding: "1rem" }}><div className="dx-kicker">Vehículo</div><b>{v?.label}</b></div>
        <div className="dx-glass" style={{ padding: "1rem", gridColumn: "1/-1" }}><div className="dx-kicker">Anticipo {mxn(dep)}</div><span className="dx-muted" style={{ fontSize: ".82rem" }}>PAGO DE PRUEBA (demo): sin cobro real. En producción la reserva se confirma solo tras el webhook autenticado del proveedor.</span></div></div></BookingConfirmation>); }

  return (
    <div>
      <BookingStepper step={step} labels={LABELS} />
      <div className="dx-layout">
        <div ref={body} className="dx-glass dx-panel" style={{ minWidth: 0 }}>
          {step === 1 && <><div className="dx-kicker">Paso 1</div><h2 className="dx-display dx-h3" style={{ fontSize: "clamp(1.7rem,4vw,2.4rem)", margin: ".5rem 0 1.4rem" }}>Elige tu experiencia</h2>
            <div className="dx-cards">{services.map((s, i) => <CourseSelectionCard key={s.id} s={s} i={i} selected={sid === s.id} onSelect={() => { setSid(s.id); if (s.transmission !== "ambas") setTx(s.transmission); setSlot(""); }} />)}</div>
            <p className="dx-muted" style={{ fontSize: ".75rem", marginTop: "1rem" }}>Precios y cursos demostrativos; se configuran desde el panel de la academia.</p></>}
          {step === 2 && <><div className="dx-kicker">Paso 2</div><h2 className="dx-display dx-h3" style={{ fontSize: "clamp(1.7rem,4vw,2.4rem)", margin: ".5rem 0 1.4rem" }}>Personaliza tu clase</h2>
            <TransmissionSelector value={tx} onChange={(v) => { setTx(v); setSlot(""); }} allowed={svc.transmission === "ambas" ? "ambas" : [svc.transmission]} />
            <div className="dx-label">Modalidad</div><div className="dx-meta"><span className="dx-tag" style={{ color: "#F6F8FC", borderColor: "var(--electric)" }}>✓ Clase práctica en vehículo con doble control</span></div>
            <div className="dx-label">Instructor</div><div className="dx-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))" }} role="radiogroup" aria-label="Instructor">
              {[{ id: "", name: "Cualquiera disponible", r: 0 }, ...world.instructors.map((i) => ({ id: i.id, name: i.name, r: i.rating }))].map((i) => <button key={i.id || "any"} role="radio" aria-checked={ins === i.id} className="dx-card" style={{ minHeight: "5.5rem" }} onClick={() => { setIns(i.id); setSlot(""); }}><b>{i.name}</b>{i.r > 0 && <span className="dx-muted" style={{ fontSize: ".78rem" }}>★ {i.r}</span>}</button>)}</div>
            {world.branch.meetingPoints.length > 0 && <><div className="dx-label">Punto de encuentro</div><div className="dx-meta">{world.branch.meetingPoints.map((p) => <button key={p} className="dx-tag" aria-pressed={point === p} onClick={() => setPoint(p)} style={{ cursor: "pointer", padding: ".6rem 1rem", ...(point === p ? { background: "var(--electric)", color: "#06101f", borderColor: "transparent" } : {}) }}>{p.replace(" (demo)", "")}</button>)}</div></>}</>}
          {step === 3 && <><div className="dx-kicker">Paso 3</div><h2 className="dx-display dx-h3" style={{ fontSize: "clamp(1.7rem,4vw,2.4rem)", margin: ".5rem 0 1.4rem" }}>Elige tu horario</h2>
            <AvailabilityCalendar today={today} tz={tz} holidays={world.branch.holidays} getGrid={getGrid} value={date} onChange={(d) => { setDate(d); setSlot(""); }} slot={slot} onSlot={setSlot} /></>}
          {step === 4 && <><div className="dx-kicker">Paso 4</div><h2 className="dx-display dx-h3" style={{ fontSize: "clamp(1.7rem,4vw,2.4rem)", margin: ".5rem 0 1.4rem" }}>¿Quién tomará la clase?</h2>
            <div style={{ display: "grid", gap: ".6rem", maxWidth: 520 }}><PremiumInput id="n" label="Nombre completo" value={f.name} onChange={(v) => setF({ ...f, name: v })} validate={vName} autoComplete="name" /><PremiumInput id="p" label="Teléfono (10 dígitos)" value={f.phone} onChange={(v) => setF({ ...f, phone: v })} validate={vPhone} inputMode="tel" autoComplete="tel" /><PremiumInput id="e" label="Correo electrónico" type="email" value={f.email} onChange={(v) => setF({ ...f, email: v })} validate={vMail} inputMode="email" autoComplete="email" /></div>
            <p className="dx-muted" style={{ fontSize: ".78rem", marginTop: ".6rem" }}>🔒 Solo pedimos lo necesario para tu reservación.</p></>}
          {step === 5 && <><div className="dx-kicker">Paso 5</div><h2 className="dx-display dx-h3" style={{ fontSize: "clamp(1.7rem,4vw,2.4rem)", margin: ".5rem 0 1.4rem" }}>Confirma y paga tu anticipo</h2>
            <div className="dx-meta" role="radiogroup" aria-label="Método de pago">{[["tarjeta", "💳 Tarjeta"], ["spei", "🏦 SPEI"], ["efectivo", "💵 Efectivo en oficina"]].map(([v, l]) => <button key={v} role="radio" aria-checked={method === v} className="dx-tag" onClick={() => setMethod(v)} style={{ cursor: "pointer", padding: ".7rem 1.1rem", fontSize: ".85rem", ...(method === v ? { background: "var(--electric)", color: "#06101f", borderColor: "transparent" } : {}) }}>{l}</button>)}</div>
            <div style={{ margin: "1.2rem 0", display: "grid", gap: ".8rem" }}><StatusIndicator kind="warn" title="Pago de prueba (demo)">No se realiza ningún cobro. En producción, la reserva solo se confirma cuando el proveedor de pagos notifica por webhook autenticado.</StatusIndicator>
              {res && !res.ok && <StatusIndicator kind="bad" title="Ese horario ya no está disponible" action={<div className="dx-meta">{res.alternatives.map((a) => <button key={a} className="dx-tag" style={{ cursor: "pointer", padding: ".55rem .9rem" }} onClick={() => { setSlot(a); setRes(null); }}>{fmtDT(a, tz)}</button>)}<PremiumButton size="sm" variant="ghost" onClick={() => { setRes(null); go(3); }}>Elegir otra fecha</PremiumButton></div>}>{res.reasons.map((r) => reasonText[r]).join(" ")} La disponibilidad se verifica de nuevo al confirmar.</StatusIndicator>}
              {err && <StatusIndicator kind="bad" title="Error de conexión" action={<PremiumButton size="sm" onClick={confirm}>Reintentar</PremiumButton>}>No pudimos completar la validación. No se hizo ningún cargo ni reserva.</StatusIndicator>}</div>
            <label style={{ display: "flex", gap: ".6rem", fontSize: ".88rem" }}><input type="checkbox" checked={f.ok} onChange={(e) => setF({ ...f, ok: e.target.checked })} style={{ marginTop: ".2rem", accentColor: "#568EF9", width: 18, height: 18 }} />Acepto el aviso de privacidad, los términos y las condiciones de cancelación/reprogramación (borradores pendientes de revisión profesional).</label></>}

          <div style={{ display: "flex", gap: ".7rem", marginTop: "1.8rem", flexWrap: "wrap" }} className="dx-desk-actions">
            {step > 1 && <PremiumButton variant="ghost" onClick={() => go(step - 1)}>← Atrás</PremiumButton>}
            {step < 5 ? <PremiumButton disabled={!canNext} onClick={() => go(step + 1)} arrow>Continuar</PremiumButton> : <PremiumButton disabled={!canNext || busy} onClick={confirm}>{busy ? "Validando…" : `Confirmar · ${mxn(dep)}`}</PremiumButton>}
          </div>
        </div>
        <aside className="dx-hide-m" aria-label="Resumen"><BookingSummary d={draft} depositC={dep} /></aside>
      </div>

      {/* móvil: barra fija + resumen plegable */}
      <div className="dx-bar">
        <button className="dx-btn dx-glass" style={{ borderRadius: 18, flexDirection: "column", gap: ".15rem", padding: "0 .9rem", letterSpacing: 0, textTransform: "none" }} onClick={() => setSheet(true)} aria-label="Ver resumen"><small className="dx-muted" style={{ fontSize: ".6rem", letterSpacing: ".12em", textTransform: "uppercase" }}>Anticipo</small><b>{mxn(dep)}</b></button>
        {step > 1 && <PremiumButton variant="ghost" onClick={() => go(step - 1)} aria-label="Atrás">←</PremiumButton>}
        {step < 5 ? <PremiumButton className="grow" disabled={!canNext} onClick={() => go(step + 1)} arrow>Continuar</PremiumButton> : <PremiumButton className="grow" disabled={!canNext || busy} onClick={confirm}>{busy ? "Validando…" : "Confirmar"}</PremiumButton>}
      </div>
      {sheet && <div role="dialog" aria-modal="true" aria-label="Resumen de la reservación" style={{ position: "fixed", inset: 0, zIndex: 79, background: "rgba(0,0,0,.55)" }} onClick={() => setSheet(false)}><div className="dx-sheet" onClick={(e) => e.stopPropagation()}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".6rem" }}><b>Tu reservación</b><button className="dx-icon-btn" onClick={() => setSheet(false)} aria-label="Cerrar">×</button></div><BookingSummary d={draft} depositC={dep} compact /></div></div>}
    </div>
  );
}
