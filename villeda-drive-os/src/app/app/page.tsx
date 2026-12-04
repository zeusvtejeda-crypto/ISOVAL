"use client";
import { Bars, Card, Demo, Kpi, fmtDT } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { mxn } from "@/lib/money";
import { toLocal } from "@/lib/time";

export default function Dashboard() {
  const { world, ledger, students, notes } = useDemo();
  const act = world.bookings.filter((b) => b.status === "confirmada" || b.status === "pendiente");
  const cxc = students.reduce((a, s) => a + (s.price - s.paid), 0);
  const gastos = ["5100", "5200", "5300", "5400", "5500"].reduce((a, c) => a + ledger.balance(c), 0);
  const days = Array.from({ length: 7 }, (_, i) => toLocal(new Date(Date.parse(world.now) + i * 86400000), world.branch.timezone));
  const bars = days.map((d) => ({ k: d.date.slice(5), v: act.filter((b) => toLocal(b.start, world.branch.timezone).date === d.date).length }));
  const alerts = [
    ...world.vehicles.filter((v) => v.criticalFault).map((v) => `🚨 ${v.label}: falla crítica — bloqueado`),
    ...world.vehicles.filter((v) => v.status === "mantenimiento").map((v) => `🔧 ${v.label} en mantenimiento`),
    ...world.vehicles.filter((v) => v.nextServiceKm - v.km < 3000).map((v) => `⏱ ${v.label}: servicio próximo (${v.nextServiceKm - v.km} km)`),
    ...students.filter((s) => s.price > s.paid).map((s) => `💳 ${s.name}: saldo ${mxn(s.price - s.paid)}`),
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Ingresos reconocidos" value={mxn(ledger.balance("4100"))} hint="Clases ya prestadas" accent />
        <Kpi label="Anticipos por prestar" value={mxn(ledger.balance("2100"))} hint="Pasivo, aún no es ingreso" />
        <Kpi label="Egresos" value={mxn(gastos)} />
        <Kpi label="Utilidad estimada" value={mxn(ledger.profit())} hint="Gerencial, no fiscal" />
        <Kpi label="Efectivo y bancos" value={mxn(ledger.balance("1100") + ledger.balance("1200"))} />
        <Kpi label="Cuentas por cobrar" value={mxn(cxc)} />
        <Kpi label="Alumnos activos" value={String(students.length)} />
        <Kpi label="Clases programadas" value={String(act.length)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2"><div className="mb-2 flex items-center gap-2 font-semibold">Clases próximos 7 días <Demo /></div><Bars data={bars} label="Clases por día" /></Card>
        <Card><div className="mb-2 font-semibold">Alertas</div><ul className="space-y-2 text-sm">{alerts.length ? alerts.map((a) => <li key={a}>{a}</li>) : <li className="mut">Todo en orden.</li>}</ul></Card>
        <Card className="lg:col-span-2"><div className="mb-2 font-semibold">Próximas clases</div>
          <table className="t"><tbody>{act.sort((a, b) => a.start.localeCompare(b.start)).slice(0, 6).map((b) => (
            <tr key={b.id}><td>{fmtDT(b.start)}</td><td>{students.find((s) => s.id === b.studentId)?.name ?? b.studentId}</td><td>{world.instructors.find((i) => i.id === b.instructorId)?.name}</td><td className="capitalize">{b.status}</td></tr>))}</tbody></table></Card>
        <Card><div className="mb-2 font-semibold">Actividad reciente <Demo>simulada</Demo></div>
          <ul className="mut space-y-2 text-sm">{notes.length ? notes.slice(0, 5).map((n) => <li key={n.id}>• {n.text}</li>) : <li>Haz una reservación en /reservar para ver actividad en vivo.</li>}</ul></Card>
      </div>
    </div>
  );
}
