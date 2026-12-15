"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AtSign, Mail, MessageCircle } from "lucide-react";
import { site } from "@/config/site";
import { generalMessage, hasPhone, waLink } from "@/lib/whatsapp";
import { scrollToId } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-foot-brand] span", { yPercent: 100 }, { yPercent: 0, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom bottom", scrub: true } });
      gsap.fromTo("[data-foot-line]", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 85%", end: "center bottom", scrub: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <footer ref={ref} data-theme="dark" className="wood relative overflow-hidden px-5 pb-24 pt-14 md:px-12 md:pb-10">
      <div data-foot-line className="mb-8 h-px origin-left bg-gradient-to-r from-gold via-gold/40 to-transparent" />
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-3">
        <div><p className="eyebrow mb-3">{site.brand.city}, {site.brand.state}</p><p className="max-w-xs opacity-70">{site.brand.claim}. Pedidos por WhatsApp, sujetos a confirmación de disponibilidad, costo y entrega.</p></div>
        <ul className="space-y-2">{site.nav.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id); }} className="text-sm uppercase tracking-[.2em] opacity-70 transition hover:text-gold hover:opacity-100">{n.label}</a></li>)}</ul>
        <ul className="space-y-3 text-sm">
          {hasPhone() && <li><a className="flex items-center gap-2 hover:text-gold" href={waLink(generalMessage)} target="_blank" rel="noopener"><MessageCircle size={16} />WhatsApp</a></li>}
          {site.contact.instagram && <li><a className="flex items-center gap-2 hover:text-gold" href={site.contact.instagram} target="_blank" rel="noopener"><AtSign size={16} />Instagram</a></li>}
          {site.contact.email && <li><a className="flex items-center gap-2 hover:text-gold" href={`mailto:${site.contact.email}`}><Mail size={16} />{site.contact.email}</a></li>}
        </ul>
      </div>
      <div data-foot-brand className="display mt-8 flex justify-center overflow-hidden whitespace-nowrap text-[clamp(2rem,10vw,16rem)] leading-[1.2] text-gold/90" aria-hidden>
        {site.brand.name.split("").map((c, i) => <span key={i} className="inline-block">{c === " " ? " " : c}</span>)}
      </div>
      <p className="mt-8 text-center text-xs opacity-40">© {new Date().getFullYear()} {site.brand.name} · {site.brand.city}, {site.brand.state}</p>
    </footer>
  );
}
