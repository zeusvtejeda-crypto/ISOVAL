"use client";
import { Card, Demo, Kpi } from "@/components/ui";
import { aging, bucket } from "@/lib/collections";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";

export default function Cobranza() {
  const { students, world } = useDemo(); const today = world.now.slice(0, 10);
  const debts = students.filter((s) => s.price > s.paid).map((s, i) => ({ studentId: s.id, name: s.name, amount: s.price - s.paid, due: new Date(Date.parse(today) - (i * 20 - 10) * 86400000).toISOString().slice(0, 10) }));
  const a = aging(debts, today);
  return (<div className="space-y-4"><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{(Object.keys(a) as (keyof typeof a)[]).map((k) => <Kpi key={k} label={k.replace("_", " ")} value={mxn(a[k])} />)}</div>
    <Card><b>Cartera</b> <Demo>vencimientos ficticios</Demo><table className="t mt-2"><thead><tr><th>Alumno</th><th>Saldo</th><th>Vence</th><th>Estado</th></tr></thead><tbody>{debts.map((d) => <tr key={d.studentId}><td>{d.name}</td><td>{mxn(d.amount)}</td><td>{d.due}</td><td>{bucket(d.due, today)}</td></tr>)}</tbody></table></Card></div>);
}
