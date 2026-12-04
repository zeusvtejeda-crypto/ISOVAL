import Link from "next/link";
import { tenant } from "@/lib/tenant";
import { ThemeToggle } from "./ui";

export function PublicNav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <nav className="glass mx-auto mt-3 flex max-w-6xl items-center justify-between px-4 py-2.5" aria-label="Principal">
        <Link href="/" className="font-semibold tracking-tight">{tenant.name}</Link>
        <div className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/cursos" className="mut hover:opacity-100">Cursos</Link>
          <Link href="/#como" className="mut">Cómo funciona</Link>
          <Link href="/contacto" className="mut">Contacto</Link>
          <Link href="/demo" className="mut">Demo del sistema</Link>
        </div>
        <div className="flex items-center gap-2"><ThemeToggle /><Link href="/reservar" className="btn btn-p">Reservar</Link></div>
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-4 py-10 text-sm mut">
      <div className="flex flex-wrap justify-between gap-3 border-t pt-6" style={{ borderColor: "var(--line)" }}>
        <span>© {new Date().getFullYear()} {tenant.name} · {tenant.city}</span>
        <span>{tenant.signature}</span>
      </div>
      <p className="mt-2 text-xs">Aviso de privacidad y términos: borradores pendientes de revisión profesional.</p>
    </footer>
  );
}
