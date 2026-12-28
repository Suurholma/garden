/* The picture on top of every page: seeds in January, sprouts in spring, harvest in autumn, snow in winter.
   scene(m) takes a month, 0 to 11, and gives an SVG. It only draws: nothing in it depends on what is saved. */
const SKY = ['#c9d6df', '#cfdde6', '#cfe3ea', '#c8e4ee', '#bfe3f0', '#b5e0f2', '#aedcf2', '#f6dfae', '#f3cf9b', '#e8c3a0', '#cbd0d6', '#c2cdd8'];
const GROW = [0, 0, .12, .24, .4, .65, .88, 1, 1, .55, 0, 0];           // how big the plants are
const TEXT = ['Fröna väntar i jorden', 'Fröna väntar i jorden', 'De första groddarna', 'Groddarna växer', 'Små plantor', 'Plantorna tar fart', 'Blommor och de första frukterna', 'Skörd', 'Skörd', 'Den sista skörden', 'Bara grönkålen står kvar', 'Snö på bäddarna'];
const Y = 74;                                                            // where the ground starts
const leaf = (x, y, r, c = '#4f8f3a') => `<path fill="${c}" d="M${x} ${y}q${-r} ${-r} ${-r * 1.8} 0q${r * .8} ${r * .7} ${r * 1.8} 0q${r} ${-r} ${r * 1.8} 0q${-r * .8} ${r * .7} ${-r * 1.8} 0"/>`;
const stem = (x, h, w = 3) => `<path stroke="#3f7a30" stroke-width="${w}" stroke-linecap="round" d="M${x} ${Y + 1}V${Y - h}"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const seed = x => `<ellipse cx="${x}" cy="${Y + 13}" rx="3.4" ry="2.4" fill="#ead9b5"/>`;
/** A stem with pairs of leaves, and fruit or flowers beside them. */
const bush = (x, h, fruit) => stem(x, h) + [.4, .7, 1].map(q => leaf(x, Y - h * q, 3 + h * .1)).join('') + (fruit ? [[-8, .3], [8, .45], [-7, .62], [7, .78]].map(([dx, q]) => fruit(x + dx, Y - h * q)).join('') : '');
const chili = c => (x, y) => `<path fill="${c}" d="M${x - 2.4} ${y}h4.8q1 8 -3.4 12q-2.4 -5 -1.4 -12"/>`;
const carrot = (x, g) => `<path fill="#ee7f2d" d="M${x - 5 * g} ${Y + 1}h${10 * g}q-1 ${14 * g} ${-5 * g} ${22 * g}q${-4 * g} ${-8 * g} ${-5 * g} ${-22 * g}"/>` + [-5, 0, 5].map(a => `<path stroke="#4f8f3a" stroke-width="2.4" stroke-linecap="round" d="M${x} ${Y + 1}q${a * .4} ${-10 * g} ${a * g * 1.6} ${-22 * g}"/>`).join('');
const pumpkin = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.25}" ry="${r}" fill="#e2701c"/><ellipse cx="${x}" cy="${y}" rx="${r * .55}" ry="${r}" fill="#f08a35"/><path stroke="#3f7a30" stroke-width="3" stroke-linecap="round" d="M${x} ${y - r}v-4"/>`;
const sunflower = (x, h, open) => stem(x, h) + [.35, .62].map(q => leaf(x, Y - h * q, 4 + h * .07)).join('') + (open ? Array.from({ length: 12 }, (_, i) => `<ellipse cx="${x}" cy="${Y - h - 8}" rx="2.6" ry="5" fill="#f5c518" transform="rotate(${i * 30} ${x} ${Y - h})"/>`).join('') + dot(x, Y - h, 5.5, '#5a3420') : '');
const kale = (x, g) => stem(x, 22 * g, 4) + [[-9, 14], [9, 14], [-6, 22], [6, 22], [0, 28]].map(([dx, y]) => dot(x + dx * g, Y - y * g, 7 * g, '#2c6e57')).join('') + [[-9, 15], [9, 15], [0, 28]].map(([dx, y]) => dot(x + dx * g, Y - y * g, 3.4 * g, '#4f9a7c')).join('');

export function scene(m) {
  const g = GROW[m], snow = m === 11 || m < 2, cold = m > 9 || m < 2, ripe = m > 6 && m < 10, late = m === 9;
  const red = ripe ? '#d8321f' : '#8fbf3f', crops = [40, 100, 155, 205, 265];
  let p = '';
  if (!g) p = m < 2 ? [...crops, 325].map(seed).join('') + [70, 128, 180, 235, 295].map(seed).join('') : '';
  else if (g < .3) p = crops.map((x, i) => stem(x, 60 * g + i % 2 * 3, 2.6) + leaf(x, Y - 60 * g - i % 2 * 3, 4 + 8 * g, '#6fae45')).join('');
  else {
    p = carrot(40, late ? 1 : g);
    if (!late) p += bush(100, 48 * g, m > 5 && ((x, y) => dot(x, y, 4.6, red))) + bush(205, 34 * g, m > 5 && chili(red));
    p += sunflower(155, late ? 50 : 56 * g, m > 5);
    p += `<path fill="none" stroke="#3f7a30" stroke-width="3" d="M238 ${Y}q${24 * g} ${-16 * g} ${58 * g} -2"/>` + (late ? '' : leaf(250, Y - 9 * g, 9 * g) + leaf(274, Y - 11 * g, 10 * g)) + (m === 6 ? dot(262, Y - 5, 4.5, '#f5c518') : ripe ? pumpkin(272, Y - 8, m === 7 ? 9 : 12) : '');
    if (late) p += '<g><path fill="#b98a4a" d="M88 54h46v21H88z"/><path stroke="#8a6230" stroke-width="2" d="M88 61h46M88 68h46"/>' + [[96, 51, '#d8321f'], [106, 49, '#e2701c'], [117, 51, '#d8321f'], [127, 50, '#8fbf3f']].map(([x, y, c]) => dot(x, y, 6, c)).join('') + '</g>';
  }
  if (m > 3 || m < 2) p += m < 2 ? '' : kale(325, m > 6 || m === 10 ? 1 : g);
  const sun = cold ? [318, 30, 9, '#f4ecd2'] : [318 - (m === 5 || m === 6 ? 12 : 0), m > 3 && m < 8 ? 18 : 25, 11, '#f7c948'];
  const flakes = snow ? [[24, 20], [66, 38], [112, 14], [150, 46], [190, 24], [232, 40], [262, 12], [346, 52]].map(([x, y]) => dot(x, y, 2, '#fff')).join('') : '';
  return `<svg viewBox="0 0 360 104" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${TEXT[m]}"><rect width="360" height="104" fill="${SKY[m]}"/>${dot(...sun)}<path fill="${snow ? '#e3ebee' : cold ? '#a3a98f' : '#8fb56a'}" d="M0 66Q90 48 190 62T360 56V104H0z"/><path fill="#4a3122" d="M0 ${Y}H360V104H0z"/><path fill="#5d4030" d="M0 ${Y}H360v4H0z"/>${p}${snow ? `<path fill="#fff" d="M0 ${Y - 3}q30 -4 60 0t60 0t60 0t60 0t60 0t60 0v7H0z"/>` + (m === 11 ? dot(325, Y - 35, 6, '#fff') + dot(317, Y - 21, 4, '#fff') + dot(334, Y - 21, 4, '#fff') : '') : ''}${flakes}</svg>`;
}
