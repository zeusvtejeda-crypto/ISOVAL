"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/config/site";

gsap.registerPlugin(ScrollTrigger);

/**
 * Secuencia cinematográfica con la fotografía REAL de la caja.
 * Solo se mueve la cámara sobre la foto original (zoom, máscara, profundidad); no se genera ni se sustituye nada.
 * fx/fy: punto focal en % de la foto · s: zoom (limitado para no perder nitidez).
 */
const beats = [
  { fx: 0.5, fy: 0.62, s: 1.35, kicker: "I · La caja", text: "Madera clara con tapa abatible." },
  { fx: 0.5, fy: 0.46, s: 1.85, kicker: "II · El brownie", text: "Cuadrado, con cobertura brillante de chocolate." },
  { fx: 0.3, fy: 0.54, s: 2.0, kicker: "III · Acabado", text: "Cobertura con pequeños trocitos." },
  { fx: 0.5, fy: 0.45, s: 2.0, kicker: "IV · Acabado", text: "Decoración de líneas blancas." },
  { fx: 0.62, fy: 0.8, s: 1.6, kicker: "V · El detalle", text: "Papel natural. Apariencia artesanal." },
  { fx: 0.5, fy: 0.5, s: 1, kicker: "VI · La presentación", text: "Un regalo cuidadosamente presentado." },
];

export function SceneCine() {
  const ref = useRef<HTMLElement>(null);
  const src = site.images.cine, last = site.images.final;

  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const mobile = window.innerWidth < 768;
      const img = el.querySelector<HTMLElement>("[data-cam]")!;
      const place = (b: (typeof beats)[number]) => ({ xPercent: (0.5 - b.fx) * 100 * b.s, yPercent: (0.5 - b.fy) * 100 * b.s, scale: b.s });
      gsap.set(img, { transformOrigin: "50% 50%", ...place(beats[0]) });
      gsap.set("[data-cap]", { opacity: 0, y: 30 });
      gsap.set("[data-cap='0']", { opacity: 1, y: 0 });
      gsap.set("[data-final]", { clipPath: "circle(0% at 50% 50%)", scale: 1.15 });
      const tl = gsap.timeline({ defaults: { ease: "inout" }, scrollTrigger: { trigger: el, start: "top top", end: mobile ? "+=260%" : "+=340%", pin: true, scrub: 0.9, anticipatePin: 1 } });
      beats.forEach((b, i) => {
        if (i === 0) return;
        const t = (i - 1) * 1;
        tl.to(img, { ...place(b), duration: 1 }, t)
          .to(`[data-cap='${i - 1}']`, { opacity: 0, y: -30, duration: 0.35 }, t)
          .fromTo(`[data-cap='${i}']`, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, t + 0.5);
        // máscara de profundidad: el vignette se cierra en los acercamientos
        tl.to("[data-vig]", { opacity: b.s > 1.5 ? 0.85 : 0.35, duration: 1 }, t);
      });
      if (last) {
        const t = beats.length - 1;
        // transición cinematográfica entre dos fotografías auténticas: máscara circular
        tl.to("[data-final]", { clipPath: "circle(75% at 50% 50%)", scale: 1, duration: 1.2 }, t)
          .to("[data-cap]", { opacity: 0, duration: 0.3 }, t)
          .fromTo("[data-cap-final]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, t + 0.8)
          .to({}, { duration: 0.4 });
      }
      gsap.fromTo("[data-frame]", { scale: 0.88, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4, ease: "fluid", scrollTrigger: { trigger: el, start: "top 75%", end: "bottom top" } });
    });
    return () => mm.revert();
  }, [last]);

  if (!src) return null;
  return (
    <section id="historia" ref={ref} data-theme="dark" className="cine relative h-[100svh] overflow-hidden">
      <div className="absolute inset-0 grid place-items-center">
        <div data-frame className="relative aspect-square h-[min(100svh,100vw)] w-[min(100svh,100vw)] overflow-hidden md:h-[92svh] md:w-[92svh] md:rounded-[28px]">
          <div data-cam className="absolute inset-0 will-change-transform">
            <Image src={src} alt="Caja de madera natural con brownies artesanales" fill sizes="(max-width:768px) 100vw, 92vh" className="object-cover" />
          </div>
          {last && (
            <div data-final className="absolute inset-0 will-change-transform">
              <Image src={last} alt="Caja con brownies artesanales" fill sizes="(max-width:768px) 100vw, 92vh" className="object-cover" />
            </div>
          )}
          <div data-vig aria-hidden className="pointer-events-none absolute inset-0 opacity-35" style={{ background: "radial-gradient(70% 70% at 50% 50%, transparent 40%, rgba(10,10,10,.9) 100%)" }} />
          <div aria-hidden className="frame pointer-events-none absolute inset-0" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/70 to-transparent px-5 pb-28 pt-24 md:inset-y-0 md:left-0 md:right-auto md:flex md:w-[34vw] md:items-center md:bg-gradient-to-r md:px-12 md:pb-0 md:pt-0">
        <div className="relative h-28 w-full md:h-44">
          {beats.map((b, i) => (
            <div key={i} data-cap={i} className="cine-cap absolute inset-0">
              <p className="eyebrow mb-3">{b.kicker}</p>
              <p className="display text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.02]">{b.text}</p>
            </div>
          ))}
          {last && <div data-cap-final className="cine-cap absolute inset-0 opacity-0"><p className="eyebrow mb-3">VII · Listo para regalar</p><p className="display text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.02]">Hecho a mano, en Tepic.</p></div>}
        </div>
      </div>
    </section>
  );
}
