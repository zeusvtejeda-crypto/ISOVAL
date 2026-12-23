#!/usr/bin/env node
// Ads Factory en terminal: mismas reglas que el panel. Salidas cortas para gastar pocos tokens.
//   marcas | ficha <marca> | revisar <campaña.json> | piezas <campaña.json> | medir <marca> <informe.csv>
import { readFileSync } from 'node:fs';
import './brands.js';
import './engine.js';
const B = globalThis.VADS_BRANDS, E = globalThis.VADS, [cmd, a, f] = process.argv.slice(2);
const die = m => { console.error(m); process.exit(1); };
const brand = k => Object.hasOwn(B, k || '') ? B[k] : die('Marca desconocida. Usa: ' + Object.keys(B).join(', '));
const json = p => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { die('No se pudo leer ' + p + ': ' + e.message); } };
const load = p => {
  const j = json(p), err = E.validate(j, B);
  if (err.length) die('Formato no válido:\n- ' + err.join('\n- '));
  return [B[j.brand], { ...E.campaign(B[j.brand], j.brand, { conceptos: j.conceptos, nombre: j.nombre }), inicio: j.inicio || '', ...(j.pres && { pres: j.pres }), ...(j.dias && { dias: j.dias }) }, j];
};
if (cmd === 'marcas') for (const [k, b] of Object.entries(B)) console.log(`${k}\t${b.cod}\t${b.nombre}\t${b.lang}\tpendientes: ${Object.keys(b.pend).length}`);
else if (cmd === 'ficha') { const { angulos, ...b } = brand(a); console.log(JSON.stringify({ ...b, angulosUsados: angulos.map(c => `${c.id}: ${c.seg} → ${c.h}`) }, null, 1)); }
else if (cmd === 'revisar') {
  const [b, c, j] = load(a), conf = Object.fromEntries((j.confirmado || []).map(k => [k, true]));
  const l = c.conceptos.flatMap(x => E.checkConcept(b, x, conf).map(i => ({ ...i, msg: `${x.id} · ${i.msg}` })));
  l.forEach(i => console.log(`${i.nivel.toUpperCase()}  ${i.msg}`));
  const n = E.blockers(l).length; console.log(`${n} bloqueos, ${l.length - n} avisos`); process.exitCode = n ? 2 : 0;
}
else if (cmd === 'piezas') { const [b, c] = load(a); console.log(JSON.stringify(E.expand(b, c), null, 1)); }
else if (cmd === 'medir') {
  const b = brand(a); if (!f) die('Falta el archivo CSV');
  const r = E.importMeta(readFileSync(f, 'utf8'), B); if (r.error) die(r.error);
  const rows = r.filas.filter(x => x.brand === a), vs = E.verdicts(rows, 'concepto');
  console.log(JSON.stringify({ filas: rows.length, sinReferencia: r.omitidas, indicadores: E.kpis(rows), hipotesis: vs.map(v => ({ id: v.k, gasto: v.m.gasto, conv: v.m.conv, costo: v.m.cpl, resultado: v.v, motivo: v.why })), propuesta: E.recommend(b, vs) }, null, 1));
}
else die('Uso: node business-os/ads/cli.mjs marcas | ficha <marca> | revisar <json> | piezas <json> | medir <marca> <csv>');
