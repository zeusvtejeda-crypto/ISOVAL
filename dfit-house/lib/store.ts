import "server-only";
import fs from "node:fs/promises";
import { CATEGORIES, ITEMS, type Item } from "./menu";
export type Settings = { wa: string; phone: string; hours: string; address: string; catOrder: string[] };
export type Data = { items: Item[]; settings: Settings };
const defaults = (): Data => ({ items: structuredClone(ITEMS), settings: { wa: process.env.NEXT_PUBLIC_WHATSAPP ?? "", phone: "", hours: "", address: "", catOrder: CATEGORIES.map(c => c.id) } });
const URL_ = process.env.STORE_URL, KEY = process.env.STORE_TOKEN; // Edge Function de Supabase + token (solo servidor)
const FILE = ".data/menu.json";
const H = () => ({ "x-store-token": KEY!, "Content-Type": "application/json" });
export async function getData(): Promise<Data> {
  const d = defaults();
  try {
    let raw: Partial<Data> | undefined;
    if (URL_ && KEY) {
      const r = await fetch(URL_, { headers: H(), cache: "no-store" });
      raw = (await r.json())?.data ?? undefined;
    } else if (process.env.NODE_ENV !== "production") raw = JSON.parse(await fs.readFile(FILE, "utf8"));
    if (raw?.items) d.items = raw.items.map(i => ({ ...i, img: i.img ?? ITEMS.find(x => x.id === i.id)?.img, alt: i.alt ?? ITEMS.find(x => x.id === i.id)?.alt }));
    if (raw?.items) { const ids = new Set(d.items.map(i => i.id)); d.items.push(...ITEMS.filter(i => !ids.has(i.id))); }
    if (raw?.settings) d.settings = { ...d.settings, ...raw.settings };
    d.settings.catOrder = [...d.settings.catOrder.filter(c => CATEGORIES.some(x => x.id === c)), ...CATEGORIES.map(c => c.id).filter(c => !d.settings.catOrder.includes(c))];
  } catch {}
  return d;
}
export async function saveData(d: Data) {
  if (URL_ && KEY) {
    const r = await fetch(URL_, { method: "POST", headers: H(), body: JSON.stringify({ data: d }) });
    if (!r.ok) throw new Error("No se pudo guardar");
  } else if (process.env.NODE_ENV !== "production") { await fs.mkdir(".data", { recursive: true }); await fs.writeFile(FILE, JSON.stringify(d)); }
  else throw new Error("Persistencia no configurada (STORE_URL / STORE_TOKEN)");
}
export const visible = (d: Data) => d.items.filter(i => i.active !== false);
