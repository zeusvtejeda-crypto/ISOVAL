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
  { t: "Fany:", c: "font-script text-4xl text-[#8d4f5c] mb-3" },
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
  { t: "Zeus.", c: "font-script text-4xl text-[#a98149]" },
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

/* ---------- Adornos ---------- */
function Flower({ x, y, r = 14, fill = "#eec0c4" }: { x: number; y: number; r?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.72} rx={r * 0.55} ry={r * 0.72} fill={fill} opacity="0.85" transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.38} fill="#d9b57f" />
      <circle r={r * 0.16} fill="#fff6ea" />
    </g>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 160 160" className={`pointer-events-none fixed z-[1] h-32 w-32 sm:h-44 sm:w-44 ${className}`} aria-hidden>
      <path d="M0 18C50 22 96 44 150 8M18 0C24 54 44 98 8 150" fill="none" stroke="#c9a46a" strokeWidth="1.1" />
      {[[62, 27, 30], [96, 27, -35], [27, 66, 60], [28, 100, 120], [124, 19, 20]].map(([x, y, a]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="11" ry="4.5" fill="#b9bfa0" opacity="0.7" transform={`rotate(${a} ${x} ${y})`} />
      ))}
      <Flower x={24} y={24} r={20} />
      <Flower x={64} y={14} r={11} fill="#f4d6d6" />
      <Flower x={14} y={66} r={12} fill="#e3aab0" />
    </svg>
  );
}

function Divider() {
  return (
    <div className="my-4 flex w-44 items-center gap-3 text-[#c9a46a]" aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c9a46a]" />
      <span className="text-sm">❦</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c9a46a]" />
    </div>
  );
}

