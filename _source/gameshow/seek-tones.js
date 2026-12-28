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
  toys: { dyes: ['#DB5C62', '#F0A26C', '#F4D281', '#5FA88F', '#5688C4', '#A275C0', '#F4B0C0', '#FFFDF8', '#4B4559'], few: { red: 'pink', orange: 'yellow', green: '#A9D3C4', black: 'purple' }, green: [165, .55], blue: [245, .65], warm: [70, .7] },
  beach: { dyes: ['#DB5B4B', '#EE9A5F', '#F3CB6A', '#3F9080', '#3A7CA8', '#8C629C', '#F2AFA6', '#FFFBF0', '#3A3A44'], few: { green: 'blue', purple: 'red', black: 'blue', pink: 'orange' }, green: [150, .55], blue: [218, .72], warm: [82, .72] },
  city: { dyes: ['#C5503F', '#DD8E4E', '#EDC25E', '#4F8B6C', '#3F6E9E', '#7D5F94', '#E3A59B', '#FBF6EA', '#38363F'], few: { green: 'blue', purple: 'black', pink: 'orange' }, green: [135, .55], blue: [235, .5], warm: [70, .6] },
  reef: { dyes: ['#D95B55', '#F0995E', '#F5CE72', '#3F9A80', '#2F6FB0', '#8F68A8', '#F3AEB0', '#FFFCF2', '#2F3B4B'], few: { green: '#5FB5A6', purple: 'pink', black: 'blue', red: 'orange' }, green: [165, .6], blue: [215, .75], warm: [85, .65] },
  moon: { dyes: ['#D65566', '#EB9A6A', '#F2D07C', '#5DA892', '#5B86CC', '#9A76C6', '#EFA9C4', '#FDFCFF', '#3B3A56'], few: { orange: 'yellow', green: '#A6D3C6', red: 'pink', black: 'purple' }, green: [150, .6], blue: [265, .7], warm: [75, .6] },
  castle: { dyes: ['#BE4438', '#DB8743', '#E9BD55', '#5A8A58', '#3E6796', '#7E5690', '#E2A296', '#FBF5E6', '#3A363C'], few: { orange: 'red', purple: 'blue', pink: 'yellow', green: '#8DAE7E' }, green: [128, .6], blue: [228, .62], warm: [78, .65] },
  fiesta: { dyes: ['#D64B3C', '#EE934A', '#F4C64F', '#4E9660', '#3879AE', '#93599A', '#F0A29A', '#FFFAEC', '#3E3634'], few: { black: 'red', purple: 'blue', green: 'yellow' }, green: [130, .66], blue: [220, .68], warm: [74, .78] },
  air: { dyes: ['#C95348', '#E3925A', '#EFC769', '#5B9284', '#41739F', '#7F6799', '#E8ABA2', '#FAF8F1', '#3A3F4B'], few: { green: 'blue', purple: 'black', pink: 'white' }, green: [140, .5], blue: [235, .55], warm: [75, .5] },
  ship: { dyes: ['#D3564A', '#EE9C5C', '#F3CC6C', '#459482', '#33709F', '#80619A', '#F0AEA4', '#FEFCF5', '#30394A'], few: { green: '#8CC7BE', purple: 'blue', black: 'blue' }, green: [165, .5], blue: [225, .7], warm: [75, .65] },
  spook: { dyes: ['#C4514F', '#E88A42', '#F0BF57', '#6C9360', '#556FA0', '#7E5FA0', '#CE93A6', '#F1ECF2', '#38324A'], few: { red: 'orange', blue: 'purple', pink: 'purple', green: 'black' }, green: [130, .5], blue: [285, .6], warm: [65, .6] },
  candy: { dyes: ['#D95B68', '#F0A06C', '#F5D486', '#79B79A', '#6FA3CF', '#A886C6', '#F4B1C2', '#FFFCF6', '#6B4A48'], few: { green: '#B5DBC8', blue: '#B9D6E8', black: 'pink', red: 'pink' }, green: [155, .5], blue: [225, .5], warm: [62, .8] },
  isle: { dyes: ['#C94C3E', '#E78E48', '#F0C455', '#45936A', '#2F7296', '#7C5688', '#EBA592', '#FFF8E8', '#332F38'], few: { purple: 'black', pink: 'orange', blue: '#4E8FA8' }, green: [140, .7], blue: [212, .72], warm: [76, .75] },
  field: { dyes: ['#C84B41', '#E9934F', '#F0C75F', '#559A62', '#396FA6', '#7A609A', '#E9A79F', '#FCFAF3', '#363944'], few: { orange: 'red', purple: 'blue', green: 'yellow', pink: 'red' }, green: [138, .6], blue: [240, .55], warm: [65, .6] },
  west: { dyes: ['#C04E38', '#DE8947', '#ECC062', '#6C8F5C', '#4A7C9C', '#865E82', '#E6A48C', '#FFF5E1', '#3F342F'], few: { green: '#B9A06A', purple: 'red', pink: 'yellow', black: 'blue' }, green: [118, .55], blue: [215, .6], warm: [62, .85] },
  souk: { dyes: ['#C8503C', '#E48C42', '#EFC052', '#4F9484', '#2F7E93', '#8A5A8C', '#EBA58E', '#FFF6E0', '#3D3230'], few: { green: 'blue', black: 'red', pink: 'orange' }, green: [140, .6], blue: [205, .75], warm: [78, .8] },
  bloom: { dyes: ['#CF4B45', '#EB9C6C', '#F2CD7C', '#6C9C74', '#5583A8', '#8E6CA6', '#F3AFC0', '#FFFAF4', '#3C3A46'], few: { orange: 'pink', green: '#B5CCA0', purple: 'pink', black: 'blue' }, green: [130, .55], blue: [225, .6], warm: [70, .6] },
  mine: { dyes: ['#C9553F', '#E2904A', '#F0C24E', '#5E9A7C', '#4482A2', '#86659C', '#E3A08E', '#FBF3E2', '#3A3233'], few: { green: 'blue', purple: 'blue', pink: 'orange', red: 'orange' }, green: [130, .6], blue: [218, .65], warm: [62, .75] },
  shop: { dyes: ['#D0564A', '#E99C5C', '#F1CA6A', '#5E9C7E', '#4F88A8', '#8A6CA0', '#F0B0A6', '#FEFBF4', '#3B4248'], few: { purple: 'green', black: 'blue', pink: 'white' }, green: [150, .55], blue: [215, .5], warm: [75, .55] },
  site: { dyes: ['#CB5340', '#E98E3E', '#F2C44C', '#5F9272', '#3F78A0', '#7F6294', '#E8A894', '#FCF7EA', '#38393F'], few: { red: 'orange', green: 'yellow', purple: 'blue', pink: 'white' }, green: [135, .55], blue: [228, .6], warm: [68, .75] },
  garden: { dyes: ['#D5554A', '#EC9756', '#F3CB66', '#5B9A62', '#4C86AE', '#8D66A2', '#F1ABB4', '#FFFBF0', '#3B3B3F'], few: { green: '#9BC48C', purple: 'pink', black: 'blue', blue: '#7FB3C9' }, green: [132, .68], blue: [215, .6], warm: [76, .75] },
  museum: { dyes: ['#BF4F43', '#DC8C52', '#E8BE62', '#5C8E7C', '#44709A', '#7C6092', '#E0A498', '#FBF6EA', '#3A3840'], few: { orange: 'red', green: 'blue', pink: 'white', purple: 'blue' }, green: [145, .5], blue: [230, .55], warm: [70, .65] },
  park: { dyes: ['#DD5C4E', '#F19C5E', '#F5CF6E', '#48A08C', '#3787B4', '#8C68A6', '#F4B0AE', '#FFFDF6', '#34404E'], few: { green: 'blue', purple: 'pink', black: 'blue' }, green: [155, .5], blue: [215, .75], warm: [78, .7] },
  fest: { dyes: ['#C94F55', '#E98F55', '#F1C363', '#6B9A6E', '#4F74A8', '#8560A2', '#E79DB0', '#FDF5EA', '#37314A'], few: { green: 'yellow', blue: 'purple', red: 'orange' }, green: [115, .5], blue: [270, .55], warm: [70, .65] },
  pole: { dyes: ['#C53F42', '#E39A62', '#EFC96C', '#3C8162', '#3F6D9C', '#805E9A', '#E9B1B4', '#FFFFFF', '#2F3A4A'], few: { orange: 'red', purple: 'green', pink: 'white', black: 'green' }, green: [158, .65], blue: [235, .65], warm: [58, .65] },
  school: { dyes: ['#C9523F', '#E7934C', '#F1C658', '#5D9660', '#3E77A6', '#80619A', '#ECA89C', '#FEFAEE', '#393A42'], few: { purple: 'blue', pink: 'orange', black: 'blue' }, green: [125, .6], blue: [225, .62], warm: [68, .7] }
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
