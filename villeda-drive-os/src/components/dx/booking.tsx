"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, reduced } from "@/lib/motion";
import { mxn } from "@/lib/money";
import { toLocal } from "@/lib/time";
import type { Service, Transmission } from "@/lib/types";
import { fmtDT, fmtT } from "@/components/ui";

const tilt = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse" || reduced()) return; const el = e.currentTarget, r = el.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${(px - 0.5) * 9}deg`); el.style.setProperty("--rx", `${(0.5 - py) * 9}deg`); el.style.setProperty("--gx", `${px * 100}%`); el.style.setProperty("--gy", `${py * 100}%`);
};
const untilt = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };
const Tick = () => <span className="tick" aria-hidden><svg className="tk" width="14" height="14" viewBox="0 0 14 14"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke="#06101f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>;

export function CourseSelectionCard({ s, i, selected, onSelect }: { s: Service; i: number; selected: boolean; onSelect: () => void }) {
  return (
    <button className="dx-card" aria-pressed={selected} onClick={onSelect} onPointerMove={tilt} onPointerLeave={untilt}>
      <span className="num">{String(i + 1).padStart(2, "0")}</span><Tick />
      <h3 className="dx-h3" style={{ paddingRight: "2rem" }}>{s.name.replace(" (demo)", "")}</h3>
      <p className="dx-muted" style={{ fontSize: ".88rem", flex: 1 }}>{s.description}</p>
      <div className="dx-meta"><span className="dx-tag">{s.classes} clase{s.classes > 1 ? "s" : ""}</span><span className="dx-tag">{s.durationMin} min c/u</span><span className="dx-tag">{s.transmission === "ambas" ? "Automático o estándar" : s.transmission}</span></div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}><span className="dx-price">{mxn(s.price)}</span><span className="dx-muted" style={{ fontSize: ".72rem" }}>Anticipo {Math.round(s.depositBps / 100)}%</span></div>
    </button>
  );
}

const Gear = ({ std }: { std?: boolean }) => (<svg width="38" height="38" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>{std ? <><path d="M10 8v24M20 8v24M30 8v24M10 20h20" /><circle cx="10" cy="8" r="2" fill="currentColor" /><circle cx="20" cy="8" r="2" fill="currentColor" /><circle cx="30" cy="8" r="2" fill="currentColor" /></> : <><rect x="7" y="6" width="26" height="28" rx="8" /><path d="M14 27l6-14 6 14M16.5 22h7" /></>}</svg>);
export function TransmissionSelector({ value, onChange, allowed }: { value: Transmission | "cualquiera"; onChange: (v: Transmission | "cualquiera") => void; allowed: Transmission[] | "ambas" }) {
  const ok = (t: Transmission) => allowed === "ambas" || allowed.includes(t);
  const opts: [Transmission | "cualquiera", string, string, ReactNode][] = [["automatico", "Automático", "Fácil y cómodo para empezar.", <Gear key="a" />], ["estandar", "Estándar", "Control total con clutch.", <Gear key="s" std />], ["cualquiera", "Sin preferencia", "Asignamos lo primero disponible.", <span key="x" style={{ fontSize: "2rem" }}>✦</span>]];
  return (<div className="dx-cards" role="radiogroup" aria-label="Transmisión">{opts.map(([v, t, d, ic]) => { const dis = v !== "cualquiera" && !ok(v); return (
    <button key={v} role="radio" aria-checked={value === v} disabled={dis} className="dx-card" style={{ minHeight: "11rem" }} onClick={() => onChange(v)} onPointerMove={tilt} onPointerLeave={untilt}><Tick /><span style={{ color: "var(--electric)" }}>{ic}</span><h3 className="dx-h3">{t}</h3><p className="dx-muted" style={{ fontSize: ".85rem" }}>{dis ? "No disponible para este curso" : d}</p></button>); })}</div>);
}

export function TimeSlot({ time, available, selected, onClick, i }: { time: string; available: boolean; selected: boolean; onClick: () => void; i: number }) {
  return (<button className="dx-slot" disabled={!available} aria-pressed={selected} onClick={onClick} style={{ animation: `dx-slotin .5s ${i * 30}ms both var(--ease)` }} aria-label={`${time}${available ? "" : " ocupado"}`}>{time}<small>{available ? (selected ? "Elegido" : "Libre") : "Ocupado"}</small></button>);
}

type Grid = { start: string; available: boolean }[];
const addDays = (d: string, n: number) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dow = (d: string) => new Date(d + "T12:00:00Z").getUTCDay();
const mondayOf = (d: string) => addDays(d, -((dow(d) + 6) % 7));
const fm = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-MX", { ...o, timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));

