"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
export type Line = { key: string; id: string; name: string; variant?: string; addons: string[]; unit: number; qty: number };
type Ctx = { lines: Line[]; add: (l: Omit<Line, "key">) => void; setQty: (k: string, q: number) => void; remove: (k: string) => void; clear: () => void; total: number; count: number; open: boolean; setOpen: (o: boolean) => void; bump: number; wa: string };
const C = createContext<Ctx | null>(null);
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider"); return c; };
const KEY = "dfit-cart-v1";
export function CartProvider({ children, wa = "" }: { children: ReactNode; wa?: string }) {
  const [lines, setLines] = useState<Line[]>([]); const [open, setOpen] = useState(false); const [bump, setBump] = useState(0);
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} }, [lines]);
  const v = useMemo<Ctx>(() => ({
    lines,
    add: l => { setBump(b => b + 1); setLines(p => {
      const key = [l.id, l.variant ?? "", [...l.addons].sort().join("+")].join("|");
      return p.some(x => x.key === key) ? p.map(x => x.key === key ? { ...x, qty: x.qty + l.qty } : x) : [...p, { ...l, key }];
    }); },
    setQty: (k, q) => setLines(p => q <= 0 ? p.filter(x => x.key !== k) : p.map(x => x.key === k ? { ...x, qty: Math.min(q, 20) } : x)),
    remove: k => setLines(p => p.filter(x => x.key !== k)),
    clear: () => setLines([]),
    total: lines.reduce((s, l) => s + l.unit * l.qty, 0),
    count: lines.reduce((s, l) => s + l.qty, 0),
    open, setOpen, bump, wa,
  }), [lines, open, bump, wa]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
