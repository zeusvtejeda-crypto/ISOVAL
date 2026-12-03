"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { site } from "@/config/site";
import { finishIntro, introDone } from "@/lib/intro";
import ImageSlot from "./ImageSlot";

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
    window.dispatchEvent(new Event("scroll:lock"));
    document.body.style.overflow = "hidden";

    // ---- Progreso REAL: fuentes + window.load + cada imagen configurada ----
    const total = 2 + assets.length;
    let loaded = 0;
    const bar = el.querySelector<HTMLElement>("[data-bar]")!;
    const prog = { v: 0 };
    const tick = () => { loaded++; gsap.to(prog, { v: loaded / total, duration: 1.1, ease: "fluid", overwrite: true, onUpdate: () => { bar.style.transform = `scaleX(${prog.v})`; } }); if (loaded >= total) ready(); };
    let isReady = false, introPlayed = false, finished = false;
    const ready = () => { isReady = true; reveal(); };
    document.fonts.ready.then(tick);
    if (document.readyState === "complete") tick(); else window.addEventListener("load", tick, { once: true });
    assets.forEach((src) => { const i = new window.Image(); i.onload = i.onerror = tick; i.src = src; });
    const safety = setTimeout(() => { if (!isReady) { loaded = total; gsap.to(prog, { v: 1, duration: .3, onUpdate: () => { bar.style.transform = `scaleX(${prog.v})`; } }); ready(); } }, 6000);

    // ---- Fase 1: introducción ----
    const letters = el.querySelectorAll("[data-letter]");
    const tl1 = gsap.timeline({ onComplete: () => { introPlayed = true; reveal(); } });
    tl1.fromTo(letters, { yPercent: 110, opacity: 0, rotateX: -60 }, { yPercent: 0, opacity: 1, rotateX: 0, duration: 1.1, stagger: 0.07, ease: "fluid" })
       .fromTo("[data-light]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.6, ease: "power2.out" }, 0)
       .fromTo("[data-line]", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.4)
       .fromTo("[data-claim]", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8 }, 0.9);

    // ---- Fases 2 y 3: revelación + apertura ----
    function reveal() {
      if (!isReady || !introPlayed || finished) return;
      finished = true;
      const tl = gsap.timeline({ onComplete: done });
      tl.to({}, { duration: 0.45 }) // pausa: la barra termina de frenar en 100%
        .to(bar.parentElement, { opacity: 0, duration: 0.3 })
        .to("[data-product]", { clipPath: "inset(0% 0% 0% 0% round 28px)", scale: 1, duration: 1.3, ease: "inout" }, 0.45)
        .fromTo("[data-product-inner]", { scale: 1.4 }, { scale: 1, duration: 1.4, ease: "fluid" }, 0.55)
        .to("[data-word]", { y: -30, duration: 1, ease: "inout" }, 0.65)
        .to("[data-content]", { opacity: 0, scale: 1.08, duration: 0.6, ease: "power2.in" }, 1.7)
        .to("[data-top]", { yPercent: -100, duration: 1.5, ease: "inout" }, 1.95)
        .to("[data-bot]", { yPercent: 100, duration: 1.5, ease: "inout" }, 1.95)
        .set(el, { display: "none" });
    }
    skip.current = () => { if (finished) return; gsap.killTweensOf("*"); finished = true; gsap.to(el, { opacity: 0, duration: 0.5, onComplete: done }); };
    return () => { clearTimeout(safety); document.body.style.overflow = ""; };
  }, []);

  if (gone) return null;
  const name = site.brand.name;
  return (
    <div ref={root} className="fixed inset-0 z-[100] text-warm" role="status" aria-live="polite" aria-label={`Cargando ${name}`}>
      <div data-top className="absolute inset-x-0 top-0 h-1/2 bg-espresso" />
      <div data-bot className="absolute inset-x-0 bottom-0 h-1/2 bg-espresso" />
      <div data-content className="absolute inset-0 grid place-items-center">
        <div data-light className="absolute h-[70vmin] w-[70vmin] rounded-full opacity-0" style={{ background: "radial-gradient(circle, rgba(197,164,119,.28), transparent 65%)" }} />
        <div data-product className="absolute h-[44vmin] w-[34vmin] max-md:h-[40vh] max-md:w-[62vw]" style={{ clipPath: "inset(50% 50% 50% 50% round 28px)", transform: "scale(.9)" }}>
          <div data-product-inner className="h-full w-full"><ImageSlot src={site.images.preloader ?? site.images.hero} alt={name} hint="/fotos/hero.jpg" className="h-full w-full" sizes="40vw" priority /></div>
        </div>
        <div className="relative flex flex-col items-center gap-6 px-4 mix-blend-normal">
          <h1 data-word className="display flex text-[clamp(2.6rem,11vw,9rem)] tracking-[.12em] [perspective:800px]" aria-label={name}>
            {name.split("").map((c, i) => <span key={i} className="mask !pb-[.15em]" aria-hidden><span data-letter className="opacity-0">{c === " " ? " " : c}</span></span>)}
          </h1>
          <p data-claim className="eyebrow opacity-0">{site.brand.claim}</p>
          <div data-line className="h-px w-[min(60vw,420px)] bg-gold/20 opacity-0">
            <div data-bar className="h-full origin-left bg-gradient-to-r from-gold/40 via-gold to-warm shadow-[0_0_14px_#C5A477]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
      <button onClick={() => skip.current()} className="absolute bottom-6 right-6 z-10 eyebrow glass rounded-full px-5 py-3 safe-bottom">Omitir intro</button>
    </div>
  );
}
