import { visibleProducts } from "@/config/products";
import { faq } from "@/config/faq";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";
const SITE = "https://reservaagave.com";

// llms.txt: recurso EXPERIMENTAL (no es requisito oficial ni garantiza menciones en IA). Solo datos públicos del sitio.
export function GET() {
  const l = [
    `# ${siteConfig.brand}`, "",
    `> ${siteConfig.tagline} en ${siteConfig.city}. Selección de tequilas y destilados. Solo para mayores de 18 años. Consumo responsable.`, "",
    "## Catálogo (precios en MXN; disponibilidad se confirma por WhatsApp)",
    ...visibleProducts.map((p) => `- ${p.name}${p.presentation ? ` (${p.presentation})` : ""}: ${p.price != null ? `$${p.price} MXN` : "consultar precio"}`),
    "", "## Preguntas frecuentes", ...faq.map((f) => `- ${f.q} ${f.a}`),
    "", "## Enlaces oficiales", `- Sitio: ${SITE}/`, `- Catálogo: ${SITE}/#catalogo`, `- WhatsApp: https://wa.me/${siteConfig.whatsappNumber}`, "",
  ];
  return new Response(l.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
