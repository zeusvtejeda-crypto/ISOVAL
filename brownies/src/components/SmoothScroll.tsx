"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Lenis solo con movimiento permitido y puntero fino/táctil sin interferir con scroll nativo de iOS. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.05, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const lock = () => lenis.stop(), unlock = () => lenis.start();
    window.addEventListener("scroll:lock", lock); window.addEventListener("scroll:unlock", unlock);
    if (document.documentElement.dataset.intro !== "done") lenis.stop();
    return () => { gsap.ticker.remove(tick); lenis.destroy(); delete (window as unknown as { __lenis?: Lenis }).__lenis; window.removeEventListener("scroll:lock", lock); window.removeEventListener("scroll:unlock", unlock); };
  }, []);
  return null;
}
