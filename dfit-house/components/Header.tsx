"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "./Cart";
export default function Header() {
  const [open, setOpen] = useState(false); const [small, setSmall] = useState(false); const { count } = useCart();
  useEffect(() => { const f = () => setSmall(scrollY > 24); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const nav = [["/", "Inicio"], ["/menu", "Menú"], ["/nosotros", "Nosotros"], ["/ubicacion", "Ubicación"]];
  return (
    <header className={"hdr" + (small ? " small" : "")}>
      <Link href="/" className="brand" aria-label="D Fit House, inicio"><Image src="/img/logo.png" alt="D Fit House" width={520} height={447} priority /></Link>
      <nav className={"nav" + (open ? " open" : "")} aria-label="Principal">
        {nav.map(([h, t]) => <Link key={h} href={h} onClick={() => setOpen(false)}>{t}</Link>)}
      </nav>
      <Link href="/pedidos" className="btn btn-o" onClick={() => setOpen(false)}>Ordenar{count > 0 && <span className="badge" aria-label={`${count} productos`}>{count}</span>}</Link>
      <button className="burger" aria-expanded={open} aria-label="Menú" onClick={() => setOpen(o => !o)}><span /><span /></button>
    </header>
  );
}
