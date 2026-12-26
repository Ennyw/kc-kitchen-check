import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { loadApp, loadReceiver } from './load.mjs';

const app = loadApp(['judge', 'judgeCook', 'sha256', 'canon', 'esc', 'dayKey', 'fmtT', 'cleanSetup', 'TEMPLATES', 'rule', 'UNSEALED', 'uid', 'LIMIT_SETS', 'coolInfo']);

test('temperature limits follow UK FSA guidance at every boundary', () => {
  const cases = [
    ['fridge', 5, 'pass'], ['fridge', 5.1, 'warn'], ['fridge', 8, 'warn'], ['fridge', 8.1, 'fail'],
    ['display', 0, 'pass'], ['chilled-in', 8.1, 'fail'],
    ['freezer', -18, 'pass'], ['freezer', -17.9, 'warn'], ['freezer', -15, 'warn'], ['freezer', -14.9, 'fail'], ['frozen-in', -20, 'pass'],
    ['cook', 75, 'pass'], ['cook', 74.9, 'fail'], ['reheat', 75, 'pass'],
    ['hold', 63, 'pass'], ['hold', 62.9, 'fail'],
    ['cool', 8, 'pass'], ['cool', 8.1, 'fail'],
    ['cal-ice', 1, 'pass'], ['cal-ice', -1.1, 'fail'], ['cal-boil', 99, 'pass'], ['cal-boil', 101.1, 'fail'],
    ['rinse', 82, 'pass'], ['rinse', 81.9, 'fail'],
    ['something-else', 3, 'info']
  ];
  for (const [kind, t, want] of cases) assert.equal(app.judge(kind, t), want, `${kind} at ${t}°C`);
});

test('a reading that is not a number never passes', () => {
  for (const kind of ['fridge', 'freezer', 'cook', 'hold', 'cool', 'rinse']) assert.equal(app.judge(kind, NaN), 'fail', kind);
});

test('every kind of check the app judges has a rule to show staff', () => {
  for (const kind of ['fridge', 'display', 'freezer', 'cook', 'reheat', 'hold', 'cool', 'chilled-in', 'frozen-in', 'cal-ice', 'cal-boil', 'rinse']) assert.ok(app.rule(kind), kind);
});

test('the UK rules staff see are word for word what they were before country limits', () => {
  const want = {
    fridge: 'Target 0–5°C · legal maximum 8°C', display: 'Target 0–5°C · legal maximum 8°C', freezer: 'Target −18°C or colder · investigate above −15°C',
    cook: 'Core temperature must reach 75°C or above', reheat: 'Reheat once only, to 75°C or above', hold: 'Hot-held food must stay at 63°C or above',
    cool: 'Must be 8°C or below within 90 minutes of cooking', 'chilled-in': 'Chilled deliveries 8°C or below (target 5°C)', 'frozen-in': 'Frozen deliveries −15°C or colder (target −18°C)',
    'cal-ice': 'Iced water should read 0°C ±1°C', 'cal-boil': 'Boiling water should read 100°C ±1°C', rinse: 'Dishwasher final rinse 82°C or above'
  };
  for (const [k, v] of Object.entries(want)) assert.equal(app.rule(k), v, k);
});

test('Ireland follows FSAI: 5°C chilled, 70°C reheat, hot hold above 63°C, probes within 0.5°C', () => {
  const L = app.LIMIT_SETS.ie;
  const cases = [
    ['fridge', 5, 'pass'], ['fridge', 5.1, 'fail'], ['chilled-in', 5.1, 'fail'], ['freezer', -18, 'pass'], ['freezer', -17.9, 'fail'],
    ['cook', 75, 'pass'], ['cook', 74.9, 'fail'], ['reheat', 70, 'pass'], ['reheat', 69.9, 'fail'],
    ['hold', 63, 'fail'], ['hold', 63.1, 'pass'], ['cal-ice', 0.5, 'pass'], ['cal-ice', 0.6, 'fail'], ['cal-boil', 99.4, 'fail']
  ];
  for (const [kind, t, want] of cases) assert.equal(app.judge(kind, t, L), want, `ie ${kind} at ${t}°C`);
});

