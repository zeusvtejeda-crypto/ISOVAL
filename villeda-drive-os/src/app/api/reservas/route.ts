import { NextResponse } from "next/server";
import { commit, reasonText } from "@/lib/booking";
import { limited } from "@/lib/ratelimit";
import { ip, isDemo, state } from "@/lib/server";

export async function POST(req: Request) {
  if (limited(`rsv:${ip(req)}`, 10, 60_000)) return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!isDemo()) return NextResponse.json({ error: "Requiere sesión y base de datos (Fase 2 conectada)" }, { status: 401 });
  let b: unknown; try { b = await req.json(); } catch { return NextResponse.json({ error: "JSON inválido" }, { status: 400 }); }
  const { studentId, serviceId, start } = (b ?? {}) as Record<string, unknown>;
  if (typeof studentId !== "string" || studentId.length > 64 || typeof serviceId !== "string" || typeof start !== "string" || Number.isNaN(Date.parse(start)))
    return NextResponse.json({ error: "Datos inválidos" }, { status: 422 });
  const s = state();
  const r = commit(s.world, { studentId, serviceId, start: new Date(start).toISOString(), source: "web" }, `R${String(s.world.bookings.length + 1).padStart(4, "0")}`);
  return r.ok ? NextResponse.json({ booking: r.booking }, { status: 201 })
    : NextResponse.json({ error: r.reasons.map((x) => reasonText[x]), alternatives: r.alternatives }, { status: 409 });
}
