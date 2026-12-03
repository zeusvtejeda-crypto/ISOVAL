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
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "", // formato 52XXXXXXXXXX
    instagram: "", // ej. https://instagram.com/tumarca
    email: "",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  currency: "MXN",
  showSlotHints: true, // muestra la ruta sugerida en los espacios vacíos de foto; pon false al tener todas las fotos
  images: {
    hero: null as string | null,
    brownie: null as string | null,
    textures: [null, null, null] as (string | null)[],
    giftClosed: null as string | null,
    giftOpen: null as string | null,
    corporate: null as string | null,
    conversion: null as string | null,
    preloader: null as string | null,
  },
  products: [
    {
      id: "caja-6",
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
      image: null,
      kind: "cart",
      big: "★",
    },
    {
      id: "regalo-personalizado",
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
    { id: "historia", label: "Historia" },
    { id: "regalar", label: "Regalar" },
    { id: "presentaciones", label: "Presentaciones" },
    { id: "catalogo", label: "Catálogo" },
    { id: "empresas", label: "Empresas" },
  ],
};
export const productById = (id: string) => site.products.find((p) => p.id === id);
