import { createHmac, timingSafeEqual } from "node:crypto";

const safeEq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/** Stripe: header `t=<ts>,v1=<hmac>`; hmac = HMAC_SHA256(secret, `${t}.${rawBody}`). Tolerancia anti-replay. */
export function verifyStripe(raw: string, header: string | null, secret: string, nowSec = Math.floor(Date.now() / 1000), tol = 300): boolean {
  if (!header || !secret) return false;
  const p = Object.fromEntries(header.split(",").map((kv) => kv.split("=") as [string, string]));
  const t = Number(p.t); if (!p.v1 || !Number.isFinite(t) || Math.abs(nowSec - t) > tol) return false;
  return safeEq(createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex"), p.v1);
}

/** Mercado Pago: x-signature `ts=<ts>,v1=<hmac>`; manifest `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`. */
export function verifyMercadoPago(o: { xSignature: string | null; xRequestId: string | null; dataId: string; secret: string; nowMs?: number; tolMs?: number }): boolean {
  if (!o.xSignature || !o.secret) return false;
  const p = Object.fromEntries(o.xSignature.split(",").map((kv) => kv.trim().split("=") as [string, string]));
  const ts = Number(p.ts); const now = o.nowMs ?? Date.now();
  if (!p.v1 || !Number.isFinite(ts) || Math.abs(now - ts) > (o.tolMs ?? 300000)) return false;
  const manifest = `id:${o.dataId.toLowerCase()};request-id:${o.xRequestId ?? ""};ts:${p.ts};`;
  return safeEq(createHmac("sha256", o.secret).update(manifest).digest("hex"), p.v1);
}
