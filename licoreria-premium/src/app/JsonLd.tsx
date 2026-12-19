import { visibleProducts } from "@/config/products";
import { faq } from "@/config/faq";
import { siteConfig } from "@/config/site";
import { productBrand } from "@/lib/catalogMeta";

const SITE = "https://reservaagave.com";

/** Datos estructurados: negocio local + productos con precio (sin inventar existencias). */
export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}/#organizacion`,
        name: siteConfig.brand,
        url: SITE,
        logo: `${SITE}/logo.png`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#sitio`,
        url: SITE,
        name: siteConfig.brand,
        inLanguage: "es-MX",
        publisher: { "@id": `${SITE}/#organizacion` },
      },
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
      {
        "@type": "FAQPage",
        "@id": `${SITE}/#faq`,
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      ...visibleProducts
        .filter((p) => p.price != null)
        .map((p) => ({
          "@type": "Product",
          name: p.name,
          brand: { "@type": "Brand", name: productBrand(p) },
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
