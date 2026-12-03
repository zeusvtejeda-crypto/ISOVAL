import { Clock, CreditCard, MapPin, Tag } from "lucide-react";

/** Condiciones de compra visibles arriba (antes solo estaban en el pie). */
const ITEMS = [
  { icon: Tag, t: "Precios publicados en MXN", d: "Te confirmamos el total antes de cerrar" },
  { icon: MapPin, t: "Entrega según tu ubicación", d: "Te decimos el costo antes de confirmar" },
  { icon: CreditCard, t: "Sin pago en línea", d: "Confirmas por WhatsApp; nada se cobra aquí" },
  { icon: Clock, t: "Respuesta en horario comercial", d: "Un solo mensaje con todo tu pedido" },
];

export function InfoStrip() {
  return (
    <section aria-label="Cómo comprar" className="mx-auto max-w-6xl px-4 pt-12 md:px-8">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, t, d }) => (
          <li key={t} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
            <div>
              <p className="text-sm text-white">{t}</p>
              <p className="mt-0.5 text-xs text-white/65">{d}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
