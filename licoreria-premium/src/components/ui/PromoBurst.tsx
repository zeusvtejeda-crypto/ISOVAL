import type { Product } from "@/config/products";
import { promoInfo } from "@/lib/format";

/**
 * Estallido rojo estilo cómic con la promo por volumen ("¡2 x $1,250!").
 * `burst` = estrella; `tag` = etiqueta inclinada compacta (paneles estrechos).
 */
export function PromoBurst({ product, variant = "burst", size = 96, className = "" }: { product: Product; variant?: "burst" | "tag"; size?: number; className?: string }) {
  const info = promoInfo(product);
  if (!info) return null;
  const label = `Promoción: ${info.qty} por ${info.price}`;

  if (variant === "tag") {
    return (
      <span className={`comic-tag ${className}`}>
        <span className="sr-only">{label}</span>
        <span aria-hidden>¡{info.qty} x {info.price}!</span>
      </span>
    );
  }
  return (
    <div className={`comic-burst-wrap ${className}`} style={{ width: size, height: size }} aria-label={label} role="img">
      <div className="comic-burst">
        <span className="font-comic leading-none" style={{ fontSize: size * 0.2 }} aria-hidden>¡{info.qty} x</span>
        <span className="font-comic leading-none" style={{ fontSize: size * 0.22 }} aria-hidden>{info.price}!</span>
      </div>
    </div>
  );
}
