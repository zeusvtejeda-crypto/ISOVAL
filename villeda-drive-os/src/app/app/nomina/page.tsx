"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { prepayroll, type Scheme } from "@/lib/payroll";
import { mxn, toCents } from "@/lib/money";

const rows: { n: string; s: Scheme; hours: number; classes: number }[] = [
  { n: "Instructor Demo A", s: { kind: "mixto", base: toCents(4000), perClass: toCents(60), bps: 500 }, hours: 90, classes: 80 },
  { n: "Instructora Demo B", s: { kind: "clase", rate: toCents(120) }, hours: 70, classes: 65 }, { n: "Instructor Demo C", s: { kind: "hora", rate: toCents(95) }, hours: 85, classes: 70 },
];
export default function Nomina() {
  const [sales, setSales] = useState(30000);
  return (<Card><b>Prenómina</b> <Demo /><p className="mut text-xs">Cálculo gerencial para revisión contable. No sustituye la nómina fiscal/laboral.</p>
    <label className="mt-2 block text-sm" htmlFor="v">Ventas atribuidas por instructor (MXN, demo)</label><input id="v" className="inp mt-1 !w-40" inputMode="numeric" value={sales} onChange={(e) => setSales(Number(e.target.value.replace(/\D/g, "")) || 0)} />
    <table className="t mt-3"><thead><tr><th>Instructor</th><th>Esquema</th><th>Horas</th><th>Clases</th><th>Prenómina</th></tr></thead><tbody>{rows.map((r) => <tr key={r.n}><td>{r.n}</td><td>{r.s.kind}</td><td>{r.hours}</td><td>{r.classes}</td><td><b>{mxn(prepayroll(r.s, { hours: r.hours, classes: r.classes, sales: toCents(sales) }))}</b></td></tr>)}</tbody></table></Card>);
}
