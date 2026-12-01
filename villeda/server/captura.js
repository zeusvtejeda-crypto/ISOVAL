'use strict';
// Interpreta captura rápida en español: "El jueves confirmar la visita de ISOVAL"
const { localDay, addDays, dow, norm, isDay } = require('./util');

const DIAS = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
const MESES = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };

function interpretar(texto, hoy = localDay()) {
  let t = ' ' + norm(texto) + ' ';
  let fecha = null; let hora = null; let motivoFecha = null;

  let m;
  if ((m = /\b(\d{4}-\d\d-\d\d)\b/.exec(texto)) && isDay(m[1])) { fecha = m[1]; motivoFecha = m[1]; }
  else if ((m = / pasado manana /.exec(t))) { fecha = addDays(hoy, 2); motivoFecha = 'pasado mañana'; }
  else if ((m = / manana /.exec(t))) { fecha = addDays(hoy, 1); motivoFecha = 'mañana'; }
  else if ((m = / hoy /.exec(t))) { fecha = hoy; motivoFecha = 'hoy'; }
  else if ((m = /\b(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b/.exec(t))) {
    const mes = MESES[m[2]]; let y = +hoy.slice(0, 4);
    let f = `${y}-${String(mes).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`;
    if (f < hoy) f = `${y + 1}-${f.slice(5)}`;
    if (isDay(f)) { fecha = f; motivoFecha = `${m[1]} de ${m[2]}`; }
  } else if ((m = /\b(\d{1,2})\/(\d{1,2})\b/.exec(t))) {
    const y = +hoy.slice(0, 4); let f = `${y}-${String(+m[2]).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`;
    if (f < hoy) f = `${y + 1}-${f.slice(5)}`;
    if (isDay(f)) { fecha = f; motivoFecha = `${m[1]}/${m[2]}`; }
  } else if ((m = / (el |este |proximo |próximo )?(domingo|lunes|martes|miercoles|jueves|viernes|sabado) /.exec(t))) {
    const target = DIAS[m[2]]; let diff = (target - dow(hoy) + 7) % 7;
    if (diff === 0) diff = 7;
    fecha = addDays(hoy, diff); motivoFecha = m[2];
  }

  if ((m = /\ba las (\d{1,2})(?::(\d\d))?\s*(am|pm|de la manana|de la tarde|de la noche)?/.exec(t)) || (m = /\b(\d{1,2}):(\d\d)\s*(am|pm)?/.exec(t)) || (m = /\b(\d{1,2})\s*(am|pm)\b/.exec(t))) {
    let h = +m[1]; let mi = m[2] && /^\d\d$/.test(m[2]) ? +m[2] : 0; const suf = (m[3] || (/^(am|pm)$/.test(m[2] || '') ? m[2] : '')) || '';
    if (/pm|tarde|noche/.test(suf) && h < 12) h += 12;
    if (/am|manana/.test(suf) && h === 12) h = 0;
    if (!suf && h >= 1 && h <= 7) h += 12; // "a las 4" en operación = tarde
    if (h <= 23 && mi <= 59) hora = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
  }

  let empresa = null;
  if (/\bisoval\b/.test(t)) empresa = 'isoval';
  else if (/\bvilleda\b/.test(t)) empresa = 'villeda';
  else if (/\b(tec|tarea|examen|clase|proyecto escolar)\b/.test(t)) empresa = 'personal';
  else if (/\b(gym|gimnasio|entrenar|entreno|pierna|pecho|espalda)\b/.test(t)) empresa = 'personal';

  let categoria = 'cliente';
  if (/\b(tec|tarea|examen|clase|entrega del tec)\b/.test(t)) categoria = 'tec';
  else if (/\b(gym|gimnasio|entrenar|entreno|pierna|pecho|espalda)\b/.test(t)) categoria = 'gimnasio';
  else if (empresa === 'personal' || /\b(comprar|pagar|dentista|medico|familia|casa)\b/.test(t)) { categoria = 'personal'; empresa = 'personal'; }
  if (categoria === 'tec' || categoria === 'gimnasio') empresa = 'personal';

  // título: quita la expresión de fecha/hora del texto original
  let titulo = String(texto).trim();
  titulo = titulo.replace(/\b(el |este |próximo |proximo )?(domingo|lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado)\b/i, '')
    .replace(/\b(pasado mañana|mañana|hoy)\b/i, '')
    .replace(/\b\d{1,2} de [a-záéíóú]+\b/i, '').replace(/\b\d{1,2}\/\d{1,2}\b/, '').replace(/\b\d{4}-\d\d-\d\d\b/, '')
    .replace(/\ba las \d{1,2}(:\d\d)?\s*(am|pm)?/i, '').replace(/\b\d{1,2}:\d\d\s*(am|pm)?/i, '')
    .replace(/\s{2,}/g, ' ').replace(/^[\s,.:-]+|[\s,.:-]+$/g, '');
  if (titulo) titulo = titulo[0].toUpperCase() + titulo.slice(1);

  return { titulo: titulo || String(texto).trim(), fecha, hora, empresa, categoria, motivoFecha, tokens: norm(titulo).split(' ').filter((w) => w.length > 3) };
}

// Sugiere expedientes (oportunidades abiertas) que coincidan con el texto
function sugerirExpedientes(db, user, parsed, scopeFn) {
  const sc = scopeFn(user, 'o.empresa', 'o.client_id');
  const rows = db.all(`SELECT o.id, o.titulo, o.empresa, o.etapa, o.client_id, c.nombre cliente
    FROM opps o JOIN clients c ON c.id=o.client_id WHERE ${sc.sql} AND o.closed_at IS NULL ORDER BY o.updated_at DESC LIMIT 400`, ...sc.params);
  const toks = new Set(parsed.tokens);
  return rows.map((r) => {
    const hay = norm(`${r.cliente} ${r.titulo}`).split(' ');
    let score = hay.filter((w) => w.length > 2 && toks.has(w)).length * 2;
    if (parsed.empresa && r.empresa === parsed.empresa) score += 1;
    return { ...r, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 5);
}

module.exports = { interpretar, sugerirExpedientes };
