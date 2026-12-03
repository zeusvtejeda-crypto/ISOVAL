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

export const money = (n: number) => mxn.format(n);

/** Datos de la promo por volumen (ahorro calculado contra el precio unitario). */
export function promoInfo(p: Product): { qty: number; price: string; save: string | null } | null {
  if (!p.promo) return null;
  const save = p.price != null ? p.price * p.promo.qty - p.promo.price : 0;
  return { qty: p.promo.qty, price: mxn.format(p.promo.price), save: save > 0 ? mxn.format(save) : null };
}
