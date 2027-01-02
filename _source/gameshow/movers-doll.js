// Pictures of movers and furniture as plain SVG, for wherever there's no canvas and nobody's face: the opening screen, the card on the home page, the team page.
// The movers have the shape of the players' bobbleheads (bobble.js), and the furniture is the furniture of the game (movers-art.js).
import { LOOKS, SIZE, ZS, YS, paint } from './movers-art.js';
import { person, SKINS, HAIRS } from './cast.js';
const COLOR = [['#14C8A8', '#0C8E79', '#0B7E6C'], ['#FF5C93', '#D43A70', '#C22C62']], HOUSE = '<g transform="translate(0 -30)" fill="none" stroke="#fff" stroke-width="6"><path d="M-14 9V-4L0-15 14-4V9z"/></g>';
// n = who it is, team = the shirt and cap. The rest is how they stand and look (cast.js, where everybody in the family is drawn).
export const doll = (n, team, o) => person({ skin: SKINS[n % SKINS.length], hair: HAIRS[n % 3], tone: COLOR[team], mark: HOUSE, ...o });
export const crew = (t) => `<svg class="crew" viewBox="-150 -214 300 232" aria-hidden="true"><g transform="translate(-86 -6) scale(.82)">${doll(t * 3 + 1, t, { tilt: -4 })}</g><g transform="translate(86 -6) scale(.82)">${doll(t * 3 + 2, t, { tilt: 4, mood: 1 })}</g><g transform="translate(0 12)">${doll(t * 3, t, { hand: [[-33, -40], [66, -128]], mood: 2 })}</g></svg>`;

// The furniture, painted by the same code as in the game onto something that writes down SVG.
export function thing(kind, t = 100, a = 0, line = '#2A1420') {
  let d = '', n = 0; const out = [], defs = [], r = (v) => Math.round(v * 10) / 10, x = {
    beginPath() { d = ''; }, moveTo(u, v) { d += `M${r(u)} ${r(v)}`; }, lineTo(u, v) { d += `${d ? 'L' : 'M'}${r(u)} ${r(v)}`; }, quadraticCurveTo(...q) { d += `Q${q.map(r).join(' ')}`; }, closePath() { d += 'z'; },
    ellipse(u, v, p, q, w, s, f, back) { const at = (g) => { const i = Math.cos(g) * p, j = Math.sin(g) * q; return [u + i * Math.cos(w) - j * Math.sin(w), v + i * Math.sin(w) + j * Math.cos(w)]; }, deg = r(w * 180 / Math.PI), [m, o] = at(s); if (Math.abs(f - s) > 6.28) { const [i, j] = at(s + Math.PI); d += `M${r(m)} ${r(o)}A${r(p)} ${r(q)} ${deg} 1 1 ${r(i)} ${r(j)}A${r(p)} ${r(q)} ${deg} 1 1 ${r(m)} ${r(o)}z`; return; } const [i, j] = at(f); d += `${d ? 'L' : 'M'}${r(m)} ${r(o)}A${r(p)} ${r(q)} ${deg} 0 ${back ? 0 : 1} ${r(i)} ${r(j)}`; },
    arc(u, v, p, s, f) { x.ellipse(u, v, p, p, 0, s, f); }, fill() { out.push(`<path d="${d}" fill="${x.fillStyle.id ? `url(#${x.fillStyle.id})` : x.fillStyle}"/>`); }, stroke() { out.push(`<path d="${d}" fill="none" stroke="${x.strokeStyle}" stroke-width="${r(x.lineWidth)}" stroke-linejoin="round"${x.lineCap === 'round' ? ' stroke-linecap="round"' : ''}/>`); },
    createLinearGradient: (...q) => grad('linear', `x1="${r(q[0])}" x2="${r(q[2])}" y1="0" y2="0"`), createRadialGradient: (u, v, s, m, o, q) => grad('radial', `cx="${r(m)}" cy="${r(o)}" r="${r(q)}" fx="${r(u)}" fy="${r(v)}"`)
  }, grad = (k, o) => { const id = `mv${kind}${Math.round(t)}${Math.round(a * 9)}g${n++}`, S = []; defs.push(() => `<${k}Gradient id="${id}" gradientUnits="userSpaceOnUse" ${o}>${S.join('')}</${k}Gradient>`); return { id, addColorStop: (f, c) => S.push(`<stop offset="${f}" stop-color="${c}"/>`) }; };
  paint(x, kind, a, t); const all = out.join(''), edge = out.map((o) => { const w = +(o.match(/stroke-width="([^"]*)"/) || [])[1]; return w > t * .1 ? o.replace(/stroke="[^"]*"/, 'stroke="LINE"').replace(/stroke-width="[^"]*"/, `stroke-width="${r(w + t * .075)}"`) : o.replace(/fill="[^"]*"/, 'fill="LINE"').replace(/ stroke="[^"]*" stroke-width="[^"]*"/, ''); }).join('').replace(/LINE/g, line);
  return `<defs>${defs.map((f) => f()).join('')}</defs><g stroke="${line}" stroke-width="${r(t * .075)}" stroke-linejoin="round">${edge}</g>${all}`;
}
export const tall = (kind) => { const [w, u] = SIZE[kind]; return [w, u * ZS + w * YS, w * YS]; };
export { LOOKS };
