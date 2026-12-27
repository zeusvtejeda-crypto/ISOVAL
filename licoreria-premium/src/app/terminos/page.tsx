import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Términos y condiciones | Reserva Agave" }, description: "Términos y condiciones de Reserva Agave, Tepic, Nayarit.", alternates: { canonical: "/terminos" } };

const wrap = { position: "relative", zIndex: 1, minHeight: "100vh", background: "#FAF6EF", color: "#22170F", padding: "48px 20px 64px", lineHeight: 1.7, fontSize: 16 } as const;
const box = { maxWidth: 720, margin: "0 auto" } as const;
const h1 = { fontSize: 32, lineHeight: 1.2, margin: "24px 0 8px", color: "#22170F" } as const;
const h2 = { fontSize: 20, lineHeight: 1.3, margin: "32px 0 8px", color: "#22170F" } as const;
const a = { color: "#6B3F14", textDecoration: "underline" } as const;

export default function Page() {
  return (
    <main style={wrap}>
      <div style={box}>
        <a style={a} href="/">← Volver a Reserva Agave</a>
        <h1 style={h1}>Términos y condiciones</h1>
        <p>Última actualización: 27 de diciembre de 2026.</p>
        <h2 style={h2}>Pedidos</h2>
        <p>Los pedidos se hacen por WhatsApp y quedan confirmados solo cuando Reserva Agave responde con disponibilidad, total y entrega. En este sitio no se cobra nada.</p>
        <h2 style={h2}>Precios y disponibilidad</h2>
        <p>Los precios se muestran en pesos mexicanos, pueden cambiar y se confirman antes de cerrar el pedido. El costo y el horario de entrega dependen de tu ubicación.</p>
        <h2 style={h2}>Productos y fotografías</h2>
        <p>Las imágenes son de referencia. Si necesitas saber ingredientes, alérgenos o detalles de un producto, pregunta antes de pedir.</p>
        <h2 style={h2}>Solo para mayores de edad</h2><p>La venta es exclusiva para mayores de 18 años. Evita el exceso.</p>
        <h2 style={h2}>Cambios y cancelaciones</h2>
        <p>Se acuerdan por WhatsApp. Nada de estos términos limita tus derechos como consumidor.</p>
        <h2 style={h2}>Legislación</h2>
        <p>Aplican las leyes de los Estados Unidos Mexicanos. Dudas: <a style={a} href="https://wa.me/523111038344">WhatsApp 311 103 8344</a> o <a style={a} href="mailto:lmvdmex@gmail.com">lmvdmex@gmail.com</a>.</p>
      </div>
    </main>
  );
}
