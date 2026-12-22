import "server-only";
import fs from "node:fs/promises";
import { CATEGORIES, ITEMS, type Item } from "./menu";
export type Settings = { wa: string; phone: string; hours: string; address: string; catOrder: string[] };
export type Data = { items: Item[]; settings: Settings };
const defaults = (): Data => ({ items: structuredClone(ITEMS), settings: { wa: process.env.NEXT_PUBLIC_WHATSAPP ?? "", phone: "", hours: "", address: "", catOrder: CATEGORIES.map(c => c.id) } });
const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY;
const FILE = ".data/menu.json";
const H = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" });
export async function getData(): Promise<Data> {
  const d = defaults();
  try {
    let raw: Partial<Data> | undefined;
    if (URL_ && KEY) {
      const r = await fetch(`${URL_}/rest/v1/app_data?id=eq.1&select=data`, { headers: H(), cache: "no-store" });
      raw = (await r.json())?.[0]?.data;
    } else if (process.env.NODE_ENV !== "production") raw = JSON.parse(await fs.readFile(FILE, "utf8"));
    if (raw?.items) d.items = raw.items;
    if (raw?.settings) d.settings = { ...d.settings, ...raw.settings };
  } catch {}
  return d;
}
export async function saveData(d: Data) {
  if (URL_ && KEY) {
    const r = await fetch(`${URL_}/rest/v1/app_data`, { method: "POST", headers: { ...H(), Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ id: 1, data: d, updated_at: new Date().toISOString() }) });
    if (!r.ok) throw new Error("No se pudo guardar");
  } else if (process.env.NODE_ENV !== "production") { await fs.mkdir(".data", { recursive: true }); await fs.writeFile(FILE, JSON.stringify(d)); }
  else throw new Error("Persistencia no configurada (SUPABASE_URL / SUPABASE_SERVICE_KEY)");
}
export const visible = (d: Data) => d.items.filter(i => i.active !== false);
