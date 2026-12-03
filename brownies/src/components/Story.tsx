"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/config/site";

gsap.registerPlugin(ScrollTrigger);

/** Cada escena entra con una máscara distinta (todas sobre fotografías reales, sin generar nada). */
const masks = [
  "inset(0 0 100% 0)",                       // cortina desde arriba
  "circle(0% at 50% 55%)",                   // iris
  "inset(0 100% 0 0)",                       // barrido lateral
  "polygon(0 0, 0 0, 0 100%, 0 100%)",       // diagonal
  "inset(50% 0 50% 0)",                      // apertura horizontal
  "circle(0% at 20% 80%)",                   // iris desde la esquina
];
const shown = (m: string) => m.startsWith("circle") ? "circle(150% at 50% 50%)" : m.startsWith("polygon") ? "polygon(0 0, 150% 0, 150% 100%, 0 100%)" : "inset(0 0 0 0)";

export function SceneCine() {
  const ref = useRef<HTMLElement>(null);
  const seq = site.images.sequence;

  useEffect(() => {
    if (!seq.length) return;
    const el = ref.current!, mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const mobile = window.innerWidth < 768;
      const layers = gsap.utils.toArray<HTMLElement>("[data-layer]");
      const caps = gsap.utils.toArray<HTMLElement>("[data-cap]");
      layers.forEach((l, i) => { gsap.set(l, i === 0 ? { clipPath: "inset(0 0 0 0)" } : { clipPath: masks[(i - 1) % masks.length] }); gsap.set(l.querySelector("[data-ph]"), { scale: i === 0 ? 1.18 : 1.3 }); });
      gsap.set(caps, { opacity: 0, y: 30 }); gsap.set(caps[0], { opacity: 1, y: 0 });
      const step = 1;
      const tl = gsap.timeline({ defaults: { ease: "inout" }, scrollTrigger: { trigger: el, start: "top top", end: `+=${seq.length * (mobile ? 55 : 70)}%`, pin: true, scrub: 0.9, anticipatePin: 1 } });
      tl.to(layers[0].querySelector("[data-ph]"), { scale: 1.02, duration: step, ease: "none" }, 0);   // empuje continuo de cámara
      layers.forEach((l, i) => {
        if (i === 0) return;
        const t = (i - 1) * step + 0.35;
        tl.to(l, { clipPath: shown(masks[(i - 1) % masks.length]), duration: 0.9 }, t)
          .to(l.querySelector("[data-ph]"), { scale: 1.02, duration: step + 0.9, ease: "none" }, t)   // profundidad: la foto nueva se asienta
          .to(layers[i - 1].querySelector("[data-ph]"), { scale: "+=0.08", duration: 0.9, ease: "none" }, t)
          .to(caps[i - 1], { opacity: 0, y: -30, duration: 0.3 }, t)
          .fromTo(caps[i], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, t + 0.55);
      });
      tl.to({}, { duration: 0.5 });
      gsap.fromTo("[data-frame]", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "fluid", scrollTrigger: { trigger: el, start: "top 75%", end: "bottom top" } });
    });
    return () => mm.revert();
  }, [seq]);

  if (!seq.length) return null;
  return (
    <section id="historia" ref={ref} data-theme="dark" className="cine relative h-[100svh] overflow-hidden bg-black">
      <div className="absolute inset-0">
        {seq.map((s, i) => (
          <div key={s.src} data-layer className="absolute inset-0" style={{ zIndex: i }}>
            <div data-ph className="absolute inset-0 will-change-transform">
              <Image src={s.src} alt={`${s.text} Fotografía real de la caja de brownies`} fill sizes="100vw" priority={i === 0} className="object-cover" style={{ objectPosition: s.pos }} />
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20" style={{ background: "linear-gradient(to top, rgba(0,0,0,.88) 0%, rgba(0,0,0,.35) 38%, transparent 62%), radial-gradient(90% 90% at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
      <div data-frame aria-hidden className="frame pointer-events-none absolute inset-3 z-20 md:inset-6" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-28 md:px-14 md:pb-16">
        <div className="relative h-32 w-full max-w-3xl md:h-40">
          {seq.map((s, i) => (
            <div key={i} data-cap className="cine-cap absolute inset-0">
              <p className="eyebrow mb-3">{s.kicker}</p>
              <p className="display text-[clamp(2rem,5vw,4.2rem)] leading-[1.02]">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
