import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicNav } from "@/components/PublicNav";
import { Booker } from "./Booker";
export const metadata: Metadata = { title: "Reserva tu clase de manejo en línea 24/7" };
export default function Page() {
  return (<main><PublicNav /><section className="mx-auto max-w-3xl px-4 pb-16 pt-28"><h1 className="text-4xl font-semibold tracking-tight">Reserva tu clase</h1>
    <Suspense><Booker /></Suspense></section></main>);
}
