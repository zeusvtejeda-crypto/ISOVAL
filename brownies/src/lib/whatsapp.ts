import { site, productById } from "@/config/site";
import { money } from "./format";

export type Order = { name: string; dedication: string; date: string; delivery: "entrega" | "recoleccion"; address: string; notes: string };
export type Line = { id: string; qty: number; note?: string };

export const hasPhone = () => site.contact.whatsapp.replace(/\D/g, "").length >= 10;
export const waLink = (text: string) => {
  const phone = site.contact.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(`${text}\n(Pedido de Caja)`)}`;
};
const fmtDate = (d: string) => (d ? new Date(d + "T12:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Por acordar");

export function orderMessage(lines: Line[], o: Order) {
  const items = lines.map((l) => {
    const p = productById(l.id);
    if (!p) return "";
    const price = p.price != null ? ` — ${money(p.price * l.qty)}` : "";
    return `• ${l.qty} × ${p.name}${price}${l.note ? `\n   Personalización: ${l.note}` : ""}`;
  });
  const priced = lines.every((l) => productById(l.id)?.price != null);
  const total = priced ? lines.reduce((s, l) => s + (productById(l.id)!.price as number) * l.qty, 0) : null;
  return [
    `Hola, ${site.brand.name} 👋 Quiero hacer un pedido:`,
    "",
    ...items,
    "",
    total != null ? `Total estimado: ${money(total)}` : "Total: por confirmar",
    `Nombre: ${o.name || "—"}`,
    `Fecha deseada: ${fmtDate(o.date)}`,
    `Modalidad: ${o.delivery === "entrega" ? "Entrega a domicilio" : "Recolección"} (sujeta a confirmación)`,
    o.delivery === "entrega" && o.address ? `Dirección: ${o.address}` : "",
    o.dedication ? `Dedicatoria: "${o.dedication}"` : "",
    o.notes ? `Notas: ${o.notes}` : "",
    "",
    "¿Me confirman disponibilidad y costo? ¡Gracias!",
  ].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
}

export type Quote = { interest: string; name: string; company: string; phone: string; qty: string; product: string; date: string; comments: string };
export const quoteMessage = (q: Quote) =>
  [
    `Hola, ${site.brand.name} 👋 ${q.interest || "Solicito cotización por volumen"}:`,
    "",
    `Nombre: ${q.name}`,
    `Empresa: ${q.company}`,
    `Teléfono: ${q.phone}`,
    `Cantidad: ${q.qty}`,
    `Presentación: ${q.product}`,
    `Fecha requerida: ${fmtDate(q.date)}`,
    q.comments ? `Comentarios: ${q.comments}` : "",
  ].filter(Boolean).join("\n");

export const generalMessage = `Hola, ${site.brand.name} 👋 Me gustaría hacer un pedido.`;
