/* The page: draws the tabs and handles taps. Data comes from store.js, weather rules from advice.js, crops and jobs from data.js. */
import { firebaseConfig } from './config.js';
import { openLocal, openShared, openWaiting, readLocal, LOCAL } from './store.js';
import { scene } from './scene.js';
import { URLS, ZONES, toDays, water, warnings, local, addDays, gap } from './advice.js';
import { MN, d, C, B, FRAME, SEEDS, SEED_PRICE, SEED_DATE, seedUrl, packs, packText, toBuy, HOME, homeId, JOBS, KEY, ROUNDS, BUILD, TB, MF, KIN, bedText, planted, POTS, followsPlan } from './data.js';

const $ = i => document.getElementById(i), YEAR = 2027;
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const read = (k, z) => { try { return JSON.parse(localStorage.getItem(k)) ?? z; } catch { return z; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or blocked: the page still works */ } };

/* ---------- what this phone remembers for itself ---------- */
const ui = Object.assign({ tab: 'today', m: null, bed: 'B09', name: '', code: '' }, read('garden-ui', {}), read('garden-login', {}), { m: null });
/* The login has its own place, written only when somebody logs in or out. Otherwise an old open tab would wipe it at its next redraw. */
const keep = () => write('garden-ui', { tab: ui.tab, bed: ui.bed });
const keepLogin = () => write('garden-login', { name: ui.name, code: ui.code, sure: ui.sure, left: ui.left, move: ui.move });
if (ui.code && !read('garden-login', null)) keepLogin();                     // logged in with an earlier version of the app
addEventListener('storage', e => { if (e.key === 'garden-login' && e.newValue && read('garden-login', {}).code !== ui.code && !typing()) location.reload(); });
/* An iPhone gives the home screen icon its own storage, so a login made in Safari doesn't follow along. The icon remembers the address it was
   made from, though. So on iPhone the address holds the code and the name after login, and there is no manifest, which would replace that address. */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), ICON = navigator.standalone === true;
if (!IOS) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); }
const remember = () => { if (IOS && !ICON && ui.code) history.replaceState(null, '', location.pathname + location.search + '#g=' + ui.code + '&n=' + encodeURIComponent(ui.name)); };
let data = readLocal(), store = null, state = 'local', wx = read('garden-weather', null), days = [], wxFail = false;

/* ---------- small helpers ---------- */
const get = (k, z) => data.kv[k]?.v ?? z;
const put = (k, v) => store?.set(k, v, ui.name || 'Någon');
const done = id => get('t-' + id) === true, low = t => t.charAt(0).toLowerCase() + t.slice(1), MAXCROPS = 6;
const entries = type => Object.entries(data.log).filter(([, e]) => e && e.type === type && Number.isFinite(e.at)).map(([id, e]) => ({ id, ...e })).sort((a, b) => b.at - a.at);
/** The greenhouse is an extra: nothing in it counts until somebody says it is used this year. */
const ghOn = () => get('gh-on', false) === true;
const crops = b => { if (B[b].extra && !ghOn()) return []; const v = get('crop-' + b); return typeof v === 'string' && !followsPlan(b, data.kv['crop-' + b]) ? v.split(',').filter(x => Object.hasOwn(C, x)) : B[b].def || []; };
/** Plants that are not in the crop list, written by hand, separated by commas. */
const others = b => String(get('other-' + b, '')).split(',').map(x => x.trim().slice(0, 30)).filter(Boolean);
/** What a bed is called: the name somebody has given it, or the one in the plan. ebed and names are safe to put in the page. */
const bed = b => B[b].name ? String(get('name-' + b, '')).trim().slice(0, 14) || B[b].name : B[b].n, ebed = b => esc(bed(b)), names = t => bedText(t, ebed);
const place = b => B[b].name ? bed(b) : low(B[b].n), cropName = k => Object.hasOwn(C, k) ? C[k].n : k.startsWith('x:') ? k.slice(2) : '';
const used = () => new Set(Object.keys(B).flatMap(crops));
const covered = b => get('cov-' + b, false) === true;
/** The tunnel on a bed: none, plan (not built yet), open or on (closed). Until somebody has chosen: none, or open if its building job is ticked. */
const LID = { none: 'Ingen tunnel', plan: 'Planerad', open: 'Byggd, öppen', on: 'Byggd, stängd' };
const lid = b => { if (covered(b)) return 'on'; const v = get('lid-' + b, ''); return ['none', 'plan', 'open'].includes(v) ? v : TB.includes(b) && done(b === 'B03' ? 'cov3' : 'bld') ? 'open' : 'none'; };
/** Tunnels are not in the plan. Their jobs appear once somebody has chosen one for a bed. */
const tunOn = () => beds.some(b => lid(b) !== 'none');
/** Position in the garden year: 0 is 1 January 2027, 11.9 is late December. Negative before that. */
const pos = (ms = Date.now()) => { const [y, m, dd] = local(ms).date.split('-').map(Number); return (y - YEAR) * 12 + d(m, dd); };
const planMonth = () => Math.max(0, Math.min(11, Math.floor(pos())));
const flat = x => x ? (Array.isArray(x[0]) ? x : [x]) : [];
/** Is this crop in the soil outside its seed pots, according to the plan? later: months to wait after planting. */
const growing = (k, p = pos(), later = 0) => { if (C[k].per) return !!C[k].w && p >= d(4, 15) && p <= d(9, 15); const a = [...flat(C[k].b), ...flat(C[k].p)].map(x => x[0]), h = flat(C[k].h).map(x => x[1]); return a.length && p >= Math.min(...a) + later && p <= (h.length ? Math.max(...h) : 12); };
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a.at(-1) : a[0] || '';
const cm = b => B[b].in || [(B[b].r[2] - B[b].r[0]) * 100 - 10, (B[b].r[3] - B[b].r[1]) * 100 - 10];
const dec = x => String(x).replace('.', ',');
const clock = ms => new Date(ms).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Stockholm' });
function ago(ms) {
  const n = gap(local(ms).date, local(Date.now()).date);
  return n <= 0 ? 'i dag ' + clock(ms) : n === 1 ? 'i går ' + clock(ms) : n < 14 ? `för ${n} dagar sedan` : new Date(ms).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' });
}

