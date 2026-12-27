import type { Metadata, Viewport } from "next";
import { Bangers, Cormorant_Garamond, Inter } from "next/font/google";
import { siteConfig } from "@/config/site";
import { JsonLd } from "./JsonLd";
import "./globals.css";
import CookieNotice from "@/components/CookieNotice";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const comic = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-comic", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const SITE = "https://reservaagave.com";
const TITLE = "Reserva Agave | Selección de Tequilas y Destilados en Tepic";
const DESC = "Conoce el catálogo de Reserva Agave, nuestra selección de tequilas y destilados, sus características y disponibilidad en Tepic, Nayarit. Exclusivo para mayores de edad.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/" },
  applicationName: siteConfig.brand,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  // Token real de Google Search Console (Vercel → Environment Variables). Si no existe, no se emite nada.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } } : {}),
  openGraph: {
    title: TITLE,
    description: DESC,
    url: SITE,
    siteName: siteConfig.brand,
    locale: "es_MX",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Reserva Agave — selección de tequilas y destilados en Tepic" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og.jpg"] },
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
      <body>
        <JsonLd />
        {children}
        <CookieNotice />
        <div style={{ background: "#111", color: "#fff", fontSize: 13, lineHeight: 1.6, textAlign: "center", padding: "16px 16px 90px" }}>
          Sitio desarrollado por VILLEDA ·{" "}
          <a href="/privacidad" style={{ color: "#fff", textDecoration: "underline" }}>Aviso de privacidad</a> ·{" "}
          <a href="/terminos" style={{ color: "#fff", textDecoration: "underline" }}>Términos</a> ·{" "}
          <a href="https://villeda.com.mx/aviso-sitios" style={{ color: "#fff", textDecoration: "underline" }}>Aviso legal</a>
        </div>
      </body>
    </html>
  );
}
