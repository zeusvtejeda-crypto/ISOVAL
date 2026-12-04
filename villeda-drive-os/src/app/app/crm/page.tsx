"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { prospects, stages } from "@/lib/demo";
import { mxn } from "@/lib/money";

export default function CRM() {
  const [list, setList] = useState(prospects);
  const move = (id: string, d: 1 | -1) => setList((l) => l.map((p) => { if (p.id !== id) return p; const i = Math.max(0, Math.min(stages.length - 1, stages.indexOf(p.stage) + d)); return { ...p, stage: stages[i] }; }));
  const pipeline = list.filter((p) => !["Cliente perdido", "Curso finalizado"].includes(p.stage)).reduce((a, p) => a + (p.budget * p.prob) / 100, 0);
  return (
    <div className="space-y-4">
      <Card><b>Pipeline comercial</b> <Demo /> <span className="mut ml-2 text-sm">Valor ponderado: {mxn(Math.round(pipeline))}</span></Card>
      <div className="flex gap-3 overflow-x-auto pb-3">{stages.map((s) => (
        <section key={s} className="glass w-60 shrink-0 p-3" aria-label={s}><h2 className="mb-2 text-xs font-semibold uppercase mut">{s} · {list.filter((p) => p.stage === s).length}</h2>
          <div className="space-y-2">{list.filter((p) => p.stage === s).map((p) => (
            <article key={p.id} className="lift rounded-xl border p-3 text-sm" style={{ borderColor: "var(--line)" }}><b>{p.name}</b><div className="mut text-xs">{p.channel} · {p.interest}</div>
              <div className="mt-1 text-xs">{mxn(p.budget)} · {p.prob}% · Seguimiento: {p.next}</div>
              <div className="mt-2 flex gap-1"><button className="btn !px-2 !py-0.5 text-xs" aria-label="Etapa anterior" onClick={() => move(p.id, -1)}>←</button><button className="btn !px-2 !py-0.5 text-xs" aria-label="Siguiente etapa" onClick={() => move(p.id, 1)}>→</button></div></article>))}</div></section>))}</div>
    </div>
  );
}
