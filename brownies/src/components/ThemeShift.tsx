"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@/lib/ease";
gsap.registerPlugin(ScrollTrigger);

const themes: Record<string, { bg: string; fg: string }> = { dark: { bg: "#1F130B", fg: "#FFFDF9" }, choc: { bg: "#2E1E13", fg: "#FFFDF9" }, wood: { bg: "#2E1E13", fg: "#F4EBDD" }, light: { bg: "#2E1E13", fg: "#F4EBDD" }, ivory: { bg: "#FBF7F0", fg: "#2A1A10" } };

/** Cambia el fondo del sitio según la sección visible (data-theme). */
export default function ThemeShift() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = "";
    const secs = () => Array.from(document.querySelectorAll<HTMLElement>("[data-theme]"));
    const check = () => {
      const y = window.innerHeight * 0.55;
      const s = secs().find((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
      const key = s?.dataset.theme;
      if (!key || key === current || !themes[key]) return;
      current = key;
      gsap.to(document.body, { backgroundColor: themes[key].bg, color: themes[key].fg, duration: reduced ? 0 : 0.9, ease: "inout", overwrite: true });
    };
    const ctx = gsap.context(() => { ScrollTrigger.create({ start: 0, end: "max", onUpdate: check, onRefresh: check }); });
    window.addEventListener("scroll", check, { passive: true });
    check();
    return () => { ctx.revert(); window.removeEventListener("scroll", check); };
  }, []);
  return null;
}
