"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import gsap from "gsap";
import { productById } from "@/config/site";
import type { Line, Order } from "./whatsapp";
import { prefersReduced } from "./scroll";
import { resetFolio } from "./ticket";

const emptyOrder: Order = { name: "", dedication: "", date: "", delivery: "entrega", address: "", notes: "" };
type Ctx = {
  lines: Line[]; order: Order; open: boolean; count: number; total: number | null;
  setOpen: (v: boolean) => void; setOrder: (o: Partial<Order>) => void;
  add: (id: string, qty: number, from?: HTMLElement | null) => void;
  setQty: (id: string, qty: number) => void; setNote: (id: string, note: string) => void; clear: () => void;
};
const C = createContext<Ctx | null>(null);
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider"); return c; };

function fly(from: HTMLElement) {
  const target = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]")).find((e) => e.offsetParent !== null);
  if (!target || prefersReduced()) { target && gsap.fromTo(target, { scale: 1.2 }, { scale: 1, duration: 0.4 }); return; }
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
  const dot = document.createElement("div");
  dot.style.cssText = "position:fixed;z-index:200;width:18px;height:18px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 30% 30%,#fff,#C9A45C);box-shadow:0 0 24px #C9A45C;left:0;top:0";
  document.body.appendChild(dot);
  const sx = a.left + a.width / 2 - 9, sy = a.top + a.height / 2 - 9, ex = b.left + b.width / 2 - 9, ey = b.top + b.height / 2 - 9;
  gsap.set(dot, { x: sx, y: sy });
  gsap.timeline({ onComplete: () => { dot.remove(); gsap.fromTo(target, { scale: 1.25 }, { scale: 1, duration: 0.5, ease: "elastic.out(1,.5)" }); } })
    .to(dot, { y: Math.min(sy, ey) - 80, duration: 0.35, ease: "power2.out" }, 0)
    .to(dot, { x: ex, duration: 0.8, ease: "power2.inOut" }, 0)
    .to(dot, { y: ey, duration: 0.45, ease: "power2.in" }, 0.35)
    .to(dot, { scale: 0.4, duration: 0.8 }, 0);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [order, setOrderState] = useState<Order>(emptyOrder);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cart:v1");
      if (raw) { const d = JSON.parse(raw); setLines((d.lines || []).filter((l: Line) => productById(l.id))); setOrderState({ ...emptyOrder, ...d.order }); }
    } catch {}
    setHydrated(true);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem("cart:v1", JSON.stringify({ lines, order })); }, [lines, order, hydrated]);

  const add = useCallback((id: string, qty: number, from?: HTMLElement | null) => {
    setLines((ls) => ls.some((l) => l.id === id) ? ls.map((l) => l.id === id ? { ...l, qty: Math.min(99, l.qty + qty) } : l) : [...ls, { id, qty }]);
    if (from) fly(from);
  }, []);
  const setQty = useCallback((id: string, qty: number) => setLines((ls) => qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => l.id === id ? { ...l, qty: Math.min(99, qty) } : l)), []);
  const setNote = useCallback((id: string, note: string) => setLines((ls) => ls.map((l) => l.id === id ? { ...l, note } : l)), []);
  const clear = useCallback(() => { resetFolio(); setLines([]); setOrderState(emptyOrder); }, []);
  const setOrder = useCallback((o: Partial<Order>) => setOrderState((s) => ({ ...s, ...o })), []);

  const value = useMemo<Ctx>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const priced = lines.length > 0 && lines.every((l) => productById(l.id)?.price != null);
    const total = priced ? lines.reduce((s, l) => s + (productById(l.id)!.price as number) * l.qty, 0) : null;
    return { lines, order, open, count, total, setOpen, setOrder, add, setQty, setNote, clear };
  }, [lines, order, open, add, setQty, setNote, clear, setOrder]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