/* ---------- Today ---------- */
const beds = Object.keys(B).filter(b => b !== 'greenhouse' && !B[b].out).sort((a, b) => B[a].s < B[b].s ? -1 : 1);   // in name order
function plan() {
  const out = k => [...beds, 'krukor'].some(b => crops(b).includes(k)) && growing(k, pos(), k === 'potato' ? .7 : 0), P = planted(done), name = k => low(C[k].n);
  return {
    any: P.any, tender: P.tender.map(name), indoors: P.indoors.map(name), tunnel: P.tunnel.map(name), salad: done('ws2'), lids: beds.some(b => ['open', 'on'].includes(lid(b))), lidded: ['open', 'on'].includes(lid('B09')), vent: ghOn() || tunOn(), blight: ['potato', 'tomato'].some(out)
  };
}
/** The places that have something growing now, with their size. */
function places() {
  const grown = b => crops(b).some(k => growing(k)), L = [];
  const area = a => a.reduce((s, b) => { const [w, l] = cm(b); return s + w * l / 1e4; }, 0);
  if (grown('greenhouse')) L.push({ id: 'greenhouse', rule: pots() ? 'pots' : 'greenhouse', n: 'Växthus', area: 0, sub: list(crops('greenhouse').filter(k => growing(k)).map(k => C[k].n)) });
  const cov = beds.filter(b => grown(b) && covered(b)), open = beds.filter(b => grown(b) && !covered(b));
  if (cov.length) L.push({ id: 'covered', rule: 'covered', cov, n: 'Täckta bäddar', area: area(cov), sub: list(cov.map(bed)) + '. Regnet når inte dit.' });
  if (open.length) L.push({ id: 'open', rule: 'open', n: 'Öppna bäddar', area: area(open), sub: list(open.map(bed)) });
  return L;
}
const STATE = { now: 'Vattna', wait: 'Vänta', soon: 'Snart', ok: 'Bra', unknown: 'Känn efter' };
const byWho = e => `${ago(e.at)} av ${esc(e.by)}`;

function drawToday() {
  const now = Date.now(), t = local(now), old = wx && Math.abs(now - wx.at) > 6 * 36e5;
  days = wx ? toDays(wx.raw, now) : [];
  $('title').textContent = 'I dag';
  $('who').textContent = new Date(now).toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });
  /* warnings */
  const W = days.length ? warnings(days, now, plan()) : [];
  $('warn').innerHTML = W.map(w => `<div class="al ${w.level}"><b>${esc(w.title)}</b><span>${esc(w.text)}</span></div>`).join('')
    + (!wx ? `<p class="sub">${wxFail ? 'Inget väder just nu. Resten fungerar som vanligt.' : 'Hämtar vädret från SMHI.'}</p>` : old ? `<p class="sub">Vädret hämtades ${ago(wx.at)}. Inget nyare än.</p>` : '')
    + (+t.date.slice(5, 7) >= 3 && +t.date.slice(5, 7) <= 6 && !planted(done).any && !done('frost') ? '<p class="sub">Frostvarningarna börjar när ni har bockat av den första planteringen.</p>' : '');
  if (IOS && !ICON && ui.code) $('warn').innerHTML += '<p class="sub">Lägg till sidan på hemskärmen nu, med delaknappen och Lägg till på hemskärmen. Då följer inloggningen med. Har du redan en ikon, ta bort den först.</p>';
  /* visits */
  const here = entries('visit').filter(e => e.what === t.date), mine = here.find(e => e.by === ui.name);
  $('visit').innerHTML = `<button class="plain" id="going" aria-pressed="${!!mine}">${mine ? 'Jag åker dit i dag' : 'Åker du dit i dag?'}</button><span>${here.filter(e => e !== mine).map(e => `${esc(e.by)} åker dit i dag.`).join(' ')}</span>`;
  /* watering */
  const P = places(), log = entries('water');
  $('water').innerHTML = P.map(p => {
    const seen = z => log.filter(e => e.what === z || e.what === z + '-damp').map(e => ({ what: e.what === z ? 'watered' : 'damp', at: e.at, by: e.by }));
    const L = seen(p.id);
    /* covered beds: count rain and watering from before the cover went on, and go by the driest bed */
    const r = p.cov ? p.cov.map(b => { const at = data.kv['cov-' + b]?.at || 0; return water(p.rule, days, [...L, ...seen('open').filter(e => e.at < at)], now, p.area, at); }).sort((a, b) => (b.dry || 0) - (a.dry || 0))[0] : water(p.rule, days, L, now, p.area), last = L.find(e => e.what === 'watered'), damp = L.find(e => e.what === 'damp');
    return `<div class="panel wz ${r.state}"><div class="wh"><h3>${p.n}</h3><span class="pill">${STATE[r.state]}</span></div><p class="sub">${esc(p.sub)}</p><p>${r.text}</p>
      <p class="sub">${last ? 'Vattnat ' + byWho(last) + '.' : 'Ingen vattning noterad än.'}${damp && (!last || damp.at > last.at) ? ' Fortfarande fuktigt ' + byWho(damp) + '.' : ''}</p>
      <div class="two2"><button class="go" data-w="${p.id}">Vattnat</button><button class="plain" data-w="${p.id}-damp">Fortfarande fuktigt</button></div></div>`;
  }).join('') || '<p class="sub">Inget växer ute eller i växthuset än enligt planen. Vattningsråden börjar när de första grödorna är på plats.</p>';
  $('wnote').hidden = !P.length;
  /* repeating checks */
  const m = planMonth(), live = pos() >= 0 && pos() < 12, u = used(), R = entries('round');
  const X = live ? ROUNDS.filter(r => m >= r[3] && m <= r[4] && tagOn(r[6], u)).map(r => { const e = R.find(x => x.what === r[0]); return { r, e, due: e ? r[5] - gap(local(e.at).date, t.date) : 0 }; }).sort((a, b) => a.due - b.due) : [];
  $('rounds').hidden = !X.length;
  $('roundlist').innerHTML = X.map(({ r, e, due }) => `<li class="rd ${due <= 0 ? '' : 'ok'}"><span><b>${r[1]}</b><span class="tip">${e ? 'Gjort ' + byWho(e) + '.' : r[2]}</span></span><button class="plain" data-r="${r[0]}">${due <= 0 ? 'Klart' : 'Igen'}</button></li>`).join('');
  /* next jobs */
  const J = JOBS.filter(j => m >= j[1] && m <= j[2] && tagOn(j[6], u) && !get('t-' + j[0])).sort((a, b) => a[2] - b[2]).slice(0, 3);
  $('nextjobs').innerHTML = J.map(jobRow).join('') || '<li class="rd"><span>Alla uppgifter för månaden är klara.</span></li>';
  drawTodo();
  /* forecast */
  $('fc').innerHTML = days.filter(x => x.date >= t.date).slice(0, 5).map(x => `<div><b>${x.date === t.date ? 'I dag' : new Date(x.date + 'T12:00:00Z').toLocaleDateString('sv-SE', { weekday: 'short', timeZone: 'UTC' })}</b><span>${Math.round(x.tmax)}°</span><span class="lo">natt ${x.night ? Math.round(x.night.t) + '°' : '-'}</span><span class="mm">${dec(Math.round(x.rain * 10) / 10)} mm</span></div>`).join('');
  /* latest */
  const zone = w => ({ greenhouse: 'växthuset', covered: 'de täckta bäddarna', open: 'de öppna bäddarna' })[w.replace('-damp', '')] || 'en bädd';
  const say = e => e.type === 'water' ? (e.what.endsWith('-damp') ? `noterade fuktig jord i ${zone(e.what)}` : `vattnade ${zone(e.what)}`) : e.type === 'round' ? `gjorde: ${low(ROUNDS.find(r => r[0] === e.what)?.[1] || 'en kontroll')}` : e.type === 'kg' ? `skördade ${dec(+e.n)} kg ${low(cropName(e.what))}` : 'planerade ett besök';
  const ticks = Object.entries(data.kv).filter(([k, x]) => k.startsWith('t-') && x?.v === true && x.at).map(([k, x]) => ({ at: x.at, by: x.by, job: bedText(JOBS.find(j => j[0] === k.slice(2))?.[3] || '', bed) })).filter(x => x.job)
    .concat(todos().filter(x => x.done && x.doneAt).map(x => ({ at: x.doneAt, by: x.doneBy, job: x.text })));
  const all = [...['water', 'round', 'kg', 'visit'].flatMap(entries), ...ticks].sort((a, b) => b.at - a.at).slice(0, 8);
  $('latest').innerHTML = all.map(e => `<li class="rd"><span>${esc(e.by)} ${e.job ? 'bockade av: ' + esc(low(e.job)) : esc(say(e))}<span class="tip">${ago(e.at)}</span></span>${e.id ? `<button class="plain" data-x="${esc(e.id)}" aria-label="Ta bort den här raden">Ta bort</button>` : ''}</li>`).join('') || '<li class="rd"><span class="sub">Inget än.</span></li>';
}

