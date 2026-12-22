"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./Cart";
import { mxn } from "@/lib/menu";
import { SITE } from "@/lib/site";
export default function Order({ wa, onNav }: { wa: string; onNav?: () => void }) {
  const { lines, setQty, remove, clear, total } = useCart();
  const [name, setName] = useState(""); const [mode, setMode] = useState("Recoger en el local"); const [notes, setNotes] = useState(""); const [copied, setCopied] = useState(false);
  const msg = () => [
    "NUEVO PEDIDO — D FIT HOUSE", "", `Cliente: ${name.trim()}`, `Modalidad: ${mode}`, "", "Productos:",
    ...lines.map(l => `- ${l.qty} × ${l.name}${l.variant ? ` (${l.variant})` : ""}${l.addons.length ? ` + ${l.addons.join(", ")}` : ""} — ${mxn(l.unit * l.qty)}`),
    "", `Subtotal: ${mxn(total)}`, `Total estimado: ${mxn(total)}`, `Observaciones: ${notes.trim() || "—"}`, "",
    "Pedido sujeto a confirmación del establecimiento.",
  ].join("\n");
  if (!lines.length) return (
    <div className="empty"><div className="empty-ic" aria-hidden="true">🥗</div><h3 className="serif">Tu pedido está vacío</h3><p>Elige tus platillos favoritos, personaliza la proteína y arma tu pedido en un minuto.</p>
      <Link href="/menu" className="btn btn-o" onClick={onNav}>Explorar el menú</Link></div>);
  const can = name.trim().length > 1;
  return (
    <div className="order">
      <ul className="lines">{lines.map(l => (
        <li key={l.key}><div className="ln"><b>{l.name}</b>{l.variant && <span> · {l.variant}</span>}{l.addons.length > 0 && <small> + {l.addons.join(", ")}</small>}</div>
          <div className="qty"><button onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Menos ${l.name}`}>−</button><span>{l.qty}</span><button onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Más ${l.name}`}>+</button></div>
          <span className="price">{mxn(l.unit * l.qty)}</span><button className="lnk" onClick={() => remove(l.key)} aria-label={`Quitar ${l.name}`}>Quitar</button></li>))}</ul>
      <p className="total">Total estimado <b>{mxn(total)}</b></p>
      <form onSubmit={e => { e.preventDefault(); if (!can) return; if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg())}`, "_blank", "noopener"); else { navigator.clipboard?.writeText(msg()).catch(() => {}); setCopied(true); window.open(SITE.waLink, "_blank", "noopener"); } }}>
        <label>Nombre<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
        <label>Modalidad<select value={mode} onChange={e => setMode(e.target.value)}><option>Recoger en el local</option><option>Comer en el local</option><option>A domicilio</option></select></label>
        <label>Indicaciones (opcional)<textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} /></label>
        <p className="note">Pedido sujeto a confirmación del establecimiento. Sin pagos en línea. Si pides a domicilio, la zona y el costo se confirman por WhatsApp.</p>
        <button className="btn btn-o wide" disabled={!can}>Enviar pedido por WhatsApp</button>
        {copied && <p className="note"><b>Pedido copiado.</b> Pégalo en el chat de WhatsApp que se abrió y envíalo.</p>}
        <button type="button" className="lnk" onClick={clear}>Vaciar pedido</button>
      </form>
    </div>
  );
}
