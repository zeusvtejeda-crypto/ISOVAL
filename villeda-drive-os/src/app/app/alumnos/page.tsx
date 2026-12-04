"use client";
import { useState } from "react";
import { Card, Demo, Progress } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";

export default function Alumnos() {
  const { students, world } = useDemo();
  const [q, setQ] = useState(""); const [sel, setSel] = useState<string | null>(null);
  const list = students.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
  const s = students.find((x) => x.id === sel);
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-3"><div className="mb-3 flex items-center gap-2"><input className="inp" placeholder="Buscar alumno…" aria-label="Buscar alumno" value={q} onChange={(e) => setQ(e.target.value)} /><Demo /></div>
        <table className="t"><thead><tr><th>Alumno</th><th>Clases</th><th>Saldo</th><th>Avance</th></tr></thead><tbody>{list.map((a) => (
          <tr key={a.id} className="cursor-pointer" tabIndex={0} onClick={() => setSel(a.id)} onKeyDown={(e) => e.key === "Enter" && setSel(a.id)}><td>{a.name}</td><td>{a.creditsTotal - a.creditsUsed}/{a.creditsTotal}</td><td>{mxn(a.price - a.paid)}</td><td className="w-32"><Progress v={a.progress} /></td></tr>))}</tbody></table></Card>
      <Card className="lg:col-span-2">{s ? <div className="space-y-2 text-sm"><h2 className="text-lg font-semibold">Expediente · {s.name}</h2>
        <p className="mut">Paquete: {world.services.find((x) => x.id === s.serviceId)?.name}</p><p>Instructor: {world.instructors.find((i) => i.id === s.instructorId)?.name}</p>
        <p>Pagado {mxn(s.paid)} de {mxn(s.price)}</p><p>Transmisión: {s.transmission}</p>
        <p className="mut text-xs">Expediente real (Fase 2): documentos en almacenamiento privado con URL firmadas, consentimientos, tutor para menores y solo datos estrictamente necesarios.</p></div> : <p className="mut text-sm">Selecciona un alumno para ver su expediente.</p>}</Card>
    </div>
  );
}
