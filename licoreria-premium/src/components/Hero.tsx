"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Hand, Pause, Play, Plus, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/config/products";
import type { DeviceTier } from "@/lib/useDeviceTier";
import { Stage, clampZoom } from "./Stage";
import type { StageControls } from "./three/Scene";
import { AvailabilityBadge } from "./ui/AvailabilityBadge";
import { Price } from "./ui/Price";
import { PromoBurst } from "./ui/PromoBurst";
import { ScrollCue, SplitText } from "./motion";

interface Props {
  products: Product[];
  active: number;
  setActive: (i: number) => void;
  autoRotate: boolean;
  toggleRotate: () => void;
  controls: React.MutableRefObject<StageControls>;
  tier: DeviceTier;
  /** La intro terminó: dispara la entrada del titular. */
  ready: boolean;
  onAdd: (p: Product) => void;
}

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ products, active, setActive, autoRotate, toggleRotate, controls, tier, ready, onAdd }: Props) {
  const p = products[active];
  const n = products.length;
  const prev = () => setActive((active - 1 + n) % n);
  const next = () => setActive((active + 1) % n);
  const swipe = useRef<number | null>(null);
  const zoom = (f: number) => (controls.current.zoom = clampZoom(controls.current.zoom * f));
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(window.matchMedia("(min-width: 900px) and (pointer: fine)").matches), []);
  const webgl = fine && (tier === "high" || tier === "low");
  const flat = !p.model3d && !!p.image;

  // Parallax al hacer scroll: el visor se aleja y los textos suben y se desvanecen.
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);
  const show = (d = 0) => ({ opacity: ready ? 1 : 0, y: ready ? 0 : 18, transition: { duration: 1, delay: ready ? d : 0, ease } });

  return (
    <section ref={section} id="inicio" className="relative h-[100svh] min-h-[600px] w-full overflow-hidden" aria-label="Producto destacado">
      <div className="ambient-bg absolute inset-0" />
      <motion.div className="absolute inset-0" style={{ scale: stageScale, opacity: stageOpacity }}>
        <Stage products={products} active={active} onSelect={setActive} controls={controls} tier={tier} />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.75)_100%)]" />
      <div className="pointer-events-none absolute inset-0 hidden md:block bg-[linear-gradient(90deg,rgba(5,5,5,.88)_0%,rgba(5,5,5,.55)_22%,transparent_40%,transparent_62%,rgba(5,5,5,.6)_82%,rgba(5,5,5,.85)_100%)]" />

      {/* Titular */}
      <motion.div style={{ y: textY, opacity: textOpacity }} className="pointer-events-none absolute inset-x-0 top-[calc(max(0.75rem,env(safe-area-inset-top))+4.25rem)] px-5 text-center md:top-28 md:left-10 md:right-auto md:max-w-md md:px-0 md:text-left lg:left-16">
        <motion.p initial={{ opacity: 0, y: 18 }} animate={show(0)} className="eyebrow">
          Licores premium · Tepic, Nayarit
        </motion.p>
        <h1 className="font-display mt-3 text-[1.6rem] leading-[1.1] text-white md:text-[2.6rem] md:leading-[1.05]">
          <SplitText text="El origen de un" show={ready} delay={0.1} />{" "}
          <SplitText text="gran carácter." show={ready} delay={0.35} wordClassName="italic text-gold" />
        </h1>
        <motion.p initial={{ opacity: 0, y: 18 }} animate={show(0.6)} className="mt-3 text-xs leading-relaxed text-white/75 md:text-sm">
          Tequilas y destilados para cada ocasión. Consulta por WhatsApp.
        </motion.p>
        <motion.a href="#catalogo" initial={{ opacity: 0, y: 18 }} animate={show(0.75)} className="btn-gold pointer-events-auto mt-4 inline-flex md:mt-6">
          Explorar selección
        </motion.a>
        <motion.p initial={{ opacity: 0 }} animate={show(0.9)} className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/55 md:mt-3">
          Exclusivo para mayores de 18 años<span className="hidden md:inline"> · Consumo responsable</span>
        </motion.p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0, transition: { delay: 1.2, duration: 1 } }} className="absolute bottom-8 left-10 hidden md:block lg:left-16">
        <ScrollCue />
      </motion.div>

      {/* Nombre del producto (izquierda, escritorio) */}
      <motion.div style={{ opacity: textOpacity }} className="pointer-events-none absolute bottom-28 left-10 hidden max-w-md md:block lg:left-16">
        <AnimatePresence mode="wait">
          <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.7, ease }}>
            <p className="eyebrow">{String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {p.note}</p>
            <p className="font-display mt-2 text-6xl leading-none text-white lg:text-7xl">
              <SplitText text={p.name} show={ready} stagger={0.07} />
            </p>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Ficha (derecha, escritorio) */}
      <motion.div style={{ opacity: textOpacity }} className="absolute bottom-28 right-10 hidden w-64 md:block lg:right-16">
        <AnimatePresence mode="wait">
          <motion.div key={p.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.6, ease }} className="text-right">
          <dl className="space-y-4">
            <div>
              <dt className="eyebrow">Precio</dt>
              <dd className="mt-1"><Price product={p} size="xl" /></dd>
              {p.promo && <dd className="mt-3 flex justify-end"><PromoBurst product={p} variant="tag" className="!text-lg" /></dd>}
            </div>
            {p.presentation && (
              <div>
                <dt className="eyebrow">Presentación</dt>
                <dd className="mt-1 text-white/80">{p.presentation}</dd>
              </div>
            )}
            <div>
              <dt className="eyebrow">Disponibilidad</dt>
              <dd className="mt-2 flex justify-end"><AvailabilityBadge product={p} /></dd>
            </div>
          </dl>
          <div className="mt-5 flex justify-end">
            <button type="button" onClick={() => onAdd(p)} className="btn-gold inline-flex">
              <Plus className="h-4 w-4" /> Agregar al pedido
            </button>
          </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Panel móvil (deslizable) */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={show(0.6)}
        className="absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current == null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 45) (dx < 0 ? next : prev)();
        }}
        style={{ touchAction: "pan-y" }}
      >
        <div className="glass rounded-3xl p-4">
          <AnimatePresence mode="wait">
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45, ease }} className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow">{p.note}</p>
                <p className="font-display truncate text-[1.7rem] leading-tight text-white">{p.name}</p>
                <div className="mt-1.5"><AvailabilityBadge product={p} /></div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <Price product={p} size="lg" />
                <PromoBurst product={p} variant="tag" />
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 flex items-center justify-between gap-2">
            <CarouselNav products={products} active={active} setActive={setActive} prev={prev} next={next} />
            <button type="button" onClick={() => onAdd(p)} className="btn-gold !px-4" aria-label={`Agregar ${p.name} al pedido`}>
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Controles escritorio */}
      <div className="absolute inset-x-0 bottom-8 hidden justify-center md:flex">
        <div className="glass flex items-center gap-2 rounded-full px-2 py-1.5">
          <CarouselNav products={products} active={active} setActive={setActive} prev={prev} next={next} />
        </div>
      </div>

      {/* Herramientas de visor */}
      {webgl && (
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-2 md:right-6">
          <IconBtn label={autoRotate ? "Detener rotación" : "Reanudar rotación"} onClick={toggleRotate}>
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </IconBtn>
          <IconBtn label="Acercar" onClick={() => zoom(1.15)}><ZoomIn className="h-4 w-4" /></IconBtn>
          <IconBtn label="Alejar" onClick={() => zoom(1 / 1.15)}><ZoomOut className="h-4 w-4" /></IconBtn>
        </div>
      )}

      <p className="pointer-events-none absolute inset-x-0 bottom-[5.25rem] hidden items-center justify-center gap-2 text-[9px] uppercase tracking-[0.25em] text-white/60 md:flex">
        {webgl && (<><Hand className="h-3 w-3" /> {flat ? "Arrastra para inclinar" : "Arrastra para girar"} · </>)}
        {p.model3d ? "Modelo 3D" : p.image ? "Imagen del producto" : "Render referencial, no representa el envase oficial"}
      </p>
    </section>
  );
}

