"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import "@/lib/ease";
import { Menu, ShoppingBag, X } from "lucide-react";
import { site } from "@/config/site";
import { useCart } from "@/lib/cart";
import { scrollToId } from "@/lib/scroll";
import { onIntro } from "@/lib/intro";
import Magnetic from "./Magnetic";

export default function Nav() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => onIntro(() => { gsap.fromTo(ref.current, { y: -80, opacity: 0, filter: "blur(12px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "silk" }); }), []);
  useEffect(() => { // oculta al bajar, muestra al subir
    let last = 0;
    const f = () => { const y = window.scrollY; setHidden(y > last && y > 300); last = y; };
    window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("lenis-stopped", menu); }, [menu]);
  const go = (id: string) => { setMenu(false); setTimeout(() => scrollToId(id), menu ? 350 : 0); };

  return (
    <>
      <header ref={ref} style={{ opacity: 0 }} className={`fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 transition-transform duration-500 md:pt-5 ${hidden && !menu ? "-translate-y-[140%]" : ""}`}>
        <nav aria-label="Principal" className="glass !bg-espresso/60 flex w-full max-w-5xl items-center justify-between rounded-full py-2 pl-5 pr-2 text-warm gap-2 min-w-0">
          <a href="#inicio" onClick={(e) => { e.preventDefault(); go("inicio"); }} className="display shrink-0 whitespace-nowrap text-[.95rem] tracking-[.1em] sm:text-xl sm:tracking-[.18em]">{site.brand.name}</a>
          <ul className="hidden items-center gap-8 md:flex">
            {site.nav.map((n) => (
              <li key={n.id}><a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); go(n.id); }} className="group relative text-[.7rem] uppercase tracking-[.22em] opacity-80 transition hover:opacity-100">
                {n.label}<span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" />
              </a></li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <Magnetic strength={0.25}>
              <button data-cart-target onClick={() => setOpen(true)} aria-label={`Abrir pedido, ${count} artículos`} className="btn btn-gold !px-5 !py-3">
                <ShoppingBag size={16} aria-hidden /><span className="hidden sm:inline">Mi pedido</span>
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-espresso px-1 text-[.65rem] text-gold">{count}</span>
              </button>
            </Magnetic>
            <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label={menu ? "Cerrar menú" : "Abrir menú"} className="grid h-11 w-11 place-items-center rounded-full md:hidden">
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div initial={{ clipPath: "circle(0% at calc(100% - 40px) 40px)" }} animate={{ clipPath: "circle(150% at calc(100% - 40px) 40px)" }} exit={{ clipPath: "circle(0% at calc(100% - 40px) 40px)" }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-espresso/95 px-8 text-warm backdrop-blur-xl md:hidden" role="dialog" aria-label="Menú">
            <ul className="space-y-2">
              {site.nav.map((n, i) => (
                <motion.li key={n.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.6 }}>
                  <a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); go(n.id); }} className="display block py-2 text-6xl">{n.label}</a>
                </motion.li>
              ))}
            </ul>
            <p className="eyebrow mt-10">{site.brand.claim}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
