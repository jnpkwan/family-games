// Everything Charm draws: the forest, hats and brooms, the family's people who ride with the computer, frogs in bubbles, zaps, stars and whirlwinds. All of it in code.
import { WHO, person } from '../gameshow/cast.js';
const TAU = Math.PI * 2;
export const RAMP = { deep: '#1E1140', dark: '#33205A', true: '#7A59B5', light: '#CDB2F0' };
export const TEAM = [{ c: '#FF5A4D', d: '#B8282F', l: '#FFD3CC' }, { c: '#22C7B8', d: '#0B7D7C', l: '#C6FBF3' }], GOLD = '#FFC93C';
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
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
/* ---------- the riders ---------- */
/** A pointed hat. 0,0 = the middle of its brim, u = one unit of a person who is 200 tall. */
export function hat(x, X, Y, u, team, tilt = 0) {
  const T = TEAM[team]; x.save(); x.translate(X, Y); x.rotate(tilt); x.scale(u, u); x.lineJoin = x.lineCap = 'round';
  const cone = () => { x.beginPath(); x.moveTo(-43, 0); x.quadraticCurveTo(-26, -34, -14, -66); x.quadraticCurveTo(-4, -94, 30, -98); x.quadraticCurveTo(42, -98, 38, -88); x.quadraticCurveTo(24, -84, 24, -66); x.quadraticCurveTo(30, -30, 43, 0); x.closePath(); }, brim = () => { x.beginPath(); x.ellipse(0, 1, 74, 15, 0, 0, TAU); };
  x.strokeStyle = '#fff'; x.lineWidth = 14; cone(); x.stroke(); brim(); x.stroke(); x.fillStyle = T.d; brim(); x.fill(); x.fillStyle = T.c; cone(); x.fill(); x.save(); cone(); x.clip(); x.fillStyle = T.d; x.globalAlpha = .45; x.beginPath(); x.moveTo(12, -110); x.quadraticCurveTo(6, -40, 26, 10); x.lineTo(70, 10); x.lineTo(70, -110); x.fill(); x.globalAlpha = 1; x.fillStyle = GOLD; x.beginPath(); x.ellipse(0, 2, 60, 15, 0, 0, TAU); x.ellipse(0, -11, 60, 14, 0, 0, TAU); x.fill('evenodd'); x.restore();
  x.fillStyle = T.c; x.beginPath(); x.ellipse(0, 4, 74, 11.5, 0, 0, Math.PI); x.fill(); x.fillStyle = GOLD; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 5 : 11.5; x[i ? 'lineTo' : 'moveTo'](-4 + Math.cos(a) * r, -40 + Math.sin(a) * r); } x.fill(); x.restore();
}
/** A broom under somebody who is 200 tall, with their feet at 0,0. dir = 1 flies to the right. */
export function broom(x, team, dir = 1) {
  const T = TEAM[team]; x.save(); x.scale(dir, 1); x.lineCap = x.lineJoin = 'round'; const tail = () => { x.beginPath(); x.moveTo(-52, -33); x.bezierCurveTo(-74, -48, -98, -46, -122, -38); x.lineTo(-112, -26); x.lineTo(-126, -20); x.lineTo(-112, -10); x.lineTo(-120, 2); x.bezierCurveTo(-94, 2, -70, -6, -50, -18); x.closePath(); }, stick = () => { x.beginPath(); x.moveTo(-54, -26); x.quadraticCurveTo(10, -34, 86, -60); x.stroke(); };
  x.strokeStyle = '#fff'; x.lineWidth = 14; tail(); x.stroke(); x.lineWidth = 23; stick(); x.fillStyle = '#F2B84B'; tail(); x.fill(); x.strokeStyle = '#C07F22'; x.lineWidth = 3.5; [[-34, -112, -32], [-27, -114, -18], [-21, -108, -5]].forEach(([a, b, c]) => { x.beginPath(); x.moveTo(-60, a); x.lineTo(b, c); x.stroke(); }); x.strokeStyle = '#7A4A2B'; x.lineWidth = 11; stick(); x.strokeStyle = T.c; x.lineWidth = 9; x.beginPath(); x.moveTo(-62, -36); x.lineTo(-58, -15); x.stroke(); x.restore();
}
/** Two hands on the stick, in front of everything. */
export function grip(x, skin, dir = 1) { for (const [a, b] of [[40, -45], [57, -51]]) { x.fillStyle = '#fff'; x.beginPath(); x.arc(dir * a, b, 14, 0, TAU); x.fill(); } for (const [a, b] of [[40, -45], [57, -51]]) { x.fillStyle = skin; x.beginPath(); x.arc(dir * a, b, 9.5, 0, TAU); x.fill(); } }
/** Somebody from the family's cast (../gameshow/cast.js), who rides for the computer. n = which of the eight. pose = ride, cheer or sulk. It looks to the right; the canvas turns it around. */
const CAST = {}, ride = [[40, -45], [57, -51]], POSES = { ride: { hand: ride, lean: 5 }, cheer: { hand: [[-50, -140], [58, -138]], mood: 2 }, sulk: { hand: ride, mood: 3, shut: false, tilt: 7 } }, STAR5 = 'M0-24L6-8 24-7 10 4 15 21 0 11-15 21-10 4-24-7-6-8z';
/** The same as SVG, for cards and the home page. */
export const riderSvg = (n, team, pose = 'ride') => { const T = TEAM[team], who = [...WHO[team], ...WHO[1 - team]][n % 8]; return person({ ...who, tone: [T.c, T.d, T.d], cap: undefined, mark: '', foot: [[-30, 2], [-4, 6]], chest: `<path transform="translate(4 -44) scale(.5)" d="${STAR5}" fill="#fff"/>`, ...POSES[pose] }); };
export const skinOf = (n, team) => [...WHO[team], ...WHO[1 - team]][n % 8].skin || '#E0A878';
export function rider(x, n, team, pose = 'ride') { const k = `${n}${team}${pose}`; let i = CAST[k]; if (!i) { i = CAST[k] = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -230 220 250" width="440" height="500">${riderSvg(n, team, pose)}</svg>`)}`; } if (i.complete && i.naturalWidth) x.drawImage(i, -110, -230, 220, 250); }
const INK = '#2B2540', CREAM = '#FFFDF8', oval = (x, X, Y, a, b, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, a, b, r, 0, TAU); x.fill(); };
/** A frog, 200 tall with its feet at 0,0. head() draws whose head it has, in a frog's hood. Without one it's a whole frog. */
const SKIN = '#8CCB3F', SHADE = '#5E9E24', BELLY = '#E9F6B8';
export function frog(x, X, Y, H, t, head, dir = 1) {
  const u = H / 200, w = Math.sin(t * 2.6) * .05, j = Math.sin(t * 9) * 3, puff = 1 + .05 * Math.sin(t * 5); x.save(); x.translate(X, Y); x.scale(u, u); x.rotate(w); x.lineJoin = x.lineCap = 'round';
  const toes = (s, e, c) => { for (const a of [-16, 0, 16]) oval(x, s * 46 + a, -5, 9 + e, 7 + e, c); }, leg = (s, e, c) => { oval(x, s * 44, -28, 24 + e, 30 + e, c, s * -.35); toes(s, e, c); }, arm = (s, q, c) => { x.strokeStyle = c; x.lineWidth = q; x.beginPath(); x.moveTo(s * 30, -66); x.quadraticCurveTo(s * 46, -42, s * 24, -24 + (s === dir ? j : -j)); x.stroke(); };
  const eye = (s, e) => oval(x, s * (head ? 54 : 42), head ? -186 : -172, 25 + e, 25 + e, e ? '#fff' : SKIN);
  for (const s of [-1, 1]) { leg(s, 8, '#fff'); eye(s, 8); } oval(x, 0, -46, 53, 48, '#fff'); if (head) oval(x, 0, -128, 86, 78, '#fff'); else oval(x, 0, -128, 86, 62, '#fff');
  for (const s of [-1, 1]) { leg(s, 0, SHADE); oval(x, s * 44, -30, 17, 22, SKIN, s * -.35); } oval(x, 0, -46, 45, 40, SKIN); oval(x, 0, -40, 31, 31, BELLY); for (const s of [-1, 1]) eye(s, 0);
  const look = (a, b, r) => { oval(x, a, b, r, r, '#fff'); oval(x, a + dir * r * .22, b, r * .6, r * .66, INK); oval(x, a + dir * r * .22 - r * .2, b - r * .25, r * .2, r * .2, '#fff'); };
  if (head) { oval(x, 0, -128, 78, 70, SKIN); for (const s of [-1, 1]) look(s * 54, -187, 15); x.save(); x.scale(1 / u, 1 / u); head(u); x.restore(); }
  else { oval(x, 0, -128, 78, 54, SKIN); oval(x, 0, -100, 56 * puff, 25 * puff, BELLY); for (const s of [-1, 1]) { look(s * 42, -173, 17); oval(x, s * 56, -122, 11, 7, '#FF9FBE'); oval(x, s * 7, -146, 2.6, 2, SHADE); } x.strokeStyle = '#2F5E12'; x.lineWidth = 5; x.beginPath(); x.moveTo(-42, -126); x.quadraticCurveTo(0, -96, 42, -126); x.stroke(); }
  for (const s of [-1, 1]) { arm(s, 15, SHADE); for (const a of [-8, 0, 8]) oval(x, s * 24 + a, -18 + (s === dir ? j : -j), 5, 5, SHADE); } x.restore();
}
/** The bubble somebody is in, its middle at X, Y. left = how much of it is still there, 1 to 0: then it shakes. */
export function bubble(x, X, Y, r, t, left = 1) { const q = (1 - left) * .07; x.save(); x.translate(X + Math.sin(t * 44) * r * q, Y); x.lineCap = 'round'; x.fillStyle = 'rgba(190,240,255,.2)'; x.beginPath(); x.ellipse(0, 0, r * (1 + .03 * Math.sin(t * 5)), r * (1 - .03 * Math.sin(t * 5)), 0, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .05; x.stroke(); x.beginPath(); x.arc(0, 0, r * .8, -2.5, -1.9); x.lineWidth = r * .08; x.stroke(); x.restore(); }

/* ---------- what flies through the air ---------- */
const five = (x, r, q = .46) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, d = i % 2 ? r * q : r; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); };
/** A zap. L = where it has been, newest first, in pixels. */
export function zap(x, L, r, team, t) {
  const T = TEAM[team], [X, Y] = L[0]; x.save(); for (let i = L.length - 1; i > 0; i--) { const k = 1 - i / L.length; x.globalAlpha = .5 * k; x.fillStyle = T.c; x.beginPath(); x.arc(L[i][0], L[i][1], r * (.25 + .75 * k), 0, TAU); x.fill(); } x.globalAlpha = 1; x.translate(X, Y); x.rotate(t * 9); x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = r * .55; five(x, r * 1.5); x.stroke(); x.fillStyle = T.c; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r * .42, 0, TAU); x.fill(); x.restore();
}
/** The ring of a big zap. k = 0 to 1. */
export function ringOf(x, X, Y, r, team, k) { x.save(); x.globalAlpha = 1 - k * k; x.fillStyle = TEAM[team].c; x.globalAlpha *= .28; x.beginPath(); x.arc(X, Y, r * k, 0, TAU); x.fill(); x.globalAlpha = 1 - k * k; for (const [c, w] of [['#fff', .1], [GOLD, .055]]) { x.strokeStyle = c; x.lineWidth = r * w; x.beginPath(); x.arc(X, Y, r * k, 0, TAU); x.stroke(); } x.restore(); }
/** A star to fetch, and the small one somebody carries. */
export function star(x, X, Y, r, t, glow = true) {
  x.save(); x.translate(X, Y); if (glow) { x.fillStyle = 'rgba(255,214,102,.22)'; for (const q of [2.1, 1.6]) { x.beginPath(); x.arc(0, 0, r * (q + .08 * Math.sin(t * 5)), 0, TAU); x.fill(); } x.strokeStyle = '#FFE9A8'; x.lineCap = 'round'; x.lineWidth = r * .1; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .7; x.beginPath(); x.moveTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); x.lineTo(Math.cos(a) * r * (1.75 + .2 * (i % 2)), Math.sin(a) * r * (1.75 + .2 * (i % 2))); x.stroke(); } }
  x.rotate(Math.sin(t * 2.2) * .22); x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = r * .42; five(x, r, .52); x.stroke(); x.fillStyle = GOLD; x.fill(); x.fillStyle = '#FFE58F'; x.beginPath(); x.arc(-r * .2, -r * .18, r * .2, 0, TAU); x.fill(); x.restore();
}
/** A whirlwind. X, Y = its middle, r = how wide. */
export function whirl(x, X, Y, r, t) {
  x.save(); x.translate(X, Y); x.lineCap = 'round'; for (let i = 0; i < 7; i++) { const k = i / 6, w = r * (.24 + .76 * k), y = r * (.95 - k * 1.9), dx = Math.sin(t * 3 + k * 3) * r * .13, a = t * (9 - k * 3) + i; x.strokeStyle = i % 2 ? '#F3E6FF' : '#CDB2F0'; x.globalAlpha = .9; x.lineWidth = r * .1; x.beginPath(); x.ellipse(dx, y, w, w * .24, 0, a, a + 4.3); x.stroke(); }
  x.globalAlpha = 1; for (let i = 0; i < 6; i++) { const k = (i / 6 + t * .3) % 1, a = t * 7 + i * 2.1, w = r * (.3 + .8 * k); x.save(); x.translate(Math.cos(a) * w, r * (.9 - k * 1.8) + Math.sin(a) * w * .24); x.rotate(a * 2); x.fillStyle = i % 2 ? '#FFC93C' : '#B893EC'; x.beginPath(); x.ellipse(0, 0, r * .1, r * .05, 0, 0, TAU); x.fill(); x.restore(); } x.restore();
}

