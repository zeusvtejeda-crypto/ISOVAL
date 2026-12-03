import Image from "next/image";
import { Camera, Building2, Gift, PenLine } from "lucide-react";
import { site } from "@/config/site";

/** Foto real si hay `src`; si no, espacio preparado (no se fabrican fotos). */
export const emblems = { gift: Gift, pen: PenLine, building: Building2 };
export default function ImageSlot({ pos, emblem, src, alt, hint, className = "", priority = false, sizes = "(max-width:768px) 100vw, 50vw", rounded = "rounded-[28px]" }:
  { pos?: string; emblem?: keyof typeof emblems; src: string | null; alt: string; hint: string; className?: string; priority?: boolean; sizes?: string; rounded?: string }) {
  return (
    <div className={`relative overflow-hidden ${rounded} ${src ? "" : "slot"} ${className}`} role={src ? undefined : "img"} aria-label={src ? undefined : `Espacio para fotografía: ${alt}`}>
      {src ? (
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" style={pos ? { objectPosition: pos } : undefined} />
      ) : emblem ? (
        <div className="absolute inset-0 grid place-items-center" aria-hidden>
          <div className="absolute h-[70%] w-[70%] rounded-full" style={{ background: "radial-gradient(circle, rgba(197,164,119,.22), transparent 65%)" }} />
          <div className="relative grid h-28 w-28 place-items-center rounded-full border border-gold/40 text-gold">{(() => { const I = emblems[emblem]; return <I strokeWidth={1} className="h-12 w-12" />; })()}</div>
        </div>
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
