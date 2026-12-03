"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site, productById } from "@/config/site";
import { scrollToId } from "@/lib/scroll";
import ImageSlot from "./ImageSlot";
import Magnetic from "./Magnetic";
import Split from "./Split";

gsap.registerPlugin(ScrollTrigger);

const reveal = (scope: HTMLElement, sel = "[data-w]") =>
  gsap.fromTo(scope.querySelectorAll(sel), { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.07, ease: "fluid", scrollTrigger: { trigger: scope, start: "top 70%" } });

/* ───────── Escena 1 · El brownie ───────── */
export function SceneBrownie() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const desktop = window.innerWidth >= 768;
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "+=260%", pin: true, scrub: 0.8, anticipatePin: 1 } });
      tl.fromTo("[data-hero-img]", { scale: 0.55, rotate: -4 }, { scale: 1, rotate: 0, duration: 1 }, 0)
        .to("[data-hero-img]", { x: desktop ? "-22vw" : 0, y: desktop ? 0 : "-12vh", scale: desktop ? 1.05 : 0.8, duration: 1 }, 1)
        .fromTo("[data-cap='0']", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 0.4)
        .to("[data-cap='0']", { opacity: 0, y: -40, duration: 0.4 }, 1.4)
        .fromTo("[data-tex]", { y: 120, opacity: 0, rotateX: 40 }, { y: 0, opacity: 1, rotateX: 0, stagger: 0.35, duration: 0.8 }, 1.3)
        .fromTo("[data-cap='1']", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, 1.5)
        .to({}, { duration: 0.8 });
      reveal(el, "[data-title] [data-w]");
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="historia" ref={ref} data-theme="dark" className="relative h-[100svh] overflow-hidden">
      <div className="absolute inset-0 grid place-items-center perspective">
        <div data-hero-img className="relative h-[62vh] w-[min(78vw,520px)] will-change-transform md:h-[78vh]">
          <ImageSlot src={site.images.brownie} alt="Brownie artesanal" hint="/fotos/brownie.jpg" className="h-full w-full shadow-[0_60px_120px_-30px_rgba(0,0,0,.8)]" sizes="60vw" />
        </div>
      </div>
      <div className="relative z-10 mx-auto flex h-full max-w-[1500px] flex-col justify-between px-5 py-24 md:px-12">
        <p className="eyebrow">Escena I — El brownie</p>
        <h2 data-title className="display pointer-events-none text-[clamp(3rem,10vw,9rem)] uppercase mix-blend-difference"><Split text="Cada" as="span" className="block" /><Split text="detalle" as="span" className="block text-gold" /></h2>
        <div className="relative h-24 md:h-32">
          <p data-cap="0" className="display absolute inset-0 max-w-md text-3xl italic opacity-0 md:text-5xl">Hecho a mano, en Tepic.</p>
          <p data-cap="1" className="absolute inset-0 max-w-sm text-base leading-relaxed opacity-0 md:left-auto md:right-0 md:text-lg md:max-w-xs">Acércate: textura, corteza y centro. Cada brownie se presenta para ser descubierto.</p>
        </div>
      </div>
      <div className="absolute inset-y-0 right-0 hidden w-[34vw] flex-col justify-center gap-5 pr-8 perspective md:flex">
        {site.images.textures.map((t, i) => (
          <div key={i} data-tex className="opacity-0"><ImageSlot src={t} alt={`Textura ${i + 1}`} hint={`/fotos/textura-${i + 1}.jpg`} className="h-[22vh] w-full" sizes="30vw" rounded="rounded-2xl" /></div>
        ))}
      </div>
    </section>
  );
}

