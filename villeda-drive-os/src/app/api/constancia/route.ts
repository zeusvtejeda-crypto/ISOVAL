import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { certCode } from "@/lib/signing";
import { isDemo } from "@/lib/server";
export async function GET(req: Request) {
  const secret = process.env.CERT_SECRET ?? (isDemo() ? "demo-cert-secret" : "");
  if (!secret) return NextResponse.json({ error: "CERT_SECRET no configurado" }, { status: 503 });
  if (!isDemo()) return NextResponse.json({ error: "Requiere sesión autorizada" }, { status: 401 });
  const u = new URL(req.url); const folio = (u.searchParams.get("folio") ?? "").replace(/[^A-Z0-9-]/gi, "").slice(0, 24);
  if (!folio) return NextResponse.json({ error: "folio requerido" }, { status: 422 });
  const code = certCode(folio, secret);
  return NextResponse.json({ code, qr: await QRCode.toDataURL(`${u.origin}/verificar/${encodeURIComponent(code)}`, { margin: 1, width: 180 }) });
}
