"use client";

import { motion } from "framer-motion";
import type { Product } from "@/config/products";
import { money, promoInfo } from "@/lib/format";
import { promoWhatsappLink, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./ui/icons";

/** Panel de promociones estilo cómic: rojo, trama de puntos, contorno negro grueso. */
export function Promos({ products }: { products: Product[] }) {
  const deals = products.filter((p) => p.promo);
  if (!deals.length) return null;
  const maxSave = Math.max(...deals.map((p) => (p.price ?? 0) * p.promo!.qty - p.promo!.price));
  return (
    <section id="promos" className="relative mx-auto max-w-6xl px-4 pt-16 md:px-8 md:pt-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
        whileInView={{ opacity: 1, scale: 1, rotate: -1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 160, damping: 14 }}
        className="comic-panel relative overflow-hidden rounded-[28px] p-5 md:p-9"
      >
        <div className="halftone pointer-events-none absolute inset-0 opacity-25" aria-hidden />
        <div className="relative flex flex-col items-start gap-1 md:flex-row md:items-end md:justify-between">
          <h2 className="comic-title font-comic text-5xl leading-[0.9] md:text-7xl">¡Llévate 2 y ahorra!</h2>
          {maxSave > 0 && <p className="comic-caption font-comic text-lg md:text-2xl">🔥 Hasta {money(maxSave)} menos</p>}
        </div>

        <ul className="relative mt-6 grid gap-4 sm:grid-cols-2">
          {deals.map((p, i) => {
            const info = promoInfo(p)!;
            return (
              <motion.li
                key={p.id}
                initial={{ opacity: 0, y: 24, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 1.5 : -1.5 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.1, type: "spring", stiffness: 200, damping: 15 }}
              >
                <a href={promoWhatsappLink(p)} target="_blank" rel="noopener noreferrer" className="comic-card group block p-4" aria-label={`Pedir promo ${p.name}: ${info.qty} por ${info.price}`}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/70">{p.name}</p>
                  <p className="font-comic mt-1 text-5xl leading-none text-[#e10600] [text-shadow:2px_2px_0_#000]">
                    {info.qty} x {info.price}
                  </p>
                  {info.save && <span className="comic-save font-comic mt-2 inline-block text-base">¡Ahorras {info.save}!</span>}
                  <span className="mt-3 flex items-center gap-1.5 text-xs font-bold text-black/80 group-hover:text-black">
                    <WhatsAppIcon className="h-4 w-4" /> Pedir esta promo →
                  </span>
                </a>
              </motion.li>
            );
          })}
        </ul>

        <div className="relative mt-6 grid gap-3 sm:grid-cols-2">
          <p className="comic-strip font-comic text-xl md:text-2xl">🔥 Armamos paquetes combinados con descuento a partir de 2 botellas</p>
          <p className="comic-strip font-comic text-xl md:text-2xl">🚗 Entrega disponible según ubicación</p>
        </div>

        <div className="relative mt-6 flex justify-center">
          <a
            href={whatsappLink("Hola, quiero armar un paquete combinado con descuento. ¿Qué opciones tienen?")}
            target="_blank"
            rel="noopener noreferrer"
            className="comic-btn font-comic inline-flex items-center gap-2 px-6 py-3 text-2xl"
          >
            <WhatsAppIcon className="h-6 w-6" /> ¡Arma tu paquete!
          </a>
        </div>
      </motion.div>
    </section>
  );
}
