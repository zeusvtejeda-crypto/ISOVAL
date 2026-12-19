/**
 * Contenido editorial (texto estático, indexable). Información general sobre el tequila
 * según la NOM-006-SCFI; las características de cada marca pueden variar: se invita a leer la etiqueta.
 */
const CLASES = [
  { n: "Blanco (plata)", d: "Sin añejamiento o con un breve reposo. Sabor más cercano al agave cocido: herbal, cítrico y de carácter intenso. Muy usado para coctelería." },
  { n: "Reposado", d: "Reposa al menos 2 meses en barricas de roble o encino. Más suave y redondo, con notas de madera y vainilla." },
  { n: "Añejo", d: "Reposa al menos 1 año en barricas de hasta 600 litros. Más cuerpo, color ámbar y notas de caramelo y especias; se disfruta solo." },
  { n: "Cristalino", d: "Añejo o reposado filtrado para quitarle el color. Conserva parte del carácter de la barrica con apariencia transparente." },
];

const PASOS = [
  ["Cultivo y jima", "El agave azul (Agave tequilana Weber) tarda varios años en madurar. Se cosecha cortando las hojas hasta dejar la piña."],
  ["Cocción y molienda", "Las piñas se cuecen para convertir sus almidones en azúcares y después se extrae el jugo."],
  ["Fermentación y destilación", "El jugo fermenta y se destila, por lo general dos veces, hasta obtener el tequila."],
  ["Reposo y embotellado", "Según la clase, reposa en barrica o se embotella directamente."],
];

export function Guide() {
  return (
    <section id="destilados" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8 md:py-32">
      <div className="mb-12 text-center">
        <p className="eyebrow">Conoce los destilados</p>
        <h2 className="font-display mt-3 text-4xl text-white md:text-6xl">Del agave a tu copa.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/70">
          El tequila cuenta con Denominación de Origen: solo puede elaborarse con agave azul en Jalisco y en municipios
          de Nayarit, Guanajuato, Michoacán y Tamaulipas. Si la etiqueta dice <strong className="font-medium text-white/90">“100% agave”</strong>, todos
          sus azúcares provienen del agave; el tequila a secas puede incluir hasta 49% de otros azúcares.
        </p>
        <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#d8c08a] to-transparent" />
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-3xl text-white">Cómo se elabora</h3>
          <ol className="mt-5 space-y-4">
            {PASOS.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="font-display grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#d8c08a]/40 text-lg text-gold" aria-hidden>{i + 1}</span>
                <div>
                  <p className="text-sm font-medium text-white/90">{t}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-white/65">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="font-display text-3xl text-white">Blanco, reposado, añejo y cristalino</h3>
          <dl className="mt-5 space-y-3">
            {CLASES.map((c) => (
              <div key={c.n} className="card rounded-2xl p-4">
                <dt className="text-sm font-medium text-white">{c.n}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-white/65">{c.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p className="mx-auto mt-10 max-w-3xl text-center text-xs leading-relaxed text-white/55">
        Información general y educativa. Las características de cada marca y presentación pueden variar: consulta siempre la etiqueta del producto.
        Disfruta con moderación; si bebes, no manejes.
      </p>
    </section>
  );
}
