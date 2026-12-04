"use client";
import { Card, Demo } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";
export default function Cursos() {
  const { world } = useDemo();
  return (<Card><div className="mb-2 font-semibold">Catálogo y margen <Demo>costos demostrativos</Demo></div>
    <table className="t"><thead><tr><th>Servicio</th><th>Precio</th><th>Costo operativo</th><th>Margen</th></tr></thead><tbody>{world.services.map((s) => <tr key={s.id}><td>{s.name}</td><td>{mxn(s.price)}</td><td>{mxn(s.unitCost)}</td><td>{Math.round(((s.price - s.unitCost) / s.price) * 100)}%</td></tr>)}</tbody></table></Card>);
}