/* ---------- our own to-do list ---------- */
/* kv: todo-<id> holds the text ('' when removed), done-<id> the tick. Two keys, so that a tick and an edit never overwrite each other. */
const todos = () => Object.entries(data.kv).filter(([k, x]) => k.startsWith('todo-') && typeof x?.v === 'string' && x.v).map(([k, x]) => { const id = k.slice(5), t = data.kv['done-' + id]; return { id, text: x.v, by: x.by, at: x.at, done: t?.v === true, doneBy: t?.by, doneAt: t?.at }; }).sort((a, b) => b.at - a.at);
function drawTodo() {
  const row = x => `<li class="own"><label><input type="checkbox" id="done-${esc(x.id)}" ${x.done ? 'checked' : ''}><span><b>${esc(x.text)}</b><span class="tip">${x.done ? 'Klart ' + byWho({ at: x.doneAt, by: x.doneBy }) : 'Tillagt ' + byWho(x)}</span></span></label><button class="plain" data-del="${esc(x.id)}" aria-label="Ta bort ${esc(x.text)}">Ta bort</button></li>`;
  const L = todos(), open = L.filter(x => !x.done), ready = L.filter(x => x.done), was = $('todolist').querySelector('details')?.open;
  $('todolist').innerHTML = (open.length ? `<ul class="ck">${open.map(row).join('')}</ul>` : '') + (ready.length ? `<details class="crop" ${was ? 'open' : ''}><summary>Klara (${ready.length})</summary><ul class="ck">${ready.map(row).join('')}</ul></details>` : '');
}

/* ---------- Month ---------- */
const pots = () => get('gh-pots', true) !== false;                     // no beds in there, so pots until someone says otherwise
const TAG = { cover: 'B03', cabin: 'Stugan', gh: 'Växthus', tun: 'Tunnel' };
const tagOn = (k, u) => k === 'gh' ? ghOn() : k === 'tun' ? tunOn() : k === 'air' ? ghOn() || tunOn() : !k || Object.hasOwn(TAG, k) || u.has(k);
const jobRow = ([id, , , t, tip, when, crop]) => {
  const x = data.kv['t-' + id], on = x?.v === true;
  return `<li><label><input type="checkbox" id="t-${id}" ${on ? 'checked' : ''}><span>${when ? `<span class="when">${when}</span>` : ''}${crop ? `<span class="tag">${names(TAG[crop] || C[crop].n)}</span>` : ''}<b>${names(t)}</b>${on ? `<span class="by">${byWho(x)}</span>` : ''}${tip ? `<span class="tip">${names(tip)}</span>` : ''}</span></label></li>`;
};
function drawMonth() {
  const u = used(), L = JOBS.filter(j => ui.m >= j[1] && ui.m <= j[2] && tagOn(j[6], u)), n = L.filter(j => get('t-' + j[0]) === true).length;
  $('title').textContent = MN[ui.m]; $('who').textContent = `${n} av ${L.length} uppgifter klara`;
  $('pips').innerHTML = MN.map((x, i) => `<button data-m="${i}" aria-label="${x}" ${i === ui.m ? 'aria-current="true"' : ''}>${x.slice(0, 3)}</button>`).join('');
  $('keyline').textContent = KEY[ui.m]; $('jobs').innerHTML = L.map(jobRow).join('');
  const late = JOBS.filter(j => j[2] < planMonth() && ui.m === planMonth() && tagOn(j[6], u) && !get('t-' + j[0]));
  $('late').innerHTML = late.length ? `<details class="crop"><summary>Inte avbockat från tidigare månader (${late.length})</summary><ul class="ck">${late.map(jobRow).join('')}</ul></details>` : '';
  const ex = ghOn() ? [] : JOBS.filter(j => j[6] === 'gh' && ui.m >= j[1] && ui.m <= j[2]);
  $('extra').innerHTML = ex.length ? `<details class="crop"><summary>(Extra: växthuset, om ni hinner: ${ex.length})</summary><ul class="ck">${ex.map(jobRow).join('')}</ul></details>` : '';
  $('prev').disabled = !ui.m; $('next').disabled = ui.m === 11; $('next').textContent = ui.m < 11 ? 'Nästa: ' + low(MN[ui.m + 1]) : 'Slut på året';
}

