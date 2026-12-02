"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { visibleProducts } from "@/config/products";
import { useDeviceTier } from "@/lib/useDeviceTier";
import { AgeGate, readAgeOk } from "./AgeGate";
import { Catalog } from "./Catalog";
import { Footer, Header, Responsible, WhatsAppFloat } from "./Chrome";
import { Hero } from "./Hero";
import { ProductModal } from "./ProductModal";
import type { StageControls } from "./three/Scene";

export function Experience() {
  const products = visibleProducts;
  const reduced = useReducedMotion() ?? false;
  const tier = useDeviceTier();
  const [ageOk, setAgeOk] = useState<boolean | null>(null);
  const [active, setActive] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [detail, setDetail] = useState<number | null>(null);
  const controls = useRef<StageControls>({ rotVel: 0, dragging: false, zoom: 1, autoRotate: true, reduced: false });

  useEffect(() => setAgeOk(readAgeOk()), []);
  useEffect(() => {
    if (reduced) setAutoRotate(false);
  }, [reduced]);
  useEffect(() => {
    controls.current.autoRotate = autoRotate;
    controls.current.reduced = reduced;
  }, [autoRotate, reduced]);

  // Ambientación de la interfaz según el producto (variables CSS animadas con @property).
  useEffect(() => {
    const a = products[active].ambience;
    const r = document.documentElement.style;
    r.setProperty("--amb-key", a.key);
    r.setProperty("--amb-rim", a.rim);
    r.setProperty("--amb-bg", a.bg);
  }, [active, products]);

  // Teclado: ← → para cambiar de botella.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (detail !== null || !ageOk) return;
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea")) return;
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % products.length);
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + products.length) % products.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, ageOk, products.length]);

  const closeDetail = useCallback(() => setDetail(null), []);
  const select = useCallback((i: number) => setActive(i), []);

  return (
    <>
      <AgeGate open={ageOk !== true} onConfirm={() => setAgeOk(true)} />
      <Header />
      <main>
        {/* El visor 3D sólo se monta tras confirmar la edad (ahorra recursos). */}
        <Hero
          products={products}
          active={active}
          setActive={select}
          autoRotate={autoRotate}
          toggleRotate={() => setAutoRotate((v) => !v)}
          controls={controls}
          tier={ageOk ? tier : "pending"}
        />
        <Catalog products={products} onDetails={setDetail} />
        <Responsible />
      </main>
      <Footer />
      {ageOk && <WhatsAppFloat product={products[active]} />}
      <ProductModal
        product={detail === null ? null : products[detail]}
        onClose={closeDetail}
        onView3D={() => {
          if (detail !== null) setActive(detail);
          setDetail(null);
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }}
      />
    </>
  );
}
