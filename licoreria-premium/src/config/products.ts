/**
 * CATÁLOGO CENTRALIZADO
 * ---------------------------------------------------------------
 * Edita este archivo para cambiar precios, disponibilidad, fotos, modelos 3D o
 * para agregar botellas. No se requiere tocar ningún componente.
 *
 * ⚠️  Este archivo se envía al navegador. NO agregues costos de proveedor,
 *     márgenes, notas internas ni datos administrativos.
 */

export type Availability =
  | "disponible"
  | "agotado"
  | "proximamente"
  | "consultar";

/** Silueta del render 3D referencial usado mientras no exista un modelo GLB oficial. */
export type BottleShape = "tall" | "slim" | "classic" | "squat" | "facet";

export interface Ambience {
  /** Color principal de la luz y del halo de la interfaz. */
  key: string;
  /** Color secundario (reflejos). */
  rim: string;
  /** Fondo profundo de la escena. */
  bg: string;
}

export interface Product {
  id: string;
  name: string;
  /** Precio en MXN. `null` = "Consultar precio". */
  price: number | null;
  /** Presentación confirmada (p. ej. "750 ml"). `null` = no se muestra. */
  presentation: string | null;
  availability: Availability;
  /**
   * Existencias internas. `0` fuerza el estado "agotado".
   * `null` = no se controla aquí. El número nunca se muestra al público.
   */
  stock: number | null;
  /** Fotografía oficial en /public/products (PNG/WebP con fondo transparente recomendado). */
  image: string | null;
  /** Modelo 3D oficial (.glb/.gltf) en /public/models. Si existe, sustituye al render referencial. */
  model3d: string | null;
  /** Escala opcional para el modelo GLB (se normaliza a la altura de la escena). */
  modelScale?: number;
  ambience: Ambience;
  /** Forma del render referencial (solo se usa si `model3d` es null). */
  shape: BottleShape;
  /** Línea corta de presentación en la UI. Evita afirmaciones no confirmadas. */
  note: string;
  visible: boolean;
  /** Número de WhatsApp específico para este producto (opcional). */
  contactNumber?: string;
  /** Promoción por volumen, p. ej. { qty: 2, price: 1700 } = "2 por $1,700". */
  promo?: { qty: number; price: number };
}

export const products: Product[] = [
  {
    id: "1800-cristalino",
    name: "1800 Cristalino",
    price: 900,
    presentation: "700 ml",
    promo: { qty: 2, price: 1700 },
    availability: "consultar",
    stock: null,
    image: "/products/1800-cristalino.webp",
    model3d: null, // p. ej. "/models/1800-cristalino.glb"
    ambience: { key: "#e8ecf2", rim: "#ffffff", bg: "#0b0d11" },
    shape: "facet",
    note: "Tequila cristalino",
    visible: true,
  },
  {
    id: "1800-reposado",
    name: "1800 Reposado",
    price: 690,
    presentation: "700 ml",
    availability: "disponible",
    stock: 1,
    image: "/products/1800-reposado.webp",
    model3d: null,
    ambience: { key: "#ffb347", rim: "#ffe0a8", bg: "#120a04" },
    shape: "facet",
    note: "Tequila reposado",
    visible: true,
  },
  {
    id: "1800-blanco",
    name: "1800 Blanco",
    price: 650,
    presentation: "700 ml",
    availability: "disponible",
    stock: 1,
    image: "/products/1800-blanco.webp",
    model3d: null,
    ambience: { key: "#cfe3ff", rim: "#ffffff", bg: "#070a10" },
    shape: "facet",
    note: "Tequila blanco",
    visible: true,
  },
  {
    id: "don-julio-70",
    name: "Don Julio 70",
    price: 1000,
    presentation: "700 ml",
    availability: "consultar",
    stock: null,
    image: "/products/don-julio-70.webp",
    model3d: null,
    ambience: { key: "#fff6e6", rim: "#d9b46a", bg: "#100c07" },
    shape: "squat",
    note: "Añejo cristalino",
    visible: true,
  },
  {
    id: "don-julio-blanco",
    name: "Don Julio Blanco",
    price: 650,
    presentation: "700 ml",
    availability: "disponible",
    stock: 1,
    image: "/products/don-julio-blanco.webp",
    promo: { qty: 2, price: 1200 },
    model3d: null,
    ambience: { key: "#9fd4ff", rim: "#e6f5ff", bg: "#060b12" },
    shape: "squat",
    note: "Tequila blanco",
    visible: true,
  },
  {
    id: "herradura-blanco",
    name: "Herradura Blanco",
    price: 750,
    presentation: "700 ml",
    availability: "consultar",
    stock: null,
    image: "/products/herradura-blanco.webp",
    promo: { qty: 2, price: 1400 },
    model3d: null,
    ambience: { key: "#3fd6a0", rim: "#f2fff9", bg: "#040d0a" },
    shape: "tall",
    note: "Tequila blanco",
    visible: true,
  },
  {
    id: "maestro-dobel",
    name: "Maestro Dobel Diamante",
    price: 900,
    presentation: "700 ml",
    availability: "consultar",
    stock: null,
    image: "/products/maestro-dobel.webp",
    model3d: null,
    ambience: { key: "#c9a86a", rim: "#f3e3c0", bg: "#050505" },
    shape: "slim",
    note: "Añejo cristalino",
    visible: true,
  },
  {
    id: "centenario-plata",
    name: "Gran Centenario Plata",
    price: 340,
    presentation: "700 ml",
    availability: "disponible",
    stock: 1,
    image: "/products/centenario-plata.webp",
    model3d: null,
    ambience: { key: "#d9e4e8", rim: "#fff3d6", bg: "#0a0b0c" },
    shape: "classic",
    note: "Tequila plata",
    visible: true,
  },
  {
    id: "centenario-reposado",
    name: "Gran Centenario Reposado",
    price: 340,
    presentation: "700 ml",
    availability: "consultar",
    stock: null,
    image: "/products/centenario-reposado.webp",
    model3d: null,
    ambience: { key: "#e8b65a", rim: "#fff3d6", bg: "#0e0a05" },
    shape: "classic",
    note: "Tequila reposado",
    visible: true,
  },
  {
    id: "duo-centenario",
    name: "Dúo Gran Centenario",
    price: 660,
    presentation: "2 × 700 ml",
    availability: "consultar",
    stock: null,
    image: "/products/duo-centenario.webp",
    model3d: null,
    ambience: { key: "#e8c27a", rim: "#fff3d6", bg: "#0d0a05" },
    shape: "classic",
    note: "Plata + Reposado",
    visible: true,
  },
];

