import { siteConfig } from "@/config/site";
import type { Product } from "@/config/products";

export function whatsappLink(message: string, number: string = siteConfig.whatsappNumber): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function productMessage(p: Product): string {
  return p.price == null
    ? `Hola, me gustaría conocer el precio y la disponibilidad del ${p.name}.`
    : `Hola, me interesa conocer la disponibilidad del ${p.name}.`;
}

export function productWhatsappLink(p: Product): string {
  return whatsappLink(productMessage(p), p.contactNumber ?? siteConfig.whatsappNumber);
}
