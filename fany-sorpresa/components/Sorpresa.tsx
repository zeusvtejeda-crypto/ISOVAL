"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, type TargetAndTransition } from "framer-motion";

/* ---------- Config ---------- */
const WA_TEXT = "Acepto mi cafecito ❤️";
const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? ""; // ej. 521XXXXXXXXXX (solo dígitos)
const WA_HREF = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;

const GOLD = "#c9a46a";
const ROSE = "#e8b4b8";
const PETAL = ["#f4c7cc", "#e8b4b8", "#c9a46a", "#fff6ea"];
const GOLD_BTN = "linear-gradient(135deg,#d9b57f,#b8905a)";
const ROSE_BTN = "linear-gradient(135deg,#e8b4b8,#c98e93)";

type Step = "sobre" | "felicidades" | "logros" | "regalos" | "carta" | "final";
const ORDER: Step[] = ["sobre", "felicidades", "logros", "regalos", "carta", "final"];

const FELICIDADES = [
  "¡Felicidades, futura nutrióloga! ❤️",
  "Quería felicitarte de una manera un poquito diferente. Sé que detrás de esas calificaciones hay esfuerzo, disciplina, dedicación y seguramente muchas noches de estudio.",
  "Admiro mucho lo inteligente y dedicada que eres. Tienes muchísimas razones para sentirte orgullosa de ti.",
];

const GIFTS: { title: string; text: string; anim: "lid" | "pop" | "flip"; icon: string }[] = [
  {
    title: "Una admiración",
    text: "Admiro tu dedicación y las ganas que tienes de salir adelante. Nunca dejes de creer en todo lo que eres capaz de lograr.",
    anim: "lid",
    icon: "✦",
  },
  {
    title: "Una sonrisa",
    text: "Espero que esta pequeña sorpresa te saque una sonrisa tan bonita como la que tienes.",
    anim: "pop",
    icon: "♡",
  },
  {
    title: "Un café pendiente",
    text: "Vale por un café de tu elección, una buena plática y un rato bonito juntos cuando regrese. ☕❤️",
    anim: "flip",
    icon: "☕",
  },
];

const CARTA = [
  { t: "Fany:", c: "font-serif text-2xl text-[#8a5a5f] mb-4" },
  {
    t: "Aunque no hemos tenido tantas oportunidades de conocernos como me gustaría, quería tomarme un momento para reconocer lo increíble que lo estás haciendo.",
    c: "mb-4",
  },
  {
    t: "Me encanta ver a una mujer inteligente, dedicada y con metas. Espero que sigas consiguiendo todo aquello que te propongas.",
    c: "mb-4",
  },
  {
    t: "Y cuando regrese, tenemos un café pendiente. Me encantaría escuchar todo lo que tienes por contarme mientras disfruto de esos ojos tan bonitos.",
    c: "mb-4",
  },
  { t: "Sigue brillando, futura nutrióloga. ❤️", c: "mb-6 italic" },
  { t: "Con cariño,", c: "" },
  { t: "Zeus.", c: "font-serif text-xl text-[#b08d5b]" },
];

/* ---------- Helpers ---------- */
// Pseudo-aleatorio determinista (evita desajustes de hidratación en SSR)
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function useTyping(lines: string[], speed = 18) {
  const [out, setOut] = useState<string[]>(() => lines.map(() => ""));
  useEffect(() => {
    let li = 0;
    let ci = 0;
    const id = window.setInterval(() => {
      if (li >= lines.length) {
        window.clearInterval(id);
        return;
      }
      ci++;
      const current = li;
      const count = ci;
      setOut((prev) => {
        const c = [...prev];
        c[current] = lines[current].slice(0, count);
        return c;
      });
      if (ci >= lines[li].length) {
        li++;
        ci = 0;
      }
    }, speed);
    return () => window.clearInterval(id);
  }, [lines, speed]);
  return out;
}

function Counter({ to, decimals = 0, duration = 2 }: { to: number; decimals?: number; duration?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration, ease: "easeOut", onUpdate: (x) => setV(x) });
    return () => c.stop();
  }, [to, duration]);
  return <>{v.toFixed(decimals)}</>;
}

