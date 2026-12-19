"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";

const KEY = "ra-age";

/**
 * Verificación de mayoría de edad. El contenido sigue en el HTML (indexable) y solo se
 * superpone tras la hidratación; los menores no pueden continuar. Se recuerda con localStorage.
 */
export function AgeGate({ ready }: { ready: boolean }) {
  const [state, setState] = useState<"unknown" | "ask" | "minor" | "ok">("unknown");
  const yes = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      setState(v === "1" ? "ok" : sessionStorage.getItem("ra-minor") === "1" ? "minor" : "ask");
    } catch {
      setState("ask");
    }
  }, []);

  const open = ready && (state === "ask" || state === "minor");

  // Mientras está abierto: el resto de la página no recibe foco ni clics (accesibilidad).
  useEffect(() => {
    if (!open) return;
    const els = Array.from(document.querySelectorAll("header, main, footer")) as HTMLElement[];
    els.forEach((e) => e.setAttribute("inert", ""));
    document.body.style.overflow = "hidden";
    yes.current?.focus();
    return () => {
      els.forEach((e) => e.removeAttribute("inert"));
      document.body.style.overflow = "";
    };
  }, [open, state]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
          <div role="dialog" aria-modal="true" aria-labelledby="age-title" className="glass relative w-full max-w-md rounded-[28px] p-7 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-112.png" alt="" width={56} height={56} className="mx-auto h-14 w-14 rounded-full" />
            {state === "minor" ? (
              <>
                <h2 id="age-title" className="font-display mt-4 text-3xl text-white">Este sitio es solo para mayores de edad.</h2>
                <p className="mt-3 text-sm text-white/70">La venta y publicidad de bebidas alcohólicas está dirigida exclusivamente a mayores de 18 años.</p>
              </>
            ) : (
              <>
                <p className="eyebrow mt-4">{siteConfig.brand}</p>
                <h2 id="age-title" className="font-display mt-2 text-3xl text-white">¿Eres mayor de 18 años?</h2>
                <p className="mt-3 text-sm text-white/70">Necesitamos confirmarlo para mostrarte nuestra selección de destilados.</p>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  <button
                    ref={yes}
                    type="button"
                    className="btn-gold justify-center"
                    onClick={() => {
                      try {
                        localStorage.setItem(KEY, "1");
                      } catch {}
                      setState("ok");
                    }}
                  >
                    Sí, soy mayor
                  </button>
                  <button
                    type="button"
                    className="btn-glass justify-center"
                    onClick={() => {
                      try {
                        sessionStorage.setItem("ra-minor", "1");
                      } catch {}
                      setState("minor");
                    }}
                  >
                    No
                  </button>
                </div>
              </>
            )}
            <p className="mt-5 text-[11px] leading-relaxed text-white/50">Consumo responsable. El abuso en el consumo de alcohol es nocivo para la salud.</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
