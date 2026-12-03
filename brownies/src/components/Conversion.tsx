"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/config/site";
import { useCart } from "@/lib/cart";
import ImageSlot from "./ImageSlot";
import Magnetic from "./Magnetic";
import Split from "./Split";

gsap.registerPlugin(ScrollTrigger);

export default function Conversion() {
  const ref = useRef<HTMLElement>(null);
  const { setOpen } = useCart();
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-conv-img]", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from("[data-conv-title] [data-w]", { yPercent: 115, duration: 1.3, stagger: 0.08, ease: "fluid", scrollTrigger: { trigger: ref.current, start: "top 60%" } });
      gsap.from("[data-conv-cta]", { scale: 0.7, opacity: 0, duration: 1.2, ease: "elastic.out(1,.6)", scrollTrigger: { trigger: "[data-conv-cta]", start: "top 90%" } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="ordenar" ref={ref} data-theme="dark" className="relative grid min-h-[100svh] place-items-center overflow-hidden px-5 py-32 text-center">
      <div data-conv-img className="absolute inset-0 opacity-60"><ImageSlot src={site.images.conversion} alt="Brownies para regalar" hint="/fotos/conversion.jpg" rounded="rounded-none" className="h-full w-full" sizes="100vw" /></div>
      <div className="absolute inset-0 bg-gradient-to-b from-espresso via-espresso/60 to-espresso" />
      <div className="relative z-10 max-w-5xl">
        <p className="eyebrow mb-6">Escena V</p>
        <h2 data-conv-title className="display text-[clamp(2.6rem,8.5vw,8rem)] uppercase" aria-label="Haz que tu próximo regalo sea inolvidable.">
          <Split text="HAZ QUE TU PRÓXIMO" as="span" className="block" /><Split text="REGALO SEA" as="span" className="block" /><Split text="INOLVIDABLE." as="span" className="block italic text-gold" />
        </h2>
        <div data-conv-cta className="mt-12"><Magnetic strength={0.4}><button onClick={() => setOpen(true)} className="btn btn-gold !px-12 !py-6 text-sm" data-cursor>Ordenar ahora</button></Magnetic></div>
      </div>
    </section>
  );
}