function useMusic() {
  const ref = useRef<{ ctx: AudioContext; timer: number } | null>(null);
  const [on, setOn] = useState(false);
  const toggle = () => {
    if (ref.current) {
      window.clearInterval(ref.current.timer);
      void ref.current.ctx.close();
      ref.current = null;
      setOn(false);
      return;
    }
    const ctx = new AudioContext();
    // Arpegio suave (Do mayor)
    const notes = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23, 440, 523.25, 440, 349.23];
    let i = 0;
    const play = () => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = notes[i % notes.length];
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 1.5);
      i++;
    };
    play();
    const timer = window.setInterval(play, 480);
    ref.current = { ctx, timer };
    setOn(true);
  };
  useEffect(
    () => () => {
      if (ref.current) {
        window.clearInterval(ref.current.timer);
        void ref.current.ctx.close();
      }
    },
    []
  );
  return { on, toggle };
}

/* ---------- Efectos visuales ---------- */
function Ambient() {
  const items = Array.from({ length: 18 }, (_, i) => ({
    left: rnd(i, 1) * 100,
    delay: rnd(i, 2) * 8,
    dur: 9 + rnd(i, 3) * 7,
    size: 12 + rnd(i, 4) * 18,
    ch: ["♡", "✿", "✦", "❀"][i % 4],
    color: i % 3 === 0 ? GOLD : ROSE,
  }));
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {items.map((p, i) => (
        <motion.span
          key={i}
          className="absolute bottom-[-10%] select-none"
          style={{ left: `${p.left}%`, fontSize: p.size, color: p.color }}
          animate={{ y: ["0vh", "-115vh"], x: [0, 18, -12, 0], rotate: [0, 120], opacity: [0, 0.7, 0.7, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "linear" }}
        >
          {p.ch}
        </motion.span>
      ))}
    </div>
  );
}

function Particles({
  mode,
  count,
  colors,
  chars,
  origin = { x: 50, y: 45 },
}: {
  mode: "burst" | "rain";
  count: number;
  colors: string[];
  chars: string[];
  origin?: { x: number; y: number };
}) {
  const [ps] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const d = 90 + Math.random() * 230;
      return {
        dx: Math.cos(a) * d,
        dy: Math.sin(a) * d,
        rot: Math.random() * 720 - 360,
        size: 12 + Math.random() * 16,
        color: colors[i % colors.length],
        ch: chars[i % chars.length],
        delay: Math.random() * 0.35,
        x0: Math.random() * 100,
        dur: 3 + Math.random() * 2.5,
      };
    })
  );
  const [on, setOn] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(false), 6500);
    return () => window.clearTimeout(t);
  }, []);
  if (!on) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {ps.map((p, i) =>
        mode === "rain" ? (
          <motion.span
            key={i}
            className="absolute -top-10 select-none"
            style={{ left: `${p.x0}%`, fontSize: p.size, color: p.color }}
            initial={{ y: 0, opacity: 1, rotate: 0 }}
            animate={{ y: "115vh", rotate: p.rot, opacity: [1, 1, 0] }}
            transition={{ duration: p.dur, delay: p.delay, ease: "linear" }}
          >
            {p.ch}
          </motion.span>
        ) : (
          <motion.span
            key={i}
            className="absolute select-none"
            style={{ left: `${origin.x}%`, top: `${origin.y}%`, fontSize: p.size, color: p.color }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.3, rotate: 0 }}
            animate={{ x: p.dx, y: p.dy + 60, opacity: 0, scale: 1, rotate: p.rot }}
            transition={{ duration: 1.8, delay: p.delay * 0.5, ease: "easeOut" }}
          >
            {p.ch}
          </motion.span>
        )
      )}
    </div>
  );
}

/* ---------- Piezas reutilizables ---------- */
function Screen({ children }: { children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -24, filter: "blur(8px)" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-6 py-16 text-center"
    >
      {children}
    </motion.section>
  );
}

function ContinueBtn({ onClick, label = "Continuar", delay = 0 }: { onClick: () => void; label?: string; delay?: number }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="mt-10 rounded-full px-8 py-3 font-serif text-white shadow-lg"
      style={{ background: GOLD_BTN }}
    >
      {label}
    </motion.button>
  );
}

