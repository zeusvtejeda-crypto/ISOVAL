/** Versión WebCrypto de certCode (solo para la demo estática sin servidor). Mismo algoritmo que signing.ts. */
export const DEMO_CERT_SECRET = "demo-cert-secret";
async function mac(secret: string, s: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export const certCodeWeb = async (folio: string, secret = DEMO_CERT_SECRET) => `${folio}.${(await mac(secret, `cert|${folio}`)).slice(0, 16)}`;
export async function certFolioWeb(code: string, secret = DEMO_CERT_SECRET) {
  const i = code.lastIndexOf("."); if (i < 1) return null; const f = code.slice(0, i);
  return (await certCodeWeb(f, secret)) === code ? f : null;
}
