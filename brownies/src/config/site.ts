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
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  currency: "MXN",
  showSlotHints: true, // muestra la ruta sugerida en los espacios vacíos de foto; pon false al tener todas las fotos
  // Solo fotografías reales del producto (/public/fotos). Nunca se sustituyen ni se generan productos.
  images: {
    hero: "/fotos/caja-6.webp" as string | null,
    // Collage (3 fotos reales). pos = encuadre al recortar.
    collage: [
      { src: "/fotos/caja-3.webp", pos: "55% 55%", text: "Madera clara con tapa abatible" },
      { src: "/fotos/caja-9.webp", pos: "50% 55%", text: "Cobertura brillante de chocolate" },
      { src: "/fotos/caja-5.webp", pos: "50% 78%", text: "Trocitos y líneas blancas" },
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
      description: "Doce brownies artesanales con empaquetado especial en caja premium.",
      price: 499,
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
