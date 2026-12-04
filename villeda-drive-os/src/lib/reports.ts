/** CSV seguro para Excel: escapa comillas y neutraliza inyección de fórmulas (=,+,-,@). */
export function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCSV(headers: string[], rows: unknown[][], meta?: { title: string; generated: string; filters: string }): string {
  const head = meta ? [`# ${meta.title}`, `# Emitido: ${meta.generated}`, `# Filtros: ${meta.filters}`] : [];
  return "﻿" + [...head, headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\r\n");
}
