// The colors of each place in Seek. Everything is drawn in the same nine dyes, and a place has its own tone for each of them, so its crowd, its stalls and its ground belong together.
// Only colors change here, never where something stands or how much of it shows, so every hiding place stays as fair as it was.
import { DYES } from './seek-art.js';

/* ---------- the palettes ---------- */
// dyes = this place's red, orange and so on. Each one still answers to its name, because clues name colors.
// few = what most of the crowd and the props wear instead, so a handful of tones carries the place. A name points at a dye.
// green, blue, warm = where the grass, the water and the wood and sand go: [hue, how strong].
const TONES = {
  fair: { dyes: ['#D4493F', '#E88E52', '#F0C25A', '#3E8C78', '#3F74A6', '#85599A', '#EFA9A0', '#FFF8EA', '#3B3742'], few: { orange: 'yellow', green: 'blue', purple: 'blue' }, green: [145, .62], blue: [225, .7], warm: [80, .8] },
  farm: { dyes: ['#BC4B3B', '#DD8A45', '#EABF5C', '#648A50', '#5480A6', '#86628F', '#E8AB9C', '#FFF7E6', '#3E3934'], few: { orange: 'yellow', green: 'blue', purple: 'red', pink: 'white' }, green: [122, .62], blue: [225, .6], warm: [72, .85] },
  snow: { dyes: ['#C4434C', '#E2946C', '#EFCD7C', '#3D7D70', '#3E6CA3', '#8C5C9E', '#E6A8B4', '#FFFFFF', '#343B4B'], few: { orange: 'red', purple: 'blue', pink: '#A3C6DE' }, green: [172, .7], blue: [240, .75], warm: [55, .65] },
  safari: { dyes: ['#BF4F3B', '#DE8A4E', '#ECC468', '#6E8A4C', '#3B719C', '#845F8B', '#EAA692', '#FFF6E2', '#3C342F'], few: { yellow: '#D8BC80', purple: 'red', pink: 'white' }, green: [125, .6], blue: [215, .65], warm: [78, .8] },
  dinos: { dyes: ['#CC5147', '#E99C60', '#EDCD74', '#3F8C6A', '#3B6E9F', '#86639B', '#F2B2AE', '#FBF7E8', '#36393B'], few: { orange: '#E3876C', red: '#E3876C', yellow: '#E5D3A2', purple: 'blue', pink: '#E5D3A2' }, green: [155, .62], blue: [215, .65], warm: [75, .65] },
  toys: { dyes: ['#DB5C62', '#F0A26C', '#F4D281', '#5FA88F', '#5688C4', '#A275C0', '#F4B0C0', '#FFFDF8', '#4B4559'], few: { red: 'pink', orange: 'yellow', green: '#A9D3C4', black: 'purple' }, green: [165, .55], blue: [245, .65], warm: [70, .7] }
};

/* ---------- a color, as lightness, strength and hue ---------- */
const lin = (v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), gam = (v) => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055), RAD = Math.PI / 180;
const long = (h) => (h.length === 4 ? `#${[...h.slice(1)].map((x) => x + x).join('')}` : h).toUpperCase();
export function lch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(long(hex).slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) / RAD + 360) % 360];
}
function hexOf(L, C, h) {
  const a = C * Math.cos(h * RAD), b = C * Math.sin(h * RAD), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s].map((v) => Math.round(255 * Math.min(1, Math.max(0, gam(Math.max(0, v))))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/* ---------- from one to the other ---------- */
// A thing that a clue could name, or that could be taken for one, is marked: its dyes get a hair's difference, so that they keep their own names in every place.
const NAMES = Object.keys(DYES), hair = (h) => h.slice(0, 6) + (parseInt(h[6], 16) ^ 1).toString(16).toUpperCase(), MARK = new Map(NAMES.flatMap((k) => DYES[k].map((h) => [long(h), hair(long(h))]))), HEX = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi;
export const named = (art) => art.replace(HEX, (h) => MARK.get(long(h)) || h);
const SKIN = new Set(['#F2C9A4', '#DDA67C', '#E0AC80', '#C58A5C', '#C68B5C', '#A66C41', '#8E5836', '#6F4126']);
// What isn't a dye: the ground, the wood, the leaves, the fur. It keeps its lightness and goes the way of the place.
function ground(T, hex) {
  const [L, C, h] = lch(hex); if (C < .02 || L < .3) return hex; const [to, k] = h > 100 && h < 190 ? T.green : h >= 190 && h < 285 ? T.blue : h > 25 && h <= 100 ? T.warm : [h, .72], far = ((to - h + 540) % 360) - 180, pull = h > 100 && h < 285 ? .6 : .25; return hexOf(L, C * k, h + far * pull);
}
const shade = (hex) => { const [L, C, h] = lch(hex); return hexOf(L - (L > .95 ? .09 : .1), L > .95 ? C + .008 : C * .95, h); }, tables = {};
function table(w) {
  if (tables[w]) return tables[w]; const T = TONES[w], own = new Map(), some = new Map(); NAMES.forEach((k, i) => { const f = T.few[k], tone = T.dyes[i], less = !f ? tone : f[0] === '#' ? f : T.dyes[NAMES.indexOf(f)]; [tone, shade(tone)].forEach((t, j) => own.set(hair(long(DYES[k][j])), t).set(long(DYES[k][j]), t)); [less, shade(less)].forEach((t, j) => some.set(long(DYES[k][j]), t).set(hair(long(DYES[k][j])), own.get(long(DYES[k][j])))); });
  return (tables[w] = { T, own, some, rest: new Map(), done: new Map() });
}
// art, in the colors of place w. own = every dye keeps its name.
export function toned(w, art, own = false) {
  if (!TONES[w] || !art) return art; const t = table(w), D = own ? t.own : t.some; return art.replace(HEX, (h) => { const H = long(h); if (D.has(H)) return D.get(H); if (SKIN.has(H)) return h; if (!t.rest.has(H)) t.rest.set(H, ground(t.T, H)); return t.rest.get(H); });
}
// Somebody or something in a crowd. Three in ten of the crowd keep their own dyes, so a color that's asked for is never the only one around.
const lot = (s) => { let n = 7; for (let i = 0; i < s.length; i += 3) n = (n * 31 + s.charCodeAt(i)) | 0; return (n >>> 0) % 10; };
// Somebody in a red and white top, a yellow woolly hat and glasses is asked for. Nobody else may end up in those.
const twin = (o) => o && o.specs && o.stripe && o.hat && o.hat[0] === 'woolly';
export const few = (w, art) => toned(w, art, lot(art) < 3);
// A whole scene.
export function dress(w, L) {
  const done = new Map(); L.forEach((it) => { if (!it.a) return; const own = !!(it.find || it.near || twin(it.o)), k = own ? `!${it.a}` : it.a; let a = done.get(k); if (a === undefined) { a = own ? toned(w, it.a, true) : it.o ? few(w, it.a) : toned(w, it.a); done.set(k, a); } it.a = a; });
}
export { TONES };
