export const COMPETENCIES = ["Ajuste de asiento y espejos", "Uso de cinturón", "Control de pedales", "Arranque y frenado", "Dirección", "Cambios de carril", "Uso de direccionales", "Estacionamiento", "Reversa", "Pendientes", "Incorporación al tránsito", "Señalamientos", "Conducción defensiva", "Independencia al conducir"] as const;
export type Scores = Partial<Record<(typeof COMPETENCIES)[number], 0 | 1 | 2 | 3 | 4>>; // 0=no evaluado, 4=dominado (escala configurable)
export function progress(s: Scores): number {
  const v: number[] = COMPETENCIES.map((c) => s[c] ?? 0); return Math.round((v.reduce((a, b) => a + b, 0) / (COMPETENCIES.length * 4)) * 100);
}
/** Sugerencia (no definitiva): la evaluación final corresponde al instructor autorizado. */
export const reinforcement = (s: Scores) => COMPETENCIES.filter((c) => (s[c] ?? 0) > 0 && (s[c] ?? 0) <= 2);
export const pending = (s: Scores) => COMPETENCIES.filter((c) => !s[c]);