/* ---------- Beds ---------- */
function fit(b, k, share) { const [w, l] = cm(b).slice().sort((a, c) => a - c), c = C[k]; return Math.max(1, Math.floor(w / c.row + .15)) * Math.max(1, Math.floor(l / share / c.sp + .15)); }
/** What the bed holds after a reset: the plan's crops, and the perennials that already stand there. */
const suggested = b => [...new Set([...crops(b).filter(k => C[k].per), ...(B[b].def || [])])];
/** Fillers along the edge or between the rows: they take no share of the bed. */
const edge = (b, k) => !!C[k].edge || same(b) && !!B[b].edge?.includes(k);
const same = b => suggested(b).slice().sort().join() === crops(b).slice().sort().join();
function reset(list) {
  const was = list.filter(b => !same(b)).map(b => [b, crops(b).join(',')]);
  if (!was.length) return toast('Bäddarna följer redan förslaget.');
  for (const [b] of was) put('crop-' + b, suggested(b).join(','));
  toast(`Återställt: ${was.map(([b]) => place(b)).join(', ')}.`, [['Ångra', () => { for (const [b, v] of was) put('crop-' + b, v); }]]);
}
/** The bed seen from its short end. */
function drawLid(s) {
  const c = s === 'plan' ? 'stroke-dasharray="5 5" opacity=".7"' : '', arch = `<path d="M22 62V56A48 40 0 0 1 118 56V62Z" fill="${s === 'on' ? 'rgba(190,225,245,.35)' : 'none'}" stroke="currentColor" stroke-width="3" ${c}/>`;
  return `<svg ${s === 'open' ? 'viewBox="-12 -34 150 126" width="150" height="126"' : 'viewBox="0 0 150 92" width="150" height="92"'} role="img" aria-label="${LID[s]}" style="display:block;margin:4px 0 8px">${s === 'none' ? '' : s === 'open' ? `<g transform="rotate(-62 22 62)">${arch}</g>` : arch}<rect x="20" y="63" width="100" height="24" fill="#5a3d28" stroke="#a87b4f" stroke-width="3"/></svg>`;
}
function drawBeds() {
  const F = FRAME, at = ([w, a, e, n]) => `left:${(w - F.x) / F.w * 100}%;bottom:${(a - F.y) / F.h * 100}%;width:${(e - w) / F.w * 100}%;height:${(n - a) / F.h * 100}%`;
  $('title').textContent = 'Bäddar'; $('who').textContent = 'Tryck på en bädd för att ändra';
  $('map').innerHTML = Object.entries(B).filter(([, b]) => !b.out).map(([id, b]) => {
    if (b.extra && !ghOn()) return `<button data-b="${id}" class="gh off" aria-pressed="${id === ui.bed}" aria-label="Växthus, extra om ni hinner" style="${at(b.r)}">(Växt&shy;hus)</button>`;
    const c = crops(id), o = others(id), a = c.map(k => C[k].c), bg = a.length > 1 ? `linear-gradient(90deg,${a.map((x, i) => `${x} ${i / a.length * 100}% ${(i + 1) / a.length * 100}%`).join(',')})` : a[0] || (o.length ? '#3f6e3a' : '');
    return `<button data-b="${id}" class="${b.in ? 'gh ' : ''}${b.in ? '' : 'l-' + lid(id) + ' '}${a.length > 1 ? 'two' : ''}" aria-pressed="${id === ui.bed}" aria-label="${ebed(id)}: ${esc(list([...c.map(k => C[k].n), ...o])) || 'ledig'}${b.in || lid(id) === 'none' ? '' : '. Tunnel: ' + low(LID[lid(id)])}" style="${at(b.r)};${bg ? '--c:' + bg : ''};--k:${c.length === 1 && C[c[0]].k || '#fff'}">${b.n ? 'Växt&shy;hus' : get('name-' + id, '').trim() ? `<b class="own-n">${ebed(id)}</b>` : `<b>${b.s}</b>`}</button>`;
  }).join('') + `<span style="${at([8.9, 6.05, 9.7, 7.35])}">Box</span>` + POTS.map((p, i) => { const k = p.k.filter(x => crops('krukor').includes(x)); return p.k.length && !k.length ? '' : `<button data-b="krukor" class="pots${p.r[3] - p.r[1] > p.r[2] - p.r[0] ? ' tall' : ''}" aria-pressed="${ui.bed === 'krukor'}" aria-label="Krukor, plats ${i + 1}: ${p.n}" style="${at(p.r)}">${Array.from({ length: p.q }, (_, x) => `<i style="${k.length ? 'background:' + C[k[x % k.length]].c : ''}">${x ? '' : i + 1}</i>`).join('')}</button>`; }).join('');
  const around = [...crops('runt').map(k => low(C[k].n)), ...others('runt').map(low)];
  const pot = [...crops('krukor').map(k => low(C[k].n)), ...others('krukor').map(low)];
  $('around').innerHTML = `<button class="plain" data-b="runt" aria-pressed="${ui.bed === 'runt'}">Utanför bäddarna${around.length ? ': ' + esc(list(around)) : ''}</button> <button class="plain" data-b="krukor" aria-pressed="${ui.bed === 'krukor'}">Krukor${pot.length ? ': ' + esc(list(pot)) : ''}</button> <button class="plain" data-b="stuga" aria-pressed="${ui.bed === 'stuga'}">Stugan</button> <button class="plain" data-reset="1">Återställ alla bäddar till förslaget</button>`;
  if (B[ui.bed].extra && !ghOn()) { $('bed').innerHTML = `<h3>(Växthuset)</h3><p>Extra, om ni hinner. Inget i planen behöver det: chilin står ute i ${ebed('B09')} och tomaterna i krukor.</p><p class="sub">Får ni i ordning det passar: (${low(list(B.greenhouse.def.map(k => low(C[k].n))))}).</p><button class="plain" data-gh="1">Vi använder växthuset i år</button>`; return; }
  if (B[ui.bed].cabin) { $('bed').innerHTML = drawCabin(); return; }
  const id = ui.bed, b = B[id], c = crops(id), own = others(id), fixed = c.length + own.length > 0 && c.every(k => C[k].per), l = get('last-' + id, ''), max = MAXCROPS;
  const bad = c.includes('tomato') && /tomato|potato/.test(l) || (c.includes('chili') || c.includes('potato')) && /potato|tomato|chili/.test(l);
  const kin = c.find(k => l && KIN[k] === l);
  const near = c.includes('potato') && beds.some(x => crops(x).includes('tomato'));
  const [w, h] = b.r ? [b.r[2] - b.r[0], b.r[3] - b.r[1]].map(x => Math.round(x * 100)) : [], annual = c.filter(k => !C[k].per && !edge(id, k)), chip = per => Object.entries(C).filter(([, x]) => !!x.per === per).map(([k, x]) => `<button data-c="${k}" aria-pressed="${c.includes(k)}">${x.n}</button>`).join(''), early = c.filter(k => k !== 'cucumber').length || 1;
  $('bed').innerHTML = `<h3>${ebed(id)}${b.in ? ', 260 x 240 cm utvändigt' : b.r ? `, ${w} x ${h} cm` : ''}</h3>
   <p class="sub">${same(id) && b.note || b.out && b.note || (c.length || own.length ? '' : 'Ledig. Välj en eller flera grödor.')} ${fixed && !b.out ? 'Fast bädd: det som växer här står kvar från år till år.' : ''}</p>
   ${id === 'krukor' ? `<ol class="potl">${POTS.map(p => { const k = p.k.filter(x => c.includes(x)); return `<li class="${p.k.length && !k.length ? 'none' : ''}"><b>${p.n}</b> ${p.k.length && !k.length ? 'Bortvald.' : p.t}</li>`; }).join('')}</ol>` : ''}
   ${b.extra ? '<button class="plain" data-gh="">Vi använder inte växthuset i år</button>' : ''}
   ${b.name ? `<label class="lab" for="bname">Bäddens namn</label><input type="text" id="bname" maxlength="14" autocomplete="off" placeholder="${b.name}" data-k="name-${id}" value="${esc(get('name-' + id, ''))}"><p class="sub">Lämna tomt för ${b.name}. Hette ${id} förut, och gör det fortfarande i bygganvisningen och på kartan i QGIS.</p>` : ''}
   <div id="pick"><span class="lab">Står kvar år efter år</span><div class="chips">${chip(true)}</div>
   <span class="lab">Sås eller planteras varje år, upp till ${max} sorter</span><div class="chips">${chip(false)}</div></div>
   <label class="lab" for="other">Annat som växer här</label><input type="text" id="other" maxlength="300" autocomplete="off" placeholder="Till exempel: dragon, kronärtskocka" data-k="other-${id}" value="${esc(get('other-' + id, ''))}"><p class="sub">Skriv ett kommatecken mellan varje växt.</p>
   ${b.out ? '' : `<p class="sub">Förslag: ${low(list((b.def || []).map(k => low(C[k].n)))) || 'inget, bädden är ledig'}.</p>${same(id) ? '' : '<button class="plain" data-reset="1">Återställ bädden till förslaget</button>'}`}
   ${annual.length && b.r && !b.in ? `<p>${annual.map(k => `<b>${C[k].n}:</b> plats för ungefär ${fit(id, k, b.cover ? (k === 'cucumber' ? 1 : early) : b.seq && same(id) ? 1 : annual.length)} plantor, ${dec(C[k].sp)} cm mellan plantorna och ${C[k].row} cm mellan raderna.`).join('<br>')}</p>` : ''}
   ${b.out ? '' : b.in ? `<span class="lab">Var växer plantorna?</span><div class="chips"><button data-pots="" aria-pressed="${!pots()}">I jorden</button><button data-pots="1" aria-pressed="${pots()}">I krukor</button></div>`
     : `<span class="lab">Tunnel med lock</span>${drawLid(lid(id))}<div class="chips">${Object.entries(LID).map(([k, t]) => `<button data-lid="${k}" aria-pressed="${lid(id) === k}">${t}</button>`).join('')}</div>${covered(id) ? '<p class="sub">Regnet når inte dit, så bädden får egna vattningsråd.</p>' : ''}`}
   ${near ? '<p class="warn">Du odlar också tomater ute. Sätt potatisen så långt från dem som möjligt, eller i krukor, på grund av bladmögel.</p>' : ''}
   ${bad ? '<p class="warn">Tomat, chili och potatis delar sjukdomar. Välj en annan bädd, eller byt jord om det är växthuset.</p>' : ''}
   ${kin ? `<p class="warn">${C[kin].n} bör inte växa där något av samma sort växte året innan. Välj en annan bädd om det går.</p>` : ''}
   ${covered(id) && (c.includes('squash') || c.includes('wsquash')) ? '<p class="warn">Öppna locket på dagen när squashen blommar, så att bina når den.</p>' : ''}
   ${b.out ? '' : `<label class="lab" for="last">Vad växte här 2026</label><select id="last">${[['', 'Inte ifyllt'], ['tomato', 'Tomat'], ['potato', 'Potatis'], ['chili', 'Chili'], ['kale', 'Kål, rädisor eller pak choi'], ['squash', 'Squash eller gurka'], ['onion', 'Lök eller vitlök'], ['beans', 'Bönor eller ärtor'], ['roots', 'Morötter eller rödbetor'], ['other', 'Något annat'], ['none', 'Inget']].map(([v, t]) => `<option value="${v}" ${v === l ? 'selected' : ''}>${t}</option>`).join('')}</select>`}
   <label class="lab" for="note">${b.out ? 'Anteckningar' : 'Anteckningar för bädden'}</label><textarea id="note" rows="3" maxlength="1500" data-k="note-${id}">${esc(get('note-' + id, ''))}</textarea>`;
}

