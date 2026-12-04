"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Demo, ThemeToggle } from "./ui";
import { useDemo, type Role } from "@/lib/store";
import { tenant } from "@/lib/tenant";

export interface NavItem { href: string; label: string; icon: string }
const roleHome: Record<Role, string> = { propietario: "/app", recepcion: "/app/caja", instructor: "/instructor", alumno: "/alumno" };

export function Shell({ nav, title, children }: { nav: NavItem[]; title: string; children: ReactNode }) {
  const path = usePathname(), r = useRouter();
  const { role, dispatch, notes } = useDemo();
  const [k, setK] = useState(false), [q, setQ] = useState(""), [bell, setBell] = useState(false);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setK((v) => !v); } if (e.key === "Escape") setK(false); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);
  const hits = nav.filter((n) => n.label.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-screen md:flex">
      <aside className="glass m-3 hidden w-60 shrink-0 flex-col p-3 md:flex" aria-label="Navegación">
        <Link href="/" className="px-2 py-3 font-semibold leading-tight">VILLEDA Drive OS<div className="mut text-xs font-normal">{tenant.name}</div></Link>
        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto">{nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${path === n.href ? "bg-[var(--acc)] text-white" : "mut hover:bg-white/5"}`}><span aria-hidden>{n.icon}</span>{n.label}</Link>))}</nav>
        <div className="mut px-2 text-[11px]">{tenant.signature}</div>
      </aside>
      <div className="min-w-0 flex-1 pb-24 md:pb-6">
        <header className="sticky top-0 z-30 flex items-center gap-2 p-3">
          <div className="glass flex flex-1 items-center gap-2 px-4 py-2.5">
            <h1 className="text-base font-semibold">{title}</h1>
            {tenant.demo && <Demo>DATOS DEMO</Demo>}
            <button className="btn ml-auto hidden md:inline-flex" onClick={() => setK(true)} aria-label="Buscar (Comando K)">⌘K</button>
            <div className="relative"><button className="btn" onClick={() => setBell(!bell)} aria-label={`Notificaciones (${notes.length})`}>🔔{notes.length > 0 && <b className="text-[var(--acc)]">{notes.length}</b>}</button>
              {bell && <div className="glass absolute right-0 mt-2 w-80 max-w-[85vw] p-3 text-sm"><div className="mb-2 font-semibold">Notificaciones <Demo>simuladas</Demo></div>
                {notes.length ? notes.slice(0, 6).map((n) => <p key={n.id} className="mut border-t py-1.5" style={{ borderColor: "var(--line)" }}>{n.text}</p>) : <p className="mut">Sin novedades.</p>}</div>}</div>
            <ThemeToggle />
            {tenant.demo && <select aria-label="Perfil de demostración" className="inp !w-auto !py-1.5 text-sm" value={role} onChange={(e) => { const v = e.target.value as Role; dispatch({ t: "role", role: v }); r.push(roleHome[v]); }}>
              <option value="propietario">Perfil: Propietario</option><option value="recepcion">Perfil: Recepción</option><option value="instructor">Perfil: Instructor</option><option value="alumno">Perfil: Alumno</option></select>}
          </div>
        </header>
        <main className="px-3 md:px-4">{children}</main>
      </div>
      <nav className="glass fixed inset-x-3 bottom-3 z-30 flex justify-around p-1.5 md:hidden" aria-label="Navegación móvil">
        {nav.slice(0, 5).map((n) => <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} className={`flex flex-col items-center rounded-xl px-3 py-1.5 text-[11px] ${path === n.href ? "text-[var(--acc)]" : "mut"}`}><span aria-hidden className="text-lg">{n.icon}</span>{n.label}</Link>)}</nav>
      {k && <div role="dialog" aria-modal="true" aria-label="Buscador global" className="fixed inset-0 z-50 grid place-items-start bg-black/50 p-4 pt-[15vh]" onClick={() => setK(false)}>
        <div className="glass mx-auto w-full max-w-lg p-3" onClick={(e) => e.stopPropagation()}>
          <input autoFocus className="inp" placeholder="Ir a módulo…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { r.push(hits[0].href); setK(false); setQ(""); } }} />
          <ul className="mt-2">{hits.map((h) => <li key={h.href}><Link className="block rounded-lg px-3 py-2 hover:bg-white/5" href={h.href} onClick={() => { setK(false); setQ(""); }}>{h.icon} {h.label}</Link></li>)}</ul></div></div>}
    </div>
  );
}
