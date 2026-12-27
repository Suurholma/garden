/* Daily frost check, run by GitHub (.github/workflows/frost.yml). Prints a title and a text when frost is possible within two nights.
   It does not know what is planted, so it only runs from 15 April to 31 October.
   Started by hand (TEST=yes) it always sends a test, so that the e-mail itself can be tried in any season. */
import fs from 'node:fs'; import { URLS, toDays, frostLevel, local, gap } from '../advice.js';
const now = Date.now(), today = local(now).date, md = today.slice(5), out = process.env.GITHUB_OUTPUT;
if (process.env.TEST !== 'yes' && process.env.ANY_DATE !== 'yes' && (md < '04-15' || md > '10-31')) { console.log('Outside the season.'); process.exit(0); }
async function forecast(tries = 3) {                                      // one short outage must not cost a frost warning
  try { const r = await fetch(URLS.fc, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('SMHI answered ' + r.status); return await r.json(); }
  catch (x) { if (tries <= 1) throw x; console.log('Trying again: ' + x.message); await new Promise(f => setTimeout(f, 10000)); return forecast(tries - 1); }
}
const send = title => { console.log(title); if (out) fs.appendFileSync(out, `title=${title}\n`); };
const days = toDays({ fc: await forecast() }, now);
if (!days.some(d => d.night)) throw new Error('No nights in the forecast');    // a changed format must show as a failed run, not as "no frost"
if (process.env.TEST === 'yes') { const n = days.find(d => d.night && d.date >= today); send(`Test of the frost e-mail: the coming night is ${Math.round(n.night.t)} °C (${today})`); process.exit(0); }
const hit = days.filter(d => d.night && gap(today, d.date) >= 0 && gap(today, d.date) <= 1)
  .map(d => ({ n: gap(today, d.date), t: Math.round(d.night.t), f: frostLevel(d.night.t, d.night.cloud, d.night.wind) })).find(d => d.f);
if (!hit) { console.log('No frost in sight.'); process.exit(0); }
const title = `${hit.n ? 'Tomorrow night' : 'Tonight'}: ${hit.f === 'frost' ? 'frost' : 'risk of ground frost'}, ${hit.t} °C (${today})`;
send(title);
