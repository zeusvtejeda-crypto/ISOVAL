"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { finePointer, motion, reduced } from "@/lib/motion";
import { tenant } from "@/lib/tenant";

/** Raíz del sistema visual: aplica el fondo, el grano y el reflejo de vidrio que sigue al puntero. */
export function DxRoot({ children, className = "" }: { children: ReactNode; className?: string }) {
  const onMove = (e: React.PointerEvent) => {
    const g = (e.target as HTMLElement).closest?.(".dx-glass") as HTMLElement | null;
    if (!g) return; const r = g.getBoundingClientRect(); g.style.setProperty("--mx", `${e.clientX - r.left}px`); g.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (<div className={`dx ${className}`} onPointerMove={onMove}><div className="dx-bg" aria-hidden /><div className="dx-grain" aria-hidden />{children}</div>);
}

export function Logo({ size = 34 }: { size?: number }) {
  return (<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fb4ff" /><stop offset="1" stopColor="#568EF9" /></linearGradient></defs>
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#171F2C" stroke="url(#lg)" strokeWidth="1.5" /><path d="M12 35 L24 11 L36 35" fill="none" stroke="url(#lg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M17 28 H31" stroke="#F6F8FC" strokeWidth="2.4" strokeLinecap="round" /></svg>);
}

/** Botón premium con efecto magnético (solo con puntero fino y sin reduced-motion). */
export function PremiumButton({ href, variant = "primary", size, children, arrow, className = "", ...rest }: { href?: string; variant?: "primary" | "ghost"; size?: "sm"; arrow?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current; if (!el || reduced() || !finePointer()) return;
    const { gsap } = motion(); const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }), y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const mv = (e: MouseEvent) => { const r = el.getBoundingClientRect(); x((e.clientX - (r.left + r.width / 2)) * 0.22); y((e.clientY - (r.top + r.height / 2)) * 0.3); };
    const lv = () => { x(0); y(0); };
    el.addEventListener("mousemove", mv); el.addEventListener("mouseleave", lv); return () => { el.removeEventListener("mousemove", mv); el.removeEventListener("mouseleave", lv); };
  }, []);
  const cls = `dx-btn ${variant === "primary" ? "primary" : ""} ${size ?? ""} ${className}`;
  const inner = <>{children}{arrow && <span className="dx-arrow" aria-hidden>→</span>}</>;
  return href ? <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cls}>{inner}</Link> : <button ref={ref as React.Ref<HTMLButtonElement>} className={cls} {...rest}>{inner}</button>;
}

export function GlassNavbar() {
  const [s, setS] = useState(false);
  useEffect(() => { const f = () => setS(window.scrollY > 20); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  return (
    <header className={`dx-nav dx-glass ${s ? "is-scrolled" : ""}`}>
      <Link href="/" className="dx-brand" aria-label={`${tenant.name} · inicio`}><Logo /><span>Academia Real<small>de Manejo · Tepic</small></span></Link>
      <nav className="dx-links" aria-label="Principal"><Link href="/cursos">Cursos</Link><Link href="/reservar">Reservar</Link><Link href="/contacto">Contacto</Link><Link href="/demo">Demo del sistema</Link></nav>
      <PremiumButton href="/reservar" size="sm" arrow>Reservar</PremiumButton>
    </header>
  );
}

export function Footer() {
  return (<footer className="dx-footer"><div className="dx-wrap" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: ".8rem" }}>
    <span>© {new Date().getFullYear()} {tenant.name} · {tenant.city}</span><span>{tenant.signature}</span>
    <span style={{ flexBasis: "100%", fontSize: ".75rem" }}>Aviso de privacidad y términos: borradores pendientes de revisión profesional. Contenido, precios y disponibilidad demostrativos hasta configurar los datos reales.</span></div></footer>);
}

/** Revela (con GSAP + ScrollTrigger) los descendientes con data-rv, escalonados. */
export function AnimatedSection({ children, className = "", as: Tag = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return; const items = el.querySelectorAll<HTMLElement>("[data-rv]");
    if (reduced()) { items.forEach((i) => { i.style.opacity = "1"; i.style.transform = "none"; }); return; }
    const { gsap, ScrollTrigger } = motion();
    const ctx = gsap.context(() => { gsap.fromTo(items, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.09, scrollTrigger: { trigger: el, start: "top 82%", once: true } }); ScrollTrigger.refresh(); }, el);
    return () => ctx.revert();
  }, []);
  const T = Tag as "section";
  return <T ref={ref as React.Ref<HTMLElement>} className={className}>{children}</T>;
}

