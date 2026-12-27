import Image from "next/image";
import { site } from "@/config/site";

/** Galería de fotos reales del producto. */
export function SceneCine() {
  const items = [...site.images.collage];
  return (
    <section id="historia" data-theme="light" className="px-5 py-14 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1300px]">
        <p className="eyebrow mb-3">Momentos</p>
        <h2 className="display mb-8 text-[clamp(2.2rem,5vw,4.2rem)]">Siempre hay un <em className="ribbon-text">buen pretexto.</em></h2>
        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {items.map((it, i) => (
            <figure key={it.src} className={i === 1 ? "md:mt-12" : ""}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] max-md:aspect-[4/3]">
                <Image src={it.src} alt={it.text} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-700 hover:scale-105" style={{ objectPosition: it.pos }} />
              </div>
              <figcaption className="display mt-3 text-xl italic">{it.text}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
