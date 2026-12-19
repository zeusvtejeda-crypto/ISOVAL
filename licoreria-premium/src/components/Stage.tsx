"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/config/products";
import type { DeviceTier } from "@/lib/useDeviceTier";
import type { StageControls } from "./three/Scene";
import { BottleArt } from "./ui/BottleArt";
import { AnimatePresence, motion } from "framer-motion";

const Scene = dynamic(() => import("./three/Scene"), { ssr: false, loading: () => null });

interface Props {
  products: Product[];
  active: number;
  onSelect: (i: number) => void;
  controls: React.MutableRefObject<StageControls>;
  tier: DeviceTier;
}

/**
 * Capa de interacción sobre la escena: arrastre para girar, pellizco para zoom.
 * `touch-action: pan-y` conserva el scroll vertical en móviles.
 */
export function Stage({ products, active, onSelect, controls, tier }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; z: number } | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    const onVis = () => setInView(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const dist = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const onDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) pinch.current = { d: dist(), z: controls.current.zoom };
    controls.current.dragging = pointers.current.size === 1;
  };
  const onMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      controls.current.zoom = clampZoom(pinch.current.z * (dist() / pinch.current.d));
      return;
    }
    if (controls.current.dragging) controls.current.rotVel = dx * 0.008;
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) controls.current.dragging = false;
  };

  // Rendimiento: la foto 2D es lo primero que se pinta (LCP). WebGL sólo se carga en escritorio
  // con puntero fino, ya terminada la carga y con el navegador libre; en móvil se queda la versión 2D.
  const [upgrade, setUpgrade] = useState(false);
  useEffect(() => {
    if (tier !== "high" && tier !== "low") return;
    if (!window.matchMedia("(min-width: 900px) and (pointer: fine)").matches) return;
    let t: number | undefined;
    const go = () => {
      const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(() => setUpgrade(true), { timeout: 2500 });
      else t = window.setTimeout(() => setUpgrade(true), 1200);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => { window.removeEventListener("load", go); if (t) clearTimeout(t); };
  }, [tier]);
  const webgl = upgrade;

  return (
    <div
      ref={wrap}
      className="absolute inset-0 select-none"
      style={{ touchAction: "pan-y" }}
      onPointerDown={webgl ? onDown : undefined}
      onPointerMove={webgl ? onMove : undefined}
      onPointerUp={webgl ? onUp : undefined}
      onPointerCancel={webgl ? onUp : undefined}
      onPointerLeave={webgl ? onUp : undefined}
    >
      {webgl ? (
        <Scene
          products={products}
          active={active}
          onSelect={onSelect}
          controls={controls}
          hq={tier === "high"}
          running={inView}
        />
      ) : (
        <Fallback2D product={products[active]} />
      )}
    </div>
  );
}

export function clampZoom(z: number) {
  return Math.min(1.7, Math.max(0.75, z));
}

/** Alternativa sin WebGL: fotografía (o silueta) con flotación sutil. No simula rotación 360. */
function Fallback2D({ product }: { product: Product }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pt-10">
      <div className="pedestal-2d" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[52svh] w-[40vw] max-w-[260px] animate-float"
        >
          <BottleArt product={product} sizes="260px" priority />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
