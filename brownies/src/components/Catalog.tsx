"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { site, type Product } from "@/config/site";
import { money } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { scrollToId } from "@/lib/scroll";
import ImageSlot from "./ImageSlot";
import Tilt from "./Tilt";
import Split from "./Split";
import { useOccasion } from "@/lib/occasion";

gsap.registerPlugin(ScrollTrigger);

function Card({ p }: { p: Product }) {
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <div data-card>
      <Tilt className="glass glass-light group flex h-full flex-col overflow-hidden rounded-[32px] p-3 [transform-style:preserve-3d]">
        <div className={`frame relative overflow-hidden rounded-[24px] [transform:translateZ(30px)] ${p.image ? "" : "hidden md:block"}`}>
          <ImageSlot pos={p.imagePos} emblem={p.emblem} src={p.image} alt={p.name} hint={`/fotos/${p.id}.jpg`} className={`${p.image ? "aspect-[4/3]" : "aspect-[16/7]"} w-full transition-transform duration-700 group-hover:scale-105`} sizes="(max-width:768px) 90vw, 33vw" rounded="rounded-[24px]" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3 md:gap-3 md:p-4 [transform:translateZ(50px)]">
          <p className="eyebrow !text-[#8A6428]">{p.kicker}</p>
          <h3 className="display text-2xl md:text-3xl">{p.name}</h3>
          <p className="line-clamp-2 flex-1 text-sm leading-relaxed opacity-70 md:line-clamp-none">{p.description}</p>
          {(p.pieces || p.presentation) && <p className="text-xs uppercase tracking-[.16em] opacity-70">{p.pieces ? `${p.pieces} brownies` : ""}{p.pieces && p.presentation ? " · " : ""}{p.presentation}</p>}
          <p className="display text-2xl">{money(p.price)}</p>
          <p className="text-xs opacity-60">Disponibilidad: se confirma por WhatsApp</p>
          {p.kind === "cart" ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-[#C9A45C]/50 bg-[#F4EBDD]" role="group" aria-label="Cantidad">
                <button aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center"><Minus size={14} /></button>
                <output className="w-7 text-center text-sm font-semibold" aria-live="polite">{qty}</output>
                <button aria-label="Más" onClick={() => setQty((q) => Math.min(99, q + 1))} className="grid h-11 w-11 place-items-center"><Plus size={14} /></button>
              </div>
              <button ref={btn} onClick={() => { add(p.id, qty, btn.current); setQty(1); }} className="btn btn-dark flex-1 justify-center !px-4" data-cursor><ShoppingBag size={15} aria-hidden />Agregar</button>
            </div>
          ) : (
            <button onClick={() => scrollToId("cotizar")} className="btn btn-dark justify-center" data-cursor>Solicitar cotización</button>
          )}
        </div>
      </Tilt>
    </div>
  );
}

export default function Catalog() {
  const ref = useRef<HTMLElement>(null);
  const { occasion, setOccasion } = useOccasion();
  const active = site.occasions.find((o) => o.id === occasion);
  const list = active ? site.products.filter((p) => active.products.includes(p.id)) : site.products;
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-cat-title] [data-w]", { yPercent: 35, opacity: 0, filter: "blur(10px)", duration: 1.6, stagger: 0.09, ease: "silk", scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom top" } });
      ScrollTrigger.batch("[data-card]", { start: "top 88%", onEnter: (b) => gsap.fromTo(b, { y: 90, opacity: 0, rotateX: 14, transformPerspective: 900 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.1, stagger: 0.12, ease: "silk" }) });
      gsap.set("[data-card]", { opacity: 0 });
    });
    return () => mm.revert();
  }, []);
  return (
    <section id="catalogo" ref={ref} data-sheet data-theme="ivory" className="ivory relative px-5 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow !text-[#8A6428]">Catálogo</p>
        <h2 data-cat-title className="display mb-4 mt-4 text-[clamp(2.2rem,8vw,7.5rem)] uppercase"><Split text="Elige tu" as="span" className="block" /><Split text="experiencia" as="span" className="block italic text-[#8A6428]" /></h2>
        <p className="mb-4 max-w-xl text-sm opacity-70">Precios y disponibilidad se confirman al enviar tu pedido por WhatsApp.</p>
        <div role="group" aria-label="Filtrar por ocasión" className="mb-8 flex flex-wrap gap-2">
          {[{ id: null as string | null, label: "Todo" }, ...site.occasions].map((o) => (
            <button key={o.id ?? "all"} aria-pressed={occasion === o.id} onClick={() => setOccasion(o.id)} className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[.16em] transition ${occasion === o.id ? "border-[#2A1A10] bg-[#2A1A10] text-[#E8CB8A]" : "border-[#C9A45C]/60"}`}>{o.label}</button>
          ))}
        </div>
        <div key={occasion ?? "all"} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{list.map((p) => <Card key={p.id} p={p} />)}</div>
      </div>
    </section>
  );
}
