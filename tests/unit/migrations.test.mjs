import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from './load.mjs';

const app = loadApp(['runMigrations', 'MIGRATIONS', 'SCHEMA', 'sha256', 'canon']);
const plain = x => JSON.parse(JSON.stringify(x));
const chainOk = s => { let p = s.chainAnchor || ''; return s.records.every(r => { const ok = r.h === app.sha256(p + app.canon(r)); p = r.h; return ok }) };

test('migrations are numbered 1, 2, 3… with no gaps or repeats', () => {
  app.MIGRATIONS.forEach(([n], i) => assert.equal(n, i + 1));
  assert.equal(app.SCHEMA, app.MIGRATIONS.length);
});

test('data from before seals and schema numbers is sealed and brought up to date', () => {
  const s = { v: 3, settings: { accent: '#1b6a4d' }, records: [{ id: 'a', ts: 1, kind: 'temp', temp: 3 }, { id: 'b', ts: 2, kind: 'temp', temp: 4 }] };
  const m = app.runMigrations(s);
  assert.deepEqual(plain(m.ran), [1, 2]);
  assert.equal(s.schema, app.SCHEMA);
  assert.ok(s.chainV && chainOk(s), 'records sealed');
  assert.equal(s.settings.accent, '#c96442');
  assert.deepEqual(plain([s.suppliers, s.stock, s.batches, s.cooling]), [[], [], [], []]);
});

test('data already sealed by the old ad-hoc code keeps every seal and colour choice', () => {
  const s = { v: 3, chainV: 1, settings: { look3: 1, accent: '#1b6a4d' }, records: [{ id: 'a', ts: 1, kind: 'temp', temp: 3 }], suppliers: [], stock: [], batches: [], cooling: [] };
  let p = ''; for (const r of s.records) { r.h = app.sha256(p + app.canon(r)); p = r.h }
  const seals = s.records.map(r => r.h);
  app.runMigrations(s);
  assert.deepEqual(s.records.map(r => r.h), seals, 'no record re-sealed');
  assert.equal(s.settings.accent, '#1b6a4d', 'a colour chosen after the change is kept');
});

test('each migration runs once', () => {
  const s = { v: 3, settings: {}, records: [] };
  app.runMigrations(s);
  assert.deepEqual(plain(app.runMigrations(s).ran), []);
});

test('data saved by a newer KC is left alone', () => {
  const s = { v: 3, schema: app.SCHEMA + 1, settings: {}, records: 'x' };
  const m = app.runMigrations(s);
  assert.ok(m.newer);
  assert.equal(s.records, 'x');
});

test('a damaged list cannot stop KC opening', () => {
  const s = { v: 3, schema: 1, settings: {}, records: [null, 5, { id: 'a', ts: 1 }], stock: 'oops' };
  app.runMigrations(s);
  assert.equal(s.records.length, 1);
  assert.deepEqual(plain(s.stock), []);
});
