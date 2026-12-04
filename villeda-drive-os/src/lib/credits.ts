/** Cartera de créditos de clases: cada movimiento es inmutable y las operaciones son idempotentes. */
export interface CreditMove { id: string; studentId: string; delta: number; kind: "compra" | "consumo" | "reembolso" | "ajuste"; ref: string; by: string }
export class CreditWallet {
  moves: CreditMove[] = [];
  private refs = new Set<string>();
  balance(studentId: string) { return this.moves.filter((m) => m.studentId === studentId).reduce((a, m) => a + m.delta, 0); }
  /** `kind:ref` único → una misma clase nunca se descuenta dos veces. */
  apply(m: Omit<CreditMove, "id">): { applied: boolean; balance: number } {
    const k = `${m.kind}:${m.ref}:${m.studentId}`;
    if (this.refs.has(k)) return { applied: false, balance: this.balance(m.studentId) };
    if (m.delta < 0 && this.balance(m.studentId) + m.delta < 0) throw new Error("Saldo insuficiente");
    this.refs.add(k);
    this.moves.push({ ...m, id: `cm_${this.moves.length + 1}` });
    return { applied: true, balance: this.balance(m.studentId) };
  }
}
