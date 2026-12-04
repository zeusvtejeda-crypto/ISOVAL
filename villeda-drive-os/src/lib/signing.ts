import { createHmac, timingSafeEqual } from "node:crypto";
const b64 = (b: Buffer) => b.toString("base64url");
const mac = (secret: string, s: string) => b64(createHmac("sha256", secret).update(s).digest());
const eq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/** URL firmada con vencimiento para descargas privadas: nunca enlaces públicos permanentes. */
export function signUrl(path: string, secret: string, ttlSec: number, nowSec = Math.floor(Date.now() / 1000)) {
  const exp = nowSec + ttlSec; return `${path}?exp=${exp}&sig=${mac(secret, `${path}|${exp}`)}`;
}
export function verifySigned(path: string, exp: string | null, sig: string | null, secret: string, nowSec = Math.floor(Date.now() / 1000)) {
  if (!exp || !sig || !secret) return false; const e = Number(exp);
  return Number.isFinite(e) && e >= nowSec && eq(mac(secret, `${path}|${e}`), sig);
}
/** Código verificable de constancia: `<folio>.<firma>` (no adivinable). */
export const certCode = (folio: string, secret: string) => `${folio}.${mac(secret, `cert|${folio}`).slice(0, 16)}`;
export function certFolio(code: string, secret: string): string | null {
  const i = code.lastIndexOf("."); if (i < 1) return null; const f = code.slice(0, i);
  return secret && eq(certCode(f, secret), code) ? f : null;
}
