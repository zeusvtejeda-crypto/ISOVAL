import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { site } from "@/config/site";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const title = `${site.brand.name} | Brownies artesanales en ${site.brand.city}, ${site.brand.state}`;
const description = `Brownies artesanales en ${site.brand.city}, ${site.brand.state}. Cajas de 6 y 12, presentación premium en caja de madera, regalos personalizados y pedidos empresariales. Pide por WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.brand.name}` },
  description,
  keywords: ["brownies Tepic", "brownies Nayarit", "regalos Tepic", "regalos corporativos Nayarit", "brownies artesanales", "caja de brownies", "detalles empresariales Tepic"],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: site.url, siteName: site.brand.name, locale: "es_MX", type: "website" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#0A0A0A", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = {
    "@context": "https://schema.org", "@type": "Bakery", name: site.brand.name, description, url: site.url,
    areaServed: [{ "@type": "City", name: site.brand.city }, { "@type": "State", name: site.brand.state }],
    address: { "@type": "PostalAddress", addressLocality: site.brand.city, addressRegion: site.brand.state, addressCountry: site.brand.country },
    ...(site.contact.whatsapp ? { telephone: "+" + site.contact.whatsapp } : {}),
    servesCuisine: "Postres", hasMenu: site.url + "/#catalogo",
  };
  return (
    <html lang="es-MX" className={`${display.variable} ${sans.variable}`}>
      <body className="grain">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        {children}
      </body>
    </html>
  );
}
