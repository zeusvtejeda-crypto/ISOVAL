import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import CookieNotice from "@/components/CookieNotice";
import { site } from "@/config/site";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const title = "Cacao en Caja | Brownies Artesanales y Regalos en Tepic";
const description = "Brownies artesanales en Tepic, Nayarit. Cajas de regalo, pedidos especiales, eventos y pedidos empresariales. Descubre las presentaciones de Cacao en Caja.";
const ogImage = { url: site.images.hero || "/logo.webp", alt: "Brownies artesanales de Cacao en Caja en caja de madera" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { absolute: title },
  description,
  applicationName: site.brand.name,
  keywords: ["brownies Tepic", "brownies Nayarit", "regalos Tepic", "regalos corporativos Nayarit", "brownies artesanales", "caja de brownies", "pedidos empresariales Tepic"],
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: site.brand.name, locale: "es_MX", type: "website", images: [ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } } : {}),
};
export const viewport: Viewport = { themeColor: "#1F130B", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const abs = (p: string) => site.url + p;
  const tel = site.contact.whatsapp ? "+" + site.contact.whatsapp : undefined;
  const sameAs = [site.contact.instagram].filter(Boolean);
  const org = { "@type": "Organization", "@id": abs("/#org"), name: site.brand.name, url: site.url, logo: abs("/logo.webp"), ...(sameAs.length ? { sameAs } : {}) };
  const products = site.products.filter((p) => p.kind === "cart" && p.id !== "regalo-personalizado").map((p) => ({
    "@type": "Product", name: p.name, description: p.description, brand: { "@type": "Brand", name: site.brand.name },
    ...(p.image ? { image: abs(p.image) } : {}),
    ...(p.price != null ? { offers: { "@type": "Offer", price: p.price, priceCurrency: site.currency, url: abs("/#catalogo") } } : {}),
  }));
  const ld = { "@context": "https://schema.org", "@graph": [
    org,
    { "@type": "WebSite", "@id": abs("/#web"), url: site.url, name: site.brand.name, inLanguage: "es-MX", publisher: { "@id": abs("/#org") } },
    { "@type": "Bakery", "@id": abs("/#local"), name: site.brand.name, description, url: site.url, image: abs(site.images.hero || "/logo.webp"), parentOrganization: { "@id": abs("/#org") },
      areaServed: [{ "@type": "City", name: site.brand.city }, { "@type": "State", name: site.brand.state }],
      address: { "@type": "PostalAddress", addressLocality: site.brand.city, addressRegion: site.brand.state, addressCountry: site.brand.country },
      ...(tel ? { telephone: tel } : {}), hasMenu: abs("/#catalogo") },
    { "@type": "FAQPage", "@id": abs("/#faq"), mainEntity: site.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ...products,
  ] };
  return (
    <html lang="es-MX" className={`${display.variable} ${sans.variable}`}>
      <body className="grain">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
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
