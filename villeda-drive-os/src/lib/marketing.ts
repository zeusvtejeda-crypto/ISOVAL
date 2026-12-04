import type { Cents } from "./money";
export function parseUtm(url: string) {
  const q = new URL(url, "https://x.invalid").searchParams; const g = (k: string) => (q.get(k) ?? "").slice(0, 80) || undefined;
  return { source: g("utm_source"), medium: g("utm_medium"), campaign: g("utm_campaign") };
}
export const cpl = (spend: Cents, leads: number) => (leads ? Math.round(spend / leads) : null);
export const cpa = (spend: Cents, enrollments: number) => (enrollments ? Math.round(spend / enrollments) : null);
export const roas = (revenue: Cents, spend: Cents) => (spend ? Math.round((revenue / spend) * 100) / 100 : null);
export function referralCode(name: string, seq: number) {
  return `${name.normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase().padEnd(4, "X")}-${String(seq).padStart(4, "0")}`;
}
