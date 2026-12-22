import type { Metadata } from "next";
export const metadata: Metadata = { title: "Aviso de privacidad | D Fit House", description: "Aviso de privacidad de D Fit House: qué datos se usan al enviar un pedido por WhatsApp y cómo se guardan en tu dispositivo.", alternates: { canonical: "/privacidad" } };
export default function P() { return <div className="wrap sec prose"><h1 className="serif">Aviso de privacidad</h1>
  <p>Este sitio no guarda tus datos en un servidor. Tu pedido se conserva únicamente en tu dispositivo (almacenamiento local) para que no lo pierdas.</p>
  <p>El nombre y las indicaciones que escribes se usan solo para armar el mensaje de WhatsApp que tú decides enviar. No procesamos pagos ni datos financieros.</p>
  <p>{/* PENDIENTE: responsable legal, domicilio y datos de contacto del negocio; revisar con el cliente. */}Para dudas, contáctanos por WhatsApp.</p></div>; }
