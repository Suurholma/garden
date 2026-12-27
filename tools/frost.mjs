/* Daily frost check, run by GitHub (.github/workflows/frost.yml). Gives a title and a text when frost is possible within two nights.
   With the secret GARDEN_CODE it reads the ticks in the shared garden: silent until the first planting is ticked, and again
   once the tender crops are cleared. Without the code, or if the ticks can't be read, it goes by date: 15 April to 31 October.
   Started by hand (TEST=yes) it always sends a test, so that the e-mail itself can be tried in any season. */
import fs from 'node:fs'; import { URLS, toDays, frostLevel, local, gap, nightName } from '../advice.js'; import { planted } from '../data.js'; import { firebaseConfig as F } from '../config.js';
const now = Date.now(), today = local(now).date, md = today.slice(5), out = process.env.GITHUB_OUTPUT, code = (process.env.GARDEN_CODE || '').trim().replace(/^.*#g=/, ''), test = process.env.TEST === 'yes';
const json = async (url, opt = {}) => { const r = await fetch(url, { signal: AbortSignal.timeout(20000), ...opt }); if (!r.ok) throw new Error('status ' + r.status); return r.json(); };
async function again(f, tries = 3) {                                          // one short outage must not cost a frost warning
  try { return await f(); } catch (x) { if (tries <= 1) throw x; console.log('Trying again: ' + x.message); await new Promise(g => setTimeout(g, +process.env.WAIT || 10000)); return again(f, tries - 1); }
}
/** Signs in without a name like the app does, reads the ticks, and removes that sign-in again. Never prints the code or the ticks. */
async function ticks() {
  const post = (what, body) => json(`https://identitytoolkit.googleapis.com/v1/accounts:${what}?key=${F.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const { idToken } = await post('signUp', { returnSecureToken: true }), on = new Set();
  try {
    let page = '';
    do {
      const r = await json(`https://firestore.googleapis.com/v1/projects/${F.projectId}/databases/(default)/documents/gardens/${encodeURIComponent(code)}/kv?pageSize=300${page && '&pageToken=' + encodeURIComponent(page)}`, { headers: { Authorization: 'Bearer ' + idToken } });
      for (const x of r.documents || []) if (x.fields?.v?.booleanValue === true) on.add(x.name.split('/').pop());
      page = r.nextPageToken || '';
    } while (page);
  } finally { await post('delete', { idToken }).catch(() => {}); }
  return planted(id => on.has('t-' + id));
}
const send = (title, body) => { console.log(title); if (out) fs.appendFileSync(out, `title=${title}\nbody=${body}\n`); };
let plan = null, note = '';
if (code) try { plan = await again(ticks); } catch (x) { console.log('Could not read the ticks: ' + x.message); note = ' Appens lista gick inte att läsa, så detta går efter datum.'; }
if (!test && plan && !plan.any) { console.log('Nothing planted yet, or the season is over.'); process.exit(0); }
if (!test && !plan && process.env.ANY_DATE !== 'yes' && (md < '04-15' || md > '10-31')) { console.log('Outside the season.'); process.exit(0); }
const days = toDays({ fc: await again(() => json(URLS.fc)) }, now);
if (!days.some(d => d.night)) throw new Error('No nights in the forecast');    // a changed format must show as a failed run, not as "no frost"
if (test) {
  const n = days.find(d => d.night && d.date >= today), how = plan ? 'Listan i appen gick att läsa. Riktiga varningar kommer först när en plantering är avbockad.' : code ? 'Listan i appen gick INTE att läsa. Kontrollera hemligheten GARDEN_CODE.' : 'Hemligheten GARDEN_CODE saknas, så varningarna går efter datum: 15 april till 31 oktober.';
  send(`Test av frostmejlet: kommande natt blir ${Math.round(n.night.t)} °C (${today})`, how); process.exit(0);
}
const hit = days.filter(d => d.night && gap(today, d.date) >= 0 && gap(today, d.date) <= 1)
  .map(d => ({ n: gap(today, d.date), t: Math.round(d.night.t), f: frostLevel(d.night.t, d.night.cloud, d.night.wind) })).find(d => d.f);
if (!hit) { console.log('No frost in sight.'); process.exit(0); }
send(`${nightName(hit.n)}: ${hit.f === 'frost' ? 'frost' : 'risk för markfrost'}, ${hit.t} °C (${today})`, 'Täck frostkänsliga plantor med fiberduk före solnedgången, eller ta in dem. Efter SMHI:s prognos.' + note);
