import Image from "next/image";
import type { Product } from "@/config/products";

/**
 * Fotografía oficial del producto, o una silueta genérica marcada como pendiente.
 * Coloca la foto en /public/products y define `image` en src/config/products.ts.
 */
export function BottleArt({ product, sizes, priority, eager }: { product: Product; sizes: string; priority?: boolean; eager?: boolean }) {
  if (product.image) {
    return (
      <Image
        src={product.image}
        alt={product.name}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : eager ? "eager" : "lazy"}
        className="object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.65)]"
      />
    );
  }
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-end" role="img" aria-label={`${product.name} — fotografía pendiente`}>
      <Silhouette shape={product.shape} accent={product.ambience.key} />
      <span className="absolute bottom-1 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-white/45 backdrop-blur">
        Foto oficial pendiente
      </span>
    </div>
  );
}

const PATHS: Record<Product["shape"], string> = {
  tall: "M44 18h12v14h-1v26c0 6 9 10 9 18v104c0 4-3 6-6 6H42c-3 0-6-2-6-6V76c0-8 9-12 9-18V32h-1z",
  slim: "M44 16h12v16h-1v28c0 5 8 9 8 16v106c0 4-3 6-6 6H43c-3 0-6-2-6-6V76c0-7 8-11 8-16V32h-1z",
  classic: "M44 22h12v12h-1v24c0 6 12 10 12 18v104c0 4-3 6-6 6H39c-3 0-6-2-6-6V76c0-8 12-12 12-18V34h-1z",
  squat: "M41 30h18v22h-3v14c0 5 16 8 16 16v96c0 5-4 8-8 8H36c-4 0-8-3-8-8V82c0-8 16-11 16-16V52h-3z",
  facet: "M43 26h14v18h-2v16l15 12v104l-6 8H36l-6-8V72l15-12V44h-2z",
};

function Silhouette({ shape, accent }: { shape: Product["shape"]; accent: string }) {
  const id = `g-${shape}`;
  return (
    <svg viewBox="0 0 100 200" className="h-full w-auto" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".78" stopColor={accent} stopOpacity=".18" />
          <stop offset=".9" stopColor="#fff" stopOpacity=".4" />
          <stop offset="1" stopColor="#fff" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <path d={PATHS[shape]} fill={`url(#${id})`} stroke="rgba(255,255,255,.35)" strokeWidth=".6" />
    </svg>
  );
}
