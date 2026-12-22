"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, isAdmin, login, logout } from "@/lib/auth";
import { getData, saveData } from "@/lib/store";
const num = (v: FormDataEntryValue | null) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n < 100000 ? n : null; };
const txt = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
async function guard() { if (!(await isAdmin())) redirect("/admin"); }
const done = () => { revalidatePath("/", "layout"); redirect("/admin?ok=1"); };
export async function doLogin(f: FormData) { if (checkPassword(String(f.get("p") ?? ""))) { await login(); redirect("/admin"); } redirect("/admin?err=1"); }
export async function doLogout() { await logout(); redirect("/admin"); }
export async function saveItem(f: FormData) {
  await guard(); const d = await getData(); const it = d.items.find(i => i.id === f.get("id")); if (!it) redirect("/admin");
  it.name = txt(f.get("name"), 80) || it.name; it.desc = txt(f.get("desc"), 600);
  it.active = f.get("active") === "on"; it.soldOut = f.get("soldOut") === "on";
  if (it.variants) it.variants.forEach((v, i) => { const n = num(f.get(`v${i}`)); if (n !== null) v.price = n; });
  else { const n = num(f.get("price")); if (n !== null) it.price = n; }
  it.addons?.forEach((a, i) => { const n = num(f.get(`a${i}`)); if (n !== null) a.price = n; });
  await saveData(d); done();
}
export async function addItem(f: FormData) {
  await guard(); const d = await getData(); const name = txt(f.get("name"), 80), price = num(f.get("price"));
  if (!name || price === null || !d.settings.catOrder.includes(String(f.get("cat")))) redirect("/admin?err=2");
  d.items.push({ id: "x" + Date.now().toString(36), cat: String(f.get("cat")), name, price, desc: txt(f.get("desc"), 600), active: true }); await saveData(d); done();
}
export async function saveSettings(f: FormData) {
  await guard(); const d = await getData(); const wa = txt(f.get("wa"), 20).replace(/\D/g, "");
  d.settings = { ...d.settings, wa, phone: txt(f.get("phone"), 30), hours: txt(f.get("hours"), 200), address: txt(f.get("address"), 200) }; await saveData(d); done();
}
export async function moveCat(f: FormData) {
  await guard(); const d = await getData(); const o = d.settings.catOrder, i = o.indexOf(String(f.get("id"))), j = i + (f.get("dir") === "up" ? -1 : 1);
  if (i >= 0 && j >= 0 && j < o.length) { [o[i], o[j]] = [o[j], o[i]]; await saveData(d); } done();
}
