import { visibleProducts } from "@/config/products";
import { siteConfig } from "@/config/site";

const SITE = "https://licoreria-premium-mocha.vercel.app";

/** Datos estructurados: negocio local + productos con precio (sin inventar existencias). */
export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LiquorStore",
        "@id": `${SITE}/#negocio`,
        name: siteConfig.brand,
        url: SITE,
        image: `${SITE}/og.jpg`,
        logo: `${SITE}/logo.png`,
        telephone: `+${siteConfig.whatsappNumber}`,
        priceRange: "$$",
        currenciesAccepted: siteConfig.currency,
        address: { "@type": "PostalAddress", addressLocality: "Tepic", addressRegion: "Nayarit", addressCountry: "MX" },
        areaServed: { "@type": "City", name: "Tepic" },
      },
      ...visibleProducts
        .filter((p) => p.price != null)
        .map((p) => ({
          "@type": "Product",
          name: p.name,
          description: [p.note, p.presentation].filter(Boolean).join(" · "),
          ...(p.image ? { image: `${SITE}${p.image}` } : {}),
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: siteConfig.currency,
            url: `${SITE}/#catalogo`,
            seller: { "@id": `${SITE}/#negocio` },
          },
        })),
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
