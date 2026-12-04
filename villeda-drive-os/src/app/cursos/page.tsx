import type { Metadata } from "next";
import { DxRoot, Footer, GlassNavbar, PremiumButton } from "@/components/dx/ui";
import { services } from "@/lib/demo";
import { mxn, pctOf } from "@/lib/money";
export const metadata: Metadata = { title: "Cursos y paquetes de manejo en Tepic", description: "Compara cursos de manejo para principiantes, perfeccionamiento y personas con miedo a conducir en Tepic, Nayarit." };
export default function Cursos() {
  return (<DxRoot><GlassNavbar /><main className="dx-wrap" style={{ padding: "8rem 0 4rem" }}>
    <div className="dx-kicker">Cursos <span className="dx-tag" style={{ marginLeft: ".6rem" }}>Precios demostrativos</span></div>
    <h1 className="dx-display dx-h2" style={{ margin: ".7rem 0 2rem" }}>Cursos y modalidades</h1>
    <div className="dx-glass" style={{ overflowX: "auto", padding: ".5rem" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".9rem" }}><caption className="sr-only">Comparador de paquetes</caption>
      <thead><tr style={{ textAlign: "left", color: "#A9B6C7" }}>{["Curso", "Clases", "Transmisión", "Anticipo", "Precio", ""].map((h) => <th key={h} style={{ padding: "1rem", fontWeight: 600 }}>{h}</th>)}</tr></thead>
      <tbody>{services.map((s) => <tr key={s.id} style={{ borderTop: "1px solid rgba(169,182,199,.14)" }}><td style={{ padding: "1rem" }}><b>{s.name.replace(" (demo)", "")}</b><div className="dx-muted" style={{ fontSize: ".78rem" }}>{s.description}</div></td><td>{s.classes}</td><td style={{ textTransform: "capitalize" }}>{s.transmission}</td><td>{mxn(pctOf(s.price, s.depositBps))}</td><td><b>{mxn(s.price)}</b></td><td style={{ padding: "1rem" }}><PremiumButton href={`/reservar?s=${s.id}`} size="sm" arrow>Reservar</PremiumButton></td></tr>)}</tbody></table></div>
  </main><Footer /></DxRoot>);
}
