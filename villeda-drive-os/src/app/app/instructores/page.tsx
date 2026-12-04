"use client";
import { Card, Demo, Progress } from "@/components/ui";
import { useDemo } from "@/lib/store";
export default function Instructores() {
  const { world } = useDemo();
  return (
    <div className="grid gap-4 md:grid-cols-3">{world.instructors.map((i) => {
      const n = world.bookings.filter((b) => b.instructorId === i.id && b.status !== "cancelada").length;
      return (<Card key={i.id} className="lift"><div className="flex items-center justify-between"><b>{i.name}</b><Demo /></div>
        <p className="mut mt-1 text-sm">Transmisión: {i.transmissions.join(", ")} · ⭐ {i.rating}</p><p className="mut text-sm">Licencia vigente hasta {i.licenseExpires}</p>
        <div className="mt-3 text-xs">Clases programadas: {n}</div><Progress v={Math.min(100, n * 15)} /></Card>);
    })}</div>
  );
}
