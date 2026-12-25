"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER ?? ""; // solo dígitos
const wa = (t: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(t)}`;

const GOLD = "#e3bd7a";
const ROSE = "#e8b4b8";
const CONFETTI = [GOLD, ROSE, "#fff1de", "#d65c74"];
const MENSAJE =
  "«No quería mandarte un mensaje como cualquier otro. Preferí hacerte algo diferente, porque hay personas que merecen detalles diferentes, y tú eres una de ellas».";
const CORAZONES = [
  "Espero que nunca te falten motivos para sonreír, porque te queda muy bonito hacerlo.",
  "Deseo que esta Navidad esté llena de momentos bonitos y que el próximo año te sorprenda con cosas maravillosas.",
  "Entre tantas cosas que podría pedir esta Navidad, compartir un ratito contigo no estaría nada mal.",
];
const CARTA = [
  "Espero que esta pequeña sorpresa te haya sacado una sonrisa. Quería recordarte lo bonito que es recibir un detalle inesperado, especialmente en estas fechas.",
  "Te deseo una Navidad preciosa, mucha felicidad y un año lleno de cosas bonitas.",
  "Y quién sabe, quizás entre esas cosas bonitas también podamos compartir algún momento juntos.",
];

type Choice = "si" | "conquista" | null;
type Step = "regalo" | "mensaje" | "corazones" | "pregunta" | "carta" | "rosas";
const ORDER: Step[] = ["regalo", "mensaje", "corazones", "pregunta", "carta", "rosas"];

const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- Efectos ---------- */
function Sky() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 40 }, (_, i) => (
        <motion.span
          key={`s${i}`}
          className="absolute rounded-full bg-[#fff0cf]"
          style={{ left: `${rnd(i, 1) * 100}%`, top: `${rnd(i, 2) * 100}%`, width: 1 + rnd(i, 3) * 3, height: 1 + rnd(i, 3) * 3, boxShadow: "0 0 8px #ffe2a8" }}
          animate={{ opacity: [0.1, 0.9, 0.1], scale: [1, 1.5, 1] }}
          transition={{ duration: 2 + rnd(i, 4) * 3, delay: rnd(i, 5) * 3, repeat: Infinity }}
        />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <motion.span
          key={`h${i}`}
          className="absolute -top-10"
          style={{ left: `${rnd(i, 6) * 100}%`, fontSize: 11 + rnd(i, 7) * 15, color: i % 3 === 0 ? GOLD : ROSE }}
          animate={{ y: ["0vh", "112vh"], x: [0, 22, -14, 8], rotate: [0, 260], opacity: [0, 0.6, 0.6, 0] }}
          transition={{ duration: 11 + rnd(i, 8) * 9, delay: rnd(i, 9) * 9, repeat: Infinity, ease: "linear" }}
        >
          {["♡", "❀", "✦", "❄"][i % 4]}
        </motion.span>
      ))}
    </div>
  );
}

function Burst({ count = 60, chars = ["■", "●", "♥", "✦"], colors = CONFETTI, y = 45 }: { count?: number; chars?: string[]; colors?: string[]; y?: number }) {
  const [ps] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const d = 80 + Math.random() * 260;
      return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: Math.random() * 720 - 360, s: 10 + Math.random() * 17, c: colors[i % colors.length], ch: chars[i % chars.length], t: 1.6 + Math.random() };
    })
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {ps.map((p, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2"
          style={{ top: `${y}%`, fontSize: p.s, color: p.c }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }}
          animate={{ x: p.x, y: p.y + 120, opacity: 0, scale: 1, rotate: p.r }}
          transition={{ duration: p.t, ease: "easeOut" }}
        >
          {p.ch}
        </motion.span>
      ))}
    </div>
  );
}

function useMusic() {
  const ref = useRef<{ ctx: AudioContext; timer: number } | null>(null);
  const [on, setOn] = useState(false);
  const stop = () => {
    if (!ref.current) return;
    window.clearInterval(ref.current.timer);
    void ref.current.ctx.close();
    ref.current = null;
  };
  const toggle = () => {
    if (ref.current) {
      stop();
      setOn(false);
      return;
    }
    const ctx = new AudioContext();
    // Arpegio tipo caja de música (La menor – Fa – Do – Sol)
    const notes = [440, 523.25, 659.25, 880, 349.23, 440, 523.25, 698.46, 523.25, 659.25, 783.99, 1046.5, 392, 493.88, 587.33, 783.99];
    let i = 0;
    const play = () => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = notes[i++ % notes.length];
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 1.7);
    };
    play();
    ref.current = { ctx, timer: window.setInterval(play, 460) };
    setOn(true);
  };
  useEffect(() => stop, []);
  return { on, toggle };
}

/* ---------- Piezas ---------- */
function Screen({ children }: { children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.92, filter: "blur(14px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 1.08, filter: "blur(14px)" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-7 py-16 text-center"
    >
      {children}
    </motion.section>
  );
}

function Title({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col items-center">
      <p className="text-[13px] uppercase tracking-[0.35em] text-[#d9b370]">{kicker}</p>
      <h2 className="mt-2 font-script text-[42px] leading-[1.25] text-[#fbe3c4]">{children}</h2>
      <span className="mt-3 text-[#d9b370]">— ❦ —</span>
    </header>
  );
}

function Next({ onClick, children, delay = 0 }: { onClick: () => void; children: ReactNode; delay?: number }) {
  return (
    <motion.button className="btn mt-8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} whileTap={{ scale: 0.95 }} onClick={onClick}>
      {children}
    </motion.button>
  );
}

/* ---------- Etapas ---------- */
function Regalo({ next }: { next: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Screen>
      <AnimatePresence>
        {!open && (
          <motion.p exit={{ opacity: 0, height: 0 }} className="font-script text-[38px] leading-[1.3] text-[#fbe3c4]">
            Tere, alguien estuvo pensando en ti… ❤️
          </motion.p>
        )}
      </AnimatePresence>

      <motion.div
        className="relative mt-16 h-44 w-48 shrink-0"
        style={{ perspective: 700 }}
        animate={open ? { y: 10 } : { y: [0, -10, 0], rotateY: [-10, 10, -10] }}
        transition={open ? { duration: 0.5 } : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.div
          className="absolute -inset-10 rounded-full"
          style={{ background: "radial-gradient(circle,rgba(255,214,140,.55),transparent 65%)" }}
          animate={{ opacity: open ? 1 : [0.3, 0.7, 0.3], scale: open ? 1.5 : 1 }}
          transition={open ? { duration: 0.8 } : { duration: 3, repeat: Infinity }}
        />
        <div className="absolute inset-x-2 bottom-0 top-10 rounded-b-2xl shadow-2xl" style={{ background: "linear-gradient(135deg,#a8324f,#5c0f27)" }}>
          <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2" style={{ background: "linear-gradient(90deg,#b88a43,#f8e2ae,#b88a43)" }} />
        </div>
        <motion.div
          className="absolute inset-x-0 top-6 z-10"
          animate={open ? { y: -90, rotate: -24, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          <motion.svg viewBox="0 0 120 56" className="mx-auto -mb-2 h-14 w-32" animate={{ scale: [1, 1.09, 1] }} transition={{ duration: 1.8, repeat: Infinity }} aria-hidden>
            <path d="M60 46C36 50 6 36 14 16S52 14 60 46ZM60 46C84 50 114 36 106 16S68 14 60 46Z" fill="rgba(227,189,122,.25)" stroke="#f0d196" strokeWidth="7" />
            <circle cx="60" cy="45" r="9" fill="#f0d196" />
          </motion.svg>
          <div className="relative h-9 rounded-lg shadow-lg" style={{ background: "linear-gradient(135deg,#c0445f,#7c1a36)" }}>
            <div className="absolute inset-y-0 left-1/2 w-6 -translate-x-1/2" style={{ background: "linear-gradient(90deg,#b88a43,#f8e2ae,#b88a43)" }} />
          </div>
        </motion.div>
      </motion.div>

      {open && <Burst count={55} chars={["✦", "♥", "❀", "★"]} />}

      {!open ? (
        <button className="btn mt-14" onClick={() => setOpen(true)}>Descubrir quién</button>
      ) : (
        <>
          <motion.p
            initial={{ opacity: 0, scale: 0.6, rotateX: 80 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ delay: 0.7, duration: 0.9 }}
            className="frame mt-12 font-script text-[38px] leading-[1.35] text-[#fbe3c4]"
          >
            ¿Quién más podría ser? Zeus.
          </motion.p>
          <Next onClick={next} delay={1.8}>Seguir ✨</Next>
        </>
      )}
    </Screen>
  );
}

function Mensaje({ next }: { next: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setN((v) => Math.min(v + 1, MENSAJE.length)), 32);
    return () => window.clearInterval(id);
  }, []);
  return (
    <Screen>
      <Title kicker="Una pequeña sorpresa">Para ti, Tere</Title>
      <div className="frame">
        {/* texto invisible reserva el alto para que nada se encime ni salte */}
        <p className="grid text-[23px] italic leading-relaxed">
          <span className="invisible col-start-1 row-start-1">{MENSAJE}</span>
          <span className="col-start-1 row-start-1">{MENSAJE.slice(0, n)}</span>
        </p>
      </div>
      {n === MENSAJE.length && <Next onClick={next}>¿Qué más tienes para decirme?</Next>}
    </Screen>
  );
}

function Corazones({ next }: { next: () => void }) {
  const [seen, setSeen] = useState([false, false, false]);
  const [active, setActive] = useState<number | null>(null);
  const open = (i: number) => {
    setActive(i);
    setSeen((s) => s.map((v, j) => v || j === i));
  };
  return (
    <Screen>
      <Title kicker="Tres secretos">Toca cada corazón</Title>
      <div className="flex justify-center gap-4" style={{ perspective: 700 }}>
        {CORAZONES.map((_, i) => (
          <motion.button
            key={i}
            aria-label={`Corazón ${i + 1}`}
            onClick={() => open(i)}
            className="h-24 w-24"
            whileTap={{ scale: 0.85 }}
            animate={seen[i] ? { rotateY: 360, scale: active === i ? 1.12 : 1 } : { scale: [1, 1.14, 1, 1.09, 1] }}
            transition={seen[i] ? { duration: 0.8 } : { duration: 1.6, delay: i * 0.25, repeat: Infinity, repeatDelay: 0.4 }}
          >
            <svg viewBox="0 0 100 92" className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,.45)]" aria-hidden>
              <path d="M50 88C18 64 4 46 4 28 4 14 15 4 28 4c10 0 18 6 22 15C54 10 62 4 72 4c13 0 24 10 24 24 0 18-14 36-46 60Z" fill={seen[i] ? "#e3bd7a" : "#b8334f"} stroke="#f6d9a0" strokeWidth="2.5" />
              <text x="50" y="52" textAnchor="middle" fontSize="28" fill="#fff3e0">{seen[i] ? "✓" : "?"}</text>
            </svg>
          </motion.button>
        ))}
      </div>
      <div className="mt-8 flex min-h-[190px] w-full items-start">
        <AnimatePresence mode="wait">
          {active !== null && (
            <motion.p
              key={active}
              initial={{ opacity: 0, rotateX: -70, y: 20 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5 }}
              className="frame w-full text-[22px] leading-relaxed"
            >
              {CORAZONES[active]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      {seen.every(Boolean) && <Next onClick={next} delay={0.8}>Tengo una pregunta…</Next>}
    </Screen>
  );
}

function Pregunta({ choice, choose, next }: { choice: Choice; choose: (c: Choice) => void; next: () => void }) {
  return (
    <Screen>
      <Title kicker="Una pregunta">Sé sincera…</Title>
      <p className="frame text-[26px] leading-snug">¿Me regalarías una tarde contigo cuando regrese?</p>
      {choice === null ? (
        <div className="mt-8 flex w-full flex-col items-center gap-4">
          <button className="btn w-full" onClick={() => choose("si")}>Me encantaría ❤️</button>
          <button className="btn-ghost w-full" onClick={() => choose("conquista")}>Tendrás que conquistarme un poquito más 😉</button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 flex flex-col items-center">
          {choice === "si" && <Burst count={90} />}
          <p className="font-script text-[38px] leading-[1.35] text-[#fbe3c4]">
            {choice === "si" ? "¡Me acabas de alegrar la Navidad! ❤️" : "Entonces tendré que esforzarme un poquito más. 😉"}
          </p>
          <Next onClick={next} delay={1}>Leer mi carta 💌</Next>
        </motion.div>
      )}
    </Screen>
  );
}

function Carta({ next }: { next: () => void }) {
  return (
    <Screen>
      <motion.article
        initial={{ rotateX: -80, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "top", transformPerspective: 900 }}
        className="rounded-[22px] bg-[#fdf3e6] px-7 py-8 text-left text-[20px] text-[#4a1b2a] shadow-2xl ring-1 ring-[#d9b370]"
      >
        <p className="font-script text-4xl text-[#8b1f3d]">Tere:</p>
        {CARTA.map((t, i) => (
          <motion.p key={i} className="mt-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 + i * 0.6 }}>
            {t}
          </motion.p>
        ))}
        <p className="mt-6">Con cariño,</p>
        <p className="font-script text-4xl text-[#8b1f3d]">Zeus. ❤️</p>
      </motion.article>
      <motion.button
        onClick={next}
        className="btn mt-9"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, boxShadow: ["0 0 10px #e3bd7a", "0 0 38px #ffd98e", "0 0 10px #e3bd7a"] }}
        transition={{ opacity: { delay: 3 }, boxShadow: { duration: 1.8, repeat: Infinity } }}
      >
        Abrir mi último regalo ✨
      </motion.button>
    </Screen>
  );
}

function Rose({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <motion.g initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay, duration: 1.3, type: "spring", bounce: 0.35 }}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0 0C-26-8-28-36 0-38 28-36 26-8 0 0Z" fill="#9d1b3c" stroke="#d9546f" strokeWidth="1.2" transform={`rotate(${a})`} />
        ))}
        {[36, 108, 180, 252, 324].map((a) => (
          <path key={a} d="M0 0C-18-6-20-25 0-27 20-25 18-6 0 0Z" fill="#bd2b4d" stroke="#e8758b" strokeWidth="1" transform={`rotate(${a})`} />
        ))}
        <circle r="12" fill="#cf3b5b" />
        <path d="M-7 2C-9-9 8-11 8-1 8 7-3 8-3 1-3-3 3-4 3 0" fill="none" stroke="#f3a0b0" strokeWidth="1.6" />
      </motion.g>
    </g>
  );
}

const ROSAS = [
  { x: 100, y: 108, s: 0.85 }, { x: 160, y: 84, s: 1 }, { x: 220, y: 108, s: 0.85 },
  { x: 72, y: 165, s: 0.8 }, { x: 132, y: 150, s: 1.05 }, { x: 192, y: 150, s: 1.05 }, { x: 250, y: 165, s: 0.8 },
];

function Ramo({ choice }: { choice: Choice }) {
  const reply = choice === "si" ? "Me encantaría regalarte una tarde ❤️" : choice === "conquista" ? "Tendrás que conquistarme un poquito más 😉" : "Me sacaste una sonrisa ❤️";
  return (
    <Screen>
      <Burst count={45} chars={["♥", "❀", "✦"]} y={35} />
      <svg viewBox="0 0 320 380" className="h-auto w-full max-w-[300px]" role="img" aria-label="Ramo de rosas">
        {ROSAS.map((r, i) => (
          <motion.path key={i} d={`M160 330Q${(r.x + 160) / 2} 260 ${r.x} ${r.y}`} fill="none" stroke="#4f7a4a" strokeWidth="4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 * i }} />
        ))}
        {[[62, 215, -40], [258, 215, 40], [95, 235, -15], [225, 235, 15], [160, 215, 90]].map(([x, y, a]) => (
          <ellipse key={`${x}${y}`} cx={x} cy={y} rx="34" ry="13" fill="#3f6b45" transform={`rotate(${a} ${x} ${y})`} />
        ))}
        {ROSAS.map((r, i) => <Rose key={i} {...r} delay={0.4 + i * 0.22} />)}
        <path d="M70 228L160 362 250 228Q205 262 160 248 115 262 70 228Z" fill="#f2dcc0" stroke="#d9b370" strokeWidth="2" />
        <path d="M160 320C130 298 108 318 128 330S156 326 160 320ZM160 320C190 298 212 318 192 330S164 326 160 320ZM160 320L140 372M160 320L182 370" fill="none" stroke="#b8334f" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.2 }} className="flex flex-col items-center">
        <p className="mt-4 font-script text-[36px] leading-[1.35] text-[#fbe3c4]">Estas son virtuales, las de verdad quedan pendientes. 🌹</p>
        <p className="mt-2 text-[#d9b370]">Feliz Navidad, Tere 🎄</p>
        <a className="btn mt-6" href={wa(reply)} target="_blank" rel="noopener noreferrer">Responder por WhatsApp 💬</a>
      </motion.div>
    </Screen>
  );
}

export default function Sorpresa() {
  const [step, setStep] = useState<Step>("regalo");
  const [choice, setChoice] = useState<Choice>(null);
  const music = useMusic();
  const next = () => setStep((s) => ORDER[Math.min(ORDER.indexOf(s) + 1, ORDER.length - 1)]);
  return (
    <main className="relative min-h-[100dvh] overflow-hidden" style={{ background: "radial-gradient(ellipse at 50% 0%,#7a1d3a 0%,#4a0f24 45%,#22070f 100%)" }}>
      <Sky />
      {step !== "regalo" && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-center gap-2 pt-[max(1.6rem,env(safe-area-inset-top))]" aria-hidden>
          {ORDER.slice(1).map((o) => (
            <span key={o} className={`h-1.5 rounded-full transition-all duration-500 ${o === step ? "w-6 bg-[#e3bd7a]" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
      )}
      <AnimatePresence mode="wait">
        {step === "regalo" && <Regalo key="regalo" next={next} />}
        {step === "mensaje" && <Mensaje key="mensaje" next={next} />}
        {step === "corazones" && <Corazones key="corazones" next={next} />}
        {step === "pregunta" && <Pregunta key="pregunta" choice={choice} choose={setChoice} next={next} />}
        {step === "carta" && <Carta key="carta" next={next} />}
        {step === "rosas" && <Ramo key="rosas" choice={choice} />}
      </AnimatePresence>
      <button
        onClick={music.toggle}
        aria-label={music.on ? "Pausar música" : "Activar música"}
        className="fixed right-3 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-[#d9b370]/60 bg-[#3d0f20]/85 text-[#fbe3c4]"
        style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
      >
        {music.on ? "❚❚" : "♪"}
      </button>
    </main>
  );
}
