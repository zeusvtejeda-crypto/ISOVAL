import Link from "next/link";
import { PublicNav, Footer } from "@/components/PublicNav";
import { Reveal, Demo } from "@/components/ui";
import { services } from "@/lib/demo";
import { mxn } from "@/lib/money";
import { tenant } from "@/lib/tenant";

const steps = [["Elige tu curso", "Compara paquetes y precios."], ["Reserva a cualquier hora", "El sistema valida instructor, vehículo y horario al instante."], ["Paga tu anticipo", "Confirmación automática, sin esperar a recepción."], ["Aprende y avanza", "Sigue tu progreso y tus clases desde el celular."]];
const placeholders = ["Foto real de la academia", "Foto real de vehículos", "Foto real de instructores"];

export default function Home() {
  const ld = { "@context": "https://schema.org", "@type": "DrivingSchool", name: tenant.name, areaServed: "Tepic, Nayarit", address: { "@type": "PostalAddress", addressLocality: "Tepic", addressRegion: "Nayarit", addressCountry: "MX" } };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PublicNav />
      <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden px-4 pt-24">
        <div className="aurora -z-10" aria-hidden />
        <div className="mx-auto max-w-6xl">
          <div className="rise"><Demo>Contenido demostrativo · editable desde el CMS</Demo></div>
          <h1 className="rise mt-5 max-w-3xl text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl" style={{ animationDelay: ".08s" }}>
            Aprende a manejar en Tepic. <span className="grad-t">Reserva hoy, a cualquier hora.</span>
          </h1>
          <p className="rise mut mt-6 max-w-xl text-lg" style={{ animationDelay: ".16s" }}>Clases prácticas y teóricas, automático o estándar. Reserva en línea las 24 horas: sin llamadas, sin esperas.</p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: ".24s" }}>
            <Link href="/reservar" className="btn btn-p">Reservar mi clase</Link>
            <Link href="/cursos" className="btn">Ver cursos y precios</Link>
          </div>
          <dl className="rise mt-12 grid max-w-xl grid-cols-3 gap-4 text-sm" style={{ animationDelay: ".32s" }}>
            {[["24/7", "Reservaciones"], ["2", "Transmisiones"], ["100%", "Seguimiento digital"]].map(([a, b]) => (
              <div key={b} className="glass p-3"><dt className="text-2xl font-semibold">{a}</dt><dd className="mut">{b}</dd></div>))}
          </dl>
        </div>
      </section>

      <section id="como" className="mx-auto max-w-6xl px-4 py-20">
        <Reveal><h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Así de simple</h2></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {steps.map(([t, d], i) => (<Reveal key={t}><div className="glass lift h-full p-5"><div className="text-sm font-semibold text-[var(--acc)]">0{i + 1}</div><h3 className="mt-2 font-semibold">{t}</h3><p className="mut mt-1 text-sm">{d}</p></div></Reveal>))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <Reveal><div className="flex items-end justify-between"><h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Cursos</h2><Demo>Precios demostrativos</Demo></div></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {services.filter((s) => s.active).slice(0, 3).map((s) => (
            <Reveal key={s.id}><div className="glass lift flex h-full flex-col p-5">
              <h3 className="font-semibold">{s.name}</h3><p className="mut mt-1 flex-1 text-sm">{s.description}</p>
              <div className="mt-4 text-2xl font-semibold">{mxn(s.price)}</div>
              <Link href={`/reservar?s=${s.id}`} className="btn btn-p mt-4">Reservar</Link></div></Reveal>))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal><h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Conoce la academia</h2></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {placeholders.map((p) => (<div key={p} className="glass grid aspect-[4/3] place-items-center p-4 text-center text-sm mut" style={{ borderStyle: "dashed" }}>📷 {p}<br />(pendiente de material real)</div>))}
        </div>
        <p className="mut mt-4 text-sm">Instructores, vehículos, testimonios y reseñas se publicarán únicamente con material y opiniones reales del cliente.</p>
      </section>
      <Footer />
    </main>
  );
}
