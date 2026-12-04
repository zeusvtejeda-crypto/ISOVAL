"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "@/config/products";
import { cartWhatsappLink, priceCart, type Cart as CartT } from "@/lib/cart";
import { money } from "@/lib/format";
import { WhatsAppIcon } from "./ui/icons";

/** Botón flotante + panel del pedido. Genera UN mensaje de WhatsApp; no cobra en línea. */
export function Cart({ cart, setQty, products, open, setOpen }: { cart: CartT; setQty: (id: string, q: number) => void; products: Product[]; open: boolean; setOpen: (o: boolean) => void }) {
  const priced = priceCart(cart, products);
  const lines = priced.lines;
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = priced.total;
  const [bump, setBump] = useState(0);
  useEffect(() => setBump((b) => b + 1), [count]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);

  return (
    <>
      <AnimatePresence>
        {count > 0 && !open && (
          <motion.button
            key="fab"
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="btn-gold fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 !h-12 shadow-2xl md:bottom-8 md:left-auto md:right-24"
            aria-label={`Ver pedido: ${count} ${count === 1 ? "botella" : "botellas"}, ${money(total)}`}
          >
            <motion.span key={bump} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" /> Tu pedido · {count} · {money(total)}
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="cart-title"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="glass relative flex h-full w-full max-w-md flex-col p-6"
            >
              <div className="flex items-center justify-between">
                <h2 id="cart-title" className="font-display text-3xl text-white">Tu pedido</h2>
                <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar pedido" className="grid h-11 w-11 place-items-center rounded-full bg-white/5 text-white/80 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {lines.length === 0 ? (
                <p className="mt-10 text-white/70">Aún no agregas botellas.</p>
              ) : (
                <ul className="mt-6 flex-1 space-y-3 overflow-y-auto">
                  {lines.map(({ p, qty, list: t }) => (
                    <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-white">{p.name}</p>
                        <p className="text-xs text-white/65">
                          {t != null ? money(t) : "Precio por confirmar"}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setQty(p.id, qty - 1)} aria-label={`Quitar una ${p.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-white/5 text-white hover:bg-white/10">
                          {qty === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                        </button>
                        <span className="w-6 text-center text-white" aria-live="polite">{qty}</span>
                        <button type="button" onClick={() => setQty(p.id, qty + 1)} aria-label={`Agregar otra ${p.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-white/5 text-white hover:bg-white/10">
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {priced.applied.length > 0 && (
                <ul className="mt-4 space-y-1.5 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-3 text-xs text-emerald-200">
                  {priced.applied.map((a) => (
                    <li key={a.deal.id} className="flex justify-between gap-3">
                      <span>🔥 {a.times > 1 ? `${a.times} × ` : ""}{a.deal.title}</span>
                      <span className="shrink-0">−{money(a.save)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 border-t border-white/10 pt-5">
                <div className="flex items-baseline justify-between text-white">
                  <span className="text-sm text-white/70">Total estimado</span>
                  <span className="font-display text-3xl">{money(total)}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-white/65">
                  Sin pago en línea. Confirmamos existencias y costo de entrega por WhatsApp antes de cerrar tu pedido.
                </p>
                <a
                  href={lines.length ? cartWhatsappLink(cart, products) : undefined}
                  aria-disabled={!lines.length}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn-gold mt-4 !h-12 w-full justify-center ${lines.length ? "" : "pointer-events-none opacity-40"}`}
                >
                  <WhatsAppIcon className="h-4 w-4" /> Enviar pedido por WhatsApp
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
