import { NextResponse } from "next/server";
import { applyVerifiedPayment } from "@/lib/payments";
import { state } from "@/lib/server";
import { verifyStripe } from "@/lib/webhooks";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook no configurado" }, { status: 503 }); // nunca aceptar sin firma
  const raw = await req.text();
  if (!verifyStripe(raw, req.headers.get("stripe-signature"), secret)) return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  const ev = JSON.parse(raw) as { id: string; type: string; data: { object: { amount_total?: number; amount?: number; currency?: string; metadata?: { student_id?: string; credits?: string } } } };
  if (!["checkout.session.completed", "payment_intent.succeeded"].includes(ev.type)) return NextResponse.json({ ok: true, ignored: true });
  const o = ev.data.object, amount = o.amount_total ?? o.amount ?? 0;
  if (o.currency && o.currency.toLowerCase() !== "mxn") return NextResponse.json({ error: "Moneda no soportada" }, { status: 422 });
  const s = state();
  const r = applyVerifiedPayment({ provider: "stripe", eventId: ev.id, studentId: o.metadata?.student_id ?? "", amountCents: amount, creditsPurchased: Number(o.metadata?.credits) || undefined, date: new Date().toISOString().slice(0, 10) }, s.ledger, s.wallet, s.seen);
  return NextResponse.json({ ok: true, ...r });
}
