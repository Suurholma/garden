/* The page: draws the tabs and handles taps. Data comes from store.js, weather rules from advice.js, crops and jobs from data.js. */
import { firebaseConfig } from './config.js';
import { openLocal, openShared, openWaiting, readLocal, LOCAL } from './store.js';
import { URLS, ZONES, toDays, water, warnings, local, addDays, gap } from './advice.js';
import { MN, d, C, B, FRAME, JOBS, KEY, ROUNDS, BUILD, TB, MF } from './data.js';

const $ = i => document.getElementById(i), YEAR = 2027;
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const read = (k, z) => { try { return JSON.parse(localStorage.getItem(k)) ?? z; } catch { return z; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or blocked: the page still works */ } };

/* ---------- what this phone remembers for itself ---------- */
const ui = Object.assign({ tab: 'today', m: null, bed: 'greenhouse', name: '', code: '' }, read('garden-ui', {}), { m: null });
const keep = () => write('garden-ui', ui);
let data = readLocal(), store = null, state = 'local', wx = read('garden-weather', null), days = [], wxFail = false;

/* ---------- small helpers ---------- */
const get = (k, z) => data.kv[k]?.v ?? z;
const put = (k, v) => store?.set(k, v, ui.name || 'Someone');
const entries = type => Object.entries(data.log).filter(([, e]) => e && e.type === type && Number.isFinite(e.at)).map(([id, e]) => ({ id, ...e })).sort((a, b) => b.at - a.at);
const crops = b => { const v = get('crop-' + b); return typeof v === 'string' ? v.split(',').filter(x => Object.hasOwn(C, x)) : B[b].def || []; };
const used = () => new Set(Object.keys(B).flatMap(crops));
const covered = b => get('cov-' + b, false) === true;
/** Position in the garden year: 0 is 1 January 2027, 11.9 is late December. Negative before that. */
const pos = (ms = Date.now()) => { const [y, m, dd] = local(ms).date.split('-').map(Number); return (y - YEAR) * 12 + d(m, dd); };
const planMonth = () => Math.max(0, Math.min(11, Math.floor(pos())));
const flat = x => x ? (Array.isArray(x[0]) ? x : [x]) : [];
/** Is this crop in the soil outside its seed pots, according to the plan? later: months to wait after planting. */
const growing = (k, p = pos(), later = 0) => { const a = [...flat(C[k].b), ...flat(C[k].p)].map(x => x[0]), h = flat(C[k].h).map(x => x[1]); return a.length && p >= Math.min(...a) + later && p <= (h.length ? Math.max(...h) : 12); };
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0] || '';
const cm = b => B[b].in || [(B[b].r[2] - B[b].r[0]) * 100 - 10, (B[b].r[3] - B[b].r[1]) * 100 - 10];
const clock = ms => new Date(ms).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Stockholm' });
function ago(ms) {
  const n = gap(local(ms).date, local(Date.now()).date);
  return n <= 0 ? 'today ' + clock(ms) : n === 1 ? 'yesterday ' + clock(ms) : n < 14 ? n + ' days ago' : new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

/* ---------- Today ---------- */
const TENDER = ['tomato', 'chili', 'squash', 'beans', 'cucumber', 'potato'], WARM = ['tomato', 'chili', 'cucumber'];
const beds = Object.keys(B).filter(b => b !== 'greenhouse');
function plan() {
  const out = k => beds.some(b => crops(b).includes(k)) && growing(k, pos(), k === 'potato' ? .7 : 0), p = pos();
  return {
    tender: TENDER.filter(out).map(k => C[k].n.toLowerCase()),
    indoors: WARM.filter(k => crops('greenhouse').includes(k) && growing(k)).map(k => C[k].n.toLowerCase()),
    blight: ['potato', 'tomato'].some(out), seedlings: p >= d(4, 25) && p <= d(6, 7)
  };
}
/** The places that have something growing now, with their size. */
function places() {
  const grown = b => crops(b).some(k => growing(k)), L = [];
  const area = a => a.reduce((s, b) => { const [w, l] = cm(b); return s + w * l / 1e4; }, 0);
  if (grown('greenhouse')) L.push({ id: 'greenhouse', rule: get('gh-pots', false) === true ? 'pots' : 'greenhouse', n: 'Greenhouse', area: 0, sub: list(crops('greenhouse').filter(k => growing(k)).map(k => C[k].n)) });
  const cov = beds.filter(b => grown(b) && covered(b)), open = beds.filter(b => grown(b) && !covered(b));
  if (cov.length) L.push({ id: 'covered', rule: 'covered', cov, n: 'Covered beds', area: area(cov), sub: list(cov) + '. Rain can\'t reach.' });
  if (open.length) L.push({ id: 'open', rule: 'open', n: 'Open beds', area: area(open), sub: list(open) });
  return L;
}
const STATE = { now: 'Water', wait: 'Wait', soon: 'Soon', ok: 'Fine', unknown: 'Check' };
const byWho = e => `${ago(e.at)} by ${esc(e.by)}`;

function drawToday() {
  const now = Date.now(), t = local(now), old = wx && Math.abs(now - wx.at) > 6 * 36e5;
  days = wx ? toDays(wx.raw, now) : [];
  $('title').textContent = 'Today';
  $('who').textContent = new Date(now).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  /* warnings */
  const W = days.length ? warnings(days, now, plan()) : [];
  $('warn').innerHTML = W.map(w => `<div class="al ${w.level}"><b>${esc(w.title)}</b><span>${esc(w.text)}</span></div>`).join('')
    + (!wx ? `<p class="sub">${wxFail ? 'No weather right now. The rest works as usual.' : 'Getting the weather from SMHI.'}</p>` : old ? `<p class="sub">Weather from ${ago(wx.at)}. No newer data yet.</p>` : '');
  /* visits */
  const here = entries('visit').filter(e => e.what === t.date), mine = here.find(e => e.by === ui.name);
  $('visit').innerHTML = `<button class="plain" id="going" aria-pressed="${!!mine}">${mine ? 'I am going today' : 'Going today?'}</button><span>${here.filter(e => e !== mine).map(e => `${esc(e.by)} is going today.`).join(' ')}</span>`;
  /* watering */
  const P = places(), log = entries('water');
  $('water').innerHTML = P.map(p => {
    const seen = z => log.filter(e => e.what === z || e.what === z + '-damp').map(e => ({ what: e.what === z ? 'watered' : 'damp', at: e.at, by: e.by }));
    const L = seen(p.id);
    /* covered beds: count rain and watering from before the cover went on, and go by the driest bed */
    const r = p.cov ? p.cov.map(b => { const at = data.kv['cov-' + b]?.at || 0; return water(p.rule, days, [...L, ...seen('open').filter(e => e.at < at)], now, p.area, at); }).sort((a, b) => (b.dry || 0) - (a.dry || 0))[0] : water(p.rule, days, L, now, p.area), last = L.find(e => e.what === 'watered'), damp = L.find(e => e.what === 'damp');
    return `<div class="panel wz ${r.state}"><div class="wh"><h3>${p.n}</h3><span class="pill">${STATE[r.state]}</span></div><p class="sub">${esc(p.sub)}</p><p>${r.text}</p>
      <p class="sub">${last ? 'Watered ' + byWho(last) + '.' : 'No watering logged yet.'}${damp && (!last || damp.at > last.at) ? ' Still damp ' + byWho(damp) + '.' : ''}</p>
      <div class="two2"><button class="go" data-w="${p.id}">Watered</button><button class="plain" data-w="${p.id}-damp">Still damp</button></div></div>`;
  }).join('') || '<p class="sub">Nothing is growing outdoors or in the greenhouse yet, according to the plan. Watering advice starts when the first crops go in.</p>';
  $('wnote').hidden = !P.length;
  /* repeating checks */
  const m = planMonth(), live = pos() >= 0 && pos() < 12, u = used(), R = entries('round');
  const X = live ? ROUNDS.filter(r => m >= r[3] && m <= r[4] && (!r[6] || u.has(r[6]))).map(r => { const e = R.find(x => x.what === r[0]); return { r, e, due: e ? r[5] - gap(local(e.at).date, t.date) : 0 }; }).sort((a, b) => a.due - b.due) : [];
  $('rounds').hidden = !X.length;
  $('roundlist').innerHTML = X.map(({ r, e, due }) => `<li class="rd ${due <= 0 ? '' : 'ok'}"><span><b>${r[1]}</b><span class="tip">${e ? 'Done ' + byWho(e) + '.' : r[2]}</span></span><button class="plain" data-r="${r[0]}">${due <= 0 ? 'Done' : 'Again'}</button></li>`).join('');
  /* next jobs */
  const J = JOBS.filter(j => m >= j[1] && m <= j[2] && tagOn(j[6], u) && !get('t-' + j[0])).sort((a, b) => a[2] - b[2]).slice(0, 3);
  $('nextjobs').innerHTML = J.map(jobRow).join('') || '<li class="rd"><span>All jobs for this month are done.</span></li>';
  /* forecast */
  $('fc').innerHTML = days.filter(x => x.date >= t.date).slice(0, 5).map(x => `<div><b>${x.date === t.date ? 'Today' : new Date(x.date + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}</b><span>${Math.round(x.tmax)}°</span><span class="lo">night ${x.night ? Math.round(x.night.t) + '°' : '-'}</span><span class="mm">${Math.round(x.rain * 10) / 10} mm</span></div>`).join('');
  /* latest */
  const zone = w => ({ greenhouse: 'the greenhouse', covered: 'the covered beds', open: 'the open beds' })[w.replace('-damp', '')] || 'a bed';
  const say = e => e.type === 'water' ? (e.what.endsWith('-damp') ? `found ${zone(e.what)} still damp` : `watered ${zone(e.what)}`) : e.type === 'round' ? `did: ${(ROUNDS.find(r => r[0] === e.what)?.[1] || 'a check').toLowerCase()}` : e.type === 'kg' ? `picked ${+e.n} kg ${Object.hasOwn(C, e.what) ? C[e.what].n.toLowerCase() : ''}` : 'planned a visit';
  const ticks = Object.entries(data.kv).filter(([k, x]) => k.startsWith('t-') && x?.v === true && x.at).map(([k, x]) => ({ at: x.at, by: x.by, job: JOBS.find(j => j[0] === k.slice(2)) })).filter(x => x.job);
  const all = [...['water', 'round', 'kg', 'visit'].flatMap(entries), ...ticks].sort((a, b) => b.at - a.at).slice(0, 8);
  $('latest').innerHTML = all.map(e => `<li class="rd"><span>${esc(e.by)} ${e.job ? 'ticked: ' + e.job[3].toLowerCase() : esc(say(e))}<span class="tip">${ago(e.at)}</span></span>${e.id ? `<button class="plain" data-x="${esc(e.id)}" aria-label="Remove this entry">Remove</button>` : ''}</li>`).join('') || '<li class="rd"><span class="sub">Nothing yet.</span></li>';
}

/* ---------- Month ---------- */
const TAG = { cover: 'B03' };
const tagOn = (k, u) => !k || k === 'cover' || u.has(k);
const jobRow = ([id, , , t, tip, when, crop]) => {
  const x = data.kv['t-' + id], on = x?.v === true;
  return `<li><label><input type="checkbox" id="t-${id}" ${on ? 'checked' : ''}><span>${when ? `<span class="when">${when}</span>` : ''}${crop ? `<span class="tag">${TAG[crop] || C[crop].n}</span>` : ''}<b>${t}</b>${on ? `<span class="by">${byWho(x)}</span>` : ''}${tip ? `<span class="tip">${tip}</span>` : ''}</span></label></li>`;
};
function drawMonth() {
  const u = used(), L = JOBS.filter(j => ui.m >= j[1] && ui.m <= j[2] && tagOn(j[6], u)), n = L.filter(j => get('t-' + j[0]) === true).length;
  $('title').textContent = MN[ui.m]; $('who').textContent = `${n} of ${L.length} jobs done`;
  $('pips').innerHTML = MN.map((x, i) => `<button data-m="${i}" aria-label="${x}" ${i === ui.m ? 'aria-current="true"' : ''}>${x.slice(0, 3)}</button>`).join('');
  $('keyline').textContent = KEY[ui.m]; $('jobs').innerHTML = L.map(jobRow).join('');
  const late = JOBS.filter(j => j[2] < planMonth() && ui.m === planMonth() && tagOn(j[6], u) && !get('t-' + j[0]));
  $('late').innerHTML = late.length ? `<details class="crop"><summary>Not ticked from earlier months (${late.length})</summary><ul class="ck">${late.map(jobRow).join('')}</ul></details>` : '';
  $('prev').disabled = !ui.m; $('next').disabled = ui.m === 11; $('next').textContent = ui.m < 11 ? 'Next: ' + MN[ui.m + 1] : 'End of the year';
}

/* ---------- Beds ---------- */
function fit(b, k, share) { const [w, l] = cm(b).slice().sort((a, c) => a - c), c = C[k]; return Math.max(1, Math.floor(w / c.row + .15)) * Math.max(1, Math.floor(l / share / c.sp + .15)); }
function drawBeds() {
  const F = FRAME, at = ([w, a, e, n]) => `left:${(w - F.x) / F.w * 100}%;bottom:${(a - F.y) / F.h * 100}%;width:${(e - w) / F.w * 100}%;height:${(n - a) / F.h * 100}%`;
  $('title').textContent = 'Beds'; $('who').textContent = 'Tap a bed to change it';
  $('map').innerHTML = Object.entries(B).map(([id, b]) => {
    const c = crops(id), a = c.map(k => C[k].c), bg = a.length > 1 ? `linear-gradient(90deg,${a.map((x, i) => `${x} ${i / a.length * 100}% ${(i + 1) / a.length * 100}%`).join(',')})` : a[0] || '';
    return `<button data-b="${id}" class="${b.in ? 'gh ' : ''}${covered(id) ? 't ' : ''}${a.length > 1 ? 'two' : ''}" aria-pressed="${id === ui.bed}" aria-label="${b.n || id}: ${c.map(k => C[k].n).join(' and ') || 'free'}" style="${at(b.r)};${bg ? '--c:' + bg : ''};--k:${c.length === 1 && C[c[0]].k || '#fff'}">${b.n ? 'Green&shy;house' : id}</button>`;
  }).join('') + `<span class="per" style="${at([7.4, 1.4, 8.65, 4.9])}">B10</span><span style="${at([8.9, 6.05, 9.7, 7.35])}">Box</span>`;
  const id = ui.bed, b = B[id], c = crops(id), l = get('last-' + id, ''), max = b.in ? 3 : b.cover ? 5 : 2;
  const bad = c.includes('tomato') && /tomato|potato/.test(l) || (c.includes('chili') || c.includes('potato')) && /potato|tomato|chili/.test(l);
  const near = c.includes('potato') && beds.some(x => crops(x).includes('tomato'));
  const [w, h] = [b.r[2] - b.r[0], b.r[3] - b.r[1]].map(x => Math.round(x * 100)), early = c.filter(k => k !== 'cucumber').length || 1;
  $('bed').innerHTML = `<h3>${b.n || id}, ${b.in ? '260 x 240 cm outside' : `${w} x ${h} cm`}</h3>
   <p class="sub">${b.note || (c.length ? '' : 'Free. Choose one or two crops.')} You can pick up to ${max} crops.</p>
   <div class="chips" id="pick">${Object.entries(C).map(([k, x]) => `<button data-c="${k}" aria-pressed="${c.includes(k)}">${x.n}</button>`).join('')}</div>
   ${c.length && !b.in ? `<p>${c.map(k => `<b>${C[k].n}:</b> room for about ${fit(id, k, b.cover ? (k === 'cucumber' ? 1 : early) : c.length)} plants, ${C[k].sp} cm apart with ${C[k].row} cm between rows.`).join('<br>')}</p>` : ''}
   ${b.in ? `<span class="lab">Where do the plants grow?</span><div class="chips"><button data-pots="" aria-pressed="${!get('gh-pots', false)}">In the soil</button><button data-pots="1" aria-pressed="${get('gh-pots', false) === true}">In pots</button></div>`
     : `<span class="lab">Is there a cover on now?</span><div class="chips"><button data-cov="1" aria-pressed="${covered(id)}">Yes, rain can't reach</button><button data-cov="" aria-pressed="${!covered(id)}">No</button></div>`}
   ${near ? '<p class="warn">You also grow tomatoes outdoors. Put the potatoes as far from them as you can, or in pots, because of blight.</p>' : ''}
   ${bad ? '<p class="warn">Tomato, chili and potato share diseases. Pick another bed, or change the soil if this is the greenhouse.</p>' : ''}
   ${covered(id) && c.includes('squash') ? '<p class="warn">Open the cover by day while the squash flowers, so that bees can reach it.</p>' : ''}
   <label class="lab" for="last">What grew here in 2026</label><select id="last">${[['', 'Not filled in'], ['tomato', 'Tomato'], ['potato', 'Potato'], ['chili', 'Chili'], ['kale', 'Kale or cabbage'], ['squash', 'Squash'], ['beans', 'Beans or peas'], ['roots', 'Carrots or beetroot'], ['other', 'Something else'], ['none', 'Nothing']].map(([v, t]) => `<option value="${v}" ${v === l ? 'selected' : ''}>${t}</option>`).join('')}</select>
   <label class="lab" for="note">Notes for this bed</label><textarea id="note" rows="3" maxlength="1500" data-k="note-${id}">${esc(get('note-' + id, ''))}</textarea>`;
}

/* ---------- Year ---------- */
function drawYear() {
  const bar = (x, c, t) => flat(x).map(a => `<i class="${c}" title="${t}" style="left:${a[0] / 12 * 100}%;width:${Math.max(1.5, (Math.min(a[1], 12) - a[0]) / 12 * 100)}%"></i>`).join('');
  $('title').textContent = 'The year'; $('who').textContent = 'Sow, plant and harvest';
  $('bars').innerHTML = '<div class="mon"><span></span><div>' + 'JFMAMJJASOND'.split('').map(m => `<span>${m}</span>`).join('') + '</div></div>' + ([...used()].map(k => { const c = C[k]; return `<div class="row"><b>${c.n}</b><div>${bar(c.i, 's1', 'Sow indoors')}${bar(c.b, 's2', 'Sow in the bed')}${bar(c.p, 's3', 'Plant out')}${bar(c.h, 's4', 'Harvest')}</div></div>`; }).join('') || '<p class="sub">Choose crops under Beds first.</p>');
}

/* ---------- Crops ---------- */
function drawCrops() {
  const u = used(), old = $('hc').value, order = Object.keys(C).sort((a, b) => u.has(b) - u.has(a)), open = [...document.querySelectorAll('#cards details[open]')].map(x => x.dataset.k);
  $('title').textContent = 'Crops'; $('who').textContent = 'Care and harvest';
  $('hc').innerHTML = order.map(k => `<option value="${k}">${C[k].n}</option>`).join(''); if (old) $('hc').value = old;
  const sum = {}; for (const e of entries('kg')) if (Object.hasOwn(C, e.what) && e.n > 0) sum[e.what] = (sum[e.what] || 0) + e.n;
  const n = x => String(Math.round(x * 100) / 100), S = Object.entries(sum);
  $('hsum').textContent = S.length ? S.map(([k, x]) => `${C[k].n} ${n(x)} kg`).join(', ') + `. Total ${n(S.reduce((a, x) => a + x[1], 0))} kg.` : 'Nothing weighed yet.';
  $('cards').innerHTML = order.map(k => { const c = C[k]; return `<details class="crop" data-k="${k}" ${open.includes(k) ? 'open' : ''}><summary>${c.n}</summary><p class="sub">${u.has(k) ? 'In ' + list(Object.keys(B).filter(b => crops(b).includes(k)).map(b => B[b].n || b)) + '. ' : 'Not in the plan. '}${c.sp} cm between plants, ${c.row} cm between rows.</p><ul>${c.care.map(t => `<li>${t}</li>`).join('')}</ul></details>`; }).join('');
}

/* ---------- Build ---------- */
function check(b) {
  const v = MF.map(([f]) => parseFloat(String(get(`m-${b}-${f}`, '')).replace(',', '.'))), n = v.filter(x => x > 0).length;
  if (!n) return 'Not measured yet.'; if (n < 6) return `${n} of 6 filled in.`;
  const [dw, dl, dd] = [0, 2, 4].map(i => Math.abs(v[i] - v[i + 1])), e = Math.hypot((v[0] + v[1]) / 2, (v[2] + v[3]) / 2);
  if (Math.abs((v[4] + v[5]) / 2 - e) > 8) return `Check the numbers: a bed this size should have diagonals of about ${Math.round(e)} cm.`;
  return dd > 2 || dw > 2 || dl > 2 ? `Not quite square: diagonals differ by ${dd.toFixed(1)}, widths by ${dw.toFixed(1)}, lengths by ${dl.toFixed(1)} cm. Fit the frame to the bed.` : 'Square enough. Use these sizes.';
}
function drawBuild() {
  $('title').textContent = 'Build'; $('who').textContent = 'Cover, measuring and lids';
  $('meas').innerHTML = TB.map(b => `<details class="crop" ${get(`m-${b}-w1`) ? 'open' : ''}><summary>${b}</summary><div class="m">${MF.map(([f, t]) => `<label for="m-${b}-${f}">${t}<input type="text" inputmode="decimal" maxlength="10" id="m-${b}-${f}" data-k="m-${b}-${f}" value="${esc(get(`m-${b}-${f}`, ''))}"></label>`).join('')}</div><p class="res" id="r-${b}">${check(b)}</p></details>`).join('');
  $('buildlist').innerHTML = BUILD.map(([id, t, tip]) => jobRow([id, 0, 0, t, tip])).join('');
}

/* ---------- drawing ---------- */
const DRAW = { today: drawToday, month: drawMonth, beds: drawBeds, year: drawYear, crops: drawCrops, build: drawBuild };
const SAY = { local: 'Only on this phone', full: 'This phone could not save', waiting: 'Waiting for signal', offline: 'No signal, showing saved copy', synced: 'Shared', denied: 'No access to this garden', quota: 'Daily limit reached, saved on this phone', error: 'Could not sync', joining: 'Connecting' };
let wantDraw = false, holdUntil = 0;
const typing = () => document.activeElement?.matches?.('main textarea,main input[type=text],main select');   // the name and code box is never redrawn, so it need not wait
function draw() {
  const s = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'winter', 'winter'];
  document.documentElement.dataset.s = s[ui.tab === 'month' ? ui.m : planMonth()];
  DRAW[ui.tab]();
  for (const b of document.querySelectorAll('.tabs button')) { const on = b.dataset.t === ui.tab; b.setAttribute('aria-selected', on); $(b.dataset.t).hidden = !on; }
  $('sync').textContent = SAY[state]; $('sync').dataset.s = state; keep();
}
/** New data came in. Never redraw under someone who is typing. */
function refresh() { if (typing() || performance.now() < holdUntil) { wantDraw = true; return; } wantDraw = false; const f = document.activeElement?.id; draw(); if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true }); }
const changed = x => { data = x; refresh(); };
const newState = x => {
  if (x === 'refused') { toast('The shared garden did not accept that change, so it is not saved. Check the date and time on this phone.'); setTimeout(refresh, 300); return; }
  state = x; $('sync').textContent = SAY[x]; $('sync').dataset.s = x; };

/* ---------- weather ---------- */
let busy = false;
async function weather() {
  if (busy || (wx && Math.abs(Date.now() - wx.at) < 30 * 6e4)) return; busy = true;
  const one = async ([k, u]) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw 0; const j = await r.json(); return [k, k === 'fc' ? { timeSeries: j.timeSeries } : { value: j.value.slice(-70).map(({ ref, date, value }) => ({ ref, date, value })) }]; } finally { clearTimeout(t); } };
  const got = (await Promise.allSettled(Object.entries(URLS).map(one))).filter(x => x.status === 'fulfilled').map(x => x.value);
  busy = false; const raw = Object.fromEntries(got);
  try { if (raw.fc) { const n = toDays({ ...(wx?.raw || {}), ...raw }, Date.now()); if (!n.some(x => x.night)) delete raw.fc; } } catch { delete raw.fc; }   // never keep data the page cannot read
  if (raw.fc) { wx = { at: Date.now(), raw: { ...(wx?.raw || {}), ...raw } }; wxFail = false; write('garden-weather', wx); } else wxFail = true;
  if (ui.tab === 'today') refresh();
}

/* ---------- message with undo ---------- */
let toastTimer;
function toast(text, buttons = []) {
  $('toast').innerHTML = `<span>${esc(text)}</span>` + buttons.map((b, i) => `<button data-i="${i}">${esc(b[0])}</button>`).join('');
  $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 8000);
  $('toast').onclick = e => { const b = e.target.closest('button'); if (b) { $('toast').hidden = true; buttons[b.dataset.i][1](); } };
}
const entry = (type, what, extra = {}) => ({ type, what, by: ui.name || 'Someone', at: Date.now(), ...extra });
function addWater(what) {
  const id = store.add(entry('water', what)), undo = ['Undo', () => store.remove(id)];
  const eve = Date.parse(addDays(local(Date.now()).date, -1) + 'T17:00:00Z');
  toast(what.endsWith('-damp') ? 'Noted. The advice waits longer.' : 'Watering saved.', [['It was yesterday', () => { store.remove(id); store.add(entry('water', what, { at: eve })); toast('Moved to yesterday evening.'); }], undo]);
}

/* ---------- taps ---------- */
const on = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b, b.dataset); });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { document.activeElement?.blur?.(); ui.tab = b.dataset.t; draw(); scrollTo(0, 0); if (ui.tab === 'today') weather(); } });
const goM = m => { ui.m = Math.max(0, Math.min(11, m)); draw(); scrollTo(0, 0); };
on('pips', (b, s) => goM(+s.m)); on('prev', () => goM(ui.m - 1)); on('next', () => goM(ui.m + 1));
on('water', (b, s) => addWater(s.w));
on('roundlist', (b, s) => { const id = store.add(entry('round', s.r)); toast('Saved.', [['Undo', () => store.remove(id)]]); });
on('latest', (b, s) => { const e = data.log[s.x]; if (!e) return; const copy = { ...e }; store.remove(s.x); toast('Removed.', [['Undo', () => store.add(copy, s.x)]]); });
on('visit', () => { const day = local(Date.now()).date, mine = entries('visit').find(e => e.what === day && e.by === ui.name); if (mine) store.remove(mine.id); else if (!ui.name) openJoin(); else store.add(entry('visit', day)); });
on('map', (b, s) => { ui.bed = s.b; draw(); });
on('bed', (b, s) => {
  if ('cov' in s) return put('cov-' + ui.bed, !!s.cov);
  if ('pots' in s) return put('gh-pots', !!s.pots);
  if (!s.c) return;
  const c = crops(ui.bed), max = B[ui.bed].in ? 3 : B[ui.bed].cover ? 5 : 2;
  if (!c.includes(s.c) && c.length >= max) return toast(`This bed has ${max} crops. Take one away first.`);
  put('crop-' + ui.bed, (c.includes(s.c) ? c.filter(x => x !== s.c) : [...c, s.c]).join(','));
});
on('hadd', () => {
  const t = $('hk').value.trim().replace(',', '.'), n = Math.round(parseFloat(t) * 100) / 100, k = $('hc').value;
  if (!/^\d*\.?\d+$/.test(t) || !(n > 0 && n < 1000)) return toast('Type a weight in kilos, such as 0,4.');
  $('hk').value = ''; $('hk').blur(); const id = store.add(entry('kg', k, { n })); toast(`${C[k].n}: ${n} kg added.`, [['Undo', () => store.remove(id)]]);
});
document.addEventListener('change', e => { const t = e.target; if (t.type === 'checkbox' && t.id.startsWith('t-')) put(t.id, t.checked); else if (t.id === 'last') { t.blur(); put('last-' + ui.bed, t.value); } });
/* text fields: save shortly after the last key, and at once when leaving the field or the app */
const late = new Map();
const flush = k => { const x = late.get(k); if (x) { clearTimeout(x.t); late.delete(k); put(k, x.v); } };
document.addEventListener('input', e => {
  const k = e.target.dataset?.k; if (!k) return; clearTimeout(late.get(k)?.t);
  late.set(k, { v: e.target.value, t: setTimeout(() => flush(k), 900) });
});
document.addEventListener('focusout', e => { holdUntil = performance.now() + 400;   // a tap is under way: do not replace what is being tapped
  const k = e.target.dataset?.k; if (k) { flush(k); if (k.startsWith('m-')) $('r-' + k.split('-')[1]).textContent = check(k.split('-')[1]); } setTimeout(() => { if (wantDraw) refresh(); }, 450); });
addEventListener('pagehide', () => [...late.keys()].forEach(flush));
document.addEventListener('visibilitychange', () => { if (document.hidden) [...late.keys()].forEach(flush); else { refresh(); weather(); } });
addEventListener('online', weather);

/* ---------- joining the shared garden ---------- */
const ready = !!(firebaseConfig.apiKey && firebaseConfig.projectId);
const cleanCode = t => { const m = /#g=([\w-]+)/.exec(t); return (m ? m[1] : t).trim(); };
const okCode = c => /^[\w-]{16,40}$/.test(c);
function openJoin(code = ui.code) {
  $('jname').value = ui.name; $('jcode').value = code; $('jerr').textContent = '';
  const L = readLocal(), some = Object.keys(L.kv).length + Object.keys(L.log).length;
  $('jbox').hidden = !ready; $('jno').hidden = ready; $('jmove').hidden = !ready || !some || !!ui.code; $('jshare').hidden = !ui.code; $('jleave').hidden = !ui.code;
  if (!$('join').open) $('join').showModal();
}
async function connect(code, { known = false, move = false } = {}) {
  const before = state; newState('joining'); let first = true; const L = readLocal();
  let next; try { next = await openShared(firebaseConfig, code, known, changed, s => {
    newState(s);
    if (s === 'synced' && move && first && next) {                  // add what was ticked on this phone, without replacing anything
      first = false;
      for (const [k, x] of Object.entries(L.kv)) if (!data.kv[k]) next.set(k, x.v, x.by, x.at);
      for (const [id, e] of Object.entries(L.log)) if (!data.log[id]) next.add(e, id);
      localStorage.removeItem(LOCAL);
    }
  }); } catch (x) { newState(before); throw x; }
  const wait = store; store = next; if (code === ui.code) wait?.handOver?.(next); wait?.close();   // waiting taps belong to the garden they were made in
}
$('joinform').addEventListener('submit', async e => {
  e.preventDefault(); const name = $('jname').value.trim().slice(0, 30), code = cleanCode($('jcode').value);
  if (!name) { $('jerr').textContent = 'Write your name first, so the other can see who did what.'; return; }
  ui.name = name; keep();
  if (!ready || !code || code === ui.code) { $('join').close(); refresh(); return; }
  if (!okCode(code)) { $('jerr').textContent = 'That doesn\'t look like a garden code. Copy all of it.'; return; }
  $('jgo').disabled = true; $('jerr').textContent = 'Connecting.';
  try { await connect(code, { move: !ui.code && $('jmovebox').checked }); ui.code = code; keep(); $('join').close(); refresh(); toast('You are in the shared garden.'); }
  catch (x) { $('jerr').textContent = x.message === 'code' ? 'No garden has that code. Check that you copied all of it.' : 'Could not connect. Check the signal and try again.'; }
  $('jgo').disabled = false;
});
$('jclose').addEventListener('click', () => $('join').close());
$('join').addEventListener('close', () => refresh());
$('jleave').addEventListener('click', () => { ui.code = ''; keep(); store.close(); $('join').close(); store = openLocal(changed, newState); toast('This phone has left the shared garden. Nothing was removed there.'); });
$('jshare').addEventListener('click', async () => {
  const url = location.origin + location.pathname + '#g=' + ui.code;
  try { if (navigator.share) await navigator.share({ title: 'Our garden', url }); else { await navigator.clipboard.writeText(url); $('jerr').textContent = 'Link copied. Send it only to people who may change the garden.'; } } catch { $('jerr').textContent = 'Not shared. The code is in the box above.'; }
});
$('sync').addEventListener('click', () => openJoin());

/* ---------- start ---------- */
if (ui.m === null) ui.m = planMonth();
if (!DRAW[ui.tab]) ui.tab = 'today';
const invite = okCode(cleanCode(location.hash)) && location.hash.startsWith('#g=') ? cleanCode(location.hash) : '';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);    // keep the code out of the address bar
draw(); weather();
if (ready && ui.code) {
  store = openWaiting(ui.code, changed); let trying = false;
  const open = () => { if (trying || !store.handOver) return; trying = true; connect(ui.code, { known: true }).catch(() => { newState('error'); toast('No contact with the shared garden. What you tap is saved here and sent later.'); }).finally(() => { trying = false; }); };
  open(); addEventListener('online', open); document.addEventListener('visibilitychange', () => { if (!document.hidden) open(); });
} else store = openLocal(changed, newState);
if (ready && (invite && invite !== ui.code || !ui.name)) openJoin(invite || ui.code);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
