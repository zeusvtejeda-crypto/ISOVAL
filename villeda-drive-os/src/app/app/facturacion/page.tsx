"use client";
import { useState } from "react";
import { Card, Demo } from "@/components/ui";
import { validarSolicitud, type FacturaReq } from "@/lib/cfdi";

export default function Fact() {
  const [f, setF] = useState<FacturaReq>({ rfc: "", nombre: "", cp: "", regimen: "", usoCfdi: "G03", formaPago: "03", metodoPago: "PUE", monto: 0 }); const [errs, setErrs] = useState<string[] | null>(null);
  const set = (k: keyof FacturaReq, v: string) => setF({ ...f, [k]: k === "monto" ? Number(v) || 0 : v });
  return (<Card><b>Solicitud de factura</b> <Demo /><p className="mut text-xs">Registra y valida los datos fiscales. <b>No timbra</b>: el CFDI lo emite un PAC autorizado (pendiente de contratar y de verificar requisitos vigentes del SAT). Un recibo interno no es un comprobante fiscal.</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2">{([["rfc", "RFC"], ["nombre", "Nombre o razón social"], ["cp", "C.P. fiscal"], ["regimen", "Régimen fiscal (clave)"], ["usoCfdi", "Uso de CFDI"], ["monto", "Monto"]] as const).map(([k, l]) => <div key={k}><label htmlFor={k} className="text-sm">{l}</label><input id={k} className="inp mt-1" value={String(f[k] || "")} onChange={(e) => set(k, e.target.value)} /></div>)}</div>
    <button className="btn btn-p mt-3" onClick={() => setErrs(validarSolicitud(f))}>Validar solicitud</button>
    {errs && (errs.length ? <ul className="mt-2 text-sm text-amber-400">{errs.map((e) => <li key={e}>• {e}</li>)}</ul> : <p className="mt-2 text-sm text-green-400">Formato válido. Pendiente de envío al PAC (no conectado).</p>)}</Card>);
}
