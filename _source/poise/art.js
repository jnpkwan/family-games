// Everything Poise draws: the mountain with its tunnels, the yeti on top, his treasures in their balls of ice, and everybody's tongs. All of it in code.
import { surface } from './rules.js';
const TAU = Math.PI * 2;
export const RAMP = { dark: '#1B3247', true: '#4E7896', light: '#B7D5E6', deep: '#102231' };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const oval = (x, X, Y, a, b = a, t = 0) => { x.beginPath(); x.ellipse(X, Y, a, b, t, 0, TAU); };
const dab = (x, c, X, Y, a, b = a, t = 0) => { x.fillStyle = c; oval(x, X, Y, a, b, t); x.fill(); };
const poly = (x, L) => { x.beginPath(); L.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); };
const box = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };

/* ---------- the night, the ice and the tunnels ---------- */
// T = the tunnels (rules.js), top = how high the snow lies. Drawn once for every mountain.
export function mountain(W, H, T, top) {
  const c = sheet(W, H), x = c.getContext('2d'), wide = W / H, r = seeded(77); let g = x.createLinearGradient(0, 0, 0, H * (top + .1)); g.addColorStop(0, RAMP.deep); g.addColorStop(.55, RAMP.dark); g.addColorStop(1, '#3B6280'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // Northern lights, large and quiet, and a few stars.
  for (const [y, a, w, o] of [[.1, .05, .1, .1], [.2, .04, .08, .12], [.29, .06, .12, .1]]) { x.save(); x.scale(H, H); x.globalAlpha = o; x.strokeStyle = RAMP.light; x.lineWidth = w * (top > .5 ? 1.7 : 1); x.lineCap = 'round'; x.beginPath(); for (let i = -2; i <= 42; i++) { const X = i / 40 * wide, Y = (y + a * Math.sin(X * 3.1 + y * 30)) * (top > .5 ? 1.8 : 1); x[i > -2 ? 'lineTo' : 'moveTo'](X, Y); } x.stroke(); x.restore(); }
  for (let i = 0; i < 60; i++) { x.globalAlpha = .25 + r() * .5; dab(x, '#fff', r() * W, r() * H * top, H * (.0012 + r() * .0016)); } x.globalAlpha = 1;
  // Peaks far away.
  for (const [o, h, n, s] of [[.35, .13, 5, 3], [.5, .08, 7, 9]]) { const q = seeded(s * 31); x.globalAlpha = o; x.fillStyle = '#5F8BAA'; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= n; i++) { x.lineTo((i - .5) / n * W + q() * W * .03, H * (top + .05 - h * (.55 + q() * .6))); x.lineTo(i / n * W + q() * W * .03, H * (top + .05)); } x.lineTo(W, H); x.fill(); } x.globalAlpha = 1;
  // The ice.
  const ridge = (d = 0) => { x.beginPath(); x.moveTo(-9, H + 9); for (let i = 0; i <= 240; i++) { const X = i / 240 * wide; x.lineTo(X * H, (surface(X, wide, top) + d) * H); } x.lineTo(W + 9, H + 9); x.closePath(); };
  g = x.createLinearGradient(0, top * H, 0, H); g.addColorStop(0, '#CFE5F1'); g.addColorStop(.45, '#9DC2D8'); g.addColorStop(1, '#6E9CB9'); ridge(); x.fillStyle = g; x.fill(); x.save(); ridge(); x.clip();
  // Large facets, one step apart.
  for (let i = 0; i < 16; i++) { const X = (i % 8 + r()) / 8 * W, Y = (top + .1 + (i > 7 ? .3 : 0) + r() * .3) * H, s = H * (.1 + r() * .14); x.globalAlpha = .16; x.fillStyle = i % 2 ? '#fff' : '#4E7896'; poly(x, [[X, Y - s], [X + s * (.5 + r() * .5), Y - s * .1], [X + s * .2, Y + s], [X - s * (.4 + r() * .5), Y + s * .2]]); x.fill(); } x.globalAlpha = 1;
  // The tunnels: a white edge, the dark inside, and a little light from above. What's dark is free, what's white is the wall.
  const hole = (grow) => { x.beginPath(); for (const t of T) for (const p of t.path) { x.moveTo((p.x + p.w + grow) * H, p.y * H); x.arc(p.x * H, p.y * H, (p.w + grow) * H, 0, TAU); } };
  x.fillStyle = 'rgba(27,50,71,.22)'; x.save(); x.translate(0, H * .006); hole(.013); x.fill(); x.restore(); x.fillStyle = '#fff'; hole(.0085); x.fill(); g = x.createLinearGradient(0, top * H, 0, H * .9); g.addColorStop(0, '#2A4A64'); g.addColorStop(.35, '#1B3247'); g.addColorStop(1, '#152A3D'); x.fillStyle = g; hole(0); x.fill();
  // The snow on top, open where a tunnel comes out.
  const snow = sheet(W, H), y = snow.getContext('2d'); y.fillStyle = '#fff'; y.beginPath(); y.moveTo(-9, top * H - H * .1); y.lineTo(W + 9, top * H - H * .1); for (let i = 240; i >= 0; i--) { const X = i / 240 * wide; y.lineTo(X * H, (surface(X, wide, top) + .016 + .007 * Math.sin(X * 31) + .005 * Math.sin(X * 67)) * H); } y.closePath(); y.fill();
  y.globalCompositeOperation = 'destination-out'; y.beginPath(); for (const t of T) for (const p of t.path) if (Math.abs(p.s - t.len) < .12) { y.moveTo((p.x + p.w) * H, p.y * H); y.arc(p.x * H, p.y * H, p.w * H, 0, TAU); } y.fill(); x.drawImage(snow, 0, 0); x.restore(); return c;
}

