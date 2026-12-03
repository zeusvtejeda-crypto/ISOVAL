import Image from "next/image";
import { Camera } from "lucide-react";
import { site } from "@/config/site";

/** Foto real si hay `src`; si no, espacio preparado (no se fabrican fotos). */
export default function ImageSlot({ src, alt, hint, className = "", priority = false, sizes = "(max-width:768px) 100vw, 50vw", rounded = "rounded-[28px]" }:
  { src: string | null; alt: string; hint: string; className?: string; priority?: boolean; sizes?: string; rounded?: string }) {
  return (
    <div className={`relative overflow-hidden ${rounded} ${src ? "" : "slot"} ${className}`} role={src ? undefined : "img"} aria-label={src ? undefined : `Espacio para fotografía: ${alt}`}>
      {src ? (
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-center p-6">
          <div className="flex flex-col items-center gap-3 text-gold/70">
            <Camera strokeWidth={1} className="h-8 w-8" aria-hidden />
            <span className="eyebrow !text-[.6rem]">Foto real próximamente</span>
            {site.showSlotHints && <code className="text-[.65rem] text-gold/40 break-all">{hint}</code>}
          </div>
        </div>
      )}
    </div>
  );
}
