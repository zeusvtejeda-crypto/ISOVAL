"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
// Reveal al hacer scroll + parallax ligero. Respeta prefers-reduced-motion.
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-r]"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(e => io.observe(e));
    const hero = document.querySelector<HTMLElement>(".hero-bg"); let raf = 0;
    const f = () => { raf = 0; if (hero && scrollY < 900) hero.style.transform = `translate3d(0,${Math.round(scrollY * 0.12)}px,0) scale(1.06)`; };
    const on = () => { if (!raf) raf = requestAnimationFrame(f); };
    if (hero) addEventListener("scroll", on, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", on); };
  }, [path]);
  return null;
}
