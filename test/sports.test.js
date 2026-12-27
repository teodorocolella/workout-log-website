import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import vm from 'node:vm';
const ctx = { window: {} }; vm.runInNewContext(readFileSync(new URL('../public/sports.js', import.meta.url), 'utf8'), ctx); const s = ctx.window.sports, plain = x => JSON.parse(JSON.stringify(x));
const id = v => v, F = { n1: (v, d = 1) => String(+(+v).toFixed(d)), dur: m => Math.round(m) + ' min', di: id, dun: () => 'km', wt: id, wu: () => 'kg', el: id, eu: () => 'm', su: () => 'km/h', rate: w => w.dist / (s.base(w) / 60), rateText: (a, v) => v + '', low: a => a.toLowerCase(), pace: String, tod: { am: 'Morning', pm: 'Afternoon' }, today: '2026-03-01', days: (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5), when: d => 'on ' + d, weekday: d => (new Date(d).getUTCDay() + 6) % 7, dayName: i => 'Day' + i };
const w = (act, date, x, e = {}) => ({ act, date, x, mins: 60, effort: 6, feel: 3, dist: 0, tod: '', ...e }), day = n => new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);
test('offers the boxes that fit the session', () => {
  const k = (a, t) => s.fields(a, t).map(f => f.k);
  assert.ok(k('Basketball', 'Full game').includes('pts')); assert.ok(!k('Basketball', 'Shooting around').includes('pts')); assert.ok(k('Basketball', 'Shooting around').includes('three')); assert.ok(k('Basketball', 'Pickup').includes('games')); assert.ok(!k('Basketball', 'Pickup').includes('result'));
  for (const f of ['runs', 'moving', 'vert', 'top']) assert.ok(k('Skiing', 'Resort day').includes(f)); assert.ok(k('Golf', 'Driving range').includes('balls')); assert.ok(!k('Golf', 'Driving range').includes('strokes'));
});
test('cleans and checks what is saved', () => {
  assert.deepEqual(plain(s.clean('Basketball', { type: 'Pickup', pts: '12', junk: 1, court: 'Moon', three: -2, place: ' Gym ' })), { type: 'Pickup', pts: 12, place: 'Gym' });
  assert.deepEqual(plain(s.clean('Basketball', { type: 'Shooting around', pts: 12, three: 0, threeA: 9 }, 1)), { type: 'Shooting around', three: 0, threeA: 9 });
  assert.match(s.check('Basketball', { type: 'Pickup', three: 5, threeA: 3 }, 60), /can’t be more/); assert.match(s.check('Skiing', { type: 'Resort day', moving: 90 }, 60), /longer/); assert.match(s.check('Basketball', { type: 'Pickup', pts: -1 }, 60), /negative/); assert.equal(s.check('Skiing', { type: 'Resort day', moving: 50 }, 60), '');
  assert.deepEqual(plain(s.clean('Nope', null)), {}); assert.equal(s.poolKm({ laps: 40, pool: '25 m' }), 1);
  assert.deepEqual(plain(s.carry('Basketball', { type: 'Full game', result: 'Won', pts: 20, court: 'Indoor' })), { type: 'Full game', court: 'Indoor' });
});
test('sums up a session', () => {
  assert.equal(s.line(w('Basketball', day(0), { type: 'Full game', result: 'Won', us: 21, them: 18, pts: 14, ast: 1, three: 2, threeA: 5 }), F), 'Won 21–18 · 14 points · 1 assist · threes 2/5 (40%)');
  assert.match(s.line(w('Golf', day(0), { type: '18 holes', strokes: 85, par: 72 }), F), /^13 over par/); assert.equal(s.line(w('Other', day(0), {}), F), '');
});
test('pools percentages and counts records', () => {
  const m = s.metrics('Basketball', F).find(m => m.id === 'three%'), l = [w('Basketball', day(0), { three: 1, threeA: 1 }), w('Basketball', day(1), { three: 0, threeA: 9 })]; assert.equal(s.avg(m, l), 10);
  assert.deepEqual(plain(s.record([w('Basketball', day(0), { result: 'Won' }), w('Basketball', day(1), { games: 3, gamesA: 5 }), w('Basketball', day(2), { result: 'Drew' })])), { w: 4, l: 2, d: 1, n: 7 });
});
test('finds what stands out, and stays quiet without enough data', () => {
  const T = l => s.insights(l, l[0].act, F).map(i => i.t); assert.ok(!T([w('Basketball', day(0), { type: 'Full game', result: 'Won', pts: 9 })]).length);
  const l = []; for (let i = 0; i < 12; i++) l.push(w('Basketball', day(i * 5), { type: 'Full game', court: i % 2 ? 'Indoor' : 'Outdoor', result: i % 2 ? 'Won' : 'Lost', pts: i < 6 ? 8 : 16, tov: i < 6 ? 6 : 2 })); const t = T(l);
  assert.ok(t.includes('Points up')); assert.ok(t.includes('Turnovers down')); assert.ok(t.includes('You win more: Indoor'));
  const p = []; for (let i = 0; i < 8; i++) { if (i % 2) p.push(w('Basketball', day(i * 10 - 2), { type: 'Practice' })); p.push(w('Basketball', day(i * 10), { type: 'Full game', result: i % 2 ? 'Won' : 'Lost' })); } assert.ok(T(p).includes('Practice goes with winning'));
  assert.ok(T([w('Skiing', day(0), { runs: 20, vert: 5000, moving: 40 }), w('Skiing', day(1), { runs: 20, vert: 5000, moving: 20 })]).some(x => /Everests/.test(x)));
});
test('every activity can be described without errors', () => {
  for (const a in s.S) for (const t of [undefined, ...s.spec(a).t.map(t => t[0])]) { const x = { type: t }; for (const f of s.fields(a, t)) { x[f.k] = f.t === 'pick' ? f.o[0] : f.t === 'text' ? 'abc' : 3; if (f.t === 'pair') x[f.k + 'A'] = 5; }
    const l = Array.from({ length: 8 }, (_, i) => w(a, day(i * 3), s.clean(a, x, 1), { dist: 5 })); assert.equal(s.check(a, l[0].x, 60), '', a); for (const v of [s.line(l[0], F), ...s.metrics(a, F).flatMap(m => m.get(l[0]) === null ? [] : [m.fmt(m.get(l[0]))]), ...s.insights(l, a, F).flatMap(i => [i.t, i.d])]) assert.ok(!/NaN|undefined|null|Infinity/.test(v), `${a} ${t}: ${v}`); }
});