/* ---------- the treasures ---------- */
// Everything he carried off, drawn in a circle with a radius of 1.
const INK = {
  tsinelas(x) { for (const [X, a, c] of [[-.36, -.16, 0], [.36, .16, 1]]) { x.save(); x.translate(X, .02); x.rotate(a); x.fillStyle = '#E8354F'; x.beginPath(); x.ellipse(0, 0, .31, .76, 0, 0, TAU); x.fill(); x.fillStyle = '#FF6B78'; x.beginPath(); x.ellipse(0, -.04, .23, .66, 0, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = .11; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.24, .12); x.quadraticCurveTo(-.1, -.28, 0, -.42); x.quadraticCurveTo(.1, -.28, .24, .12); x.stroke(); x.restore(); } },
  mic(x) { x.save(); x.rotate(.62); x.fillStyle = '#2B3A67'; poly(x, [[-.2, -.1], [.2, -.1], [.13, .86], [-.13, .86]]); x.fill(); x.fillStyle = '#FFC93C'; x.fillRect(-.24, -.2, .48, .14); dab(x, '#8C9BB5', 0, -.48, .36); x.strokeStyle = '#D6DEEC'; x.lineWidth = .05; for (const k of [-.2, 0, .2]) { x.beginPath(); x.moveTo(k - .18, -.48 - .2); x.lineTo(k + .18, -.48 + .2); x.moveTo(k + .18, -.48 - .2); x.lineTo(k - .18, -.48 + .2); x.stroke(); } dab(x, 'rgba(255,255,255,.5)', -.13, -.62, .09, .06); x.restore(); },
  halohalo(x) { dab(x, '#8E4BC9', -.2, -.42, .25); dab(x, '#FFD84D', .2, -.38, .22); dab(x, '#fff', 0, -.2, .5, .28); x.fillStyle = '#fff'; poly(x, [[-.5, -.2], [.5, -.2], [.3, .7], [-.3, .7]]); x.fill(); [['#E8354F', .52, .3, .34], ['#4CCB95', .28, .36, .4], ['#FFC93C', .04, .4, .44]].forEach(([c, y, a, b]) => { x.fillStyle = c; poly(x, [[-b, y - .02], [b, y - .02], [a, y + .2], [-a, y + .2]]); x.fill(); }); x.fillStyle = '#DCEEF7'; box(x, -.34, .68, .68, .13, .06); x.fill(); x.strokeStyle = '#E8354F'; x.lineWidth = .08; x.lineCap = 'round'; x.beginPath(); x.moveTo(.3, -.5); x.lineTo(.52, -.84); x.stroke(); },
  tabo(x) { x.fillStyle = '#2F80FF'; poly(x, [[-.56, -.36], [.34, -.36], [.24, .6], [-.46, .6]]); x.fill(); x.strokeStyle = '#1B5FD0'; x.lineWidth = .15; x.lineCap = 'round'; x.beginPath(); x.moveTo(.3, -.2); x.lineTo(.84, -.3); x.stroke(); dab(x, '#7FB2FF', -.11, -.36, .46, .15); dab(x, '#1B5FD0', -.11, -.34, .36, .1); x.fillStyle = 'rgba(255,255,255,.4)'; poly(x, [[-.42, -.12], [-.3, -.12], [-.27, .42], [-.36, .42]]); x.fill(); },
  duck(x) { x.fillStyle = '#FFC21F'; oval(x, .04, .3, .62, .42); x.fill(); poly(x, [[.5, .2], [.84, -.06], [.64, .46]]); x.fill(); dab(x, '#FFD23F', -.22, -.26, .38); x.fillStyle = '#FF7A2F'; x.beginPath(); x.ellipse(-.64, -.2, .2, .1, 0, 0, TAU); x.fill(); dab(x, '#20180F', -.34, -.34, .07); dab(x, '#fff', -.36, -.37, .025); x.fillStyle = '#F0A50C'; x.beginPath(); x.ellipse(.16, .28, .3, .19, -.2, 0, TAU); x.fill(); },
  glasses(x) { x.strokeStyle = '#C02263'; x.lineWidth = .12; for (const X of [-.4, .4]) { dab(x, 'rgba(255,255,255,.85)', X, .05, .32); x.stroke(); dab(x, '#BFE3F5', X + .06, .1, .18); } x.beginPath(); x.arc(0, .06, .12, Math.PI * 1.1, Math.PI * 1.9); x.moveTo(-.7, -.06); x.lineTo(-.82, -.34); x.moveTo(.7, -.06); x.lineTo(.82, -.34); x.lineCap = 'round'; x.stroke(); },
  jeep(x) { x.fillStyle = '#E8354F'; box(x, -.72, -.36, 1.28, .66, .1); x.fill(); x.fillStyle = '#FFC93C'; x.fillRect(-.72, -.02, 1.44, .14); x.fillStyle = '#D6DEEC'; box(x, .4, -.06, .38, .36, .08); x.fill(); x.fillStyle = '#2F80FF'; box(x, -.78, -.48, 1.3, .14, .06); x.fill(); x.fillStyle = '#DFF2FC'; for (const X of [-.62, -.26, .1]) { box(x, X, -.28, .27, .22, .04); x.fill(); } for (const X of [-.42, .36]) { dab(x, '#20283A', X, .34, .2); dab(x, '#D6DEEC', X, .34, .09); } },
  parol(x) { x.strokeStyle = '#FF6FC4'; x.lineWidth = .07; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .2, .4); x.quadraticCurveTo(s * .46, .62, s * .3, .88); x.stroke(); } const star = (R, q) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? q : R; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d - .06); } x.closePath(); }; x.fillStyle = '#FFC93C'; star(.8, .36); x.fill(); x.fillStyle = '#E8354F'; star(.52, .24); x.fill(); dab(x, '#fff', 0, -.06, .15); }
};
const balls = {}; export const fresh = () => { Object.keys(balls).forEach((k) => delete balls[k]); };
// A treasure in its ball of ice. The white ring is exactly what touches the walls.
export function ball(x, o, H, { ring = '#fff', a = 0, s = 1 } = {}) {
  const px = o.r * H, key = `${o.kind}${o.gold ? 'g' : ''}${Math.round(px * 2)}`; let c = balls[key];
  if (!c) { c = balls[key] = sheet(px * 2.4 + 4, px * 2.4 + 4); const q = c.getContext('2d'); q.translate(c.width / 2, c.height / 2); q.scale(px, px); const g = q.createRadialGradient(-.35, -.4, .1, 0, 0, 1); g.addColorStop(0, '#fff'); g.addColorStop(1, o.gold ? '#FFDE7A' : '#C4E0EF'); dab(q, g, 0, 0, .98); q.save(); q.scale(.76, .76); INK[o.kind](q); q.restore(); q.save(); oval(q, 0, 0, .98); q.clip(); q.globalAlpha = .55; dab(q, '#fff', -.42, -.62, .3, .13, -.6); q.globalAlpha = .2; q.fillStyle = o.gold ? '#B97E00' : '#4E7896'; q.beginPath(); q.rect(-2, -2, 4, 4); q.ellipse(-.12, -.14, 1, 1, 0, 0, TAU, true); q.fill('evenodd'); q.restore(); }
  const X = o.x * H, Y = o.y * H; x.save(); x.translate(X, Y); x.scale(s, s); x.save(); x.rotate(a); x.drawImage(c, -c.width / 2, -c.height / 2); x.restore(); const w = Math.max(1.5, px * .13); x.lineWidth = w; x.strokeStyle = o.gold && ring === '#fff' ? '#FFC93C' : ring; oval(x, 0, 0, px - w / 2); x.stroke(); x.restore();
}