/* ---------- the places and the surprises (places.js). X, Y, r in pixels ---------- */
const trunkPath = (x, X, r, H) => { x.beginPath(); x.moveTo(X - r * 1.5, -5); x.bezierCurveTo(X - r * 1.15, H * .3, X - r * 1.7, H * .7, X - r * 3.1, H * .97); x.quadraticCurveTo(X - r * 1.5, H * .935, X - r * .9, H * .985); x.quadraticCurveTo(X, H * .945, X + r * .9, H * .985); x.quadraticCurveTo(X + r * 1.5, H * .935, X + r * 3.1, H * .97); x.bezierCurveTo(X + r * 1.7, H * .7, X + r * 1.15, H * .3, X + r * 1.5, -5); x.closePath(); };
/** A hollow tree with a door of light in it. Everything behind the people. */
export function hollow(x, X, Y, r, H, t) {
  x.save(); trunkPath(x, X, r, H); x.fillStyle = '#2E1B59'; x.fill(); x.save(); x.clip(); x.fillStyle = '#3D2673'; x.fillRect(X - r * 4, -5, r * 3.5, H + 10); x.strokeStyle = '#4B3184'; x.lineCap = 'round'; x.lineWidth = r * .09; for (const [a, b, c] of [[-.9, .08, .2], [.75, .05, .26], [-.55, .68, .84], [.6, .7, .9], [1.05, .62, .7]]) { x.beginPath(); x.moveTo(X + a * r, H * b); x.quadraticCurveTo(X + a * r * 1.25, H * (b + c) / 2, X + a * r * 1.15, H * c); x.stroke(); } x.restore();
  for (const [q, c] of [[1.62, '#4B3184'], [1.38, '#7A59B5']]) { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, r * q * .93, r * q * 1.06, 0, 0, TAU); x.fill(); } const g = x.createRadialGradient(X, Y, 0, X, Y, r * 1.2); g.addColorStop(0, '#FFF6D8'); g.addColorStop(.4, '#FFD76E'); g.addColorStop(1, '#E59A2E'); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y, r * 1.08, r * 1.22, 0, 0, TAU); x.fill();
  x.strokeStyle = '#fff'; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1, a = t * 3 + i * 2.1, q = r * (1 - k); x.globalAlpha = k < .15 ? k / .15 : 1; x.lineWidth = r * .09 * (1.2 - k); x.beginPath(); x.ellipse(X, Y, q * .95, q * 1.08, 0, a, a + 2.2); x.stroke(); } x.restore();
}
/** A big mushroom that kicks. a = where it was hit, k = 1 right then and 0 a moment later, ground = where its foot is. */
export function bouncer(x, X, Y, r, ground, k, t) {
  const s = Math.sin(k * 11) * k * .16; x.save(); x.fillStyle = '#B998E6'; x.beginPath(); x.moveTo(X - r * .3, Y + r * .3); x.bezierCurveTo(X - r * .22, Y + (ground - Y) * .5, X - r * .3, ground - r * .5, X - r * .46, ground); x.quadraticCurveTo(X, ground + r * .16, X + r * .46, ground); x.bezierCurveTo(X + r * .3, ground - r * .5, X + r * .22, Y + (ground - Y) * .5, X + r * .3, Y + r * .3); x.fill(); x.fillStyle = 'rgba(122,89,181,.4)'; x.fillRect(X - r * .3, Y + r * .55, r * .6, r * .35);
  x.translate(X, Y); x.scale(1 + s, 1 - s); x.fillStyle = 'rgba(243,230,255,.16)'; x.beginPath(); x.arc(0, 0, r * (1.32 + .05 * Math.sin(t * 3 + X)), 0, TAU); x.fill(); const cap = () => { x.beginPath(); x.moveTo(-r * 1.08, r * .36); x.bezierCurveTo(-r * 1.12, -r * .5, -r * .6, -r, 0, -r); x.bezierCurveTo(r * .6, -r, r * 1.12, -r * .5, r * 1.08, r * .36); x.bezierCurveTo(r * .9, r * .74, -r * .9, r * .74, -r * 1.08, r * .36); x.closePath(); };
  cap(); x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = r * .15; x.stroke(); x.fillStyle = '#F7EEFF'; x.fill(); x.save(); cap(); x.clip(); const g = x.createLinearGradient(0, -r, 0, r * .6); g.addColorStop(0, '#FF9FBE'); g.addColorStop(1, '#E4679A'); x.fillStyle = g; x.beginPath(); x.ellipse(0, -r * .5, r * 1.4, r * .98, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; dots(x, [[-r * .5, -r * .3, r * .17], [r * .08, -r * .62, r * .2], [r * .56, -r * .16, r * .15], [-r * .06, -r * .02, r * .1]]); x.restore(); x.restore();
}
/** A cloud to hide in. It's in front of the people. */
export function cloud(x, X, Y, r, t, thick = .93) {
  x.save(); x.translate(X, Y); const puff = [[0, 0, .78], [-.62, .12, .5], [.62, .1, .52], [-.3, -.42, .52], [.34, -.4, .5], [-.3, .44, .5], [.34, .44, .48], [.9, .2, .3], [-.9, .22, .28]].map(([a, b, q], i) => [(a + .03 * Math.sin(t * .9 + i * 2)) * r, (b * .82 + .025 * Math.cos(t * .8 + i)) * r, q * r]); x.globalAlpha = .3; x.fillStyle = '#EDE0FF'; dots(x, puff.map(([a, b, q]) => [a, b, q * 1.2])); x.globalAlpha = thick; x.fillStyle = '#C9B2EC'; dots(x, puff); x.globalAlpha = Math.min(1, thick * .9); x.fillStyle = '#E9DDFB'; dots(x, puff.map(([a, b, q]) => [a * .96 - r * .03, b * .96 - r * .07, q * .86])); x.restore();
}
/** Night over everything, with a hole of light around everybody in L = [x, y, r]. k = how dark. */
let gloomy = null; export function gloom(x, W, H, L, k) {
  if (k < .01) return; const q = 4, w = Math.ceil(W / q), h = Math.ceil(H / q); if (!gloomy || gloomy.width !== w || gloomy.height !== h) gloomy = paper(w, h); const n = gloomy.getContext('2d'); n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, w, h); n.fillStyle = `rgba(16,8,40,${k})`; n.fillRect(0, 0, w, h); n.globalCompositeOperation = 'destination-out';
  for (const [a, b, r] of L) { const g = n.createRadialGradient(a / q, b / q, r / q * .35, a / q, b / q, r / q); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.fillRect((a - r) / q, (b - r) / q, r * 2 / q, r * 2 / q); } x.drawImage(gloomy, 0, 0, w * q, h * q);
}
/** A captain's crown. X, Y = the middle of its foot, u = one unit of a person who is 200 tall. */
export function crown(x, X, Y, u, t) {
  x.save(); x.translate(X, Y); x.scale(u, u); x.rotate(Math.sin(t * 2.4) * .06); x.lineJoin = 'round'; x.fillStyle = 'rgba(255,214,102,.3)'; x.beginPath(); x.arc(0, -24, 54 + 4 * Math.sin(t * 4), 0, TAU); x.fill(); const c = () => { x.beginPath(); x.moveTo(-38, 0); x.lineTo(-46, -46); x.lineTo(-22, -24); x.lineTo(0, -60); x.lineTo(22, -24); x.lineTo(46, -46); x.lineTo(38, 0); x.quadraticCurveTo(0, 10, -38, 0); x.closePath(); }; c(); x.strokeStyle = '#fff'; x.lineWidth = 15; x.stroke(); x.fillStyle = GOLD; x.fill(); x.fillStyle = '#D42A1E'; dots(x, [[0, -14, 8]]); x.fillStyle = '#fff'; dots(x, [[-46, -46, 7], [0, -60, 8], [46, -46, 7]]); x.restore();
}
/** The giant frog as it hops by, its middle at X, Y. a = how it leans, s = how stretched it is (0 = not at all), dir = where to. */
export function giant(x, X, Y, r, a, t, dir = 1, s = 0) { x.save(); x.translate(X, Y); x.fillStyle = 'rgba(30,17,64,.24)'; x.beginPath(); x.arc(r * .04, r * .1, r * 1.14, 0, TAU); x.fill(); x.rotate(a); x.scale(1 - s * .12, 1 + s * .14); frog(x, 0, r, r * 2.15, t, null, dir); x.restore(); }
