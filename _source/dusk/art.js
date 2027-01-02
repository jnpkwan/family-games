// Everything Dusk draws: the evening over the mountains, the valley that changes hands, the shells, the bursts, the water and the pointers. All of it in code.
// What doesn't change is drawn once as a picture and then only moved. A burst is two lines made of many short strokes, so a sky full of them stays quick.
const TAU = Math.PI * 2;
export const RAMP = { deep: '#26052A', dark: '#43083F', true: '#A01C8A', light: '#F58AD0', cream: '#FFF6EA' };
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const made = {}, once = (k, f) => made[k] || (made[k] = f());
const seeded = (s) => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
export const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

/* ---------- the evening ---------- */
export const GROUND = .575, SHORE = .9; // the highest the valley reaches, and where the bank in front starts
// The sky, a moon, and mountains behind mountains, each range a step darker, with mist between them.
export function sky(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H * .74), r = seeded(7); g.addColorStop(0, '#22041F'); g.addColorStop(.34, '#560C50'); g.addColorStop(.7, '#A01C8A'); g.addColorStop(1, '#F58AD0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#FFE3F4'; for (let i = 0; i < 150; i++) { const y = r() ** 1.5 * H * .5, s = H * (.0007 + r() * .0015); x.globalAlpha = .25 + r() * .6; x.beginPath(); x.arc(r() * W, y, s, 0, TAU); x.fill(); }
  const X = W * .85, Y = H * .2, m = H * .062; x.fillStyle = '#F7A6DC'; for (const [q, o] of [[2.5, .06], [1.65, .1]]) { x.globalAlpha = o; x.beginPath(); x.arc(X, Y, m * q, 0, TAU); x.fill(); } x.globalAlpha = .92; x.fillStyle = '#FFDDF2'; x.beginPath(); x.arc(X, Y, m, 0, TAU); x.fill(); x.fillStyle = '#F2A9D9'; x.globalAlpha = .55; for (const [a, b, q] of [[-.3, -.25, .22], [.28, .1, .3], [-.18, .42, .15]]) { x.beginPath(); x.arc(X + a * m, Y + b * m, q * m, 0, TAU); x.fill(); } x.globalAlpha = 1;
  // Peaks: a few points joined by straight slopes, roughened a little.
  const range = (base, high, step, color, mist, seed) => { const q = seeded(seed), P = []; for (let k = -step; k < W / H + step * 2; k += step * (.7 + q() * .6)) P.push([k, base - high * (.35 + .65 * q())], [k + step * .5, base - high * (.05 + .3 * q())]); x.beginPath(); x.moveTo(0, H); P.forEach(([a, b], i) => { if (i) { const [c0, d] = P[i - 1]; for (const n of [.3, .62]) x.lineTo((c0 + (a - c0) * n) * H, (d + (b - d) * n + (q() - .5) * high * .09) * H); } x.lineTo(a * H, b * H); }); x.lineTo(W, H); x.closePath(); x.fillStyle = color; x.fill();
    const f = x.createLinearGradient(0, (base - high * .45) * H, 0, (base + .06) * H); f.addColorStop(0, rgba(mist, 0)); f.addColorStop(1, rgba(mist, .75)); x.save(); x.clip(); x.fillStyle = f; x.fillRect(0, 0, W, H); x.restore(); };
  range(.6, .24, .42, '#9A2088', '#F58AD0', 12); range(.65, .17, .3, '#7C1870', '#D650AE', 5); range(.7, .12, .2, '#5E1157', '#A01C8A', 23); return c;
}
// The valley: rice terraces on two slopes that meet in the middle, and trees along every edge. Each paddy and each tree is one light somebody can win.
// lights = [{ x, y (its middle, in pixels), path, hi, tree }] in no order. They are two pictures, because trees stand in front of paddies.
export function valley(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), r = seeded(31), A = W / H, ROWS = 7, END = .878, lights = [], ridge = (u) => { const k = Math.abs(u / A * 2 - 1); return .69 - .105 * k ** 1.5 + .013 * Math.sin(u * 5.1 + 1) + .006 * Math.sin(u * 11.7); };
  const edge = (k, u) => { const a = ridge(u), q = (k / ROWS) ** 1.12; return a + (END - a) * q + (k ? .0055 * Math.sin(u * 7.3 + k * 1.9) : 0); }, TONE = ['#5A1054', '#54104F', '#4E0E4A', '#480C45', '#420B40', '#3C093B', '#360836', '#2E0631'];
  const trunks = [], tree = (u, v, h) => { const P = new Path2D(), hi = new Path2D(), X = u * H, Y = v * H, q = h * H; trunks.push([X, Y, q]);
    if (r() < .55) { for (const [t, b, w] of [[1, .52, .25], [.74, .17, .36]]) { P.moveTo(X, Y - q * t); P.quadraticCurveTo(X + q * w * .35, Y - q * (b + (t - b) * .35), X + q * w, Y - q * b); P.quadraticCurveTo(X, Y - q * (b - .09), X - q * w, Y - q * b); P.quadraticCurveTo(X - q * w * .35, Y - q * (b + (t - b) * .35), X, Y - q * t); } hi.ellipse(X - q * .09, Y - q * .42, q * .045, q * .13, .5, 0, TAU); } else { for (const [a, b, n] of [[0, .7, .27], [-.21, .48, .23], [.21, .48, .23], [0, .43, .22]]) { P.moveTo(X + q * (a + n), Y - q * b); P.arc(X + q * a, Y - q * b, q * n, 0, TAU); } hi.ellipse(X - q * .1, Y - q * .78, q * .1, q * .055, -.6, 0, TAU); }
    lights.push({ x: X, y: Y - q * .5, path: P, hi, tree: true }); };
  for (let k = 0; k <= ROWS; k++) {
    x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 90; i++) { const u = i / 90 * A; x.lineTo(u * H, edge(k, u) * H); } x.lineTo(W, H); x.closePath(); x.fillStyle = TONE[k]; x.fill(); if (k === ROWS) break;
    for (let u = -.03 - r() * .05; u < A;) {
      const near = 1 + k * .09, w = (.052 + r() * .05) * near, d = u + w, g = (s) => u + w * s; if (r() < .17) { const m = u + w * .32, h = (.036 + r() * .014) * near; if (m > .02 && m < A - .02) tree(m, edge(k, m) + .006, h); u += h * .85; continue; }
      const P = new Path2D(), hi = new Path2D(), N = 14, at = (s, e) => { const q = g(s), a = edge(k, q), t = edge(k + 1, q) - a, full = Math.sqrt(1 - Math.abs(2 * s - 1) ** 6); return [q * H, (a + t * (.4 + (e - .5) * .56 * full)) * H]; }; const bow = (i) => (1 - Math.cos(i / N * Math.PI)) / 2; for (let i = 0; i <= N; i++) P[i ? 'lineTo' : 'moveTo'](...at(bow(i), 0)); for (let i = N; i >= 0; i--) P.lineTo(...at(bow(i), 1)); P.closePath(); for (let i = 1; i < N; i++) hi[i > 1 ? 'lineTo' : 'moveTo'](...at(i / N, .2)); for (let i = N - 1; i > 0; i--) hi.lineTo(...at(i / N, .4)); hi.closePath();
      const m = g(.5); if (m > 0 && m < A) lights.push({ x: m * H, y: at(.5, .5)[1], path: P, hi, tree: false }); u = d + .007;
    }
  }
  // A few more trees on the ridge, against the sky.
  for (let u = .04; u < A - .03; u += .07 + r() * .11) if (!lights.some((l) => l.tree && l.y < edge(0, u) * H && Math.abs(l.x / H - u) < .035)) tree(u, ridge(u) + .005, .044 + r() * .02);
  // Huts on stilts, with a fire inside. They're nobody's.
  const huts = paper(W, H), z = huts.getContext('2d'); trunks.forEach(([X, Y, q]) => { z.fillStyle = '#26052A'; z.fillRect(X - q * .035, Y - q * .22, q * .07, q * .24); });
  for (const [f, k, s] of [[.19, 2, .05], [.44, 4, .05], [.79, 1, .046]]) { const u = f * A, X = u * H, Y = edge(k, u) * H, q = s * H; z.fillStyle = '#26052A'; for (const a of [-.36, .3]) z.fillRect(X + a * q, Y - q * .3, q * .07, q * .42); z.fillRect(X - q * .42, Y - q * .62, q * .84, q * .36); z.beginPath(); z.moveTo(X - q * .66, Y - q * .55); z.quadraticCurveTo(X - q * .2, Y - q * .78, X, Y - q * 1.28); z.quadraticCurveTo(X + q * .2, Y - q * .78, X + q * .66, Y - q * .55); z.closePath(); z.fill(); z.fillStyle = '#FFE3F4'; z.fillRect(X - q * .11, Y - q * .5, q * .22, q * .2); }
  for (let i = lights.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lights[i], lights[j]] = [lights[j], lights[i]]; } return { c, huts, lights };
}
/** One paddy or tree, dark or in a team's color. Painted over itself when it changes hands. */
export function light(x, l, team) { const T = TEAMS[team], c = T ? T.color : l.tree ? '#3A083A' : '#8E2A80'; x.fillStyle = x.strokeStyle = c; x.lineJoin = 'round'; x.lineWidth = 1.5; x.fill(l.path); x.stroke(l.path); x.fillStyle = T ? T.soft : l.tree ? '#5E1157' : '#B14A9F'; x.fill(l.hi); }
// The grassy bank everybody stands on, in front of it all.
export function shore(W, H) {
  const up = H * .03, c = paper(W, H * (1 - SHORE) + up), x = c.getContext('2d'), r = seeded(9), top = (X) => up + H * .007 * Math.sin(X / H * 4.2 + .8); x.fillStyle = '#22041F'; x.beginPath(); x.moveTo(0, c.height); for (let i = 0; i <= 60; i++) x.lineTo(i / 60 * W, top(i / 60 * W)); x.lineTo(W, c.height); x.fill();
  for (let X = 0; X < W; X += H * (.006 + r() * .012)) { const h = H * (.008 + r() * .014), b = (r() - .5) * h, w = H * .002; x.beginPath(); x.moveTo(X - w, top(X) + 2); x.quadraticCurveTo(X, top(X) - h * .5, X + b, top(X) - h); x.quadraticCurveTo(X + w, top(X) - h * .5, X + w, top(X) + 2); x.fill(); } return c;
}

