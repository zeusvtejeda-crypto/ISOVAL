"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn, toCents } from "@/lib/money";

export default function Caja() {
  const { ledger, payments } = useDemo();
  const [fondo] = useState(toCents(1000)); const [contado, setContado] = useState(""); const [cerrado, setCerrado] = useState(false);
  const esperado = fondo + ledger.balance("1100");
  const diff = contado === "" ? null : toCents(Number(contado)) - esperado;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><div className="mb-2 font-semibold">Corte de caja <Demo /></div>
        <p className="text-sm">Fondo inicial: {mxn(fondo)}</p><p className="text-sm">Efectivo esperado: <b>{mxn(esperado)}</b></p>
        <label htmlFor="c" className="mt-3 block text-sm">Efectivo contado</label><input id="c" className="inp mt-1" inputMode="decimal" value={contado} disabled={cerrado} onChange={(e) => setContado(e.target.value)} />
        {diff !== null && Number.isFinite(diff) && <p className={`mt-2 text-sm ${diff === 0 ? "text-green-400" : "text-amber-400"}`}>Diferencia: {mxn(diff)}</p>}
        <button className="btn btn-p mt-3" disabled={cerrado || diff === null} onClick={() => setCerrado(true)}>{cerrado ? "Corte cerrado (requiere autorización para reabrir)" : "Cerrar corte"}</button></Card>
      <Card><div className="mb-2 font-semibold">Cobros de esta sesión <Demo>simulados</Demo></div>
        {payments.length ? <ul className="space-y-1 text-sm">{payments.map((p) => <li key={p.id}>{p.id} · {mxn(p.amount)} · {p.method}</li>)}</ul> : <p className="mut text-sm">Reserva en /reservar para ver el cobro aquí.</p>}
        <p className="mut mt-3 text-xs">Recibos internos ≠ comprobantes fiscales (CFDI vía PAC, Fase 3).</p></Card></div>
  );
}
