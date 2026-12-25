import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const title = "Para Tere, con cariño ❤️";
const description = "Tere, alguien estuvo pensando en ti…";

export const metadata: Metadata = {
  metadataBase: new URL("https://paratere.villeda.com.mx"),
  title,
  description,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  openGraph: { title, description, type: "website", locale: "es_MX" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#2a0a17", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
