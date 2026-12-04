"use client";
import { useEffect, useRef } from "react";
import { motion, reduced } from "@/lib/motion";
import { Logo } from "./ui";

/** Preloader cinematográfico (GSAP Timeline ≈1.8 s). No bloquea: el overlay no captura el puntero salvo "Omitir", y se muestra una vez por sesión. */
export function CinematicIntro() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current, html = document.documentElement; if (!el) return;
    const done = () => { try { sessionStorage.setItem("dx-pl", "1"); } catch {} html.classList.add("no-pl"); };
    if (html.classList.contains("no-pl") || reduced()) { done(); return; }
    const { gsap } = motion(); let tl: gsap.core.Timeline | null = null; let started = false;
    const q = (s: string) => el.querySelector(s);
    const start = () => {
      if (started) return; started = true;
      const path = q(".dx-path") as SVGPathElement; gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(q(".dx-intro-logo"), { opacity: 0, scale: 0.8, y: 10 }); gsap.set(q(".dx-intro-title"), { opacity: 0 });
      tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
      tl.to(q(".dx-intro-logo"), { opacity: 1, scale: 1, y: 0, duration: 0.55 })
        .to(path, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, "-=0.25")
        .to(q(".dx-intro-title"), { opacity: 1, duration: 0.25 }, "-=0.7")
        .to(q(".dx-intro-title"), { backgroundPosition: "0% 0", duration: 0.75, ease: "power2.inOut" }, "<")
        .to(q(".dx-intro-inner"), { y: -30, opacity: 0, duration: 0.35, ease: "power2.in" }, "+=0.05")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "power4.inOut" }, "-=0.15");
    };
    const ready = () => (document.readyState === "complete" ? start() : window.addEventListener("load", start, { once: true }));
    ready(); const cap = window.setTimeout(start, 900); // nunca espera más de lo necesario
    const skip = (e: KeyboardEvent) => { if (e.key === "Escape") tl ? tl.timeScale(8) : done(); };
    window.addEventListener("keydown", skip);
    (el as HTMLElement & { _skip?: () => void })._skip = () => (tl ? tl.timeScale(8) : done());
    return () => { window.clearTimeout(cap); window.removeEventListener("keydown", skip); tl?.kill(); };
  }, []);
  return (
    <div ref={root} className="dx-intro" style={{ pointerEvents: "none" }}>
      <div className="dx-intro-inner">
        <div className="dx-intro-logo"><Logo size={72} /></div>
        <svg width="min(420px,80vw)" height="40" viewBox="0 0 420 40" aria-hidden style={{ overflow: "visible" }}><path className="dx-path" pathLength={1} d="M4 30 C90 30 110 8 200 8 S330 32 416 12" fill="none" stroke="#568EF9" strokeWidth="2" strokeLinecap="round" /></svg>
        <div className="dx-intro-title">Academia Real de Manejo</div>
      </div>
      <button className="dx-btn dx-skip sm" style={{ pointerEvents: "auto" }} onClick={() => (root.current as (HTMLDivElement & { _skip?: () => void }) | null)?._skip?.()}>Omitir</button>
    </div>
  );
}
