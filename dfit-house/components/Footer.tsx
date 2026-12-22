import Link from "next/link";
import { SITE } from "@/lib/site";
export default function Footer({ wa }: { wa: string }) {
  return (
    <footer className="ftr"><div className="wrap fgrid">
      <div><strong className="serif big">D Fit House</strong><p>Healthy · High protein · Fresh food</p><p>{SITE.place}</p>{SITE.hours.map(h => <p key={h} className="hr">{h}</p>)}</div>
      <nav aria-label="Pie"><Link href="/menu">Menú</Link><Link href="/nosotros">Nosotros</Link><Link href="/ubicacion">Ubicación</Link><Link href="/privacidad">Aviso de privacidad</Link></nav>
      <div className="fsoc"><a href={SITE.instagram} rel="noopener" target="_blank">Instagram @dfit_house</a><a href={wa ? `https://wa.me/${wa}` : SITE.waLink} rel="noopener" target="_blank">WhatsApp</a></div>
    </div><div className="wrap credit">Diseñado y desarrollado por <a href="https://villeda.com.mx/" rel="noopener" target="_blank">VILLEDA Inc.</a></div></footer>
  );
}
