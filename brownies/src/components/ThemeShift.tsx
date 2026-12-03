"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const themes: Record<string, { bg: string; fg: string }> = { dark: { bg: "#241713", fg: "#FFFDF9" }, choc: { bg: "#36221A", fg: "#FFFDF9" }, light: { bg: "#F8F3EA", fg: "#241713" } };

/** Cambia el fondo del sitio según la sección visible (data-theme). */
export default function ThemeShift() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>("[data-theme]").forEach((s) => {
        const t = themes[s.dataset.theme!]; if (!t) return;
        const apply = () => gsap.to(document.body, { backgroundColor: t.bg, color: t.fg, duration: reduced ? 0 : 0.9, ease: "power2.inOut", overwrite: "auto" });
        ScrollTrigger.create({ trigger: s, start: "top 55%", end: "bottom 55%", onEnter: apply, onEnterBack: apply });
      });
    });
    return () => ctx.revert();
  }, []);
  return null;
}
