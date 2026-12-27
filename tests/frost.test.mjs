/* The daily frost job, with stand-ins for SMHI and Firebase. Run: node --test tests/frost.test.mjs */
import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL(p, import.meta.url));
function run({ on = [], broken = false, test: hand = false, code = 'secretsecretsecret1', temp = -3 }) {
  const fake = `const h=36e5,t0=Math.ceil(Date.now()/h)*h;globalThis.fetch=async u=>{const ok=o=>({ok:true,json:async()=>o});u=String(u);
    if(u.includes('smhi'))return ok({timeSeries:Array.from({length:60},(_,i)=>({time:new Date(t0+i*h).toISOString(),intervalParametersStartTime:new Date(t0+(i-1)*h).toISOString(),data:{air_temperature:${temp},cloud_area_fraction:0,wind_speed:1}}))});
    if(${broken})return{ok:false,status:403};if(u.includes('signUp'))return ok({idToken:'x'});if(u.includes(':delete')){console.log('signed out');return ok({})}
    return ok({documents:${JSON.stringify(on.map(id => ({ name: 'a/kv/t-' + id, fields: { v: { booleanValue: true } } })))}})};`;
  const r = spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(fake), at('../tools/frost.mjs')], { encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: '', GARDEN_CODE: code, TEST: hand ? 'yes' : 'no', ANY_DATE: 'yes', WAIT: '1' } });
  assert.equal(r.status, 0, r.stderr); assert.ok(!r.stdout.includes('secretsecret'), 'the code must never be printed'); return r.stdout;
}
test('nothing planted: silent', () => assert.match(run({}), /Nothing planted yet/));
test('planted: warns, and the temporary sign-in is removed', () => { const o = run({ on: ['tom5'] }); assert.match(o, /: frost, -3/); assert.match(o, /signed out/); });
test('tender crops cleared: silent', () => assert.match(run({ on: ['tom5', 'frost'] }), /season is over/));
test('planted but warm: silent', () => assert.match(run({ on: ['tom5'], temp: 12 }), /No frost in sight/));
test('ticks can not be read: warns by date anyway', () => assert.match(run({ broken: true }), /: frost, -3/));
test('no code: goes by date', () => assert.match(run({ code: '' }), /: frost, -3/));
test('started by hand: always a test', () => assert.match(run({ hand: true, test: true }), /Test av frostmejlet/));
