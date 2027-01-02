// Everything Charm draws: the forest, the toadstools the wizards stand on, the spells, hats, wands, the owl that stands in, and what a spell turns somebody into. All of it in code.
import { RUNES } from './runes.js';
const TAU = Math.PI * 2;
export const RAMP = { deep: '#1E1140', dark: '#33205A', true: '#7A59B5', light: '#CDB2F0' };
export const TEAM = [{ c: '#FF5A4D', d: '#B8282F', l: '#FFD3CC' }, { c: '#22C7B8', d: '#0B7D7C', l: '#C6FBF3' }], GOLD = '#FFC93C';
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const poly = (x, L) => { x.beginPath(); L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); };
/** A shape, r tall from its middle. */
export function rune(x, k, X, Y, r, color, w = .2) { x.save(); x.translate(X, Y); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = color; x.lineWidth = r * w; poly(x, RUNES[k].line.map((p) => [p[0] * r, p[1] * r])); x.stroke(); x.restore(); }
/** The same shape for a page. */
export const runeSvg = (k, cls = '') => `<svg class="rune ${cls}" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><path d="M${RUNES[k].line.map((p) => p.map((v) => +v.toFixed(3)).join(' ')).join('L')}" fill="none" stroke="currentColor" stroke-width=".22" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** The same, drawing itself over and over from where a hand starts, so nobody has to guess how it goes. */
export const runeShow = (k) => { const d = `M${RUNES[k].line.map((p) => p.map((v) => +v.toFixed(3)).join(' ')).join('L')}`; return `<svg class="rune show" viewBox="-1.3 -1.3 2.6 2.6" aria-hidden="true"><path d="${d}" class="far"/><path pathLength="100" d="${d}" class="ink"/><circle cx="${RUNES[k].line[0][0].toFixed(3)}" cy="${RUNES[k].line[0][1].toFixed(3)}" r=".2"/></svg>`; };

/* ---------- the place: a clearing in a wisteria forest at night. One color from deep to light, so everybody in it stands out ---------- */
const dots = (x, L) => { x.beginPath(); for (const [a, b, r] of L) { x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); } x.fill(); };
/** A little mushroom that glows. X, Y = its foot, u = how tall. */
function shroom(x, X, Y, u, lean = 0) {
  x.save(); x.translate(X, Y); x.rotate(lean); x.globalAlpha = .16; x.fillStyle = '#F3E6FF'; x.beginPath(); x.arc(0, -u * .75, u * .95, 0, TAU); x.fill(); x.globalAlpha = 1; x.fillStyle = '#DCC6F7'; x.beginPath(); x.moveTo(-u * .1, -u * .6); x.quadraticCurveTo(-u * .08, -u * .2, -u * .16, 0); x.lineTo(u * .16, 0); x.quadraticCurveTo(u * .08, -u * .2, u * .1, -u * .6); x.fill();
  x.fillStyle = '#F7EEFF'; x.beginPath(); x.moveTo(-u * .52, -u * .56); x.bezierCurveTo(-u * .48, -u * 1.16, u * .48, -u * 1.16, u * .52, -u * .56); x.quadraticCurveTo(0, -u * .44, -u * .52, -u * .56); x.fill(); x.fillStyle = '#C7A9F0'; dots(x, [[-u * .2, -u * .76, u * .07], [u * .08, -u * .88, u * .08], [u * .28, -u * .68, u * .055]]); x.restore();
}
export function sky(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), w = W / H; x.scale(H, H); let s = 11; const r = (a = 0, b = 1) => { s = (s * 9301 + 49297) % 233280; return a + (b - a) * s / 233280; };
  const g = x.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#2B1A52'); g.addColorStop(.45, '#5E4299'); g.addColorStop(.8, '#9C7DD1'); g.addColorStop(1, '#8F6EC7'); x.fillStyle = g; x.fillRect(0, 0, w, 1);
  x.fillStyle = '#E9DBFF'; for (let i = 0; i < 60; i++) { x.globalAlpha = .15 + r() * .35; x.beginPath(); x.arc(r(0, w), r(.02, .5), r(.0008, .0024), 0, TAU); x.fill(); } x.globalAlpha = 1;
  // The moon, big and quiet.
  [[.4, .07], [.33, .1], [.255, .42]].forEach(([q, a]) => { x.fillStyle = `rgba(205,180,245,${a})`; x.beginPath(); x.arc(w / 2, .44, q, 0, TAU); x.fill(); }); x.fillStyle = 'rgba(122,91,182,.4)'; dots(x, [[w / 2 - .1, .36, .045], [w / 2 + .09, .5, .06], [w / 2 + .05, .3, .022], [w / 2 - .06, .55, .028]]);
  // Trees, the farther the lighter. gap = how wide the clearing is.
  const trunk = (X, y, q, col, lean) => { x.fillStyle = col; x.beginPath(); x.moveTo(X - q * .7 + lean, -.02); x.bezierCurveTo(X - q * .5 + lean * .5, y * .4, X - q * .6, y * .75, X - q * 1.9, y); x.lineTo(X + q * 2, y); x.bezierCurveTo(X + q * .7, y * .78, X + q * .5 + lean * .5, y * .4, X + q * .75 + lean, -.02); x.fill(); x.strokeStyle = col; x.lineCap = 'round'; for (const d of [-1, 1]) { const Y = y * r(.24, .42); x.lineWidth = q * .55; x.beginPath(); x.moveTo(X + lean * .4, Y + q * 2); x.quadraticCurveTo(X + d * q * 2.2, Y, X + d * q * r(3, 4.6), Y - r(.1, .2)); x.stroke(); } };
  const row = (n, gap, y, q, col) => { for (let i = 0; i < n; i++) for (const d of [-1, 1]) trunk(w / 2 + d * (gap + (w / 2 - gap + .05) * (i + r(.1, .7)) / n), y + r(-.01, .015), q * r(.75, 1.25), col, r(-.03, .03)); };
  row(5, .27, .8, .012, '#8163BC'); row(4, .4, .83, .019, '#6B4DA6');
  // Far bushes, the meadow and a pond with the moon in it.
  x.fillStyle = '#7C5DB8'; dots(x, Array.from({ length: 24 }, (_, i) => [w * i / 23, .82, r(.03, .055)])); x.fillStyle = '#6F50AB'; x.beginPath(); x.ellipse(w / 2, 1.02, w * .75, .235, 0, 0, TAU); x.fill();
  x.fillStyle = '#5F429A'; x.beginPath(); x.ellipse(w / 2, .893, .345, .05, 0, 0, TAU); x.fill(); x.fillStyle = '#A98BDD'; x.beginPath(); x.ellipse(w / 2, .889, .33, .043, 0, 0, TAU); x.fill(); x.fillStyle = '#C6ABF0'; [[0, -.018, .11], [.012, -.004, .15], [-.01, .01, .12], [.01, .024, .07]].forEach(([a, b, q]) => { x.beginPath(); x.ellipse(w / 2 + a, .889 + b, q, .0042, 0, 0, TAU); x.fill(); });
  row(2, .66, .93, .034, '#4B3184');
  // Leaves overhead, and the blossoms that hang from them.
  const bloom = (X, Y, L, q, A) => { for (let i = 0; i < 13; i++) { const k = i / 12, z = q * (1 - k) ** .8 + .002; x.fillStyle = A[i % A.length]; dots(x, [-1, 0, 1].map((d) => [X + d * z * .72 + r(-.003, .003) + Math.sin(k * 2 + X * 9) * .008, Y + k * L + Math.abs(d) * -.004, Math.max(.0035, z * .46)])); } };
  for (let i = 0; i < 17; i++) { const X = w * (i + r(.1, .9)) / 17, mid = Math.abs(X - w / 2) < .2; bloom(X, .03, mid ? r(.05, .08) : r(.1, .2), r(.014, .02), ['#7A5BB6', '#8768C3', '#6D4EA9']); }
  for (const d of [0, 1]) for (let i = 0; i < 5; i++) { const X = d ? w - .01 - i * .052 : .01 + i * .052; bloom(X, .03, r(.14, .26) - i * .018, r(.019, .025), ['#8666C2', '#9474CF', '#7656B3']); }
  x.fillStyle = '#3D2673'; dots(x, Array.from({ length: 30 }, (_, i) => [w * i / 29, r(-.03, .0), r(.045, .085)])); x.fillStyle = '#2E1B59'; dots(x, Array.from({ length: 26 }, (_, i) => [w * i / 25, r(-.05, -.02), r(.05, .08)]));
  // The foot of it: grass, ferns and glowing mushrooms.
  x.fillStyle = '#4B3184'; x.beginPath(); x.moveTo(0, 1); x.lineTo(0, .93); x.quadraticCurveTo(w * .25, .985, w / 2, .99); x.quadraticCurveTo(w * .75, .985, w, .93); x.lineTo(w, 1); x.fill(); for (let i = 0; i < 90; i++) { const X = r(0, w), e = Math.abs(X / w - .5) * 2, y = .992 - e * e * .055, q = r(.016, .04) * (.4 + e * .6); x.beginPath(); x.moveTo(X - .004, y + .01); x.quadraticCurveTo(X, y - q * .5, X + r(-.016, .016), y - q); x.quadraticCurveTo(X + .003, y - q * .4, X + .005, y + .01); x.fill(); }
  const fern = (X, Y, L, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = '#38236C'; for (let i = 1; i < 12; i++) { const k = i / 12; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * L * .17 * (1 - k), -L * k, L * .19 * (1 - k * .85), L * .03, d * -.5, 0, TAU); x.fill(); } } x.fillRect(-.002, -L, .004, L); x.restore(); };
  for (const d of [0, 1]) [[.02, .2, .1], [.08, .16, .5], [-.01, .15, -.4], [.16, .11, .25]].forEach(([a, L, q]) => fern(d ? w - a : a, 1.01, L, d ? -q : q));
  [[.3, .965, .038, -.1], [.335, .972, .026, .12], [.27, .975, .022, -.2]].forEach(([a, b, u, l]) => { shroom(x, a, b, u, l); shroom(x, w - a, b, u, -l); }); [[.53, .868, .02], [.555, .874, .014], [w - .5, .862, .019], [w - .53, .87, .013]].forEach(([a, b, u]) => shroom(x, a, b, u, 0)); return c;
}
/** A toadstool to stand on. X, Y = the middle of its top, w = half as wide. */
export function rock(x, X, Y, w, team) {
  const T = TEAM[team]; x.save(); x.translate(X, Y); x.scale(w, w); x.fillStyle = '#D9C3F5'; x.beginPath(); x.moveTo(-.3, .2); x.bezierCurveTo(-.2, .5, -.34, .7, -.2, .84); x.quadraticCurveTo(0, .96, .2, .84); x.bezierCurveTo(.34, .7, .2, .5, .3, .2); x.fill(); x.fillStyle = '#B797E6'; x.beginPath(); x.moveTo(.05, .2); x.bezierCurveTo(.06, .5, .1, .7, .06, .9); x.quadraticCurveTo(.14, .88, .2, .84); x.bezierCurveTo(.34, .7, .2, .5, .3, .2); x.fill();
  x.fillStyle = '#F4EAFF'; x.beginPath(); x.ellipse(0, .24, .86, .17, 0, 0, TAU); x.fill(); x.fillStyle = T.d; x.beginPath(); x.moveTo(-1, .06); x.bezierCurveTo(-1.04, .42, -.6, .28, 0, .3); x.bezierCurveTo(.6, .28, 1.04, .42, 1, .06); x.fill(); x.fillStyle = T.c; x.beginPath(); x.ellipse(0, .04, 1, .25, 0, 0, TAU); x.fill();
  x.fillStyle = '#fff'; [[-.74, .03, .12, .05], [.7, .06, .13, .055], [-.4, .17, .12, .05], [.34, .19, .1, .04], [.44, -.11, .09, .035], [-.5, -.1, .08, .03]].forEach(([a, b, p, q]) => { x.beginPath(); x.ellipse(a, b, p, q, 0, 0, TAU); x.fill(); }); x.restore();
}

/* ---------- spells. Each comes out of the forest: bubbles are water, flips are wind, pandas are vines and tiny ones are mushrooms ---------- */
const leaf = (x, X, Y, r, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * .85, r, 0); x.quadraticCurveTo(0, r * .85, -r, 0); x.fill(); x.restore(); };
const BITS = ['#BFEFFF', '#FFFFFF', '#8FDB6B', '#FFE3A3'];
/** A spell with its sign on it. r = how big, c = the side's color, t = time. */
export function spellBall(x, k, X, Y, r, c, t, sign = '#fff') {
  x.save(); x.translate(X, Y); x.lineCap = 'round'; const disc = (q, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, q, 0, TAU); x.fill(); };
  if (k === 0) { const n = 9; x.fillStyle = '#BFEFFF'; x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i * TAU / 72, q = r * (1.24 + .075 * Math.sin(a * n + t * 6)); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - t * 2, q = r * (1.42 + .08 * Math.sin(t * 7 + i)); x.beginPath(); x.arc(Math.cos(a) * q, Math.sin(a) * q, r * (.07 + .03 * (i % 3)), 0, TAU); x.fill(); } disc(r * 1.04, c); x.strokeStyle = '#fff'; x.lineWidth = r * .1; x.beginPath(); x.arc(0, 0, r * .86, Math.PI * 1.08, Math.PI * 1.42); x.stroke(); }
  if (k === 1) { x.strokeStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 7; x.lineWidth = r * (i % 2 ? .1 : .15); x.beginPath(); for (let j = 0; j <= 14; j++) { const q = r * (1.08 + j / 14 * (i % 2 ? .38 : .56)), b = a - j / 14 * 1.25; x.lineTo(Math.cos(b) * q, Math.sin(b) * q); } x.stroke(); } disc(r * 1.16, '#fff'); disc(r, c); }
  if (k === 2) { for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + t * 1.2; x.fillStyle = i % 2 ? '#5DB84A' : '#8FDB6B'; leaf(x, Math.cos(a) * r * 1.24, Math.sin(a) * r * 1.24, r * .34, a + (i % 2 ? .9 : .5)); } disc(r * 1.13, '#3E8F3B'); disc(r, c); }
  if (k === 3) { for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + t * 1.2; x.save(); x.rotate(a); x.translate(0, -r * 1.02); x.fillStyle = '#FFF3DC'; x.fillRect(-r * .07, -r * .26, r * .14, r * .3); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -r * .22, r * .25, Math.PI, TAU); x.closePath(); x.fill(); x.fillStyle = '#FFC93C'; dots(x, [[-r * .1, -r * .3, r * .045], [r * .08, -r * .36, r * .05]]); x.restore(); } disc(r * 1.12, '#FFF3DC'); disc(r, c); }
  x.restore(); rune(x, k, X, Y, r * .52, sign, .25);
}
/** What a spell leaves behind it. L = points from the newest to the oldest. */
export function wake(x, k, L, r, c, t) {
  x.save(); const n = L.length; x.fillStyle = c; for (let i = n - 1; i >= 0; i--) { x.globalAlpha = .42 * (1 - i / n); x.beginPath(); x.arc(L[i][0], L[i][1], r * (1 - i / n) * .9, 0, TAU); x.fill(); }
  x.globalAlpha = 1; x.fillStyle = x.strokeStyle = BITS[k]; x.lineCap = 'round'; for (let i = 2; i < n; i += 2) { const q = 1 - i / n, a = i * 2.4 + t * 3, d = r * .75 * Math.sin(i * 1.9 + t * 5), X = L[i][0] + d * .3, Y = L[i][1] + d; if (k === 2) leaf(x, X, Y, r * .34 * q + 1, a); else if (k === 1) { x.lineWidth = r * .12 * q; x.beginPath(); x.arc(X, Y, r * .4 * q, a, a + 3.6); x.stroke(); } else { x.beginPath(); x.arc(X, Y, r * (k ? .15 : .2) * q + 1, 0, TAU); x.fill(); } } x.restore();
}

/* ---------- wizards ---------- */
/** A pointed hat. 0,0 = the middle of its brim, u = one unit of a person who is 200 tall. */
export function hat(x, X, Y, u, team, tilt = 0) {
  const T = TEAM[team]; x.save(); x.translate(X, Y); x.rotate(tilt); x.scale(u, u); x.lineJoin = x.lineCap = 'round';
  const cone = () => { x.beginPath(); x.moveTo(-43, 0); x.quadraticCurveTo(-26, -34, -14, -66); x.quadraticCurveTo(-4, -94, 30, -98); x.quadraticCurveTo(42, -98, 38, -88); x.quadraticCurveTo(24, -84, 24, -66); x.quadraticCurveTo(30, -30, 43, 0); x.closePath(); }, brim = () => { x.beginPath(); x.ellipse(0, 1, 74, 15, 0, 0, TAU); };
  x.strokeStyle = '#fff'; x.lineWidth = 14; cone(); x.stroke(); brim(); x.stroke(); x.fillStyle = T.d; brim(); x.fill(); x.fillStyle = T.c; cone(); x.fill(); x.save(); cone(); x.clip(); x.fillStyle = T.d; x.globalAlpha = .45; x.beginPath(); x.moveTo(12, -110); x.quadraticCurveTo(6, -40, 26, 10); x.lineTo(70, 10); x.lineTo(70, -110); x.fill(); x.globalAlpha = 1; x.fillStyle = GOLD; x.beginPath(); x.ellipse(0, 2, 60, 15, 0, 0, TAU); x.ellipse(0, -11, 60, 14, 0, 0, TAU); x.fill('evenodd'); x.restore();
  x.fillStyle = T.c; x.beginPath(); x.ellipse(0, 4, 74, 11.5, 0, 0, Math.PI); x.fill(); x.fillStyle = GOLD; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 5 : 11.5; x[i ? 'lineTo' : 'moveTo'](-4 + Math.cos(a) * r, -40 + Math.sin(a) * r); } x.fill(); x.restore();
}
/** A wand from a hand at X, Y toward an angle. lit = it's drawing. Gives where its tip is. */
export function wand(x, X, Y, u, a, color, lit, t) {
  const l = 62 * u, X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; x.save(); x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 17 * u; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); x.strokeStyle = '#3A2257'; x.lineWidth = 8 * u; x.stroke(); x.strokeStyle = GOLD; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l * .3, Y + Math.sin(a) * l * .3); x.stroke();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X2, Y2, 9 * u, 0, TAU); x.fill(); x.fillStyle = color; x.beginPath(); x.arc(X2, Y2, 6 * u, 0, TAU); x.fill(); if (lit) { x.globalAlpha = .4; for (let i = 0; i < 6; i++) { const b = t * 5 + i * TAU / 6, r = (16 + 5 * Math.sin(t * 13 + i)) * u; x.fillStyle = '#fff'; x.beginPath(); x.arc(X2 + Math.cos(b) * r, Y2 + Math.sin(b) * r, 3.4 * u, 0, TAU); x.fill(); } } x.restore(); return [X2, Y2];
}
/** The owl that stands in where a side is one short. Feet at X, Y, H = as tall as a person. */
export function owl(x, X, Y, H, team, t, look = 0) {
  const u = H / 200, b = Math.sin(t * 2.2 + X) * 1.5, blink = (t * .35 + X * .01) % 1 > .96; x.save(); x.translate(X, Y); x.scale(u, u); x.lineJoin = x.lineCap = 'round'; const body = () => { x.beginPath(); x.moveTo(-54, -128); x.quadraticCurveTo(-36, -116, 0, -118); x.quadraticCurveTo(36, -116, 54, -128); x.quadraticCurveTo(66, -88, 58, -46); x.quadraticCurveTo(50, -6, 0, -6); x.quadraticCurveTo(-50, -6, -58, -46); x.quadraticCurveTo(-66, -88, -54, -128); x.closePath(); };
  x.translate(0, b); x.strokeStyle = '#fff'; x.lineWidth = 15; body(); x.stroke(); x.fillStyle = '#F5A623'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 20, -4 - b, 14, 7, 0, 0, TAU); x.fill(); } x.fillStyle = '#6B4FA0'; body(); x.fill(); x.save(); body(); x.clip(); x.fillStyle = '#563C88'; x.beginPath(); x.ellipse(-62, -48, 26, 48, .15, 0, TAU); x.ellipse(62, -48, 26, 48, -.15, 0, TAU); x.fill(); x.fillStyle = '#EBDDFF'; x.beginPath(); x.ellipse(0, -26, 34, 32, 0, 0, TAU); x.fill(); x.strokeStyle = '#B79DDE'; x.lineWidth = 4; for (const [X2, Y2] of [[-12, -38], [12, -38], [0, -26], [-12, -14], [12, -14]]) { x.beginPath(); x.arc(X2, Y2 - 4, 6, .3, Math.PI - .3); x.stroke(); } x.restore();
  for (const s of [-1, 1]) { x.fillStyle = '#EBDDFF'; x.beginPath(); x.arc(s * 25, -84, 27, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(s * 25, -84, 20, 0, TAU); x.fill(); if (blink) { x.strokeStyle = '#2A1A4A'; x.lineWidth = 5; x.beginPath(); x.arc(s * 25, -88, 13, .4, Math.PI - .4); x.stroke(); } else { x.fillStyle = '#2A1A4A'; x.beginPath(); x.arc(s * 25 + look * 6, -84, 11.5, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(s * 25 + look * 6 + 4, -89, 4, 0, TAU); x.fill(); } } x.fillStyle = '#FFC93C'; poly(x, [[-9, -74], [9, -74], [0, -57]]); x.closePath(); x.fill(); x.restore(); hat(x, X, Y - (122 - b) * u, u * .86, team, -.05 + Math.sin(t * 1.4) * .03);
}
const INK = '#2B2540', CREAM = '#FFFDF8', oval = (x, X, Y, a, b, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, a, b, r, 0, TAU); x.fill(); };
/** A panda's body, 200 tall with its feet at 0,0. head() draws whose head it has, in front of the ears. Without one it's a whole panda. munch = it eats its bamboo. */
export function panda(x, X, Y, H, t, head, dir = 1) {
  const u = H / 200, w = Math.sin(t * 2.6) * .05, j = Math.sin(t * 9) * 3; x.save(); x.translate(X, Y); x.scale(u, u); x.rotate(w); x.lineJoin = x.lineCap = 'round';
  const all = (e) => { [[-27, -9, 21 + e, 13 + e], [27, -9, 21 + e, 13 + e], [0, -42, 46 + e, 40 + e]].forEach(([a, b, c, d]) => oval(x, a, b, c, d, '#fff')); for (const s of [-1, 1]) { x.strokeStyle = '#fff'; x.lineWidth = 24 + e * 2; x.beginPath(); x.moveTo(s * 32, -62); x.quadraticCurveTo(s * 58, -48, s * (s === dir ? 44 : 50), s === dir ? -56 : -30); x.stroke(); } [-1, 1].forEach((s) => oval(x, s * 50, -184, 23 + e, 23 + e, '#fff')); }; all(8);
  oval(x, 0, -42, 46, 40, CREAM); [[-27, -9], [27, -9]].forEach(([a, b]) => { oval(x, a, b, 21, 13, INK); oval(x, a, b + 2, 10, 6, '#FF9FBE'); }); [-1, 1].forEach((s) => { oval(x, s * 50, -184, 23, 23, INK); oval(x, s * 50, -184, 11, 11, '#FF9FBE'); });
  if (head) { x.save(); x.scale(1 / u, 1 / u); head(u); x.restore(); } else { oval(x, 0, -128, 74, 64, '#fff'); oval(x, 0, -128, 67, 57, CREAM); [-1, 1].forEach((s) => { oval(x, s * 27, -128, 18, 22, INK, s * .5); oval(x, s * 25, -130, 8, 9, '#fff'); oval(x, s * 25, -129, 4.6, 5.6, INK); oval(x, s * 46, -106, 9, 6, '#FFC2D4'); }); oval(x, 0, -110, 9, 6, INK); x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.arc(-7, -103, 7, 0, Math.PI); x.arc(7, -103, 7, Math.PI, 0, true); x.stroke(); }
  for (const s of [-1, 1]) { x.strokeStyle = INK; x.lineWidth = 24; x.beginPath(); x.moveTo(s * 32, -62); x.quadraticCurveTo(s * 58, -48, s * (s === dir ? 44 : 50), s === dir ? -56 : -30); x.stroke(); }
  x.translate(dir * 44, -58); x.rotate(dir * (.5 + j * .01)); x.strokeStyle = '#fff'; x.lineWidth = 19; x.beginPath(); x.moveTo(0, 26); x.lineTo(0, -46); x.stroke(); x.strokeStyle = '#7CC93F'; x.lineWidth = 10; x.stroke(); x.strokeStyle = '#4E8F23'; x.lineWidth = 3; [-26, -4, 16].forEach((y) => { x.beginPath(); x.moveTo(-5, y); x.lineTo(5, y); x.stroke(); }); oval(x, 13, -40, 14, 5, '#7CC93F', -.5); oval(x, -12, -50, 13, 5, '#5FA82E', .5); x.restore();
}
/** The bubble somebody is in, its middle at X, Y. left = how much of it is still there, 1 to 0: then it shakes. */
export function bubble(x, X, Y, r, t, left = 1) { const q = (1 - left) * .07; x.save(); x.translate(X + Math.sin(t * 44) * r * q, Y); x.lineCap = 'round'; x.fillStyle = 'rgba(190,240,255,.36)'; x.beginPath(); x.ellipse(0, 0, r * (1 + .03 * Math.sin(t * 5)), r * (1 - .03 * Math.sin(t * 5)), 0, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .05; x.stroke(); x.beginPath(); x.arc(0, 0, r * .8, -2.5, -1.9); x.lineWidth = r * .08; x.stroke(); x.restore(); }
/** The light a wand leaves behind while it draws. L = [[x, y], …] in pixels. */
export function trail(x, L, w, color, a = 1) { if (L.length < 2) return; x.save(); x.lineCap = x.lineJoin = 'round'; const go = () => { x.beginPath(); x.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length - 1; i++) x.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); x.lineTo(L[L.length - 1][0], L[L.length - 1][1]); x.stroke(); }; x.globalAlpha = .34 * a; x.strokeStyle = color; x.lineWidth = w * 3; go(); x.globalAlpha = a; x.lineWidth = w * 1.5; go(); x.strokeStyle = '#fff'; x.lineWidth = w * .6; go(); x.restore(); }
