import { assertCents, type Cents } from "./money";

export type AccountType = "activo" | "pasivo" | "capital" | "ingreso" | "gasto";
export interface Account { code: string; name: string; type: AccountType }
export interface Line { account: string; debit: Cents; credit: Cents }
export interface Entry { id: string; date: string; memo: string; lines: Line[]; reverses?: string; idemKey?: string }

/** Catálogo gerencial base (a validar con el contador; no sustituye contabilidad fiscal). */
export const CHART: Account[] = [
  { code: "1100", name: "Caja (efectivo)", type: "activo" }, { code: "1200", name: "Bancos", type: "activo" },
  { code: "1300", name: "Cuentas por cobrar", type: "activo" }, { code: "1400", name: "Inventario", type: "activo" }, { code: "2100", name: "Anticipos de clientes (servicio por prestar)", type: "pasivo" },
  { code: "2200", name: "Cuentas por pagar", type: "pasivo" }, { code: "3100", name: "Capital", type: "capital" },
  { code: "4100", name: "Ingresos por clases", type: "ingreso" }, { code: "5100", name: "Combustible", type: "gasto" },
  { code: "5200", name: "Mantenimiento", type: "gasto" }, { code: "5300", name: "Nómina y comisiones", type: "gasto" },
  { code: "5400", name: "Renta y servicios", type: "gasto" }, { code: "5500", name: "Publicidad", type: "gasto" },
];

export class Ledger {
  entries: Entry[] = [];
  private keys = new Set<string>();
  private codes = new Set(CHART.map((a) => a.code));

  post(e: Entry): Entry {
    if (e.idemKey) {
      if (this.keys.has(e.idemKey)) return this.entries.find((x) => x.idemKey === e.idemKey)!; // idempotente
      this.keys.add(e.idemKey);
    }
    let d = 0, c = 0;
    for (const l of e.lines) {
      if (!this.codes.has(l.account)) throw new Error(`Cuenta inexistente: ${l.account}`);
      assertCents(l.debit); assertCents(l.credit);
      if (l.debit < 0 || l.credit < 0 || (l.debit > 0 && l.credit > 0)) throw new Error("Línea inválida");
      d += l.debit; c += l.credit;
    }
    if (e.lines.length < 2 || d !== c || d === 0) throw new Error(`Póliza descuadrada: debe ${d} ≠ haber ${c}`);
    this.entries.push(e);
    return e;
  }

  /** Los movimientos confirmados no se borran: se contra-asientan. */
  reverse(id: string, date: string, memo = "Cancelación"): Entry {
    const o = this.entries.find((x) => x.id === id);
    if (!o) throw new Error("Póliza inexistente");
    if (this.entries.some((x) => x.reverses === id)) throw new Error("Póliza ya cancelada");
    return this.post({ id: `${id}-R`, date, memo: `${memo} de ${id}`, reverses: id, lines: o.lines.map((l) => ({ account: l.account, debit: l.credit, credit: l.debit })) });
  }

  balance(code: string): Cents {
    const t = CHART.find((a) => a.code === code)!.type;
    const s = this.entries.flatMap((e) => e.lines).filter((l) => l.account === code).reduce((a, l) => a + l.debit - l.credit, 0);
    return t === "activo" || t === "gasto" ? s : -s;
  }
  trialBalanceOk(): boolean {
    const l = this.entries.flatMap((e) => e.lines);
    return l.reduce((a, x) => a + x.debit, 0) === l.reduce((a, x) => a + x.credit, 0);
  }
  /** Utilidad gerencial = ingresos reconocidos − gastos. Los anticipos NO son ingreso hasta prestar el servicio. */
  profit(): Cents {
    return CHART.filter((a) => a.type === "ingreso").reduce((s, a) => s + this.balance(a.code), 0) -
      CHART.filter((a) => a.type === "gasto").reduce((s, a) => s + this.balance(a.code), 0);
  }
}

export const D = (account: string, n: Cents): Line => ({ account, debit: n, credit: 0 });
export const C = (account: string, n: Cents): Line => ({ account, debit: 0, credit: n });

/** Cobro (anticipo/pago) confirmado por webhook → pasivo hasta que se preste la clase. */
export const paymentEntry = (id: string, date: string, method: "efectivo" | "banco", amt: Cents, key: string): Entry =>
  ({ id, date, memo: "Cobro de cliente", idemKey: key, lines: [D(method === "efectivo" ? "1100" : "1200", amt), C("2100", amt)] });
/** Clase completada → se reconoce el ingreso por el valor de la clase. */
export const recognizeEntry = (id: string, date: string, amt: Cents, key: string): Entry =>
  ({ id, date, memo: "Reconocimiento por clase prestada", idemKey: key, lines: [D("2100", amt), C("4100", amt)] });
