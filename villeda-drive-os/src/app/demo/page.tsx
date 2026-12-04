"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Card, Demo } from "@/components/ui";
import { useDemo, type Role } from "@/lib/store";
import { tenant } from "@/lib/tenant";

const profiles: [Role, string, string, string][] = [
  ["propietario", "Propietario", "/app", "Dashboard, finanzas, agenda, flotilla, CRM."], ["recepcion", "Recepción", "/app/caja", "Caja, cobros, alumnos y agenda."],
  ["instructor", "Instructor", "/instructor", "Su agenda, sin finanzas ni expedientes ajenos."], ["alumno", "Alumno", "/alumno", "Su curso, pagos y reservaciones."],
];
const tour = [
  ["1. Reserva nocturna", "Entra a Reservar, elige curso y horario y paga el anticipo (simulado) como si fueran las 11:45 pm.", "/reservar"],
  ["2. Aparece en la agenda", "La clase aparece sola en el portal del instructor y en el calendario maestro.", "/instructor"],
  ["3. Se refleja en finanzas", "El anticipo es pasivo; el ingreso se reconoce al completar la clase.", "/app/finanzas"],
  ["4. Falla vehicular", "En Flotilla reporta una falla crítica: el vehículo se bloquea y se sugieren reasignaciones.", "/app/flotilla"],
  ["5. Corte de caja", "Cierra el corte y revisa diferencias de efectivo.", "/app/caja"],
];
function Inner() {
  const { dispatch } = useDemo(); const r = useRouter(); const q = useSearchParams(); 
  useEffect(() => { const g = q.get("go"); if (g === "instructor") { dispatch({ t: "role", role: "instructor" }); r.replace("/instructor"); } }, [q, dispatch, r]);
  if (!tenant.demo) return <Card>Entorno de demostración deshabilitado.</Card>;
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <div><Demo>Entorno de demostración</Demo><h1 className="mt-3 text-4xl font-semibold tracking-tight">VILLEDA Drive OS</h1>
        <p className="mut mt-2 max-w-xl">Datos ficticios. Pagos, mensajes y métricas son simulados; ninguna integración externa está conectada. Este selector de perfiles no existe en producción.</p></div>
      <div className="grid gap-3 md:grid-cols-2">{profiles.map(([role, n, href, d]) => (
        <button key={role} className="glass lift p-5 text-left" onClick={() => { dispatch({ t: "role", role }); r.push(href); }}><b>{n}</b><div className="mut mt-1 text-sm">{d}</div></button>))}</div>
      <Card><div className="font-semibold">Recorrido comercial guiado</div><ol className="mt-3 space-y-3 text-sm">{tour.map(([t, d, h]) => <li key={t}><b>{t}</b> — <span className="mut">{d}</span> <Link className="text-[var(--acc)]" href={h}>Abrir →</Link></li>)}</ol>
        <button className="btn mt-4" onClick={() => dispatch({ t: "reset" })}>Reiniciar datos demo</button></Card>
      <Card><div className="font-semibold">Ahorro operativo (ilustrativo)</div><p className="mut mt-1 text-sm">Si recepción dedica 2 h/día a agendar, cobrar y confirmar por mensaje, y esto se automatiza, se liberan ≈ 40 h/mes. Estimación genérica: se cuantifica con la operación real del cliente.</p></Card>
    </div>
  );
}
export default function Page() { return <Suspense><Inner /></Suspense>; }