test('Australia follows FSANZ Standard 3.2.2: 5°C cold, 60°C hot, two-stage cooling', () => {
  const L = app.LIMIT_SETS.au;
  const cases = [
    ['fridge', 5, 'pass'], ['fridge', 5.1, 'fail'], ['chilled-in', 5.1, 'fail'], ['hold', 60, 'pass'], ['hold', 59.9, 'fail'],
    ['reheat', 60, 'pass'], ['cook', 75, 'pass'], ['cool', 5, 'pass'], ['cool', 5.1, 'fail'], ['freezer', -16, 'warn']
  ];
  for (const [kind, t, want] of cases) assert.equal(app.judge(kind, t, L), want, `au ${kind} at ${t}°C`);
  assert.equal(JSON.stringify(L.cool), JSON.stringify([{ t: 21, mins: 120 }, { t: 5, mins: 360 }]));
  assert.equal(app.rule('cool', L), '21°C or below within 2 hours, then 5°C or below within 4 more hours');
});

test('a cooling batch keeps the stages it started with', () => {
  const start = Date.now();
  const c = { startTs: start, stages: [{ t: 21, mins: 120 }, { t: 5, mins: 360 }], stage: 0 };
  let i = app.coolInfo(c);
  assert.equal(i.target, 21); assert.equal(i.due, start + 120 * 60000); assert.equal(i.last, false);
  c.stage = 1; i = app.coolInfo(c);
  assert.equal(i.target, 5); assert.equal(i.due, start + 360 * 60000); assert.equal(i.last, true);
  i = app.coolInfo({ startTs: start });
  assert.equal(i.target, 8); assert.equal(i.due, start + 90 * 60000); assert.equal(i.last, true);
});

