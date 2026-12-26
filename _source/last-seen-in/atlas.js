import { PLACES } from './places.js';
import { WORLD } from './world.js';
import { FACTS } from './facts.js';
// Every place in the game, and the sums for flying between them. The game and the phones share it.
const FAMOUS = new Set('ar at be bo br bt ca cl cn co cr cu cz de dk fi fj hr hu ie is jm jo ke kh la lk ma mc mg mm mn mv mx my no np pl pt qa ru sa se tz va za'.split(' '));
export const byId = {};
for (const [id, country, city, lat, lon, region, money, lang, near, locked, area] of WORLD)
  byId[id] = { id, country, city, lat, lon, region, money, lang, near: near ? near.split(' ') : [], locked, area };
for (const p of PLACES) byId[p.id] = { ...byId[p.id], ...p, written: true };
for (const [id, f] of Object.entries(FACTS)) Object.assign(byId[id], { facts: f.length > 1 ? f.slice(0, -1) : null, know: f.at(-1) });
export const ALL = Object.values(byId).sort((a, b) => a.country.localeCompare(b.country));
export const famous = p => p.written || FAMOUS.has(p.id);
export const flag = id => String.fromCodePoint(...[...id.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0)));
export const where = p => (p.city === p.country ? p.city : `${p.city}, ${p.country}`);

export const rad = d => d * Math.PI / 180;
export function km(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export const hoursTo = (a, b) => Math.round(2 + km(a, b) / 800);
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* Natural Earth projection, turned so the Pacific sits in the middle (matches map.js) */
export function project(lat, lon) {
  const l = rad(((lon - 150 + 540) % 360) - 180), f = rad(lat), f2 = f * f, f4 = f2 * f2;
  return [550 + 200 * l * (0.8707 - 0.131979 * f2 + f4 * (-0.013791 + f4 * (0.003971 * f2 - 0.001529 * f4))),
    300 - 200 * f * (1.007226 + f2 * (0.015085 + f4 * (-0.044475 + 0.028874 * f2 - 0.005916 * f4)))];
}
/** Points along the real shortest route, so a flight can leave one edge of the map and come back on the other. */
export function arc(a, b, n = 90) {
  const v = p => [Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)), Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)), Math.sin(rad(p.lat))];
  const A = v(a), B = v(b), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) || 1e-6;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = Math.sin(w * (1 - i / n)) / Math.sin(w), t = Math.sin(w * i / n) / Math.sin(w), q = A.map((x, k) => x * s + B[k] * t);
    return project(Math.atan2(q[2], Math.hypot(q[0], q[1])) * 180 / Math.PI, Math.atan2(q[1], q[0]) * 180 / Math.PI);
  });
}
export const pathOf = pts => pts.map((p, i) => `${i && Math.abs(p[0] - pts[i - 1][0]) < 200 ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