export function AvailabilityCalendar({ today, tz, holidays, getGrid, value, onChange, slot, onSlot }: { today: string; tz: string; holidays: string[]; getGrid: (d: string) => Grid; value: string; onChange: (d: string) => void; slot: string; onSlot: (s: string) => void }) {
  const [view, setView] = useState<"semana" | "mes">("semana");
  const [anchor, setAnchor] = useState(value || today);
  const info = useMemo(() => { const m = new Map<string, { free: number; total: number }>(); const f = (d: string) => { if (!m.has(d)) { const g = d < today ? [] : getGrid(d); m.set(d, { free: g.filter((x) => x.available).length, total: g.length }); } return m.get(d)!; }; return f; }, [getGrid, today]);
  const touch = useRef(0);
  const days = view === "semana" ? Array.from({ length: 7 }, (_, i) => addDays(anchor, i)) : (() => { const first = value ? value.slice(0, 8) + "01" : anchor.slice(0, 8) + "01"; const start = mondayOf(first); return Array.from({ length: 42 }, (_, i) => addDays(start, i)); })();
  const monthOf = (value || anchor).slice(0, 7);
  const step = (n: number) => { if (view === "semana") setAnchor(addDays(anchor, 7 * n) < today ? today : addDays(anchor, 7 * n)); else { const d = new Date((value || anchor).slice(0, 8) + "01T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); const nd = d.toISOString().slice(0, 10); setAnchor(mondayOf(nd)); onChange(nd < today ? today : nd); } };
  const grid = value ? getGrid(value) : [];
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = listRef.current; if (!el || reduced()) return; const { gsap } = motion(); gsap.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }); }, [value]);
  const Day = ({ d, mini }: { d: string; mini?: boolean }) => { const x = info(d); const past = d < today; const hol = holidays.includes(d); const off = past || x.total === 0; const out = view === "mes" && d.slice(0, 7) !== monthOf;
    return (<button className="dx-day" style={out ? { opacity: 0.35 } : undefined} disabled={off} aria-pressed={value === d} onClick={() => onChange(d)} aria-label={`${fm(d, { weekday: "long", day: "numeric", month: "long" })}: ${off ? (hol ? "festivo" : past ? "fecha pasada" : "sin operación") : `${x.free} horarios libres`}`}>
      <span className="w">{fm(d, { weekday: "short" })}</span><span className="d">{fm(d, { day: "numeric" })}</span>{!mini && <span className="a">{off ? (hol ? "Festivo" : past ? "—" : "Sin clases") : x.free === 0 ? "Lleno" : `${x.free} libres`}</span>}
      {!off && <span className="bar"><i style={{ width: `${x.total ? (x.free / x.total) * 100 : 0}%` }} /></span>}</button>); };
  return (
    <div>
      <div className="dx-cal-head">
        <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
          <button className="dx-icon-btn" aria-label="Anterior" onClick={() => step(-1)} disabled={view === "semana" ? addDays(anchor, 6) < today : monthOf <= today.slice(0, 7)}>‹</button>
          <b style={{ minWidth: "9.5rem", textAlign: "center", textTransform: "capitalize" }} aria-live="polite">{view === "semana" ? `${fm(anchor, { day: "numeric", month: "short" })} – ${fm(addDays(anchor, 6), { day: "numeric", month: "short" })}` : fm(monthOf + "-01", { month: "long", year: "numeric" })}</b>
          <button className="dx-icon-btn" aria-label="Siguiente" onClick={() => step(1)}>›</button></div>
        <div className="dx-seg" role="group" aria-label="Vista"><button aria-pressed={view === "semana"} onClick={() => setView("semana")}>Semana</button><button aria-pressed={view === "mes"} onClick={() => setView("mes")}>Mes</button></div>
      </div>
      {view === "semana" ? <div className="dx-week" onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); }}>{days.map((d) => <Day key={d} d={d} />)}</div>
        : <><div className="dx-month" style={{ marginBottom: ".3rem" }}>{["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <div key={i} className="dx-dow">{x}</div>)}</div><div className="dx-month">{days.map((d) => <Day key={d} d={d} mini />)}</div></>}
      {view === "semana" && <p className="dx-muted" style={{ fontSize: ".72rem", marginTop: ".6rem" }}>Desliza para cambiar de semana · la barra indica la disponibilidad real del día.</p>}
      <div className="dx-label">Horarios {value ? `· ${fm(value, { weekday: "long", day: "numeric", month: "long" })}` : ""} <span style={{ textTransform: "none", letterSpacing: 0 }}>· hora de Tepic ({tz.split("/")[1]})</span></div>
      <div ref={listRef} key={value}>
        {!value ? <p className="dx-muted">Elige un día para ver los horarios.</p> : grid.length === 0 ? <p className="dx-muted">Ese día no hay clases.</p> : grid.every((g) => !g.available) ? <p className="dx-muted">No quedan horarios ese día. Prueba otra fecha.</p> : null}
        <div className="dx-slots" role="group" aria-label="Horarios">{grid.map((g, i) => <TimeSlot key={g.start} i={i} time={fmtT(g.start, tz)} available={g.available} selected={slot === g.start} onClick={() => onSlot(g.start)} />)}</div>
      </div>
    </div>
  );
}

