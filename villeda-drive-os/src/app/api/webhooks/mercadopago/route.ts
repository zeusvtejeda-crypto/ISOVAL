import { NextResponse } from "next/server";
import { applyVerifiedPayment } from "@/lib/payments";
import { state } from "@/lib/server";
import { verifyMercadoPago } from "@/lib/webhooks";

export async function POST(req: Request) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET, token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!secret || !token) return NextResponse.json({ error: "Webhook no configurado" }, { status: 503 });
  const url = new URL(req.url);
  const body = await req.json().catch(() => ({} as { data?: { id?: string }; type?: string }));
  const dataId = String(url.searchParams.get("data.id") ?? body?.data?.id ?? "");
  if (!dataId || !verifyMercadoPago({ xSignature: req.headers.get("x-signature"), xRequestId: req.headers.get("x-request-id"), dataId, secret }))
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  // Confirmación server-to-server: el monto y estado se leen de la API del proveedor, no del webhook.
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) return NextResponse.json({ error: "No se pudo confirmar con el proveedor" }, { status: 502 });
  const p = (await r.json()) as { status: string; transaction_amount: number; currency_id: string; external_reference?: string; metadata?: { credits?: string } };
  if (p.status !== "approved" || p.currency_id !== "MXN") return NextResponse.json({ ok: true, ignored: true });
  const s = state();
  const out = applyVerifiedPayment({ provider: "mercadopago", eventId: dataId, studentId: p.external_reference ?? "", amountCents: Math.round(p.transaction_amount * 100), creditsPurchased: Number(p.metadata?.credits) || undefined, date: new Date().toISOString().slice(0, 10) }, s.ledger, s.wallet, s.seen);
  return NextResponse.json({ ok: true, ...out });
}
