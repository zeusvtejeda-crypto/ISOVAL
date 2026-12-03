import type { Metadata, Viewport } from "next";
import { Bangers, Cormorant_Garamond, Inter } from "next/font/google";
import { siteConfig } from "@/config/site";
import { JsonLd } from "./JsonLd";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const comic = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-comic", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const SITE = "https://licoreria-premium-mocha.vercel.app";
const TITLE = "Tequilas premium en Tepic, Nayarit · Reserva Agave";
const DESC = "Tequilas premium en Tepic con precios publicados desde $340 MXN. Arma tu pedido y confírmalo por WhatsApp; entrega según tu zona. Venta solo a mayores de 18 años.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: SITE,
    siteName: siteConfig.brand,
    locale: "es_MX",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Tequilas premium en Tepic — Reserva Agave" }],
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
      </body>
    </html>
  );
}
