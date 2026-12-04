import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicNav } from "@/components/PublicNav";
import { Booker } from "./Booker";
export const metadata: Metadata = { title: "Reserva tu clase de manejo en línea 24/7" };
export default function Page() {
  return (
    <main className="relative isolate">
      <div className="aurora -z-10" aria-hidden style={{ position: "fixed" }} />
      <PublicNav />
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-28">
        <div className="rise">
          <span className="chip" style={{ color: "#22d3ee", borderColor: "rgba(34,211,238,.4)" }}>● Reservaciones abiertas 24/7</span>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">Reserva tu clase <span className="grad-t">en 1 minuto</span></h1>
          <p className="mut mt-3 max-w-xl">Elige curso, día y horario. Validamos instructor y vehículo al instante y recibes confirmación automática.</p>
        </div>
        <Suspense><Booker /></Suspense>
      </section>
    </main>
  );
}
