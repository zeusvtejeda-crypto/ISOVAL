"use client";
import { useEffect, useRef } from "react";
import { finePointer, motion, reduced } from "@/lib/motion";

/** Escena original de carretera en perspectiva (vectorial, sin fotografías inventadas). Capas con parallax de puntero y de scroll. */
export function RoadScene({ scroll = true }: { scroll?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el || reduced()) return; const { gsap, ScrollTrigger } = motion();
    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]"));
    const setters = layers.map((l) => ({ x: gsap.quickTo(l, "x", { duration: 1, ease: "power3.out" }), y: gsap.quickTo(l, "y", { duration: 1, ease: "power3.out" }), d: Number(l.dataset.depth) }));
    const mv = (e: MouseEvent) => { const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5; setters.forEach((s) => { s.x(-nx * s.d * 40); s.y(-ny * s.d * 24); }); };
    if (finePointer()) window.addEventListener("mousemove", mv);
    const ctx = gsap.context(() => { if (scroll) layers.forEach((l) => gsap.to(l, { yPercent: Number(l.dataset.depth) * 14, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top top", end: "bottom top", scrub: true } })); }, el);
    return () => { window.removeEventListener("mousemove", mv); ctx.revert(); ScrollTrigger.refresh(); };
  }, [scroll]);
  const rays = Array.from({ length: 13 }, (_, i) => -1200 + i * 200);
  return (
    <div ref={root} className="dx-scene" aria-hidden>
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1220" /><stop offset=".55" stopColor="#14213a" /><stop offset="1" stopColor="#1d3358" /></linearGradient>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#9ec0ff" stopOpacity=".9" /><stop offset=".35" stopColor="#568EF9" stopOpacity=".35" /><stop offset="1" stopColor="#568EF9" stopOpacity="0" /></radialGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#223350" /><stop offset="1" stopColor="#0B1220" /></linearGradient>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1220" stopOpacity="0" /><stop offset="1" stopColor="#0B1220" /></linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#sky)" />
        <g data-depth="0.4"><circle cx="720" cy="430" r="340" fill="url(#sun)" /></g>
        <g data-depth="0.7"><path d="M0 470 L180 420 L330 455 L520 395 L720 450 L930 400 L1120 450 L1300 415 L1440 450 V560 H0Z" fill="#101b30" opacity=".85" /></g>
        <g data-depth="1">
          <path d="M720 440 L-300 900 H1740Z" fill="url(#road)" />
          {rays.map((x) => <line key={x} x1="720" y1="440" x2={x} y2="900" stroke="#568EF9" strokeOpacity=".16" strokeWidth="1.2" />)}
          <line x1="720" y1="440" x2="720" y2="900" stroke="#F6F8FC" strokeOpacity=".7" strokeWidth="5" className="dx-dash" />
          <line x1="720" y1="440" x2="330" y2="900" stroke="#F6F8FC" strokeOpacity=".35" strokeWidth="3" />
          <line x1="720" y1="440" x2="1110" y2="900" stroke="#F6F8FC" strokeOpacity=".35" strokeWidth="3" />
        </g>
        <g data-depth="1.5"><ellipse cx="720" cy="442" rx="300" ry="10" fill="#568EF9" opacity=".45" style={{ filter: "blur(8px)" }} /></g>
        <rect y="560" width="1440" height="340" fill="url(#fade)" />
      </svg>
    </div>
  );
}
