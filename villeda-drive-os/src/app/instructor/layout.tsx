import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
export const metadata: Metadata = { title: "Portal del instructor", robots: { index: false, follow: false } };
export default function L({ children }: { children: React.ReactNode }) { return <Shell nav={[{ href: "/instructor", label: "Mi agenda", icon: "🗓" }, { href: "/instructor/evaluar", label: "Evaluar", icon: "📝" }]} title="Portal del instructor">{children}</Shell>; }
