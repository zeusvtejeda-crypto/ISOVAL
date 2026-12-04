import type { Metadata } from "next";
import { Suspense } from "react";
import { DxRoot, FloatingSupport, GlassNavbar, LoadingSkeleton } from "@/components/dx/ui";
import { RoadScene } from "@/components/dx/scene";
import { Booker } from "./Booker";
export const metadata: Metadata = { title: "Reserva tu clase de manejo en línea 24/7" };
export default function Page() {
  return (
    <DxRoot>
      <GlassNavbar />
      <main className="dx-book">
        <div style={{ position: "absolute", inset: "0 0 auto 0", height: 520, opacity: 0.45, WebkitMaskImage: "linear-gradient(#000 40%, transparent)", maskImage: "linear-gradient(#000 40%, transparent)", pointerEvents: "none" }}><RoadScene scroll={false} /></div>
        <div className="dx-wrap" style={{ position: "relative" }}>
          <div className="dx-kicker">Reservaciones 24/7</div>
          <h1 className="dx-display dx-h2" style={{ margin: ".7rem 0 .6rem", fontSize: "clamp(2.4rem,7vw,4.8rem)" }}>Reserva tu clase <span className="dx-grad">en un minuto.</span></h1>
          <p className="dx-lead">Validamos instructor, vehículo y horario en tiempo real y recibes confirmación automática, incluso fuera del horario de oficina.</p>
          <Suspense fallback={<div style={{ marginTop: "2rem" }}><LoadingSkeleton rows={4} h="4rem" /></div>}><Booker /></Suspense>
        </div>
      </main>
      <FloatingSupport />
    </DxRoot>
  );
}
