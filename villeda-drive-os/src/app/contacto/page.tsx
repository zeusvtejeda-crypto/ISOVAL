import type { Metadata } from "next";
import { DxRoot, Footer, GlassNavbar } from "@/components/dx/ui";
import { tenant } from "@/lib/tenant";
export const metadata: Metadata = { title: "Contacto" };
export default function Contacto() {
  return (<DxRoot><GlassNavbar /><main className="dx-wrap" style={{ padding: "8rem 0 4rem", maxWidth: 760 }}>
    <div className="dx-kicker">Contacto</div><h1 className="dx-display dx-h2" style={{ margin: ".7rem 0 1.6rem" }}>Hablemos.</h1>
    <div className="dx-glass" style={{ padding: "2rem", display: "grid", gap: ".8rem" }}><p><b>{tenant.name}</b> · {tenant.city}</p>
      <p className="dx-muted">Dirección, teléfono, WhatsApp y horarios: <span className="dx-tag">por configurar con datos reales del cliente</span></p>
      <p className="dx-muted" style={{ fontSize: ".85rem" }}>El botón de WhatsApp se activará al configurar el número oficial; no se muestra ningún número inventado.</p></div>
  </main><Footer /></DxRoot>);
}
