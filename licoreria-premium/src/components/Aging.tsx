"use client";

/**
 * "Del agave a tu mesa": al bajar, la botella se dibuja, se llena y su líquido
 * cambia de color de blanco → reposado → añejo → cristalino. Solo SVG (sin WebGL extra).
 */
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import type { Product } from "@/config/products";
import { whatsappLink } from "@/lib/whatsapp";

const STAGES = [
  { key: "blanco", name: "Blanco", color: "#dfe8ec", text: "Recién destilado. Se embotella sin reposo o con menos de 2 meses: agave puro, fresco y brillante.", match: (p: Product) => /blanco|plata/i.test(p.note) && !/cristalino/i.test(p.note) },
  { key: "reposado", name: "Reposado", color: "#e6a23a", text: "De 2 a 12 meses en barrica de roble: más suave, con notas de vainilla y madera.", match: (p: Product) => /reposado/i.test(p.note) },
  { key: "anejo", name: "Añejo", color: "#a4561d", text: "Al menos un año en barrica: más cuerpo, caramelo, especias y un color profundo.", match: (p: Product) => /añejo/i.test(p.note) && !/cristalino/i.test(p.note) },
  { key: "cristalino", name: "Cristalino", color: "#eef2f5", text: "Añejo o reposado filtrado: conserva el carácter de la barrica, pero vuelve a ser transparente.", match: (p: Product) => /cristalino/i.test(p.note) },
] as const;

// Silueta genérica de botella (no corresponde a ninguna marca).
const BOTTLE = "M88 22h24v8h-2v58c0 15 36 27 36 60v266c0 15-11 24-26 24h-40c-15 0-26-9-26-24V148c0-33 36-45 36-60V30h-2z";
const ease = [0.22, 1, 0.36, 1] as const;

