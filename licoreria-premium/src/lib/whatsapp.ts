import { siteConfig } from "@/config/site";
import type { Product } from "@/config/products";
import { promoInfo } from "@/lib/format";

/** Marca al final de cada mensaje para saber que el cliente llegó desde la página. */
export const SOURCE_TAG = "📲 Mensaje enviado desde reservaagave.com";

export function whatsappLink(message: string, number: string = siteConfig.whatsappNumber): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(`${message}\n\n${SOURCE_TAG}`)}`;
}

export function productMessage(p: Product): string {
  return p.price == null
    ? `Hola, me gustaría conocer el precio y la disponibilidad del ${p.name}.`
    : `Hola, me interesa conocer la disponibilidad del ${p.name}.`;
}

export function promoWhatsappLink(p: Product): string {
  const info = promoInfo(p);
  const msg = info
    ? `Hola, quiero la promo de ${info.qty} ${p.name} por ${info.price}. ¿Tienen disponibilidad?`
    : productMessage(p);
  return whatsappLink(msg, p.contactNumber ?? siteConfig.whatsappNumber);
}

export function productWhatsappLink(p: Product): string {
  return whatsappLink(productMessage(p), p.contactNumber ?? siteConfig.whatsappNumber);
}
