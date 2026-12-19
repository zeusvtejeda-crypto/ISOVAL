"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { extras, partyPacks } from "@/config/extras";
import type { Product } from "@/config/products";
import { money } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./ui/icons";

/** Refrescos, agua mineral y hielo (opcionales) + paquetes combinados. */
export function Extras({ onAdd }: { onAdd: (p: Product) => void }) {
  return (
    <section id="acompanantes" className="relative mx-auto max-w-6xl px-4 pb-24 md:px-8 md:pb-32">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9 }} className="mb-10 text-center">
        <p className="eyebrow">Opcionales</p>
        <h2 className="font-display mt-3 text-4xl text-white md:text-5xl">Acompaña tu botella</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm text-white/70">Refrescos, agua mineral y hielo para completar tu pedido. Agrégalos junto con tus botellas.</p>
        <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#d8c08a] to-transparent" />
      </motion.div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {extras.map((x, i) => (
          <motion.li key={x.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.6 }} className="card flex flex-col rounded-[24px] p-5">
            <span className="text-4xl" aria-hidden>{x.emoji}</span>
            <h3 className="font-display mt-3 text-2xl text-white">{x.name}</h3>
            <p className="text-xs uppercase tracking-[0.16em] text-white/60">{x.presentation}</p>
            <p className="mt-2 flex-1 text-sm text-white/70">{x.note}</p>
            <p className="font-display mt-3 text-3xl text-[#d8c08a]">{x.price == null ? "Consultar" : money(x.price)}</p>
            <button type="button" onClick={() => onAdd(x)} className="btn-gold mt-4 !h-11 w-full justify-center" aria-label={`Agregar ${x.name} al pedido`}>
              <Plus className="h-4 w-4" /> Agregar al pedido
            </button>
          </motion.li>
        ))}
      </ul>

      <h3 className="font-display mt-14 text-center text-3xl text-white md:text-4xl">Paquetes combinados</h3>
      <p className="mx-auto mt-2 max-w-xl text-center text-sm text-white/70">Armamos tu paquete de botella, hielo y refresco. Te confirmamos el precio por WhatsApp.</p>
      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {partyPacks.map((p, i) => (
          <motion.li key={p.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.6 }} className="card flex flex-col rounded-[24px] p-5 text-center">
            <span className="text-4xl" aria-hidden>{p.emoji}</span>
            <h4 className="font-display mt-3 text-2xl text-white">{p.title}</h4>
            <p className="mt-2 flex-1 text-sm text-white/70">{p.text}</p>
            <a href={whatsappLink(p.message)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-4 !h-11 w-full justify-center">
              <WhatsAppIcon className="h-4 w-4" /> Pedir paquete
            </a>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