/* ---------- shapes ---------- */
// How each kind opens: [across, down, how far], all within a circle of 1. palm and willow have few or falling arms.
const star5 = (k) => { const a = k * 5 % 1, i = Math.floor(k * 5), P = (j) => { const q = j % 2 ? .42 : 1, b = -Math.PI / 2 + j * Math.PI / 5; return [Math.cos(b) * q, Math.sin(b) * q]; }, half = a < .5, A = P(i * 2 + (half ? 0 : 1)), B = P(i * 2 + (half ? 1 : 2)), m = (a * 2) % 1; return [A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m]; };
const heart = (k) => { const a = k * TAU, s = Math.sin(a); return [s ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16.5]; };
const round = (n, q = 1, tw = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + tw; return [Math.cos(a) * q, Math.sin(a) * q]; }), of = (n, f) => Array.from({ length: n }, (_, i) => f(i / n));
export const OPEN = {
  peony: [...round(22), ...round(16, .68, .2), ...round(9, .36)], ring: [...round(30), ...round(7, .25)], star: [...of(40, star5), ...round(5, .18)], heart: [...of(38, heart), ...of(12, (k) => heart(k).map((v) => v * .42))],
  willow: [...round(18), ...round(14, .72, .1), ...round(8, .42)], palm: round(9), bloom: [...of(50, (k) => { const a = k * TAU, q = .38 + .62 * Math.abs(Math.cos(a * 2.5)); return [Math.cos(a - Math.PI / 2) * q, Math.sin(a - Math.PI / 2) * q]; }), ...round(6, .16)], small: [...round(11), ...round(6, .5, .3)]
};
const LIFE = { willow: 2.1, palm: 1.6 }, FALL = { willow: .2, palm: .12 };
export const lifeOf = (b) => (LIFE[b.shape] || 1.35) * (b.size > 1.3 ? 1.25 : 1);
// The outline of a shape for the front of its shell.
function sign(x, shape) {
  x.beginPath(); const line = (L) => { L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.closePath(); };
  if (shape === 'star') { line(round(10).map((_, j) => { const q = j % 2 ? .45 : 1, b = -Math.PI / 2 + j * Math.PI / 5; return [Math.cos(b) * q, Math.sin(b) * q]; })); x.fill(); } else if (shape === 'heart') { line(of(40, heart)); x.fill(); } else if (shape === 'bloom') { for (const p of round(5, .55, -Math.PI / 2)) { x.moveTo(p[0] + .42, p[1]); x.arc(p[0], p[1], .42, 0, TAU); } x.fill(); x.fillStyle = RAMP.cream; x.beginPath(); x.arc(0, 0, .25, 0, TAU); x.fill(); }
  else if (shape === 'ring') { x.arc(0, 0, .74, 0, TAU); x.lineWidth = .34; x.stroke(); } else { x.lineWidth = .24; x.lineCap = 'round'; const n = shape === 'palm' ? 5 : 8, L = round(n, 1, -Math.PI / 2); for (const p of L) { x.moveTo(p[0] * .36, p[1] * .36); if (shape === 'willow') x.quadraticCurveTo(p[0] * .9, p[1] * .9 - .1, p[0], p[1] * .8 + .25); else x.lineTo(p[0] * .95, p[1] * .95); } x.stroke(); }
}
const S = 180, PAD = 1.5; // pixels for a radius of 1, and how far a picture reaches
// The two teams. Gold and blue stay apart from each other and from the evening, also for somebody who can't tell red from green.
export const TEAMS = [{ name: 'Gold', color: '#FFC93C', dark: '#8A4B00', band: '#F09A12', soft: '#FFF1B0' }, { name: 'Blue', color: '#45D6FF', dark: '#0B4F86', band: '#1487D4', soft: '#D9F6FF' }];
// A paper shell: two bands, and the shape it will open into. Cream while it's nobody's, and then in the color of a team.
const shell = (shape, team) => once(`shell|${shape}|${team}`, () => {
  const T = TEAMS[team], c = paper(S * PAD * 2), x = c.getContext('2d'); x.translate(S * PAD, S * PAD); x.scale(S, S); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 1.13, 0, TAU); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.clip(); x.fillStyle = T ? T.color : '#FFEFDC'; x.fillRect(-1, -1, 2, 2); x.fillStyle = T ? T.band : '#B9298F'; x.fillRect(-1, -1, 2, .26); x.fillRect(-1, .74, 2, .26); x.fillStyle = T ? T.soft : '#F58AC6'; x.fillRect(-1, -.74, 2, .07); x.fillRect(-1, .67, 2, .07);
  x.globalAlpha = .2; x.fillStyle = '#5B0F5E'; x.beginPath(); x.rect(-2, -2, 4, 4); x.ellipse(-.14, -.16, 1.02, 1, 0, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = .6; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-.52, -.5, .2, .1, -.75, 0, TAU); x.fill(); x.restore(); x.fillStyle = x.strokeStyle = T ? T.dark : '#A01C8A'; x.scale(.47, .47); x.translate(0, .03); sign(x, shape); return c;
});
const glow = (color) => once(`glow|${color}`, () => { const c = paper(128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, rgba(color, .95)); g.addColorStop(.25, rgba(color, .42)); g.addColorStop(.6, rgba(color, .1)); g.addColorStop(1, rgba(color, 0)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; });
export const shine = (x, color, X, Y, r, a) => { if (a <= 0) return; x.save(); x.globalAlpha *= Math.min(1, a); x.drawImage(glow(color), X - r, Y - r, r * 2, r * 2); x.restore(); };
const stamp = (x, c, r) => { const s = r * PAD; x.drawImage(c, -s, -s, s * 2, s * 2); };
export const ready = () => { Object.keys(OPEN).forEach((s) => { if (s !== 'small' && s !== 'palm') [-1, 0, 1].forEach((k) => shell(s, k)); }); };

/** A shell on its way. f.power = how strong it is, in lights around it, most = how many there can be. left = seconds until it bursts. */
export function rising(x, f, X, Y, r, tail, turn, left, most) {
  const T = TEAMS[f.team]; x.save(); x.lineCap = 'round'; for (let i = tail.length - 1; i > 0; i--) { const a = tail[i - 1], b = tail[i], k = 1 - i / tail.length; x.strokeStyle = T ? T.color : '#FFD9A0'; x.globalAlpha = .7 * k; x.lineWidth = r * (.1 + .42 * k); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.restore();
  const hot = left < .9 ? .5 + .5 * Math.sin(left * 34) : 0; shine(x, T ? T.color : '#FFB8E2', X, Y, r * (2.4 + f.power * .12 + hot * .6), .45 + f.power * .03 + hot * .25);
  const q = r * 1.42; x.save(); x.lineWidth = r * .24; x.strokeStyle = 'rgba(46,6,49,.55)'; x.beginPath(); x.arc(X, Y, q, 0, TAU); x.stroke(); if (T) { x.strokeStyle = hot > .5 ? '#FFFFFF' : T.color; x.lineWidth = r * .2; const g = TAU / most; for (let i = 0; i < f.power; i++) { const a = -Math.PI / 2 + i * g; x.beginPath(); x.arc(X, Y, q, a + g * .1, a + g * .9); x.stroke(); } } x.restore();
  x.save(); x.translate(X, Y); x.rotate(turn); stamp(x, shell(f.shape, f.team), r * (1 + hot * .06)); x.restore();
}
/** The big one. Each team pulls from its own side, and the ring shows how far they are. */
export function bigOne(x, f, X, Y, r, t, left) {
  const k = (1 + f.pull) / 2, q = r * 1.34, lead = Math.abs(f.pull) < .06 ? -1 : f.pull > 0 ? 0 : 1, beat = 1 + .025 * Math.sin(t * (left < 2 ? 22 : 7)); shine(x, lead < 0 ? '#FFFFFF' : TEAMS[lead].color, X, Y, r * 2.9, .55); x.save(); x.lineWidth = r * .3; x.strokeStyle = '#2E0631'; x.beginPath(); x.arc(X, Y, q, 0, TAU); x.stroke(); x.lineWidth = r * .2;
  // Gold fills up from the left, blue from the right, and they meet.
  const a = Math.PI * k; x.strokeStyle = TEAMS[0].color; x.beginPath(); x.arc(X, Y, q, Math.PI - a, Math.PI + a); x.stroke(); x.strokeStyle = TEAMS[1].color; x.beginPath(); x.arc(X, Y, q, -(Math.PI - a), Math.PI - a); x.stroke(); x.restore(); x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 1.3) * .07); stamp(x, shell('peony', lead), r * beat); x.restore();
}
/** A balloon full of water. full = 0 to 1, while it's being filled. */
export function balloon(x, X, Y, r, full, turn = 0) {
  const q = r * (.35 + .65 * full); x.save(); x.translate(X, Y); x.rotate(turn); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, q * 1.16, q * 1.3, 0, 0, TAU); x.fill(); const g = x.createLinearGradient(0, -q, 0, q); g.addColorStop(0, '#8FE9FF'); g.addColorStop(1, '#1E8FE0'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -q * 1.36); x.bezierCurveTo(q * .3, -q * 1.1, q * 1.05, -q * .7, q, q * .15); x.bezierCurveTo(q * .9, q * 1.1, -q * .9, q * 1.1, -q, q * .15); x.bezierCurveTo(-q * 1.05, -q * .7, -q * .3, -q * 1.1, 0, -q * 1.36); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(-q * .4, -q * .3, q * .14, q * .27, .5, 0, TAU); x.fill(); x.restore();
}
/** Water where it lands. k = 0 to 1. */
export function splash(x, X, Y, r, k, n = 16) {
  const g = 1 - (1 - k) ** 3; x.save(); x.globalAlpha = Math.min(1, (1 - k) * 1.8); x.strokeStyle = '#BFF3FF'; x.lineWidth = r * .13 * (1 - k); x.beginPath(); x.arc(X, Y, r * g, 0, TAU); x.stroke(); for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 3) * .2, d = r * g * (.7 + (i * 7 % 5) * .17), q = r * (.07 + (i % 3) * .035) * (1 - k * .5), A = X + Math.cos(a) * d, B = Y + Math.sin(a) * d + r * 1.1 * k * k; x.fillStyle = i % 2 ? '#FFFFFF' : '#5BCBFF'; x.beginPath(); x.ellipse(A, B, q, q * 1.5, a + Math.PI / 2, 0, TAU); x.fill(); } x.restore();
}
/** Drops running off somebody who's soaked. */
export function drips(x, X, Y, w, h, t) { x.save(); for (let i = 0; i < 6; i++) { const k = (t * 1.1 + i * .37) % 1, q = w * .055; x.globalAlpha = 1 - k; x.fillStyle = i % 2 ? '#FFFFFF' : '#5BCBFF'; x.beginPath(); x.ellipse(X + ((i * 2.7) % 1.6 - .8) * w * .5, Y - h * (.9 - k * .9), q, q * 1.7, 0, 0, TAU); x.fill(); } x.restore(); }
// The light a stretch of the valley throws into the sky behind it, one picture for each team.
export const haze = (team) => once(`haze|${team}`, () => { const c = paper(64, 64), x = c.getContext('2d'), C = TEAMS[team].color, g = x.createLinearGradient(0, 64, 0, 0); g.addColorStop(0, rgba(C, .7)); g.addColorStop(.4, rgba(C, .3)); g.addColorStop(1, rgba(C, 0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; });
/** A burst. many = the sky is full, so it goes without its soft edge. b = { x, y (pixels), r, shape, colors, size, t, tw }, k = seconds since. */
export function burst(x, b, k, many) {
  const life = lifeOf(b), m = k / life; if (m >= 1) return; const P = OPEN[b.shape] || OPEN.peony, heavy = b.shape === 'palm', fall = (FALL[b.shape] || .05) * b.r * 4, go = (s) => 1 - Math.exp(-4.2 * s), long = heavy ? .3 : b.shape === 'willow' ? .34 : .13, fade = Math.min(1, (1 - m) * 2.4), tick = Math.floor(k * 24), c = Math.cos(b.tw), s = Math.sin(b.tw);
  if (k < .3) shine(x, b.colors[0], b.x, b.y, b.r * (1 + k * 2), (.3 - k) * 3); x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; const w = b.r * (heavy ? .042 * (1 - m * .5) : .028) * (1 - m * .45), n = b.colors.length;
  for (let q = 0; q < n; q++) {
    const e = new Path2D(); let any = false; for (let i = q; i < P.length; i += n) { if (m > .55 && (i * 7 + tick) % 3 === 0) continue; any = true; const px = P[i][0] * c - P[i][1] * s, py = P[i][0] * s + P[i][1] * c; for (let j = 0; j < 3; j++) { const u = Math.max(0, k - long * (1 - j / 2)), g = go(u); e[j ? 'lineTo' : 'moveTo'](b.x + px * g * b.r, b.y + py * g * b.r + fall * u * u); } }
    if (!any) continue; x.strokeStyle = b.colors[q]; if (!many) { x.globalAlpha = .3 * fade; x.lineWidth = w * (heavy ? 2.6 : 3.4); x.stroke(e); } x.globalAlpha = fade; x.lineWidth = w; x.stroke(e); if (m < .4) { x.strokeStyle = '#fff'; x.globalAlpha = (.4 - m) * 2.2; x.lineWidth = w * .55; x.stroke(e); }
  }
  x.restore();
}
/** Where somebody points: a ring in their team's color. wet = it has gone out. */
export function pointer(x, X, Y, r, color, { off = false, wet = false, tap = 1 } = {}) {
  x.save(); const q = r * (off ? .7 : 1) * (1 + .55 * (1 - tap)); if (!off && !wet) shine(x, color, X, Y, r * 3.4, .5); x.lineWidth = q * .66; x.strokeStyle = 'rgba(34,4,32,.8)'; x.beginPath(); x.arc(X, Y, q * 1.5, 0, TAU); x.stroke(); x.lineWidth = q * .36; x.strokeStyle = wet ? '#9BB6C8' : color; if (wet) x.setLineDash([q * .9, q * .7]); x.beginPath(); x.arc(X, Y, q * 1.5, 0, TAU); x.stroke(); x.fillStyle = wet ? '#5BCBFF' : '#fff'; x.beginPath(); x.arc(X, Y, q * (.42 + .35 * (1 - tap)), 0, TAU); x.fill(); x.restore();
}
