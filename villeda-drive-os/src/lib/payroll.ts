import type { Cents } from "./money";
export type Scheme = { kind: "fijo"; monthly: Cents } | { kind: "hora"; rate: Cents } | { kind: "clase"; rate: Cents } | { kind: "comision"; bps: number } | { kind: "mixto"; base: Cents; perClass: Cents; bps: number };
export interface Period { hours: number; classes: number; sales: Cents; bonus?: Cents }
/** PRENÓMINA gerencial para revisión contable. NO sustituye la nómina fiscal/laboral. */
export function prepayroll(s: Scheme, p: Period): Cents {
  const b = p.bonus ?? 0;
  switch (s.kind) {
    case "fijo": return s.monthly + b;
    case "hora": return Math.round(s.rate * p.hours) + b;
    case "clase": return s.rate * p.classes + b;
    case "comision": return Math.round((p.sales * s.bps) / 10000) + b;
    case "mixto": return s.base + s.perClass * p.classes + Math.round((p.sales * s.bps) / 10000) + b;
  }
}
