/**
 * ÚNICO ARCHIVO A EDITAR para marca, productos, precios, fotos y contacto.
 * - price: número en MXN, o null → se muestra "Precio por confirmar" (no se inventan precios).
 * - image: ruta dentro de /public (ej. "/fotos/caja-6.jpg"). null → espacio preparado para foto real.
 */
export type Product = {
  id: string;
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
    name: "BROWNIES", // ← nombre real de la marca (aparece en preloader, nav y footer)
    short: "Brownies",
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
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  currency: "MXN",
  showSlotHints: true, // muestra la ruta sugerida en los espacios vacíos de foto; pon false al tener todas las fotos
  // Solo fotografías reales del producto (/public/fotos). Nunca se sustituyen ni se generan productos.
  images: {
    hero: "/fotos/caja-6.webp" as string | null,
    // Secuencia cinematográfica del scroll: una foto real por escena (pos = encuadre al recortar con object-fit).
    sequence: [
      { src: "/fotos/caja-7.webp", pos: "50% 55%", kicker: "I · La caja", text: "Madera clara con tapa abatible." },
      { src: "/fotos/caja-3.webp", pos: "55% 55%", kicker: "II · El gesto", text: "Se abre para mostrar su contenido." },
      { src: "/fotos/caja-9.webp", pos: "50% 60%", kicker: "III · El brownie", text: "Cuadrado, con cobertura brillante de chocolate." },
      { src: "/fotos/caja-5.webp", pos: "50% 75%", kicker: "IV · Acabado", text: "Pequeños trocitos sobre el chocolate." },
      { src: "/fotos/caja-2.webp", pos: "50% 62%", kicker: "V · Acabado", text: "Decoración de líneas blancas." },
      { src: "/fotos/caja-8.webp", pos: "50% 55%", kicker: "VI · El detalle", text: "Papel natural. Apariencia artesanal." },
      { src: "/fotos/caja-4.webp", pos: "50% 62%", kicker: "VII · Listo para regalar", text: "Hecho a mano, en Tepic." },
    ],
  },
  products: [
    {
      id: "caja-6",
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
      emblem: "gift",
      name: "Caja de 12 brownies",
      kicker: "Para celebrar",
      description: "Doce brownies artesanales en caja de presentación.",
      price: null,
      image: null,
      kind: "cart",
      big: "12",
    },
    {
      id: "caja-madera",
      name: "Caja de madera · 18 brownies",
      kicker: "El regalo definitivo",
      description: "Presentación premium en caja de madera natural con tapa abatible. 18 brownies, con dos acabados: líneas blancas y trocitos.",
      price: null,
      image: "/fotos/caja-1.webp",
      imagePos: "50% 72%",
      kind: "cart",
      big: "★",
    },
    {
      id: "regalo-personalizado",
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
      emblem: "building",
      name: "Pedido empresarial por volumen",
      kicker: "Para empresas",
      description: "Cotización a la medida para pedidos por volumen.",
      price: null,
      image: null,
      kind: "quote",
    },
  ] as Product[],
  sectors: ["Empresas", "Agencias inmobiliarias", "Florerías", "Organizadores de eventos", "Cafeterías", "Hoteles", "Despachos y oficinas"],
  nav: [
    { id: "historia", label: "La caja" },
    { id: "catalogo", label: "Catálogo" },
    { id: "empresas", label: "Empresas" },
  ],
};
export const productById = (id: string) => site.products.find((p) => p.id === id);
