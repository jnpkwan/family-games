// Everything Zest draws: the fruit with their worried faces, their insides, juice, blades and the garden behind it. All of it in code.
// A fruit is drawn once as a picture (sprite) and then only moved, so thirty at once cost next to nothing.
const TAU = Math.PI * 2, SIZE = 150, PAD = 1.62; // pixels for a radius of 1, and how far a picture reaches (leaves, spikes)
export const RAMP = { dark: '#34500A', true: '#6B9413', light: '#B9D24E', deep: '#1F3205' };
// juice = the splash, flesh = the inside, rim = between flesh and skin
export const LOOK = {
  mango: { juice: '#FFC22E', flesh: '#FFD452', rim: '#FFB01F' }, pakwan: { juice: '#FF4459', flesh: '#FF5468', rim: '#EAF7C9' }, dragon: { juice: '#F23C8C', flesh: '#FFF4FA', rim: '#F23C8C' }, mangosteen: { juice: '#9B3BA6', flesh: '#FFF6F2', rim: '#8A2C6E' },
  dalandan: { juice: '#FF9A2E', flesh: '#FFAE42', rim: '#FFF0CF' }, niyog: { juice: '#FFFFFF', flesh: '#FFFFFF', rim: '#E9DCCB' }, rambutan: { juice: '#FF5A64', flesh: '#FFF1EE', rim: '#F7B7B0' }, pinya: { juice: '#FFD83D', flesh: '#FFE46B', rim: '#F4B92B' }, durian: { juice: '#8E6BD8', flesh: '#FFE89A', rim: '#F4F0C0' }, gold: { juice: '#FFE27A', flesh: '#FFF1B0', rim: '#FFC93C' }
};
LOOK.big = LOOK.pakwan;
const ball = (x, r = 1, sy = 1) => { x.beginPath(); x.ellipse(0, 0, r, r * sy, 0, 0, TAU); };
const mangoPath = (x) => { x.beginPath(); x.moveTo(-.1, -.98); x.bezierCurveTo(.62, -1.08, 1.06, -.42, .96, .2); x.bezierCurveTo(.86, .84, .3, 1.06, -.2, .96); x.bezierCurveTo(-.78, .84, -1, .3, -.9, -.18); x.bezierCurveTo(-.8, -.62, -.5, -.93, -.1, -.98); x.closePath(); };
const leaf = (x, X, Y, a, l, w, c, c2) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -w, l, 0); x.quadraticCurveTo(l * .5, w, 0, 0); x.fillStyle = c; x.fill(); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, w, l, 0); x.closePath(); x.fillStyle = c2; x.fill(); x.restore(); };
const spikes = (x, n, r, R2, tw = 0) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + tw, q = i % 2 ? r : R2; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
// Light from the upper left: a soft shine, and the lower edge a step darker.
function light(x, path, dark, shine = '#fff') { x.save(); path(x); x.clip(); x.globalAlpha = .3; x.fillStyle = dark; x.beginPath(); x.rect(-2, -2, 4, 4); x.ellipse(-.16, -.2, 1.02, 1, 0, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = .42; x.fillStyle = shine; x.beginPath(); x.ellipse(-.48, -.5, .24, .13, -.75, 0, TAU); x.fill(); x.restore(); }
function face(x, mood = 'oh', y = .08, s = 1) {
  x.save(); x.translate(0, y); x.scale(s, s); const eye = (X) => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X, -.08, .2, .23, 0, 0, TAU); x.fill(); x.fillStyle = '#20180F'; x.beginPath(); x.arc(X + (mood === 'bad' ? -X * .18 : 0), mood === 'bad' ? -.03 : -.13, .105, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + .035, -.17, .035, 0, TAU); x.fill(); };
  eye(-.28); eye(.28); x.fillStyle = x.strokeStyle = '#20180F'; x.lineCap = 'round'; x.lineWidth = .065;
  if (mood === 'bad') { x.beginPath(); x.moveTo(-.52, -.42); x.lineTo(-.16, -.27); x.moveTo(.52, -.42); x.lineTo(.16, -.27); x.stroke(); x.beginPath(); x.arc(0, .46, .17, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); }
  else if (mood === 'grin') { x.beginPath(); x.arc(0, .22, .24, 0, Math.PI); x.closePath(); x.fill(); x.fillStyle = '#FF6B78'; x.beginPath(); x.ellipse(0, .4, .12, .06, 0, 0, TAU); x.fill(); }
  else { x.beginPath(); x.ellipse(0, .31, .1, .135, 0, 0, TAU); x.fill(); }
  x.restore();
}
const INK = {
  mango: [mangoPath, (x) => { const g = x.createLinearGradient(-.8, -.8, .8, .9); g.addColorStop(0, '#FFD23F'); g.addColorStop(.6, '#FFB224'); g.addColorStop(1, '#FF7F32'); mangoPath(x); x.fillStyle = g; x.fill(); light(x, mangoPath, '#D9561A'); x.strokeStyle = '#7A4A1E'; x.lineWidth = .1; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.1, -.96); x.lineTo(-.04, -1.16); x.stroke(); leaf(x, -.05, -1.1, -.25, .72, .26, '#3FA047', '#2C7F3A'); face(x); }],
  pakwan: [(x) => ball(x), (x) => { ball(x); x.fillStyle = '#3FA650'; x.fill(); x.save(); ball(x); x.clip(); x.strokeStyle = '#1B6B36'; x.lineWidth = .17; x.lineJoin = 'round'; for (let i = -2; i <= 2; i++) { x.beginPath(); for (let k = 0; k <= 10; k++) { const v = -1.05 + k * .21, b = i * .46 * Math.sqrt(Math.max(0, 1.1 - v * v)) + (k % 2 ? .055 : -.055); x[k ? 'lineTo' : 'moveTo'](b, v); } x.stroke(); } x.restore(); light(x, ball, '#0B3D1E'); face(x); }],
  dragon: [(x) => ball(x, .96, 1.05), (x) => { const P = (c) => ball(c, .96, 1.05); x.fillStyle = '#8CC63F'; for (const [X, Y, a] of [[-.5, -.8, -2.2], [0, -1, -1.57], [.5, -.8, -.95], [-.9, -.2, -2.7], [.9, -.2, -.45], [-.85, .42, 2.9], [.85, .42, .25]]) leaf(x, X * .9, Y * .9, a, .5, .22, '#A7D64B', '#7DB535'); P(x); x.fillStyle = '#F0327F'; x.fill(); for (const [X, Y, a] of [[-.55, .55, 2.5], [.55, .55, .65], [0, .78, 1.57], [-.34, -.66, -2.1], [.34, -.66, -1]]) leaf(x, X, Y, a, .36, .17, '#FF6BA6', '#C81C66'); light(x, P, '#8F0F52'); face(x); }],
  mangosteen: [(x) => ball(x), (x) => { ball(x); x.fillStyle = '#6B2370'; x.fill(); light(x, ball, '#32083A', '#E7B7F0'); for (const a of [-2.75, -2.05, -1.1, -.4]) leaf(x, 0, -.86, a, .62, .3, '#8CC657', '#5E9C3B'); x.fillStyle = '#4F8632'; x.beginPath(); x.ellipse(0, -.98, .16, .13, 0, 0, TAU); x.fill(); face(x, 'oh', .14); }],
  dalandan: [(x) => ball(x), (x) => { ball(x); x.fillStyle = '#FF9222'; x.fill(); light(x, ball, '#C64E0A'); x.fillStyle = 'rgba(200,84,10,.35)'; for (const [X, Y] of [[.62, -.3], [.72, .1], [-.7, .2], [-.5, .62], [.45, .7], [.3, -.72], [.55, .42]]) { x.beginPath(); x.arc(X, Y, .035, 0, TAU); x.fill(); } leaf(x, .02, -.95, -.5, .66, .26, '#3FA047', '#2C7F3A'); x.fillStyle = '#2C7F3A'; x.beginPath(); x.arc(0, -.95, .09, 0, TAU); x.fill(); face(x); }],
  niyog: [(x) => ball(x), (x) => { ball(x); x.fillStyle = '#8A5632'; x.fill(); x.strokeStyle = '#6A3D20'; x.lineWidth = .045; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .3 + (i % 7) * .1, X = Math.cos(a) * r, Y = Math.sin(a) * r; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + .1 * Math.cos(a + 1.2), Y + .14); x.stroke(); } light(x, ball, '#3E1F0D', '#F3CFA8'); x.strokeStyle = '#A06A41'; for (const a of [-1.9, -1.57, -1.25]) { x.beginPath(); x.moveTo(Math.cos(a) * .95, Math.sin(a) * .95); x.lineTo(Math.cos(a) * 1.18, Math.sin(a) * 1.18); x.stroke(); } face(x); }],
  rambutan: [(x) => ball(x, 1.02), (x) => { x.lineCap = 'round'; for (let k = 0; k < 2; k++) { x.strokeStyle = k ? '#FF6D5A' : '#C8D64A'; x.lineWidth = k ? .085 : .07; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, L = k ? 1.16 : 1.27; x.beginPath(); x.moveTo(Math.cos(a) * .9, Math.sin(a) * .9); x.quadraticCurveTo(Math.cos(a + .06) * 1.1, Math.sin(a + .06) * 1.1, Math.cos(a + .2) * L, Math.sin(a + .2) * L); x.stroke(); } } ball(x, .98); x.fillStyle = '#E8323F'; x.fill(); x.strokeStyle = '#FF7A68'; x.lineWidth = .06; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .52 + (i % 3) * .15, X = Math.cos(a) * r, Y = Math.sin(a) * r; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a + .6) * .15, Y + Math.sin(a + .6) * .15); x.stroke(); } light(x, (c) => ball(c, .98), '#8C0F22'); face(x); }],
  pinya: [(x) => ball(x, .84, 1.06), (x) => { const P = (c) => ball(c, .84, 1.06); for (const [a, l] of [[-2.5, .62], [-.64, .62], [-2.1, .8], [-1.04, .8], [-1.57, .92]]) leaf(x, 0, -.86, a, l * .86, .2, '#56B04C', '#35873B'); P(x); x.fillStyle = '#FFC02B'; x.fill(); x.save(); P(x); x.clip(); x.strokeStyle = '#E08A12'; x.lineWidth = .055; for (let i = -6; i < 7; i++) { x.beginPath(); x.moveTo(i * .34 - 1.2, -1.2); x.lineTo(i * .34 + 1.2, 1.2); x.moveTo(i * .34 + 1.2, -1.2); x.lineTo(i * .34 - 1.2, 1.2); x.stroke(); } x.restore(); light(x, P, '#B45C08'); face(x); }],
  durian: [(x) => spikes(x, 17, .9, 1.2), (x) => { spikes(x, 17, .9, 1.2); x.fillStyle = '#55613A'; x.fill(); x.save(); spikes(x, 17, .9, 1.2); x.clip(); x.fillStyle = '#7A8A4A'; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const X = (i - 4) * .3 + (r % 2) * .15, Y = (r - 1.6) * .5; x.beginPath(); x.moveTo(X - .11, Y + .1); x.lineTo(X, Y - .15); x.lineTo(X + .11, Y + .1); x.closePath(); x.fill(); } x.restore(); light(x, (c) => spikes(c, 17, .9, 1.2), '#1E2410'); x.fillStyle = '#55613A'; x.beginPath(); x.ellipse(0, .1, .66, .58, 0, 0, TAU); x.fill(); x.strokeStyle = '#3A4326'; x.lineWidth = .13; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -1); x.lineTo(.05, -1.3); x.stroke(); face(x, 'bad', .1, 1.06); }]
};
INK.gold = [mangoPath, (x) => { const g = x.createLinearGradient(-.8, -.9, .8, .9); g.addColorStop(0, '#FFF6CC'); g.addColorStop(.45, '#FFD23F'); g.addColorStop(1, '#F0A21A'); mangoPath(x); x.fillStyle = g; x.fill(); light(x, mangoPath, '#C97A08'); leaf(x, -.05, -1.02, -.25, .72, .26, '#FFF0B0', '#FFD15C'); face(x, 'grin', .02); }];
INK.big = [(x) => ball(x), (x) => { INK.pakwan[1](x); }];
// The inside, seen from the front, as a circle. Seen from the side it's pressed flat.
function inside(x, kind) {
  const L = LOOK[kind]; ball(x); x.fillStyle = L.rim; x.fill(); ball(x, kind === 'pakwan' || kind === 'big' ? .87 : kind === 'dragon' ? .9 : kind === 'mangosteen' ? .7 : .9); x.fillStyle = L.flesh; x.fill();
  const dots = (c, n, r, s) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU + r, q = r * (i % 2 ? .72 : 1); x.beginPath(); x.ellipse(Math.cos(a) * q, Math.sin(a) * q, s, s * 1.5, a + 1.57, 0, TAU); x.fill(); } };
  if (kind === 'pakwan' || kind === 'big') dots('#3A1014', 12, .58, .05); else if (kind === 'dragon') { dots('#2A1620', 15, .7, .03); dots('#2A1620', 9, .36, .03); } else if (kind === 'dalandan') { x.strokeStyle = '#FFF0CF'; x.lineWidth = .06; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * .9, Math.sin(a) * .9); x.stroke(); } } else if (kind === 'mangosteen') { x.strokeStyle = '#E9CFD3'; x.lineWidth = .05; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * .7, Math.sin(a) * .7); x.stroke(); } } else if (kind === 'niyog') { ball(x, .56); x.fillStyle = '#DCEFF0'; x.fill(); } else if (kind === 'mango' || kind === 'gold') { ball(x, .5, .62); x.fillStyle = kind === 'gold' ? '#FFE08A' : '#FFC02E'; x.fill(); } else if (kind === 'rambutan') { ball(x, .4, .55); x.fillStyle = '#C69A6B'; x.fill(); } else if (kind === 'pinya') { ball(x, .28); x.fillStyle = '#FFF0A8'; x.fill(); }
}
const made = {}, paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const S = Math.round(SIZE * PAD * 2);
function sprite(kind, part = 'skin') {
  const k = `${kind}|${part}`; if (made[k]) return made[k]; const c = made[k] = paper(S), x = c.getContext('2d'); x.translate(S / 2, S / 2); x.scale(SIZE, SIZE);
  if (part === 'in') { inside(x, kind); return c; }
  // A white edge all around, like a sticker. Made from the finished drawing, so leaves and spikes have it, too.
  const d = paper(S), y = d.getContext('2d'); y.translate(S / 2, S / 2); y.scale(SIZE, SIZE); INK[kind][1](y);
  const w = paper(S), z = w.getContext('2d'); z.drawImage(d, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#fff'; z.fillRect(0, 0, S, S); x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; x.drawImage(w, Math.cos(a) * 8, Math.sin(a) * 8); } x.drawImage(d, 0, 0); return c;
}
export const ready = () => Object.keys(INK).forEach((k) => { sprite(k); sprite(k, 'in'); });
const stamp = (x, c, r) => { const s = r * PAD; x.drawImage(c, -s, -s, s * 2, s * 2); };
export function fruit(x, kind, X, Y, r, a = 0) { x.save(); x.translate(X, Y); x.rotate(a); stamp(x, sprite(kind), r); x.restore(); }
// Half a fruit. ang = how the blade went through (on the screen), a = how the fruit was turned then, side = 1 below the cut, -1 above it, tip = how far this half has turned since.
export function half(x, kind, X, Y, r, ang, a, side, tip) {
  x.save(); x.translate(X, Y); x.rotate(ang + tip); x.save(); x.beginPath(); x.rect(-r * PAD, side > 0 ? 0 : -r * PAD, r * PAD * 2, r * PAD); x.clip(); x.rotate(a - ang); stamp(x, sprite(kind), r); x.restore();
  const w = (kind === 'pinya' ? .88 : .97) * r; x.scale(w, w * .3); x.beginPath(); x.arc(0, 0, 1.07, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.drawImage(sprite(kind, 'in'), -PAD, -PAD, PAD * 2, PAD * 2); x.restore();
}
// A splash on the wall. no = which of four shapes.
export function splat(color, no) {
  const k = `splat|${color}|${no % 4}`; if (made[k]) return made[k]; const c = made[k] = paper(300), x = c.getContext('2d'); let s = no % 4 * 77 + 5; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; x.translate(150, 150); x.fillStyle = color; x.beginPath(); const n = 11; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = 48 + r() * 22; x.quadraticCurveTo(Math.cos(a - TAU / n / 2) * 40, Math.sin(a - TAU / n / 2) * 40, Math.cos(a) * q, Math.sin(a) * q); } x.fill();
  for (let i = 0; i < 12; i++) { const a = r() * TAU, q = 66 + r() * 66, z = 3 + r() * 11; x.beginPath(); x.ellipse(Math.cos(a) * q, Math.sin(a) * q, z * 1.6, z, a, 0, TAU); x.fill(); } return c;
}
// A blade: what the tip has passed in the last moment, thin at the start and full at the tip. L = [{x, y, age 0 to 1}], oldest first, in pixels.
export function blade(x, L, w, color, out) {
  if (L.length < 2) return; const edge = (k) => { const A = [], B = []; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[Math.min(L.length - 1, i + 1)], o = L[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, l = Math.hypot(dx, dy) || 1, h = w * k * (1 - p.age) * (i / (L.length - 1) * .75 + .25); A.push([p.x - dy / l * h, p.y + dx / l * h]); B.push([p.x + dy / l * h, p.y - dx / l * h]); } x.beginPath(); A.concat(B.reverse()).forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.closePath(); };
  x.save(); x.lineJoin = 'round'; if (out) x.globalAlpha = .35; edge(1.9); x.globalAlpha *= .35; x.fillStyle = color; x.fill(); x.globalAlpha = out ? .35 : 1; edge(1); x.fillStyle = color; x.fill(); if (!out) { edge(.5); x.fillStyle = '#fff'; x.fill(); } x.restore();
}
// The garden at the back, as one picture: the card's own color from deep to light, a big quiet sun of citrus, and leaves the fruit come up behind.
export function garden(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2C4508'); g.addColorStop(.58, '#587C10'); g.addColorStop(1, '#8FB02E'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const slice = (X, Y, r, a, o) => { x.save(); x.translate(X, Y); x.rotate(a); x.globalAlpha = o; x.fillStyle = '#E4F58A'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.arc(0, 0, r * .92, 0, TAU, true); x.fill(); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU, m = b + TAU / 18, d = r * .06; x.beginPath(); x.moveTo(Math.cos(m) * d, Math.sin(m) * d); x.arc(Math.cos(m) * d, Math.sin(m) * d, r * .8, b + .05, b + TAU / 9 - .05); x.closePath(); x.fill(); } x.restore(); };
  slice(W * .5, H * .56, H * .5, .2, .075); slice(W * .07, H * .2, H * .24, .7, .06); slice(W * .94, H * .28, H * .29, 1.3, .06); slice(W * .2, H * .86, H * .17, .1, .05); slice(W * .83, H * .84, H * .14, 2, .05); return c;
}
export function leaves(W, H) {
  const c = paper(W, H), x = c.getContext('2d'), row = (y, l, n, a, b, off) => { for (let i = 0; i < n; i++) { const X = (i + off) / (n - 1) * W, s = Math.sin(i * 7.3 + off * 5); leaf(x, X, H * 1.02, -Math.PI / 2 + s * .55, l * H * (1 + .25 * Math.sin(i * 3.1)) * y, l * H * .3, a, b); } };
  row(1, .15, 19, '#3E5E0C', '#34500A', 0); row(.78, .15, 23, '#2F490A', '#263D07', -.4); return c;
}
