import { site } from "@/config/site";
const words = ["Brownies artesanales", `${site.brand.city}, ${site.brand.state}`, "Cajas de regalo", "Presentación en madera", "Regalos empresariales"];
export default function Marquee() {
  const row = [...words, ...words].map((w, i) => <span key={i} className="display flex items-center gap-10 px-5 text-4xl italic md:text-6xl">{w}<span className="text-gold" aria-hidden>✦</span></span>);
  return (
    <div data-theme="dark" className="overflow-hidden border-y border-gold/20 py-6 text-cream/80" aria-hidden>
      <div className="marquee-track">{row}{row}</div>
    </div>
  );
}
