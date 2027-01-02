// Everything Spark draws: the evening over the bay, the shells with their shapes, the bursts, the lanterns and the pointers. All of it in code.
// What doesn't change is drawn once as a picture and then only moved. A burst is two lines made of many short strokes, so a sky full of them stays quick.
const TAU = Math.PI * 2;
export const RAMP = { deep: '#26052A', dark: '#43083F', true: '#A01C8A', light: '#F58AD0', cream: '#FFF6EA', gold: '#FFC93C' };
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const made = {}, once = (k, f) => made[k] || (made[k] = f());
const seeded = (s) => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
export const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

/* ---------- the evening ---------- */
export const WATER = .8, SHORE = .9; // where the bay and the boardwalk start
// The sky and the bay, with two big quiet fireworks one tone apart.
export function sky(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H * WATER); g.addColorStop(0, '#2E0730'); g.addColorStop(.38, '#660E5D'); g.addColorStop(.74, '#A81E8E'); g.addColorStop(1, '#F06DB8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rays = (X, Y, r, n, o) => { x.save(); x.translate(X, Y); x.fillStyle = '#F7A6DC'; for (let k = 0; k < 3; k++) { const a = r * (.2 + k * .29), b = r * (.42 + k * .29), m = n + k * 4, w = r * .018 * (1 + k * .5); x.globalAlpha = o * (1 - k * .22); for (let i = 0; i < m; i++) { x.save(); x.rotate(i / m * TAU + k * .13); x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo((a + b) / 2, -w * 1.6, b, -w); x.arc(b, 0, w, -Math.PI / 2, Math.PI / 2); x.quadraticCurveTo((a + b) / 2, w * 1.6, a, 0); x.fill(); x.restore(); } } x.restore(); };
  rays(W * .5, H * .38, H * .56, 16, .1); rays(W * .08, H * .2, H * .3, 12, .075); rays(W * .93, H * .22, H * .34, 12, .075);
  const r = seeded(7); x.fillStyle = '#FFE3F4'; for (let i = 0; i < 90; i++) { const y = r() ** 1.6 * H * .55, s = H * (.0007 + r() * .0013); x.globalAlpha = .25 + r() * .5; x.beginPath(); x.arc(r() * W, y, s, 0, TAU); x.fill(); } x.globalAlpha = 1;
  const w = x.createLinearGradient(0, H * WATER, 0, H * SHORE); w.addColorStop(0, '#BB3796'); w.addColorStop(1, '#5E0E58'); x.fillStyle = w; x.fillRect(0, H * WATER, W, H * (1 - WATER)); x.fillStyle = '#F6A3D6';
  for (let i = 0; i < 70; i++) { const y = H * (WATER + .006 + r() * .09), l = H * (.02 + r() * .07); x.globalAlpha = .07 + r() * .1; x.beginPath(); x.ellipse(r() * W, y, l, H * .0016, 0, 0, TAU); x.fill(); } return c;
}
// The hills and the city. Each window is one light somebody can win: lights = [[x, y, w, h], …] in pixels, in no order.
export function city(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), r = seeded(31), base = H * (WATER + .003), lights = []; x.fillStyle = '#8A1B7C'; x.beginPath(); x.moveTo(0, base); for (let i = 0; i <= 40; i++) { const k = i / 40; x.lineTo(k * W, base - H * (.045 + .05 * Math.sin(k * 5.3 + .6) ** 2 + .022 * Math.sin(k * 13))); } x.lineTo(W, base); x.fill();
  const row = (color, low, high, lit) => { let X = -H * .02; x.fillStyle = color; while (X < W) { const w = H * (.045 + r() * .055), h = H * (low + r() * (high - low)), kind = Math.floor(r() * 5), T = base - h; x.beginPath(); if (kind === 1) { x.moveTo(X, base); x.lineTo(X, T + w * .3); x.quadraticCurveTo(X + w / 2, T - w * .25, X + w, T + w * .3); x.lineTo(X + w, base); } else if (kind === 2) { x.rect(X, T, w, h); x.rect(X + w * .28, T - H * .016, w * .44, H * .018); x.rect(X + w * .485, T - H * .045, w * .05, H * .04); } else if (kind === 3) { x.moveTo(X, base); x.lineTo(X, T + w * .35); x.lineTo(X + w, T); x.lineTo(X + w, base); } else x.rect(X, T, w, h); x.fill();
    if (lit) { const n = Math.max(2, Math.round(w / (H * .017))), p = w / n, s = p * .5, q = H * .019; for (let j = 0; j < n; j++) for (let y = T + w * .36 + q * .2; y < base - q * .9; y += q) lights.push([X + p * j + (p - s) / 2, y, s, q * .52]); } X += w + (r() < .25 ? H * .012 : 0); } };
  row('#6A1262', .07, .15, false); row('#430A42', .05, .125, true);
  x.fillStyle = '#5A1056'; lights.forEach((l) => x.fillRect(...l)); for (let i = lights.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lights[i], lights[j]] = [lights[j], lights[i]]; } return { c, lights: lights.filter((l) => l[0] > 0 && l[0] + l[2] < W) };
}
// The boardwalk everybody stands on, in front of it all.
export function shore(W, H) {
  const c = paper(W, H * (1 - SHORE) + H * .012), x = c.getContext('2d'), t = H * .012; x.fillStyle = '#7C1870'; x.fillRect(0, t, W, H * .006); x.fillStyle = '#2E0631'; x.fillRect(0, t + H * .006, W, H); x.strokeStyle = '#480E44'; x.lineWidth = H * .002; for (let i = 0; i < W / (H * .09); i++) { const X = (i + .5) * H * .09; x.beginPath(); x.moveTo(X, t + H * .008); x.lineTo(X + (X - W / 2) * .12, H); x.stroke(); } return c;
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
// A paper shell: cream, two bands, and the shape it will open into.
const shell = (shape, gold) => once(`shell|${shape}|${gold}`, () => {
  const c = paper(S * PAD * 2), x = c.getContext('2d'); x.translate(S * PAD, S * PAD); x.scale(S, S); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 1.13, 0, TAU); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.clip(); x.fillStyle = gold ? '#FFC93C' : '#FFEFDC'; x.fillRect(-1, -1, 2, 2); x.fillStyle = gold ? '#F0A21A' : '#B9298F'; x.fillRect(-1, -1, 2, .26); x.fillRect(-1, .74, 2, .26); x.fillStyle = gold ? '#FFF1B0' : '#F58AC6'; x.fillRect(-1, -.74, 2, .07); x.fillRect(-1, .67, 2, .07);
  x.globalAlpha = .2; x.fillStyle = '#5B0F5E'; x.beginPath(); x.rect(-2, -2, 4, 4); x.ellipse(-.14, -.16, 1.02, 1, 0, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = .6; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-.52, -.5, .2, .1, -.75, 0, TAU); x.fill(); x.restore(); x.fillStyle = x.strokeStyle = gold ? '#8A4B00' : '#A01C8A'; x.scale(.47, .47); x.translate(0, .03); sign(x, shape); return c;
});
const glow = (color) => once(`glow|${color}`, () => { const c = paper(128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, rgba(color, .95)); g.addColorStop(.25, rgba(color, .42)); g.addColorStop(.6, rgba(color, .1)); g.addColorStop(1, rgba(color, 0)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; });
export const shine = (x, color, X, Y, r, a) => { if (a <= 0) return; x.save(); x.globalAlpha *= Math.min(1, a); x.drawImage(glow(color), X - r, Y - r, r * 2, r * 2); x.restore(); };
const stamp = (x, c, r) => { const s = r * PAD; x.drawImage(c, -s, -s, s * 2, s * 2); };
export const ready = () => { Object.keys(OPEN).forEach((s) => s !== 'small' && shell(s, false)); shell('willow', true); lamp(); };

/** A shell on its way. way(k) = where it was k seconds ago, in pixels. near = 0 far from its highest point, 1 at it. pop = 1 while it's perfect. */
export function rising(x, f, X, Y, r, near, pop, tail, turn) {
  const gold = f.kind === 'gold'; x.save(); x.lineCap = 'round'; for (let i = tail.length - 1; i > 0; i--) { const a = tail[i - 1], b = tail[i], k = 1 - i / tail.length; x.strokeStyle = gold ? '#FFE27A' : '#FFD9A0'; x.globalAlpha = .7 * k; x.lineWidth = r * (.1 + .42 * k); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.restore();
  shine(x, gold ? '#FFD23F' : '#FFB8E2', X, Y, r * (2.5 + pop * 1.5), .5 + pop * .4);
  // The ring closes in until the shell is at its highest: that's when it's worth the most.
  if (near > 0 && f.kind === 'shell') { const q = r * (1.22 + 1.5 * (1 - near)); x.save(); x.lineWidth = r * (pop ? .2 : .1); x.strokeStyle = pop ? '#FFC93C' : '#fff'; x.globalAlpha = pop ? 1 : .25 + .6 * near; x.beginPath(); x.arc(X, Y, q * (pop ? 1.1 : 1), 0, TAU); x.stroke(); x.restore(); }
  x.save(); x.translate(X, Y); x.rotate(turn); stamp(x, shell(f.shape, gold), r * (1 + pop * .14)); x.restore();
}
/** A shell for several people: a ring of lights around it, one for each that's needed. lit = the colors of those who are on it. */
export function together(x, f, X, Y, r, lit, t) {
  shine(x, lit[0] || '#FFFFFF', X, Y, r * 3, .5 + .12 * Math.sin(t * 6)); const n = f.need, gap = .22, R2 = r * 1.52; x.save(); x.lineCap = 'round'; x.lineWidth = r * .3; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * TAU + gap + t * .5, b = a + TAU / n - gap * 2; x.strokeStyle = '#2E0631'; x.globalAlpha = .7; x.beginPath(); x.arc(X, Y, R2, a, b); x.stroke(); x.globalAlpha = 1; x.lineWidth = r * .2; x.strokeStyle = lit[i] || 'rgba(255,255,255,.38)'; x.beginPath(); x.arc(X, Y, R2, a, b); x.stroke(); x.lineWidth = r * .3; } x.restore();
  x.save(); x.translate(X, Y); stamp(x, shell('peony', false), r); x.restore();
}
const lamp = () => once('lamp', () => {
  const c = paper(S * PAD * 2), x = c.getContext('2d'); x.translate(S * PAD, S * PAD); x.scale(S, S); const body = (k) => { x.beginPath(); x.moveTo(-.62 - k, .82 + k); x.bezierCurveTo(-.8 - k, .2, -.86 - k, -.5, -.5 - k, -.86 - k * .6); x.quadraticCurveTo(0, -1.14 - k, .5 + k, -.86 - k * .6); x.bezierCurveTo(.86 + k, -.5, .8 + k, .2, .62 + k, .82 + k); x.closePath(); };
  body(.1); x.fillStyle = '#fff'; x.fill(); body(0); const g = x.createLinearGradient(0, -1, 0, .9); g.addColorStop(0, '#F4B96A'); g.addColorStop(.55, '#FFD98A'); g.addColorStop(1, '#FFF7D6'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(190,110,40,.35)'; x.lineWidth = .05; for (const k of [-.34, 0, .34]) { x.beginPath(); x.moveTo(k * .9, .82); x.quadraticCurveTo(k * 1.7, -.1, k * .8, -.98); x.stroke(); } x.fillStyle = '#A85A1E'; x.fillRect(-.62, .76, 1.24, .1); return c;
});
/** A lantern with somebody's wish in it. out = 0 to 1: how far it has gone out. */
export function lantern(x, X, Y, r, t, a, out = 0) {
  shine(x, '#FFD98A', X, Y, r * 2.9, (.5 + .07 * Math.sin(t * 7 + a)) * (1 - out)); x.save(); x.translate(X, Y); x.rotate(Math.sin(t * .9 + a) * .07 + out * .5); x.globalAlpha = 1 - out * .75; stamp(x, lamp(), r); if (out < .05) { const h = r * (.34 + .05 * Math.sin(t * 13 + a)); x.fillStyle = '#FF9A3C'; x.beginPath(); x.moveTo(0, r * .78 - h * 1.3); x.quadraticCurveTo(h * .6, r * .78 - h * .3, 0, r * .8); x.quadraticCurveTo(-h * .6, r * .78 - h * .3, 0, r * .78 - h * 1.3); x.fill(); } x.restore();
}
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
/** Where somebody points: a ring with a light in it, in their color. wait = 0 to 1: how much is left until the next tap counts. out = their light is out for a moment. */
export function pointer(x, X, Y, r, color, { off = false, wait = 0, out = false, tap = 1 } = {}) {
  x.save(); if (out) x.globalAlpha = .45; const q = r * (off ? .7 : 1) * (1 + .5 * (1 - tap)); if (!off) shine(x, color, X, Y, r * 3.2, .45); x.lineWidth = q * .62; x.strokeStyle = 'rgba(34,4,32,.75)'; x.beginPath(); x.arc(X, Y, q * 1.5, 0, TAU); x.stroke(); x.lineWidth = q * .34; x.strokeStyle = color; x.beginPath(); x.arc(X, Y, q * 1.5, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - wait)); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, q * .42, 0, TAU); x.fill(); x.restore();
}
