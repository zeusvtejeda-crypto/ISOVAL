import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
export const metadata: Metadata = { title: "Portal del alumno", robots: { index: false, follow: false } };
export default function L({ children }: { children: React.ReactNode }) { return <Shell nav={[{ href: "/alumno", label: "Mi curso", icon: "🎓" }, { href: "/alumno/aula", label: "Aula", icon: "📖" }, { href: "/reservar", label: "Reservar", icon: "➕" }]} title="Portal del alumno">{children}</Shell>; }
