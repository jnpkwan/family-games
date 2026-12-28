// The things the screens are dressed with: the city at night, the rockets, the little flags, and the crowds (drawn by draw/crew.mjs).
import { GENS } from './content.js';
const n1 = (x) => Math.round(x * 10) / 10, rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// The color is in the address, so no phone shows a crowd in its old color.
export const crewSrc = (g) => `pics-crew/${g}.webp?${GENS[g].color.slice(1)}`;
export const crew = (g) => `<img class="crew" src="${crewSrc(g)}" width="800" height="425" alt="" draggable="false" onerror="this.style.visibility='hidden'">`;
// Two rows of buildings, with lights on in some of the windows.
export const TOWN = (() => {
  const r = rng(2027); let far = '', near = '', lit = '';
  for (let x = -10; x < 520;) { const w = 26 + r() * 30, h = 62 + r() * 74; far += `M${n1(x)} 144V${n1(144 - h)}H${n1(x + w)}V144Z`; if (r() < .3) far += `M${n1(x + w / 2 - 1)} ${n1(144 - h)}v-16h2v16Z`; x += w + 2; }
  for (let x = -14; x < 520;) { const w = 34 + r() * 34, h = 30 + r() * 52; near += `M${n1(x)} 144V${n1(144 - h)}H${n1(x + w)}V144Z`; if (r() < .35) near += `M${n1(x + 4)} ${n1(144 - h)}L${n1(x + w / 2)} ${n1(130 - h)}L${n1(x + w - 4)} ${n1(144 - h)}Z`; for (let y = 152 - h; y < 140; y += 11) for (let u = 6; u < w - 8; u += 9) if (r() < .42) lit += `M${n1(x + u)} ${n1(y)}h4v5h-4Z`; x += w + 1; }
  return `<div class="town" aria-hidden="true"><svg viewBox="0 0 512 144" preserveAspectRatio="xMidYMax slice"><path fill="#6A1F86" d="${far}"/><path fill="#2A1066" d="${near}"/><path fill="#FFD27A" d="${lit}"/></svg></div>`;
})();
export const SKY = `<div class="sky" data-sky aria-hidden="true">${TOWN}</div>`;
// A kwitis, the rocket on a stick, in the colors and the polka dots of its generation.
export const rocket = (g) => { const { color, deep } = GENS[g], dots = [[17, 45], [31, 41], [44, 47], [15, 88], [29, 93], [43, 87]]; return `<svg class="rocket" viewBox="0 0 60 150" aria-hidden="true"><path d="M30 98V148" stroke="#E9C38A" stroke-width="3.500" stroke-linecap="round"/><g class="fl"><path d="M19 100Q17 122 30 138Q43 122 41 100Z" fill="#FF8A2B"/><path d="M24 100Q23 114 30 125Q37 114 36 100Z" fill="#FFF0BE"/></g><path d="M10 78L0 106L14 100ZM50 78L60 106L46 100Z" fill="${deep}"/><path d="M10 34H50V96Q50 101 45 101H15Q10 101 10 96Z" fill="${color}"/><path d="M41 34H50V96Q50 101 45 101H41Z" fill="${deep}"/>${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.200" fill="#fff" opacity=".85"/>`).join('')}<path d="M30 0Q50 16 53 36H7Q10 16 30 0Z" fill="#FFFBF0"/><path d="M30 0Q50 16 53 36H42Q42 14 30 0Z" fill="#E3D4EE"/><circle cx="30" cy="67" r="17.500" fill="#FFFBF0"/><text x="29.500" y="76.500" text-anchor="middle" font-size="27" fill="#25104F">${g}</text></svg>`; };