/** The cabin has no plants: its jobs for the year and a place to write down what is broken. */
function drawCabin() {
  const row = ([id, a, z, t]) => `<li>${get('t-' + id) === true ? '✓ ' : ''}<b>${t}</b>, ${low(MN[a])}${z > a ? ' till ' + low(MN[z]) : ''}</li>`;
  return `<h3>Stugan</h3>
   <label class="lab" for="note">Det här behöver fixas</label><textarea id="note" rows="5" maxlength="1500" placeholder="Till exempel: flagnad färg på norra sidan" data-k="note-stuga">${esc(get('note-stuga', ''))}</textarea>
   <p class="sub">Vill ni bocka av något? Lägg det i Vår lista under I dag.</p>
   <span class="lab">Varje år</span><ul>${JOBS.filter(j => j[6] === 'cabin').map(row).join('')}</ul>
   <p class="sub">Uppgifterna bockas av under Månad.</p>`;
}

/* ---------- Year ---------- */
function drawYear() {
  const bar = (x, c, t) => flat(x).map(a => `<i class="${c}" title="${t}" style="left:${a[0] / 12 * 100}%;width:${Math.max(1.5, (Math.min(a[1], 12) - a[0]) / 12 * 100)}%"></i>`).join('');
  for (const x of document.querySelectorAll('#year [data-bed]')) x.textContent = bed(x.dataset.bed);
  $('title').textContent = 'Året'; $('who').textContent = 'Så, plantera och skörda';
  $('bars').innerHTML = '<div class="mon"><span></span><div>' + 'JFMAMJJASOND'.split('').map(m => `<span>${m}</span>`).join('') + '</div></div>' + ([...used()].map(k => { const c = C[k]; return `<div class="row"><b>${c.n}</b><div>${bar(c.i, 's1', 'Så inomhus')}${bar(c.b, 's2', 'Så i bädden')}${bar(c.p, 's3', 'Plantera ut')}${bar(c.h, 's4', 'Skörda')}</div></div>`; }).join('') || '<p class="sub">Välj grödor under Bäddar först.</p>');
}

