import { site } from "@/config/site";

/** AEO: preguntas reales en HTML (sin JS), las mismas del JSON-LD FAQPage del layout. */
export default function Faq() {
  return (
    <section id="preguntas" data-theme="wood" className="wood px-5 py-14 md:px-12 md:py-20" aria-labelledby="faq-h">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow mb-3">Preguntas frecuentes</p>
        <h2 id="faq-h" className="display mb-8 text-[clamp(1.8rem,4.5vw,3.5rem)] uppercase">Brownies artesanales en <span className="italic text-gold">Tepic</span></h2>
        <div className="divide-y divide-gold/20 border-y border-gold/20">
          {site.faq.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-base md:text-lg [&::-webkit-details-marker]:hidden">{f.q}<span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed opacity-80 md:text-base">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
