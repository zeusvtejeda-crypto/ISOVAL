"use client";
import { useState } from "react";
import { Card, fmtT } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { toLocal } from "@/lib/time";

const color: Record<string, string> = { pendiente: "#f59e0b", confirmada: "#2f6bff", completada: "#22c55e", cancelada: "#ef4444", no_asistio: "#a855f7" };

export default function Agenda() {
  const { world, students, dispatch } = useDemo();
  const [by, setBy] = useState<"instructor" | "vehiculo">("instructor");
  const days = Array.from({ length: 7 }, (_, i) => toLocal(new Date(Date.parse(world.now) + i * 86400000), world.branch.timezone).date);
  const rows = by === "instructor" ? world.instructors.map((i) => ({ id: i.id, n: i.name })) : world.vehicles.map((v) => ({ id: v.id, n: v.label }));
  return (
    <div className="space-y-4">
      <Card><div className="flex flex-wrap items-center gap-2"><b>Calendario maestro</b>
        <button className={`btn ${by === "instructor" ? "btn-p" : ""}`} onClick={() => setBy("instructor")}>Por instructor</button>
        <button className={`btn ${by === "vehiculo" ? "btn-p" : ""}`} onClick={() => setBy("vehiculo")}>Por vehículo</button>
        <span className="mut ml-auto text-xs">Zona horaria: {world.branch.timezone}</span></div>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">{Object.entries(color).map(([k, c]) => <span key={k} className="chip" style={{ borderColor: c, color: c }}>{k}</span>)}</div></Card>
      <div className="overflow-x-auto"><div className="grid min-w-[900px] gap-3" style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}>
        {days.map((d) => (
          <Card key={d} className="!p-3"><div className="text-xs font-semibold">{new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"))}</div>
            {world.branch.holidays.includes(d) && <div className="chip mt-1">Festivo</div>}
            <div className="mt-2 space-y-1.5">{world.bookings.filter((b) => toLocal(b.start, world.branch.timezone).date === d).sort((a, b) => a.start.localeCompare(b.start)).map((b) => {
              const owner = rows.find((r) => r.id === (by === "instructor" ? b.instructorId : b.vehicleId));
              return (<div key={b.id} className="rounded-lg p-2 text-[11px] leading-tight" style={{ background: color[b.status] + "26", borderLeft: `3px solid ${color[b.status]}` }}>
                <b>{fmtT(b.start, world.branch.timezone)}</b> · {owner?.n}<div className="mut">{students.find((s) => s.id === b.studentId)?.name ?? b.studentId.replace("web_", "")}</div>
                {(b.status === "confirmada") && <div className="mt-1 flex gap-1"><button className="btn !px-2 !py-0.5 text-[10px]" onClick={() => dispatch({ t: "complete", id: b.id })}>Completar</button><button className="btn !px-2 !py-0.5 text-[10px]" onClick={() => dispatch({ t: "cancel", id: b.id })}>Cancelar</button></div>}</div>);
            })}</div></Card>))}
      </div></div>
    </div>
  );
}
