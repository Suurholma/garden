/* Daily frost check, run by GitHub (.github/workflows/frost.yml). Prints a title and a text when frost is possible within two nights.
   It does not know what is planted, so it only runs from 15 April to 31 October. */
import fs from 'node:fs'; import { URLS, toDays, frostLevel, local, gap } from '../advice.js';
const now = Date.now(), today = local(now).date, md = today.slice(5), out = process.env.GITHUB_OUTPUT;
if (process.env.ANY_DATE !== 'yes' && (md < '04-15' || md > '10-31')) { console.log('Outside the season.'); process.exit(0); }
const r = await fetch(URLS.fc); if (!r.ok) throw new Error('SMHI answered ' + r.status);
const hit = toDays({ fc: await r.json() }, now).filter(d => d.night && gap(today, d.date) >= 0 && gap(today, d.date) <= 1)
  .map(d => ({ n: gap(today, d.date), t: Math.round(d.night.t), f: frostLevel(d.night.t, d.night.cloud, d.night.wind) })).find(d => d.f);
if (!hit) { console.log('No frost in sight.'); process.exit(0); }
const title = `${hit.n ? 'Tomorrow night' : 'Tonight'}: ${hit.f === 'frost' ? 'frost' : 'risk of ground frost'}, ${hit.t} °C (${today})`;
console.log(title); if (out) fs.appendFileSync(out, `title=${title}\n`);
