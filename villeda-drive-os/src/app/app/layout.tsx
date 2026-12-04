import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };
const nav = [
  { href: "/app", label: "Dashboard", icon: "◧" }, { href: "/app/agenda", label: "Agenda", icon: "🗓" }, { href: "/app/crm", label: "CRM", icon: "🧲" },
  { href: "/app/alumnos", label: "Alumnos", icon: "🎓" }, { href: "/app/instructores", label: "Instructores", icon: "🧑‍🏫" }, { href: "/app/flotilla", label: "Flotilla", icon: "🚗" },
  { href: "/app/cursos", label: "Cursos", icon: "📚" }, { href: "/app/finanzas", label: "Finanzas", icon: "💰" }, { href: "/app/caja", label: "Caja", icon: "🧾" }, { href: "/app/configuracion", label: "Configuración", icon: "⚙" },
];
// Fase 2: aquí va la verificación de sesión + RBAC en servidor (middleware + RLS). En demo no hay autenticación real.
export default function L({ children }: { children: React.ReactNode }) { return <Shell nav={nav} title="Panel administrativo">{children}</Shell>; }