test('no country set is looser than the UK where its own source is silent, and every set cites a source', () => {
  for (const [id, L] of Object.entries(app.LIMIT_SETS)) {
    assert.ok(L.src.length, id);
    for (const [what, s] of L.src) { assert.ok(what, id); assert.match(s.url, /^https:\/\/(www\.)?(legislation\.gov\.uk|food\.gov\.uk|fsai\.ie|legislation\.gov\.au|foodstandards\.gov\.au)\//, `${id}: ${s.url}`) }
    assert.ok(L.chill.max <= 8 && L.freeze.target <= -18 && L.cook >= 75, `${id} storage and cooking`);
  }
});

test('a set-up file can only name a limit set KC has', () => {
  for (const [v, keep] of [['ie', true], ['au', true], ['xx', false], ['__proto__', false], ['toString', false]]) {
    const j = { settings: { limits: v } };
    app.cleanSetup(j);
    assert.equal('limits' in j.settings, keep, v);
  }
});

test('grill items are judged against their own target', () => {
  assert.equal(app.judgeCook(75, 75), 'pass');
  assert.equal(app.judgeCook(74.9, 75), 'fail');
  assert.equal(app.judgeCook(70, 70), 'pass');
});

test('the built-in SHA-256 matches the standard one', () => {
  const inputs = ['', 'abc', 'Walk-in fridge 3.2°C · Zoë', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'é'.repeat(1000)];
  for (let i = 0; i < 40; i++) inputs.push(randomBytes(i * 7).toString('base64'));
  for (const s of inputs) assert.equal(app.sha256(s), createHash('sha256').update(s, 'utf8').digest('hex'), JSON.stringify(s.slice(0, 20)));
});

test('a seal covers the record but not the fields added after the fact', () => {
  const r = { id: 'a', ts: 1, user: 'Sam', kind: 'temp', temp: 3, result: 'pass' };
  const base = app.canon(r);
  assert.equal(app.canon({ ...r, h: 'x', action: 'Moved food', actionBy: 'Jo', actionTs: 2, void: { by: 'Jo' } }), base, 'unsealed fields');
  assert.equal(app.canon({ result: 'pass', temp: 3, kind: 'temp', user: 'Sam', ts: 1, id: 'a' }), base, 'key order');
  assert.notEqual(app.canon({ ...r, temp: 3.1 }), base, 'a changed reading');
  assert.deepEqual([...app.UNSEALED].sort(), ['action', 'actionBy', 'actionTs', 'h', 'void']);
});

test('a chain of seals shows exactly which record was changed', () => {
  const recs = Array.from({ length: 6 }, (_, i) => ({ id: 'r' + i, ts: i, user: 'Sam', kind: 'temp', temp: i, result: 'pass' }));
  let prev = 'anchor';
  for (const r of recs) { r.h = app.sha256(prev + app.canon(r)); prev = r.h; }
  const verify = list => { let p = 'anchor'; const bad = []; for (const r of list) { if (app.sha256(p + app.canon(r)) !== r.h) bad.push(r.id); p = r.h; } return bad; };
  assert.deepEqual(verify(recs), []);
  recs[3].temp = 9;
  assert.deepEqual(verify(recs), ['r3']);
});

test('escaping makes any text safe inside HTML and attributes', () => {
  assert.equal(app.esc(`<img src=x onerror="a('b')">&`), '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;');
  assert.equal(app.esc(null), '');
  assert.equal(app.esc(0), '0');
});

test('record ids are random, 80 bits, and never repeat', () => {
  const ids = Array.from({ length: 20000 }, app.uid);
  assert.ok(ids.every(x => /^[0-9a-f]{20}$/.test(x)));
  assert.equal(new Set(ids).size, ids.length);
});

test('dates, readings and day keys are formatted the UK way', () => {
  assert.equal(app.dayKey(new Date(2026, 0, 5, 23, 59).getTime()), '2026-01-05');
  assert.equal(app.fmtT(-18), '-18.0°C');
  assert.equal(app.fmtT(''), '');
});

test('a set-up from outside keeps only values the app can use safely', () => {
  const j = { settings: { backup: { url: 'javascript:alert(1)', key: 'k'.repeat(200), every: 'minute' }, orders: { url: 'https://ok.example/o"><x', key: 'z' },
    accent: 'red;background:url(x)', type: 'castle', schedule: { amBy: '09:00', pmBy: 'soon', evil: '10:00' },
    dishes: [{ name: '  Burger  ', allergens: ['Gluten', 'Plutonium'] }, { name: '' }, 'junk'], courses: [{ name: 'Level 2', months: 9999 }] }, suppliers: [{ cutoff: 'noon' }] };
  app.cleanSetup(j);
  const S = j.settings;
  assert.deepEqual({ ...S.backup }, { url: '', key: 'k'.repeat(80), every: 'day' });
  assert.equal(S.orders.url, '');
  assert.equal(S.accent, undefined); assert.equal(S.type, undefined);
  assert.deepEqual(Object.keys(S.schedule), ['amBy']);
  assert.equal(S.dishes.length, 1); assert.equal(S.dishes[0].name, 'Burger'); assert.deepEqual([...S.dishes[0].allergens], ['Gluten']);
  assert.equal(S.courses[0].months, 120);
  assert.equal(j.suppliers[0].cutoff, '20:00');
});

test('every kitchen template is complete', () => {
  for (const [k, t] of Object.entries(app.TEMPLATES)) {
    assert.ok(t.name, k + ' name');
  }
  assert.ok(Object.keys(app.TEMPLATES).length >= 7);
});

test('the receiver keeps formula-like text as text and compares keys fully', () => {
  const { cellSafe, sameKey } = loadReceiver(['cellSafe', 'sameKey']);
  assert.equal(cellSafe('=IMPORTXML("x")'), `'=IMPORTXML("x")`);
  assert.equal(cellSafe('-2+3'), `'-2+3`);
  assert.equal(cellSafe('-18.0°C'), '-18.0°C');
  assert.equal(cellSafe('Walk-in'), 'Walk-in');
  assert.equal(cellSafe(5), 5);
  assert.ok(sameKey('abc', 'abc'));
  assert.ok(!sameKey('abc', 'abd'));
  assert.ok(!sameKey('abc', 'abcd'));
});

test('check and use-by times land right on the days the clocks change (UK)', () => {
  process.env.TZ = 'Europe/London';
  const { hm, dayEnd } = loadApp(['hm', 'dayEnd']);
  const spring = new Date(2026, 2, 29, 12).getTime(), autumn = new Date(2026, 9, 25, 12).getTime();   // clocks forward / back
  for (const day of [spring, autumn]) {
    for (const t of ['07:00', '09:30', '23:30']) {
      const d = new Date(hm(t, day));
      assert.equal(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, t, `${t} on ${new Date(day).toDateString()}`);
    }
  }
  // a 3-day use-by made the Friday before the clocks go back ends on Monday at 23:59, not Tuesday 00:59
  const ub = new Date(dayEnd(3, new Date(2026, 9, 23, 10).getTime()));
  assert.deepEqual([ub.getDate(), ub.getHours(), ub.getMinutes()], [26, 23, 59]);
});