/* ---------- Pantallas ---------- */
function Sobre({ onOpen }: { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const go = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(onOpen, 1700);
  };
  return (
    <Screen>
      <motion.div animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.6 }}>
        <p className="font-serif text-base italic text-[#9a7b5f]">Para alguien muy especial…</p>
      </motion.div>

      <motion.div
        className="relative mt-10 h-56 w-72 max-w-full"
        style={{ perspective: 1200 }}
        animate={opening ? { y: 0 } : { y: [0, -8, 0] }}
        transition={opening ? { duration: 0.4 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* cuerpo del sobre */}
        <div
          className="absolute inset-0 rounded-2xl shadow-2xl"
          style={{ background: "linear-gradient(160deg,#fffdf8,#f6dede)", border: "1px solid #e6cfa6" }}
        />
        {/* carta interior */}
        <motion.div
          className="absolute inset-x-5 bottom-5 top-6 z-[2] flex flex-col items-center justify-center gap-1 rounded-xl bg-white shadow"
          animate={opening ? { y: -95 } : { y: 0 }}
          transition={{ delay: 0.7, duration: 0.9, ease: "easeOut" }}
        >
          <span className="font-serif text-lg text-[#8a5a5f]">Para Fany</span>
          <span className="text-xs text-[#b08d5b]">con cariño</span>
        </motion.div>
        {/* solapa 3D */}
        <motion.div
          className="absolute inset-x-0 top-0 z-[3] h-1/2 origin-top"
          style={{
            clipPath: "polygon(0 0,100% 0,50% 100%)",
            transformStyle: "preserve-3d",
            background: "linear-gradient(180deg,#f8e2e2,#efcfcf)",
            borderRadius: "16px 16px 0 0",
          }}
          animate={opening ? { rotateX: -180 } : { rotateX: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        />
        {/* sello */}
        <motion.div
          className="absolute left-1/2 top-1/2 z-[4] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-2xl text-white shadow-lg"
          style={{ background: "radial-gradient(circle at 30% 30%,#f0d7a4,#b8905a)" }}
          animate={opening ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          ♥
        </motion.div>
      </motion.div>

      {opening && (
        <Particles
          mode="burst"
          count={34}
          colors={PETAL}
          chars={["✿", "❀", "♡", "✦"]}
          origin={{ x: 50, y: 38 }}
        />
      )}

      <motion.div
        className="mt-10"
        animate={{ opacity: opening ? 0 : 1, y: opening ? 10 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="font-serif text-2xl text-[#7a4f55]">Fany, tengo una pequeña sorpresa para ti.</p>
        <motion.button
          onClick={go}
          whileTap={{ scale: 0.96 }}
          className="mt-8 rounded-full px-8 py-3 font-serif text-white shadow-xl"
          style={{ background: ROSE_BTN }}
        >
          Abrir mi sorpresa 💌
        </motion.button>
      </motion.div>
    </Screen>
  );
}

function Felicidades({ next }: { next: () => void }) {
  const lines = useTyping(FELICIDADES, 18);
  return (
    <Screen>
      <h2 className="font-serif text-3xl leading-snug text-[#8a5a5f]">{lines[0]}</h2>
      <p className="mt-6 min-h-[5rem] text-[17px] leading-relaxed text-[#6d5552]">{lines[1]}</p>
      <p className="mt-4 min-h-[3rem] text-[17px] leading-relaxed text-[#6d5552]">{lines[2]}</p>
      <ContinueBtn onClick={next} label="Seguir ✨" delay={5.5} />
    </Screen>
  );
}

function Logros({ next }: { next: () => void }) {
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setCelebrate(true), 2100);
    return () => window.clearTimeout(t);
  }, []);
  const stats = [
    { label: "Promedio", node: <Counter to={99.1} decimals={2} /> },
    { label: "Materias con 100", node: <Counter to={15} /> },
    { label: "Materias con calificación numérica", node: <Counter to={20} /> },
  ];
  return (
    <Screen>
      <p className="text-xs uppercase tracking-[0.3em] text-[#b08d5b]">Tus logros</p>
      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.25 }}
            className={`rounded-3xl border border-[#ead7b8] bg-white/70 p-4 shadow-md backdrop-blur ${
              i === 0 ? "col-span-2" : ""
            }`}
          >
            <div className="font-serif text-4xl text-[#b08d5b] tabular-nums">{s.node}</div>
            <div className="mt-1 text-xs text-[#8a7170]">{s.label}</div>
          </motion.div>
        ))}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="col-span-2 rounded-3xl bg-gradient-to-br from-[#f8e2e2] to-[#fff6ea] p-5 shadow-md"
        >
          <p className="font-serif text-lg text-[#8a5a5f]">Una futura nutrióloga increíble</p>
        </motion.div>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1 }}
        className="mt-8 rounded-2xl border border-[#ead7b8] bg-white/60 px-6 py-5 font-serif italic leading-relaxed text-[#7a4f55]"
      >
        No solo tienes unos ojos preciosos, también una inteligencia que merece admirarse.
      </motion.p>

      {celebrate && (
        <Particles mode="burst" count={60} colors={[GOLD, "#f4c7cc", "#e8b4b8", "#fff6ea"]} chars={["■", "●", "♥", "✦"]} origin={{ x: 50, y: 30 }} />
      )}
      <ContinueBtn onClick={next} delay={2.8} />
    </Screen>
  );
}

