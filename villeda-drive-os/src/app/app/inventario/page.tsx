"use client";
import { useMemo, useState } from "react";
import { Card, Demo } from "@/components/ui";
import { Inventory } from "@/lib/inventory";
import { useDemo } from "@/lib/store";
import { toCents } from "@/lib/money";

export default function Inv() {
  const { ledger } = useDemo(); const [, tick] = useState(0);
  const inv = useMemo(() => { const i = new Inventory(); [["UNI-01", "Uniformes", 3], ["LIM-01", "Limpieza", 5], ["SEG-01", "Kit de seguridad", 2]].forEach(([s, n, m]) => i.add({ sku: s as string, name: n as string, min: m as number, branch: "b1" })); i.receive("UNI-01", 6, toCents(1800), "OC-DEMO-1", ledger, new Date().toISOString().slice(0, 10)); i.receive("LIM-01", 4, toCents(600), "OC-DEMO-2", ledger, new Date().toISOString().slice(0, 10)); i.receive("SEG-01", 5, toCents(2500), "OC-DEMO-3", ledger, new Date().toISOString().slice(0, 10)); return i; }, [ledger]);
  return (<Card><b>Inventario</b> <Demo /><table className="t mt-2"><thead><tr><th>SKU</th><th>Artículo</th><th>Existencia</th><th>Mínimo</th><th /></tr></thead><tbody>{[...inv.items.values()].map((i) => { const st = inv.stock(i.sku); return <tr key={i.sku}><td>{i.sku}</td><td>{i.name}</td><td className={st <= i.min ? "text-amber-400" : ""}>{st}{st <= i.min && " ⚠ stock mínimo"}</td><td>{i.min}</td><td><button className="btn !py-1" disabled={st < 1} onClick={() => { inv.out(i.sku, 1, `uso-${Date.now()}`); tick((x) => x + 1); }}>Salida −1</button></td></tr>; })}</tbody></table>
    <p className="mut mt-2 text-xs">Las compras recibidas generan póliza (Inventario / Cuentas por pagar) y son idempotentes.</p></Card>);
}
