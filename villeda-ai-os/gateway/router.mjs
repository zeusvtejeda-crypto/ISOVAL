// Interpreta comandos en español: empresa, intención, importe. Sin IA externa (determinista, $0).
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const EMPRESAS = {
  villeda: ['villeda'], isoval: ['isoval', 'arquitectura', 'construccion'],
  reserva_agave: ['agave', 'reserva agave', 'tequila', 'botella'],
  cacao_en_caja: ['cacao', 'brownie', 'brownies', 'rafa'],
  brite_choice_dental: ['brite', 'dental'], escuela_folklorica: ['folklorica', 'folklor'],
  laris_bakehouse: ['laris'], asi_es_jalisco: ['jalisco'],
  personal: ['personal', 'mi tarjeta', 'mis finanzas'], universidad: ['universidad', 'escuela', 'tarea'],
};
const INTENTS = [
  ['venta', /\b(venta|vendi|vendimos)\b/], ['gasto', /\b(gasto|gaste|compre|ticket)\b/],
  ['transferencia', /\btransferencia\b/], ['aportacion', /\b(aportacion|aporte)\b/],
  ['cotizacion', /\bcotizacion\b/], ['recibo', /\brecibo\b/],
  ['inventario', /\binventario\b/], ['ganancias', /\b(ganancia|gane|utilidad|cuanto tenemos|caja)\b/],
  ['prospeccion', /\b(prospecto|busca clientes?)\b/], ['contenido', /\b(carrusel|flyer|reel|video|imagen|contenido)\b/],
  ['agenda', /\b(agenda|calendario|recordatorio|pendientes)\b/], ['pausar', /\bpausar\b/],
];
const FINANCE = new Set(['venta', 'gasto', 'transferencia', 'aportacion']);

export function interpret(text, empresaHint) {
  const t = norm(text);
  const intent = INTENTS.find(([, re]) => re.test(t))?.[0] ?? 'general';
  const hits = Object.entries(EMPRESAS).filter(([, kws]) => kws.some(k => t.includes(k))).map(([id]) => id);
  const empresa = empresaHint || (hits.length === 1 ? hits[0] : null);
  const NUM = '(\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.(\\d{1,2}))?';   // prioridad: $N, "por N", último número
  const m = t.match(new RegExp('\\$\\s*' + NUM)) || t.match(new RegExp('\\bpor\\s+' + NUM)) || [...t.matchAll(new RegExp(NUM, 'g'))].pop();
  const amount = m ? Number(m[1].replace(/,/g, '') + (m[2] ? '.' + m[2] : '')) : null;
  const questions = [];
  if (!empresa) questions.push(hits.length > 1 ? `¿A cuál empresa: ${hits.join(' o ')}?` : '¿De cuál empresa?');
  if (FINANCE.has(intent) && (!amount || amount <= 0)) questions.push('¿Cuál es el importe?');
  return {
    intent, empresa, amount,
    requires_approval: FINANCE.has(intent),   // todo movimiento se confirma antes de registrarse
    status: questions.length ? 'needs_clarification' : FINANCE.has(intent) ? 'awaiting_approval' : 'queued',
    questions,
  };
}