const GIFT_OPEN: Record<"lid" | "pop" | "flip", TargetAndTransition> = {
  lid: { scale: 1 },
  pop: { scale: [1, 1.25, 0], opacity: [1, 1, 0] },
  flip: { rotateY: 540, opacity: 0 },
};

function GiftBox({
  index,
  anim,
  icon,
  isOpen,
  onOpen,
}: {
  index: number;
  anim: "lid" | "pop" | "flip";
  icon: string;
  isOpen: boolean;
  onOpen: () => void;
}) {
  return (
    <motion.button
      onClick={onOpen}
      whileTap={{ scale: 0.94 }}
      aria-label={`Regalo ${index + 1}`}
      className="relative h-28 w-28 shrink-0"
      style={{ perspective: 800 }}
    >
      <motion.div
        className="absolute inset-0 overflow-visible rounded-2xl shadow-lg"
        style={{ background: "linear-gradient(145deg,#f7d9da,#e8b4b8)" }}
        animate={isOpen ? GIFT_OPEN[anim] : { rotate: [0, -4, 4, 0] }}
        transition={isOpen ? { duration: 0.8, ease: "easeInOut" } : { duration: 2.6, repeat: Infinity, repeatDelay: 1.6 }}
      >
        <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2" style={{ background: GOLD }} />
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2" style={{ background: GOLD }} />
        {anim === "lid" && (
          <motion.div
            className="absolute -inset-x-1.5 -top-3 h-7 origin-bottom-left rounded-xl shadow"
            style={{ background: "linear-gradient(145deg,#f0d7a4,#c9a46a)" }}
            animate={isOpen ? { y: -58, rotate: -28, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        )}
      </motion.div>
      {isOpen && (
        <motion.span
          initial={{ scale: 0, rotate: -90, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ delay: 0.35, type: "spring", stiffness: 180, damping: 12 }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-4xl text-[#b08d5b]"
        >
          {icon}
        </motion.span>
      )}
    </motion.button>
  );
}

function Regalos({ next }: { next: () => void }) {
  const [opened, setOpened] = useState<boolean[]>([false, false, false]);
  const [active, setActive] = useState<number | null>(null);
  const open = (i: number) => {
    setActive(i);
    setOpened((o) => o.map((v, j) => (j === i ? true : v)));
  };
  const allOpen = opened.every(Boolean);
  return (
    <Screen>
      <p className="text-xs uppercase tracking-[0.3em] text-[#b08d5b]">Tres regalos</p>
      <h2 className="mt-2 font-serif text-3xl text-[#8a5a5f]">Ábrelos uno por uno</h2>

      <div className="mt-8 flex gap-3">
        {GIFTS.map((g, i) => (
          <GiftBox key={g.title} index={i} anim={g.anim} icon={g.icon} isOpen={opened[i]} onOpen={() => open(i)} />
        ))}
      </div>

      <div className="mt-8 min-h-[160px] w-full">
        <AnimatePresence mode="wait">
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="rounded-3xl border border-[#e7d2b0] bg-white/70 p-6 shadow-lg backdrop-blur"
            >
              <h3 className="font-serif text-xl text-[#b08d5b]">{GIFTS[active].title}</h3>
              <p className="mt-3 leading-relaxed text-[#6d5552]">{GIFTS[active].text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {allOpen && <ContinueBtn onClick={next} />}
    </Screen>
  );
}

function Carta({ next }: { next: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Screen>
      <p className="text-xs uppercase tracking-[0.3em] text-[#b08d5b]">Una carta para ti</p>
      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Enter" && setOpen(true)}
        whileHover={open ? undefined : { y: -4 }}
        className="mt-8 w-full overflow-hidden rounded-[28px] border border-[#ead7b8] p-7 text-left shadow-xl"
        style={{ background: "#fffdf9" }}
      >
        {!open ? (
          <div className="flex flex-col items-center py-10">
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="flex h-16 w-16 items-center justify-center rounded-full text-2xl text-white shadow-lg"
              style={{ background: GOLD_BTN }}
            >
              ♥
            </motion.div>
            <p className="mt-4 font-serif text-[#8a5a5f]">Toca para leer</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            {CARTA.map((l, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.35 }}
                className={`leading-relaxed ${l.c}`}
              >
                {l.t}
              </motion.p>
            ))}
          </motion.div>
        )}
      </motion.div>
      {open && <ContinueBtn onClick={next} delay={4} />}
    </Screen>
  );
}

function Final() {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  return (
    <Screen>
      {stage === 0 && (
        <>
          <p className="font-serif text-lg text-[#8a5a5f]">Una última cosita…</p>
          <motion.button
            onClick={() => setStage(1)}
            whileTap={{ scale: 0.96 }}
            className="mt-8 rounded-full px-8 py-3 font-serif text-white shadow-xl"
            style={{ background: ROSE_BTN }}
          >
            Todavía falta algo…
          </motion.button>
        </>
      )}

      {stage >= 1 && (
        <>
          <Particles mode="rain" count={45} colors={["#e8a0a8", "#d98c96", GOLD, "#f4c7cc"]} chars={["♥", "❤", "✦", "♡"]} />
          <Particles mode="burst" count={28} colors={PETAL} chars={["✦", "✿"]} origin={{ x: 25, y: 30 }} />
          <Particles mode="burst" count={28} colors={PETAL} chars={["✦", "✿"]} origin={{ x: 75, y: 25 }} />
        </>
      )}

      {stage === 1 && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.8 }}>
          <p className="font-serif text-2xl leading-relaxed text-[#7a4f55]">
            100 en tus materias y otro 100 en lo bonita que eres.
          </p>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
            onClick={() => setStage(2)}
            whileTap={{ scale: 0.96 }}
            className="mt-10 rounded-full px-8 py-3 font-serif text-white shadow-xl"
            style={{ background: GOLD_BTN }}
          >
            Aceptar mi cafecito ☕
          </motion.button>
        </motion.div>
      )}

      {stage === 2 && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
          <Particles mode="burst" count={50} colors={[GOLD, ROSE, "#fff6ea"]} chars={["♥", "☕", "✦"]} origin={{ x: 50, y: 40 }} />
          <p className="font-serif text-3xl text-[#8a5a5f]">¡Qué bonito! ☕❤️</p>
          <p className="mt-4 text-sm leading-relaxed text-[#8a7170]">
            Se abrirá WhatsApp con el mensaje listo. Tú decides si lo envías.
          </p>
          <motion.a
            href={WA_HREF}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.96 }}
            className="mt-8 inline-block rounded-full px-8 py-3 font-serif text-white shadow-xl"
            style={{ background: ROSE_BTN }}
          >
            Abrir WhatsApp 💬
          </motion.a>
        </motion.div>
      )}
    </Screen>
  );
}

