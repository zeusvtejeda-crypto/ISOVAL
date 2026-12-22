import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { getData } from "@/lib/store";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ubicación y contacto | D Fit House Tepic", description: "Dónde encontrar D Fit House en Golden Gym, Tepic, Nayarit. Horarios y dirección exacta se confirman por WhatsApp. Contacto e Instagram.", alternates: { canonical: "/ubicacion" } };
export default async function P() { const { settings: st } = await getData(); const wa = st.wa.replace(/\D/g, ""); return <div className="wrap sec prose"><h1 className="serif">Ubicación y contacto</h1>
  <p><b>{SITE.place}</b></p><p>{st.address || "Dirección exacta: se confirma por WhatsApp."}</p><p>{st.hours || "Horarios: se confirman por WhatsApp."}</p>{st.phone && <p>Tel. {st.phone}</p>}
  {wa ? <p><a className="btn btn-o" href={`https://wa.me/${wa}`} rel="noopener" target="_blank">WhatsApp</a></p> : <p className="note warn">Pendiente: WhatsApp autorizado.</p>}
  <p><a className="link" href={SITE.instagram} rel="noopener" target="_blank">Instagram @dfit_house</a></p>
  {/* PENDIENTE: dirección verificada, horarios y botón "Cómo llegar". */}</div>; }
