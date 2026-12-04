"use client";
import { Card, Demo, Kpi } from "@/components/ui";
import { CHART } from "@/lib/ledger";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";

export default function Finanzas() {
  const { ledger } = useDemo();
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Kpi label="Ingreso reconocido" value={mxn(ledger.balance("4100"))} /><Kpi label="Anticipos (pasivo)" value={mxn(ledger.balance("2100"))} /><Kpi label="Utilidad gerencial" value={mxn(ledger.profit())} accent /><Kpi label="Libro cuadrado" value={ledger.trialBalanceOk() ? "Sí ✓" : "NO ✗"} /></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><div className="mb-2 font-semibold">Balanza de comprobación <Demo /></div><table className="t"><tbody>{CHART.map((a) => <tr key={a.code}><td>{a.code}</td><td>{a.name}</td><td className="text-right">{mxn(ledger.balance(a.code))}</td></tr>)}</tbody></table>
          <p className="mut mt-2 text-xs">Partida doble en centavos enteros. Los movimientos no se borran: se contra-asientan. Vista gerencial para revisión de un contador; no sustituye obligaciones fiscales.</p></Card>
        <Card><div className="mb-2 font-semibold">Pólizas recientes</div><ul className="space-y-2 text-sm">{[...ledger.entries].reverse().slice(0, 10).map((e) => <li key={e.id} className="flex justify-between"><span>{e.id} · {e.memo}</span><span className="mut">{mxn(e.lines.reduce((a, l) => a + l.debit, 0))}</span></li>)}</ul></Card>
      </div></div>
  );
}
