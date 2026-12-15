"use client";
import { Cake, Coffee, Gift, Heart, PartyPopper, Briefcase } from "lucide-react";
import { site } from "@/config/site";
import { useOccasion } from "@/lib/occasion";
import { scrollToId } from "@/lib/scroll";

const icons = { regalar: Gift, compartir: Coffee, consentirte: Heart, cumpleanos: Cake, eventos: PartyPopper, empresariales: Briefcase } as const;

export default function Occasions() {
  const { setOccasion } = useOccasion();
  return (
    <section id="ocasiones" data-theme="wood" className="wood px-5 py-14 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1300px]">
        <p className="eyebrow">Ocasiones</p>
        <h2 className="display mb-3 mt-3 text-[clamp(2rem,5.5vw,4.5rem)] uppercase">¿Para qué ocasión <span className="italic text-gold">los necesitas?</span></h2>
        <p className="mb-8 max-w-xl text-sm opacity-70">Elige una y te mostramos las cajas que mejor van.</p>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {site.occasions.map((o) => { const I = icons[o.id as keyof typeof icons] ?? Gift; return (
            <li key={o.id}>
              <button onClick={() => { setOccasion(o.id); setTimeout(() => scrollToId("catalogo"), 50); }} className="glass glass-light frame group flex h-full w-full flex-col items-start gap-3 rounded-[24px] p-5 text-left transition hover:-translate-y-1 md:p-7" data-cursor>
                <I size={26} strokeWidth={1.2} className="text-gold" aria-hidden />
                <span className="display text-2xl md:text-3xl">{o.label}</span>
                <span className="text-xs opacity-70 md:text-sm">{o.note}</span>
              </button>
            </li>); })}
        </ul>
      </div>
    </section>
  );
}