/* ---------- Página ---------- */
export default function Sorpresa() {
  const [step, setStep] = useState<Step>("sobre");
  const music = useMusic();
  const next = () => setStep((s) => ORDER[Math.min(ORDER.indexOf(s) + 1, ORDER.length - 1)]);

  return (
    <main
      className="relative min-h-[100dvh] overflow-hidden"
      style={{ background: "radial-gradient(ellipse at top,#fffdf8 0%,#fbeeee 45%,#f4d6d6 100%)" }}
    >
      <Ambient />
      <AnimatePresence mode="wait">
        {step === "sobre" && <Sobre key="sobre" onOpen={next} />}
        {step === "felicidades" && <Felicidades key="felicidades" next={next} />}
        {step === "logros" && <Logros key="logros" next={next} />}
        {step === "regalos" && <Regalos key="regalos" next={next} />}
        {step === "carta" && <Carta key="carta" next={next} />}
        {step === "final" && <Final key="final" />}
      </AnimatePresence>

      <button
        onClick={music.toggle}
        aria-label={music.on ? "Pausar música" : "Activar música"}
        className="fixed bottom-5 right-5 z-[60] rounded-full border border-[#e6cfa6] bg-white/80 px-4 py-2 font-serif text-sm text-[#8a5a5f] shadow-lg backdrop-blur"
        style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        {music.on ? "♫ Pausar" : "♪ Música"}
      </button>
    </main>
  );
}
