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
  // Solo fotografías reales del producto (ver /public/fotos). No se generan ni se sustituyen productos.
  images: {
    hero: "/fotos/caja-madera-abierta.webp" as string | null,
    cine: "/fotos/caja-madera-abierta.webp" as string | null,
    final: "/fotos/caja-kraft.webp" as string | null, // segunda foto real; pon null para ocultar el cierre
  },
  products: [
    {
      id: "caja-6",
      name: "Caja de 6 brownies",
      kicker: "Para compartir",
      description: "Seis brownies artesanales en caja de presentación.",
      price: null,
      image: "/fotos/producto-caja-6.webp",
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
      name: "Presentación premium en caja de madera",
      kicker: "El regalo definitivo",
      description: "Nuestra presentación de lujo: caja de madera con moño.",
      price: null,
      image: "/fotos/producto-madera.webp",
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
