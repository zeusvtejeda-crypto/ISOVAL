"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./Cart";
export default function Header() {
  const [open, setOpen] = useState(false); const [small, setSmall] = useState(false); const { count, bump, setOpen: openCart } = useCart(); const path = usePathname();
  useEffect(() => { const f = () => setSmall(scrollY > 24); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  useEffect(() => { setOpen(false); }, [path]);
  const nav = [["/", "Inicio"], ["/menu", "Menú"], ["/nosotros", "Nosotros"], ["/ubicacion", "Ubicación"]];
  return (
    <header className={"hdr" + (small ? " small" : "")}>
      <Link href="/" className="brand" aria-label="D Fit House, inicio"><Image src="/img/logo.png" alt="D Fit House" width={520} height={447} priority sizes="80px" /></Link>
      <nav className={"nav" + (open ? " open" : "")} aria-label="Principal">
        {nav.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}
      </nav>
      <button className="btn btn-o cartbtn" onClick={() => openCart(true)} aria-label={`Pedido, ${count} productos`}>Pedido{count > 0 && <span key={bump} className="badge">{count}</span>}</button>
      <button className="burger" aria-expanded={open} aria-label="Menú" onClick={() => setOpen(o => !o)}><span /><span /></button>
    </header>
  );
}
