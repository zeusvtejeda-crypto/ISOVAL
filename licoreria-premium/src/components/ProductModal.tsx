"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Box, Plus, X } from "lucide-react";
import { useEffect } from "react";
import type { Product } from "@/config/products";
import { productWhatsappLink } from "@/lib/whatsapp";
import { AvailabilityBadge } from "./ui/AvailabilityBadge";
import { BottleArt } from "./ui/BottleArt";
import { Price } from "./ui/Price";
import { PromoBurst } from "./ui/PromoBurst";
import { WhatsAppIcon } from "./ui/icons";

export function ProductModal({ product, onClose, onView3D, onAdd }: { product: Product | null; onClose: () => void; onView3D: () => void; onAdd: (p: Product) => void }) {
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pm-title"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="glass relative grid max-h-[92svh] w-full max-w-3xl grid-cols-1 gap-6 overflow-y-auto rounded-[32px] p-6 sm:grid-cols-2 sm:p-8"
            style={{ ["--accent" as string]: product.ambience.key }}
          >
            <button onClick={onClose} aria-label="Cerrar" className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/5 text-white/70 hover:text-white">
              <X className="h-4 w-4" />
            </button>
            <div className="relative h-52 sm:h-80">
              <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_50%_60%,var(--accent),transparent_65%)] opacity-20" />
              <BottleArt product={product} sizes="(max-width: 640px) 90vw, 420px" />
              <PromoBurst product={product} size={100} className="absolute -left-1 top-0 z-10" />
            </div>
            <div className="flex flex-col">
              <p className="eyebrow">{product.note}</p>
              <h3 id="pm-title" className="font-display mt-2 text-4xl text-white">{product.name}</h3>
              <div className="mt-5 flex flex-wrap items-center gap-3"><Price product={product} size="lg" /><PromoBurst product={product} variant="tag" /></div>
              <dl className="mt-6 space-y-3 text-sm">
                <Row k="Disponibilidad"><AvailabilityBadge product={product} /></Row>
                {product.presentation && <Row k="Presentación">{product.presentation}</Row>}
              </dl>
              <p className="mt-6 text-xs leading-relaxed text-white/65">
                Precio en pesos mexicanos. Existencias sujetas a confirmación por WhatsApp. Venta exclusiva a mayores de 18 años.
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <button type="button" onClick={() => onAdd(product)} className="btn-gold flex-1 justify-center whitespace-nowrap">
                  <Plus className="h-4 w-4" /> Agregar al pedido
                </button>
                <a href={productWhatsappLink(product)} target="_blank" rel="noopener noreferrer" className="btn-glass flex-1 justify-center whitespace-nowrap">
                  <WhatsAppIcon className="h-4 w-4" /> Preguntar
                </a>
                <button onClick={onView3D} className="btn-glass flex-1 justify-center whitespace-nowrap">
                  <Box className="h-4 w-4" /> Ver en el visor
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-3">
      <dt className="text-white/65">{k}</dt>
      <dd className="text-white/85">{children}</dd>
    </div>
  );
}
