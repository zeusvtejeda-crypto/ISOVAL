"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { site } from "@/config/site";
import { finishIntro, introDone } from "@/lib/intro";

const assets = [...Object.values(site.images).flat()].filter((s): s is string => typeof s === "string");

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("intro-seen") === "1";
    const done = () => { sessionStorage.setItem("intro-seen", "1"); document.body.style.overflow = ""; setGone(true); finishIntro(); };
    if (introDone()) { setGone(true); return; }
    if (reduced || seen) { // alternativa accesible / visitas repetidas: sin retraso
      gsap.to(el, { opacity: 0, duration: reduced ? 0.01 : 0.4, onComplete: done }); return;
    }
    // Intro breve (≈0.9 s): no bloquea el scroll ni espera imágenes; el hero ya está visible debajo.
    const letters = el.querySelectorAll("[data-letter]");
    let finished = false;
    const out = () => { if (finished) return; finished = true; gsap.to(el, { opacity: 0, duration: 0.35, ease: "power2.out", onComplete: done }); };
    gsap.timeline({ onComplete: () => setTimeout(out, 120) })
      .fromTo(letters, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.025, ease: "silk" })
      .fromTo("[data-claim]", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.2);
    const safety = setTimeout(out, 1800);
    skip.current = out;
    return () => { clearTimeout(safety); document.body.style.overflow = ""; };
  }, []);

  if (gone) return null;
  const name = site.brand.name;
  return (
    <div ref={root} className="fixed inset-0 z-[100] text-warm" role="status" aria-live="polite" aria-label={`Cargando ${name}`}>
      <div data-top className="absolute inset-x-0 top-0 h-1/2 bg-espresso" />
      <div data-bot className="absolute inset-x-0 bottom-0 h-1/2 bg-espresso" />
      <div data-content className="absolute inset-0 grid place-items-center">
        <div data-light className="absolute h-[70vmin] w-[70vmin] rounded-full opacity-0" style={{ background: "radial-gradient(circle, rgba(201,164,92,.28), transparent 65%)" }} />
        <div data-product className="absolute h-[44vmin] w-[34vmin] max-md:h-[40vh] max-md:w-[62vw]" style={{ clipPath: "inset(50% 50% 50% 50% round 28px)", transform: "scale(.9)" }}>
          <div data-product-inner className="h-full w-full rounded-[28px] border border-gold/50" style={{ background: "radial-gradient(120% 90% at 30% 10%, #4a3322, #1a0f09)" }} />
        </div>
        <div className="relative flex flex-col items-center gap-6 px-4 mix-blend-normal">
          <div role="heading" aria-level={2} data-word className="display flex text-[clamp(2.6rem,11vw,9rem)] tracking-[.12em] [perspective:800px]" aria-label={name}>
            {name.split("").map((c, i) => <span key={i} className="mask !pb-[.15em]" aria-hidden><span data-letter className="opacity-0">{c === " " ? " " : c}</span></span>)}
          </div>
          <p data-claim className="eyebrow opacity-0">{site.brand.claim}</p>
          <div data-line className="h-px w-[min(60vw,420px)] bg-gold/20 opacity-0">
            <div data-bar className="h-full origin-left bg-gradient-to-r from-gold/40 via-gold to-warm shadow-[0_0_14px_#C9A45C]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
      <button onClick={() => skip.current()} className="absolute bottom-6 right-6 z-10 eyebrow glass rounded-full px-5 py-3 safe-bottom">Omitir intro</button>
    </div>
  );
}
