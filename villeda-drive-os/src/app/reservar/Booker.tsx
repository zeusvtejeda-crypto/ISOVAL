"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Demo, fmtDT, fmtT } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";
import { reasonText, type CommitResult } from "@/lib/booking";
import { toLocal } from "@/lib/time";
import type { Booking } from "@/lib/types";

const COLORS = ["#2f6bff", "#7c5cff", "#22d3ee", "#f472b6", "#f59e0b"];
const ICON: Record<string, string> = { principiante: "🚗", intermedio: "🛣️", avanzado: "⚙️", especial: "💙" };
const STEPS = ["Curso", "Horario", "Tus datos", "Pago"];

export function Booker() {
  const { world, slots, depositFor, book } = useDemo();
  const q = useSearchParams();
  const [sid, setSid] = useState(q.get("s") ?? "s2");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", ok: false });
  const [method, setMethod] = useState("tarjeta");
  const [res, setRes] = useState<CommitResult | null>(null);
  const [step, setStep] = useState(1);
  const svc = world.services.find((s) => s.id === sid)!;
  const tz = world.branch.timezone;
  const days = useMemo(() => Array.from({ length: 12 }, (_, i) => toLocal(new Date(Date.parse(world.now) + i * 86400000), tz).date), [world.now, tz]);
  const counts = useMemo(() => Object.fromEntries(days.map((d) => [d, slots(sid, d).length])), [days, slots, sid]);
  const free = date ? slots(sid, date) : [];
  const dep = depositFor(sid);
  const valid = form.name.trim().length > 2 && /\S+@\S+\.\S+/.test(form.email) && form.ok;
  const pay = () => { setRes(book({ studentId: `web_${form.name.trim().toLowerCase().replace(/\W+/g, "_")}`, serviceId: sid, start: slot }, method)); setStep(5); };

  if (step === 5 && res) {
    return res.ok ? <Success b={res.booking} dep={dep} /> : (
      <div className="gborder step-in mt-8 p-6"><h2 className="text-2xl font-semibold">Ese horario se acaba de ocupar 😮</h2>
        <p className="mut mt-1 text-sm">{res.reasons.map((r) => reasonText[r]).join(" ")} Otra persona lo reservó un instante antes. Te ofrecemos alternativas:</p>
        <div className="mt-4 flex flex-wrap gap-2">{res.alternatives.map((a) => <button key={a} className="slot" onClick={() => { setSlot(a); setRes(null); setStep(4); }}>{fmtDT(a, tz)}</button>)}</div>
        <button className="btn mt-5" onClick={() => { setStep(2); setRes(null); }}>Elegir otro horario</button></div>
    );
  }

  const wd = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-MX", { ...o, timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        {/* Stepper */}
        <div className="stepper mb-6" role="list" aria-label="Progreso de la reservación">
          {STEPS.map((t, i) => (
            <div key={t} className="flex flex-1 items-center gap-1 last:flex-none" role="listitem">
              <div className="flex flex-col items-center gap-1"><div className={`dot ${step >= i + 1 ? "on" : ""} ${step === i + 1 ? "cur pulse-ring" : ""}`}>{step > i + 1 ? "✓" : i + 1}</div><span className="mut hidden text-[11px] sm:block">{t}</span></div>
              {i < STEPS.length - 1 && <div className={`bar ${step > i + 1 ? "on" : ""}`}><i /></div>}
            </div>))}
        </div>

        <div key={step} className="step-in">
          {step === 1 && <div>
            <h2 className="mb-3 text-xl font-semibold">¿Qué quieres aprender?</h2>
            <div className="grid gap-3 sm:grid-cols-2">{world.services.filter((s) => s.active).map((s, i) => (
              <button key={s.id} aria-pressed={sid === s.id} className="svc" onClick={() => { setSid(s.id); setSlot(""); setDate(""); }}>
                <span className="glow" style={{ background: COLORS[i % 5] }} />
                <div className="flex items-start justify-between"><span className="text-3xl">{ICON[s.level]}</span>{sid === s.id && <span className="pop chip" style={{ background: "var(--acc)", color: "#fff", borderColor: "transparent" }}>Elegido</span>}</div>
                <div className="relative mt-2 font-semibold leading-snug">{s.name.replace(" (demo)", "")}</div>
                <div className="mut relative mt-1 text-xs">{s.description}</div>
                <div className="relative mt-3 flex items-end justify-between"><span className="text-xl font-semibold">{mxn(s.price)}</span><span className="mut text-xs">{s.classes} clase{s.classes > 1 ? "s" : ""} · {s.transmission === "ambas" ? "Auto/Std" : s.transmission}</span></div>
              </button>))}</div>
            <p className="mut mt-3 text-xs"><Demo>Precios demostrativos</Demo> configurables desde el panel.</p>
            <button className="btn btn-p mt-5" onClick={() => setStep(2)}>Continuar →</button>
          </div>}

          {step === 2 && <div>
            <h2 className="text-xl font-semibold">Elige día y hora</h2>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Fechas">{days.map((d) => (
              <button key={d} className="day" aria-pressed={date === d} disabled={counts[d] === 0} onClick={() => { setDate(d); setSlot(""); }}>
                <span className="text-[11px] uppercase opacity-70">{wd(d, { weekday: "short" })}</span><span className="text-xl font-semibold">{wd(d, { day: "numeric" })}</span>
                <span className="text-[10px] opacity-70">{counts[d] ? `${counts[d]} libres` : "—"}</span></button>))}</div>
            {date && <div className="mt-4"><div className="text-sm font-medium">Horarios disponibles <span className="mut font-normal">· hora de Tepic</span></div>
              <div className="mt-2 flex flex-wrap gap-2">{free.map((s, i) => <button key={s} aria-pressed={slot === s} className="slot" style={{ animationDelay: `${i * 40}ms` }} onClick={() => setSlot(s)}>{fmtT(s, tz)}</button>)}</div></div>}
            <div className="mt-6 flex gap-2"><button className="btn" onClick={() => setStep(1)}>← Atrás</button><button className="btn btn-p" disabled={!slot} onClick={() => setStep(3)}>Continuar →</button></div>
          </div>}

          {step === 3 && <div className="gborder p-5">
            <h2 className="text-xl font-semibold">Tus datos</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div><label htmlFor="n" className="text-sm">Nombre completo</label><input id="n" className="inp mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></div>
              <div><label htmlFor="p" className="text-sm">Teléfono</label><input id="p" className="inp mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" inputMode="tel" /></div>
              <div className="md:col-span-2"><label htmlFor="e" className="text-sm">Correo</label><input id="e" type="email" className="inp mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></div></div>
            <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={form.ok} onChange={(e) => setForm({ ...form, ok: e.target.checked })} className="mt-1" />Acepto el aviso de privacidad y términos (<i>borradores pendientes de revisión profesional</i>).</label>
            <p className="mut mt-2 text-xs">🔒 Solo pedimos lo necesario para tu reservación.</p>
            <div className="mt-5 flex gap-2"><button className="btn" onClick={() => setStep(2)}>← Atrás</button><button className="btn btn-p" disabled={!valid} onClick={() => setStep(4)}>Continuar →</button></div>
          </div>}

          {step === 4 && <div className="gborder p-5">
            <h2 className="text-xl font-semibold">Paga tu anticipo</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">{[["tarjeta", "💳", "Tarjeta"], ["spei", "🏦", "SPEI"], ["efectivo", "💵", "Efectivo"]].map(([v, ic, l]) => (
              <button key={v} aria-pressed={method === v} className="day !min-w-0 !py-3" onClick={() => setMethod(v)}><span className="text-2xl">{ic}</span><span className="text-sm font-semibold">{l}</span></button>))}</div>
            <div className="mt-4 rounded-2xl p-4 text-sm" style={{ background: "rgba(245,158,11,.12)", border: "1px solid rgba(245,158,11,.4)", color: "#f59e0b" }}>⚠ PAGO DE PRUEBA SIMULADO. En producción el pago se confirma solo por webhook autenticado del proveedor, nunca por la pantalla del navegador.</div>
            <div className="mt-5 flex gap-2"><button className="btn" onClick={() => setStep(3)}>← Atrás</button><button className="btn btn-p pulse-ring" onClick={pay}>Pagar {mxn(dep)} (simulado)</button></div>
          </div>}
        </div>
      </div>

      {/* Resumen */}
      <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Resumen de tu reservación">
        <div className="gborder float p-5">
          <div className="mut text-xs uppercase tracking-wide">Tu reservación</div>
          <div className="mt-2 font-semibold">{svc.name.replace(" (demo)", "")}</div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="mut">Fecha y hora</dt><dd className="text-right font-medium">{slot ? fmtDT(slot, tz) : "—"}</dd></div>
            <div className="flex justify-between"><dt className="mut">Sucursal</dt><dd className="text-right">{world.branch.name.replace(" (demo)", "")}</dd></div>
            <div className="flex justify-between"><dt className="mut">Precio total</dt><dd>{mxn(svc.price)}</dd></div>
          </dl>
          <div className="mt-4 rounded-xl p-3" style={{ background: "linear-gradient(135deg,rgba(47,107,255,.18),rgba(124,92,255,.18))" }}>
            <div className="mut text-xs">Anticipo hoy</div><div className="grad-t text-3xl font-semibold" key={dep}>{mxn(dep)}</div></div>
          <ul className="mut mt-4 space-y-1 text-xs"><li>✓ Confirmación automática</li><li>✓ Instructor y vehículo asignados</li><li>✓ Reprograma según políticas</li></ul>
        </div>
      </aside>
    </div>
  );
}