function CarouselNav({ products, active, setActive, prev, next }: { products: Product[]; active: number; setActive: (i: number) => void; prev: () => void; next: () => void }) {
  return (
    <div className="flex items-center gap-1">
      <IconBtn label="Botella anterior" onClick={prev} bare><ChevronLeft className="h-4 w-4" /></IconBtn>
      <div className="flex items-center gap-0 px-1" role="tablist" aria-label="Seleccionar botella">
        {products.map((q, i) => (
          <button
            key={q.id}
            role="tab"
            aria-selected={i === active}
            aria-label={q.name}
            onClick={() => setActive(i)}
            className="group grid h-11 min-w-6 place-items-center"
          >
            <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-6 bg-[var(--amb-key)]" : "w-1.5 bg-white/30 group-hover:bg-white/60"}`} />
          </button>
        ))}
      </div>
      <IconBtn label="Botella siguiente" onClick={next} bare><ChevronRight className="h-4 w-4" /></IconBtn>
    </div>
  );
}

function IconBtn({ label, onClick, children, bare }: { label: string; onClick: () => void; children: React.ReactNode; bare?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-full text-white/80 transition hover:text-white active:scale-95 ${bare ? "hover:bg-white/10" : "glass"}`}
    >
      {children}
    </button>
  );
}
