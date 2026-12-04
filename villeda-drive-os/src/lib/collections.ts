import type { Cents } from "./money";
export interface Debt { studentId: string; amount: Cents; due: string }
export type Bucket = "al_corriente" | "1-30" | "31-60" | "60+";
export function bucket(due: string, today: string): Bucket {
  const d = Math.floor((Date.parse(today) - Date.parse(due)) / 86400000);
  return d <= 0 ? "al_corriente" : d <= 30 ? "1-30" : d <= 60 ? "31-60" : "60+";
}
export function aging(debts: Debt[], today: string): Record<Bucket, Cents> {
  const r: Record<Bucket, Cents> = { al_corriente: 0, "1-30": 0, "31-60": 0, "60+": 0 };
  debts.forEach((x) => (r[bucket(x.due, today)] += x.amount)); return r;
}
