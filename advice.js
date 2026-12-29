/* Weather and watering rules. No page code here, so the tests and the daily frost job can use the same file.
   Water balance: FAO Irrigation and Drainage Paper 56 (reference evaporation by Hargreaves, crop factor, soil store).
   Blight: Hutton Criteria. Frost limits: my own cautious rule, since SMHI gives no official frost warnings. */

export const PLACE = { lat: 57.71, lon: 11.98, station: 71420 };          // rounded to about 1 km on purpose
const DAY = 864e5, TZ = 'Europe/Stockholm';
const FMT = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' });
/** Swedish date and hour of a moment, whatever time zone the device is in. */
export function local(ms) {
  const p = Object.fromEntries(FMT.formatToParts(ms).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour };
}
export const addDays = (date, n) => new Date(Date.parse(date + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10);
export const gap = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / DAY);

/* ---------- evaporation ---------- */
/** Sunshine above the atmosphere, as mm of evaporation per day (FAO-56 eq. 21). */
export function sunMm(date, lat = PLACE.lat) {
  const j = gap(date.slice(0, 4) + '-01-01', date) + 1, r = lat * Math.PI / 180;
  const dr = 1 + .033 * Math.cos(2 * Math.PI * j / 365), dec = .409 * Math.sin(2 * Math.PI * j / 365 - 1.39);
  const w = Math.acos(Math.max(-1, Math.min(1, -Math.tan(r) * Math.tan(dec))));
  return .408 * 24 * 60 / Math.PI * .082 * dr * (w * Math.sin(r) * Math.sin(dec) + Math.cos(r) * Math.cos(dec) * Math.sin(w));
}
/** Reference evaporation in mm per day (Hargreaves, FAO-56 eq. 52). */
export const et0 = (date, tmin, tmax) => Math.max(0, .0023 * sunMm(date) * ((tmin + tmax) / 2 + 17.8) * Math.sqrt(Math.max(0, tmax - tmin)));
/* How thirsty the beds are by month: small plants in spring, full leaves in July and August (between FAO's 0.7 and 1.05). */
const THIRST = [.4, .4, .5, .7, .7, .9, 1.05, 1.05, .95, .7, .5, .4];

/* ---------- places to water ---------- */
/* limit: mm that may dry out before watering. About 45 mm in 30 cm of good soil, of which a third is easy to reach.
   Pots and the greenhouse hold less. air: share of outdoor evaporation. Both are estimates to be corrected by "Still damp". */
export const ZONES = {
  greenhouse: { n: 'Växthus', rain: false, limit: 10, air: .8 },
  pots: { n: 'Krukor i växthuset', rain: false, limit: 4, air: .8 },
  covered: { n: 'Täckta bäddar', rain: false, limit: 15, air: .8 },
  open: { n: 'Öppna bäddar', rain: true, limit: 15, air: 1 }
};

/** Runs the water balance day by day.
 *  days: [{date,tmin,tmax,rain}] in order, forecast included. log: [{what:'watered'|'damp', at}] for this place.
 *  coveredAt: when the cover went on. Rain before that day still counts.
 *  Returns [{date, dry}] where dry is the mm missing at the end of each day. */
export function balance(zone, days, log, today = null, hourNow = 24, coveredAt = 0) {
  const z = ZONES[zone], out = [], from = coveredAt ? local(coveredAt).date : '';
  const by = {};
  for (const e of log) { const t = local(e.at); (by[t.date] ||= []).push({ what: e.what, hour: t.hour, at: e.at }); }
  let dry = 0;
  for (const d of days) {
    const use = et0(d.date, d.tmin, d.tmax) * THIRST[+d.date.slice(5, 7) - 1] * z.air;
    const part = h => Math.max(0, Math.min(1, (h - 7) / 13));             // evaporation happens between 7 and 20
    const rain = z.rain || d.date < from ? d.rain || 0 : 0;
    let done = 0;
    const full = z.limit * 2;                                             // soil this dry gives off almost nothing more
    const step = to => { dry = Math.min(full, dry + use * (to - done)); done = to; };
    for (const e of (by[d.date] || []).sort((a, b) => a.at - b.at)) {
      step(Math.max(done, part(e.hour)));
      dry = e.what === 'watered' ? 0 : Math.min(dry, z.limit * .5);       // "still damp": at most half used
    }
    let now;
    if (d.date === today) { const p = Math.max(done, part(hourNow)); now = Math.max(0, Math.min(full, dry + use * (p - done)) - (d.rainSoFar ?? 0) * (z.rain ? 1 : 0)); }
    step(1);
    dry = Math.max(0, dry - rain);
    out.push({ date: d.date, dry, now });
  }
  return out;
}

