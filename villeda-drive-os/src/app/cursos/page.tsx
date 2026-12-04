import type { Metadata } from "next";
import Link from "next/link";
import { PublicNav, Footer } from "@/components/PublicNav";
import { Demo } from "@/components/ui";
import { services } from "@/lib/demo";
import { mxn, pctOf } from "@/lib/money";

export const metadata: Metadata = { title: "Cursos y paquetes de manejo en Tepic", description: "Compara cursos de manejo para principiantes, perfeccionamiento y personas con miedo a conducir en Tepic, Nayarit." };

export default function Cursos() {
  return (
    <main><PublicNav />
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-28">
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-semibold tracking-tight">Cursos y paquetes</h1><Demo>Precios demostrativos configurables</Demo></div>
        <div className="glass mt-8 overflow-x-auto p-2">
          <table className="t"><caption className="sr-only">Comparador de paquetes</caption>
            <thead><tr><th>Curso</th><th>Clases</th><th>Transmisión</th><th>Anticipo</th><th>Precio</th><th /></tr></thead>
            <tbody>{services.map((s) => (
              <tr key={s.id}><td><b>{s.name}</b><div className="mut text-xs">{s.description}</div></td><td>{s.classes}</td><td className="capitalize">{s.transmission}</td>
                <td>{mxn(pctOf(s.price, s.depositBps))}</td><td><b>{mxn(s.price)}</b></td><td><Link className="btn btn-p" href={`/reservar?s=${s.id}`}>Reservar</Link></td></tr>))}</tbody></table>
        </div>
      </section><Footer /></main>
  );
}
