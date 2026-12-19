"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToId } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

const frames = [
  { src: "/fotos/brownies-caja-madera.webp", alt: "Caja de madera de brownies cerrada, con moño" },
  { src: "/fotos/brownies-tapa-abierta.webp", alt: "Caja de madera con la tapa abriéndose" },
  { src: "/fotos/brownies-caja-abierta.webp", alt: "Caja de madera abierta con brownies empacados uno por uno" },
];
const steps = ["Cerrada, con su moño", "La tapa se abre", "Brownies empacados uno por uno"];

/** Escena 4 · El regalo: apertura progresiva con las 3 fotos reales de la caja (sticky + scrub; el scroll nunca se bloquea). */
export default function BoxOpen() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 } });
      tl.fromTo("[data-f='1']", { opacity: 0 }, { opacity: 1, duration: 1 }, 0.5)
        .fromTo("[data-f='2']", { opacity: 0 }, { opacity: 1, duration: 1 }, 1.7)
        .fromTo("[data-box]", { scale: 1 }, { scale: 1.08, duration: 3.2 }, 0)
        .fromTo("[data-step='0']", { opacity: 1 }, { opacity: 0.72, duration: 0.72 }, 0.72)
        .fromTo("[data-step='1']", { opacity: 0.72 }, { opacity: 1, duration: 0.72 }, 0.8)
        .to("[data-step='1']", { opacity: 0.72, duration: 0.72 }, 1.9)
        .fromTo("[data-step='2']", { opacity: 0.72 }, { opacity: 1, duration: 0.72 }, 2.1);
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="regalo" ref={ref} data-theme="dark" className="relative h-[240svh] motion-reduce:h-auto" aria-labelledby="regalo-h">
      <div className="sticky top-0 grid h-[100svh] items-center gap-6 overflow-hidden px-5 py-16 motion-reduce:static motion-reduce:h-auto md:grid-cols-[1fr_1.2fr] md:gap-12 md:px-12">
        <div className="relative z-10 mx-auto w-full max-w-md md:max-w-none">
          <p className="eyebrow mb-4">El regalo</p>
          <h2 id="regalo-h" className="display text-[clamp(2rem,5.5vw,4.5rem)] uppercase">Abre la caja. <span className="italic text-gold">Empieza el antojo.</span></h2>
          <ol className="mt-6 space-y-2 text-sm md:text-base">
            {steps.map((s, i) => <li key={s} data-step={i} className="flex items-center gap-3 motion-reduce:!opacity-100" style={{ opacity: i === 0 ? 1 : 0.72 }}><span className="text-gold">0{i + 1}</span>{s}</li>)}
          </ol>
          <button onClick={() => scrollToId("catalogo")} className="btn btn-gold mt-8" data-cursor>Ver presentaciones</button>
        </div>
        <div data-box data-skew className="frame relative mx-auto aspect-[4/3] w-full max-w-[760px] overflow-hidden rounded-[20px] md:rounded-[28px]">
          {frames.map((f, i) => (
            <Image key={f.src} data-f={i} src={f.src} alt={f.alt} fill sizes="(max-width:768px) 92vw, 56vw" className="object-cover motion-reduce:hidden" style={{ objectPosition: "50% 55%", opacity: i === 0 ? 1 : 0 }} />
          ))}
          <Image src={frames[2].src} alt={frames[2].alt} fill sizes="(max-width:768px) 92vw, 56vw" className="hidden object-cover motion-reduce:block" style={{ objectPosition: "50% 55%" }} />
        </div>
      </div>
    </section>
  );
}