/* ---------- Crops ---------- */
const seedLink = s => `<a href="${seedUrl(s[1])}">${s[2]}</a>`;
const seedLi = s => `<li>${seedLink(s)} <span class="sub">(${low(s[4])}, ${s[3]} dagar)</span><br>${names(s[5])}</li>`;
/** Packets we know about that were never put in. One that was removed stays removed. */
const homeMissing = () => HOME.map((h, i) => [homeId(i), ...h]).filter(([id]) => !(id in data.kv));
const packName = p => esc(p.name) + (p.year ? ` (bäst före ${p.year})` : '');
function drawSeeds() {
  const mine = packs(data.kv).sort((a, b) => a.name.localeCompare(b.name, 'sv')), left = toBuy(data.kv), base = SEEDS.filter(s => s[6]), more = SEEDS.filter(s => !s[6]), old = $('pc').value, year = new Date().getFullYear();
  $('pc').innerHTML = Object.keys(C).map(k => `<option value="${k}">${C[k].n}</option>`).join('') + '<option value="">Annat</option>'; if (old) $('pc').value = old;
  const open = [...document.querySelectorAll('#packs details[open]')].map(x => x.dataset.k);
  if (newPack !== null && mine.some(p => p.crop === newPack)) { open.push(newPack); newPack = null; }
  $('packsum').textContent = `Fröpåsar hemma (${mine.length})`; $('seedsum').textContent = `Fröer att köpa (${left.length} kvar)`;
  $('packs').innerHTML = [...Object.keys(C), ''].map(k => { const P = mine.filter(p => p.crop === k); return P.length ? `<details data-k="${k}" ${open.includes(k) ? 'open' : ''}><summary>${k ? C[k].n : 'Annat'} (${P.length})</summary><ul class="ck">${P.map(p => `<li class="own"><span class="pack"><b>${esc(p.name)}</b><span class="tip"><label>Bäst före <input type="text" class="py" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="år" data-year="${esc(p.id)}" aria-label="Bäst före, år, ${esc(p.name)}" value="${p.year || ''}"></label>${p.year && p.year < year ? ' Gammalt: provgro några frön först.' : ''}</span></span><button class="plain" data-del="${esc(p.id)}" aria-label="Ta bort ${esc(p.name)}">Ta bort</button></li>`).join('')}</ul></details>` : ''; }).join('') || '<p class="sub">Inga påsar inlagda än.</p>';
  const add = homeMissing().length; $('homeadd').hidden = !add; $('homeadd').textContent = `Lägg in ${add} påsar från fotona och beställningen`;
  const row = s => { const own = mine.filter(p => p.crop === s[0]); return `<li class="own"><label><input type="checkbox" id="seed-${s[1]}" ${get('seed-' + s[1], false) === true ? 'checked' : ''}><span><b>${s[2]}</b><span class="tip">${C[s[0]].n}, ${low(s[4])}${own.length ? '. Ni har redan: ' + own.map(packName).join(', ') : ''}</span></span></label><a href="${seedUrl(s[1])}" aria-label="${s[2]} i butiken">Butik</a></li>`; };
  $('seeds').innerHTML = `<p>Bocka av påsar ni har. Allt finns hos Runåbergs fröer, ${SEED_PRICE} kr per påse, och fanns i lager ${SEED_DATE}. Varför just de här sorterna står vid varje gröda längre ner.</p>
   <span class="lab">Grundlista: ${left.length ? `${left.length} av ${base.length} kvar att köpa, ${left.length * SEED_PRICE} kr` : 'allt finns hemma'}</span><ul class="ck">${base.map(row).join('')}</ul>
   <span class="lab">Tillägg: tidigare, senare eller roligare</span><ul class="ck">${more.map(row).join('')}</ul>
   <p class="sub">Lök: köp sättlök i en trädgårdsbutik på våren.</p>`;
}
function drawCrops() {
  const u = used(), old = $('hc').value, order = Object.keys(C).sort((a, b) => u.has(b) - u.has(a)), open = [...document.querySelectorAll('#cards details[open]')].map(x => x.dataset.k);
  $('title').textContent = 'Grödor'; $('who').textContent = 'Skötsel och skörd';
  const own = {}; for (const b of Object.keys(B)) for (const x of others(b)) (own[x] ||= []).push(place(b));
  $('hc').innerHTML = order.map(k => `<option value="${k}">${C[k].n}</option>`).join('') + Object.keys(own).map(x => `<option value="x:${esc(x)}">${esc(x)}</option>`).join(''); if (old) $('hc').value = old;
  const sum = {}; for (const e of entries('kg')) if (cropName(e.what) && e.n > 0) sum[e.what] = (sum[e.what] || 0) + e.n;
  drawSeeds();
  const n = x => dec(Math.round(x * 100) / 100), S = Object.entries(sum);
  $('hsum').textContent = S.length ? S.map(([k, x]) => `${cropName(k)} ${n(x)} kg`).join(', ') + `. Totalt ${n(S.reduce((a, x) => a + x[1], 0))} kg.` : 'Inget vägt än.';
  $('cards').innerHTML = Object.entries(own).map(([x, where]) => `<div class="panel" style="margin-bottom:8px"><b>${esc(x)}</b><p class="sub">Plats: ${esc(list(where))}. Egen växt, utan skötselråd.</p></div>`).join('') + order.map(k => { const c = C[k], seeds = SEEDS.filter(s => s[0] === k); return `<details class="crop" data-k="${k}" ${open.includes(k) ? 'open' : ''}><summary>${c.n}</summary><p class="sub">${u.has(k) ? 'Plats: ' + esc(list(Object.keys(B).filter(b => crops(b).includes(k)).map(place))) + '. ' : 'Inte med i planen. '}${dec(c.sp)} cm mellan plantorna, ${c.row} cm mellan raderna.</p><ul>${c.care.map(t => `<li>${t}</li>`).join('')}</ul>${seeds.length ? `<span class="lab">Fröer att köpa</span><ul>${seeds.map(seedLi).join('')}</ul>` : ''}</details>`; }).join('');
}

