"use client";
import { Card, Demo } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { toCSV } from "@/lib/reports";
import { mxn } from "@/lib/money";
import { can } from "@/lib/rbac";

export default function Reportes() {
  const { world, students, ledger, role } = useDemo();
  const rpR = role === "propietario" ? "propietario" : role === "recepcion" ? "recepcion" : role;
  const meta = (title: string) => ({ title, generated: new Date().toISOString(), filters: "ninguno (demo)" });
  const dl = (name: string, csv: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };
  const reps = [
    { n: "Alumnos y saldos", ok: can(rpR, "alumnos", "ver"), f: () => dl("alumnos.csv", toCSV(["Alumno", "Clases usadas", "Clases totales", "Precio", "Pagado", "Saldo"], students.map((s) => [s.name, s.creditsUsed, s.creditsTotal, s.price / 100, s.paid / 100, (s.price - s.paid) / 100]), meta("Alumnos y saldos"))) },
    { n: "Clases / reservaciones", ok: can(rpR, "agenda", "ver"), f: () => dl("clases.csv", toCSV(["Folio", "Inicio (UTC)", "Estado", "Instructor", "Vehículo"], world.bookings.map((b) => [b.id, b.start, b.status, b.instructorId, b.vehicleId]), meta("Clases"))) },
    { n: "Pólizas contables", ok: can(rpR, "finanzas", "exportar"), f: () => dl("polizas.csv", toCSV(["Póliza", "Fecha", "Concepto", "Cuenta", "Debe", "Haber"], ledger.entries.flatMap((e) => e.lines.map((l) => [e.id, e.date, e.memo, l.account, l.debit / 100, l.credit / 100])), meta("Pólizas"))) },
    { n: "Rentabilidad por curso", ok: can(rpR, "cursos", "ver"), f: () => dl("rentabilidad.csv", toCSV(["Curso", "Precio", "Costo", "Margen %"], world.services.map((s) => [s.name, s.price / 100, s.unitCost / 100, Math.round(((s.price - s.unitCost) / s.price) * 100)]), meta("Rentabilidad"))) },
  ];
  return (<div className="space-y-4"><Card><b>Reportes exportables</b> <Demo /><p className="mut mt-1 text-xs">CSV compatible con Excel (neutraliza fórmulas). Para PDF usa Imprimir del navegador. Los reportes se filtran por permisos del perfil: {role}. Exportaciones financieras exigirán reautenticación en producción.</p></Card>
    <div className="grid gap-3 md:grid-cols-2">{reps.map((r) => <Card key={r.n}><b>{r.n}</b><div className="mt-2"><button className="btn btn-p" disabled={!r.ok} onClick={r.f}>{r.ok ? "Descargar CSV" : "Sin permiso"}</button></div></Card>)}</div>
    <Card className="mut text-xs">Total de saldos por cobrar: {mxn(students.reduce((a, s) => a + s.price - s.paid, 0))}</Card></div>);
}
