import { Ledger } from "./ledger";
import { CreditWallet } from "./credits";
import { makeWorld } from "./demo";

export const isDemo = () => process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
/** Estado en memoria SOLO para demo/webhooks de prueba. En producción la fuente de verdad es PostgreSQL (migración 0002). */
const g = globalThis as unknown as { __drive?: { world: ReturnType<typeof makeWorld>; ledger: Ledger; wallet: CreditWallet; seen: Set<string> } };
export const state = () => (g.__drive ??= { world: makeWorld(new Date().toISOString()), ledger: new Ledger(), wallet: new CreditWallet(), seen: new Set() });
export const ip = (r: Request) => r.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "anon";