/** Watering advice for one place. area in m2 is only used for the amount. */
export function water(zone, days, log, nowMs, area = 0, coveredAt = 0) {
  const { date: today, hour } = local(nowMs), z = ZONES[zone];
  const b = balance(zone, days, log, today, hour, coveredAt), i = b.findIndex(x => x.date === today);
  if (i < 0) return { state: 'unknown', text: 'Inga väderdata just nu. Känn på jorden ett finger djupt.' };
  const dry = b[i].now, last = log.filter(e => e.what === 'watered').reduce((m, e) => Math.max(m, e.at), 0);
  const soon = days.slice(i, i + 2).reduce((s, d, k) => s + (k ? d.rain || 0 : Math.max(0, (d.rain || 0) - (d.rainSoFar || 0))), 0);
  const next = b.slice(i).find(x => x.dry >= z.limit), mm = Math.max(3, Math.round(dry));
  const amount = `ungefär ${mm} liter per m²` + (area ? `, ${Math.max(10, Math.round(mm * area / 10) * 10)} liter totalt` : '');
  const r = { dry, last, soon, limit: z.limit, next: next?.date, mm };
  if (dry >= z.limit) {
    if (z.rain && soon >= dry * .7 && dry < z.limit * 1.6) return { ...r, state: 'wait', text: `Torrt, men ungefär ${Math.round(soon)} mm regn väntas till i morgon kväll. Avvakta.` };
    return { ...r, state: 'now', text: `Troligen torrt. Känn på jorden ett finger djupt, och ge ${amount} om den är torr.` };
  }
  if (next && gap(today, next.date) <= 1) return { ...r, state: 'soon', text: `Det räcker i dag. Troligen torrt ${gap(today, next.date) ? 'i morgon' : 'i kväll'}.` };
  return { ...r, state: 'ok', text: next ? `Tillräckligt fuktigt. Troligen torrt om ungefär ${gap(today, next.date)} dagar.` : 'Tillräckligt fuktigt de närmaste dagarna.' };
}

/* ---------- SMHI data ---------- */
const num = x => x === undefined || x === null || +x === 9999 ? null : +x;
const obsUrl = (p, per) => `https://opendata-download-metobs.smhi.se/api/version/1.0/parameter/${p}/station/${PLACE.station}/period/${per}/data.json`;
export const URLS = {
  fc: `https://opendata-download-metfcst.smhi.se/api/category/snow1g/version/1/geotype/point/lon/${PLACE.lon}/lat/${PLACE.lat}/data.json`,
  rain: obsUrl(5, 'latest-months'), tmin: obsUrl(19, 'latest-months'), tmax: obsUrl(20, 'latest-months'), hour: obsUrl(7, 'latest-day')
};

