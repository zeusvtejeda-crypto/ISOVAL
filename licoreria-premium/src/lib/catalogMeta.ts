import { effectiveAvailability, type Availability, type Product } from "@/config/products";

/**
 * Atributos de filtrado (marca, tipo). Se derivan de datos ya publicados;
 * para una botella nueva basta con agregar su `id` aquí (si no, se infiere del nombre).
 */
const META: Record<string, { brand: string; kind: string }> = {
  "1800-cristalino": { brand: "1800", kind: "Cristalino" },
  "1800-reposado": { brand: "1800", kind: "Reposado" },
  "1800-blanco": { brand: "1800", kind: "Blanco" },
  "don-julio-70": { brand: "Don Julio", kind: "Cristalino" },
  "don-julio-blanco": { brand: "Don Julio", kind: "Blanco" },
  "herradura-blanco": { brand: "Herradura", kind: "Blanco" },
  "maestro-dobel": { brand: "Maestro Dobel", kind: "Cristalino" },
  "centenario-plata": { brand: "Gran Centenario", kind: "Blanco" },
  "centenario-reposado": { brand: "Gran Centenario", kind: "Reposado" },
  "duo-centenario": { brand: "Gran Centenario", kind: "Dúo" },
};

export function productBrand(p: Product): string {
  return META[p.id]?.brand ?? p.name.split(" ")[0];
}

export function productKind(p: Product): string {
  const m = META[p.id]?.kind;
  if (m) return m;
  if (/cristalino/i.test(p.note)) return "Cristalino";
  if (/reposado/i.test(p.note)) return "Reposado";
  if (/añejo/i.test(p.note)) return "Añejo";
  return "Blanco";
}

export const PRICE_BANDS = [
  { id: "p1", label: "Hasta $700", test: (n: number) => n <= 700 },
  { id: "p2", label: "$701 – $900", test: (n: number) => n > 700 && n <= 900 },
  { id: "p3", label: "Más de $900", test: (n: number) => n > 900 },
] as const;

export const AVAILABILITY_OPTIONS: { id: Availability | "todas"; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "disponible", label: "Disponible" },
  { id: "consultar", label: "Por confirmar" },
];

const KIND_ORDER = ["Blanco", "Reposado", "Añejo", "Cristalino", "Dúo"];

export function unique(values: string[], order?: string[]): string[] {
  const set = Array.from(new Set(values));
  return order ? set.sort((a, b) => order.indexOf(a) - order.indexOf(b)) : set.sort((a, b) => a.localeCompare(b, "es"));
}

export const kindsOf = (list: Product[]) => unique(list.map(productKind), KIND_ORDER);
export const brandsOf = (list: Product[]) => unique(list.map(productBrand));
export const presentationsOf = (list: Product[]) => unique(list.map((p) => p.presentation).filter((x): x is string => !!x));

/** Minúsculas y sin acentos para búsqueda tolerante. */
export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export { effectiveAvailability };
