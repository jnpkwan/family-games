// The things the screens are dressed with: the city at night, the rockets, and the crowds (drawn by draw/crew.mjs).
import { GENS } from './content.js';
const n1 = (x) => Math.round(x * 10) / 10, rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// The color is in the address, so no phone shows a crowd in its old color.
export const crewSrc = (g) => `pics-crew/${g}.webp?${GENS[g].color.slice(1)}`;
export const crew = (g) => `<img class="crew" src="${crewSrc(g)}" width="800" height="425" alt="" draggable="false" onerror="this.style.visibility='hidden'">`;
// Two rows of buildings, with lights on in some of the windows. The town is drawn wider than the screen, so it is
// never stretched to fill it: stretching a short town across a computer cuts the tops off its buildings.
const side = typeof screen === 'undefined' ? 0 : Math.max(screen.width, screen.height), WIDE = side && side < 1000 ? 1200 : 4400;
export const TOWN = (() => {
  const r = rng(2027); let far = '', near = '', lit = '';
  for (let x = -10; x < WIDE + 8;) { const w = 26 + r() * 30, h = 58 + r() * 66; far += `M${n1(x)} 144V${n1(144 - h)}H${n1(x + w)}V144Z`; if (r() < .3) far += `M${n1(x + w / 2 - 1)} ${n1(144 - h)}v-16h2v16Z`; x += w + 2; }
  for (let x = -14; x < WIDE + 8;) { const w = 34 + r() * 34, h = 30 + r() * 52; near += `M${n1(x)} 144V${n1(144 - h)}H${n1(x + w)}V144Z`; if (r() < .35) near += `M${n1(x + 4)} ${n1(144 - h)}L${n1(x + w / 2)} ${n1(130 - h)}L${n1(x + w - 4)} ${n1(144 - h)}Z`; for (let y = 152 - h; y < 140; y += 11) for (let u = 6; u < w - 8; u += 9) if (r() < .42) lit += `M${n1(x + u)} ${n1(y)}h4v5h-4Z`; x += w + 1; }
  return `<div class="town" aria-hidden="true"><svg viewBox="0 0 ${WIDE} 144" preserveAspectRatio="xMidYMax slice"><path fill="#213642" d="${far}"/><path fill="#0D1A22" d="${near}"/><path fill="#F0D68A" d="${lit}"/></svg></div>`;
})();
export const SKY = `<div class="sky" data-sky aria-hidden="true">${TOWN}</div>`;
// A kwitis, the rocket on a stick, in the color of its generation. It says 3, or whatever else it's told to.
export const rocket = (g, says = g) => {
  const { color, deep, ink } = GENS[g], id = `rk${g}`;
  return `<svg class="rocket" viewBox="0 0 60 150" aria-hidden="true"><defs><linearGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".4" stop-color="#F2C97C"/><stop offset="1" stop-color="#D98C82" stop-opacity="0"/></linearGradient></defs><path d="M30 100V149" stroke="#E6CBA3" stroke-width="2.400" stroke-linecap="round"/><g class="fl"><path d="M19 101Q17 124 30 144Q43 124 41 101Z" fill="url(#${id}f)"/></g><path d="M10 74C3 83 0 94 0 108Q8 101 16 101ZM50 74C57 83 60 94 60 108Q52 101 44 101Z" fill="${deep}"/><path d="M30 2C44 16 50 34 50 56V96Q50 102 44 102H16Q10 102 10 96V56C10 34 16 16 30 2Z" fill="${color}"/><path d="M30 2C39.200 11.200 45 22.200 47.850 36H12.150C15 22.200 20.800 11.200 30 2Z" fill="#FFFDF8"/><path d="M30 2C44 16 50 34 50 56V96Q50 102 44 102H16Q10 102 10 96V56C10 34 16 16 30 2Z" fill="url(#${id})"/><text x="29.400" y="81" text-anchor="middle" fill="${ink}"${says === g ? '' : ' class="w"'}>${says}</text></svg>`;
};