/* ---------- Build ---------- */
function check(b) {
  const v = MF.map(([f]) => parseFloat(String(get(`m-${b}-${f}`, '')).replace(',', '.'))), n = v.filter(x => x > 0).length;
  if (!n) return 'Inte mätt än.'; if (n < 6) return `${n} av 6 ifyllda.`;
  const [dw, dl, dd] = [0, 2, 4].map(i => Math.abs(v[i] - v[i + 1])), e = Math.hypot((v[0] + v[1]) / 2, (v[2] + v[3]) / 2);
  if (Math.abs((v[4] + v[5]) / 2 - e) > 8) return `Kontrollera siffrorna: en så stor bädd borde ha diagonaler på ungefär ${Math.round(e)} cm.`;
  return dd > 2 || dw > 2 || dl > 2 ? `Inte riktigt vinkelrät: diagonalerna skiljer ${dec(dd.toFixed(1))}, bredderna ${dec(dw.toFixed(1))} och längderna ${dec(dl.toFixed(1))} cm. Anpassa ramen efter bädden.` : 'Tillräckligt vinkelrät. Använd de här måtten.';
}
function drawBuild() {
  $('title').textContent = 'Bygg'; $('who').textContent = 'Ritningar, lock och mått';
  $('meas').innerHTML = TB.map(b => `<details class="crop" ${get(`m-${b}-w1`) ? 'open' : ''}><summary>${ebed(b)}</summary><div class="m">${MF.map(([f, t]) => `<label for="m-${b}-${f}">${t}<input type="text" inputmode="decimal" maxlength="10" id="m-${b}-${f}" data-k="m-${b}-${f}" value="${esc(get(`m-${b}-${f}`, ''))}"></label>`).join('')}</div><p class="res" id="r-${b}">${check(b)}</p></details>`).join('');
  for (const x of document.querySelectorAll('[data-bed]')) x.textContent = bed(x.dataset.bed);
  $('buildlist').innerHTML = BUILD.map(([id, t, tip]) => jobRow([id, 0, 0, t, tip])).join('');
}

/* ---------- drawing ---------- */
const DRAW = { today: drawToday, month: drawMonth, beds: drawBeds, year: drawYear, crops: drawCrops, build: drawBuild };
const SAY = { local: 'Bara på den här telefonen', full: 'Telefonen kunde inte spara', waiting: 'Väntar på täckning', offline: 'Ingen täckning, visar sparad kopia', synced: 'Delad', denied: 'Ingen åtkomst till trädgården', quota: 'Dagsgränsen är nådd, sparat på telefonen', error: 'Kunde inte synka', joining: 'Ansluter' };
let wantDraw = false, holdUntil = 0;
const typing = () => document.activeElement?.matches?.('main textarea,main input[type=text],main select');   // the name and code box is never redrawn, so it need not wait
function draw() {
  const s = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'winter', 'winter'];
  const m = ui.tab === 'month' ? ui.m : planMonth();
  document.documentElement.dataset.s = s[m]; if ($('scene').dataset.m !== String(m)) { $('scene').dataset.m = m; $('scene').innerHTML = scene(m); }
  DRAW[ui.tab]();
  for (const b of document.querySelectorAll('.tabs button')) { const on = b.dataset.t === ui.tab; b.setAttribute('aria-selected', on); $(b.dataset.t).hidden = !on; }
  $('sync').textContent = SAY[state]; $('sync').dataset.s = state; keep();
}
/** New data came in. Never redraw under someone who is typing. */
function refresh() { if (typing() || performance.now() < holdUntil) { wantDraw = true; return; } wantDraw = false; const f = document.activeElement?.id; draw(); if (f && document.activeElement?.id !== f) $(f)?.focus({ preventScroll: true }); }
const changed = x => { data = x; refresh(); };
const newState = x => {
  if (x === 'refused') { toast('Den delade trädgården tog inte emot ändringen, så den är inte sparad. Kontrollera telefonens datum och tid.'); setTimeout(refresh, 300); return; }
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
const entry = (type, what, extra = {}) => ({ type, what, by: ui.name || 'Någon', at: Date.now(), ...extra });
function addWater(what) {
  const id = store.add(entry('water', what)), undo = ['Ångra', () => store.remove(id)];
  const eve = Date.parse(addDays(local(Date.now()).date, -1) + 'T17:00:00Z');
  toast(what.endsWith('-damp') ? 'Noterat. Rådet väntar längre.' : 'Vattningen är sparad.', [['Det var i går', () => { store.remove(id); store.add(entry('water', what, { at: eve })); toast('Flyttat till i går kväll.'); }], undo]);
}

/* ---------- taps ---------- */
const on = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b, b.dataset); });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { document.activeElement?.blur?.(); ui.tab = b.dataset.t; draw(); scrollTo(0, 0); if (ui.tab === 'today') weather(); } });
const goM = m => { ui.m = Math.max(0, Math.min(11, m)); draw(); scrollTo(0, 0); };
on('pips', (b, s) => goM(+s.m)); on('prev', () => goM(ui.m - 1)); on('next', () => goM(ui.m + 1));
on('water', (b, s) => addWater(s.w));
on('roundlist', (b, s) => { const id = store.add(entry('round', s.r)); toast('Sparat.', [['Ångra', () => store.remove(id)]]); });
on('latest', (b, s) => { const e = data.log[s.x]; if (!e) return; const copy = { ...e }; store.remove(s.x); toast('Borttaget.', [['Ångra', () => store.add(copy, s.x)]]); });
function addTodo() {
  const t = $('newtodo').value.trim().slice(0, 200); if (!t) return $('newtodo').focus();
  $('newtodo').value = ''; $('newtodo').blur(); put('todo-' + Date.now().toString(36) + crypto.getRandomValues(new Uint32Array(1))[0].toString(36), t); toast('Tillagt i listan.');
}
$('todoaddb').addEventListener('click', addTodo); $('newtodo').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTodo(); } });
let newPack = null;                                                 // the crop of a packet just added: its group opens once
const addPack = () => {
  const name = $('pn').value.trim().slice(0, 60), year = $('py').value.trim(); if (!name) return $('pn').focus();
  if (year && !/^20\d\d$/.test(year)) return toast('Skriv året med fyra siffror, till exempel 2028.');
  for (const x of ['pn', 'py']) { $(x).value = ''; $(x).blur(); }
  newPack = $('pc').value;
  put('pack-' + Date.now().toString(36) + crypto.getRandomValues(new Uint32Array(1))[0].toString(36), packText($('pc').value, year, name)); toast(`${name} är inlagd.`);
};
$('padd').addEventListener('click', addPack); for (const x of ['pn', 'py']) $(x).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addPack(); } });
$('homeadd').addEventListener('click', () => { const add = homeMissing(); for (const [id, crop, name] of add) put(id, packText(crop, '', name)); toast(`${add.length} påsar är inlagda. Fyll i bäst före-året när ni går igenom dem.`); });
on('packs', (b, s) => { if (!s.del) return; const k = 'pack-' + s.del, was = get(k, ''); put(k, ''); toast('Borttagen.', [['Ångra', () => put(k, was)]]); });
on('todolist', (b, s) => { if (!s.del) return; const k = 'todo-' + s.del, was = get(k, ''); put(k, ''); toast('Borttaget.', [['Ångra', () => put(k, was)]]); });
on('visit', () => { const day = local(Date.now()).date, mine = entries('visit').find(e => e.what === day && e.by === ui.name); if (mine) store.remove(mine.id); else if (!ui.name) openJoin(); else store.add(entry('visit', day)); });
on('map', (b, s) => { ui.bed = s.b; draw(); }); on('around', (b, s) => { if (s.reset) return reset(beds.concat(ghOn() ? 'greenhouse' : []).filter(x => !others(x).length && !crops(x).some(k => C[k].per))); ui.bed = s.b; draw(); });
on('bed', (b, s) => {
  if (s.reset) return reset([ui.bed]);
  if (s.lid) {                                                     // cov also tells since when the rain is kept out, so write it only when it changes
    if (covered(ui.bed) !== (s.lid === 'on')) put('cov-' + ui.bed, s.lid === 'on');
    return put('lid-' + ui.bed, s.lid === 'on' ? 'open' : s.lid);
  }
  if ('pots' in s) return put('gh-pots', !!s.pots);
  if ('gh' in s) return put('gh-on', !!s.gh);
  if (!s.c) return;
  const c = crops(ui.bed), max = MAXCROPS;
  if (!c.includes(s.c) && !C[s.c].per && c.filter(k => !C[k].per).length >= max) return toast(`Bädden har redan ${max} ettåriga grödor. Ta bort en först.`);
  put('crop-' + ui.bed, (c.includes(s.c) ? c.filter(x => x !== s.c) : [...c, s.c]).join(','));
});
on('hadd', () => {
  const t = $('hk').value.trim().replace(',', '.'), n = Math.round(parseFloat(t) * 100) / 100, k = $('hc').value;
  if (!/^\d*\.?\d+$/.test(t) || !(n > 0 && n < 1000)) return toast('Skriv en vikt i kilo, till exempel 0,4.');
  $('hk').value = ''; $('hk').blur(); const id = store.add(entry('kg', k, { n })); toast(`${cropName(k)}: ${dec(n)} kg tillagt.`, [['Ångra', () => store.remove(id)]]);
});
document.addEventListener('change', e => { const t = e.target; if (t.type === 'checkbox' && /^(t|done|seed)-/.test(t.id)) put(t.id, t.checked); else if (t.id === 'last') { t.blur(); put('last-' + ui.bed, t.value); }
  else if (t.dataset.year) {
    const p = packs(data.kv).find(x => x.id === t.dataset.year), y = t.value.trim(); if (!p) return;
    if (y && !/^20\d\d$/.test(y)) { t.value = p.year || ''; return toast('Skriv året med fyra siffror, till exempel 2028.'); }
    put('pack-' + p.id, packText(p.crop, y, p.name));
  } });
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
const NOCODE = 'Ingen trädgård har den koden. Kontrollera att du kopierade hela.';
$('joinform').addEventListener('submit', async e => {
  e.preventDefault(); const name = $('jname').value.trim().slice(0, 30), code = cleanCode($('jcode').value);
  if (!name) { $('jerr').textContent = 'Skriv ditt namn först, så att den andra ser vem som gjort vad.'; return; }
  ui.name = name; keepLogin();
  if (!ready || !code || code === ui.code) { $('join').close(); refresh(); return; }
  if (!okCode(code)) { $('jerr').textContent = 'Det där ser inte ut som en trädgårdskod. Kopiera hela.'; return; }
  $('jgo').disabled = true; $('jerr').textContent = 'Ansluter.';
  try { await connect(code, { move: !ui.code && $('jmovebox').checked }); ui.code = code; ui.sure = true; ui.left = false; keepLogin(); remember(); $('join').close(); refresh(); navigator.storage?.persist?.().catch(() => {}); toast('Du är med i den delade trädgården. Telefonen kommer ihåg dig.'); }
  catch (x) {
    if (x.message === 'code') $('jerr').textContent = NOCODE;
    else if (ui.code) $('jerr').textContent = 'Kunde inte ansluta. Kontrollera täckningen och försök igen.';
    else { ui.code = code; ui.sure = false; ui.left = false; ui.move = $('jmovebox').checked; keepLogin(); remember(); $('join').close(); start(); }        // no signal: keep the code, so that nobody has to type it again
  }
  $('jgo').disabled = false;
});
$('jclose').addEventListener('click', () => $('join').close());
$('join').addEventListener('close', () => refresh());
$('jleave').addEventListener('click', () => { ui.code = ''; ui.left = true; keepLogin(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); store.close(); $('join').close(); store = openLocal(changed, newState); toast('Telefonen har lämnat den delade trädgården. Inget togs bort där.'); });
$('jshare').addEventListener('click', async () => {
  const url = location.origin + location.pathname + '#g=' + ui.code;
  try { if (navigator.share) await navigator.share({ title: 'Vår trädgård', url }); else { await navigator.clipboard.writeText(url); $('jerr').textContent = 'Länken är kopierad. Skicka den bara till dem som får ändra i trädgården.'; } } catch { $('jerr').textContent = 'Inte delat. Koden står i rutan ovanför.'; }
});
$('sync').addEventListener('click', () => openJoin());

