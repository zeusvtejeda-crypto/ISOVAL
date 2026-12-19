"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { visibleProducts } from "@/config/products";
import { useDeviceTier } from "@/lib/useDeviceTier";
import { Catalog } from "./Catalog";
import { Promos } from "./Promos";
import { Extras } from "./Extras";
import { extras } from "@/config/extras";
import { Aging } from "./Aging";
import { AgeGate } from "./AgeGate";
import { Guide } from "./Guide";
import { Faq } from "./Faq";
import { Why } from "./Why";
import { Cart } from "./Cart";
import { InfoStrip } from "./InfoStrip";
import type { Product } from "@/config/products";
import type { Cart as CartT } from "@/lib/cart";
import { Contact, Footer, Header, Responsible, WhatsAppFloat } from "./Chrome";
import { Cursor, Intro, Marquee, ScrollProgress } from "./motion";
import { siteConfig } from "@/config/site";
import { Hero } from "./Hero";
import { ProductModal } from "./ProductModal";
import type { StageControls } from "./three/Scene";

export function Experience() {
  const products = visibleProducts;
  const reduced = useReducedMotion() ?? false;
  const tier = useDeviceTier();
  const [active, setActive] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [detail, setDetail] = useState<number | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartT>({});
  const [cartOpen, setCartOpen] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("ra-cart");
      if (raw) setCart(JSON.parse(raw));
    } catch {}
  }, []);
  const setQty = useCallback((id: string, q: number) => {
    setCart((c) => {
      const n = { ...c };
      if (q > 0) n[id] = Math.min(q, 24);
      else delete n[id];
      try {
        localStorage.setItem("ra-cart", JSON.stringify(n));
      } catch {}
      return n;
    });
  }, []);
  const addToCart = useCallback((p: Product) => {
    setCart((c) => {
      const n = { ...c, [p.id]: Math.min((c[p.id] ?? 0) + 1, 24) };
      try {
        localStorage.setItem("ra-cart", JSON.stringify(n));
      } catch {}
      return n;
    });
  }, []);
  const addDeal = useCallback((items: { id: string; qty: number }[]) => {
    setCart((c) => {
      const n = { ...c };
      for (const it of items) n[it.id] = Math.min((n[it.id] ?? 0) + it.qty, 24);
      try {
        localStorage.setItem("ra-cart", JSON.stringify(n));
      } catch {}
      return n;
    });
    setCartOpen(true);
  }, []);
  const controls = useRef<StageControls>({ rotVel: 0, dragging: false, zoom: 1, autoRotate: true, reduced: false });

  // En móvil el panel del visor ya trae WhatsApp: el botón flotante aparece al salir del visor.
  useEffect(() => {
    const el = document.getElementById("inicio");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroVisible(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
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
      if (detail !== null) return;
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea")) return;
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % products.length);
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + products.length) % products.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, products.length]);

  const closeDetail = useCallback(() => setDetail(null), []);
  const select = useCallback((i: number) => setActive(i), []);

  return (
    <>
      <Intro brand={siteConfig.brand} onDone={() => setReady(true)} />
      <AgeGate ready={ready} />
      <ScrollProgress />
      <Cursor />
      <Header ready={ready} />
      <main>
        <Hero
          products={products}
          active={active}
          setActive={select}
          autoRotate={autoRotate}
          toggleRotate={() => setAutoRotate((v) => !v)}
          controls={controls}
          tier={tier}
          ready={ready}
          onAdd={addToCart}
        />
        <Marquee items={["1800", "Don Julio", "Herradura", "Maestro Dobel", "Gran Centenario"]} />
        <InfoStrip />
        <Promos products={products} onAddDeal={addDeal} />
        <Catalog products={products} onDetails={setDetail} onAdd={addToCart} />
        <Extras onAdd={addToCart} />
        <Why />
        <Aging products={products} onDetails={setDetail} />
        <Guide />
        <Faq />
        <Contact />
        <Responsible />
      </main>
      <Footer />
      <WhatsAppFloat product={products[active]} hideOnMobile={heroVisible} />
      <Cart cart={cart} setQty={setQty} products={[...products, ...extras]} open={cartOpen} setOpen={setCartOpen} />
      <ProductModal
        product={detail === null ? null : products[detail]}
        onClose={closeDetail}
        onAdd={addToCart}
        onView3D={() => {
          if (detail !== null) setActive(detail);
          setDetail(null);
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }}
      />
    </>
  );
}
