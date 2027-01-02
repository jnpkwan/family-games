// Everything Conjure draws: the night sky over the forest, hats, wands and cauldrons, the family's people who play with the computer, and the dragon. All of it in code.
import { DRAGON, SHAPES, curve } from './dragon.js';
import { WHO, person } from '../gameshow/cast.js';
const TAU = Math.PI * 2;
/** The colors of the dragon: green, because it's nobody's. */
const TONE = { main: ['#B4E36E', '#5C9E33'], dark: ['#4F8C2E', '#356B24'], pale: ['#FFF3CF', '#FFD98F'], gold: ['#FFE07C', '#F2A93B'], wing: ['#DDF5A6', '#82BE48'], line: 'rgba(30,60,10,.3)' };
export const TEAM = [{ c: '#FF5A4D', d: '#B8282F', l: '#FFD3CC' }, { c: '#22C7B8', d: '#0B7D7C', l: '#C6FBF3' }], GOLD = '#FFC93C';
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
/* ---------- the place: a big night sky over a forest. Dark and quiet, so every drawing stands out ---------- */
const dots = (x, L) => { x.beginPath(); for (const [a, b, r] of L) { x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); } x.fill(); };
/** A little mushroom that glows. X, Y = its foot, u = how tall. */
function shroom(x, X, Y, u, lean = 0) {
  x.save(); x.translate(X, Y); x.rotate(lean); x.globalAlpha = .16; x.fillStyle = '#F3E6FF'; x.beginPath(); x.arc(0, -u * .75, u * .95, 0, TAU); x.fill(); x.globalAlpha = 1; x.fillStyle = '#DCC6F7'; x.beginPath(); x.moveTo(-u * .1, -u * .6); x.quadraticCurveTo(-u * .08, -u * .2, -u * .16, 0); x.lineTo(u * .16, 0); x.quadraticCurveTo(u * .08, -u * .2, u * .1, -u * .6); x.fill();
  x.fillStyle = '#F7EEFF'; x.beginPath(); x.moveTo(-u * .52, -u * .56); x.bezierCurveTo(-u * .48, -u * 1.16, u * .48, -u * 1.16, u * .52, -u * .56); x.quadraticCurveTo(0, -u * .44, -u * .52, -u * .56); x.fill(); x.fillStyle = '#C7A9F0'; dots(x, [[-u * .2, -u * .76, u * .07], [u * .08, -u * .88, u * .08], [u * .28, -u * .68, u * .055]]); x.restore();
}
export function sky(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), w = W / H; x.scale(H, H); let s = 11; const r = (a = 0, b = 1) => { s = (s * 9301 + 49297) % 233280; return a + (b - a) * s / 233280; };
  const g = x.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#170C36'); g.addColorStop(.5, '#2C1B5C'); g.addColorStop(.86, '#5B409A'); g.addColorStop(1, '#6B4DAE'); x.fillStyle = g; x.fillRect(0, 0, w, 1);
  // The milky way runs down the middle.
  for (let i = 0; i < 46; i++) { const k = i / 45, X = w / 2 + Math.sin(k * 5) * .035, Y = .1 + k * .78, q = r(.05, .1); const m = x.createRadialGradient(X, Y, 0, X, Y, q); m.addColorStop(0, 'rgba(160,130,230,.13)'); m.addColorStop(1, 'rgba(160,130,230,0)'); x.fillStyle = m; x.fillRect(X - q, Y - q, q * 2, q * 2); } x.fillStyle = '#F3EAFF'; for (let i = 0; i < 90; i++) { const k = r(); x.globalAlpha = .15 + r() * .5; x.beginPath(); x.arc(w / 2 + Math.sin(k * 5) * .035 + (r() + r() - 1) * .07, .1 + k * .78, r(.0006, .0018), 0, TAU); x.fill(); }
  x.fillStyle = '#CDB2F0'; for (let i = 0; i < 70; i++) { x.globalAlpha = .1 + r() * .25; x.beginPath(); x.arc(r(0, w), r(.02, .85), r(.0005, .0012), 0, TAU); x.fill(); } x.globalAlpha = 1;
  // A big moon stands right behind the dragon.
  for (const [q, o] of [[.36, .05], [.3, .07], [.255, .1]]) { x.globalAlpha = o; x.fillStyle = '#CDB2F0'; x.beginPath(); x.arc(w / 2, .47, q, 0, TAU); x.fill(); } x.globalAlpha = 1; const mo = x.createLinearGradient(0, .25, 0, .69); mo.addColorStop(0, '#A98AE0'); mo.addColorStop(1, '#7F5FC0'); x.fillStyle = mo; x.beginPath(); x.arc(w / 2, .47, .215, 0, TAU); x.fill(); x.fillStyle = 'rgba(75,47,140,.2)'; dots(x, [[w / 2 - .09, .4, .04], [w / 2 + .1, .5, .05], [w / 2 - .03, .58, .03], [w / 2 + .05, .34, .022], [w / 2 - .14, .52, .02]]);
  // Far hills, the forest and the meadow.
  x.fillStyle = '#4A3288'; x.beginPath(); x.moveTo(0, 1); x.lineTo(0, .9); x.bezierCurveTo(w * .2, .84, w * .32, .93, w * .5, .9); x.bezierCurveTo(w * .7, .86, w * .8, .93, w, .87); x.lineTo(w, 1); x.fill();
  const pine = (X, Y, h, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 3; i++) { const y = Y - h * (.18 + i * .24), q = h * (.27 - i * .065); x.moveTo(X, y - h * .36); x.quadraticCurveTo(X + q * .35, y - h * .06, X + q, y); x.quadraticCurveTo(X, y + h * .05, X - q, y); x.quadraticCurveTo(X - q * .35, y - h * .06, X, y - h * .36); } x.rect(X - h * .03, Y - h * .2, h * .06, h * .2); x.fill(); };
  for (let i = 0; i < 46; i++) { const X = w * (i + r()) / 46; pine(X, .87, r(.07, .11) * (.7 + 1.5 * Math.abs(X / w - .5) * 2), '#43298A'); } for (let i = 0; i < 30; i++) { const X = w * (i + r()) / 30, q = Math.abs(X / w - .5) * 2; if (q > .45) pine(X, .885, r(.12, .17) * (.5 + 1.25 * q), '#341E70'); }
  // The clearing they stand in, with the moon on it.
  const m = x.createLinearGradient(0, .83, 0, 1); m.addColorStop(0, '#5A3FA2'); m.addColorStop(1, '#2F1A63'); x.fillStyle = m; x.beginPath(); x.moveTo(0, 1); x.lineTo(0, .87); x.bezierCurveTo(w * .25, .835, w * .75, .835, w, .87); x.lineTo(w, 1); x.fill(); x.globalAlpha = .16; x.fillStyle = '#CDB2F0'; x.beginPath(); x.ellipse(w / 2, .93, w * .24, .05, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
  [[.03, .9, .05, -.1], [.075, .885, .03, .12], [.44, .885, .028, -.1], [.47, .88, .02, .1]].forEach(([q, b, u, l]) => { shroom(x, w * q, b, u, l); shroom(x, w * (1 - q), b, u, -l); }); return c;
}
/* ---------- the people ---------- */
/** A pointed hat. 0,0 = the middle of its brim, u = one unit of a person who is 200 tall. */
export function hat(x, X, Y, u, team, tilt = 0) {
  const T = TEAM[team]; x.save(); x.translate(X, Y); x.rotate(tilt); x.scale(u, u); x.lineJoin = x.lineCap = 'round';
  const cone = () => { x.beginPath(); x.moveTo(-43, 0); x.quadraticCurveTo(-26, -34, -14, -66); x.quadraticCurveTo(-4, -94, 30, -98); x.quadraticCurveTo(42, -98, 38, -88); x.quadraticCurveTo(24, -84, 24, -66); x.quadraticCurveTo(30, -30, 43, 0); x.closePath(); }, brim = () => { x.beginPath(); x.ellipse(0, 1, 74, 15, 0, 0, TAU); };
  x.strokeStyle = '#fff'; x.lineWidth = 14; cone(); x.stroke(); brim(); x.stroke(); x.fillStyle = T.d; brim(); x.fill(); x.fillStyle = T.c; cone(); x.fill(); x.save(); cone(); x.clip(); x.fillStyle = T.d; x.globalAlpha = .45; x.beginPath(); x.moveTo(12, -110); x.quadraticCurveTo(6, -40, 26, 10); x.lineTo(70, 10); x.lineTo(70, -110); x.fill(); x.globalAlpha = 1; x.fillStyle = GOLD; x.beginPath(); x.ellipse(0, 2, 60, 15, 0, 0, TAU); x.ellipse(0, -11, 60, 14, 0, 0, TAU); x.fill('evenodd'); x.restore();
  x.fillStyle = T.c; x.beginPath(); x.ellipse(0, 4, 74, 11.5, 0, 0, Math.PI); x.fill(); x.fillStyle = GOLD; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 5 : 11.5; x[i ? 'lineTo' : 'moveTo'](-4 + Math.cos(a) * r, -40 + Math.sin(a) * r); } x.fill(); x.restore();
}
/** Somebody from the family's cast (../gameshow/cast.js), who plays for the computer. n = which of the eight. pose = stand, yell, cast, cheer or droop. It looks to the right; the canvas turns it around. */
const CAST = {}, POSES = { cheer: { hand: [[-50, -140], [58, -138]], foot: [[-30, 2], [-4, 6]], mood: 2 }, stand: { hand: [[-36, -42], [44, -52]], foot: [[-13, 0], [13, 0]], mood: 1 }, yell: { hand: [[-50, -96], [50, -96]], foot: [[-13, 0], [13, 0]], mood: 5 }, cast: { hand: [[-36, -42], [62, -118]], foot: [[-15, 0], [15, 0]], lean: 4, mood: 2 }, droop: { hand: [[-31, -36], [31, -36]], foot: [[-13, 0], [13, 0]], mood: 3, tilt: 7 } }, STAR5 = 'M0-24L6-8 24-7 10 4 15 21 0 11-15 21-10 4-24-7-6-8z';
/** The same as SVG, for cards and the home page. */
export const riderSvg = (n, team, pose = 'stand') => { const T = TEAM[team], who = [...WHO[team], ...WHO[1 - team]][n % 8]; return person({ ...who, tone: [T.c, T.d, T.d], cap: undefined, mark: '', chest: `<path transform="translate(4 -44) scale(.5)" d="${STAR5}" fill="#fff"/>`, ...POSES[pose] }); };
export const skinOf = (n, team) => [...WHO[team], ...WHO[1 - team]][n % 8].skin || '#E0A878';
export function rider(x, n, team, pose = 'stand') { const k = `${n}${team}${pose}`; let i = CAST[k]; if (!i) { i = CAST[k] = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -230 220 250" width="440" height="500">${riderSvg(n, team, pose)}</svg>`)}`; } if (i.complete && i.naturalWidth) x.drawImage(i, -110, -230, 220, 250); }

/* ---------- the dragon (dragon.js). The canvas is already turned and sized: 0,0 is its middle and it's about 1 high ---------- */
const draw = (x, L, shut) => { x.beginPath(); L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (shut) x.closePath(); };
/** t = time, flap = how much it moves. On a card (a canvas that writes SVG, it has out) it's made of fewer points. */
function dragon(x, t = 0, flap = 1) {
  const C = DRAGON, T = TONE; x.save(); x.lineJoin = x.lineCap = 'round'; const turn = (q) => { if (!q.swing) return; const [a, b, far] = q.swing; x.translate(a, b); x.rotate(Math.sin(t * 7) * far * flap); x.translate(-a, -b); };
  for (const white of [true, false]) for (const q of SHAPES) { x.save(); turn(q); draw(x, x.out ? q.line.filter((_, i) => i % 3 === 0 || i === q.line.length - 1) : q.line, !q.open); if (white) { x.strokeStyle = '#fff'; x.lineWidth = .036; x.stroke(); } else { const [a, b] = T[q.fill], g = x.createLinearGradient ? x.createLinearGradient(0, -.5, 0, .45) : null; if (g) { g.addColorStop(0, a); g.addColorStop(1, b); } x.fillStyle = g || a; x.fill(); x.strokeStyle = T.line; x.lineWidth = .008; x.stroke(); } x.restore(); }
  const ball = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }; for (const [a, b, r] of C.eyes) { ball(a, b, r, '#fff'); ball(a + r * .14, b, r * .66, '#2B2540'); ball(a - r * .06, b - r * .22, r * .24, '#fff'); } for (const [a, b, r] of C.cheeks) ball(a, b, r, 'rgba(255,255,255,.35)'); for (const [a, b, r] of C.nose) ball(a, b, r, 'rgba(43,37,64,.55)');
  if (C.smile) { draw(x, curve(C.smile, true)); x.strokeStyle = 'rgba(43,37,64,.75)'; x.lineWidth = .013; x.stroke(); } x.restore();
}
/** A star with four points, like in a star map. */
export function glint(x, X, Y, r, c = '#fff', a = 1, turn = 0) { x.save(); x.translate(X, Y); x.rotate(turn); x.globalAlpha = a; x.fillStyle = c; x.beginPath(); for (let i = 0; i < 4; i++) { const q = i * TAU / 4; x[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); x.quadraticCurveTo(0, 0, Math.cos(q + TAU / 4) * r, Math.sin(q + TAU / 4) * r); } x.fill(); x.restore(); }
const five = (x, r, q = .46) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, d = i % 2 ? r * q : r; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); };
/* ---------- spells and cauldrons ---------- */
/** A wand. Its tip is at X, Y and it hangs down toward dir, u = how big. lit = it's drawing. */
export function wand(x, X, Y, u, dir, color, lit, t) {
  const a = .95 + (lit ? .12 * Math.sin(t * 9) : .05 * Math.sin(t * 2)), c = Math.cos(a) * dir, s = Math.sin(a), P = (k, o = 0) => [X + (c * k - s * dir * o) * u, Y + (s * k + Math.cos(a) * o) * u]; x.save(); x.lineCap = x.lineJoin = 'round'; const shape = () => { x.beginPath(); x.moveTo(...P(4, -2.5)); x.lineTo(...P(92, -6)); x.lineTo(...P(92, 6)); x.lineTo(...P(4, 2.5)); x.closePath(); }, part = (k, l, w) => { x.beginPath(); x.moveTo(...P(k)); x.lineTo(...P(l)); x.lineWidth = w * u; x.stroke(); };
  x.strokeStyle = '#fff'; shape(); x.lineWidth = 11 * u; x.stroke(); part(66, 94, 25); x.fillStyle = '#4A2C20'; shape(); x.fill(); x.strokeStyle = '#8A5530'; part(66, 94, 14); x.strokeStyle = GOLD; part(66, 66.1, 17); part(94, 94.1, 17); x.globalAlpha = lit ? .5 : .28; x.fillStyle = color; x.beginPath(); x.arc(X, Y, (lit ? 24 + 4 * Math.sin(t * 23) : 15) * u, 0, TAU); x.fill(); x.globalAlpha = 1; glint(x, X, Y, (lit ? 30 : 20) * u, GOLD, .9, t * 2); glint(x, X, Y, (lit ? 21 : 13) * u, '#fff', 1, -t * 2.4); x.restore();
}
/** The light a wand leaves behind while it draws. L = [[x, y], …] in pixels. */
export function trail(x, L, w, color, a = 1) { if (L.length < 2) return; x.save(); x.lineCap = x.lineJoin = 'round'; const go = () => { x.beginPath(); x.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length - 1; i++) x.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); x.lineTo(L[L.length - 1][0], L[L.length - 1][1]); x.stroke(); }; x.globalAlpha = .34 * a; x.strokeStyle = color; x.lineWidth = w * 3; go(); x.globalAlpha = a; x.lineWidth = w * 1.5; go(); x.strokeStyle = '#fff'; x.lineWidth = w * .6; go(); x.restore(); }
/** A side's cauldron, with its foot at X, Y and h high. glow = how wildly it boils, 0 to 1. */
export function pot(x, X, Y, h, team, t, glow = 0) {
  const T = TEAM[team], u = h / 100; x.save(); x.translate(X, Y); x.scale(u, u); x.lineJoin = x.lineCap = 'round'; const halo = x.createRadialGradient(0, -92, 0, 0, -92, 90); halo.addColorStop(0, T.c); halo.addColorStop(1, `${T.c}00`); x.globalAlpha = .4 + .5 * glow; x.fillStyle = halo; x.beginPath(); x.arc(0, -92, 90, 0, TAU); x.fill(); x.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { const q = -40 + i * 20, f = 22 + 9 * Math.sin(t * (8 + i) + i * 2) + 10 * glow; x.fillStyle = i % 2 ? GOLD : '#FF8A3C'; x.beginPath(); x.moveTo(q - 11, 2); x.quadraticCurveTo(q - 8, -f * .5, q + 3 * Math.sin(t * 9 + i), -f); x.quadraticCurveTo(q + 9, -f * .5, q + 11, 2); x.fill(); }
  const body = () => { x.beginPath(); x.moveTo(-50, -84); x.bezierCurveTo(-78, -56, -70, -8, -34, -8); x.lineTo(34, -8); x.bezierCurveTo(70, -8, 78, -56, 50, -84); x.closePath(); }; x.strokeStyle = '#fff'; x.lineWidth = 9; body(); x.stroke(); x.beginPath(); x.ellipse(0, -84, 58, 13, 0, 0, TAU); x.stroke(); const g = x.createLinearGradient(0, -84, 0, -8); g.addColorStop(0, '#5B4894'); g.addColorStop(1, '#241548'); x.fillStyle = g; body(); x.fill(); x.fillStyle = '#7A64B8'; x.beginPath(); x.ellipse(0, -84, 58, 13, 0, 0, TAU); x.fill(); x.fillStyle = T.d; x.beginPath(); x.ellipse(0, -84, 48, 9, 0, 0, TAU); x.fill(); x.fillStyle = T.c; x.beginPath(); x.ellipse(0, -83, 42, 6.5, 0, 0, TAU); x.fill();
  for (let i = 0; i < 7; i++) { const k = (t * (.5 + .5 * glow) * (.8 + i * .09) + i * .37) % 1, q = Math.sin(i * 2.4) * 34; x.globalAlpha = 1 - k; x.fillStyle = i % 3 ? T.c : T.l; x.beginPath(); x.arc(q + Math.sin(k * 6 + i) * 5, -88 - k * (44 + 40 * glow), (4 + i % 3 * 2.4) * (.5 + k * .6), 0, TAU); x.fill(); } x.globalAlpha = 1; x.fillStyle = GOLD; x.translate(0, -44); five(x, 17, .5); x.fill(); x.restore();
}
/** The dragon, grumpy, with its feet at X, Y and h high. dir = 1 looks to the right. mad = how angry, 0 to 1. */
export function grump(x, X, Y, h, dir, t, mad = 0, flat = 0) {
  x.save(); x.translate(X, Y); x.scale(h * dir * (1 + flat * .35), h * (1 - flat * .4)); x.translate(-.02, -.48); dragon(x, t, .25 + mad); x.lineCap = 'round'; x.strokeStyle = '#2B2540'; x.lineWidth = .022; x.beginPath(); x.moveTo(.375, -.375 - .01 * mad); x.lineTo(.49, -.345 + .02 * mad); x.stroke(); x.restore();
}