export function Aging({ products, onDetails }: { products: Product[]; onDetails: (i: number) => void }) {
  const reduced = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [stage, setStage] = useState(-1);
  useMotionValueEvent(p, "change", (v) => setStage(v < 0.3 ? -1 : v < 0.5 ? 0 : v < 0.67 ? 1 : v < 0.84 ? 2 : 3));

  const chips = useMemo(
    () => STAGES.map((s) => products.map((pr, i) => ({ pr, i })).filter(({ pr }) => s.match(pr))),
    [products],
  );

  if (reduced) {
    return (
      <section id="proceso" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8">
        <Heading />
        <div className="mt-12 grid gap-10 md:grid-cols-[280px_1fr] md:items-center">
          <StaticBottle color={STAGES[1].color} />
          <ol className="space-y-6">
            {STAGES.map((s, k) => (
              <StageText key={s.key} s={s} chips={chips[k]} onDetails={onDetails} />
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} id="proceso" className="relative h-[420vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <Glow p={p} />
        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-4 px-4 md:grid-cols-[1fr_1.1fr] md:gap-12 md:px-8">
          <div className="relative mx-auto h-[46svh] w-full max-w-[260px] md:h-[72svh] md:max-w-[340px]">
            <AnimatedBottle p={p} />
          </div>
          <div className="relative min-h-[34svh] md:min-h-[50svh]">
            <motion.div style={{ opacity: useTransform(p, [0.24, 0.3], [1, 0]) }} className="absolute inset-0 flex flex-col justify-center" aria-hidden={stage >= 0}>
              <Heading />
              <p className="mt-6 text-sm uppercase tracking-[0.3em] text-white/40">Desliza para llenar la botella ↓</p>
            </motion.div>
            {STAGES.map((s, k) => (
              <motion.div
                key={s.key}
                initial={false}
                animate={stage === k ? { opacity: 1, y: 0, pointerEvents: "auto" } : { opacity: 0, y: stage > k ? -24 : 24, pointerEvents: "none" }}
                transition={{ duration: 0.6, ease }}
                className="absolute inset-0 flex flex-col justify-center"
                aria-hidden={stage !== k}
              >
                <StageText s={s} chips={chips[k]} onDetails={onDetails} index={k} big />
              </motion.div>
            ))}
          </div>
        </div>
        {/* progreso */}
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2" aria-hidden>
          {STAGES.map((s, k) => (
            <span key={s.key} className="h-1 w-8 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full transition-all duration-500" style={{ width: stage >= k ? "100%" : "0%", background: s.color }} />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Heading() {
  return (
    <div>
      <p className="eyebrow">El proceso</p>
      <h2 className="font-display mt-3 text-4xl leading-[1.02] text-white md:text-6xl">
        Del agave
        <br />
        <span className="italic text-gold">a tu mesa.</span>
      </h2>
    </div>
  );
}

function StageText({
  s,
  chips,
  onDetails,
  index,
  big,
}: {
  s: (typeof STAGES)[number];
  chips: { pr: Product; i: number }[];
  onDetails: (i: number) => void;
  index?: number;
  big?: boolean;
}) {
  return (
    <div>
      {index !== undefined && <p className="eyebrow">0{index + 1} / 04</p>}
      <h3 className={`font-display mt-2 text-white ${big ? "text-5xl md:text-7xl" : "text-3xl"}`}>
        <span className="mr-3 inline-block h-3 w-3 rounded-full align-middle" style={{ background: s.color, boxShadow: `0 0 18px ${s.color}` }} />
        {s.name}
      </h3>
      <p className={`mt-4 max-w-md text-white/60 ${big ? "md:text-lg" : "text-sm"}`}>{s.text}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {chips.length ? (
          chips.map(({ pr, i }) => (
            <button key={pr.id} type="button" onClick={() => onDetails(i)} className="btn-glass !h-9 !px-4 text-xs">
              {pr.name}
            </button>
          ))
        ) : (
          <a href={whatsappLink(`Hola, ¿qué tequilas ${s.name.toLowerCase()}s tienen disponibles?`)} target="_blank" rel="noopener noreferrer" className="btn-glass !h-9 !px-4 text-xs">
            Pregunta por {s.name.toLowerCase()}s
          </a>
        )}
      </div>
    </div>
  );
}

function Glow({ p }: { p: MotionValue<number> }) {
  const color = useTransform(p, [0.3, 0.5, 0.67, 0.84, 1], ["#dfe8ec", "#dfe8ec", "#e6a23a", "#a4561d", "#eef2f5"]);
  const background = useTransform(color, (c) => `radial-gradient(circle at 35% 55%, ${c}26, transparent 55%)`);
  return <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background }} />;
}

function AnimatedBottle({ p }: { p: MotionValue<number> }) {
  const draw = useTransform(p, [0.02, 0.24], [0, 1]);
  const capO = useTransform(p, [0.2, 0.26], [0, 1]);
  const level = useTransform(p, [0.26, 0.42], [440, 150]);
  const color = useTransform(p, [0.42, 0.52, 0.6, 0.69, 0.77, 0.86, 0.94], ["#dfe8ec", "#dfe8ec", "#e6a23a", "#e6a23a", "#a4561d", "#a4561d", "#eef2f5"]);
  const alpha = useTransform(p, [0.42, 0.52, 0.6, 0.77, 0.86, 0.94], [0.5, 0.5, 0.85, 0.92, 0.92, 0.55]);
  const sparkle = useTransform(p, [0.88, 0.96], [0, 1]);
  return (
    <svg viewBox="0 0 200 460" className="h-full w-full overflow-visible" role="img" aria-label="Botella que se llena y cambia de color según el reposo del tequila">
      <defs>
        <clipPath id="ag-clip">
          <path d={BOTTLE} />
        </clipPath>
        <linearGradient id="ag-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".18" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".8" stopColor="#fff" stopOpacity=".02" />
          <stop offset="1" stopColor="#fff" stopOpacity=".14" />
        </linearGradient>
      </defs>
      {/* sombra */}
      <ellipse cx="100" cy="448" rx="70" ry="7" fill="#000" opacity=".5" />
      {/* líquido */}
      <g clipPath="url(#ag-clip)">
        <motion.g style={{ y: level }}>
          <motion.path
            className="ag-wave"
            d="M-200 6 Q-175 0 -150 6 T-100 6 T-50 6 T0 6 T50 6 T100 6 T150 6 T200 6 T250 6 T300 6 T350 6 T400 6 V460 H-200 Z"
            style={{ fill: color, opacity: alpha }}
          />
          <motion.g style={{ opacity: sparkle }}>
            {[[70, 60], [120, 110], [90, 180], [130, 230], [75, 260]].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r={k % 2 ? 1.6 : 2.4} fill="#fff" className="ag-spark" style={{ animationDelay: `${k * 0.4}s` }} />
            ))}
          </motion.g>
        </motion.g>
        <rect x="0" y="0" width="200" height="460" fill="url(#ag-glass)" />
      </g>
      {/* contorno que se dibuja */}
      <motion.path d={BOTTLE} fill="none" stroke="#d8c08a" strokeWidth="2" strokeLinejoin="round" style={{ pathLength: draw }} />
      <motion.path d="M70 170c-4 40-4 180 0 240" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" style={{ pathLength: draw }} />
      {/* tapón */}
      <motion.rect x="82" y="0" width="36" height="26" rx="5" fill="#8a5a2b" stroke="#d8c08a" strokeWidth="1.5" style={{ opacity: capO }} />
    </svg>
  );
}

function StaticBottle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 460" className="mx-auto h-80 w-auto" aria-hidden>
      <defs>
        <clipPath id="ag-clip-s">
          <path d={BOTTLE} />
        </clipPath>
      </defs>
      <g clipPath="url(#ag-clip-s)">
        <rect x="0" y="150" width="200" height="310" fill={color} opacity=".85" />
      </g>
      <path d={BOTTLE} fill="none" stroke="#d8c08a" strokeWidth="2" />
      <rect x="82" y="0" width="36" height="26" rx="5" fill="#8a5a2b" stroke="#d8c08a" strokeWidth="1.5" />
    </svg>
  );
}
