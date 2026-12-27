import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Aviso de privacidad | Cacao en Caja" }, description: "Aviso de privacidad de Cacao en Caja, Tepic, Nayarit.", alternates: { canonical: "/privacidad" } };

const wrap = { position: "relative", zIndex: 1, minHeight: "100vh", background: "#FAF6EF", color: "#22170F", padding: "48px 20px 64px", lineHeight: 1.7, fontSize: 16 } as const;
const box = { maxWidth: 720, margin: "0 auto" } as const;
const h1 = { fontSize: 32, lineHeight: 1.2, margin: "24px 0 8px", color: "#22170F" } as const;
const h2 = { fontSize: 20, lineHeight: 1.3, margin: "32px 0 8px", color: "#22170F" } as const;
const a = { color: "#6B3F14", textDecoration: "underline" } as const;

export default function Page() {
  return (
    <main style={wrap}>
      <div style={box}>
        <a style={a} href="/">← Volver a Cacao en Caja</a>
        <h1 style={h1}>Aviso de privacidad</h1>
        <p>Última actualización: 27 de diciembre de 2026.</p>
        <h2 style={h2}>Quién es responsable</h2>
        <p>Cacao en Caja, en Tepic, Nayarit, México. Contacto: <a style={a} href="https://wa.me/523111038344">WhatsApp 311 103 8344</a> o <a style={a} href="mailto:lmvdmex@gmail.com">lmvdmex@gmail.com</a>.</p>
        <h2 style={h2}>Qué datos usamos</h2>
        <p>Lo que escribes al pedir o cotizar: nombre, empresa, teléfono, cantidad, presentación, fecha, dedicatoria, tipo de entrega, dirección o colonia y comentarios. El sitio arma el mensaje en tu dispositivo y no guarda esos datos en un servidor propio: nos llegan cuando tú envías el mensaje por WhatsApp. No hay pagos en línea.</p>
        <h2 style={h2}>Para qué</h2>
        <p>Para atender tu solicitud, cotizar, confirmar disponibilidad y entregar tu pedido. No vendemos tus datos.</p>
        <h2 style={h2}>Cookies y almacenamiento del navegador</h2>
        <p>No usamos cookies de publicidad ni de rastreo. En tu navegador se guarda: tu carrito y los datos de tu pedido (incluidos nombre y dirección, si los escribes) y el folio de tu pedido. Permanece en tu dispositivo y puedes borrarlo desde los ajustes del navegador.</p>
        <h2 style={h2}>Servicios de terceros</h2>
        <p>WhatsApp (Meta) recibe los mensajes que envías y el proveedor de alojamiento registra datos técnicos, como la dirección IP, para mostrar y proteger el sitio. Cada uno tiene su propia política.</p>
        <h2 style={h2}>Tus derechos (ARCO)</h2>
        <p>Puedes pedir acceso, rectificación, cancelación u oposición, o revocar tu consentimiento, escribiendo a <a style={a} href="https://wa.me/523111038344">WhatsApp 311 103 8344</a> o <a style={a} href="mailto:lmvdmex@gmail.com">lmvdmex@gmail.com</a>. Indica tu nombre, cómo responderte y qué solicitas; podemos pedirte acreditar tu identidad. Responderemos en los plazos de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.</p>
        <h2 style={h2}>Cambios</h2>
        <p>Cualquier cambio a este aviso se publicará en esta página.</p>
      </div>
    </main>
  );
}
