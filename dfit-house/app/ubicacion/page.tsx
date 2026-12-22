import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { getData } from "@/lib/store";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ubicación y contacto | D Fit House Tepic", description: "D Fit House está dentro de Golden Gym, Tepic, Nayarit. Horario de lunes a domingo, pedidos por WhatsApp o Instagram @dfit_house y opción a domicilio.", alternates: { canonical: "/ubicacion" } };
export default async function P() { const { settings: st } = await getData(); const wa = st.wa.replace(/\D/g, ""); return <div className="wrap sec prose"><h1 className="serif">Ubicación y contacto</h1>
  <p><b>{SITE.place}</b></p><p>{st.address || SITE.address}</p>
  <h2 className="serif">Horario</h2>{st.hours ? <p>{st.hours}</p> : SITE.hours.map(h => <p key={h}>{h}</p>)}{st.phone && <p>Tel. {st.phone}</p>}
  <p>Come aquí, pasa por tu pedido antes o después de entrenar, o pídelo a domicilio.</p>
  <p><a className="btn btn-o" href={wa ? `https://wa.me/${wa}` : SITE.waLink} rel="noopener" target="_blank">Ordenar por WhatsApp</a></p>
  <p><a className="link" href={SITE.instagram} rel="noopener" target="_blank">Instagram @dfit_house</a></p></div>; }
