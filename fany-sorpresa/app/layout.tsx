import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Una sorpresa para Fany 💌",
  description: "Para alguien muy especial… Fany, tengo una pequeña sorpresa para ti.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  openGraph: {
    title: "Una sorpresa para Fany 💌",
    description: "Para alguien muy especial… Fany, tengo una pequeña sorpresa para ti.",
    type: "website",
    locale: "es_MX",
  },
  twitter: {
    card: "summary",
    title: "Una sorpresa para Fany 💌",
    description: "Para alguien muy especial… Fany, tengo una pequeña sorpresa para ti.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6dede",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