function Title({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <header className="flex flex-col items-center">
      <p className="text-[13px] font-semibold uppercase tracking-[0.35em] text-[#a98149]">{kicker}</p>
      <h2 className="mt-2 font-script text-[44px] leading-[1.2] text-[#8d4f5c]">{children}</h2>
      <Divider />
    </header>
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
      className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-7 py-16 text-center"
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
      className="btn mt-8"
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
    window.setTimeout(onOpen, 2300);
  };
  return (
    <Screen>
      <motion.div className="flex flex-col items-center" animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.4 }}>
        <p className="font-script text-[32px] leading-snug text-[#a98149]">Para alguien muy especial…</p>
        <Divider />
      </motion.div>

      <motion.div
        onClick={go}
        className="relative mt-8 h-[196px] shrink-0 w-[292px] cursor-pointer"
        style={{ perspective: 1000 }}
        animate={opening ? { y: 20 } : { y: [0, -8, 0] }}
        transition={opening ? { duration: 0.6 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* fondo interior */}
        <div className="absolute inset-0 rounded-xl bg-[#d99da4] shadow-[0_28px_50px_-18px_rgba(140,70,85,.55)]" />
        {/* carta: queda oculta tras el frente hasta abrir */}
        <motion.div
          className="paper absolute inset-x-4 top-3 z-[2] flex h-[168px] flex-col items-center justify-start rounded-lg pt-5"
          animate={opening ? { y: -112 } : { y: 0 }}
          transition={{ delay: 0.85, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="font-script text-4xl leading-tight text-[#8d4f5c]">Fany</span>
          <span className="mt-1 text-sm italic text-[#a98149]">algo hecho solo para ti</span>
        </motion.div>
        {/* frente del sobre */}
        <svg viewBox="0 0 292 196" className="pointer-events-none absolute inset-0 z-[3] h-full w-full" aria-hidden>
          <path d="M0 4L146 112L292 4V184Q292 196 280 196H12Q0 196 0 184Z" fill="#f6dcdd" />
          <path d="M2 194L122 94M290 194L170 94" stroke="#e3bfc2" strokeWidth="1.2" fill="none" />
          <path d="M0 4L146 112L292 4" stroke="#c9a46a" strokeWidth="1.4" fill="none" />
        </svg>
        {/* solapa */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[116px] origin-top"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={opening ? { rotateX: 180, zIndex: 1 } : { rotateX: 0, zIndex: 4 }}
          transition={{ rotateX: { duration: 0.9, ease: "easeInOut" }, zIndex: { delay: 0.45, duration: 0 } }}
        >
          <svg viewBox="0 0 292 116" className="h-full w-full" aria-hidden>
            <path d="M0 8Q0 0 12 0H280Q292 0 292 8L154 112Q146 118 138 112Z" fill="#efc9cc" stroke="#c9a46a" strokeWidth="1.4" />
          </svg>
        </motion.div>
        {/* sello de lacre */}
        <motion.div
          className="absolute left-1/2 top-[112px] z-[5] -ml-8 -mt-8 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#f3dcae] text-3xl text-[#fff6ea]"
          style={{ background: "radial-gradient(circle at 32% 28%,#d6808c,#8d3f50)", boxShadow: "0 6px 14px rgba(90,30,45,.45)" }}
          animate={opening ? { scale: 1.8, opacity: 0 } : { scale: [1, 1.08, 1], opacity: 1 }}
          transition={opening ? { duration: 0.45 } : { duration: 1.8, repeat: Infinity }}
        >
          ♥
        </motion.div>
      </motion.div>

      {opening && (
        <Particles mode="burst" count={46} colors={PETAL} chars={["✿", "❀", "♡", "✦"]} origin={{ x: 50, y: 48 }} />
      )}

      <motion.div
        className="mt-8 flex flex-col items-center"
        animate={{ opacity: opening ? 0 : 1, y: opening ? 10 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="text-[22px] leading-snug text-[#6f3f4a]">Fany, tengo una pequeña sorpresa para ti.</p>
        <motion.button onClick={go} whileTap={{ scale: 0.96 }} className="btn mt-5" style={{ background: ROSE_BTN }}>
          Abrir mi sorpresa 💌
        </motion.button>
      </motion.div>
    </Screen>
  );
}

function Felicidades({ next }: { next: () => void }) {
  const lines = useTyping(FELICIDADES, 18);
  // El texto completo va invisible debajo para reservar el alto y que nada se mueva al escribir
  const typed = (i: number) => (
    <span className="grid">
      <span className="invisible col-start-1 row-start-1">{FELICIDADES[i]}</span>
      <span className="col-start-1 row-start-1">{lines[i]}</span>
    </span>
  );
  return (
    <Screen>
      <div className="frame w-full">
        <h2 className="font-script text-[40px] leading-[1.3] text-[#8d4f5c]">{typed(0)}</h2>
        <div className="flex justify-center">
          <Divider />
        </div>
        <p className="text-[19px] leading-relaxed">{typed(1)}</p>
        <p className="mt-4 text-[19px] leading-relaxed">{typed(2)}</p>
      </div>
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
    { label: "materias con 100", node: <Counter to={15} /> },
    { label: "materias con calificación numérica", node: <Counter to={20} /> },
  ];
  return (
    <Screen>
      <Title kicker="Tus logros">Brillaste, Fany</Title>
      <div className="relative h-48 w-48">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="100" cy="100" r="88" fill="rgba(255,255,255,.75)" stroke="#efd9d4" strokeWidth="9" />
          <motion.circle
            cx="100" cy="100" r="88" fill="none" stroke="#c9a46a" strokeWidth="9" strokeLinecap="round"
            strokeDasharray={553} initial={{ strokeDashoffset: 553 }} animate={{ strokeDashoffset: 5 }} transition={{ duration: 2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-semibold tabular-nums text-[#a98149]"><Counter to={99.1} decimals={2} /></span>
          <span className="mt-1 text-sm uppercase tracking-[0.25em] text-[#8a6a6d]">promedio</span>
        </div>
      </div>
      <div className="mt-5 grid w-full grid-cols-2 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.25 }}
            className="card px-3 py-4"
          >
            <div className="text-4xl font-semibold tabular-nums text-[#a98149]">{s.node}</div>
            <div className="mt-1 text-[15px] leading-tight">{s.label}</div>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 font-script text-[30px] leading-snug text-[#8d4f5c]">Una futura nutrióloga increíble</p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1 }}
        className="card mt-4 px-6 py-4 text-[18px] italic leading-relaxed text-[#6f3f4a]"
      >
        No solo tienes unos ojos preciosos, también una inteligencia que merece admirarse.
      </motion.p>
      {celebrate && (
        <Particles mode="burst" count={60} colors={[GOLD, "#f4c7cc", "#d9929c", "#e3c27f"]} chars={["■", "●", "♥", "✦"]} origin={{ x: 50, y: 34 }} />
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
  title,
  isOpen,
  onOpen,
}: {
  index: number;
  anim: "lid" | "pop" | "flip";
  icon: string;
  title: string;
  isOpen: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="flex w-[104px] flex-col items-center">
      <motion.button
        onClick={onOpen}
        whileTap={{ scale: 0.94 }}
        aria-label={`Regalo ${index + 1}`}
        className="relative h-[112px] w-[104px]"
        style={{ perspective: 800 }}
      >
        <motion.div
          className="absolute inset-x-1 bottom-0 top-5"
          animate={isOpen ? GIFT_OPEN[anim] : { rotate: [0, -4, 4, 0] }}
          transition={isOpen ? { duration: 0.8, ease: "easeInOut" } : { duration: 2.4, delay: index * 0.3, repeat: Infinity, repeatDelay: 1.6 }}
        >
          <div className="absolute inset-0 rounded-b-xl shadow-lg" style={{ background: "linear-gradient(145deg,#efc0c5,#cf8791)" }} />
          <div className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2" style={{ background: GOLD_BTN }} />
          <motion.div
            className="absolute -inset-x-1.5 -top-2 origin-bottom-left"
            animate={isOpen && anim === "lid" ? { y: -44, rotate: -26, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <svg viewBox="0 0 60 24" className="mx-auto -mb-1 h-6 w-16" aria-hidden>
              <path d="M30 22C14 22 2 14 8 6S26 6 30 22ZM30 22C46 22 58 14 52 6S34 6 30 22Z" fill="none" stroke="#c9a46a" strokeWidth="4" />
            </svg>
            <div className="relative h-6 rounded-md shadow" style={{ background: "linear-gradient(145deg,#f7d6d9,#dfa0a9)" }}>
              <div className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2" style={{ background: GOLD_BTN }} />
            </div>
          </motion.div>
        </motion.div>
        {isOpen && (
          <motion.span
            initial={{ scale: 0, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 180, damping: 12 }}
            className="pointer-events-none absolute left-1/2 top-1/2 -ml-9 -mt-8 flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-[#c9a46a] bg-[#fffaf4] text-3xl text-[#a98149] shadow-lg"
          >
            {icon}
          </motion.span>
        )}
      </motion.button>
      <span className="mt-3 min-h-[2.6em] text-[15px] leading-tight text-[#8a6a6d]">{isOpen ? title : "Tócame"}</span>
    </div>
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
      <Title kicker="Tres regalos">Ábrelos uno por uno</Title>
      <div className="mt-2 flex justify-center gap-3">
        {GIFTS.map((g, i) => (
          <GiftBox key={g.title} index={i} anim={g.anim} icon={g.icon} title={g.title} isOpen={opened[i]} onOpen={() => open(i)} />
        ))}
      </div>
      <div className="mt-5 min-h-[190px] w-full">
        <AnimatePresence mode="wait">
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="frame"
            >
              <h3 className="font-script text-[32px] leading-tight text-[#8d4f5c]">{GIFTS[active].title}</h3>
              <p className="mt-2 text-[19px] leading-relaxed">{GIFTS[active].text}</p>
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
      <Title kicker="Una carta">Solo para ti</Title>
      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Enter" && setOpen(true)}
        whileHover={open ? undefined : { y: -4 }}
        className="frame paper w-full cursor-pointer !text-left text-[19px]"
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
          <Title kicker="Espera">Una última cosita…</Title>
          <motion.button
            onClick={() => setStage(1)}
            whileTap={{ scale: 0.96 }}
            className="btn mt-4"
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
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="flex flex-col items-center">
          <p className="frame font-script text-[42px] leading-[1.35] text-[#8d4f5c]">
            100 en tus materias y otro 100 en lo bonita que eres.
          </p>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
            onClick={() => setStage(2)}
            whileTap={{ scale: 0.96 }}
            className="btn relative z-[55] mt-8"
            style={{ background: GOLD_BTN }}
          >
            Aceptar mi cafecito ☕
          </motion.button>
        </motion.div>
      )}

      {stage === 2 && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
          <Particles mode="burst" count={50} colors={[GOLD, ROSE, "#fff6ea"]} chars={["♥", "☕", "✦"]} origin={{ x: 50, y: 40 }} />
          <p className="font-script text-5xl leading-snug text-[#8d4f5c]">¡Qué bonito! ☕❤️</p>
          <p className="mt-4 text-[18px] leading-relaxed">
            Se abrirá WhatsApp con el mensaje listo. Tú decides si lo envías.
          </p>
          <motion.a
            href={WA_HREF}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.96 }}
            className="btn mt-8 inline-block"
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
      style={{ background: "radial-gradient(circle at 15% 85%,rgba(233,190,195,.55),transparent 45%),radial-gradient(circle at 90% 18%,rgba(226,196,140,.35),transparent 40%),radial-gradient(ellipse at top,#fffdf8 0%,#fbeeee 50%,#f3d4d6 100%)" }}
    >
      <Ambient />
      <Corner className="left-0 top-0" />
      <Corner className="bottom-0 right-0 rotate-180" />
      {step !== "sobre" && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-center gap-2 pt-[max(1.6rem,env(safe-area-inset-top))]" aria-hidden>
          {ORDER.slice(1).map((o) => (
            <span key={o} className={`h-1.5 rounded-full transition-all duration-500 ${o === step ? "w-6 bg-[#c9a46a]" : "w-1.5 bg-[#dfc3b4]"}`} />
          ))}
        </div>
      )}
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
        className="fixed right-3 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-[#e6cfa6] bg-white/90 text-lg text-[#8d4f5c] shadow-md"
        style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        {music.on ? "❚❚" : "♪"}
      </button>
    </main>
  );
}
