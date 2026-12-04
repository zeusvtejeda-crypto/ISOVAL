"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const Demo = ({ children = "DEMO" }: { children?: ReactNode }) => <span className="chip demo-tag">{children}</span>;
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`glass p-5 ${className}`}>{children}</div>;

export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const r = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); o.disconnect(); } }, { threshold: 0.15 });
    if (r.current) o.observe(r.current);
    return () => o.disconnect();
  }, []);
  return <div ref={r} className={`reveal ${on ? "in" : ""} ${className}`}>{children}</div>;
}

export function Kpi({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <Card className="lift">
      <div className="mut text-xs font-medium uppercase tracking-wide">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${accent ? "text-[var(--acc)]" : ""}`}>{value}</div>
      {hint && <div className="mut mt-1 text-xs">{hint}</div>}
    </Card>
  );
}

export function Bars({ data, label }: { data: { k: string; v: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.v));
  return (
    <figure aria-label={label}>
      <svg viewBox={`0 0 ${data.length * 44} 140`} className="w-full" role="img" aria-label={label}>
        {data.map((d, i) => {
          const h = (d.v / max) * 100;
          return (
            <g key={d.k}>
              <rect x={i * 44 + 6} y={110 - h} width="30" height={h} rx="8" fill="url(#g)"><title>{`${d.k}: ${d.v}`}</title></rect>
              <text x={i * 44 + 21} y="130" textAnchor="middle" fontSize="10" fill="currentColor" opacity=".6">{d.k}</text>
            </g>
          );
        })}
        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f6bff" /><stop offset="1" stopColor="#7c5cff" /></linearGradient></defs>
      </svg>
    </figure>
  );
}

export const Progress = ({ v }: { v: number }) => (
  <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--line)" }} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${v}%`, background: "linear-gradient(90deg,#2f6bff,#7c5cff)" }} />
  </div>
);

export function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => { setDark(localStorage.getItem("theme") !== "light"); }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("theme", dark ? "dark" : "light"); }, [dark]);
  return <button className="btn" onClick={() => setDark(!dark)} aria-label="Cambiar tema claro/oscuro">{dark ? "☀︎" : "☾"}</button>;
}

export const fmtDT = (iso: string, tz = "America/Mazatlan") =>
  new Intl.DateTimeFormat("es-MX", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
export const fmtT = (iso: string, tz = "America/Mazatlan") =>
  new Intl.DateTimeFormat("es-MX", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
