import type { Product } from "@/config/products";
import { priceParts } from "@/lib/format";

const sizes = {
  md: "text-2xl",
  lg: "text-3xl",
  xl: "text-5xl",
} as const;

export function Price({ product, size = "md" }: { product: Product; size?: keyof typeof sizes }) {
  const parts = priceParts(product);
  if (!parts) {
    return <span className={`font-display italic text-gold ${size === "xl" ? "text-3xl" : "text-xl"}`}>Consultar precio</span>;
  }
  return (
    <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
      <span className={`font-display tabular-nums text-white ${sizes[size]}`}>{parts.amount}</span>
      <span className="text-[10px] font-medium tracking-[0.2em] text-gold">{parts.suffix}</span>
    </span>
  );
}
