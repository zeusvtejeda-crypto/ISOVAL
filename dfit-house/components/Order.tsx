"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./Cart";
import { mxn } from "@/lib/menu";
export default function Order({ wa, onNav }: { wa: string; onNav?: () => void }) {
  const { lines, setQty, remove, clear, total } = useCart();
  const [name, setName] = useState(""); const [mode, setMode] = useState("Recoger en el local"); const [notes, setNotes] = useState("");
  const msg = () => [
    "NUEVO PEDIDO — D FIT HOUSE", "", `Cliente: ${name.trim()}`, `Modalidad: ${mode}`, "", "Productos:",
    ...lines.map(l => `- ${l.qty} × ${l.name}${l.variant ? ` (${l.variant})` : ""}${l.addons.length ? ` + ${l.addons.join(", ")}` : ""} — ${mxn(l.unit * l.qty)}`),
    "", `Subtotal: ${mxn(total)}`, `Total estimado: ${mxn(total)}`, `Observaciones: ${notes.trim() || "—"}`, "",
    "Pedido sujeto a confirmación del establecimiento.",
  ].join("\n");
  if (!lines.length) return (
    <div className="empty"><div className="empty-ic" aria-hidden="true">🥗</div><h3 className="serif">Tu pedido está vacío</h3><p>Elige tus platillos favoritos, personaliza la proteína y arma tu pedido en un minuto.</p>
      <Link href="/menu" className="btn btn-o" onClick={onNav}>Explorar el menú</Link></div>);
  const can = !!wa && name.trim().length > 1;
  return (
    <div className="order">
      <ul className="lines">{lines.map(l => (
        <li key={l.key}><div className="ln"><b>{l.name}</b>{l.variant && <span> · {l.variant}</span>}{l.addons.length > 0 && <small> + {l.addons.join(", ")}</small>}</div>
          <div className="qty"><button onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Menos ${l.name}`}>−</button><span>{l.qty}</span><button onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Más ${l.name}`}>+</button></div>
          <span className="price">{mxn(l.unit * l.qty)}</span><button className="lnk" onClick={() => remove(l.key)} aria-label={`Quitar ${l.name}`}>Quitar</button></li>))}</ul>
      <p className="total">Total estimado <b>{mxn(total)}</b></p>
      <form onSubmit={e => { e.preventDefault(); if (can) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg())}`, "_blank", "noopener"); }}>
        <label>Nombre<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
        <label>Modalidad<select value={mode} onChange={e => setMode(e.target.value)}><option>Recoger en el local</option></select></label>
        <label>Indicaciones (opcional)<textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} /></label>
        <p className="note">Pedido sujeto a confirmación del establecimiento. Sin pagos en línea ni costos de envío agregados.</p>
        <button className="btn btn-o wide" disabled={!can}>Enviar pedido por WhatsApp</button>
        {!wa && <p className="note">El envío por WhatsApp se activará muy pronto.</p>}
        <button type="button" className="lnk" onClick={clear}>Vaciar pedido</button>
      </form>
    </div>
  );
}
