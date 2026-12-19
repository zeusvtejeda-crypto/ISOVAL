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
    hero: "/fotos/brownies-hero.webp" as string | null,
    // Collage (2-3 fotos reales). pos = encuadre al recortar.
    collage: [
      { src: "/fotos/brownies-caja-abierta.webp", pos: "50% 55%", text: "Cada brownie empacado y listo para regalar" },
      { src: "/fotos/brownies-tapa-abierta.webp", pos: "50% 55%", text: "Moño rojo y celofán, uno por uno" },
    ],
  },
  products: [
    {
      id: "caja-6",
      pieces: 6,
      presentation: "Caja de presentación",
      emblem: "gift",
      name: "Caja de 6 brownies",
      kicker: "Para compartir",
      description: "Seis brownies artesanales en caja de presentación.",
      price: null,
      image: null,
      kind: "cart",
      big: "6",
    },
    {
      id: "caja-12",
      pieces: 12,
      presentation: "Caja premium",
      emblem: "gift",
      name: "Caja de 12 brownies",
      kicker: "Para celebrar",
      description: "Doce brownies artesanales con empaquetado especial en caja premium.",
      price: 499,
      image: null,
      kind: "cart",
      big: "12",
    },
    {
      id: "caja-madera",
      pieces: 18,
      presentation: "Caja de madera con tapa abatible",
      name: "Caja de madera · 18 brownies",
      kicker: "El regalo definitivo",
      description: "Presentación premium en caja de madera natural con tapa abatible. 18 brownies, con dos acabados: líneas blancas y trocitos.",
      price: null,
      image: "/fotos/brownies-caja-madera.webp",
      imagePos: "50% 55%",
      kind: "cart",
      big: "★",
    },
    {
      id: "regalo-personalizado",
      presentation: "A tu medida",
      emblem: "pen",
      name: "Regalo personalizado",
      kicker: "Hecho para ellos",
      description: "Cuéntanos la ocasión y lo personalizamos contigo. Sujeto a confirmación.",
      price: null,
      image: null,
      kind: "cart",
      customizable: true,
    },
    {
      id: "pedido-empresarial",
      presentation: "Cotización por volumen",
      emblem: "building",
      name: "Pedido empresarial por volumen",
      kicker: "Para empresas",
      description: "Cotización a la medida para pedidos por volumen.",
      price: null,
      image: null,
      kind: "quote",
    },
  ] as Product[],
  sectors: ["Cafeterías", "Fruterías", "Restaurantes", "Tiendas", "Eventos", "Empresas", "Agencias inmobiliarias", "Florerías", "Hoteles", "Despachos y oficinas"],
  // Ocasiones → productos sugeridos (solo ids del catálogo real)
  occasions: [
    { id: "regalar", label: "Para regalar", note: "El detalle que se agradece", products: ["caja-6", "caja-12", "caja-madera", "regalo-personalizado"] },
    { id: "compartir", label: "Para compartir", note: "Una mesa, varias manos", products: ["caja-6", "caja-12"] },
    { id: "consentirte", label: "Para consentirte", note: "Porque sí, también se vale", products: ["caja-6", "caja-12"] },
    { id: "cumpleanos", label: "Para cumpleaños", note: "Con dedicatoria incluida", products: ["caja-12", "caja-madera", "regalo-personalizado"] },
    { id: "eventos", label: "Para eventos", note: "Cantidad y fecha a tu medida", products: ["caja-12", "caja-madera", "pedido-empresarial"] },
    { id: "empresariales", label: "Regalos empresariales", note: "Clientes, equipos, aliados", products: ["caja-madera", "regalo-personalizado", "pedido-empresarial"] },
  ] as { id: string; label: string; note: string; products: string[] }[],
  // AEO: solo respuestas respaldadas por datos reales del catálogo y del proceso de pedido (nada inventado).
  faq: [
    { q: "¿Dónde comprar brownies artesanales en Tepic?", a: "En Cacao en Caja: brownies artesanales hechos a mano en Tepic, Nayarit, en cajas de 6, cajas de 12, caja de madera de 18 y regalos personalizados. Pides desde esta página y lo confirmamos por WhatsApp." },
    { q: "¿Qué presentaciones de brownies ofrece Cacao en Caja?", a: "Caja de 6 brownies, caja premium de 12, caja de madera con tapa abatible de 18, regalo personalizado y pedidos empresariales por volumen." },
    { q: "¿Cuánto cuesta una caja de brownies?", a: "La caja de 12 brownies cuesta $499 MXN. Los precios de las demás presentaciones se confirman por WhatsApp al enviar tu pedido." },
    { q: "¿Cómo hago un pedido?", a: "Elige tu presentación, personaliza dedicatoria, fecha y modalidad, y envía el pedido por WhatsApp. Confirmamos disponibilidad, costo, pago y entrega contigo." },
    { q: "¿Hacen regalos personalizados y pedidos para empresas?", a: "Sí. Personalizamos regalos con dedicatoria y cotizamos pedidos por volumen para cafeterías, restaurantes, hoteles, despachos, eventos y más." },
  ] as { q: string; a: string }[],
  why: [
    { title: "Elaboración artesanal", text: "Brownies hechos a mano en Tepic, Nayarit." },
    { title: "Presentación cuidada", text: "Cada brownie empacado uno por uno, con moño rojo y celofán, listo para regalar." },
    { title: "Un regalo con tu toque", text: "Agrega dedicatoria, elige fecha y pide personalización." },
    { title: "Atención directa", text: "Confirmamos disponibilidad, costo y entrega contigo por WhatsApp." },
  ],
  process: [
    { title: "Elige tu presentación", text: "Caja de 6, 12, madera o personalizada." },
    { title: "Personaliza tu pedido", text: "Dedicatoria, fecha y modalidad de entrega." },
    { title: "Confirma disponibilidad y pago", text: "Lo acordamos contigo por WhatsApp." },
    { title: "Recibe tus brownies", text: "Entrega o recolección, según lo confirmado." },
  ],
  nav: [
    { id: "ocasiones", label: "Ocasiones" },
    { id: "catalogo", label: "Catálogo" },
    { id: "como-pedir", label: "Cómo pedir" },
    { id: "empresas", label: "Empresas" },
  ],
};
export const productById = (id: string) => site.products.find((p) => p.id === id);
