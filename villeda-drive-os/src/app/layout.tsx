import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./pub.css";
import { DemoProvider } from "@/lib/store";
import { tenant } from "@/lib/tenant";
import { SW } from "@/components/SW";

export const metadata: Metadata = {
  title: { default: `${tenant.name} · Escuela de manejo en Tepic`, template: `%s · ${tenant.name}` },
  description: "Clases de manejo en Tepic, Nayarit. Reserva en línea las 24 horas. (Contenido demostrativo configurable.)",
  manifest: "/manifest.webmanifest",
  openGraph: { title: tenant.name, description: "Reserva tu clase de manejo en Tepic las 24 horas.", locale: "es_MX", type: "website" },
};
export const viewport: Viewport = { themeColor: "#0B1220", width: "device-width", initialScale: 1, viewportFit: "cover" };

// Marca de capacidades antes de pintar: habilita revelados por JS y omite el preloader si ya se vio en la sesión o hay reduced-motion.
const boot = `try{var d=document.documentElement;d.classList.add('js');if(sessionStorage.getItem('dx-pl')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('no-pl')}catch(e){}`;

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body><DemoProvider>{children}</DemoProvider><SW /></body>
    </html>
  );
}
