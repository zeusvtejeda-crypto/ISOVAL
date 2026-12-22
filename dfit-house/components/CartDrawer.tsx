"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./Cart";
import Order from "./Order";
import { mxn } from "@/lib/menu";
export default function CartDrawer() {
  const { open, setOpen, count, total, wa } = useCart(); const path = usePathname(); const x = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [path, setOpen]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) x.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [open, setOpen]);
  const hide = path.startsWith("/admin") || path.startsWith("/pedidos");
  return (
    <>
      {!hide && <button className="fab btn btn-o" onClick={() => setOpen(true)} >{count > 0 ? `Ver pedido · ${count} · ${mxn(total)}` : "Hacer pedido"}</button>}
      <div className={"dw" + (open ? " open" : "")}>
        <div className="scrim" onClick={() => setOpen(false)} />
        <aside className="drawer" role="dialog" aria-modal="true" aria-label="Tu pedido" inert={!open}>
          <div className="dh"><h2 className="serif">Tu pedido</h2><button ref={x} className="x" onClick={() => setOpen(false)} aria-label="Cerrar pedido">×</button></div>
          <Order wa={wa} onNav={() => setOpen(false)} />
        </aside>
      </div>
    </>
  );
}
