/* VILLEDA Ads Factory · motor (sin DOM ni red: lo usan el panel, la CLI y las pruebas). */
(function (g) {
  'use strict';
  var L = {
    es: { wa: 'Hola, vi su anuncio y quiero información. Ref: ', swipe: 'Desliza', cta: 'Escríbenos', how: 'Cómo funciona', close: 'Da el siguiente paso', real: 'fotografía real de la marca' },
    en: { wa: 'Hi, I saw your ad and would like more information. Ref: ', swipe: 'Swipe', cta: 'Contact us', how: 'How it works', close: 'Take the next step', real: 'real photo from the brand' }
  };
  var LET = ['A', 'B', 'C'];
  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function code(b, c, i) { return b.cod + '-' + c.id + LET[i]; }

  /* Enlace medible: UTM en web; en WhatsApp (que no conserva UTM) una referencia dentro del mensaje. */
  function link(b, camp, ref) {
    var d = b.destino || {};
    if (d.tipo === 'wa') return 'https://wa.me/' + d.tel + '?text=' + encodeURIComponent(L[b.lang].wa + ref);
    if (!d.url) return '';
    var u = new URL(d.url);
    u.searchParams.set('utm_source', 'meta'); u.searchParams.set('utm_medium', 'paid_social');
    u.searchParams.set('utm_campaign', slug(camp.nombre)); u.searchParams.set('utm_content', ref.toLowerCase());
    return u.toString();
  }

  /* Revisión de un texto. nivel: bloqueo (impide aprobar) | aviso. */
  var CLAIMS = [
    [/\b(garantizad[oa]s?|guaranteed|100 ?% (seguro|efectivo))\b/i, 'Promesa de resultado sin respaldo'],
    [/\b(el mejor|la mejor|los mejores|las mejores|n[uú]mero 1|#1|the best)\b/i, 'Superlativo sin respaldo'],
    [/\b(testimonio|opini[oó]n de clientes?|5 estrellas|five stars?)\b/i, 'Testimonio o calificación: requiere evidencia y permiso']
  ];
  function check(b, texts, o) {
    o = o || {}; var out = [], all = [].concat(texts), conf = o.conf || {};
    var add = function (n, m) { if (!out.some(function (x) { return x.msg === m; })) out.push({ nivel: n, msg: m }); };
    all.forEach(function (t) {
      CLAIMS.forEach(function (c) { if (c[0].test(t)) add('bloqueo', c[1] + ': “' + t.match(c[0])[0] + '”'); });
      (b.evitar || []).forEach(function (r) { var m = t.match(new RegExp(r, 'i')); if (m) add('bloqueo', 'Expresión no permitida para la marca: “' + m[0] + '”'); });
      (t.match(/\$ ?\d[\d,]*(\.\d+)?/g) || []).forEach(function (p) {
        var v = +p.replace(/[$, ]/g, ''), ps = (b.precios || []).filter(function (x) { return x.v === v; });
        if (!ps.length) add('bloqueo', 'Precio ' + p + ' no está en la ficha de la marca');
        else if (ps.some(function (x) { return x.estado === 'vigente'; })) return;
        else if (ps.some(function (x) { return x.estado === 'confirmar'; })) { if (!conf['precio_' + v]) add('bloqueo', 'Precio ' + p + ' sin confirmar'); }
        else add('bloqueo', 'Precio ' + p + ' vencido');
      });
      if (b.salud && /(before and after|antes y despu[eé]s)/i.test(t)) add('bloqueo', 'Salud: evita comparaciones de antes y después');
      if (b.alcohol && /(menor(es)? de edad|\bj[oó]venes|\bni[nñ]os)/i.test(t)) add('bloqueo', 'Alcohol: no dirigirse a menores ni usar lenguaje juvenil');
    });
    return out;
  }
  function checkConcept(b, c, conf) {
    conf = conf || {};
    var out = check(b, [c.h, c.d].concat(c.t), { conf: conf });
    [].concat(c.req || []).forEach(function (k) { if (!conf[k]) out.push({ nivel: 'bloqueo', msg: 'Pendiente: ' + ((b.pend || {})[k] || k) }); });
    if (String(c.h || '').length > 40) out.push({ nivel: 'aviso', msg: 'Titular de más de 40 caracteres: puede cortarse' });
    if (String(c.d || '').length > 30) out.push({ nivel: 'aviso', msg: 'Descripción de más de 30 caracteres: puede cortarse' });
    if (!c.t || c.t.length !== 3 || c.t.some(function (t) { return !String(t || '').trim(); })) out.push({ nivel: 'bloqueo', msg: 'Se necesitan 3 variantes de texto' });
    (c.t || []).forEach(function (t, i) { if (t.length > 160) out.push({ nivel: 'aviso', msg: 'Texto ' + LET[i] + ' largo (' + t.length + '): lo esencial debe ir al inicio' }); });
    if (!c.foto) out.push({ nivel: 'aviso', msg: 'Sin foto real: se usa diseño tipográfico' });
    return out;
  }
  function checkCampaign(b, camp, conf) {
    var out = [];
    if (!camp.conceptos.length) out.push({ nivel: 'bloqueo', msg: 'La campaña no tiene conceptos' });
    if (!(camp.pres > 0) || !(camp.dias > 0)) out.push({ nivel: 'bloqueo', msg: 'Falta presupuesto o duración' });
    if (!camp.inicio) out.push({ nivel: 'bloqueo', msg: 'Falta fecha de inicio' });
    if (b.alcohol && camp.edad[0] < 18) out.push({ nivel: 'bloqueo', msg: 'Alcohol: la edad mínima debe ser 18 años o más' });
    if (!link(b, camp, 'X')) out.push({ nivel: 'bloqueo', msg: 'Falta WhatsApp o página de destino' });
    var n = camp.conceptos.length;
    if (n && camp.pres / n < (b.moneda === 'USD' ? 5 : 40)) out.push({ nivel: 'aviso', msg: 'Presupuesto diluido entre ' + n + ' conceptos: prueba 2 o 3 a la vez' });
    camp.conceptos.forEach(function (c) { checkConcept(b, c, conf).forEach(function (x) { out.push({ nivel: x.nivel, msg: c.id + ' · ' + x.msg }); }); });
    return out;
  }
  function blockers(list) { return list.filter(function (x) { return x.nivel === 'bloqueo'; }); }

  /* o.desde: primer número de concepto. Cada concepto conserva un número único por marca para no mezclar resultados. */
  function campaign(b, key, o) {
    o = o || {};
    return { id: o.id || key + '-' + Date.now().toString(36), brand: key, nombre: o.nombre || b.cod + ' ' + (o.inicio || '').slice(0, 7) + ' Prueba de ángulos', estado: 'borrador', presOk: false,
      objetivo: b.objetivo, pres: b.presDiario, dias: 14, inicio: o.inicio || '', edad: (b.edad || [18, 65]).slice(), zona: b.zona,
      conceptos: JSON.parse(JSON.stringify(o.conceptos || b.angulos || []))
        .map(function (c, i) { c.estado = 'borrador'; if (o.desde) c.id = 'C' + (o.desde + i); return c; }), hist: [] };
  }

  /* De conceptos a piezas: 5 estáticos, 2 carruseles, 3 reels, prompts y estructura de Meta. */
  function expand(b, camp) {
    var l = L[b.lang] || L.es, cs = camp.conceptos, en = b.lang === 'en', leg = b.leyenda ? ' ' + b.leyenda : '';
    var look = 'colores ' + b.fondo + ', ' + b.color + ' y ' + b.texto;
    var ads = [];
    cs.forEach(function (c) { (c.t || []).forEach(function (t, i) { var r = code(b, c, i); ads.push({ ref: r, concepto: c.id, conjunto: c.seg, titular: c.h, descripcion: c.d, texto: t + leg, cta: c.cta, enlace: link(b, camp, r) }); }); });
    var est = cs.slice(0, 5).map(function (c) { return { ref: b.cod + '-' + c.id, titular: c.h, apoyo: c.d, foto: c.foto || null, formato: '1080×1350' }; });
    var car = [];
    if (cs[0]) car.push({ nombre: en ? 'Problem to next step' : 'Del problema al siguiente paso', laminas: [cs[0].h, cs[0].t[0], cs[0].ben, (en ? 'Why believe it: ' : 'Por qué creerlo: ') + cs[0].prueba, l.close + ': ' + l.cta] });
    if (cs.length > 1) car.push({ nombre: en ? 'Reasons to choose us' : 'Razones para elegirnos', laminas: cs.slice(0, 5).map(function (c) { return c.h + ' · ' + c.ben; }).concat([l.close + ': ' + l.cta]) });
    var reels = cs.slice(0, 3).map(function (c) {
      return { ref: b.cod + '-' + c.id + '-R', duracion: '18 s', escenas: [
        ['0–3 s', (en ? 'On screen: ' : 'En pantalla: ') + c.h, c.prob],
        ['3–8 s', (en ? 'Show the product or service in use (' : 'Mostrar el producto o servicio en uso (') + l.real + ')', c.ben],
        ['8–14 s', (en ? 'Close-up of the proof: ' : 'Detalle de la prueba: ') + c.prueba, c.t[1]],
        ['14–18 s', (en ? 'Logo and button: ' : 'Logotipo y botón: ') + c.cta, l.cta + '.' + leg]] };
    });
    var img = cs.slice(0, 5).map(function (c) { return { ref: b.cod + '-' + c.id, prompt: 'Edita la foto real adjunta de ' + b.nombre + ' (no generes producto, personas, obras ni resultados nuevos). Encuadre vertical 4:5, luz natural, un solo foco, ' + look + '. Deja libre el tercio inferior para el titular. Sin texto, logotipos ni marcas de agua. Idea: ' + c.ben + '.' }; });
    var flow = cs.slice(0, 3).map(function (c) { return { ref: b.cod + '-' + c.id + '-F', prompt: 'Vertical 9:16 video, 8 seconds, animate ONLY the attached real photo of ' + b.nombre + '. Slow push-in, natural light, realistic motion, no new objects, no people added, no text, no logos.' + (b.alcohol ? ' No drinking, no minors, no party scenes.' : '') + ' Mood: ' + c.ben + '.' }; });
    var segs = cs.map(function (c) { return c.seg; }).filter(function (s, i, a) { return a.indexOf(s) === i; });
    return { ads: ads, estaticos: est, carruseles: car, reels: reels, promptsImagen: img, promptsFlow: flow,
      meta: { campana: camp.nombre, objetivo: camp.objetivo, compra: 'Subasta · presupuesto a nivel de campaña', estadoInicial: 'EN PAUSA', presupuestoDiario: camp.pres, dias: camp.dias, total: camp.pres * camp.dias, moneda: b.moneda,
        conjuntos: segs.map(function (s) { return { nombre: s, zona: camp.zona, edad: camp.edad[0] + '–' + camp.edad[1], publico: 'Amplio dentro de la zona; el mensaje segmenta. ' + s, ubicaciones: 'Advantage+ (revisar vista previa en feed, stories y reels)' }; }),
        prueba: 'Paso 1: comparar conceptos. Paso 2: comparar textos A/B/C del concepto ganador. Cambiar una sola variable a la vez.',
        conversion: b.destino.tipo === 'wa' ? 'Conversación de WhatsApp con referencia en el mensaje' : 'Formulario o contacto en la página, con UTM' } };
  }

  /* ── Resultados ── */
  var COLS = {
    ad: [/^(nombre del anuncio|ad name)$/], gasto: [/^(importe gastado|amount spent)/], alcance: [/^(alcance|reach)$/], impr: [/^(impresiones|impressions)$/],
    clics: [/^(clics en el enlace|link clicks)$/, /^(clics \(todos\)|clicks \(all\))$/],
    conv: [/^(conversaciones con mensajes iniciadas|conversaciones iniciadas|messaging conversations started)/, /^(clientes potenciales|leads)$/, /^(resultados|results)$/],
    compras: [/^(compras|purchases)$/], ingresos: [/^(valor de conversion de compras|purchases conversion value)/],
    desde: [/^(inicio del informe|reporting starts)$/], hasta: [/^(fin del informe|reporting ends)$/]
  };
  function parseCSV(s) {
    s = String(s).replace(/^\uFEFF/, ''); var first = s.split(/\r?\n/)[0], sep = first.split(';').length > first.split(',').length ? ';' : ',';
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < s.length; i++) { var ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; } else cur += ch; }
    if (cur || row.length) { row.push(cur.replace(/\r$/, '')); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c.trim(); }); });
  }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }
  function importMeta(text, brands) {
    var rows = parseCSV(text), head = (rows[0] || []).map(norm), ix = {};
    Object.keys(COLS).forEach(function (k) { ix[k] = -1; COLS[k].some(function (re) { ix[k] = head.findIndex(function (h) { return re.test(h); }); return ix[k] > -1; }); });
    if (ix.ad < 0 || ix.gasto < 0 || ix.impr < 0) return { error: 'Faltan columnas: nombre del anuncio, importe gastado e impresiones', filas: [], omitidas: 0 };
    var om = 0, out = [], cell = function (r, k) { return ix[k] < 0 ? '' : r[ix[k]]; };
    rows.slice(1).forEach(function (r) { var f = toRow(cell(r, 'ad'), brands); if (!f) { om++; return; }
      ['gasto', 'alcance', 'impr', 'clics', 'conv', 'compras', 'ingresos'].forEach(function (k) { f[k] = num(cell(r, k)); }); f.desde = cell(r, 'desde') || ''; f.hasta = cell(r, 'hasta') || ''; out.push(f); });
    return { filas: out, omitidas: om, sinIngresos: ix.ingresos < 0, sinConv: ix.conv < 0 };
  }
  function toRow(name, brands) {
    var m = String(name || '').toUpperCase().match(/\b([A-Z]{3})-(C\d+)([ABC])?\b/); if (!m) return null;
    var k = Object.keys(brands).filter(function (x) { return brands[x].cod === m[1]; })[0]; if (!k) return null;
    return { brand: k, ref: m[0], concepto: m[2], texto: m[3] || '' };
  }
  function kpis(rows) {
    var t = { gasto: 0, alcance: 0, impr: 0, clics: 0, conv: 0, compras: 0, ingresos: 0 }; rows.forEach(function (r) { Object.keys(t).forEach(function (k) { t[k] += +r[k] || 0; }); });
    var d = function (a, b) { return b > 0 ? a / b : null; };
    t.cpm = d(t.gasto * 1000, t.impr); t.ctr = d(t.clics * 100, t.impr); t.cpc = d(t.gasto, t.clics); t.cpl = d(t.gasto, t.conv); t.cpa = d(t.gasto, t.compras);
    t.roas = t.ingresos > 0 ? d(t.ingresos, t.gasto) : null; // sin ingresos registrados no hay ROAS
    return t;
  }
  /* Veredicto: compara conversaciones por peso gastado de cada grupo contra el resto (razón de tasas, z de 90%). */
  var MIN = { impr: 1000, conv: 10 };
  function verdicts(rows, by) {
    var gr = {}; rows.forEach(function (r) { var k = r[by || 'concepto']; if (k) (gr[k] = gr[k] || []).push(r); });
    var ks = Object.keys(gr).sort(), T = kpis(rows);
    return ks.map(function (k) {
      var a = kpis(gr[k]), oc = T.conv - a.conv, og = T.gasto - a.gasto, v = 'datos', why;
      if (ks.length < 2) why = 'No hay otro grupo con qué comparar';
      else if (a.impr < MIN.impr) why = 'Menos de ' + MIN.impr + ' impresiones';
      else if (!(oc > 0) || !(og > 0)) why = 'El resto aún no genera conversaciones';
      else {
        var esp = a.gasto * oc / og;
        if (a.conv === 0 && esp >= 3) { v = 'descartar'; why = '0 conversaciones; con el mismo gasto se esperaban ' + esp.toFixed(1); }
        else if (a.conv + oc < MIN.conv || a.conv === 0) why = 'Aún hay pocas conversaciones (' + a.conv + ')';
        else { var rr = (a.conv / a.gasto) / (oc / og), z = Math.log(rr) / Math.sqrt(1 / a.conv + 1 / oc);
          if (z > 1.645) { v = 'funciono'; why = Math.round((rr - 1) * 100) + '% más conversaciones por peso gastado que el resto'; }
          else if (z < -1.645) { v = 'descartar'; why = Math.round((1 - rr) * 100) + '% menos conversaciones por peso gastado que el resto'; }
          else why = 'La diferencia todavía puede ser azar'; }
      }
      return { k: k, m: a, v: v, why: why };
    });
  }
  function recommend(b, vs) {
    var w = vs.filter(function (x) { return x.v === 'funciono'; }), l = vs.filter(function (x) { return x.v === 'descartar'; }), n = vs.filter(function (x) { return x.v === 'datos'; }), out = [];
    if (!vs.length) return ['Importa resultados para recibir recomendaciones.'];
    if (l.length) out.push('Propuesta: pausar ' + l.map(function (x) { return x.k; }).join(', ') + ' y pasar su presupuesto a ' + (w.length ? w.map(function (x) { return x.k; }).join(', ') : 'los conceptos en prueba') + '.');
    if (w.length) out.push('Propuesta: subir el presupuesto de ' + w.map(function (x) { return x.k; }).join(', ') + ' alrededor de 20% y esperar unos días antes de otro cambio.', 'Siguiente ciclo: mantener el ángulo ganador y probar un formato nuevo (reel o carrusel) y otro gancho.');
    if (n.length) out.push('Dejar correr ' + n.map(function (x) { return x.k; }).join(', ') + ': todavía no hay evidencia suficiente para decidir.');
    out.push('Ningún cambio se aplica solo: requiere tu autorización.'); return out;
  }
  /* Valida una campaña hecha por las skills o por la IA antes de importarla. */
  function validate(c, brands) {
    var e = [], b = brands[c && c.brand]; if (!b) return ['Marca desconocida: ' + (c && c.brand)];
    if (!c.nombre) e.push('Falta nombre'); if (!Array.isArray(c.conceptos) || !c.conceptos.length) return e.concat('Faltan conceptos');
    var ids = {};
    c.conceptos.forEach(function (x, i) { if (!/^C\d+$/.test(x.id || '')) e.push('Concepto ' + (i + 1) + ': id debe ser C1, C2…'); if (ids[x.id]) e.push('Id repetido: ' + x.id); ids[x.id] = 1;
      ['seg', 'prob', 'obj', 'ben', 'prueba', 'h', 'd', 'cta'].forEach(function (k) { if (typeof x[k] !== 'string' || !x[k].trim()) e.push((x.id || i + 1) + ': falta ' + k); });
      if (!Array.isArray(x.t) || x.t.length !== 3 || x.t.some(function (t) { return typeof t !== 'string' || !t.trim(); })) e.push((x.id || i + 1) + ': se necesitan 3 textos');
      if (x.foto && !/^[a-z0-9-]+\.(webp|svg|png|jpg)$/.test(x.foto)) e.push(x.id + ': foto no válida'); });
    return e;
  }
  g.VADS = { link: link, check: check, checkConcept: checkConcept, checkCampaign: checkCampaign, blockers: blockers, campaign: campaign, expand: expand, parseCSV: parseCSV, importMeta: importMeta, toRow: toRow, kpis: kpis, verdicts: verdicts, recommend: recommend, validate: validate, slug: slug, norm: norm };
})(typeof window !== 'undefined' ? window : globalThis);