/* A known garden: show it, keep taps until it has opened, and try again until it does. */
function start() { store?.close?.(); store = openWaiting(ui.code, changed); remember(); open(); }
let trying = false, retry;
async function open() {
  if (trying || !store?.handOver || !ui.code) return; trying = true; clearTimeout(retry);
  try { await connect(ui.code, { known: ui.sure !== false, move: !!ui.move }); ui.sure = true; ui.move = false; keepLogin(); refresh(); }
  catch (x) {
    if (x.message === 'code') { const c = ui.code; ui.code = ''; ui.sure = true; keepLogin(); store.close(); store = openLocal(changed, newState); openJoin(c); $('jerr').textContent = NOCODE; }
    else { newState('error'); toast('Ingen kontakt med den delade trädgården. Det du trycker sparas här och skickas senare.'); retry = setTimeout(open, 30000); }
  }
  trying = false;
}

/* ---------- start ---------- */
if (ui.m === null) ui.m = planMonth();
if (!DRAW[ui.tab]) ui.tab = 'today';
const iconName = ICON && /&n=([^&]*)/.exec(location.hash)?.[1];
const invite = okCode(cleanCode(location.hash)) && location.hash.startsWith('#g=') ? cleanCode(location.hash) : '';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);    // keep the code out of the address bar
if (ICON && ready && invite && !ui.code && !ui.left && iconName) {            // opened from the icon: log in from its address
  try { ui.name = ui.name || decodeURIComponent(iconName).trim().slice(0, 30); } catch { /* broken name: ask for it */ }
  if (ui.name) { ui.code = invite; ui.sure = false; keepLogin(); }
}
draw(); weather();
if (ready && ui.code) start(); else store = openLocal(changed, newState);
addEventListener('online', open); document.addEventListener('visibilitychange', () => { if (!document.hidden) open(); });
if (ready && (invite && invite !== ui.code || !ui.name)) openJoin(invite || ui.code);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
