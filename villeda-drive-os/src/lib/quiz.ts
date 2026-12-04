export interface Q { id: string; text: string; options: string[]; answer: number; topic: string }
/** Banco GENÉRICO de práctica. Debe sustituirse por contenido validado con el reglamento vigente de Tepic/Nayarit. */
export const BANK: Q[] = [
  { id: "q1", topic: "Seguridad", text: "¿Cuándo debes abrocharte el cinturón de seguridad?", options: ["Solo en carretera", "Antes de iniciar la marcha", "Si hay policía"], answer: 1 },
  { id: "q2", topic: "Conducción defensiva", text: "Al seguir a otro vehículo conviene mantener…", options: ["Distancia segura según velocidad", "Lo más cerca posible", "Solo cambiar luces"], answer: 0 },
  { id: "q3", topic: "Señalización", text: "Las direccionales se usan…", options: ["Solo al estacionar", "Antes de girar o cambiar de carril", "Nunca en ciudad"], answer: 1 },
  { id: "q4", topic: "Seguridad", text: "Antes de arrancar debes ajustar…", options: ["Espejos y asiento", "Solo la radio", "Nada"], answer: 0 },
];
export function grade(answers: Record<string, number>, bank = BANK) {
  const ok = bank.filter((q) => answers[q.id] === q.answer).length;
  return { correct: ok, total: bank.length, pct: Math.round((ok / bank.length) * 100), weak: [...new Set(bank.filter((q) => answers[q.id] !== q.answer).map((q) => q.topic))] };
}
