"use client";
import { useState } from "react";
import { Card, Demo, fmtDT } from "@/components/ui";
import { useDemo } from "@/lib/store";

export default function Instructor() {
  const { world, students, dispatch } = useDemo();
  const [me, setMe] = useState("i1");
  const mine = world.bookings.filter((b) => b.instructorId === me && (b.status === "confirmada" || b.status === "completada")).sort((a, b) => a.start.localeCompare(b.start));
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card><Demo>Perfil demostrativo</Demo><label htmlFor="i" className="mt-2 block text-sm">Instructor</label>
        <select id="i" className="inp mt-1" value={me} onChange={(e) => setMe(e.target.value)}>{world.instructors.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select>
        <p className="mut mt-2 text-xs">Solo ve su agenda. Sin acceso a finanzas ni a expedientes ajenos. Registro de clase únicamente con el vehículo detenido.</p></Card>
      {mine.length === 0 && <Card className="mut text-sm">Sin clases asignadas.</Card>}
      {mine.map((b) => (<Card key={b.id} className="lift"><div className="flex items-center justify-between"><b>{fmtDT(b.start)}</b><span className="chip capitalize">{b.status}</span></div>
        <p className="mut mt-1 text-sm">{students.find((s) => s.id === b.studentId)?.name ?? b.studentId.replace("web_", "").replace(/_/g, " ")} · {world.vehicles.find((v) => v.id === b.vehicleId)?.label} · folio {b.id}</p>
        {b.status === "confirmada" && <button className="btn btn-p mt-3" onClick={() => dispatch({ t: "complete", id: b.id })}>Marcar clase completada</button>}</Card>))}
    </div>
  );
}
