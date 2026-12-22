import type { Metadata } from "next";
export const metadata: Metadata = { title: "Nosotros | D Fit House Tepic, comida saludable", description: "Conoce D Fit House: comida saludable alta en proteína, bowls, desayunos y más en Golden Gym, Tepic, Nayarit. Pide a domicilio.", alternates: { canonical: "/nosotros" } };
export default function P() { return <div className="wrap sec prose"><h1 className="serif">Nosotros</h1>
  <p>D Fit House es comida saludable alta en proteína: bowls, desayunos y más, con el lema Healthy · High protein · Fresh food.</p>
  <p>Nos encuentras en Golden Gym, Tepic, Nayarit. {/* PENDIENTE: historia del negocio confirmada por el cliente. */}</p></div>; }
