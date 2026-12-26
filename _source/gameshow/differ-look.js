// How Differ's pictures are put on a page. Used by the big screen (differ.js) and the phones (differ-phone.js).
import { W, H, LIES } from './differ-rules.js';
// The ring round a difference, as wide or as tall as the thing itself. mine = this player found it; otherwise it's the answer.
export const ring = (s, cls = '') => { const a = Math.max(28, s.a + 7), b = Math.max(28, s.b + 7); return `<i class="rg ${cls}" style="left:${(s.x / W * 100).toFixed(2)}%;top:${(s.y / H * 100).toFixed(2)}%;width:${(a * 2 / W * 100).toFixed(2)}%;height:${(b * 2 / H * 100).toFixed(2)}%"><svg viewBox="${-a - 5} ${-b - 5} ${a * 2 + 10} ${b * 2 + 10}" preserveAspectRatio="none">${['b', 'a'].map((k) => `<rect class="${k}" x="${-a}" y="${-b}" width="${a * 2}" height="${b * 2}" rx="${Math.min(a, b)}" pathLength="1"/>`).join('')}</svg></i>`; };
// Both pictures. In two of the twists the second one is turned.
export const frame = (P, tw) => P.art.map((g, i) => `<div class="pic" data-side="${i}"><div class="in"${i && LIES[tw] ? ` style="transform:${LIES[tw]}"` : ''}>${g}<div class="rgs"></div></div></div>`).join('');
// Afterwards: the two pictures in one place, taking turns, so every difference gives itself away. found = what this player had.
export const flicker = (P, found) => `<div class="pic two"><div class="in">${P.art[0]}<div class="over">${P.art[1]}</div><div class="rgs">${P.spots.map((s, i) => ring(s, found && !found.includes(i) ? 'miss' : 'was')).join('')}</div></div></div>`;
