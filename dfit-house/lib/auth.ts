import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
const secret = () => process.env.ADMIN_SECRET ?? "";
const sign = (e: string) => createHmac("sha256", secret()).update(e).digest("hex");
const eq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
export function checkPassword(p: string) { const w = process.env.ADMIN_PASSWORD ?? ""; return w.length >= 10 && secret().length >= 16 && eq(p, w); }
export async function login() { const e = String(Date.now() + 8 * 3600e3); (await cookies()).set("dfit_admin", `${e}.${sign(e)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: 8 * 3600 }); }
export async function logout() { (await cookies()).delete({ name: "dfit_admin", path: "/admin" }); }
export async function isAdmin() {
  const v = (await cookies()).get("dfit_admin")?.value ?? ""; const [e, s] = v.split(".");
  return !!(e && s && secret().length >= 16 && Number(e) > Date.now() && eq(s, sign(e)));
}
