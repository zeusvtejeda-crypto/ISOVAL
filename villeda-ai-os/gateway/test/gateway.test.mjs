import test from 'node:test'; import assert from 'node:assert/strict';
import { start } from '../server.mjs'; import { interpret } from '../router.mjs';
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';

test('interpret: venta completa pide aprobación', () => {
  const r = interpret('registrar venta de 12 brownies por $1,200 de cacao', null);
  assert.deepEqual([r.intent, r.empresa, r.amount, r.status], ['venta', 'cacao_en_caja', 1200, 'awaiting_approval']);
});
test('interpret: ambigüedad pide aclaración', () => {
  const r = interpret('registrar gasto de 300', null);
  assert.equal(r.status, 'needs_clarification'); assert.equal(r.questions.length, 1);
});
test('API: auth, cola, aprobación y worker', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vaios-')), T = 'c'.repeat(32), W = 'w'.repeat(32);
  const { server, db } = start({ token: T, workerToken: W, dataDir: dir, dbPath: ':memory:' });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = (path, o = {}, tok = T) => fetch(base + path, { ...o, headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' } });
  assert.equal((await fetch(base + '/api/commands')).status, 401);
  assert.equal((await call('/api/commands', {}, 'x'.repeat(32))).status, 401);
  const c = await (await call('/api/commands', { method: 'POST', body: JSON.stringify({ text: 'registrar venta 500 cacao' }) })).json();
  assert.equal(c.status, 'awaiting_approval');
  assert.equal((await call('/api/jobs/next', { method: 'POST' }, W)).status, 204);        // no corre sin aprobar
  assert.equal((await call('/api/jobs/next', { method: 'POST' }, T)).status, 404);        // cliente no es worker
  await call(`/api/commands/${c.id}/approve`, { method: 'POST' });
  const job = await (await call('/api/jobs/next', { method: 'POST' }, W)).json();
  assert.equal(job.id, c.id);
  await call(`/api/jobs/${c.id}/result`, { method: 'POST', body: JSON.stringify({ ok: true, result: 'ok' }) }, W);
  assert.equal(db.prepare('SELECT status FROM jobs WHERE id=?').get(c.id).status, 'done');
  assert.ok(db.prepare('SELECT COUNT(*) n FROM audit').get().n >= 4);
  server.close();
});
