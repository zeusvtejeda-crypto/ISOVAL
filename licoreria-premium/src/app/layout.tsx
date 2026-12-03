import type { Metadata, Viewport } from "next";
import { Bangers, Cormorant_Garamond, Inter } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const comic = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-comic", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: `${siteConfig.brand} · Una selección extraordinaria`,
  description: "Catálogo de tequilas premium. Consulta precios y disponibilidad por WhatsApp. Venta exclusiva a mayores de 18 años.",
  robots: { index: true, follow: true },
  openGraph: {
    title: `${siteConfig.brand} · Una selección extraordinaria`,
    description: "Descubre nuestro catálogo de tequilas.",
    locale: "es_MX",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${display.variable} ${sans.variable} ${comic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
