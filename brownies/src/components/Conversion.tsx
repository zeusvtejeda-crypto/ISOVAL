"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCart } from "@/lib/cart";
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
      gsap.from("[data-conv-title] [data-w]", { yPercent: 35, opacity: 0, filter: "blur(10px)", duration: 1.7, stagger: 0.1, ease: "silk", scrollTrigger: { trigger: ref.current, start: "top 60%", end: "bottom top" } });
      gsap.from("[data-conv-cta]", { scale: 0.7, opacity: 0, duration: 1.2, ease: "elastic.out(1,.6)", scrollTrigger: { trigger: "[data-conv-cta]", start: "top 90%", end: "bottom top" } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="ordenar" ref={ref} data-theme="dark" className="wood relative grid place-items-center overflow-hidden px-5 py-16 md:py-24 text-center">
      <div data-conv-img className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(201,164,92,.28), transparent 70%)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-espresso via-espresso/60 to-espresso" />
      <div className="relative z-10 max-w-5xl">
        <p className="eyebrow mb-6">Pedido</p>
        <h2 data-conv-title className="display text-[clamp(1.8rem,6.5vw,6rem)] uppercase" aria-label="Hay detalles que se olvidan y otros que se disfrutan hasta el último bocado.">
          <Split text="HAY DETALLES QUE SE OLVIDAN" as="span" className="block" /><Split text="Y OTROS QUE SE DISFRUTAN" as="span" className="block" /><Split text="HASTA EL ÚLTIMO BOCADO." as="span" className="block italic text-gold" />
        </h2>
        <div data-conv-cta className="mt-8"><Magnetic strength={0.4}><button onClick={() => setOpen(true)} className="btn btn-gold !px-12 !py-6 text-sm" data-cursor>Hacer mi pedido</button></Magnetic></div>
      </div>
    </section>
  );
}
