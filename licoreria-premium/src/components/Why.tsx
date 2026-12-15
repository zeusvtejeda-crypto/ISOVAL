import { BadgeCheck, MessageCircle, Receipt, Wine } from "lucide-react";

/** Diferenciadores verificables: describen cómo funciona hoy el sitio, sin cifras ni certificaciones. */
const ITEMS = [
  { icon: Wine, t: "Selección enfocada", d: "Tequilas de marcas reconocidas: 1800, Don Julio, Herradura, Maestro Dobel y Gran Centenario, en las presentaciones que manejamos." },
  { icon: Receipt, t: "Información clara", d: "Cada botella muestra su precio publicado en MXN, su presentación y su disponibilidad, sin letras chiquitas." },
  { icon: BadgeCheck, t: "Confirmación antes de comprar", d: "Armas tu pedido aquí y confirmamos existencia, total y entrega por WhatsApp. No se cobra nada en línea." },
  { icon: MessageCircle, t: "Atención directa", d: "Una persona te responde en horario comercial para ayudarte a elegir según la ocasión y tu zona de entrega." },
];

export function Why() {
  return (
    <section id="por-que" className="relative mx-auto max-w-6xl px-4 pb-24 md:px-8 md:pb-32">
      <div className="mb-10 text-center">
        <p className="eyebrow">¿Por qué Reserva Agave?</p>
        <h2 className="font-display mt-3 text-4xl text-white md:text-5xl">Elegir bien, sin complicaciones.</h2>
        <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#d8c08a] to-transparent" />
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, t, d }) => (
          <li key={t} className="card rounded-[24px] p-6">
            <Icon className="h-5 w-5 text-gold" aria-hidden />
            <h3 className="font-display mt-4 text-2xl text-white">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
