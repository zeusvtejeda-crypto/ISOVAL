/**
 * ÚNICO ARCHIVO A EDITAR para marca, productos, precios, fotos y contacto.
 * - price: número en MXN, o null → se muestra "Precio por confirmar" (no se inventan precios).
 * - image: ruta dentro de /public (ej. "/fotos/caja-6.jpg"). null → espacio preparado para foto real.
 */
export type Product = {
  id: string;
  pieces?: number; // brownies por presentación (solo si se conoce)
  presentation?: string;
  name: string;
  kicker: string;
  description: string;
  price: number | null;
  image: string | null;
  imagePos?: string; // encuadre de la foto en la tarjeta (object-position)
  kind: "cart" | "quote";
  emblem?: "gift" | "pen" | "building"; // diseño dorado cuando aún no hay foto real
  customizable?: boolean;
  big?: string; // numeral decorativo
};

export const site = {
  brand: {
    name: "CACAO EN CAJA", // ← nombre real de la marca (aparece en preloader, nav y footer)
    short: "Cacao en Caja",
    claim: "Brownies artesanales · Tepic, Nayarit",
    city: "Tepic",
    state: "Nayarit",
    country: "MX",
  },
  contact: {
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "523111038344", // formato 52XXXXXXXXXX
    instagram: "", // ej. https://instagram.com/tumarca
    email: "",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://cacaoencaja.com",
  currency: "MXN",
  showSlotHints: true, // muestra la ruta sugerida en los espacios vacíos de foto; pon false al tener todas las fotos
  // Solo fotografías reales del producto (/public/fotos). Nunca se sustituyen ni se generan productos.
  images: {
    hero: "/fotos/regalo.webp" as string | null,
    collage: [
      { src: "/fotos/cafe.webp", pos: "40% 50%", text: "Para la sobremesa" },
      { src: "/fotos/antojo.webp", pos: "50% 50%", text: "Para el antojo" },
      { src: "/fotos/cumple.webp", pos: "50% 45%", text: "Para cumpleaños" },
    ],
  },
  products: [
    { id: "caja-16", pieces: 16, presentation: "Caja de madera", name: "Caja de madera · 16", kicker: "El detalle", description: "16 brownies en caja de madera con listón.", price: 200, image: "/fotos/caja-16.webp", kind: "cart" },
    { id: "caja-20", pieces: 20, presentation: "Caja de madera", name: "Caja de madera · 20", kicker: "Para lucirte", description: "20 brownies en caja de madera con listón.", price: 250, image: "/fotos/caja-20.webp", kind: "cart" },
    { id: "bolsas-16", pieces: 16, presentation: "Sin caja", name: "16 brownies sin caja", kicker: "Para repartir", description: "Cada uno en su bolsita con listón.", price: 150, image: "/fotos/bolsita.webp", kind: "cart" },
    { id: "bolsas-20", pieces: 20, presentation: "Sin caja", name: "20 brownies sin caja", kicker: "Para la oficina", description: "Cada uno en su bolsita con listón.", price: 200, image: "/fotos/bolsitas.webp", kind: "cart" },
    { id: "regalo-personalizado", presentation: "A tu medida", name: "Regalo personalizado", kicker: "Hecho para ellos", description: "Cuéntanos la ocasión y lo personalizamos. Sujeto a confirmación.", price: null, image: "/fotos/cumple.webp", imagePos: "50% 30%", kind: "cart", customizable: true },
    { id: "pedido-empresarial", presentation: "Cotización por volumen", name: "Pedido empresarial", kicker: "Para empresas", description: "Cotización a la medida por volumen.", price: null, image: "/fotos/cafe.webp", kind: "quote" },
  ] as Product[],
  sectors: ["Cafeterías", "Fruterías", "Restaurantes", "Tiendas", "Eventos", "Empresas", "Agencias inmobiliarias", "Florerías", "Hoteles", "Despachos y oficinas"],
  // Ocasiones → productos sugeridos (solo ids del catálogo real)
  occasions: [
    { id: "regalar", label: "Para regalar", note: "El detalle que se agradece", products: ["caja-16", "caja-20", "regalo-personalizado"] },
    { id: "compartir", label: "Para compartir", note: "Una mesa, varias manos", products: ["bolsas-16", "bolsas-20", "caja-20"] },
    { id: "consentirte", label: "Para consentirte", note: "Porque sí, también se vale", products: ["bolsas-16", "caja-16"] },
    { id: "cumpleanos", label: "Para cumpleaños", note: "Con dedicatoria incluida", products: ["bolsas-20", "caja-20", "regalo-personalizado"] },
    { id: "eventos", label: "Para eventos", note: "Cantidad y fecha a tu medida", products: ["bolsas-20", "caja-20", "pedido-empresarial"] },
    { id: "empresariales", label: "Regalos empresariales", note: "Clientes, equipos, aliados", products: ["caja-16", "caja-20", "pedido-empresarial"] },
  ] as { id: string; label: string; note: string; products: string[] }[],
  // AEO: solo respuestas respaldadas por datos reales del catálogo y del proceso de pedido (nada inventado).
  faq: [
    { q: "¿Dónde comprar brownies artesanales en Tepic?", a: "En Cacao en Caja: brownies artesanales en Tepic, Nayarit. Pides desde esta página y lo confirmamos por WhatsApp." },
    { q: "¿Qué presentaciones ofrece Cacao en Caja?", a: "16 o 20 brownies, con caja de madera o sin caja. También regalos personalizados y pedidos por volumen." },
    { q: "¿Cuánto cuestan?", a: "16 brownies: $150 MXN sin caja y $200 con caja de madera. 20 brownies: $200 sin caja y $250 con caja de madera." },
    { q: "¿Cómo hago un pedido?", a: "Elige tu presentación, la fecha de entrega y envía el pedido por WhatsApp. Confirmamos disponibilidad, pago y entrega contigo." },
    { q: "¿Hacen pedidos para empresas?", a: "Sí. Cotizamos pedidos por volumen para oficinas, cafeterías, eventos y más." },
  ] as { q: string; a: string }[],
  why: [
    { title: "Elaboración artesanal", text: "Brownies hechos a mano en Tepic, Nayarit." },
    { title: "Listos para regalar", text: "Cada brownie va en su bolsita con listón." },
    { title: "Con o sin caja", text: "Elige caja de madera para regalar, o sin caja para repartir." },
    { title: "Atención directa", text: "Confirmamos disponibilidad y entrega contigo por WhatsApp." },
  ],
  process: [
    { title: "Elige tu presentación", text: "16 o 20, con o sin caja." },
    { title: "Indica la fecha", text: "Y la dedicatoria, si quieres." },
    { title: "Confirma y paga", text: "Lo acordamos contigo por WhatsApp." },
    { title: "Recibe tus brownies", text: "Entrega o recolección en Tepic." },
  ],
  nav: [
    { id: "ocasiones", label: "Ocasiones" },
    { id: "catalogo", label: "Catálogo" },
    { id: "como-pedir", label: "Cómo pedir" },
    { id: "empresas", label: "Empresas" },
  ],
};
export const productById = (id: string) => site.products.find((p) => p.id === id);
