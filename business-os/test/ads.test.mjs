import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import '../ads/brands.js';
import '../ads/engine.js';
const B = globalThis.VADS_BRANDS, E = globalThis.VADS;
const camp = (k, o = {}) => E.campaign(B[k], k, { inicio: '2027-01-05', ...o });
const allConf = b => Object.fromEntries([...Object.keys(b.pend), ...b.precios.map(p => 'precio_' + p.v)].map(k => [k, true]));

test('fichas: formato, códigos únicos, imágenes existentes, requisitos definidos', () => {
  assert.equal(new Set(Object.values(B).map(b => b.cod)).size, 7);
  for (const [k, b] of Object.entries(B)) {
    assert.deepEqual(E.validate(camp(k), B), [], k);
    for (const f of [b.logo, ...b.angulos.map(a => a.foto)].filter(Boolean)) assert.ok(existsSync(new URL('../ads/img/' + f, import.meta.url)), f);
    for (const r of b.angulos.flatMap(a => a.req || [])) assert.ok(b.pend[r], `${k}: ${r}`);
  }
});
test('cada ficha queda sin bloqueos cuando todo se confirma', () => {
  for (const [k, b] of Object.entries(B)) assert.deepEqual(E.blockers(E.checkCampaign(b, camp(k), allConf(b))), [], k);
});
test('entregables por campaña: 5 conceptos, 15 textos, 5 estáticos, 2 carruseles, 3 reels', () => {
  for (const k in B) {
    const x = E.expand(B[k], camp(k));
    assert.deepEqual([x.ads.length, x.estaticos.length, x.carruseles.length, x.reels.length, x.promptsImagen.length, x.promptsFlow.length], [15, 5, 2, 3, 5, 3]);
    assert.equal(x.meta.estadoInicial, 'EN PAUSA');
  }
});
test('precios: inventado, vencido y sin confirmar bloquean; vigente pasa', () => {
  const n = (k, t, c) => E.blockers(E.check(B[k], t, { conf: c })).length;
  assert.equal(n('cacao', 'Caja por $399'), 1); assert.equal(n('cacao', 'Caja por $499'), 0);
  assert.equal(n('bases', 'Desde $1,750'), 1); assert.equal(n('brite', 'Exam $49'), 1); assert.equal(n('brite', 'Exam $49', { precio_49: true }), 0);
});
test('promesas y sectores regulados', () => {
  assert.ok(E.blockers(E.check(B.brite, 'Painless root canal, before and after')).length >= 2);
  assert.ok(E.blockers(E.check(B.isoval, '200+ proyectos')).length);
  const c = camp('agave'); c.edad[0] = 16; assert.ok(E.blockers(E.checkCampaign(B.agave, c, allConf(B.agave))).length);
  assert.ok(E.expand(B.agave, camp('agave')).ads.every(a => a.texto.includes('mayores de 18')));
});
test('enlaces: referencia en WhatsApp y UTM en web', () => {
  assert.match(decodeURIComponent(E.link(B.isoval, camp('isoval'), 'ISO-C1A')), /Ref: ISO-C1A/);
  const u = new URL(E.link(B.villeda, camp('villeda'), 'VIL-C1A')); assert.equal(u.searchParams.get('utm_content'), 'vil-c1a');
});
test('numeración continua entre campañas de la misma marca', () => {
  assert.deepEqual(camp('isoval', { desde: 6 }).conceptos.map(c => c.id), ['C6', 'C7', 'C8', 'C9', 'C10']);
});
test('CSV de Meta en español e inglés', () => {
  const es = E.importMeta('\uFEFF"Nombre del anuncio","Importe gastado (MXN)",Alcance,Impresiones,"Clics en el enlace","Conversaciones con mensajes iniciadas","Inicio del informe","Fin del informe"\r\n"ISO-C1A video","1,200.50",900,1500,30,12,2027-01-05,2027-01-12\r\nOtro,5,1,1,1,1,,\r\n', B);
  assert.equal(es.filas.length, 1); assert.equal(es.omitidas, 1); assert.equal(es.filas[0].gasto, 1200.5); assert.equal(es.filas[0].conv, 12); assert.equal(es.filas[0].concepto, 'C1');
  const en = E.importMeta('Ad name,Amount spent (USD),Reach,Impressions,Link clicks,Results\nBRI-C4B,40,800,1000,20,3', B);
  assert.equal(en.filas[0].conv, 3); assert.ok(E.importMeta('a,b\n1,2', B).error);
});
test('KPIs: divisiones entre cero y ROAS sin ingresos', () => {
  const k = E.kpis([{ gasto: 100, impr: 2000, clics: 40, conv: 5 }]);
  assert.deepEqual([k.cpm, k.ctr, k.cpc, k.cpl, k.cpa, k.roas], [50, 2, 2.5, 20, null, null]);
});
test('veredictos: ganador, perdedor, azar y pocos datos', () => {
  const r = (concepto, gasto, impr, conv) => ({ concepto, gasto, impr, conv }), v = l => Object.fromEntries(E.verdicts(l).map(x => [x.k, x.v]));
  assert.deepEqual(v([r('C1', 500, 5000, 40), r('C2', 500, 5000, 10)]), { C1: 'funciono', C2: 'descartar' });
  assert.deepEqual(v([r('C1', 500, 5000, 21), r('C2', 500, 5000, 19)]), { C1: 'datos', C2: 'datos' });
  assert.deepEqual(v([r('C1', 50, 300, 4), r('C2', 50, 300, 0)]), { C1: 'datos', C2: 'datos' });
  assert.equal(v([r('C1', 500, 5000, 12), r('C2', 500, 5000, 0)]).C2, 'descartar');
  assert.deepEqual(v([r('C1', 500, 5000, 40)]), { C1: 'datos' });
});
test('API de Meta: cerrada sin sesión y conversión de filas', async () => {
  let mod; try { mod = await import('../api/meta.js'); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') return test.skip?.('npm install pendiente'); throw e; }
  const res = { setHeader() {}, end(b) { this.body = JSON.parse(b); } }; await mod.default({ method: 'GET', headers: {}, query: {} }, res);
  assert.equal(res.statusCode, 403);
  const m = mod.mapRow({ ad_name: 'ISO-C1A', spend: '10.5', impressions: '100', actions: [{ action_type: 'onsite_conversion.messaging_conversation_started_7d', value: '4' }] });
  assert.equal(m.gasto, 10.5); assert.equal(m.conv, 4); assert.equal(m.compras, 0);
});
