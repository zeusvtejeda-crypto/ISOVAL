"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null), dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    document.body.classList.add("has-cursor");
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.35, ease: "power3" }), ry = gsap.quickTo(ring.current, "y", { duration: 0.35, ease: "power3" });
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.05 }), dy = gsap.quickTo(dot.current, "y", { duration: 0.05 });
    const move = (e: PointerEvent) => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); };
    const over = (e: PointerEvent) => ring.current?.classList.toggle("is-hover", !!(e.target as HTMLElement).closest("a,button,input,select,textarea,[data-cursor]"));
    window.addEventListener("pointermove", move); window.addEventListener("pointerover", over);
    return () => { document.body.classList.remove("has-cursor"); window.removeEventListener("pointermove", move); window.removeEventListener("pointerover", over); };
  }, []);
  return (<><div ref={ring} className="cursor-ring" aria-hidden /><div ref={dot} className="cursor-dot" aria-hidden /></>);
}
