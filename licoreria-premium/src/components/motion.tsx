"use client";

/**
 * Animaciones de la experiencia (estilo ISOVAL): intro, texto por palabras,
 * barra de progreso, cinta de marcas, cursor dorado y revelado con cortina.
 * Todas respetan `prefers-reduced-motion`.
 */
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useMotionValue } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------- Intro al abrir la página ---------------- */
export function Intro({ brand, onDone }: { brand: string; onDone: () => void }) {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("ra-intro") === "1";
      sessionStorage.setItem("ra-intro", "1");
    } catch {
      /* sin almacenamiento: se muestra igual */
    }
    const ms = 300; // intro breve: no retrasa el LCP
    void seen;
    const t = setTimeout(() => setShow(false), ms);
    return () => clearTimeout(t);
  }, [reduced]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-[#050505]"
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease } }}
          style={{ clipPath: "inset(0 0 0% 0)" }}
          aria-hidden
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(216,192,138,.12),transparent_55%)]" />
          <div className="relative text-center">
            <div className="flex justify-center overflow-hidden">
              {brand.split("").map((ch, i) => (
                <motion.span
                  key={i}
                  className="font-display inline-block text-5xl text-white md:text-7xl"
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.045, duration: 0.9, ease }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </div>
            <motion.div
              className="mx-auto mt-5 h-px w-48 origin-left bg-gradient-to-r from-transparent via-[#d8c08a] to-transparent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.7, duration: 1.1, ease }}
            />
            <motion.p
              className="eyebrow mt-4"
              initial={{ opacity: 0, letterSpacing: "0.6em" }}
              animate={{ opacity: 1, letterSpacing: "0.32em" }}
              transition={{ delay: 1, duration: 1, ease }}
            >
              Colección de licores
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Texto que entra palabra por palabra ---------------- */
export function SplitText({
  text,
  className = "",
  wordClassName = "",
  show,
  inView,
  delay = 0,
  stagger = 0.08,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  /** Control manual (p. ej. tras la intro). */
  show?: boolean;
  /** Animar al entrar en pantalla. */
  inView?: boolean;
  delay?: number;
  stagger?: number;
}) {
  const words = text.split(" ");
  const variants = {
    hidden: { y: "110%" },
    visible: (i: number) => ({ y: "0%", transition: { delay: delay + i * stagger, duration: 1, ease } }),
  };
  const trigger = inView
    ? { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-60px" } }
    : { initial: "hidden", animate: show === false ? "hidden" : "visible" };
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span className={`inline-block ${wordClassName}`} custom={i} variants={variants} {...trigger}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ---------------- Barra de progreso de scroll ---------------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-[#a8854a] via-[#ead7a8] to-[var(--amb-key)]"
      style={{ scaleX }}
      aria-hidden
    />
  );
}

/* ---------------- Cinta de marcas en movimiento ---------------- */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/5 py-6 md:py-8" aria-hidden>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#050505] to-transparent md:w-40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#050505] to-transparent md:w-40" />
      <div className="marquee-track flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((t, i) => (
              <span key={`${k}-${i}`} className="flex items-center">
                <span className={`font-display whitespace-nowrap px-6 text-4xl md:px-10 md:text-7xl ${i % 2 ? "text-outline italic" : "text-white/85"}`}>{t}</span>
                <span className="text-xl text-gold md:text-2xl">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Cursor dorado (solo mouse) ---------------- */
export function Cursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 350, damping: 30, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 350, damping: 30, mass: 0.4 });

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHover(!!(e.target as HTMLElement).closest("a,button,[role=tab]"));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduced, x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[80] rounded-full border border-[#d8c08a]/70 mix-blend-difference"
        style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}
        animate={{ width: hover ? 56 : 30, height: hover ? 56 : 30, opacity: 1 }}
        transition={{ duration: 0.3, ease }}
        aria-hidden
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[80] h-1.5 w-1.5 rounded-full bg-[#d8c08a]"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        aria-hidden
      />
    </>
  );
}

/* ---------------- Revelado con cortina al hacer scroll ---------------- */
export function CurtainReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  // El observador vive en el contenedor SIN recorte: un elemento con clip-path al 100%
  // cuenta como "fuera de pantalla" y nunca dispararía la animación ni la carga de la imagen.
  return (
    <motion.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.15 }}>
      <motion.div
        className="h-full w-full"
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08 },
          shown: { clipPath: "inset(0% 0% 0% 0%)", scale: 1, transition: { duration: 1.2, delay, ease } },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ---------------- Indicador para bajar ---------------- */
export function ScrollCue() {
  return (
    <a href="#catalogo" className="group flex flex-col items-center gap-3 text-[9px] uppercase tracking-[0.3em] text-white/65 hover:text-white/70">
      <span className="relative h-12 w-px overflow-hidden bg-white/10">
        <span className="scroll-cue-dot absolute left-0 top-0 h-1/2 w-px bg-[#d8c08a]" />
      </span>
      Desliza
    </a>
  );
}
