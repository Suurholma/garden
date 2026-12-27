/* Test only: moves the clock and answers instead of SMHI. ?date=2027-07-10&wx=dry|wet|frost|storm|blight|down */
(() => {
  const q = new URLSearchParams(location.search), D = Date, start = q.get('date') ? D.parse(q.get('date') + (q.get('date').length > 10 ? '' : 'T10:00:00Z')) : D.now(), shift = start - D.now(), kind = q.get('wx') || 'dry';
  /* &ios=1: pretend to be Safari on an iPhone, &ios=icon: opened from the home screen icon */
  if (q.get('ios')) { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; test)' }); Object.defineProperty(navigator, 'standalone', { get: () => q.get('ios') === 'icon' }); }
  window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [D.now() + shift])); } static now() { return D.now() + shift; } };
  const real = window.fetch, day = 864e5, ref = t => new D(t).toISOString().slice(0, 10), now = start;
  const W = { dry: [12, 24, 0], wet: [11, 18, 7], frost: [-1, 12, 0], storm: [9, 15, 1], blight: [13, 20, .5] }[kind] || [12, 24, 0];
  window.fetch = (u, o) => {
    u = String(u); if (!u.includes('smhi.se')) return real(u, o);
    if (kind === 'down') return Promise.reject(new Error('down'));
    const past = f => ({ value: Array.from({ length: 70 }, (_, i) => ({ ref: ref(now - (70 - i) * day), value: String(f(i)) })) });
    const j = u.includes('metfcst') ? { timeSeries: Array.from({ length: 120 }, (_, i) => { const e = now + (i + 1) * 36e5, h = new D(e).getUTCHours(); return { time: new D(e).toISOString(), intervalParametersStartTime: new D(e - 36e5).toISOString(), data: { air_temperature: W[0] + (W[1] - W[0]) * (1 - Math.abs(h - 13) / 12), precipitation_amount_mean: W[2] / 24, relative_humidity: kind === 'blight' && (h < 8) ? 95 : 60, wind_speed: 2, wind_speed_of_gust: kind === 'storm' ? 23 : 6, cloud_area_fraction: 1, precipitation_frozen_part: 0 } }; }) }
      : u.includes('/parameter/5/') ? past(() => W[2]) : u.includes('/parameter/19/') ? past(() => W[0]) : u.includes('/parameter/20/') ? past(() => W[1]) : { value: [] };
    return Promise.resolve(new Response(JSON.stringify(j)));
  };
})();