/** Texto con revelación por máscara, palabra por palabra. Se renderiza en servidor (sin mismatch) y se anima al montar. */
export function SplitReveal({ text, className = "", delay = 0, trigger = false, afterIntro = false, as: Tag = "span" }: { text: string; className?: string; delay?: number; trigger?: boolean; afterIntro?: boolean; as?: "span" | "h1" | "h2" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return; const w = el.querySelectorAll<HTMLElement>(".dx-mask > span");
    if (reduced()) { w.forEach((x) => (x.style.transform = "none")); return; }
    const { gsap } = motion(); gsap.set(w, { yPercent: 115 });
    const ctx = gsap.context(() => { gsap.to(w, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: delay + (afterIntro && !document.documentElement.classList.contains("no-pl") ? 1.45 : 0.1), ...(trigger ? { scrollTrigger: { trigger: el, start: "top 85%", once: true } } : {}) }); }, el);
    return () => ctx.revert();
  }, [delay, trigger, afterIntro]);
  const T = Tag as "span";
  return <T ref={ref as React.Ref<HTMLSpanElement>} className={className} aria-label={text}>{text.split(" ").map((p, i) => <span key={i} aria-hidden className="dx-mask" style={{ display: "inline-block", marginRight: ".24em" }}><span>{p}</span></span>)}</T>;
}

export function PremiumInput({ id, label, value, onChange, validate, type = "text", inputMode, autoComplete, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; validate: (v: string) => string | null; type?: string; inputMode?: "tel" | "email" | "text"; autoComplete?: string; hint?: string }) {
  const [touched, setTouched] = useState(false); const err = validate(value); const show = touched || value.length > 0;
  const state = !show ? "" : err ? (touched ? "bad" : "") : "ok";
  return (<div className={`dx-field ${state}`}><input id={id} type={type} inputMode={inputMode} autoComplete={autoComplete} placeholder=" " value={value} onChange={(e) => onChange(e.target.value)} onBlur={() => setTouched(true)} aria-invalid={state === "bad"} aria-describedby={`${id}-m`} /><label htmlFor={id}>{label}</label>
    <div id={`${id}-m`} className="msg" role={state === "bad" ? "alert" : undefined}>{state === "bad" ? err : state === "ok" ? "✓ Listo" : hint ?? ""}</div></div>);
}

export function StatusIndicator({ kind, title, children, action }: { kind: "info" | "ok" | "warn" | "bad"; title: string; children?: ReactNode; action?: ReactNode }) {
  const ic = { info: "i", ok: "✓", warn: "!", bad: "×" }[kind];
  return (<div className={`dx-status ${kind}`} role={kind === "bad" || kind === "warn" ? "alert" : "status"}><div className="ic" aria-hidden>{ic}</div><div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{title}</div>{children && <div className="dx-muted" style={{ fontSize: ".88rem", marginTop: ".2rem" }}>{children}</div>}{action && <div style={{ marginTop: ".7rem" }}>{action}</div>}</div></div>);
}

export const LoadingSkeleton = ({ rows = 3, h = "3.2rem" }: { rows?: number; h?: string }) => (<div aria-busy="true" aria-label="Cargando" style={{ display: "grid", gap: ".6rem" }}>{Array.from({ length: rows }, (_, i) => <div key={i} className="dx-skel" style={{ height: h }} />)}</div>);

/** Soporte flotante. El número real de WhatsApp se configura por tenant; sin él, lleva a Contacto (no se inventa ninguno). */
export function FloatingSupport() {
  const wa = tenant.whatsapp ? `https://wa.me/${tenant.whatsapp.replace(/\D/g, "")}` : null;
  const props = wa ? { href: wa, target: "_blank", rel: "noopener noreferrer" } : { href: "/contacto" };
  return (<div className="dx-support"><a className="dx-btn dx-glass" style={{ borderRadius: 999 }} aria-label={wa ? "Escribir por WhatsApp" : "Contacto: WhatsApp por configurar"} {...props}>💬 {wa ? "WhatsApp" : "Ayuda"}</a></div>);
}
