"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Card, Demo, fmtDT, fmtT } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";
import { reasonText, type CommitResult } from "@/lib/booking";
import { toLocal } from "@/lib/time";
import type { Booking } from "@/lib/types";

export function Booker() {
  const { world, slots, depositFor, book } = useDemo();
  const q = useSearchParams();
  const [sid, setSid] = useState(q.get("s") ?? "s2");
  const [date, setDate] = useState<string>("");
  const [slot, setSlot] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", ok: false });
  const [method, setMethod] = useState("tarjeta");
  const [res, setRes] = useState<CommitResult | null>(null);
  const [step, setStep] = useState(1);
  const svc = world.services.find((s) => s.id === sid)!;
  const tz = world.branch.timezone;

  const days = useMemo(() => Array.from({ length: 10 }, (_, i) => toLocal(new Date(Date.parse(world.now) + (i + 0) * 86400000), tz).date), [world.now, tz]);
  const free = date ? slots(sid, date) : [];
  const dep = depositFor(sid);
  const valid = form.name.trim().length > 2 && /\S+@\S+\.\S+/.test(form.email) && form.ok;

  const pay = () => { setRes(book({ studentId: `web_${form.name.trim().toLowerCase().replace(/\W+/g, "_")}`, serviceId: sid, start: slot }, method)); setStep(5); };

  if (step === 5 && res) {
    return res.ok ? <Success b={res.booking} dep={dep} /> : (
      <Card className="mt-6"><h2 className="text-xl font-semibold">Ese horario se acaba de ocupar</h2>
        <p className="mut mt-1 text-sm">{res.reasons.map((r) => reasonText[r]).join(" ")}</p>
        <div className="mt-4 flex flex-wrap gap-2">{res.alternatives.map((a) => <button key={a} className="btn" onClick={() => { setSlot(a); setRes(null); setStep(4); }}>{fmtDT(a, tz)}</button>)}</div>
        <button className="btn mt-4" onClick={() => { setStep(2); setRes(null); }}>Elegir otro horario</button></Card>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <ol className="flex gap-2 text-xs mut" aria-label="Progreso">{["Curso", "Horario", "Tus datos", "Pago"].map((t, i) => <li key={t} className={`chip ${step === i + 1 ? "text-[var(--acc)]" : ""}`}>{i + 1}. {t}</li>)}</ol>
      {step === 1 && <Card>
        <label className="text-sm font-medium" htmlFor="sv">Curso</label>
        <select id="sv" className="inp mt-1" value={sid} onChange={(e) => { setSid(e.target.value); setSlot(""); }}>
          {world.services.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name} — {mxn(s.price)}</option>)}</select>
        <p className="mut mt-2 text-sm">{svc.description} Anticipo: <b>{mxn(dep)}</b>. <Demo>Precios demostrativos</Demo></p>
        <button className="btn btn-p mt-4" onClick={() => setStep(2)}>Continuar</button></Card>}
      {step === 2 && <Card>
        <div className="text-sm font-medium">Fecha</div>
        <div className="mt-2 flex flex-wrap gap-2">{days.map((d) => <button key={d} onClick={() => { setDate(d); setSlot(""); }} aria-pressed={date === d} className={`btn ${date === d ? "btn-p" : ""}`}>{new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"))}</button>)}</div>
        {date && <><div className="mt-4 text-sm font-medium">Horarios disponibles <span className="mut font-normal">(hora de Tepic)</span></div>
          <div className="mt-2 flex flex-wrap gap-2">{free.length ? free.map((s) => <button key={s} onClick={() => setSlot(s)} aria-pressed={slot === s} className={`btn ${slot === s ? "btn-p" : ""}`}>{fmtT(s, tz)}</button>) : <p className="mut text-sm">Sin horarios ese día. Prueba otra fecha.</p>}</div></>}
        <div className="mt-4 flex gap-2"><button className="btn" onClick={() => setStep(1)}>Atrás</button><button className="btn btn-p" disabled={!slot} onClick={() => setStep(3)}>Continuar</button></div></Card>}
      {step === 3 && <Card>
        <div className="grid gap-3 md:grid-cols-2">
          <div><label htmlFor="n" className="text-sm">Nombre completo</label><input id="n" className="inp mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></div>
          <div><label htmlFor="p" className="text-sm">Teléfono</label><input id="p" className="inp mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" inputMode="tel" /></div>
          <div className="md:col-span-2"><label htmlFor="e" className="text-sm">Correo</label><input id="e" type="email" className="inp mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></div></div>
        <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={form.ok} onChange={(e) => setForm({ ...form, ok: e.target.checked })} className="mt-1" />Acepto el aviso de privacidad y términos (<i>borradores pendientes de revisión profesional</i>).</label>
        <p className="mut mt-2 text-xs">Solo pedimos los datos necesarios para tu reservación.</p>
        <div className="mt-4 flex gap-2"><button className="btn" onClick={() => setStep(2)}>Atrás</button><button className="btn btn-p" disabled={!valid} onClick={() => setStep(4)}>Continuar</button></div></Card>}
      {step === 4 && <Card>
        <div className="text-sm">Resumen: <b>{svc.name}</b> · {fmtDT(slot, tz)}</div>
        <div className="mt-3 text-2xl font-semibold">Anticipo {mxn(dep)}</div>
        <label htmlFor="m" className="mt-3 block text-sm">Método</label>
        <select id="m" className="inp mt-1" value={method} onChange={(e) => setMethod(e.target.value)}><option value="tarjeta">Tarjeta</option><option value="spei">Transferencia SPEI</option><option value="efectivo">Efectivo en oficina</option></select>
        <p className="mt-3 rounded-xl p-3 text-sm demo-tag chip" style={{ display: "block" }}>⚠ PAGO DE PRUEBA SIMULADO. En producción el pago se confirma únicamente por webhook autenticado del proveedor (Mercado Pago / Stripe); nunca por la pantalla del navegador.</p>
        <div className="mt-4 flex gap-2"><button className="btn" onClick={() => setStep(3)}>Atrás</button><button className="btn btn-p" onClick={pay}>Pagar anticipo (simulado)</button></div></Card>}
    </div>
  );
}

function Success({ b, dep }: { b: Booking; dep: number }) {
  const { world, notes } = useDemo();
  const ins = world.instructors.find((i) => i.id === b.instructorId)!, veh = world.vehicles.find((v) => v.id === b.vehicleId)!;
  return (
    <Card className="rise mt-6">
      <div className="text-3xl">✅</div><h2 className="mt-2 text-2xl font-semibold">¡Reservación confirmada!</h2>
      <p className="mut mt-1 text-sm">Folio <b>{b.id}</b> · {fmtDT(b.start)} · {ins.name} · {veh.label}</p>
      <p className="mt-1 text-sm">Anticipo registrado: {mxn(dep)} <Demo>simulado</Demo></p>
      <ul className="mt-4 space-y-1 text-sm">{notes.slice(0, 2).map((n) => <li key={n.id} className="mut">• {n.text}</li>)}</ul>
      <div className="mt-5 flex flex-wrap gap-2"><Link href="/demo?go=instructor" className="btn btn-p">Ver cómo aparece en la agenda del instructor →</Link><Link href="/" className="btn">Inicio</Link></div>
    </Card>
  );
}
