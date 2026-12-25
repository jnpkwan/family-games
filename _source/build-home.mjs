// Builds index.html, the page where everybody picks a game. One file with everything inside. No npm install needed: node _source/build-home.mjs
// The birds come from Last Seen In… and the wheel from Lucky Twelve, so the cards always match the games.
import fs from 'node:fs';
globalThis.window ??= {};
const load = async f => import('data:text/javascript;base64,' + fs.readFileSync(new URL(f, import.meta.url)).toString('base64'));
const { BIRDS, bird } = await load('./last-seen-in/birds.js'), { WEDGES, wheelSVG } = await load('./gameshow/common.js');
const read = f => fs.readFileSync(new URL('./home/' + f, import.meta.url), 'utf8');

// A small round world, 900 wide. Each landmark stands on the rim, drawn with its feet at 0,0.
const p = (d, f) => `<path d="${d}" fill="${f}"/>`, r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const tree = (x, s = 1) => `<g transform="translate(${x}) scale(${s})">${r(-4, -30, 8, 34, '#7A5236')}<circle cy="-46" r="24" fill="#1F8A5B"/><circle cx="-7" cy="-53" r="11" fill="#38A874"/></g>`;
const palm = x => `<g transform="translate(${x})"><path d="M0 4q-8-40 6-78" fill="none" stroke="#8A5A38" stroke-width="8" stroke-linecap="round"/>${[-160, -115, -70, -20, 20].map(a => `<path d="M0 0q26-18 50 8q-28-6-50-8z" fill="#1F8A5B" transform="translate(6 -74) rotate(${a})"/>`).join('')}</g>`;
const MARKS = [
  p('M-70 4L-10-88 50 4z', '#F2B04A') + p('M-10-88L50 4H8z', '#CF8528') + p('M20 4L62-56 104 4z', '#F7C368') + p('M62-56L104 4H76z', '#DB9336'),
  palm(-30) + palm(34),
  p('M-8-150h16l5 50 12 44 26 60h-24q-4-30-27-30t-27 30h-24l26-60 12-44z', '#4A5568') + r(-24, -62, 48, 7, '#2D3748') + r(-13, -104, 26, 6, '#2D3748') + r(-2, -172, 4, 26, '#4A5568'),
  tree(-26) + tree(22, .74),
  r(-44, -78, 11, 82, '#E0432F') + r(33, -78, 11, 82, '#E0432F') + r(-54, -62, 108, 9, '#E0432F') + p('M-68-92q68 16 136 0l-7 18H-61z', '#B7321F'),
  p('M-80 4Q-50-60-10-96q6-6 12 0Q50-50 84 4z', '#6C8FB3') + p('M-10-96q6-6 12 0q18 18 32 36l-16-6-12 14-12-14-18 10z', '#fff'),
  r(-22, -122, 44, 126, '#D9AE62') + r(-27, -126, 54, 10, '#B0863C') + p('M-24-126L0-168l24 42z', '#3F6472') + '<circle cy="-98" r="15" fill="#fff"/><path d="M0-98v-10M0-98l7 4" stroke="#22303B" stroke-width="3" stroke-linecap="round"/>',
  tree(-34, .8) + tree(6) + tree(44, .66),
  r(-62, -60, 34, 64, '#5B7FA6') + r(-24, -112, 38, 116, '#40648B') + r(18, -82, 36, 86, '#6F95BD') + [0, 1, 2, 3, 4].map(i => r(-16, -100 + i * 20, 8, 10, '#FFE08A') + r(-2, -100 + i * 20, 8, 10, '#FFE08A')).join(''),
  p('M-50 4v-14h100v14z', '#8A5236') + p('M-4-14v-92q56 40 60 92z', '#fff') + p('M-10-14v-76q-40 36-44 76z', '#FF8A5B'),
  p('M-60 4q-4-52 18-76q14 26 16 76z', '#2F9D8F') + p('M-28 4q-2-84 26-108q22 34 22 108z', '#1F8376') + p('M20 4q0-48 22-66q20 24 18 66z', '#2F9D8F'),
  tree(-20, .9) + palm(30),
];
const planet = `<svg viewBox="-450 -450 900 900"><circle r="450" fill="#35B27D"/><circle r="436" fill="#2AA06E"/>${[[20, -330, 120, 60], [250, -190, 90, 130], [-270, -170, 110, 90], [300, 130, 100, 80], [60, 310, 150, 70], [-290, 170, 90, 120], [-60, 20, 200, 150]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#4CC0EE"/>`).join('')}${[0, 3, 1, 2, 7, 4, 10, 5, 3, 6, 11, 8, 7, 9, 1].map((n, i) => [MARKS[n], i]).map(([m, i]) => `<g transform="rotate(${i * 24}) translate(0 -448)">${m}</g>`).join('')}</svg>`;

const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#fff"/><rect x="9" y="16" width="13" height="32" rx="5" fill="#1F7CCB"/><rect x="25.5" y="16" width="13" height="32" rx="5" fill="#B42F86"/><rect x="42" y="16" width="13" height="32" rx="5" fill="#E2552A"/></svg>');
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
const js = `{const BIRDS=${JSON.stringify(BIRDS.map(b => bird(b)))},FRUIT=${JSON.stringify(WEDGES.map(w => w.f))};\n${read('home.js')}}`;
if (js.includes('</script')) throw new Error('The script contains a closing script tag.');
const html = read('page.html').replace('FAVICON', () => icon).replace('STYLE', () => read('home.css')).replace('PLANET', () => planet).replace('WHEEL', () => wheelSVG()).replaceAll('ARROW', () => arrow).replace('SCRIPT', () => js);
fs.writeFileSync(new URL('../index.html', import.meta.url), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`);
