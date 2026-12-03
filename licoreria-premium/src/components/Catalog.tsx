"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Eye } from "lucide-react";
import type { Product } from "@/config/products";
import { productWhatsappLink } from "@/lib/whatsapp";
import { AvailabilityBadge } from "./ui/AvailabilityBadge";
import { BottleArt } from "./ui/BottleArt";
import { Price } from "./ui/Price";
import { PromoBurst } from "./ui/PromoBurst";
import { WhatsAppIcon } from "./ui/icons";
import { CurtainReveal, SplitText } from "./motion";

export function Catalog({ products, onDetails }: { products: Product[]; onDetails: (i: number) => void }) {
  return (
    <section id="catalogo" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8 md:py-32">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9 }} className="mb-12 text-center md:mb-16">
        <p className="eyebrow">Catálogo</p>
        <h2 className="font-display mt-3 text-4xl text-white md:text-6xl"><SplitText text="La colección" inView /></h2>
        <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#d8c08a] to-transparent" />
      </motion.div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => (
          <Card key={p.id} product={p} index={i} onDetails={() => onDetails(i)} />
        ))}
      </div>
    </section>
  );
}

function Card({ product: p, index, onDetails }: { product: Product; index: number; onDetails: () => void }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 180, damping: 18 });
  const glowX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
    >
      <motion.div
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", ["--accent" as string]: p.ambience.key }}
        className="card group relative overflow-hidden rounded-[28px] p-5"
      >
        <motion.div aria-hidden className="pointer-events-none absolute -top-1/2 h-full w-1/2 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-20" style={{ left: glowX, background: "var(--accent)", x: "-50%", filter: "blur(60px)" }} />
        <PromoBurst product={p} size={92} className="absolute right-3 top-3 z-10" />
        <button type="button" onClick={onDetails} className="relative block h-80 w-full" style={{ transform: "translateZ(40px)" }} aria-label={`Ver detalles de ${p.name}`}>
          <div className="absolute inset-x-10 bottom-2 h-6 rounded-[50%] bg-[var(--accent)] opacity-20 blur-xl" />
          <CurtainReveal className="relative h-full w-full" delay={(index % 3) * 0.12}>
            <div className="relative h-full w-full transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-[1.03]">
              <BottleArt product={p} sizes="(max-width: 640px) 80vw, 320px" eager />
            </div>
          </CurtainReveal>
        </button>
        <div className="relative mt-5 flex items-start justify-between gap-3" style={{ transform: "translateZ(24px)" }}>
          <div className="min-w-0">
            <h3 className="font-display truncate text-2xl text-white">{p.name}</h3>
            <p className="mt-0.5 text-xs text-white/45">{p.note}{p.presentation ? ` · ${p.presentation}` : ""}</p>
          </div>
          <Price product={p} />
        </div>
        <div className="relative mt-3">
          <AvailabilityBadge product={p} />
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={onDetails} className="btn-glass !h-11 justify-center text-xs" aria-label={`Detalles de ${p.name}`}>
            <Eye className="h-4 w-4" /> Detalles
          </button>
          <a href={productWhatsappLink(p)} target="_blank" rel="noopener noreferrer" className="btn-gold !h-11 justify-center text-xs" aria-label={`Consultar ${p.name} por WhatsApp`}>
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </motion.div>
    </motion.article>
  );
}
