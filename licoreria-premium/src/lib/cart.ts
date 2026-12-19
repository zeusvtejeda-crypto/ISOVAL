import { allDeals, dealSaving, type Deal, type Product } from "@/config/products";
import { money } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

export type Cart = Record<string, number>; // id → cantidad

export interface Priced {
  lines: { p: Product; qty: number; list: number | null }[];
  applied: { deal: Deal; times: number; save: number }[];
  subtotal: number;
  saved: number;
  total: number;
}

/** Calcula el pedido aplicando, de mayor a menor ahorro, las promos que se completen. */
export function priceCart(cart: Cart, products: Product[]): Priced {
  const lines = products.filter((p) => cart[p.id] > 0).map((p) => ({ p, qty: cart[p.id], list: p.price == null ? null : p.price * cart[p.id] }));
  const subtotal = lines.reduce((s, l) => s + (l.list ?? 0), 0);
  const rem: Record<string, number> = { ...cart };
  const deals = allDeals(products).map((d) => ({ d, s: dealSaving(d, products) })).filter((x) => x.s > 0);
  const applied: Priced["applied"] = [];
  for (;;) {
    let best: { d: Deal; s: number } | null = null;
    for (const x of deals) if (x.d.items.every((i) => (rem[i.id] ?? 0) >= i.qty) && (!best || x.s > best.s)) best = x;
    if (!best) break;
    for (const i of best.d.items) rem[i.id] -= i.qty;
    const prev = applied.find((a) => a.deal.id === best!.d.id);
    if (prev) { prev.times++; prev.save += best.s; } else applied.push({ deal: best.d, times: 1, save: best.s });
  }
  const saved = applied.reduce((s, a) => s + a.save, 0);
  return { lines, applied, subtotal, saved, total: subtotal - saved };
}

/** Un solo mensaje de WhatsApp con el pedido completo (sin pago en línea). */
export function cartWhatsappLink(cart: Cart, products: Product[]): string {
  const r = priceCart(cart, products);
  const items = r.lines.map(({ p, qty, list }) => `• ${qty} × ${p.name}${p.presentation ? ` (${p.presentation})` : ""}${list != null ? ` — ${money(list)}` : " — precio por confirmar"}`).join("\n");
  const promos = r.applied.length ? `\nPromos aplicadas:\n${r.applied.map((a) => `• ${a.times > 1 ? `${a.times} × ` : ""}${a.deal.title} (ahorro ${money(a.save)})`).join("\n")}\n` : "";
  return whatsappLink(`Hola, quiero hacer este pedido:\n${items}\n${promos}\nTotal estimado: ${money(r.total)} MXN\nZona de entrega: \n\n¿Me confirman disponibilidad y costo de envío?`);
}
