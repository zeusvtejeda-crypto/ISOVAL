"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/config/site";
import { onIntro } from "@/lib/intro";
import { scrollToId } from "@/lib/scroll";
import ImageSlot from "./ImageSlot";
import Magnetic from "./Magnetic";
import Split from "./Split";

gsap.registerPlugin(ScrollTrigger);
const dust = Array.from({ length: 18 }, (_, i) => ({ l: (i * 53) % 100, t: (i * 37) % 100, s: 2 + (i % 4) * 2, d: 0.2 + (i % 5) * 0.25 }));

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set("[data-w],[data-sub] [data-w]", { yPercent: 35, opacity: 0, filter: "blur(12px)" });
      gsap.set("[data-cta]", { y: 30, opacity: 0 });
      gsap.set("[data-bg]", { scale: 1.25, opacity: 0 });
      gsap.set("[data-float]", { opacity: 0, scale: 0.6 });
      const off = onIntro(() => {
        gsap.timeline({ defaults: { ease: "silk" } })
          .to("[data-bg]", { scale: 1.05, opacity: 1, duration: 2.2 }, 0)
          .to("[data-title] [data-w]", { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 2, stagger: 0.14 }, 0.15)
          .to("[data-sub] [data-w]", { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1.8, stagger: 0.12 }, 0.7)
          .to("[data-float]", { opacity: 1, scale: 1, duration: 1.6, stagger: 0.08 }, 0.5)
          .to("[data-cta]", { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 1.1)
          .fromTo("[data-hint]", { opacity: 0 }, { opacity: 1, duration: 1 }, 1.8);
      });
      // parallax con el cursor (capas con distinta profundidad)
      const layers = el.querySelectorAll<HTMLElement>("[data-depth]");
      const setters = Array.from(layers).map((l) => ({ x: gsap.quickTo(l, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(l, "y", { duration: 1.2, ease: "power3" }), d: parseFloat(l.dataset.depth!) }));
      const fine = window.matchMedia("(pointer:fine)").matches;
      const move = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        setters.forEach((s) => { s.x(-nx * s.d * 60); s.y(-ny * s.d * 60); });
        el.style.setProperty("--lx", e.clientX + "px"); el.style.setProperty("--ly", e.clientY + "px");
      };
      if (fine) window.addEventListener("pointermove", move);
      // parallax con scroll + transición hacia la siguiente sección
      gsap.to("[data-bgwrap]", { yPercent: 18, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      gsap.to("[data-copy]", { yPercent: -18, opacity: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom 30%", scrub: true } });
      return () => { off(); window.removeEventListener("pointermove", move); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="inicio" ref={root} className="relative flex min-h-[100svh] items-end overflow-hidden pb-20 pt-32 md:items-center md:pb-0" data-theme="dark">
      <div data-bgwrap className="absolute inset-0">
        <div data-bg className="absolute inset-0"><ImageSlot src={site.images.hero} pos="50% 62%" alt="Brownies artesanales en caja de madera" hint="/fotos/brownies-hero.webp" priority sizes="100vw" rounded="rounded-none" className="h-full w-full" /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/55 to-espresso/30" />
        <div className="pointer-events-none absolute inset-0 hidden md:block" style={{ background: "radial-gradient(420px circle at var(--lx,70%) var(--ly,30%), rgba(255,226,170,.16), transparent 70%)" }} />
      </div>
      {/* elementos flotantes con profundidad */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {dust.map((d, i) => <span key={i} data-float data-depth={d.d} className="absolute rounded-full bg-gold/70" style={{ left: d.l + "%", top: d.t + "%", width: d.s, height: d.s, filter: "blur(.5px)", animation: `drift ${5 + (i % 4)}s ease-in-out ${i * 0.3}s infinite` }} />)}
        <div data-float data-depth="0.9" className="absolute right-[8%] top-[22%] hidden h-40 w-40 rounded-full border border-gold/30 md:block" style={{ animation: "drift 7s ease-in-out infinite" }} />
        <div data-float data-depth="0.5" className="absolute bottom-[18%] right-[22%] hidden h-24 w-24 rounded-full border border-gold/20 md:block" style={{ animation: "drift 6s ease-in-out 1s infinite" }} />
        <div data-float data-depth="1.2" className="absolute right-[34%] top-[14%] hidden h-16 w-16 rounded-full border border-gold/50 md:block" />
      </div>

      <div data-copy className="relative z-10 mx-auto w-full max-w-[1500px] px-5 md:px-12">
        <p className="eyebrow mb-6">{site.brand.city}, {site.brand.state} · Artesanal</p>
        <h1 data-title className="display text-[clamp(2.6rem,9.5vw,9rem)] uppercase leading-[.9]" aria-label="¿Buscas un detalle que realmente se disfrute?">
          <Split text="¿BUSCAS UN DETALLE" as="span" className="block" /><Split text="QUE REALMENTE" as="span" className="block" /><Split text="SE DISFRUTE?" as="span" className="block text-gold" />
        </h1>
        <p data-sub className="display mt-6 max-w-3xl text-[clamp(1.3rem,3.4vw,2.6rem)] font-normal italic text-cream/90"><Split text="Brownies artesanales para regalar, compartir y convertir cualquier momento en algo especial." /></p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <div data-cta><Magnetic><button onClick={() => scrollToId("ocasiones")} className="btn btn-gold pulse-gold w-full sm:w-auto" data-cursor>Elegir mi caja</button></Magnetic></div>
          <div data-cta><Magnetic><button onClick={() => scrollToId("empresas")} className="btn btn-ghost glass w-full sm:w-auto" data-cursor>Pedidos empresariales</button></Magnetic></div>
        </div>
      </div>
      <div data-hint className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 opacity-0 md:flex" aria-hidden>
        <span className="eyebrow !text-[.6rem]">Desliza</span><span className="relative block h-12 w-px overflow-hidden bg-gold/20"><span className="absolute inset-0 bg-gold" style={{ animation: "cueDrop 2.2s cubic-bezier(.65,0,.35,1) infinite" }} /></span>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-espresso" />
    </section>
  );
}
