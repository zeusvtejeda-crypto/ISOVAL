import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DemoProvider } from "@/lib/store";
import { tenant } from "@/lib/tenant";
import { SW } from "@/components/SW";

export const metadata: Metadata = {
  title: { default: `${tenant.name} · Escuela de manejo en Tepic`, template: `%s · ${tenant.name}` },
  description: "Clases de manejo en Tepic, Nayarit. Reserva en línea las 24 horas. (Contenido demostrativo configurable.)",
  manifest: "/manifest.webmanifest",
  openGraph: { title: tenant.name, description: "Reserva tu clase de manejo en Tepic las 24 horas.", locale: "es_MX", type: "website" },
};
export const viewport: Viewport = { themeColor: "#070b16", width: "device-width", initialScale: 1 };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className="dark" suppressHydrationWarning>
      <body><DemoProvider>{children}</DemoProvider><SW /></body>
    </html>
  );
}
