import { availabilityLabel, effectiveAvailability, type Product } from "@/config/products";

const dot: Record<string, string> = {
  disponible: "bg-emerald-400 shadow-[0_0_10px_#34d399]",
  agotado: "bg-rose-400/80",
  proximamente: "bg-sky-300 shadow-[0_0_10px_#7dd3fc]",
  consultar: "bg-[#d8c08a] shadow-[0_0_10px_#d8c08a]",
};

export function AvailabilityBadge({ product }: { product: Product }) {
  const a = effectiveAvailability(product);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] tracking-wide text-white/75">
      <span className={`h-1.5 w-1.5 rounded-full ${dot[a]}`} aria-hidden />
      {availabilityLabel[a]}
    </span>
  );
}
