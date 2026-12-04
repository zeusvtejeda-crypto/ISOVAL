"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CinematicIntro } from "@/components/dx/Intro";
import { RoadScene } from "@/components/dx/scene";
import { AnimatedSection, DxRoot, Footer, FloatingSupport, GlassNavbar, PremiumButton, SplitReveal } from "@/components/dx/ui";
import { services } from "@/lib/demo";
import { mxn } from "@/lib/money";
import { motion, reduced } from "@/lib/motion";

const STEPS = [["01", "Elige tu curso", "Cursos y paquetes con precio claro."], ["02", "Reserva a cualquier hora", "El sistema valida instructor, vehículo y horario al instante."], ["03", "Aprende y avanza", "Tu progreso y tus clases, desde el celular."]];

export default function Home() {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = hero.current; if (!el) return; const items = el.querySelectorAll<HTMLElement>("[data-hero]");
    if (reduced()) { items.forEach((i) => { i.style.opacity = "1"; i.style.transform = "none"; }); return; }
    const { gsap } = motion(); const intro = !document.documentElement.classList.contains("no-pl");
    const ctx = gsap.context(() => { gsap.fromTo(items, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.12, delay: intro ? 1.55 : 0.5 }); }, el);
    return () => ctx.revert();
  }, []);
  const lead = typeof document === "undefined" ? 0 : 0;
  return (
    <DxRoot>
      <CinematicIntro />
      <GlassNavbar />
      <section ref={hero} className="dx-hero">
        <RoadScene />
        <div className="dx-wrap dx-hero-grid" style={{ position: "relative", zIndex: 3 }}>
          <div>
            <div data-hero className="dx-rv dx-chip"><i className="dx-dot" /> Reservaciones abiertas 24/7 · Tepic, Nayarit</div>
            <h1 className="dx-display dx-h1" style={{ margin: "1.2rem 0 1.4rem" }}>
              <SplitReveal text="TU CAMINO" delay={lead} afterIntro /><br /><span className="dx-grad"><SplitReveal text="COMIENZA AQUÍ." delay={lead + 0.15} afterIntro /></span>
            </h1>
            <p data-hero className="dx-rv dx-lead">Aprende a manejar con confianza. Reserva tu próxima clase desde cualquier lugar.</p>
            <div data-hero className="dx-rv" style={{ display: "flex", flexWrap: "wrap", gap: ".8rem", marginTop: "2rem" }}>
              <PremiumButton href="/reservar" arrow>Reservar mi clase</PremiumButton><PremiumButton href="/cursos" variant="ghost">Cursos y modalidades</PremiumButton>
            </div>
          </div>
          <aside data-hero className="dx-rv dx-glass dx-photo" aria-label="Espacio para fotografía real">
            <div>📷<br /><b style={{ color: "#F6F8FC" }}>Fotografía real de la academia o del vehículo</b><br />Pendiente de material real del cliente. No se muestran imágenes inventadas.</div>
          </aside>
        </div>
      </section>

      <AnimatedSection className="dx-sec">
        <div className="dx-wrap">
          <div data-rv className="dx-kicker dx-rv">Así funciona</div>
          <h2 data-rv className="dx-display dx-h2 dx-rv" style={{ margin: ".8rem 0 2.2rem" }}>Reservar es parte de la experiencia.</h2>
          <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
            {STEPS.map(([n, t, d]) => <div data-rv key={n} className="dx-rv dx-glass dx-feature"><span className="dx-kicker">{n}</span><h3 className="dx-h3">{t}</h3><p className="dx-muted">{d}</p></div>)}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="dx-sec" >
        <div className="dx-wrap">
          <div data-rv className="dx-kicker dx-rv">Cursos <span className="dx-tag" style={{ marginLeft: ".6rem" }}>Precios demostrativos</span></div>
          <h2 data-rv className="dx-display dx-h2 dx-rv" style={{ margin: ".8rem 0 2.2rem" }}>Elige tu experiencia.</h2>
          <div className="dx-cards">
            {services.filter((s) => s.active).slice(0, 3).map((s, i) => (
              <Link data-rv key={s.id} href={`/reservar?s=${s.id}`} className="dx-rv dx-card"><span className="num">0{i + 1}</span><h3 className="dx-h3">{s.name.replace(" (demo)", "")}</h3><p className="dx-muted" style={{ fontSize: ".9rem", flex: 1 }}>{s.description}</p><div className="dx-price">{mxn(s.price)}</div></Link>))}
          </div>
        </div>
      </AnimatedSection>
      <AnimatedSection className="dx-sec">
        <div className="dx-wrap dx-glass" style={{ padding: "clamp(2rem,6vw,4rem)", textAlign: "center" }}>
          <h2 data-rv className="dx-display dx-h2 dx-rv">Tu próxima clase está a un minuto.</h2>
          <div data-rv className="dx-rv" style={{ marginTop: "1.8rem" }}><PremiumButton href="/reservar" arrow>Reservar mi clase</PremiumButton></div>
        </div>
      </AnimatedSection>
      <Footer /><FloatingSupport />
    </DxRoot>
  );
}
