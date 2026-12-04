"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { BANK, grade } from "@/lib/quiz";

export default function Aula() {
  const [a, setA] = useState<Record<string, number>>({}); const [r, setR] = useState<ReturnType<typeof grade> | null>(null);
  return (<div className="mx-auto max-w-xl space-y-4"><Card><b>Aula virtual · práctica</b> <Demo>banco genérico</Demo><p className="mut mt-1 text-xs">Examen de práctica interno. No es autorización oficial ni sustituye evaluaciones de la autoridad de tránsito. Contenido por validar con el reglamento vigente.</p></Card>
    {BANK.map((q) => <Card key={q.id}><div className="text-sm font-semibold">{q.text}</div>{q.options.map((o, i) => <label key={o} className="mt-1 flex items-center gap-2 text-sm"><input type="radio" name={q.id} checked={a[q.id] === i} onChange={() => { setR(null); setA({ ...a, [q.id]: i }); }} />{o}</label>)}</Card>)}
    <button className="btn btn-p" onClick={() => setR(grade(a))}>Calificar</button>
    {r && <Card><b>{r.correct}/{r.total} · {r.pct}%</b>{r.weak.length > 0 && <p className="mut mt-1 text-sm">Repasar: {r.weak.join(", ")}</p>}</Card>}</div>);
}
