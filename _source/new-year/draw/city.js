// New Year's Eve in the city: the countdown stage, fireworks over the towers, medya noche in the street, and everybody in a party hat.
import { p, c, e, q, l, at, n1, rng, D7, DYES, thing, boxOf, cat, CATS, cake, folk, TONES } from './kit.js';
import { set, FOOD, star5 } from './props.js';

TONES.city = { dyes: ['#E3203F', '#FF8A2B', '#FFC42E', '#1F9E6B', '#3463D6', '#8A45CF', '#FF86B4', '#FFFBF0', '#251F3A'], few: {}, green: [160, .9], blue: [235, .9], warm: [55, .95] };
const X0 = 400, X1 = 1600, Y0 = 400; // the part of the page this picture takes up
const burst = (x, y, R, a, b, n = 18) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.283, u = Math.cos(t), v = Math.sin(t), k = i % 2 ? 1 : .8; return l(`M${n1(x + u * R * .3)} ${n1(y + v * R * .3)}L${n1(x + u * R * k)} ${n1(y + v * R * k)}`, i % 2 ? a : b, n1(R * .045)) + c(n1(x + u * R * (k + .12)), n1(y + v * R * (k + .12)), n1(R * .045), '#fff') + c(n1(x + u * R * .55 * k + v * 4), n1(y + v * R * .55 * k), n1(R * .03), b); }).join('') + c(x, y, n1(R * .07), '#fff');
const SKY = [[520, 520, 84, '#FF86B4', '#FFC42E'], [800, 470, 62, '#1FD1BE', '#FFFBF0'], [1230, 482, 78, '#FFC42E', '#FF8A2B'], [690, 610, 46, '#FFC42E', '#FF5B6E'], [1130, 610, 44, '#FF86B4', '#fff']];
const land = () => {
  const r = rng(88); let g = `<linearGradient id="ny" x2="0" y2="1"><stop stop-color="#1C0F55"/><stop offset=".45" stop-color="#5A2191"/><stop offset=".8" stop-color="#C73A86"/><stop offset="1" stop-color="#FF9A5A"/></linearGradient><rect x="${X0}" y="${Y0}" width="1200" height="470" fill="url(#ny)"/>`;
  for (let i = 0; i < 90; i++) g += c(n1(X0 + r() * 1200), n1(Y0 + r() * 260), n1(1 + r() * 1.6), '#fff', `opacity="${n1(.3 + r() * .6)}"`);
  g += SKY.map((s) => burst(...s)).join('');
  // the towers behind
  for (let i = 0; i < 19; i++) { const w = 54 + r() * 34, x = X0 - 10 + i * 66, h = 90 + r() * 150; g += q(n1(x), n1(870 - h), n1(w), n1(h), 2, i % 2 ? '#3B1C78' : '#4A2489') + (i % 4 ? '' : l(`M${n1(x + w / 2)} ${n1(870 - h)}v-26`, '#3B1C78', 4) + c(n1(x + w / 2), n1(842 - h), 3.5, '#FF5B6E')); for (let y = 880 - h; y < 850; y += 15) for (let u = 8; u < w - 10; u += 13) if (r() < .5) g += q(n1(x + u), n1(y), 7, 8, 1, r() < .8 ? '#FFD98A' : '#8FE6F0', 'opacity=".85"'); }
  // the street, with its stripes, and confetti all over it
  g += `<linearGradient id="st" x2="0" y2="1"><stop stop-color="#7B5AA6"/><stop offset="1" stop-color="#9C7FC0"/></linearGradient><rect x="${X0}" y="860" width="1200" height="560" fill="url(#st)"/>` + q(X0, 860, 1200, 12, 0, '#C9B4E0'); for (let i = 0; i < 9; i++) g += p(`M${X0 + 20 + i * 140} 1186h74l-8 14h-74Z`, '#EADFF5', 'opacity=".6"');
  for (let i = 0; i < 520; i++) { const x = X0 + r() * 1200, y = 880 + r() * 530; g += `<rect x="${n1(x)}" y="${n1(y)}" width="7" height="4" rx="1" transform="rotate(${Math.round(r() * 180)} ${n1(x)} ${n1(y)})" fill="${['#FFC42E', '#FF5B6E', '#1FD1BE', '#fff', '#FF86B4'][i % 5]}" opacity=".85"/>`; } return g;
};
const horn = (a, b) => p('M-22-6L16-22V6L-22-1Z', a) + e(16, -8, 5, 14, b) + q(-28, -7, 8, 7, 2, '#fff') + l('M-8-10l2 7M4-15l3 13', '#fff', 3);
const lamp = () => l('M0 0V-168', '#33264F', 7) + l('M0-164Q0-186 24-186M0-164Q0-186-24-186', '#33264F', 5) + c(-26, -178, 12, '#FFF1C0') + c(26, -178, 12, '#FFF1C0') + e(0, 0, 12, 4, '#33264F');
const jeepney = () => { const wheel = (x) => c(x, -14, 20, '#251F3A') + c(x, -14, 9, '#E8E4F2') + c(x, -14, 3.500, '#251F3A'); return q(-150, -112, 262, 88, 10, '#E3203F') + q(-150, -62, 262, 12, 0, '#FFC42E') + q(-150, -46, 262, 8, 0, '#1FD1BE') + p('M112-84H150Q166-82 166-62V-24H112Z', '#E8E4F2') + p('M112-54H166V-24H112Z', '#C6BEDB') + c(160, -48, 7, '#FFF1C0') + q(-156, -122, 280, 14, 6, '#3463D6') + [0, 1, 2, 3].map((i) => q(-136 + i * 48, -104, 40, 38, 5, '#FFE9B0')).join('') + p('M60-104H104L112-70H60Z', '#BDEBFA') + `<text x="4" y="-25" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="15.5" letter-spacing=".8" fill="#fff">HAPPY NEW YEAR</text>` + wheel(-96) + wheel(104) + Array.from({ length: 13 }, (_, i) => c(-148 + i * 22, -127, 4, ['#FFC42E', '#FF86B4', '#fff'][i % 3])).join(''); };
export function city() {
  let K0; const K = set(20273, { goods: { horns: () => at(0, 0, .62, horn(...DYES[K0.pick(['red', 'yellow', 'blue', 'pink', 'green'])])), fruit: () => FOOD.oranges(), cakes: () => at(0, 0, .8, cake(3, '#FFFBF0', '#FF86B4')) }, big: ['fruit', 'cakes'] }); K0 = K; const { r, pick, add, slot } = K;
  // The clock tower with the year on top, all in light bulbs
  { const X = 1000, Y = 866; add(q(-96, -250, 192, 250, 4, '#6A2FB0') + q(44, -250, 52, 250, 0, '#54218F') + Array.from({ length: 24 }, (_, i) => q(-82 + (i % 4) * 44, -150 + Math.floor(i / 4) * 24, 30, 16, 2, (i * 7) % 5 ? '#FFD98A' : '#3B1C78')).join('') + c(0, -200, 40, '#FFC42E') + c(0, -200, 34, '#FFFBF0') + Array.from({ length: 12 }, (_, i) => { const t = i / 6 * Math.PI; return c(n1(Math.cos(t) * 28), n1(-200 + Math.sin(t) * 28), 2.2, '#251F3A'); }).join('') + l('M0-200L-4-222M0-200V-228', '#251F3A', 4) + c(0, -200, 4, '#E3203F'), X, Y, [200, 260], { z: Y });
    add(l('M-120 0V22M120 0V22M0 0V22', '#33264F', 8) + q(-160, -84, 320, 88, 14, '#251F3A') + q(-160, -84, 320, 88, 14, 'none', 'stroke="#FFC42E" stroke-width="5"') + `<text x="0" y="-14" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="78" letter-spacing="8" fill="#FFC42E">2027</text>` + Array.from({ length: 20 }, (_, i) => c(-152 + i * 16, -84, 3.6, i % 2 ? '#fff' : '#FF86B4') + c(-152 + i * 16, 4, 3.6, i % 2 ? '#FF86B4' : '#fff')).join(''), X, Y - 270, [330, 100], { z: Y + .5, glow: 40 }); add(l('M0 0V-66', '#EADFF5', 5), X, Y - 354, [10, 70], { z: Y + .4 }); }
  // Two houses full of people watching
  K.house({ X: 1440, Y: 880, C: 2, F: 4, area: 'the balconies', wall: ['#1F9E9A', '#167F80', '#0E5E63'], roof: ['#8A45CF', '#6A2FB0'], rooms: ['party', 'sofa', 'dine', 'party', 'sofa', 'dine', 'kitchen', 'party'] });
  K.house({ X: 540, Y: 880, C: 2, F: 3, area: 'the balconies', wall: ['#E86A4A', '#C94E3A', '#97352F'], roof: ['#3463D6', '#264CAE'], rooms: ['party', 'sofa', 'party', 'dine', 'sofa', 'party'] });
  // On the stage
  K.band({ X: 800, Y: 1060, area: 'the stage' });
  add(`<text text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="44" letter-spacing="3" fill="#FFC42E">HAPPY NEW YEAR</text>` + l('M-190 16H190', '#FF86B4', 4, 'stroke-dasharray="0 13" stroke-width="6"'), 800, 932, [420, 50, 20], { z: 1050.2 });
  // Horns, round fruit and cake for sale
  [['horns', 1180, 1090, 190], ['fruit', 1376, 1090, 180], ['cakes', 1556, 1090, 180]].forEach(([k, x, y, w]) => K.stall(x, y, k, w));
  // Medya noche in the middle of the street, everything round
  K.feast({ X: 1190, Y: 1290, w: 720, foods: ['oranges', 'lechon', 'grapes', 'keso', 'cake', 'melon', 'ham', 'spag', 'oranges', 'rice', 'grapes', 'flan'], cloth: ['#FFC42E', '#F09A12', '#E3203F'], area: 'medya noche' });
  add(jeepney(), 610, 1370, [330, 130, 20], { z: 1370 }); [-116, -68, -20, 28].forEach((x) => slot(610 + x, 1312, .5, 1369, 'the jeepney'));
  [[440, 1150], [1120, 1150], [1590, 1220], [800, 1392]].forEach(([x, y]) => add(lamp(), x, y, [80, 200], { z: y, glow: 178 }));
  const inside = (x, y, B) => B.some(([a, b, d, f]) => x > a && x < d && y > b && y < f), walk = (x, y) => inside(x, y, [[405, 900, 520, 1180], [420, 1085, 1080, 1230], [1060, 905, 1590, 960], [1060, 1110, 1595, 1190], [405, 1180, 800, 1262], [810, 1330, 1595, 1395], [780, 1230, 830, 1395]]);
  K.props({ n: [0, 0, 3, 4, 0, 0, 0, 4], free: walk }); K.crowd({ free: walk, crowd: 210, area: 'the street' });
  K.bunting([[400, 800, 700, 790, 1900, 34], [1090, 960, 1600, 940, 1901, 34]]);
  const low = [[14, (R, pk) => [thing('ball', pk(D7)), ...boxOf('ball'), 'ball']], [14, (R, pk) => [thing('dog', pk(['yellow', 'white', 'orange'])), ...boxOf('dog'), 'dog']], [10, (R, pk) => [cat(...CATS[pk(['ginger', 'grey', 'white', 'brown'])]), 84, 66, 'cat']], [10, (R, pk) => [thing('drum', pk(D7)), ...boxOf('drum'), 'drum']]];
  K.fill({ low, shelf: low, tree: low, water: low, mix: {}, dress: (o, R, pk) => { const t = R(); if (t < .62) o.hat = ['party', pk(D7)]; else if (t < .72) o.hat = ['top']; else if (t < .8) o.hat = ['crown']; else o.hat = 0; if (o.scarf) o.scarf = 0; if (R() < .35) o.up = 1; if (R() < .22 && !o.up) o.hold = ['horn']; else if (o.hold && ['umbrella', 'flag', 'book'].includes(o.hold[0])) o.hold = 0; if (R() < .25) o.stripe = pk(['white', 'yellow', 'red']); if (o.stripe === o.top) o.stripe = 0; return o; } });

  /* ---------- the Cokes ---------- */
  K.coke('bottle', 760, 1016, { s: .9, z: 1051.5 }); // the singer
  K.coke('can', 1086, 514, { s: .85, z: 867 }); // up on the 7
  K.coke('bottle', 906, 508, { s: .8, r: 14, z: 5, top: `<g transform="translate(0 0)">${p('M-7 2Q0 34 7 2Z', '#FFC42E') + p('M-4 2Q0 20 4 2Z', '#fff')}</g>` }); // taking off like a rocket
  K.coke('can', 700, 1246, { s: .9, z: 1368 }); // on the roof of the jeepney
  K.coke('can', 1218, 1036, { s: .8, z: 1090.05 }); // for sale with the horns
  K.coke('bottle', 1330, 1254, { s: .85, z: 1290.3 }); // at medya noche
  K.coke('can', 1440, 660, { s: .8, z: 879.6 }); // at a party upstairs
  K.coke('bottle', 1236, 1384, { s: .95, z: 1396, top: at(0, 14, .8, `<g>${folk ? p('M-12-86L1-116L13-86Z', '#8A45CF') + c(1, -116, 4.5, '#FFC42E') : ''}</g>`) }); // dancing, in a party hat
  K.coke('can', 466, 972, { s: .85, z: 1151 }); // on the lamp
  K.coke('goldbottle', 1000, 482, { s: .82, z: 867.1 }); // instead of the ball that drops at midnight
  [['blue', 1120, 1256, 1290.3], ['thermos', 1016, 1392, 1396], ['ketchup', 1040, 1256, 1290.3], ['green', 1560, 1036, 1090.05], ['extinguisher', 1330, 1176, 1192]].forEach(([k, x, y, z]) => K.fake(k, x, y, { z, s: .75 }));
  const glow = SKY.map(([x, y, R]) => `<circle cx="${x}" cy="${y}" r="${R * 2.4}" fill="url(#gl)" opacity=".5"/>`).join('') + K.L.filter((it) => it.glow).map((it) => `<circle cx="${it.x}" cy="${it.y - it.glow}" r="120" fill="url(#gl)" opacity=".6"/>`).join('') + `<circle cx="800" cy="980" r="380" fill="url(#gl)" opacity=".35"/>`;
  const over = [[`<radialGradient id="gl"><stop stop-color="#FFC76A"/><stop offset=".4" stop-color="#FF8A5A" stop-opacity=".4"/><stop offset="1" stop-color="#C73A86" stop-opacity="0"/></radialGradient>${glow}`, 'mix-blend-mode:screen;opacity:.5']];
  return { K, land: land(), w: 'city', over };
}
