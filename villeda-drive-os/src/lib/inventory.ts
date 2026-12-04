import type { Cents } from "./money";
import { Ledger, C, D } from "./ledger";
export interface Item { sku: string; name: string; min: number; branch: string }
export class Inventory {
  items = new Map<string, Item>(); moves: { sku: string; qty: number; kind: "entrada" | "salida"; ref: string }[] = [];
  add(i: Item) { this.items.set(i.sku, i); }
  stock(sku: string) { return this.moves.filter((m) => m.sku === sku).reduce((a, m) => a + (m.kind === "entrada" ? m.qty : -m.qty), 0); }
  low() { return [...this.items.values()].filter((i) => this.stock(i.sku) <= i.min); }
  out(sku: string, qty: number, ref: string) { if (qty <= 0 || this.stock(sku) < qty) throw new Error("Existencias insuficientes"); this.moves.push({ sku, qty, kind: "salida", ref }); }
  /** Compra recibida → entra a inventario y queda cuenta por pagar en finanzas (partida doble). */
  receive(sku: string, qty: number, cost: Cents, ref: string, ledger: Ledger, date: string) {
    if (qty <= 0 || !Number.isSafeInteger(cost) || cost <= 0) throw new Error("Datos inválidos");
    if (this.moves.some((m) => m.kind === "entrada" && m.ref === ref && m.sku === sku)) return; // recepción idempotente
    this.moves.push({ sku, qty, kind: "entrada", ref });
    ledger.post({ id: `po-${ref}`, date, memo: `Compra ${ref}`, idemKey: `po:${ref}`, lines: [D("1400", cost), C("2200", cost)] });
  }
}
