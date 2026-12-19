"use client";
import { useEffect } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Capa de fluidez global (solo transform; el scroll nunca se bloquea):
 * [data-parallax]  → la imagen interior se desplaza más lento que su marco.
 * [data-sheet]     → la sección sube como una hoja y sus esquinas se aplanan.
 * [data-skew]      → inclinación mínima según la velocidad del scroll.
 */
export default function FluidScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((f) => {
        const img = f.querySelector("img"); if (!img) return;
        gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: 0.8 } });
      });
      gsap.utils.toArray<HTMLElement>("[data-sheet]").forEach((s) => {
        gsap.fromTo(s, { borderTopLeftRadius: 72, borderTopRightRadius: 72 }, { borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: "none", scrollTrigger: { trigger: s, start: "top 100%", end: "top 35%", scrub: 0.6 } });
      });
      if (window.matchMedia("(pointer:fine)").matches) {
        const skew = gsap.quickTo("[data-skew]", "skewY", { duration: 0.5, ease: "fluid" });
        ScrollTrigger.create({ onUpdate: (self) => skew(gsap.utils.clamp(-2, 2, self.getVelocity() / -700)) });
      }
    });
    return () => mm.revert();
  }, []);
  return null;
}
