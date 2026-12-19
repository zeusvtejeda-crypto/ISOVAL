"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const SmoothScroll = dynamic(() => import("./SmoothScroll"), { ssr: false });
const ThemeShift = dynamic(() => import("./ThemeShift"), { ssr: false });
const FluidScroll = dynamic(() => import("./FluidScroll"), { ssr: false });
const Cursor = dynamic(() => import("./Cursor"), { ssr: false });

/** Efectos de scroll/cursor: se cargan cuando el navegador está libre, para no bloquear el primer pintado. */
export default function Deferred() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const w = window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    const go = () => setOn(true);
    const id = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 1200);
    const first = () => go();
    window.addEventListener("pointerdown", first, { once: true, passive: true });
    window.addEventListener("scroll", first, { once: true, passive: true });
    return () => { window.removeEventListener("pointerdown", first); window.removeEventListener("scroll", first); if (!w.requestIdleCallback) clearTimeout(id); };
  }, []);
  if (!on) return null;
  return <><SmoothScroll /><ThemeShift /><FluidScroll /><Cursor /></>;
}
