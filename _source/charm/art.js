// Everything Conjure draws: the night sky over the forest, hats and brooms, the family's people who ride with the computer, the creatures asleep and awake, and falling stars. All of it in code.
import { CREATURES, shapes, curve } from './creatures.js';
import { WHO, person } from '../gameshow/cast.js';
const TAU = Math.PI * 2;
/** The colors of a creature, for each side. */
export const TONES = [{ main: ['#FF7365', '#DB3B3C'], dark: ['#B12B35', '#8C1C28'], pale: ['#FFE7C0', '#FFCB8E'], gold: ['#FFE07C', '#F2A93B'], wing: ['#FFAFA6', '#EA5148'], line: 'rgba(90,10,30,.3)' }, { main: ['#3FDCCB', '#0E968F'], dark: ['#0B7773', '#075A5C'], pale: ['#E6FFF0', '#A9EFD2'], gold: ['#FFE07C', '#F2A93B'], wing: ['#A5F5EA', '#25B8AE'], line: 'rgba(0,50,60,.3)' }];
export const RAMP = { deep: '#1E1140', dark: '#33205A', true: '#7A59B5', light: '#CDB2F0' };
export const TEAM = [{ c: '#FF5A4D', d: '#B8282F', l: '#FFD3CC' }, { c: '#22C7B8', d: '#0B7D7C', l: '#C6FBF3' }], GOLD = '#FFC93C';
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
/* ---------- the place: a big night sky over a forest. Dark and quiet where the creatures are, so every line stands out ---------- */
const dots = (x, L) => { x.beginPath(); for (const [a, b, r] of L) { x.moveTo(a + r, b); x.arc(a, b, r, 0, TAU); } x.fill(); };
/** A little mushroom that glows. X, Y = its foot, u = how tall. */
function shroom(x, X, Y, u, lean = 0) {
  x.save(); x.translate(X, Y); x.rotate(lean); x.globalAlpha = .16; x.fillStyle = '#F3E6FF'; x.beginPath(); x.arc(0, -u * .75, u * .95, 0, TAU); x.fill(); x.globalAlpha = 1; x.fillStyle = '#DCC6F7'; x.beginPath(); x.moveTo(-u * .1, -u * .6); x.quadraticCurveTo(-u * .08, -u * .2, -u * .16, 0); x.lineTo(u * .16, 0); x.quadraticCurveTo(u * .08, -u * .2, u * .1, -u * .6); x.fill();
  x.fillStyle = '#F7EEFF'; x.beginPath(); x.moveTo(-u * .52, -u * .56); x.bezierCurveTo(-u * .48, -u * 1.16, u * .48, -u * 1.16, u * .52, -u * .56); x.quadraticCurveTo(0, -u * .44, -u * .52, -u * .56); x.fill(); x.fillStyle = '#C7A9F0'; dots(x, [[-u * .2, -u * .76, u * .07], [u * .08, -u * .88, u * .08], [u * .28, -u * .68, u * .055]]); x.restore();
}
export function sky(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), w = W / H; x.scale(H, H); let s = 11; const r = (a = 0, b = 1) => { s = (s * 9301 + 49297) % 233280; return a + (b - a) * s / 233280; };
  const g = x.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#170C36'); g.addColorStop(.5, '#2C1B5C'); g.addColorStop(.86, '#5B409A'); g.addColorStop(1, '#6B4DAE'); x.fillStyle = g; x.fillRect(0, 0, w, 1);
  // The milky way runs down the middle, between the two sides.
  for (let i = 0; i < 46; i++) { const k = i / 45, X = w / 2 + Math.sin(k * 5) * .035, Y = .1 + k * .78, q = r(.05, .1); const m = x.createRadialGradient(X, Y, 0, X, Y, q); m.addColorStop(0, 'rgba(160,130,230,.13)'); m.addColorStop(1, 'rgba(160,130,230,0)'); x.fillStyle = m; x.fillRect(X - q, Y - q, q * 2, q * 2); } x.fillStyle = '#F3EAFF'; for (let i = 0; i < 90; i++) { const k = r(); x.globalAlpha = .15 + r() * .5; x.beginPath(); x.arc(w / 2 + Math.sin(k * 5) * .035 + (r() + r() - 1) * .07, .1 + k * .78, r(.0006, .0018), 0, TAU); x.fill(); }
  x.fillStyle = '#CDB2F0'; for (let i = 0; i < 70; i++) { x.globalAlpha = .1 + r() * .25; x.beginPath(); x.arc(r(0, w), r(.02, .85), r(.0005, .0012), 0, TAU); x.fill(); } x.globalAlpha = 1;
  // Far hills, the forest and the meadow.
  x.fillStyle = '#4A3288'; x.beginPath(); x.moveTo(0, 1); x.lineTo(0, .9); x.bezierCurveTo(w * .2, .84, w * .32, .93, w * .5, .9); x.bezierCurveTo(w * .7, .86, w * .8, .93, w, .87); x.lineTo(w, 1); x.fill();
  const pine = (X, Y, h, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < 3; i++) { const y = Y - h * (.18 + i * .24), q = h * (.27 - i * .065); x.moveTo(X, y - h * .36); x.quadraticCurveTo(X + q * .35, y - h * .06, X + q, y); x.quadraticCurveTo(X, y + h * .05, X - q, y); x.quadraticCurveTo(X - q * .35, y - h * .06, X, y - h * .36); } x.rect(X - h * .03, Y - h * .2, h * .06, h * .2); x.fill(); };
  for (let i = 0; i < 46; i++) pine(w * (i + r()) / 46, .965 + r(-.01, .012), r(.05, .085), '#38236C'); x.fillStyle = '#38236C'; x.fillRect(0, .955, w, .05); for (let i = 0; i < 26; i++) { const X = w * (i + r()) / 26; pine(X, 1.012, r(.07, .12) * (.75 + .5 * Math.abs(X / w - .5) * 2), '#25144D'); } x.fillStyle = '#25144D'; x.fillRect(0, .99, w, .02);
  [[.36, .996, .032, -.1], [.39, 1, .022, .12]].forEach(([q, b, u, l]) => { shroom(x, q, b, u, l); shroom(x, w - q, b, u, -l); }); return c;
}
/** The sun comes up behind the forest. k = 0 is night, 1 is dawn. */
export function dawn(x, W, H, k) { if (k <= 0) return; const g = x.createLinearGradient(0, H * (1 - .25 - .55 * k), 0, H); g.addColorStop(0, 'rgba(255,140,120,0)'); g.addColorStop(.6, `rgba(255,140,130,${.42 * k})`); g.addColorStop(1, `rgba(255,214,140,${.85 * k})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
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

/* ---------- the creatures (creatures.js). The canvas is already turned and sized: 0,0 is their middle and they're about 1 high ---------- */
const draw = (x, L, shut) => { x.beginPath(); L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (shut) x.closePath(); };
/** A creature that's awake. team = its colors, t = time, flap = how much it moves. On a card (a canvas that writes SVG, it has out) it's made of fewer points. */
export function creature(x, id, team, t = 0, flap = 1) {
  const C = CREATURES[id], T = TONES[team]; x.save(); x.lineJoin = x.lineCap = 'round'; const turn = (q) => { if (!q.swing) return; const [a, b, far] = q.swing; x.translate(a, b); x.rotate(Math.sin(t * 7) * far * flap); x.translate(-a, -b); };
  for (const white of [true, false]) for (const q of shapes(id)) { x.save(); turn(q); draw(x, x.out ? q.line.filter((_, i) => i % 3 === 0 || i === q.line.length - 1) : q.line, !q.open); if (white) { x.strokeStyle = '#fff'; x.lineWidth = .036; x.stroke(); } else { const [a, b] = T[q.fill], g = x.createLinearGradient ? x.createLinearGradient(0, -.5, 0, .45) : null; if (g) { g.addColorStop(0, a); g.addColorStop(1, b); } x.fillStyle = g || a; x.fill(); x.strokeStyle = T.line; x.lineWidth = .008; x.stroke(); } x.restore(); }
  const ball = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }; for (const [a, b, r] of C.eyes) { ball(a, b, r, '#fff'); ball(a + r * .14, b, r * .66, '#2B2540'); ball(a - r * .06, b - r * .22, r * .24, '#fff'); } for (const [a, b, r] of C.cheeks) ball(a, b, r, 'rgba(255,255,255,.35)'); for (const [a, b, r] of C.nose) ball(a, b, r, 'rgba(43,37,64,.55)');
  if (C.smile) { draw(x, curve(C.smile, true)); x.strokeStyle = 'rgba(43,37,64,.75)'; x.lineWidth = .013; x.stroke(); } x.restore();
}
/** Lines of light, all in one color. LL = their points in pixels, r = how thick, c = their color, k = how bright. */
export function light(x, LL, r, c, k = 1) { const L = LL.filter((l) => l.length > 1); if (!L.length) return; x.save(); x.lineJoin = x.lineCap = 'round'; x.beginPath(); L.forEach((l) => l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1]))); x.globalAlpha = .26 * k; x.strokeStyle = c; x.lineWidth = r * 4.4; x.stroke(); x.globalAlpha = k; x.lineWidth = r * 1.9; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = r * .7; x.stroke(); x.restore(); }
/** A line nobody has traced yet: dots. */
export function dotted(x, L, r, c, k = 1) { x.save(); x.lineCap = 'round'; x.globalAlpha = k; x.strokeStyle = c; x.lineWidth = r; x.setLineDash([.1, r * 3]); draw(x, L); x.stroke(); x.setLineDash([]); x.restore(); }
/** A star with four points, like in a star map. */
export function glint(x, X, Y, r, c = '#fff', a = 1, turn = 0) { x.save(); x.translate(X, Y); x.rotate(turn); x.globalAlpha = a; x.fillStyle = c; x.beginPath(); for (let i = 0; i < 4; i++) { const q = i * TAU / 4; x[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); x.quadraticCurveTo(0, 0, Math.cos(q + TAU / 4) * r, Math.sin(q + TAU / 4) * r); } x.fill(); x.restore(); }
const five = (x, r, q = .46) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, d = i % 2 ? r * q : r; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); };
/** A falling star. L = where it has been, newest first, in pixels. c = the color of whoever threw it. */
export function comet(x, X, Y, r, L, t, c = GOLD) {
  x.save(); for (let i = L.length - 1; i >= 0; i--) { const k = 1 - i / L.length; x.globalAlpha = .5 * k; x.fillStyle = c; x.beginPath(); x.arc(L[i][0], L[i][1], r * (.15 + .75 * k), 0, TAU); x.fill(); } x.globalAlpha = .25; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r * (1.9 + .12 * Math.sin(t * 6)), 0, TAU); x.fill(); x.globalAlpha = 1; x.translate(X, Y); x.rotate(t * 2.4); x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = r * .4; five(x, r, .52); x.stroke(); x.fillStyle = c; x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(-r * .2, -r * .18, r * .2, 0, TAU); x.fill(); x.restore();
}