/** Joins measurements and forecast into one list of days. Any part except the forecast may be missing. */
export function toDays({ fc, rain, tmin, tmax, hour }, nowMs, back = 60) {
  const today = local(nowMs).date, D = {}, day = date => D[date] ||= { date };
  const daily = (src, key) => { for (const v of src?.value || []) { const x = num(v.value); if (x !== null && v.ref < today) day(v.ref)[key] = x; } };
  daily(rain, 'rain'); daily(tmin, 'tmin'); daily(tmax, 'tmax');
  for (const s of fc?.timeSeries || []) {
    const end = Date.parse(s.time), start = Date.parse(s.intervalParametersStartTime), v = s.data, hours = Math.max(1, (end - start) / 36e5);
    if (end <= nowMs - 36e5) continue;
    const t = local(end - 1), d = day(t.date), T = num(v.air_temperature), mm = num(v.precipitation_amount_mean) ?? 0;
    if (T !== null) { d.fmin = Math.min(d.fmin ?? 99, T); d.fmax = Math.max(d.fmax ?? -99, T); }
    d.frain = (d.frain || 0) + mm;
    d.gust = Math.max(d.gust || 0, num(v.wind_speed_of_gust) ?? 0);
    if ((num(v.precipitation_frozen_part) ?? 0) >= 50) d.snow = (d.snow || 0) + mm;
    if ((num(v.relative_humidity) ?? 0) >= 90) d.wet = (d.wet || 0) + hours;
    d.hours = (d.hours || 0) + hours;
    /* the night that starts this evening: 18 to 09 */
    const h = local(end).hour, nightOf = h >= 18 ? local(end).date : h <= 9 ? addDays(local(end).date, -1) : null;
    if (nightOf && T !== null) { const n = day(nightOf); if (!n.night || T < n.night.t) n.night = { t: T, cloud: num(v.cloud_area_fraction) ?? 8, wind: num(v.wind_speed) ?? 9 }; }
  }
  /* rain that has fallen today: SMHI's daily sum runs from 06 UTC to 06 UTC */
  const since = Date.parse(today + 'T06:00:00Z');
  const fallen = (hour?.value || []).filter(v => v.date > since).reduce((s, v) => s + (num(v.value) ?? 0), 0);
  const list = Object.values(D).filter(d => d.date >= addDays(today, -back)).sort((a, b) => a.date < b.date ? -1 : 1);
  let prev = null;
  for (const d of list) {
    d.past = d.date < today;
    d.guess = d.past && (d.tmin === undefined || d.tmax === undefined);
    d.tmin ??= d.fmin ?? prev?.tmin ?? 8; d.tmax ??= d.fmax ?? prev?.tmax ?? 14;
    if (d.tmax < d.tmin) [d.tmin, d.tmax] = [d.tmax, d.tmin];
    if (d.date === today) { d.rainSoFar = fallen; d.rain = fallen + (d.frain || 0); }
    else d.rain ??= d.frain ?? 0;
    prev = d;
  }
  /* a day the station missed would otherwise vanish from the balance */
  const full = [];
  for (const d of list) { while (full.length && gap(full.at(-1).date, d.date) > 1) full.push({ ...full.at(-1), date: addDays(full.at(-1).date, 1), rain: 0, guess: true }); full.push(d); }
  /* today must reach its real highest and lowest, also when the page is opened in the evening */
  const t = full.find(d => d.date === today), y = full.find(d => d.date === addDays(today, -1));
  if (t && y && local(nowMs).hour >= 12) { t.tmax = Math.max(t.tmax, Math.min(y.tmax, t.tmax + 6)); t.tmin = Math.min(t.tmin, y.tmin); }
  return full;
}

/* ---------- warnings ---------- */
/* Wind: 18 m/s is the estimated limit for a shut lid with both slide bolts on (3D model, Build it). 14 m/s leaves some margin. */
export const nightName = n => n < 0 ? 'Just nu' : n === 0 ? 'I natt' : n === 1 ? 'I morgon natt' : 'I övermorgon natt';
const dayName = n => n === 0 ? 'I dag' : n === 1 ? 'I morgon' : 'I övermorgon';
/** Risk of frost at plant height, from the lowest air temperature at 2 m. */
export function frostLevel(t, cloud = 8, wind = 9) {
  if (t <= 0) return 'frost';
  if (t <= 2 || (t <= 4 && cloud <= 4 && wind <= 3)) return 'risk';       // clear, calm nights: the ground is colder than the air
  return null;
}
/** plan: {any: something is planted, tender:[names that frost kills], indoors:[those in the greenhouse], salad: winter salad is planted, lids: a lid is built, lidded: the chili bed has one, vent: there is a greenhouse in use or a lid, blight:bool}.
 *  No frost warnings before the first planting is ticked. */
