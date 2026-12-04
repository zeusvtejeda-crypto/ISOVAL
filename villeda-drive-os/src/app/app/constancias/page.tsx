"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { tenant } from "@/lib/tenant";
import QRCode from "qrcode";
import { certCodeWeb } from "@/lib/signing-web";

export default function Constancias() {
  const { students } = useDemo(); const done = students.filter((s) => s.progress >= 100 || s.creditsUsed >= s.creditsTotal);
  const [c, setC] = useState<{ name: string; code: string; qr: string; folio: string } | null>(null);
  const gen = async (n: string, id: string) => { const folio = `CERT-${id.toUpperCase()}`; let r: { code: string; qr: string } | null = null;
    try { const x = await fetch(`/api/constancia?folio=${folio}`); if (x.ok) r = await x.json(); } catch {}
    if (!r) { const code = await certCodeWeb(folio); r = { code, qr: await QRCode.toDataURL(`${location.origin}/verificar/${encodeURIComponent(code)}`, { margin: 1, width: 180 }) }; } // demo sin servidor
    setC({ name: n, folio, ...r }); };
  return (
    <div className="space-y-4"><Card><b>Alumnos que completaron su curso</b> <Demo />
      {done.length ? done.map((s) => <div key={s.id} className="mt-2 flex items-center justify-between text-sm">{s.name}<button className="btn btn-p" onClick={() => gen(s.name, s.id)}>Emitir constancia</button></div>) : <p className="mut mt-2 text-sm">Nadie ha completado aún.</p>}
      <p className="mut mt-2 text-xs">Requiere autorización del responsable (Fase 2: aprobación registrada).</p></Card>
      {c && <div className="glass mx-auto max-w-2xl p-10 text-center print:bg-white print:text-black"><p className="mut text-xs uppercase tracking-widest">{tenant.name}</p><h2 className="mt-2 text-3xl font-semibold">Constancia de finalización</h2>
        <p className="mt-6">Se hace constar que</p><p className="text-2xl font-semibold">{c.name}</p><p className="mut mt-2">completó el curso de manejo. Fecha: {new Date().toLocaleDateString("es-MX")} · Folio {c.folio}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.qr} alt="Código QR de verificación" className="mx-auto mt-6 rounded bg-white p-1" width={150} height={150} />
        <p className="mut mt-4 text-xs">Constancia privada de la academia, sin validez oficial gubernamental. DOCUMENTO DE DEMOSTRACIÓN.</p>
        <button className="btn mt-4 print:hidden" onClick={() => window.print()}>Imprimir / PDF</button></div>}</div>
  );
}
