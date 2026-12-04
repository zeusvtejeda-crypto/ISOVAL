import type { Metadata } from "next";
import { PublicNav, Footer } from "@/components/PublicNav";
import { Demo } from "@/components/ui";
import { tenant } from "@/lib/tenant";
export const metadata: Metadata = { title: "Contacto" };
export default function Contacto() {
  return (
    <main><PublicNav />
      <section className="mx-auto max-w-3xl px-4 pb-10 pt-28">
        <h1 className="text-4xl font-semibold tracking-tight">Contacto</h1>
        <div className="glass mt-6 space-y-3 p-6">
          <p><b>{tenant.name}</b> · {tenant.city}</p>
          <p className="mut">Dirección, teléfono, WhatsApp y horarios: <Demo>por configurar con datos reales del cliente</Demo></p>
          <p className="mut text-sm">El botón de WhatsApp se activará al configurar el número oficial; no se muestra ningún número inventado.</p>
        </div>
      </section><Footer /></main>
  );
}
