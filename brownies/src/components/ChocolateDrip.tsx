"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Escena 2 · El chocolate: goteo que baja con el scroll (solo transform, sin bloquear el desplazamiento). */
export default function ChocolateDrip() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-drip]", { scaleY: 0.05 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: el, start: "top 95%", end: "bottom 45%", scrub: 0.6 } });
      gsap.fromTo("[data-drop]", { y: -30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, ease: "silk", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: 0.6 } });
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} aria-hidden className="relative -mt-px h-[clamp(90px,16vw,200px)] overflow-hidden bg-espresso">
      <svg data-drip viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs><linearGradient id="choco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2013" /><stop offset="1" stopColor="#2E1E13" /></linearGradient></defs>
        <path fill="url(#choco)" d="M0 0H1200V70C1170 70 1160 150 1130 150S1090 70 1050 70 1010 110 985 110 950 70 900 70 870 185 835 185 800 70 740 70 705 130 675 130 640 70 580 70 550 160 520 160 490 70 430 70 400 120 370 120 340 70 280 70 245 175 210 175 175 70 120 70 90 130 60 130 30 70 0 70Z" />
        <path fill="none" stroke="#C9A45C" strokeOpacity=".35" strokeWidth="1.5" d="M0 70C30 70 40 130 60 130S90 70 120 70 175 175 210 175 245 70 280 70" />
      </svg>
      {[18, 47, 76].map((l) => <span key={l} data-drop className="absolute top-[55%] h-3 w-2 rounded-full bg-[#3A2013]" style={{ left: l + "%" }} />)}
    </div>
  );
}
