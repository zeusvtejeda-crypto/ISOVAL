import { site } from "@/config/site";
export const dynamic = "force-static";

// llms.txt: recurso EXPERIMENTAL (no es requisito oficial ni garantiza menciones en IA). Solo datos públicos y verificables.
export function GET() {
  const l = [
    `# ${site.brand.name}`, "",
    `> ${site.brand.claim}. Brownies artesanales hechos a mano en ${site.brand.city}, ${site.brand.state}, México.`, "",
    "## Presentaciones",
    ...site.products.map((p) => `- ${p.name}: ${p.description}${p.price != null ? ` Precio: $${p.price} ${site.currency}.` : " Precio: se confirma por WhatsApp."}`),
    "", "## Preguntas frecuentes", ...site.faq.map((f) => `- ${f.q} ${f.a}`),
    "", "## Enlaces oficiales", `- Sitio: ${site.url}/`, `- Catálogo: ${site.url}/#catalogo`, `- WhatsApp: https://wa.me/${site.contact.whatsapp}`,
    ...(site.contact.instagram ? [`- Instagram: ${site.contact.instagram}`] : []), "",
  ];
  return new Response(l.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