export function BookingStepper({ step, labels }: { step: number; labels: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; const bars = el.querySelectorAll<HTMLElement>(".dx-track i"); const { gsap } = motion(); bars.forEach((b, i) => { const to = step > i + 1 ? 1 : 0; reduced() ? gsap.set(b, { scaleX: to }) : gsap.to(b, { scaleX: to, duration: 0.7, ease: "power3.inOut" }); }); }, [step]);
  return (<div ref={ref} className="dx-steps" role="list" aria-label="Progreso de la reservación">{labels.map((l, i) => (<div key={l} style={{ display: "contents" }}>
    <div role="listitem" aria-current={step === i + 1 ? "step" : undefined} className={`dx-step ${step > i + 1 ? "done" : ""} ${step === i + 1 ? "cur" : ""}`}><b>{step > i + 1 ? "✓" : i + 1}</b><span>{l}</span></div>{i < labels.length - 1 && <div className="dx-track"><i /></div>}</div>))}</div>);
}

export interface Draft { service: Service; transmission: Transmission | "cualquiera"; instructor?: string; point?: string; slot?: string; tz: string }
export function BookingSummary({ d, depositC, compact }: { d: Draft; depositC: number; compact?: boolean }) {
  const rows: [string, string][] = [["Curso", d.service.name.replace(" (demo)", "")], ["Modalidad", "Clase práctica en vehículo"], ["Transmisión", d.transmission === "cualquiera" ? "Sin preferencia" : d.transmission === "automatico" ? "Automático" : "Estándar"], ["Fecha y hora", d.slot ? fmtDT(d.slot, d.tz) : "—"], ["Duración", `${d.service.durationMin} min`], ...(d.point ? [["Punto de encuentro", d.point] as [string, string]] : [])];
  return (<div className={compact ? "" : "dx-glass dx-summary"}>{!compact && <div className="dx-kicker">Tu reservación</div>}<dl style={{ margin: compact ? 0 : ".6rem 0 0" }}>{rows.map(([a, b]) => <div className="dx-row" key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    <div style={{ marginTop: ".6rem", padding: "1rem", borderRadius: 18, background: "linear-gradient(135deg,rgba(86,142,249,.22),rgba(67,92,123,.25))" }}><div className="dx-muted" style={{ fontSize: ".72rem", letterSpacing: ".14em", textTransform: "uppercase" }}>Anticipo hoy</div><div className="dx-price" key={depositC}>{mxn(depositC)}</div><div className="dx-muted" style={{ fontSize: ".78rem" }}>Total del curso {mxn(d.service.price)}</div></div></div>);
}

export function BookingConfirmation({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current; if (!el || reduced()) return; const { gsap } = motion(); const cols = ["#568EF9", "#F6F8FC", "#A9B6C7", "#34D399", "#9ec0ff"];
    const ctx = gsap.context(() => { gsap.fromTo(".dx-ok-ring", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(2)" }); gsap.fromTo(".dx-ok-path", { strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: 0.7, delay: 0.25, ease: "power2.out" });
      gsap.fromTo(".dx-ok-in > *", { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.09, delay: 0.35, duration: 0.7, ease: "power3.out" });
      el.querySelectorAll<HTMLElement>(".dx-confetti").forEach((c, i) => { c.style.left = `${(i * 37) % 100}%`; c.style.background = cols[i % 5]; gsap.fromTo(c, { y: -10, opacity: 1, rotate: 0 }, { y: 380, rotate: 540 + i * 10, opacity: 0, duration: 2.2 + (i % 5) * 0.15, delay: (i % 8) * 0.07, ease: "power1.in" }); }); }, el);
    return () => ctx.revert(); }, []);
  return (<div ref={ref} className="dx-glass dx-panel" style={{ position: "relative", overflow: "hidden", textAlign: "center" }} aria-live="polite">
    {Array.from({ length: 30 }, (_, i) => <i key={i} className="dx-confetti" aria-hidden />)}
    <svg className="dx-ok-ring" width="92" height="92" viewBox="0 0 52 52" aria-hidden style={{ margin: "0 auto" }}><circle cx="26" cy="26" r="24" fill="rgba(52,211,153,.12)" stroke="#34D399" strokeWidth="2" /><path className="dx-ok-path" strokeDasharray="60" d="M14 27l9 9 16-18" fill="none" stroke="#34D399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <div className="dx-ok-in" style={{ display: "grid", gap: "1rem", justifyItems: "center", marginTop: "1rem" }}><h2 className="dx-display dx-h2">{title}</h2>{children}<div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap", justifyContent: "center" }}>{actions}</div></div></div>);
}
