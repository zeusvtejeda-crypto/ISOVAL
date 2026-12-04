"use client";
import { useMemo, useState } from "react";
import { Card, Demo, fmtDT } from "@/components/ui";
import { TEMPLATES, canSend, reminderAt, render } from "@/lib/messaging";
import { useDemo } from "@/lib/store";

export default function Mensajes() {
  const { world, students } = useDemo(); const [approved, setApproved] = useState(false);
  const tpl = { ...TEMPLATES[0], approved };
  const out = useMemo(() => world.bookings.filter((b) => b.status === "confirmada").slice(0, 8).map((b) => {
    const st = students.find((s) => s.id === b.studentId); const d = canSend({ consent: !!st, now: world.now, template: tpl });
    return { b, name: st?.name ?? b.studentId.replace("web_", ""), d, text: render(tpl, { nombre: st?.name ?? "alumno", fecha: fmtDT(b.start), hora: "" }), at: reminderAt(b.start) };
  }), [world, students, tpl]);
  return (<div className="space-y-4"><Card><b>Centro de mensajes</b> <Demo>cola real, sin proveedor conectado</Demo>
    <p className="mut mt-1 text-xs">WhatsApp Business exige consentimiento y plantillas aprobadas fuera de la ventana de 24 h. Nada se envía sin proveedor configurado; los mensajes quedan en cola/bloqueados con su motivo.</p>
    <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={approved} onChange={(e) => setApproved(e.target.checked)} />Simular que el proveedor aprobó la plantilla “recordatorio_24h”</label></Card>
    <Card><table className="t"><thead><tr><th>Destinatario</th><th>Programado</th><th>Estado</th><th>Mensaje</th></tr></thead><tbody>{out.map(({ b, name, d, text, at }) => <tr key={b.id}><td>{name}</td><td>{fmtDT(at)}</td><td>{d.ok ? "en cola (sin proveedor)" : `bloqueado: ${d.why}`}</td><td className="mut text-xs">{text}</td></tr>)}</tbody></table></Card></div>);
}
