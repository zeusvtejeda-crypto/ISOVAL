import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { CATEGORIES, CAT_IMG, fromPrice, mxn } from "@/lib/menu";
import { getData, visible } from "@/lib/store";
import { SITE } from "@/lib/site";
import { Tile } from "@/components/MenuView";
export const metadata: Metadata = { alternates: { canonical: "/" } };
export const dynamic = "force-dynamic";
const FAQ = [
  ["¿Qué tipo de comida ofrece D Fit House?", "Comida real, saludable y alta en proteína: desayunos, premium (waffles de avena, chilaquiles, baguettes, Fuel Toast, Yogu-Fruit), comida (Platillo House, Bowl House, ensaladas, Fresh Tuna) y bebidas como café, batidos, smoothies y frappés."],
  ["¿Dónde está D Fit House en Tepic?", "Dentro de Golden Gym, en Tepic, Nayarit. Puedes comer aquí o pasar por tu pedido antes o después de entrenar."],
  ["¿Cuál es el horario?", "Lunes a viernes de 7:00 a 21:00, sábado de 8:00 a 18:00 y domingo de 8:00 a 14:00."],
  ["¿Cómo hago un pedido?", "Arma tu pedido en el menú y envíalo por WhatsApp, o escríbenos por Instagram @dfit_house. Puedes recogerlo, comerlo en el local o pedirlo a domicilio."],
  ["¿Qué proteínas puedo elegir y cuánto cuestan?", "Puedes elegir res, pollo, salmón o atún en Platillo House, Bowl House y Ensalada. Los precios por proteína están en la tabla de esta página, en pesos mexicanos (MXN)."],
  ["¿Tienen opciones sin lactosa, light o veganas?", "Sí, en los batidos hay opciones sin lactosa, light y veganas: puedes cambiar la leche por deslactosada, light, coco, almendra, soya o avena por +$10, y agregar un scoop de proteína por +$30."],
];
const PROT = ["Res", "Pollo", "Salmón", "Atún"];
export default async function Home() {
  const d = await getData(); const items = visible(d); const feat = items.filter(i => i.featured); const wa = d.settings.wa.replace(/\D/g, ""); const waHref = wa ? `https://wa.me/${wa}` : SITE.waLink;
  const ld = [{ "@context": "https://schema.org", "@type": "Restaurant", name: "D Fit House", url: SITE.url, logo: `${SITE.url}/img/logo.png`, hasMenu: `${SITE.url}/menu`, servesCuisine: "Comida saludable", sameAs: [SITE.instagram],
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "21:00" }, { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:00", closes: "18:00" }, { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "08:00", closes: "14:00" }],
    address: { "@type": "PostalAddress", addressLocality: "Tepic", addressRegion: "Nayarit", addressCountry: "MX" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  const prot = ["bowl-house", "platillo-house", "ensalada"].map(id => items.find(i => i.id === id)).filter(Boolean);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="hero">
        <Image className="hero-bg" src="/img/bowls-menu.jpg" alt="Tres bowls D Fit House con pollo, carne y huevo junto al menú impreso" fill priority fetchPriority="high" quality={50} sizes="100vw" />
        <div className="hero-sh" />
        <div className="wrap hero-in"><p className="eyebrow">Healthy · High protein · Fresh food</p>
          <h1 className="serif">Come bien.<br /><em>Vive mejor.</em></h1>
          <p className="lead">Desayunos, bowls y platillos preparados con ingredientes frescos y la proteína que tú elijas. En Golden Gym, Tepic.</p>
          <div className="cta"><Link href="/menu" className="btn btn-o">Explorar menú</Link><Link href="/pedidos" className="btn btn-l">Hacer pedido</Link></div></div>
      </section>
      <section className="wrap sec"><div className="sh" data-r><p className="eyebrow dk">Categorías</p><h2 className="serif">¿Qué se te antoja hoy?</h2></div>
        <div className="cats">{CATEGORIES.map((c, n) => { const im = CAT_IMG[c.id]; return (
          <Link key={c.id} href={`/menu?c=${c.id}`} className={"cat c" + n + (im ? "" : " notx")} data-r style={{ ["--i" as string]: n }}>
            {im && <Image src={im.src} alt={im.alt} fill sizes="(max-width:760px) 90vw, 380px" loading="lazy" />}
            <span className="cl"><b className="serif">{c.name}</b><i>Ver →</i></span></Link>); })}</div></section>
      <section className="wrap sec"><div className="sh" data-r><p className="eyebrow dk">Destacados</p><h2 className="serif">Platillos para empezar</h2></div>
        <div className="grid">{feat.map((i, n) => <article className="card" key={i.id} data-r style={{ ["--i" as string]: n }}><Tile it={i} /><div className="cb"><h3 className="serif">{i.name}</h3><p>{i.desc}</p>
          <div className="row"><span className="price">{i.variants || i.from ? <small>Desde </small> : null}{mxn(fromPrice(i))}</span><Link className="btn btn-o sm" href={`/menu?c=${i.cat}`}>Ver</Link></div></div></article>)}</div></section>
      {prot.length > 0 && <section className="wrap sec"><div className="sh" data-r><p className="eyebrow dk">Elige tu proteína</p><h2 className="serif">Mismo platillo, tu proteína</h2></div>
        <div className="tbl" data-r><table><thead><tr><th>Proteína</th>{prot.map(p => <th key={p!.id}>{p!.name}</th>)}</tr></thead>
          <tbody>{PROT.map(n => <tr key={n}><th scope="row">{n}</th>{prot.map(p => { const v = p!.variants?.find(x => x.label === n); return <td key={p!.id}>{v ? mxn(v.price) : "—"}</td>; })}</tr>)}</tbody></table></div></section>}
      <section className="band"><div className="wrap two"><div data-r><p className="eyebrow">Nuestra marca</p><h2 className="serif">La experiencia D Fit House</h2>
        <p>D Fit House nació dentro del gimnasio, para la gente que entrena en serio y quiere comer a la altura de su esfuerzo: comida real, alta en proteína, preparada al momento y con el sabor que te hace volver. Más de 40 platillos y bebidas fit.</p><ul className="chips"><li>Ingredientes frescos</li><li>Alto en proteína</li><li>Comida real</li><li>Para tu estilo de vida</li></ul>
        <Link href="/nosotros" className="btn btn-l">Conócenos</Link></div>
        <Image data-r className="rimg" src="/img/salmon-bowl.jpg" alt="Bowl de salmón con arroz, calabacita y ensalada en empaque D Fit House" width={640} height={694} sizes="(max-width:760px) 90vw, 420px" loading="lazy" /></div></section>
      <section className="sec gal-sec"><div className="wrap sh" data-r><p className="eyebrow dk">Galería</p><h2 className="serif">Así se ve D Fit House</h2></div>
        <div className="hs" tabIndex={0} aria-label="Galería de fotografías, desliza horizontalmente">
          {[["gym-salmon", "Plato de salmón con arroz y ensalada frente al gimnasio Golden Gym", 480, 640], ["caja-gym", "Empaque D Fit House con salmón, arroz y verduras dentro de Golden Gym", 520, 693], ["spread", "Sándwich integral y omelette con frijoles sobre la mesa", 720, 540], ["omelette", "Omelette servido en plato negro dentro de Golden Gym", 520, 693], ["plato-salmon", "Salmón con arroz y ensalada en plato naranja", 520, 693], ["salmon-mesa", "Bowl de salmón con arroz y ensalada sobre una mesa de madera", 640, 860], ["res-verduras", "Platillo de res con verduras y ensalada fresca", 640, 860], ["atun", "Fresh Tuna en empaque D Fit House", 900, 744], ["desayuno-huevos", "Huevos estrellados con arroz y ensalada", 700, 670], ["frappe-fresa", "Frappé de fresa con el sello D Fit House", 560, 720], ["frappe-pro", "Frappé Pro con el sello D Fit House", 560, 800]].map(([f, a, w, h]) =>
            <Image key={f as string} src={`/img/${f}.jpg`} alt={a as string} width={w as number} height={h as number} sizes="320px" loading="lazy" />)}</div></section>
      <section className="wrap sec two"><div data-r><p className="eyebrow dk">Ubicación</p><h2 className="serif">Dónde encontrarnos</h2>
        <p>{SITE.address}. Come aquí, pasa por tu pedido o pide a domicilio.</p><ul className="hrs">{SITE.hours.map(h => <li key={h}>{h}</li>)}</ul>
        <div className="cta"><Link href="/ubicacion" className="btn btn-o">Ubicación y contacto</Link><a className="btn btn-d" href={waHref} target="_blank" rel="noopener">WhatsApp</a><a className="btn btn-d" href={SITE.instagram} target="_blank" rel="noopener">Instagram</a></div></div>
        <div className="faq" data-r><h2 className="serif">Preguntas frecuentes</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    </>
  );
}
