"use client";
import Link from "next/link";
import { Card, Demo, Progress, fmtDT } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";

export default function Alumno() {
  const { students, world } = useDemo();
  const me = students[0];
  const mine = world.bookings.filter((b) => b.studentId === me.id && b.status !== "cancelada").sort((a, b) => a.start.localeCompare(b.start));
  const left = me.creditsTotal - me.creditsUsed;
  return (
    <div className="mx-auto max-w-xl space-y-4"><Card><Demo>Perfil demostrativo</Demo><h2 className="mt-2 text-2xl font-semibold">Hola, {me.name}</h2>
      <p className="mut text-sm">Clases restantes: <b>{left}</b> de {me.creditsTotal}</p><div className="mt-3"><Progress v={me.progress} /></div></Card>
      <Card><div className="font-semibold">Próxima clase</div>{mine[0] ? <p className="mt-1 text-sm">{fmtDT(mine[0].start)} · {world.instructors.find((i) => i.id === mine[0].instructorId)?.name} · {world.vehicles.find((v) => v.id === mine[0].vehicleId)?.label}</p> : <p className="mut text-sm">Sin clases agendadas.</p>}
        <Link href="/reservar" className="btn btn-p mt-3">Agendar clase</Link></Card>
      <Card><div className="font-semibold">Pagos</div><p className="mt-1 text-sm">Pagado {mxn(me.paid)} · Saldo {mxn(me.price - me.paid)}</p></Card></div>
  );
}
