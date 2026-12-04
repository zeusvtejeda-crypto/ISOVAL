"use client";
import { Card, Demo } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { availableSlots } from "@/lib/booking";
import { fmtDT } from "@/components/ui";
import { toLocal } from "@/lib/time";

export default function Flotilla() {
  const { world, dispatch } = useDemo();
  return (
    <div className="space-y-4"><Card className="text-sm">Si un vehículo tiene falla crítica o documentos vencidos, <b>el motor de reservaciones no puede asignarlo</b> hasta que un responsable lo libere. <Demo /></Card>
      <div className="grid gap-4 md:grid-cols-3">{world.vehicles.map((v) => {
        const affected = world.bookings.filter((b) => b.vehicleId === v.id && b.status === "confirmada");
        const blocked = v.criticalFault || v.status === "mantenimiento";
        return (<Card key={v.id}><div className="flex justify-between"><b>{v.label}</b><span className={`chip ${blocked ? "text-red-400" : "text-green-400"}`}>{v.criticalFault ? "bloqueado" : v.status}</span></div>
          <p className="mut mt-1 text-xs">{v.km.toLocaleString("es-MX")} km · próximo servicio {v.nextServiceKm.toLocaleString("es-MX")} km · seguro hasta {v.insuranceExpires}</p>
          <div className="mt-3 flex gap-2">{!v.criticalFault ? <button className="btn" onClick={() => dispatch({ t: "fault", vehicleId: v.id })}>Reportar falla crítica</button> : <button className="btn btn-p" onClick={() => dispatch({ t: "clearFault", vehicleId: v.id })}>Liberar (autorizado)</button>}</div>
          {v.criticalFault && affected.length > 0 && <div className="mt-3 text-xs"><b>{affected.length} clase(s) afectadas.</b> Alternativas:{affected.slice(0, 3).map((b) => { const alt = availableSlots(world, b.serviceId, toLocal(b.start, world.branch.timezone).date).slice(0, 2); return <div key={b.id} className="mut">• {fmtDT(b.start)} → {alt.length ? alt.map((a) => fmtDT(a)).join(" / ") : "sin alternativa ese día"}</div>; })}</div>}</Card>);
      })}</div></div>
  );
}