function Success({ b, dep }: { b: Booking; dep: number }) {
  const { world, notes } = useDemo();
  const ins = world.instructors.find((i) => i.id === b.instructorId)!, veh = world.vehicles.find((v) => v.id === b.vehicleId)!;
  const cols = ["#2f6bff", "#7c5cff", "#22d3ee", "#f472b6", "#f59e0b", "#22c55e"];
  return (
    <div className="gborder step-in relative mt-8 overflow-hidden p-8 text-center" aria-live="polite">
      {Array.from({ length: 28 }, (_, i) => <i key={i} className="confetti" aria-hidden style={{ left: `${(i * 37) % 100}%`, background: cols[i % 6], animationDelay: `${(i % 9) * 0.12}s` }} />)}
      <svg className="pop mx-auto" width="84" height="84" viewBox="0 0 52 52" aria-hidden><circle cx="26" cy="26" r="24" fill="none" stroke="#22c55e" strokeWidth="3" opacity=".35" /><path className="draw" d="M14 27l9 9 16-18" fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <h2 className="mt-3 text-3xl font-semibold">¡Reservación confirmada!</h2>
      <p className="mut mt-1">Folio <b className="text-[var(--fg)]">{b.id}</b> · {fmtDT(b.start)}</p>
      <div className="mx-auto mt-5 grid max-w-md gap-2 text-left text-sm sm:grid-cols-2">
        <div className="glass p-3"><div className="mut text-xs">Instructor</div><b>{ins.name}</b></div><div className="glass p-3"><div className="mut text-xs">Vehículo</div><b>{veh.label}</b></div>
        <div className="glass p-3 sm:col-span-2"><div className="mut text-xs">Anticipo registrado <Demo>simulado</Demo></div><b>{mxn(dep)}</b></div></div>
      <div className="mx-auto mt-6 max-w-md text-left"><div className="mb-2 text-sm font-semibold">Lo que acaba de pasar automáticamente</div>
        <ul className="tl space-y-3 text-sm">{["Validamos instructor, vehículo y horario", "Registramos tu pago como anticipo (pasivo, aún no ingreso)", ...notes.slice(0, 2).map((n) => n.text)].map((t, i) => <li key={t} className="mut" style={{ animationDelay: `${0.2 + i * 0.25}s` }}>{t}</li>)}</ul></div>
      <div className="mt-7 flex flex-wrap justify-center gap-2"><Link href="/demo?go=instructor" className="btn btn-p pulse-ring">Ver cómo aparece en la agenda del instructor →</Link><Link href="/" className="btn">Inicio</Link></div>
    </div>
  );
}
