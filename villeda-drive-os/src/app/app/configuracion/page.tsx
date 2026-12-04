import { Card, Demo } from "@/components/ui";
import { tenant } from "@/lib/tenant";

const integ: [string, string][] = [
  ["Pagos en línea (Mercado Pago / Stripe)", "Pendiente de credenciales · hoy: pago simulado"], ["WhatsApp Business API", "Pendiente de proveedor · hoy: mensajes simulados"],
  ["Facturación CFDI (PAC)", "No implementada · requiere PAC y verificación SAT"], ["Asistente IA", "No implementado (Fase 3)"], ["Google Calendar / Maps / Analytics", "No conectado"], ["Base de datos definitiva + Auth + RLS", "Esquema listo en /supabase · sin conectar (Fase 2)"],
];
export default function Config() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><div className="mb-2 font-semibold">Identidad del tenant <Demo /></div><dl className="space-y-1 text-sm"><div>Nombre: {tenant.name}</div><div>Ciudad: {tenant.city}</div><div>Zona horaria: {tenant.timezone}</div><div>Moneda: {tenant.currency}</div></dl>
        <p className="mut mt-2 text-xs">Marca, colores, servicios y precios se editarán desde el CMS (Fase 2) sin tocar código.</p></Card>
      <Card><div className="mb-2 font-semibold">Estado real de integraciones</div><ul className="space-y-2 text-sm">{integ.map(([a, b]) => <li key={a}><b>{a}</b><div className="mut">{b}</div></li>)}</ul></Card>
    </div>
  );
}
