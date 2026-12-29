/* Run: node --test tests/*.mjs */
import { planted, C, JOBS, ROUNDS, B, BUILD, KIN, SEEDS, seedUrl, packs, packText, toBuy, HOME, homeId, bedText, POTS, PLAN_AT, followsPlan, FRAME } from '../data.js';
import test from 'node:test'; import assert from 'node:assert/strict';
import { sunMm, et0, balance, water, warnings, frostLevel, toDays, local, addDays, gap, ZONES } from '../advice.js';
const plan = { any: true, tender: [], indoors: [], blight: false, covers: false };
const days = (from, n, o = {}) => Array.from({ length: n }, (_, i) => ({ date: addDays(from, i), tmin: 12, tmax: 24, rain: 0, ...o }));
const at = s => Date.parse(s);

test('sunshine matches the FAO-56 example (3 September, 20 S: 32.2 MJ, 13.1 mm)', () => {
  assert.ok(Math.abs(sunMm('2026-09-03', -20) - 13.1) < .15, String(sunMm('2026-09-03', -20)));
});
test('evaporation: near nothing in winter, 3 to 6 mm on a warm July day', () => {
  assert.ok(et0('2027-01-10', -2, 2) < .5); const e = et0('2027-07-10', 13, 25); assert.ok(e > 3 && e < 6, String(e));
});
test('Swedish dates also hold at midnight and at summer time', () => {
  assert.equal(local(at('2027-07-01T22:30:00Z')).date, '2027-07-02'); assert.equal(local(at('2027-01-01T22:30:00Z')).date, '2027-01-01');
  assert.equal(addDays('2027-03-27', 2), '2027-03-29'); assert.equal(gap('2027-10-30', '2027-11-01'), 2);
});
test('dry July days empty the bed, watering refills it, damp halves it', () => {
  const D = days('2027-07-01', 6), end = (z, l) => balance(z, D, l).at(-1).dry;
  assert.ok(end('open', []) > ZONES.open.limit);
  assert.ok(end('open', [{ what: 'watered', at: at('2027-07-06T18:00:00Z') }]) < 1);
  assert.ok(end('open', [{ what: 'damp', at: at('2027-07-06T18:00:00Z') }]) <= ZONES.open.limit * .5 + 1);
});
test('rain counts outdoors only', () => {
  const D = days('2027-07-01', 5, { rain: 8 });
  assert.equal(balance('open', D, []).at(-1).dry, 0); assert.ok(balance('greenhouse', D, []).at(-1).dry > 10);
});
test('advice: now, wait for rain, and ok after watering', () => {
  const now = at('2027-07-06T16:00:00Z'), D = days('2027-07-03', 7);   // about 17 mm dry
  assert.equal(water('open', D, [], now, 4).state, 'now');
  const wet = D.map(d => d.date === '2027-07-07' ? { ...d, rain: 25 } : d);
  assert.equal(water('open', wet, [], now).state, 'wait'); assert.equal(water('greenhouse', wet, [], now).state, 'now');
  assert.notEqual(water('open', D, [{ what: 'watered', at: now - 36e5 }], now).state, 'now');
  assert.equal(water('open', [], [], now).state, 'unknown');
});
test('a forgotten bed never asks for more than twice the limit', () => {
  const D = days('2027-05-10', 62), now = at('2027-07-06T16:00:00Z');
  for (const z in ZONES) assert.ok(water(z, D, [], now, 5).mm <= ZONES[z].limit * 2, z);
});
test('a mild frost tonight does not hide a hard one tomorrow', () => {
  const now = Date.parse('2027-05-20T10:00:00Z'), day = (n, t) => ({ date: addDays('2027-05-20', n), tmin: 5, tmax: 12, rain: 0, night: { t, cloud: 8, wind: 5 } });
  const W = warnings([day(0, 2), day(1, -3)], now, { any: true, tender: ['tomat'], indoors: [], blight: false }).filter(w => w.id === 'frost');
  assert.deepEqual(W.map(w => w.level), ['red', 'amber']);
});
test('rain before the cover went on still counts', () => {
  const now = Date.parse('2027-05-20T14:00:00Z'), D = Array.from({ length: 23 }, (_, i) => ({ date: addDays('2027-05-01', i), tmin: 8, tmax: 17, rain: i < 19 ? 5 : 0 }));
  assert.equal(water('covered', D, [], now, 2).state, 'now');
  assert.equal(water('covered', D, [], now, 2, Date.parse('2027-05-20T08:00:00Z')).state, 'ok');
});
test('frost in the night already under way is shown', () => {
  const day = (n, t) => ({ date: addDays('2027-05-20', n), tmin: 5, tmax: 12, rain: 0, night: { t, cloud: 8, wind: 5 } }), D = [day(-1, -1), day(0, 8)];
  const f = iso => warnings(D, Date.parse(iso), { any: true, tender: ['tomat'], indoors: [], blight: false }).filter(w => w.id === 'frost');
  assert.match(f('2027-05-20T01:00:00Z')[0].title, /^Just nu: frost/); assert.equal(f('2027-05-20T10:00:00Z').length, 0);
});
test('frost levels', () => {
  assert.equal(frostLevel(-1), 'frost'); assert.equal(frostLevel(0), 'frost'); assert.equal(frostLevel(2, 8, 9), 'risk');
  assert.equal(frostLevel(3.5, 1, 1), 'risk'); assert.equal(frostLevel(3.5, 8, 1), null); assert.equal(frostLevel(5, 0, 0), null);
});
test('warnings: frost names the plants, wind and blight follow their limits', () => {
  const now = at('2027-06-02T10:00:00Z'), D = days('2027-06-02', 3).map((d, i) => ({ ...d, tmax: 16, night: { t: i ? 8 : -1, cloud: 0, wind: 1 }, gust: i === 1 ? 22 : 5 }));
  const W = warnings(D, now, { ...plan, tender: ['Tomat', 'Squash'] });
  assert.equal(W[0].level, 'red'); assert.match(W.find(w => w.id === 'frost').text, /Tomat och Squash/); assert.equal(W.find(w => w.id === 'wind').level, 'red');
  const wet = days('2027-07-02', 3, { tmin: 12, wet: 7 });
  assert.ok(warnings(wet, at('2027-07-02T10:00:00Z'), { ...plan, blight: true }).some(w => w.id === 'blight'));
  assert.ok(!warnings(wet, at('2027-07-02T10:00:00Z'), plan).some(w => w.id === 'blight'));
});
test('SMHI data: missing days are filled, missing values skipped, broken parts tolerated', () => {
  const now = at('2027-07-06T10:00:00Z'), step = h => ({ time: new Date(now + h * 36e5).toISOString(), intervalParametersStartTime: new Date(now + (h - 1) * 36e5).toISOString(), data: { air_temperature: 15 + (h % 24) / 4, precipitation_amount_mean: .1, relative_humidity: 95, wind_speed_of_gust: 9999, wind_speed: 2, cloud_area_fraction: 1, precipitation_frozen_part: 0 } });
  const raw = { fc: { timeSeries: Array.from({ length: 60 }, (_, i) => step(i + 1)) }, rain: { value: [{ ref: '2027-07-02', value: '3' }, { ref: '2027-07-05', value: '1' }] }, tmin: { value: [{ ref: '2027-07-02', value: '10' }] }, tmax: null, hour: { value: [{ date: now, value: '0.4' }] } };
  const D = toDays(raw, now); D.slice(1).forEach((d, i) => assert.equal(gap(D[i].date, d.date), 1));
  assert.ok(D.every(d => Number.isFinite(d.tmin) && Number.isFinite(d.tmax) && Number.isFinite(d.rain))); assert.equal(D.find(d => d.date === '2027-07-06').rainSoFar, .4);
  assert.equal(D.find(d => d.date === '2027-07-07').gust, 0); assert.ok(D.find(d => d.date === '2027-07-06').night);
  assert.deepEqual(toDays({}, now), []);
});
test('no frost warning before the first planting is ticked, and none after the tender crops are cleared', () => {
  const now = Date.parse('2027-04-20T10:00:00Z'), D = [{ date: '2027-04-20', tmin: -3, tmax: 8, night: { t: -3, cloud: 0, wind: 1 } }];
  const f = on => { const p = planted(id => on.includes(id)); return warnings(D, now, { blight: false, ...p }).filter(w => w.id === 'frost' || w.id === 'hard'); };
  assert.equal(f([]).length, 0); assert.equal(f(['seeds', 'tom1', 'cov3']).length, 0);
  assert.equal(f(['rad1'])[0].level, 'amber'); assert.equal(f(['squ2'])[0].level, 'red'); assert.equal(f(['squ2', 'frost']).length, 0);
});
test('the lists fit together: known crops, unique ids, keys short enough for the database rules', () => {
  const known = k => !k || ['cover', 'cabin', 'gh', 'tun', 'air'].includes(k) || Object.hasOwn(C, k);
  assert.ok(JOBS.every(j => known(j[6])) && ROUNDS.every(r => known(r[6])) && Object.values(B).every(b => (b.def || []).every(known)));
  assert.equal(new Set(JOBS.map(j => j[0])).size, JOBS.length); assert.ok(JOBS.every(j => ('t-' + j[0]).length <= 40 && j[1] <= j[2]));
  assert.ok(Object.values(C).every(c => c.per ? !c.p && !c.b && c.h : c.p || c.b));
});
test('beds: every bed has its own name, and no old id is left in a text once the names are filled in', () => {
  const beds = Object.keys(B).filter(b => /^B/.test(b)), name = b => B[b].name;
  assert.equal(beds.length, 11); assert.equal(new Set(beds.map(name)).size, 11); assert.equal(new Set(beds.map(b => B[b].s)).size, 11);
  assert.equal(bedText('Rensa B03, B09 och B11. B12 och B2 är inga bäddar', name), 'Rensa Norr 3, Söder 2 och Långbädden. B12 och B2 är inga bäddar');
  const all = JSON.stringify([JOBS, ROUNDS, BUILD]); assert.ok(/B03/.test(all)); assert.ok(!/\bB(0\d|1\d)\b/.test(bedText(all, name)));
});
test('bed names follow the map: numbered from the west, north row above south row', () => {
  const row = r => Object.values(B).filter(b => b.s && new RegExp('^' + r + '\\d').test(b.s)).sort((a, b) => a.s < b.s ? -1 : 1);
  for (const r of ['N', 'S']) { const x = row(r).map(b => b.r[0]); assert.deepEqual(x, [...x].sort((a, b) => a - b)); }
  assert.equal(row('N').length, 4); assert.equal(row('S').length, 6);
  assert.ok(Math.min(...row('N').map(b => b.r[1])) > Math.max(...row('S').filter(b => b.s !== 'S1' && b.s !== 'S2').map(b => b.r[1])));
});
test('the plan: no potatoes or garlic, both kinds of squash, no crop next to itself in time', () => {
  const plan = new Set(Object.values(B).flatMap(b => b.def || []));
  assert.ok(!plan.has('potato') && !plan.has('garlic')); assert.ok(plan.has('squash') && plan.has('wsquash'));
  assert.ok(JOBS.filter(j => /vitlök|potatis/i.test(j[3])).every(j => ['garlic', 'potato'].includes(j[6])));   // no jobs for what grows elsewhere
  assert.ok(C.squash.h[0] < C.wsquash.h[0] && C.squash.h[1] >= C.wsquash.h[0]);                                  // the harvests join up
  assert.ok(Object.keys(KIN).every(k => Object.hasOwn(C, k)));
});
test('frost: planted winter squash is protected like summer squash', () => {
  assert.deepEqual(planted(id => id === 'wsq2'), { any: true, tender: ['wsquash'], indoors: [], tunnel: [] });
});
test('greenhouse jobs come in an order that works: measure, light, materials, build, before the plants move in', () => {
  const j = id => JOBS.find(x => x[0] === id), last = id => j(id)[2];
  assert.equal(JOBS.filter(x => x[6] === 'gh').length, 10);
  assert.ok(j('clean')[1] <= j('gh2')[1] && last('gh2') <= last('gh3') && last('gh3') <= last('gh4'));
  assert.ok(last('gh4') <= last('tom4') && last('gh5') <= last('tom4') && j('tom4')[1] >= last('gh4'));
});
test('lamp stand: the cut list fits the size on the drawing and the wood on the shopping list', async () => {
  const h = (await import('node:fs')).readFileSync(new URL('../index.html', import.meta.url), 'utf8'), n = r => Number(h.match(r)[1]);
  const leg = n(/4 ben, (\d+) cm/), bar = n(/1 stång upptill, (\d+) cm/), brace = n(/2 tvärslåar, (\d+) cm/), rail = n(/2 långa reglar nertill, (\d+) cm/), wide = n(/>(\d+) cm bred</), high = n(/>(\d+) cm hög</);
  assert.ok(Math.abs(Math.hypot(high, wide / 2) - leg) < 1); assert.ok(Math.abs(wide * (1 - 15 / high) - brace) <= 3);   // brace 15 cm up
  for (const cut of [[leg, leg], [leg, leg], [bar, rail, brace], [rail, brace]]) assert.ok(cut.reduce((a, b) => a + b) + cut.length * .5 <= 240);
});
test('seeds: every planned annual has a basic variety, nothing twice, none for what grows elsewhere', () => {
  const plan = new Set(Object.values(B).flatMap(b => b.def || [])), base = new Set(SEEDS.filter(s => s[6]).map(s => s[0]));
  for (const k of plan) if (!C[k].per && k !== 'onion') assert.ok(base.has(k) || HOME.some(h => h[0] === k), k);                       // onion is bought as sets
  assert.equal(new Set(SEEDS.map(s => s[1])).size, SEEDS.length); assert.equal(new Set(SEEDS.map(s => s[2])).size, SEEDS.length);
  for (const s of SEEDS) { assert.ok(Object.hasOwn(C, s[0]) && !['potato', 'garlic'].includes(s[0]), s[2]); assert.match(seedUrl(s[1]), /^https:\/\/www\.runabergsfroer\.se\/\?p=\d+$/); assert.ok(s[3] > 0 && s[4] && s[5]); assert.ok(!Object.values(B).some(b => b.name && s[5].includes(b.name)), s[2]); }   // bed ids, so a renamed bed is right
});
test('seeds: each variety is ready before its harvest ends when sown or planted at the start of its season', () => {
  const flat = x => !x ? [] : Array.isArray(x[0]) ? x : [x], span = { wsalad: 1 };                       // winter salad stands into the next year
  for (const s of SEEDS) if (!span[s[0]]) { const c = C[s[0]], start = Math.min(...flat(c.p).concat(flat(c.b)).map(a => a[0])), end = Math.max(...flat(c.h).map(a => a[1])); assert.ok(start + s[3] / 30.5 < end, `${s[2]}: ${start + s[3] / 30.5} > ${end}`); }
});
test('bed names people type are escaped wherever they are put into the page', async () => {
  const a = (await import('node:fs')).readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const m of a.matchAll(/.{0,75}\.map\(place\)/g)) assert.match(m[0], /esc\(list\(/, m[0]);
  assert.ok(!/bedText\([^)]*, bed\)/.test(a.split('\n').filter(l => /innerHTML|=> `/.test(l)).join('\n')));
});
test('seed box: ticks lower what is left to buy, own packets are read back, odd data is harmless', () => {
  const base = SEEDS.filter(s => s[6]), v = x => ({ v: x });
  assert.equal(toBuy({}).length, base.length); assert.equal(toBuy({ ['seed-' + base[0][1]]: v(true) }).length, base.length - 1); assert.equal(toBuy({ ['seed-' + base[0][1]]: v(false) }).length, base.length);
  assert.deepEqual(packs({ 'pack-a': v(packText('carrot', '2028', 'Nantes | tidig')), 'pack-b': v(''), 'pack-c': v(packText('', '', 'Dill')), 'todo-x': v('carrot|2028|nej') }),
    [{ id: 'a', crop: 'carrot', year: 2028, name: 'Nantes | tidig' }, { id: 'c', crop: '', year: 0, name: 'Dill' }]);
  assert.deepEqual(packs({ 'pack-d': v(true), 'pack-e': null, 'pack-f': v('__proto__|<b>|X') }), [{ id: 'f', crop: '', year: 0, name: 'X' }]);
});
test('packets at home: known crops, 51 of them, survive saving, and the shopping list skips nothing that is missing', () => {
  assert.equal(HOME.length, 51); assert.equal(new Set(HOME.map(h => h[1])).size, 51);
  assert.ok(HOME.every(h => (h[0] === '' || Object.hasOwn(C, h[0])) && h[1].length <= 60 && !h[1].includes('|')));
  const kv = Object.fromEntries(HOME.map(([c, n], i) => [homeId(i), { v: packText(c, '', n) }]));
  assert.deepEqual(packs(kv).map(p => [p.crop, p.name]), HOME); assert.equal(toBuy({}).length, 1);
  for (const s of SEEDS.filter(s => [397, 670, 694, 243, 38, 733, 360, 981].includes(s[1]))) assert.ok(!s[6] && HOME.some(h => h[0] === s[0]), s[2]);
});
test('mixed beds: fillers are in the plan of their bed, sweet pea is kept from the peas, tender basil gets frost warnings', () => {
  for (const [id, b] of Object.entries(B)) for (const k of b.edge || []) assert.ok(b.def.includes(k), id);
  for (const b of Object.values(B)) if (b.def) assert.ok(b.def.length <= 6 && b.def.some(k => !C[k].edge));
  assert.match(C.peas.care.join(), /luktärt/i); assert.match(B.B10.note, /Ingen luktärt/); assert.deepEqual(planted(id => id === 'bas2').tender, ['basil']);
});
test('fixed bed: Långbädden holds strawberries and bushes, and a suggested perennial is not counted twice', async () => {
  assert.deepEqual(B.B11.def, ['straw', 'bushes']); assert.ok(!B.runt.def.includes('bushes'));
  const a = (await import('node:fs')).readFileSync(new URL('../app.js', import.meta.url), 'utf8'), line = a.match(/const suggested = b => (.*);/)[1];
  const suggested = new Function('b', 'crops', 'B', 'C', 'return ' + line);
  assert.deepEqual(suggested('B11', () => ['bushes', 'straw', 'mint'], B, C).sort(), ['bushes', 'mint', 'straw']);
});
test('season picture: twelve different pictures, seeds first, harvest in autumn, nothing broken in them', async () => {
  const { scene } = await import('../scene.js'), all = [...Array(12).keys()].map(scene);
  for (const s of all) { assert.match(s, /^<svg .*<\/svg>$/s); assert.ok(!/NaN|undefined|null|false|true/.test(s)); }
  assert.equal(new Set(all).size, 12); assert.match(all[0], /Fröna väntar/); assert.ok(/#ead9b5/.test(all[0]) && !/#ead9b5/.test(all[7]) && /#e2701c/.test(all[8]) && !/#e2701c/.test(all[4]));
});
test('offline copy: every file the page loads is in the list', async () => {
  const fs = await import('node:fs'), read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), sw = read('sw.js');
  for (const [, f] of read('app.js').matchAll(/from '\.\/([\w.]+)'/g)) assert.ok(sw.includes(`'./${f}'`), f);
});
test('salad bed: Söder 3 is sown in parts, and every job that plants something is known to the frost warnings', () => {
  assert.deepEqual(B.B05.def, ['lettuce', 'spen', 'spinach']); const ids = new Set(JOBS.map(j => j[0]));
  for (const id of ['sal1', 'let2', 'spe2', 'aub1', 'aub2']) assert.ok(ids.has(id), id);
  assert.deepEqual(planted(id => id === 'aub2'), { any: true, tender: ['aub'], indoors: ['aub'], tunnel: [] }); assert.equal(planted(id => id === 'sal1').any, true);
});
test('leftover packets: every vegetable packet at home has a place, pots get frost warnings, second crops wait for the peas', () => {
  const plan = new Set(Object.values(B).flatMap(b => b.def || [])), none = HOME.filter(h => !plan.has(h[0])).map(h => h[1]);
  assert.deepEqual(none, ['Kalibos, spetskål', 'Rucola', 'Senapssallad', 'Rödklöver, gröngödsling', 'Vitklöver, gröngödsling']);   // named in the bed notes or a job
  const text = Object.values(B).map(b => b.note || '').join() + POTS.map(p => p.t).join() + JOBS.map(j => j[4]).join(); for (const w of ['Kalibos', 'rucola', 'senapssallad', 'rödklöver', 'Vitklöver', 'Duo', 'Yellow Pearshaped', 'Lerchenzungen', 'Kader']) assert.ok(text.includes(w), w);
  assert.deepEqual(planted(id => id === 'pot4'), { any: true, tender: ['tomato'], indoors: [], tunnel: [] });
  assert.ok(C.fennel.p[0] >= C.peas.h[0] && B.B10.def.length <= 6); assert.equal(new Set(JOBS.map(j => j[0])).size, JOBS.length);
  assert.equal(packs({ 'pack-h21': { v: '||Preludio F1, fänkål' } })[0].crop, 'fennel');                                               // saved before fennel was a crop
});
test('sowing jobs match the beds: chard goes to Söder 3, all four tomatoes are sown', () => {
  const tip = id => JOBS.find(j => j[0] === id)[4]; assert.ok(B.B05.def.includes('spinach')); assert.match(tip('spi1'), /B05/);
  for (const w of ['Palava', 'Tigerella', 'Duo', 'Yellow Pearshaped']) assert.ok(tip('tom1').includes(w), w);
});
test('20 chilies fit in Söder 2, are sown with a margin, and fit under the lamp', () => {
  const [w, s, e, nn] = B.B09.r, W = (e - w) * 100 - 10, L = (nn - s) * 100 - 10;                       // inner size, 5 cm boards
  assert.ok(Math.floor(W / 35) >= 3 && Math.floor(L / 35) >= 7);                                        // rows of 7, 6 and 7
  const sum = x => [...x.matchAll(/(\d+) (Bulgarian Carrot|Aji Blanco Cristal|Hot Lemon|Anaheim)/g)].reduce((a, m) => a + +m[1], 0);
  assert.equal(sum(B.B09.note), 20); assert.equal(sum(JOBS.find(j => j[0] === 'chi')[4]), 28); assert.ok(Math.floor(60 / 11) ** 2 >= 20);
});
test('the greenhouse is an extra: every packet but the aubergine has a place without it', () => {
  const plan = new Set(Object.values(B).filter(b => !b.extra).flatMap(b => b.def || []));
  assert.deepEqual([...new Set(HOME.map(h => h[0]).filter(k => k && !plan.has(k)))], ['aub']); assert.ok(B.greenhouse.extra && !B.greenhouse.def.includes('chili'));
  for (const id of ['chi4', 'ws2', 'bas2']) assert.match(JOBS.find(j => j[0] === id).join(), /B09/);
});
test('chili under the lid: cold night says close the lid', () => {
  const day = (n, t) => ({ date: addDays('2027-05-20', n), tmin: 5, tmax: 12, rain: 0, night: { t, cloud: 8, wind: 5 } });
  const p = planted(id => id === 'chi4'); assert.deepEqual(p, { any: true, tender: ['chili'], indoors: [], tunnel: ['chili'] });
  const W = warnings([day(0, 7)], Date.parse('2027-05-20T10:00:00Z'), { ...plan, tunnel: ['chili'], lidded: true }); assert.match(W.find(w => w.id === 'cold').text, /Stäng locket över chili/);
});
test('an old saved suggestion follows the new plan, an own choice does not', () => {
  assert.ok(followsPlan('B09', { v: 'spinach,beetroot', at: PLAN_AT - 1 })); assert.ok(!followsPlan('B09', { v: 'spinach,beetroot', at: PLAN_AT + 1 })); assert.ok(!followsPlan('B09', { v: 'tomato', at: 1 })); assert.ok(!followsPlan('B02', { v: 'beans', at: 1 }));
  for (const b of Object.values(B)) for (const w of b.was || []) assert.ok(w.split(',').every(k => Object.hasOwn(C, k)));
});
test('pot places: inside the fence, clear of beds, greenhouse, box and bridge', () => {
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], taken = [...Object.values(B).filter(b => b.r).map(b => b.r), [8.9, 6.05, 9.7, 7.35], [5.3, 3, 6.3, 4.1]];
  for (const p of POTS) { assert.ok(p.r[0] >= FRAME.x && p.r[1] >= FRAME.y && p.r[2] <= FRAME.x + FRAME.w && p.r[3] <= FRAME.y + FRAME.h, p.n); for (const r of taken) assert.ok(!hit(p.r, r), p.n); assert.ok(p.k.every(k => B.krukor.def.includes(k))); }
  assert.deepEqual([...POTS.flatMap(p => p.k)].sort(), [...B.krukor.def].sort());
});
test('pots at the east fence leave the path they promise', () => { const p = POTS.find(p => p.n === 'Östra staketet'); assert.match(p.t, /80 cm gång/); assert.ok(p.r[0] - Math.max(B.B04.r[2], B.B08.r[2]) >= .8); });
test('outdoor tomatoes are sown about 8 to 12 weeks before 1 to 15 June, after the chili', () => {
  const [a, b] = C.tomato.i, j = JOBS.find(x => x[0] === 'tom1'), out = JOBS.find(x => x[0] === 'pot4'); assert.equal(j[5], '25 mars till 7 april'); assert.equal(out[5], '1 till 15 juni');
  assert.deepEqual([Math.floor(a), Math.floor(b)], [j[1], j[2]]); assert.ok(a > C.chili.i[1]);
});
test('no tunnels: chili goes out 5 to 15 June, fleece below 7 degrees', () => {
  const j = id => JOBS.find(x => x[0] === id); assert.equal(j('chi4')[5], '5 till 15 juni'); assert.equal(j('chi')[5], '10 feb till 1 mars');
  for (const [id, w] of [['chi', C.chili.i], ['chi4', C.chili.p]]) assert.deepEqual([Math.floor(w[0]), Math.floor(w[1])], [j(id)[1], j(id)[2]]);
  const day = (n, t) => ({ date: addDays('2027-05-20', n), tmin: 5, tmax: 12, rain: 0, night: { t, cloud: 8, wind: 5 } });
  const W = t => warnings([{ ...day(0, 7), night: { ...day(0, 7).night, t } }], Date.parse('2027-05-20T10:00:00Z'), { ...plan, tunnel: ['chili'], vent: false }).find(w => w.id === 'cold');
  assert.match(W(6.5).text, /fiberduk över chili/); assert.equal(W(8), undefined);
});
test('nothing in the plan needs a tunnel unless one is chosen', () => {
  const L = [...JOBS.filter(j => j[6] !== 'tun').map(j => [j[0], j.join()]), ...Object.entries(B).map(([k, b]) => [k, b.note || '']), ...Object.entries(C).map(([k, c]) => [k, (c.care || []).join()])];
  for (const [k, t] of L) if (k !== 'lamp2') assert.doesNotMatch(t, /\block(et|en)?\b|tunneln/i, k);
  assert.deepEqual(JOBS.filter(j => j[6] === 'tun').map(j => j[0]).sort(), ['bld', 'cov1', 'cov3', 'cov5', 'film', 'night', 'tape']);
});
