"use client";
import { useState } from "react";
import { Card, Demo, Progress } from "@/components/ui";
import { COMPETENCIES, pending, progress, reinforcement, type Scores } from "@/lib/evaluations";

export default function Evaluar() {
  const [s, setS] = useState<Scores>({}); const [saved, setSaved] = useState(false);
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card><div className="flex items-center justify-between"><b>Evaluación de conducción</b><Demo /></div>
        <p className="mut mt-1 text-xs">Captura con el vehículo detenido. Escala 0 (no evaluado) a 4 (dominado). La evaluación definitiva es del instructor autorizado.</p>
        <div className="mt-3 flex items-center gap-3"><Progress v={progress(s)} /><b>{progress(s)}%</b></div></Card>
      <Card>{COMPETENCIES.map((c) => (<div key={c} className="flex items-center justify-between gap-2 border-b py-2 text-sm" style={{ borderColor: "var(--line)" }}>
        <label htmlFor={c}>{c}</label><select id={c} className="inp !w-20 !py-1" value={s[c] ?? 0} onChange={(e) => { setSaved(false); setS({ ...s, [c]: Number(e.target.value) as 0 }); }}>{[0, 1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></div>))}</Card>
      <Card><div className="text-sm"><b>Refuerzo sugerido:</b> {reinforcement(s).join(", ") || "—"}</div><div className="mut mt-1 text-sm">Pendientes: {pending(s).length}</div>
        <button className="btn btn-p mt-3" onClick={() => setSaved(true)}>Guardar evaluación (demo)</button>{saved && <p className="mut mt-2 text-xs">Guardado solo en esta sesión demo; en producción se persiste con historial.</p>}</Card>
    </div>
  );
}
