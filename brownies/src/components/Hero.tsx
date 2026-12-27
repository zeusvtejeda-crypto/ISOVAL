"use client";
import Image from "next/image";
import { site } from "@/config/site";
import { scrollToId } from "@/lib/scroll";

export default function Hero() {
  return (
    <section id="inicio" data-theme="light" className="hero">
      <div className="mx-auto grid w-full max-w-[1400px] items-center gap-8 px-5 pb-12 pt-24 md:grid-cols-[1fr_1.15fr] md:gap-14 md:px-12 md:pb-20 md:pt-32">
        <div className="order-2 md:order-1">
          <p className="eyebrow mb-4">{site.brand.city}, {site.brand.state} · Artesanal</p>
          <h1 className="display text-[clamp(2.9rem,6.4vw,6.2rem)]">Brownies que se <em className="ribbon-text">regalan</em> en caja.</h1>
          <p className="mt-5 max-w-md text-base leading-relaxed opacity-80 md:text-lg">Hechos a mano, en bolsita con listón. Desde $150 MXN, con o sin caja de madera.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => scrollToId("catalogo")} className="btn btn-dark justify-center">Ver cajas</button>
            <button onClick={() => scrollToId("cotizar")} className="btn btn-line justify-center">Pedido para empresa</button>
          </div>
        </div>
        <div className="arch relative order-1 aspect-[4/3] w-full overflow-hidden md:order-2 md:aspect-[4/5]">
          <Image src={site.images.hero!} alt="Brownies artesanales en caja de madera" fill priority sizes="(max-width:768px) 100vw, 55vw" className="object-cover" style={{ objectPosition: "50% 55%" }} />
        </div>
      </div>
      <div className="ribbon" aria-hidden />
    </section>
  );
}
