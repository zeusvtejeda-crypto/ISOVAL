/** Dinero siempre en centavos enteros (MXN). Nunca floats. */
export type Cents = number;

export const toCents = (pesos: number): Cents => Math.round(pesos * 100);

export function assertCents(n: number): Cents {
  if (!Number.isSafeInteger(n)) throw new Error(`Monto inválido (se requieren centavos enteros): ${n}`);
  return n;
}

const fmt = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
export const mxn = (c: Cents): string => fmt.format(c / 100);

/** Porcentaje en puntos base (1% = 100 bps), redondeo half-up. */
export const pctOf = (c: Cents, bps: number): Cents => Math.round((c * bps) / 10000);