/* ───────── Escena 2 · El arte de regalar ───────── */
export function SceneGift() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "+=220%", pin: true, scrub: 0.8, anticipatePin: 1 } })
        .fromTo("[data-box]", { rotateX: 58, rotateZ: -18, scale: 0.7, y: 80 }, { rotateX: 18, rotateZ: 0, scale: 1, y: 0, duration: 1 }, 0)
        .to("[data-ribbon]", { scaleX: 0, scaleY: 0, opacity: 0, duration: 0.4 }, 1)
        .to("[data-lid]", { rotateX: -105, y: "-8%", opacity: 0.15, transformOrigin: "50% 0%", duration: 1 }, 1.05)
        .fromTo("[data-inside]", { scale: 0.92 }, { scale: 1.04, duration: 1 }, 1.05)
        .to("[data-box]", { rotateX: 4, duration: 1 }, 1.4)
        .fromTo("[data-gift-copy]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, 1.5);
      reveal(el, "[data-title] [data-w]");
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="regalar" ref={ref} data-theme="choc" className="relative flex h-[100svh] flex-col items-center justify-center overflow-hidden px-5">
      <div className="absolute left-5 top-24 md:left-12"><p className="eyebrow">Escena II — El arte de regalar</p></div>
      <h2 data-title className="display absolute top-32 z-0 text-center text-[clamp(2.4rem,8vw,7rem)] uppercase md:top-28"><Split text="El arte de" as="span" className="block" /><Split text="regalar" as="span" className="block italic text-gold" /></h2>
      <div className="perspective relative z-10 mt-24 w-[min(84vw,620px)]">
        <div data-box className="preserve relative aspect-[4/3] will-change-transform">
          <div data-inside className="absolute inset-0"><ImageSlot src={site.images.giftOpen} alt="Caja de madera abierta con brownies" hint="/fotos/caja-abierta.jpg" className="h-full w-full shadow-[0_50px_100px_-30px_rgba(0,0,0,.9)]" sizes="60vw" /></div>
          <div data-lid className="absolute inset-0 [backface-visibility:hidden]"><ImageSlot src={site.images.giftClosed} alt="Caja de madera con moño" hint="/fotos/caja-cerrada.jpg" className="h-full w-full" sizes="60vw" />
            <div data-ribbon aria-hidden className="pointer-events-none absolute inset-0"><div className="absolute inset-y-0 left-1/2 w-[9%] -translate-x-1/2 bg-gradient-to-r from-gold/80 via-gold to-gold/80 opacity-70" /><div className="absolute inset-x-0 top-1/2 h-[12%] -translate-y-1/2 bg-gradient-to-b from-gold/80 via-gold to-gold/80 opacity-70" /></div>
          </div>
        </div>
      </div>
      <p data-gift-copy className="absolute bottom-10 z-10 max-w-md px-5 text-center text-base opacity-0 md:text-lg">Abrir una caja es parte del regalo. Presentación en caja de madera con moño.</p>
    </section>
  );
}

/* ───────── Escena 3 · Presentaciones (scroll horizontal) ───────── */
export function ScenePresentations() {
  const ref = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  const items = ["caja-6", "caja-12", "caja-madera"].map((id) => productById(id)!).filter(Boolean);
  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const dist = () => track.current!.scrollWidth - window.innerWidth;
      const tween = gsap.to(track.current, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.utils.toArray<HTMLElement>("[data-panel-img]").forEach((img) =>
        gsap.fromTo(img, { clipPath: "inset(0 100% 0 0)", scale: 1.15 }, { clipPath: "inset(0 0% 0 0)", scale: 1, duration: 1.2, ease: "fluid", scrollTrigger: { trigger: img, containerAnimation: tween, start: "left 92%", toggleActions: "play none none reverse" } }));
    });
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((p) => gsap.from(p, { y: 80, opacity: 0, rotateX: 12, duration: 1, ease: "fluid", scrollTrigger: { trigger: p, start: "top 85%" } }));
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="presentaciones" ref={ref} data-theme="dark" className="relative overflow-hidden py-24 md:flex md:h-[100svh] md:items-center md:py-0">
      <div ref={track} className="flex flex-col gap-16 px-5 md:w-max md:flex-row md:items-center md:gap-0 md:px-0">
        <div className="shrink-0 md:w-[52vw] md:pl-12 md:pr-16">
          <p className="eyebrow mb-4">Escena III</p>
          <h2 className="display text-[clamp(3rem,9vw,8rem)] uppercase"><Split text="Nuestras" as="span" className="block" /><Split text="presentaciones" as="span" className="block text-gold" /></h2>
        </div>
        {items.map((p) => (
          <article key={p.id} data-panel className="relative shrink-0 md:flex md:w-[62vw] md:items-center md:gap-10 md:pr-16">
            <div className="display outline-text pointer-events-none absolute -top-10 right-0 text-[28vw] leading-none md:-top-24 md:text-[22vw]" aria-hidden>{p.big}</div>
            <div data-panel-img className="frame relative z-10 grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[28px] border border-gold/25 md:w-[26vw]" style={{ background: "radial-gradient(120% 90% at 30% 10%, #2a2318, #0c0b09)" }} aria-hidden><span className="display outline-text text-[40vw] leading-none md:text-[14vw]">{p.big}</span></div>
            <div className="relative z-10 mt-6 md:mt-0 md:w-[24vw]">
              <p className="eyebrow">{p.kicker}</p>
              <h3 className="display my-3 text-4xl md:text-5xl">{p.name}</h3>
              <p className="mb-6 text-sm leading-relaxed opacity-75">{p.description}</p>
              <Magnetic><button onClick={() => scrollToId("catalogo")} className="btn btn-ghost glass" data-cursor>Ver en el catálogo</button></Magnetic>
            </div>
          </article>
        ))}
        <div className="hidden md:block md:w-[10vw]" />
      </div>
    </section>
  );
}
