import { Ledger, paymentEntry } from "./ledger";
import { CreditWallet } from "./credits";

export interface PaymentEvent { provider: "stripe" | "mercadopago"; eventId: string; studentId: string; amountCents: number; creditsPurchased?: number; date: string }

/** Aplica un cobro YA verificado por firma del proveedor. Idempotente por (provider, eventId). */
export function applyVerifiedPayment(e: PaymentEvent, ledger: Ledger, wallet: CreditWallet, seen: Set<string>): { applied: boolean } {
  const key = `${e.provider}:${e.eventId}`;
  if (seen.has(key)) return { applied: false };
  if (!Number.isSafeInteger(e.amountCents) || e.amountCents <= 0) throw new Error("Monto inválido");
  seen.add(key);
  ledger.post(paymentEntry(`pay-${key}`, e.date, "banco", e.amountCents, key));
  if (e.creditsPurchased) wallet.apply({ studentId: e.studentId, delta: e.creditsPurchased, kind: "compra", ref: key, by: "webhook" });
  return { applied: true };
}
