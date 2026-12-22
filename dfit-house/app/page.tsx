import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { CATEGORIES, fromPrice, mxn } from "@/lib/menu";
import { getData, visible } from "@/lib/store";
import { SITE } from "@/lib/site";
export const metadata: Metadata = { alternates: { canonical: "/" } };
const ld = { "@context": "https://schema.org", "@type": "Restaurant", name: "D Fit House", url: SITE.url, logo: `${SITE.url}/img/logo.png`,
  hasMenu: `${SITE.url}/menu`, servesCuisine: "Comida saludable", sameAs: [SITE.instagram],
  address: { "@type": "PostalAddress", addressLocality: "Tepic", addressRegion: "Nayarit", addressCountry: "MX" } };
export const dynamic = "force-dynamic";
export default async function Home() {
  const d = await getData(); const feat = visible(d).filter(i => i.featured);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="hero"><div className="wrap hero-in"><div>
        <p className="eyebrow">Healthy · High protein · Fresh food</p>
        <h1 className="serif">Come bien.<br /><em>Vive mejor.</em></h1>
        <p className="lead">Desayunos, bowls y platillos preparados con ingredientes frescos para acompañar tu ritmo.</p>
        <div className="cta"><Link href="/menu" className="btn btn-o">Explorar menú</Link><Link href="/pedidos" className="btn btn-l">Ordenar ahora</Link></div>
        </div>
        <Image className="hero-img" src="/img/salmon-bowl.jpg" alt="Bowl de salmón con arroz, calabacita y ensalada en empaque D Fit House" width={640} height={694} priority quality={55} fetchPriority="high" sizes="(max-width:760px) 372px, 440px" />
      </div></section>
      <section className="wrap sec"><h2 className="serif">Categorías</h2>
        <div className="cats">{CATEGORIES.map(c => <Link key={c.id} href={`/menu?c=${c.id}`} className="cat serif">{c.name}<span>Ver →</span></Link>)}</div></section>
      <section className="wrap sec"><h2 className="serif">Platillos destacados</h2>
        <div className="grid">{feat.map(i => <article className="card" key={i.id}><h3 className="serif">{i.name}</h3><p>{i.desc}</p>
          <div className="row"><span className="price">{i.variants || i.from ? "Desde " : ""}{mxn(fromPrice(i))}</span><Link className="btn btn-o sm" href={`/menu?c=${i.cat}`}>Ver</Link></div></article>)}</div></section>
      <section className="wrap sec"><h2 className="serif">Así se ve</h2>
        <div className="gal">
          <Image src="/img/bowls-menu.jpg" alt="Tres bowls D Fit House junto al menú impreso" width={1200} height={900} sizes="(max-width:760px) 90vw, 560px" />
          <Image src="/img/res-verduras.jpg" alt="Platillo de res con verduras y ensalada fresca" width={800} height={1067} sizes="(max-width:760px) 45vw, 260px" />
          <Image src="/img/salmon-mesa.jpg" alt="Bowl de salmón con arroz y ensalada sobre una mesa de madera" width={800} height={1067} sizes="(max-width:760px) 45vw, 260px" />
        </div></section>
      <section className="band"><div className="wrap"><h2 className="serif">La experiencia D Fit House</h2>
        <p>Comida saludable alta en proteína: bowls, desayunos y más, pensados para quienes entrenan y para quienes buscan comer bien todos los días. Pide a domicilio o consulta el menú completo en línea.</p>
        <Link href="/nosotros" className="btn btn-l">Conócenos</Link></div></section>
      <section className="wrap sec"><h2 className="serif">Dónde encontrarnos</h2>
        <p>{SITE.place}. Dirección exacta y horarios: se confirman por WhatsApp.</p><Link href="/ubicacion" className="btn btn-o">Ubicación y contacto</Link></section>
    </>
  );
}
