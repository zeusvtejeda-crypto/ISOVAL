"use client";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";

/** Hover 3D + reflejo luminoso (variables --mx/--my usadas por .glass::before). */
export default function Tilt({ children, className = "", max = 9 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = () => typeof window !== "undefined" && window.matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches;
  const move = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || !fine()) return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", px * 100 + "%"); el.style.setProperty("--my", py * 100 + "%");
    gsap.to(el, { rotateY: (px - 0.5) * max * 2, rotateX: -(py - 0.5) * max * 2, duration: 0.5, ease: "power3.out", transformPerspective: 1000, overwrite: "auto" });
  };
  const leave = () => ref.current && gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,.6)" });
  return <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={className} style={{ transformStyle: "preserve-3d" }}>{children}</div>;
}