/* ---------- the tongs ---------- */
// x, y = where they point. open = how far apart the two arms are, in screen heights.
export function tongs(x, X, Y, H, color, open, { dim = 1, tilt = 0, edge = '#fff' } = {}) {
  const L = .088 * H, o = open * H; x.save(); x.globalAlpha = dim; x.translate(X * H, Y * H); x.rotate(.5 + tilt); x.lineCap = x.lineJoin = 'round';
  const arm = (s) => { x.beginPath(); x.moveTo(0, -L); x.bezierCurveTo(s * (o + .016 * H), -L * .72, s * (o + .014 * H), -L * .3, s * o, 0); }; for (const [c, w] of [[edge, .0135], [color, .0075]]) { x.strokeStyle = c; x.lineWidth = w * H; for (const s of [-1, 1]) { arm(s); x.stroke(); } dab(x, c, 0, -L, w * H * 1.02); } x.restore();
}

/* ---------- the yeti ---------- */
const fluff = (x, X, Y, a, b, n, d, t = 0) => { x.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n * TAU + t, m = q - TAU / n / 2; const px = X + Math.cos(q) * a, py = Y + Math.sin(q) * b; if (!i) x.moveTo(px, py); else x.quadraticCurveTo(X + Math.cos(m) * (a + d), Y + Math.sin(m) * (b + d), px, py); } x.closePath(); };
// Lying on his belly behind the ridge, chin on his arms. X, Y = the middle of his chin on the snow, s = his size. mood: sleep, stir or look. q = seconds in that mood.
export function yeti(x, X, Y, s, t, mood, q) {
  const br = mood === 'sleep' ? Math.sin(t * 1.7) : mood === 'stir' ? Math.sin(t * 19) * .35 : 0, up = mood === 'look' ? 1 - (1 - Math.min(1, q * 5)) ** 3 : 0; x.save(); x.translate(X, Y + s * .04); x.scale(s, s); x.lineJoin = x.lineCap = 'round';
  // back and feet
  x.fillStyle = '#D5E8F3'; fluff(x, .06, -.2 - br * .012, .82, .5 + br * .02, 17, .09); x.fill(); x.fillStyle = '#EAF4FA'; fluff(x, 0, -.14 - br * .01, .7, .48 + br * .02, 15, .09, .2); x.fill();
  x.save(); x.translate(0, -up * .16 - br * .012); if (mood === 'stir') x.rotate(Math.sin(t * 23) * .012);
  // horns, head, face
  for (const e of [-1, 1]) { x.fillStyle = '#F3D9A4'; x.beginPath(); x.moveTo(e * .34, -.62); x.quadraticCurveTo(e * .6, -.72, e * .58, -.98); x.quadraticCurveTo(e * .4, -.9, e * .2, -.72); x.closePath(); x.fill(); x.strokeStyle = '#D9B46E'; x.lineWidth = .025; x.beginPath(); x.moveTo(e * .47, -.68); x.lineTo(e * .38, -.8); x.moveTo(e * .55, -.79); x.lineTo(e * .46, -.88); x.stroke(); }
  x.fillStyle = '#fff'; fluff(x, 0, -.38, .5, .43, 14, .1, .1); x.fill(); x.fillStyle = '#9CC4DC'; x.beginPath(); x.moveTo(0, -.58); x.bezierCurveTo(.14, -.7, .4, -.62, .38, -.36); x.bezierCurveTo(.37, -.1, .2, -.02, 0, -.02); x.bezierCurveTo(-.2, -.02, -.37, -.1, -.38, -.36); x.bezierCurveTo(-.4, -.62, -.14, -.7, 0, -.58); x.fill();
  // the night cap
  x.fillStyle = '#2B3A8C'; x.beginPath(); x.moveTo(-.34, -.7); x.bezierCurveTo(-.26, -1.12, .2, -1.2, .52, -.98); x.bezierCurveTo(.66, -.88, .7, -.76, .7, -.66); x.bezierCurveTo(.56, -.8, .42, -.82, .34, -.7); x.closePath(); x.fill(); x.fillStyle = '#4454B8'; x.beginPath(); x.moveTo(-.1, -1.03); x.bezierCurveTo(0, -1.1, .1, -1.12, .2, -1.1); x.lineTo(.18, -.74); x.lineTo(-.04, -.76); x.closePath(); x.fill(); x.fillStyle = '#FFC93C'; fluff(x, .7, -.6 + br * .01, .075, .075, 8, .03); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = .13; x.beginPath(); x.moveTo(-.35, -.69); x.quadraticCurveTo(0, -.83, .35, -.69); x.stroke();
  // eyes
  const ink = '#16293B'; x.strokeStyle = ink; x.lineWidth = .035; for (const e of [-1, 1]) { const E = e * .18; if (mood === 'look') { const k = Math.min(1, q * 7), g = Math.sin(q * 2.9 - .4) * .05; x.fillStyle = '#FFF6D0'; oval(x, E, -.43, .125, .14 * k); x.fill(); x.save(); oval(x, E, -.43, .125, .14 * k); x.clip(); dab(x, ink, E + g, -.42, .055); dab(x, '#fff', E + g + .02, -.445, .018); x.restore(); x.lineWidth = .05; x.beginPath(); x.moveTo(E + e * .13, -.645); x.lineTo(E - e * .1, -.585); x.stroke(); x.lineWidth = .035; }
    else if (mood === 'stir' && e < 0) { oval(x, E, -.4, .1, .035 + .03 * Math.max(0, Math.sin(t * 8))); x.fillStyle = '#FFF6D0'; x.fill(); x.stroke(); dab(x, ink, E, -.395, .03); } else { x.beginPath(); x.arc(E, -.44, .1, .18 * Math.PI, .82 * Math.PI); x.stroke(); } }
  dab(x, '#4E7896', 0, -.31, .075, .05); dab(x, 'rgba(255,255,255,.5)', -.02, -.33, .025, .014); if (mood !== 'look') { x.fillStyle = '#F7A8B8'; for (const e of [-1, 1]) { x.globalAlpha = .7; oval(x, e * .29, -.27, .065, .04); x.fill(); } x.globalAlpha = 1; }
  if (mood === 'look') { x.fillStyle = ink; box(x, -.15, -.2, .3, .1, .05); x.fill(); x.fillStyle = '#fff'; poly(x, [[-.1, -.2], [-.05, -.2], [-.075, -.15]]); x.fill(); poly(x, [[.05, -.2], [.1, -.2], [.075, -.15]]); x.fill(); } else dab(x, ink, 0, -.17, .045 + .015 * br, .035 + .02 * Math.max(0, br));
  if (mood === 'sleep') { const b = .1 + .075 * Math.sin(t * 1.7 - .6); x.globalAlpha = .6; dab(x, '#E6F5FD', .1 + b * .7, -.3 + b * .25, b); x.globalAlpha = .9; dab(x, '#fff', .1 + b * .45, -.3 - b * .15, b * .2, b * .14, -.6); x.globalAlpha = 1; }
  x.restore();
  // his arms, in front
  for (const e of [-1, 1]) { x.fillStyle = '#F5FAFD'; fluff(x, e * .38, -.03, .4, .13, 12, .06, e * .1); x.fill(); x.fillStyle = '#9CC4DC'; for (let i = 0; i < 3; i++) { oval(x, e * (.1 + i * .085), .07, .045, .06); x.fill(); } }
  if (mood === 'sleep') for (let i = 0; i < 3; i++) { const k = (t * .28 + i / 3) % 1; x.globalAlpha = Math.sin(k * Math.PI) * .95; x.fillStyle = '#fff'; x.font = `800 ${.14 + k * .16}px -apple-system,BlinkMacSystemFont,"Game Inter",sans-serif`; x.fillText('z', .62 + k * .5 + Math.sin(k * 7) * .05, -.66 - k * .55); }
  x.restore();
}
// Where he looks: two pale beams that sweep over the ice.
export function beams(x, X, Y, H, W, q, all) { const a = Math.min(1, q * 4) * Math.min(1, (all - q) * 5); if (a <= 0) return; x.save(); x.globalCompositeOperation = 'screen'; const g = Math.sin(q * 2.9 - .4) * .62; for (const e of [-1, 1]) { const A = Math.PI / 2 - g - e * .05, L = H * 1.5, sx = X + e * H * .036, r = x.createRadialGradient(sx, Y, 0, sx, Y, L); r.addColorStop(0, `rgba(255,246,208,${.5 * a})`); r.addColorStop(1, 'rgba(255,246,208,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(sx, Y); x.lineTo(sx + Math.cos(A - .13) * L, Y + Math.sin(A - .13) * L); x.lineTo(sx + Math.cos(A + .13) * L, Y + Math.sin(A + .13) * L); x.fill(); } x.restore(); }
