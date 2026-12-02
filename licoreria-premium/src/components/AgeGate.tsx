"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";

export function readAgeOk(): boolean {
  try {
    const v = localStorage.getItem(siteConfig.ageGateKey);
    return !!v && Date.now() < Number(v);
  } catch {
    return false;
  }
}

export function AgeGate({ open, onConfirm }: { open: boolean; onConfirm: () => void }) {
  const [denied, setDenied] = useState(false);

  const confirm = () => {
    try {
      localStorage.setItem(siteConfig.ageGateKey, String(Date.now() + siteConfig.ageGateDays * 864e5));
    } catch {
      /* navegación privada: se pide de nuevo la próxima vez */
    }
    onConfirm();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-[#050505] px-6"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-title"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(216,192,138,.14),transparent_60%)]" />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="relative w-full max-w-md text-center">
            <p className="eyebrow">{siteConfig.brand}</p>
            <h1 id="age-title" className="font-display mt-4 text-4xl leading-tight text-white md:text-5xl">
              {denied ? "Te esperamos pronto." : "¿Eres mayor de 18 años?"}
            </h1>
            {denied ? (
              <p className="mt-5 text-sm text-white/55">Este sitio exhibe bebidas alcohólicas y es exclusivo para mayores de edad.</p>
            ) : (
              <>
                <p className="mt-5 text-sm text-white/55">Para continuar confirma que tienes la edad legal para consumir bebidas alcohólicas.</p>
                <div className="mt-8 flex justify-center gap-3">
                  <button onClick={confirm} className="btn-gold min-w-32 justify-center" autoFocus>Sí, soy mayor</button>
                  <button onClick={() => setDenied(true)} className="btn-glass min-w-32 justify-center">No</button>
                </div>
              </>
            )}
            <p className="mx-auto mt-10 flex max-w-sm items-start gap-2 text-left text-[11px] leading-relaxed text-white/35">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              Esta confirmación digital no sustituye la verificación de edad. Se solicitará identificación oficial al momento de la venta o entrega.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
