import { site } from "@/config/site";

/** ¿Por qué Cacao en Caja? + Proceso de compra. Solo afirmaciones respaldadas por el catálogo y las fotos reales. */
export default function Trust() {
  return (
    <section id="como-pedir" data-theme="ivory" className="ivory px-5 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1300px]">
        <p className="eyebrow !text-[#8A6428]">¿Por qué {site.brand.short}?</p>
        <h2 className="display mb-8 mt-3 text-[clamp(2rem,5.5vw,4.5rem)] uppercase">Un regalo que <span className="italic text-[#8A6428]">sí se nota</span></h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.why.map((w) => (
            <li key={w.title} className="glass glass-light rounded-[24px] p-6"><h3 className="display text-2xl">{w.title}</h3><p className="mt-2 text-sm leading-relaxed opacity-75">{w.text}</p></li>
          ))}
        </ul>
        <h3 className="display mb-6 mt-16 text-3xl uppercase md:text-5xl">Así de <span className="italic text-[#8A6428]">sencillo</span></h3>
        <ol className="grid gap-4 md:grid-cols-4">
          {site.process.map((s, i) => (
            <li key={s.title} className="relative rounded-[24px] border border-[#C9A45C]/40 p-6">
              <span className="display text-5xl text-[#C9A45C]" aria-hidden>{i + 1}</span>
              <p className="mt-2 font-medium">{s.title}</p><p className="mt-1 text-sm opacity-70">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