export function warnings(days, nowMs, plan) {
  const today = local(nowMs).date, m = +today.slice(5, 7), W = [];
  const early = local(nowMs).hour < 9;                                    // the night that began yesterday is still going on
  const near = days.filter(d => { const n = gap(today, d.date); return n >= (early ? -1 : 0) && n <= 2; });
  const add = (id, level, title, text) => { if (!W.some(w => w.id === id && w.level === level)) W.push({ id, level, title, text }); };
  const names = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' och ' + a.at(-1) : a[0];
  for (const d of near) {
    const n = gap(today, d.date), N = d.night;
    if (N) {
      const f = frostLevel(N.t, N.cloud, N.wind), T = Math.round(N.t);
      if (f && plan.any) {
        const what = plan.tender.length ? `Täck ${names(plan.tender)} med fiberduk före solnedgången, eller ta in dem.` : 'Inget frostkänsligt är planterat enligt listan. Täck gärna små plantor, och ta in det du avhärdar.';
        add('frost', f === 'frost' && plan.tender.length ? 'red' : 'amber', `${nightName(n)}: ${f === 'frost' ? 'frost' : 'risk för markfrost'}, ${T} °C`, `${what} ${f === 'risk' ? 'Marken kan frysa även när luften är över noll.' : ''}`.trim());
      } else if (f && N.t <= -5 && plan.salad) add('hard', 'amber', `${nightName(n)}: sträng frost, ${T} °C`, 'Lägg fiberduk över vintersalladen. Se till att inget vatten är kvar i slangarna.');
      else if (plan.tunnel?.length && !plan.lidded && N.t < 7) add('cold', 'info', `${nightName(n)}: ${T} °C`, `Lägg fiberduk över ${names(plan.tunnel)} före kvällen. Plantorna vill ha minst 7 °C.`);
      else if (N.t < 10 && plan.lidded && plan.tunnel?.length) add('cold', 'info', `${nightName(n)}: ${T} °C`, `Stäng locket över ${names(plan.tunnel)}${plan.indoors.length ? ' och stäng växthuset' : ''}. Plantorna vill ha minst 10 °C.`);
      else if (N.t < 10 && plan.indoors.length) add('cold', 'info', `${nightName(n)}: ${T} °C`, `Stäng växthuset. ${names(plan.indoors).replace(/^./, c => c.toUpperCase())} vill ha minst 10 °C.`);
    }
    if (n < 0) continue;
    if (d.tmax >= 25 && m >= 4 && m <= 9) add('heat', 'amber', `${dayName(n)}: ${Math.round(d.tmax)} °C`, `${plan.vent === false ? 'Ta av fiberduken' : 'Öppna växthuset och locken'} på morgonen. Vattna tidigt eller på kvällen.`);
    else if (plan.vent !== false && d.tmax >= 18 && m >= 3 && m <= 9) add('air', 'info', `${dayName(n)}: ${Math.round(d.tmax)} °C`, 'Vädra växthuset och öppna locken när solen är framme.');
    if (d.gust >= 18) add('wind', 'red', `${dayName(n)}: vindbyar på ${Math.round(d.gust)} m/s`, plan.lids ? 'Lossa den främre ribban på varje lock innan det börjar, och rulla plasten bakåt till gångjärnen. Stäng växthuset. Rör inte locken medan det blåser.' : 'Stäng växthuset och ta in lösa saker innan det börjar.');
    else if (d.gust >= 14) add('wind', 'amber', `${dayName(n)}: vindbyar på ${Math.round(d.gust)} m/s`, plan.lids ? 'Stäng locken med båda skjutreglarna och vingmuttrarna. Stäng växthusdörren.' : 'Stäng växthusdörren och ta in lösa saker.');
    if ((d.snow || 0) >= 5) add('snow', 'amber', `${dayName(n)}: snö, ungefär ${Math.round(d.snow)} mm i smält form`, 'Borsta av växthustaket och locken innan den blir tung.');
  }
  if (plan.blight && m >= 6 && m <= 9) for (let i = near.findIndex(d => d.date === today); i >= 0 && i + 1 < near.length; i++) {
    const ok = d => d.tmin >= 10 && (d.wet || 0) >= 6;
    if (ok(near[i]) && ok(near[i + 1])) { add('blight', 'amber', 'Väder för bladmögel', 'Två varma, fuktiga dagar i rad. Leta efter bruna fläckar på potatis- och tomatblad, och ta bort sjuka blad. Håll tomatbladen torra.'); break; }
  }
  const rank = { red: 0, amber: 1, info: 2 };
  return W.sort((a, b) => rank[a.level] - rank[b.level]);
}
