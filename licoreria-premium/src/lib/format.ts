import { siteConfig } from "@/config/site";
import type { Product } from "@/config/products";

const mxn = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
});

export function formatPrice(p: Product): string {
  return p.price == null ? "Consultar precio" : `${mxn.format(p.price)} ${siteConfig.currency}`;
}

/** Sólo la cifra (para tipografía grande). */
export function priceParts(p: Product): { amount: string; suffix: string } | null {
  if (p.price == null) return null;
  return { amount: mxn.format(p.price), suffix: siteConfig.currency };
}
