import { faq } from "@/config/faq";

/** AEO: preguntas frecuentes en HTML estático (indexable, sin JS). */
export function Faq() {
  return (
    <section id="preguntas" aria-labelledby="faq-h" className="relative mx-auto max-w-3xl px-4 py-16 md:px-8 md:py-24">
      <p className="eyebrow text-center">Preguntas frecuentes</p>
      <h2 id="faq-h" className="font-display mt-3 text-center text-3xl text-white md:text-5xl">Tequila en Tepic, resuelto.</h2>
      <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
        {faq.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-base text-white [&::-webkit-details-marker]:hidden">
              {f.q}<span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-white/70">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
