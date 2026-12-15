"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Receipt, Send, Trash2, X } from "lucide-react";
import { productById, site } from "@/config/site";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { deliverTicket } from "@/lib/ticket";
import { hasPhone, orderMessage, waLink } from "@/lib/whatsapp";

export default function CartDrawer() {
  const { open, setOpen, lines, order, setOrder, setQty, setNote, total, clear, count } = useCart();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    if (open) window.dispatchEvent(new Event("scroll:lock")); else if (document.documentElement.dataset.intro === "done") window.dispatchEvent(new Event("scroll:unlock"));
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);
  const today = new Date().toISOString().slice(0, 10);
  const send = () => { window.open(waLink(orderMessage(lines, order)), "_blank", "noopener"); };
  const ticket = () => { deliverTicket(lines, order); };
  const missing = !hasPhone();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="bg" className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside key="panel" role="dialog" aria-modal="true" aria-label="Mi pedido" data-lenis-prevent
            className="glass fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col overflow-hidden !bg-espresso/90 text-warm sm:inset-y-3 sm:right-3 sm:rounded-[32px]"
            initial={{ x: "105%" }} animate={{ x: 0 }} exit={{ x: "105%" }} transition={{ type: "spring", damping: 32, stiffness: 260 }}>
            <header className="flex items-center justify-between p-6 pb-3">
              <h2 className="display text-4xl">Mi pedido</h2>
              <button onClick={() => setOpen(false)} aria-label="Cerrar" className="grid h-11 w-11 place-items-center rounded-full border border-warm/20"><X size={18} /></button>
            </header>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6">
              {lines.length === 0 ? (
                <p className="py-16 text-center opacity-60">Aún no has agregado nada. Explora el catálogo y elige tu caja.</p>
              ) : (
                <>
                  <ul className="space-y-3">
                    {lines.map((l) => { const p = productById(l.id)!; return (
                      <motion.li layout key={l.id} className="rounded-2xl border border-warm/10 bg-warm/5 p-4">
                        <div className="flex justify-between gap-3"><p className="font-medium">{p.name}</p><p className="whitespace-nowrap text-sm text-gold">{p.price != null ? money(p.price * l.qty) : "Por confirmar"}</p></div>
                        <div className="mt-3 flex items-center gap-2">
                          <button aria-label="Menos" onClick={() => setQty(l.id, l.qty - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-warm/20"><Minus size={13} /></button>
                          <span className="w-6 text-center">{l.qty}</span>
                          <button aria-label="Más" onClick={() => setQty(l.id, l.qty + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-warm/20"><Plus size={13} /></button>
                          <button aria-label={`Quitar ${p.name}`} onClick={() => setQty(l.id, 0)} className="ml-auto grid h-9 w-9 place-items-center rounded-full text-warm/50 hover:text-warm"><Trash2 size={15} /></button>
                        </div>
                        {p.customizable && <input className="field mt-3 !py-2 text-sm" placeholder="Describe la personalización" value={l.note || ""} onChange={(e) => setNote(l.id, e.target.value)} aria-label="Personalización" />}
                      </motion.li>); })}
                  </ul>
                  <div className="space-y-4">
                    <div><label className="lbl" htmlFor="o-name">Tu nombre</label><input id="o-name" className="field" autoComplete="name" value={order.name} onChange={(e) => setOrder({ name: e.target.value })} /></div>
                    <div><label className="lbl" htmlFor="o-ded">Dedicatoria (opcional)</label><textarea id="o-ded" rows={2} maxLength={200} className="field" placeholder="Para quien recibirá el regalo…" value={order.dedication} onChange={(e) => setOrder({ dedication: e.target.value })} /></div>
                    <div><label className="lbl" htmlFor="o-date">Fecha de entrega deseada</label><input id="o-date" type="date" min={today} className="field [color-scheme:dark]" value={order.date} onChange={(e) => setOrder({ date: e.target.value })} /></div>
                    <fieldset><legend className="lbl">Modalidad (sujeta a confirmación)</legend>
                      <div className="grid grid-cols-2 gap-2">
                        {(["entrega", "recoleccion"] as const).map((d) => (
                          <label key={d} className={`cursor-pointer rounded-full border px-4 py-3 text-center text-xs uppercase tracking-widest transition ${order.delivery === d ? "border-gold bg-gold text-espresso" : "border-warm/20"}`}>
                            <input type="radio" name="delivery" className="sr-only" checked={order.delivery === d} onChange={() => setOrder({ delivery: d })} />{d === "entrega" ? "Entrega" : "Recolección"}
                          </label>))}
                      </div>
                    </fieldset>
                    {order.delivery === "entrega" && <div><label className="lbl" htmlFor="o-addr">Dirección / colonia</label><input id="o-addr" className="field" autoComplete="street-address" value={order.address} onChange={(e) => setOrder({ address: e.target.value })} /></div>}
                    <div><label className="lbl" htmlFor="o-notes">Notas</label><input id="o-notes" className="field" value={order.notes} onChange={(e) => setOrder({ notes: e.target.value })} /></div>
                  </div>
                </>
              )}
            </div>
            <footer className="safe-bottom space-y-3 border-t border-warm/10 p-6">
              <div className="flex items-baseline justify-between"><span className="eyebrow">Total</span><span className="display text-3xl">{count === 0 ? "—" : total != null ? money(total) : "Por confirmar"}</span></div>
              {missing && <p className="rounded-xl bg-gold/15 p-3 text-xs text-gold">Configura el número en <code>NEXT_PUBLIC_WHATSAPP</code> para enviar pedidos.</p>}
              <button disabled={lines.length === 0 || missing} onClick={send} className="btn btn-gold w-full justify-center disabled:opacity-40"><Send size={16} aria-hidden />Enviar pedido por WhatsApp</button>
              {lines.length > 0 && <button onClick={ticket} className="btn btn-ghost glass w-full justify-center"><Receipt size={16} aria-hidden />Descargar ticket</button>}
              {lines.length > 0 && <button onClick={clear} className="w-full text-center text-xs uppercase tracking-widest opacity-50 hover:opacity-100">Vaciar pedido</button>}
              <p className="text-center text-[.7rem] opacity-50">{site.brand.name} confirmará disponibilidad, costo y entrega por WhatsApp.</p>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
