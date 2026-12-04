"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { answer } from "@/lib/assistant";
import { useDemo } from "@/lib/store";

const sug = ["¿Cuánto vendimos hoy?", "¿Qué alumnos tienen pagos pendientes?", "¿Cuántas clases tenemos mañana?", "¿Cuánto hemos gastado en gasolina?", "¿Cuál es nuestro margen por curso?", "¿Qué instructor tiene mayor ocupación?", "¿Qué vehículo genera mayor gasto?"];
export default function Asistente() {
  const { ledger, world, students, role } = useDemo(); const [q, setQ] = useState(""); const [log, setLog] = useState<[string, string][]>([]);
  const ask = (t: string) => { if (t.trim()) { setLog([[t, answer(t, role === "propietario" ? "propietario" : role, { ledger, world, students })], ...log]); setQ(""); } };
  return (<div className="space-y-4"><Card><b>Asistente ejecutivo</b> <Demo /><p className="mut mt-1 text-xs">Responde solo con datos del sistema y según tu perfil ({role}). No es un modelo de lenguaje: no inventa. El asistente conversacional con IA requiere clave de API (pendiente).</p>
    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}><input className="inp" aria-label="Pregunta" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pregunta…" /><button className="btn btn-p">Preguntar</button></form>
    <div className="mt-3 flex flex-wrap gap-2">{sug.map((s) => <button key={s} className="btn !py-1 text-xs" onClick={() => ask(s)}>{s}</button>)}</div></Card>
    {log.map(([a, b], i) => <Card key={i}><div className="text-sm font-semibold">{a}</div><pre className="mut mt-1 whitespace-pre-wrap text-sm font-sans">{b}</pre></Card>)}</div>);
}
