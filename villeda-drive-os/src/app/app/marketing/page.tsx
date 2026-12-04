"use client";
import { Card, Demo } from "@/components/ui";
import { cpa, cpl, referralCode, roas } from "@/lib/marketing";
import { mxn, toCents } from "@/lib/money";

const camps = [{ n: "Facebook · Principiante", spend: 3000, leads: 24, enr: 4, rev: 12800 }, { n: "Instagram · Vence el miedo", spend: 1800, leads: 11, enr: 2, rev: 6000 }, { n: "Google Maps / Orgánico", spend: 0, leads: 9, enr: 3, rev: 9600 }];
export default function Mkt() {
  return (<div className="space-y-4"><Card><b>Campañas</b> <Demo>cifras ficticias · sin conexión a Meta/Google</Demo><table className="t mt-2"><thead><tr><th>Campaña</th><th>Gasto</th><th>Leads</th><th>Costo/lead</th><th>Inscripciones</th><th>Costo/inscr.</th><th>ROAS</th></tr></thead><tbody>{camps.map((c) => <tr key={c.n}><td>{c.n}</td><td>{mxn(toCents(c.spend))}</td><td>{c.leads}</td><td>{cpl(toCents(c.spend), c.leads) !== null ? mxn(cpl(toCents(c.spend), c.leads)!) : "—"}</td><td>{c.enr}</td><td>{cpa(toCents(c.spend), c.enr) !== null ? mxn(cpa(toCents(c.spend), c.enr)!) : "—"}</td><td>{roas(toCents(c.rev), toCents(c.spend)) ?? "∞ (sin gasto)"}</td></tr>)}</tbody></table></Card>
    <Card><b>Referidos</b><p className="mut mt-1 text-sm">Código de ejemplo para “Alumno Demo 1”: <code>{referralCode("Alumno", 1)}</code>. Recompensas configurables; las reseñas se solicitan sin condicionar beneficios a que sean positivas.</p></Card></div>);
}
