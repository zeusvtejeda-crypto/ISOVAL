"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/config/site";
import Tilt from "./Tilt";

gsap.registerPlugin(ScrollTrigger);

/** Collage corto de fotos reales: se entiende el producto de un vistazo, sin tramos de scroll fijos. */
export function SceneCine() {
  const ref = useRef<HTMLElement>(null);
  const items = site.images.collage;
  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-tile]", { clipPath: "inset(0 50% 0 50%)", opacity: 0, duration: 1.8, stagger: 0.2, ease: "silk", scrollTrigger: { trigger: el, start: "top 85%", end: "bottom top" } });
      gsap.from("[data-tile] img", { scale: 1.18, duration: 2.4, stagger: 0.2, ease: "silk", scrollTrigger: { trigger: el, start: "top 85%", end: "bottom top" } });
    });
    return () => mm.revert();
  }, []);
  if (!items.length) return null;
  const two = items.length === 2;
  const cls = two ? ["col-span-2 aspect-[4/3] md:col-span-1 md:aspect-auto", "col-span-2 aspect-[4/3] md:col-span-1 md:aspect-auto"] : ["col-span-2 aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto", "aspect-square md:aspect-auto", "aspect-square md:aspect-auto"];
  return (
    <section id="historia" ref={ref} data-theme="wood" className="wood px-4 py-10 md:px-12 md:py-16">
      <div className="mx-auto max-w-[1300px]">
        <h2 className="display mb-6 text-[clamp(2rem,5vw,4rem)] uppercase md:mb-8">Hechos a mano. <span className="italic text-gold">Listos para regalar.</span></h2>
        <div className={`grid grid-cols-2 gap-3 md:gap-4 ${two ? "md:h-[62svh] md:grid-cols-2" : "md:h-[78svh] md:grid-cols-3 md:grid-rows-2"}`}>
          {items.map((it, i) => (
            <Tilt key={it.src} max={4} className={`${cls[i] ?? ""}`}>
              <figure data-tile data-parallax data-skew className="frame group relative h-full w-full overflow-hidden rounded-[20px] md:rounded-[28px]">
                <Image src={it.src} alt={`${it.text}. Fotografía real`} fill sizes="(max-width:768px) 100vw, 40vw" className="object-cover transition-transform duration-700 group-hover:scale-105 !h-[116%] !-top-[8%]" style={{ objectPosition: it.pos }} priority={i === 0} />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10 text-[.7rem] uppercase tracking-[.18em] md:p-5 md:text-xs">{it.text}</figcaption>
              </figure>
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  );
}
