import type { Product } from "@/config/products";
import { money } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

export type Cart = Record<string, number>; // id → cantidad

/** Subtotal de una línea aplicando la promo por volumen cuando alcanza la cantidad. */
export function lineTotal(p: Product, qty: number): number | null {
  if (p.price == null) return null;
  if (p.promo && qty >= p.promo.qty) {
    const packs = Math.floor(qty / p.promo.qty);
    return packs * p.promo.price + (qty - packs * p.promo.qty) * p.price;
  }
  return p.price * qty;
}

export function cartLines(cart: Cart, products: Product[]) {
  return products.filter((p) => cart[p.id] > 0).map((p) => ({ p, qty: cart[p.id], total: lineTotal(p, cart[p.id]) }));
}

/** Un solo mensaje de WhatsApp con el pedido completo (sin pago en línea). */
export function cartWhatsappLink(cart: Cart, products: Product[]): string {
  const lines = cartLines(cart, products);
  const sum = lines.reduce((s, l) => s + (l.total ?? 0), 0);
  const body = lines
    .map(({ p, qty, total }) => `• ${qty} × ${p.name}${p.presentation ? ` (${p.presentation})` : ""}${total != null ? ` — ${money(total)}` : " — precio por confirmar"}`)
    .join("\n");
  return whatsappLink(
    `Hola, quiero hacer este pedido:\n${body}\n\nTotal estimado: ${money(sum)} MXN\nZona de entrega: \n\n¿Me confirman disponibilidad y costo de envío?`,
  );
}