export const visibleProducts = products.filter((p) => p.visible);

/** Estado efectivo: `stock === 0` siempre se muestra como agotado. */
export function effectiveAvailability(p: Product): Availability {
  if (p.stock === 0) return "agotado";
  return p.availability;
}

export const availabilityLabel: Record<Availability, string> = {
  disponible: "Disponible",
  agotado: "Agotado",
  proximamente: "Próximamente",
  consultar: "Consultar disponibilidad",
};

/** Paquetes promocionales: se descuentan automáticamente en el pedido cuando se juntan las botellas. */
export interface Deal {
  id: string;
  title: string;
  items: { id: string; qty: number }[];
  price: number;
}

export const bundles: Deal[] = [
  { id: "3-cristalino", title: "3 × 1800 Cristalino", items: [{ id: "1800-cristalino", qty: 3 }], price: 2500 },
  { id: "cristalino-dj70", title: "1800 Cristalino + Don Julio 70", items: [{ id: "1800-cristalino", qty: 1 }, { id: "don-julio-70", qty: 1 }], price: 1750 },
  { id: "cristalino-djblanco", title: "1800 Cristalino + Don Julio Blanco", items: [{ id: "1800-cristalino", qty: 1 }, { id: "don-julio-blanco", qty: 1 }], price: 1450 },
  { id: "cristalino-dobel", title: "1800 Cristalino + Maestro Dobel", items: [{ id: "1800-cristalino", qty: 1 }, { id: "maestro-dobel", qty: 1 }], price: 1700 },
];

/** Todas las promos: las de "2 por" de cada botella más los paquetes. */
export function allDeals(list: Product[] = products): Deal[] {
  const single: Deal[] = list
    .filter((p) => p.promo)
    .map((p) => ({ id: `${p.promo!.qty}-${p.id}`, title: `${p.promo!.qty} × ${p.name}`, items: [{ id: p.id, qty: p.promo!.qty }], price: p.promo!.price }));
  return [...single, ...bundles];
}

/** Ahorro frente a comprar sueltas (0 si falta algún precio). */
export function dealSaving(d: Deal, list: Product[] = products): number {
  let sum = 0;
  for (const it of d.items) {
    const p = list.find((x) => x.id === it.id);
    if (!p || p.price == null) return 0;
    sum += p.price * it.qty;
  }
  return Math.max(0, sum - d.price);
}
