// The floors of Brink: one quiet color each, and on it only what matters for the fight. Everything that's busy is a person, a toy or a mission, so the floor keeps still.
// Eight tones, all light enough for both teams to stand out on. flat = the floor, soft = the same one step deeper for its pattern, side = its edge from top to bottom, seam = where it breaks.
// Every place has: paint = the top, in floor units, once per round (shove-view.js cuts it into pieces and tips it), sky = how late it is below (0 = night, 1 = evening, 2 = noon), and if it has an upper level: tier = its top, wall = its sides.
// What moves on top of it, under it and around it (over, under, props, post, last, and deep = how thick it is) is in shove-moves.js.
const TAU = Math.PI * 2;
const dot = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
const loop = (c, x, y, r, w, s, a = 0, b = TAU) => { c.beginPath(); c.arc(x, y, r, a, b); c.lineWidth = w; c.strokeStyle = s; c.stroke(); };
const line = (c, L, w, s) => { c.beginPath(); L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.strokeStyle = s; c.stroke(); };
const path = (c, q, f) => { c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = f; c.fill(); };
const box = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
const at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
const field = (c, W, f) => { const X = W.R * 1.2; c.fillStyle = f; c.fillRect(-X, -X, X * 2, X * 2); };
export const rub = (p) => { const X = p.poly.map((q) => q[0]), Y = p.poly.map((q) => q[1]), x = Math.min(...X), y = Math.min(...Y); return [x, y, Math.max(...X) - x, Math.max(...Y) - y]; };
export const edge = (W) => { const B = W.pieces.map(rub); return [Math.max(...B.map((b) => b[0] + b[2])), Math.max(...B.map((b) => b[1] + b[3]))]; };
const wedges = (c, W, n, f, r0 = 0) => { for (let i = 0; i < n; i += 2) { const a = i * TAU / n, b = (i + 1) * TAU / n; c.beginPath(); c.arc(0, 0, W.R * 1.15, a, b); if (r0) c.arc(0, 0, r0, b, a, true); else c.lineTo(0, 0); c.closePath(); c.fillStyle = f; c.fill(); } };
const some = (n, R, r, f) => { for (let i = 0; i < n; i++) f(...at(r() * TAU, Math.sqrt(r()) * R), i); };

const TONE = {
  cream: { flat: '#FCF5E8', soft: '#F3E8D4', line: '#DFCDB0', side: ['#F0E0C6', '#B99F7E'] },
  butter: { flat: '#FDF2CB', soft: '#F6E6B0', line: '#E0C97E', side: ['#F1DC9A', '#B79A55'] },
  mint: { flat: '#DFF4EA', soft: '#CDEADC', line: '#9FD0B9', side: ['#B6DECB', '#6FA48D'] },
  sky: { flat: '#DDEEFC', soft: '#CAE2F8', line: '#9CC4EC', side: ['#B5D5F4', '#6C97CE'] },
  peri: { flat: '#DCE0FC', soft: '#CCD2F9', line: '#A3ACEF', side: ['#B4BCF5', '#737DD6'] },
  lilac: { flat: '#ECE4FD', soft: '#DFD3FA', line: '#BEA9EE', side: ['#CDBBF5', '#8F78CF'] },
  pearl: { flat: '#F3F3FA', soft: '#E4E5F2', line: '#BFC2DC', side: ['#D9DAEC', '#8E92BD'] },
  ink: { flat: '#3E4387', soft: '#353A78', line: '#666CB8', side: ['#4B50A0', '#23275F'] }
};
const on = (tone, paint, more) => Object.assign({ tone, side: TONE[tone].side, wall: TONE[tone].side, seam: `${TONE[tone].line}99`, sky: 1, paint(c, W, r) { const T = TONE[tone]; field(c, W, T.flat); if (paint) paint(c, W, T, r); } }, more);
const checks = (n) => (c, W, T) => W.pieces.forEach((p, i) => { if (((i % n) + Math.floor(i / n)) % 2) { const [x, y, w, h] = rub(p); c.fillStyle = T.soft; c.fillRect(x, y, w, h); } });
const tiles = (s) => (c, W, T) => { const X = W.R * 1.15; c.fillStyle = T.soft; for (let i = -Math.ceil(X / s); i < X / s; i++) for (let j = -Math.ceil(X / s); j < X / s; j++) if ((i + j) & 1) c.fillRect(i * s, j * s, s, s); };
const ring = (q, w = 1.2, tint = 'line') => (c, W, T) => loop(c, 0, 0, W.R * q, w, T[tint]);

export const FLOORS = {
  pizza: on('cream', (c, W, T) => wedges(c, W, 16, T.soft)),
  choco: on('peri', checks(7)),
  donut: on('lilac', ring(.72, 9, 'soft')),
  lazy: on('mint', (c, W, T) => { wedges(c, W, 12, T.soft, W.R * .34); loop(c, 0, 0, W.R * .34, 1.2, T.line); }),
  clock: on('pearl', (c, W, T) => { for (let i = 0; i < 12; i++) line(c, [at(i * TAU / 12, W.R * (i % 3 ? .87 : .8)), at(i * TAU / 12, W.R * .94)], i % 3 ? 1.1 : 2, i % 3 ? T.line : '#8E94C8'); }),
  tray: on('sky', (c, W, T) => { dot(c, 0, 0, W.R * .84, T.soft); loop(c, 0, 0, W.R * .84, .9, T.line); }),
  banig: on('butter', (c, W, T) => { tiles(5.2)(c, W, T); const [X, Y] = edge(W); c.lineWidth = 1.4; c.strokeStyle = T.line; c.strokeRect(-X + 4, -Y + 4, X * 2 - 8, Y * 2 - 8); }, { deep: 1.6 }),
  cake: on('lilac', ring(.9), { deep: 11 }),
  drum: on('butter', (c, W, T) => { loop(c, 0, 0, W.R * .93, 3, T.soft); loop(c, 0, 0, W.R * .5, 1.4, T.line); }),
  popcorn: on('pearl', (c, W, T) => [.3, .6, .9].forEach((q) => loop(c, 0, 0, W.R * q, 5, T.soft)), { sky: 0 }),
  // Puffy, like the ones you float on.
  flan: on('sky', (c, W, T) => { const R = W.R; for (let x = -R; x < R; x += 10) { c.fillStyle = T.soft; c.fillRect(x, -R * 1.1, 5, R * 2.2); } loop(c, 0, 0, R * .95, 4, T.flat); loop(c, 0, 0, R * .88, .9, T.line); }, { sky: 2, deep: 9 }),
  piano: on('pearl', (c, W, T) => { const L = [...W.pieces].sort((a, b) => a.x - b.x); L.forEach((p, i) => { const [x, y, w] = rub(p); if (![0, 1, 3, 4, 5].includes(i % 7) || i === L.length - 1) return; const k = W.k; box(c, x + w - 2 * k, y - 1, 4 * k, 20 * k, .9, '#565CA8'); }); }, { seam: '#A9ADD0' }),
  checkout: on('peri', (c, W, T) => { const [X, Y] = edge(W); [-Y, Y - 2].forEach((y) => { c.fillStyle = T.soft; c.fillRect(-X, y, X * 2, 2); }); }),
  billiard: on('mint', (c, W, T) => { const [X, Y] = edge(W), b = 3.1; c.lineWidth = b * 2; c.strokeStyle = '#8FC4AC'; c.strokeRect(-X, -Y, X * 2, Y * 2); [-1, 0, 1].forEach((a) => [-1, 1].forEach((d) => dot(c, a * (X - 3.4), d * (Y - 3.1), 3.1, '#2B2F6B'))); line(c, [[-X * .5, -Y + b], [-X * .5, Y - b]], .6, T.line); }),
  ice: on('sky', (c, W, T) => { c.lineCap = 'round'; [[-.5, -.3, 15], [-.38, -.24, 8], [.2, .34, 17], [.34, .4, 9], [.3, -.5, 11]].forEach(([u, v, l]) => line(c, [[u * W.R, v * W.R], [u * W.R + l, v * W.R - l * .62]], 1.5, '#F5FBFF')); loop(c, 0, 0, W.R * .95, 1.6, '#F5FBFF'); }),
  sink: on('pearl', (c, W, T) => { [.45, .68, .9].forEach((q) => loop(c, 0, 0, W.R * q, .9, T.soft)); loop(c, 0, 0, 7.5 * W.k + 1.6, 2, T.line); }, { sky: 0 }),
  pancake: on('mint', ring(.9), { sky: 2 }),
  mooncake: on('pearl', (c, W, T) => [[-.5, -.35, 7.5], [.42, -.5, 5], [.55, .3, 8], [-.3, .5, 5.5], [-.72, .2, 3.6], [.05, -.1, 3.4], [.12, .72, 3.4]].forEach(([u, v, q]) => { dot(c, u * W.R, v * W.R, q, T.soft); loop(c, u * W.R, v * W.R, q, .8, T.line, 2.6, 5.4); }), { sky: 0, stars: 1, deep: 9 }),
  chess: on('pearl', (c, W) => W.pieces.forEach((p, i) => { if (((i % 8) + Math.floor(i / 8)) % 2) { const [x, y, w, h] = rub(p); c.fillStyle = '#A8AFEA'; c.fillRect(x, y, w, h); } })),
  sandbar: on('butter', (c, W, T) => { dot(c, 0, 0, 27.5 * W.k, '#FFF8E0'); loop(c, 0, 0, 27.5 * W.k, .8, T.line); }, { sky: 2, deep: 5 }),
  banca: on('cream', (c, W, T) => { const R = W.R; for (let y = -R; y < R; y += 9) { c.fillStyle = T.soft; c.fillRect(-R * 1.1, y, R * 2.2, 4.5); } c.beginPath(); for (const s of [-1, 1]) for (let i = 0; i <= 40; i++) { const x = s * (-44 + i * 2.2), y = -s * 24 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 45, 2.4)), .62); c.lineTo(x * W.k * .975, y * W.k * .975); } c.closePath(); c.lineWidth = 2; c.strokeStyle = '#9FB0EE'; c.stroke(); }, { sky: 2, deep: 8 }),
  jeepney: on('sky', (c, W) => { const [X, Y] = edge(W); c.globalAlpha = .55; [[-.5, .2], [-.22, .07], [.4, .24]].forEach(([u, w]) => path(c, [[X * u, -Y], [X * (u + w), -Y], [X * (u + w - .3), Y], [X * (u - .3), Y]], '#F1F8FF')); c.globalAlpha = 1; }, { deep: 9 }),
  carousel: on('lilac', (c, W, T) => { wedges(c, W, 16, T.soft); loop(c, 0, 0, 27 * W.k, 1.2, T.line); }, { deep: 8.5 }),
  pinball: on('peri', (c, W, T) => { const k = W.k; c.beginPath(); c.ellipse(0, 0, 29 * k, 20 * k, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = T.soft; c.stroke(); }, { sky: 0 }),
  sushi: on('peri', (c, W, T) => { const [X] = edge(W); c.fillStyle = '#F6F4FF'; c.fillRect(-X, -1.5, X * 2, 3); c.fillStyle = T.line; c.fillRect(-X, 1.5, X * 2, .5); }),
  train: on('mint', (c, W) => { const [, Y] = edge(W); W.tracks.forEach((x) => { c.fillStyle = '#F4F8EE'; c.fillRect(x - 4, -Y, 8, Y * 2); for (let y = -Y; y < Y; y += 4.2) box(c, x - 3.2, y + .6, 6.4, 1.3, .4, '#CDD5E6'); [-2.1, 2.1].forEach((o) => { c.fillStyle = '#7C86C4'; c.fillRect(x + o - .45, -Y, .9, Y * 2); }); }); }, { deep: 3 }),
  rice: on('cream', (c, W, T) => W.vents.forEach((v) => { dot(c, v.x, v.y, 4.2, T.soft); dot(c, v.x, v.y, 3.2, T.line); c.lineCap = 'round'; [-1.3, 0, 1.3].forEach((d) => line(c, [[v.x - (d ? 1.3 : 2), v.y + d], [v.x + (d ? 1.3 : 2), v.y + d]], .6, '#8A7AB0')); }), { deep: 9 }),
  kite: on('sky', (c, W, T) => { const X = 37 * W.k * 1.18 * 1.1, Y = 37 * W.k * .96 * 1.1; path(c, [[0, 0], [0, -Y], [X, 0]], T.soft); path(c, [[0, 0], [0, Y], [-X, 0]], T.soft); line(c, [[0, -Y], [0, Y]], 1.1, '#F8FCFF'); line(c, [[-X, 0], [X, 0]], 1.1, '#F8FCFF'); }, { sky: 2, deep: 1.8 }),
  fridge: on('pearl', null, { deep: 6 }),
  vinyl: on('ink', (c, W, T) => { const R = W.R; for (let q = R * .45; q < R * .97; q += 5) loop(c, 0, 0, q, .5, '#565CA8'); dot(c, 0, 0, R * .32, '#DFD3FA'); c.beginPath(); c.arc(0, 0, R * .32, 0, Math.PI); c.fillStyle = '#BEA9EE'; c.fill(); dot(c, 0, 0, 1.6, T.flat); }, { sky: 2, deep: 3 }),
  washer: on('pearl', (c, W, T) => { const R = W.R; for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3 + .3); box(c, R * .16, -3.4, R * .76, 6.8, 3.4, T.soft); box(c, R * .16, -3.4, R * .76, 1.2, .6, '#FFFFFF'); c.restore(); } dot(c, 0, 0, R * .15, T.line); dot(c, 0, 0, R * .11, T.flat); }, { deep: 9 }),
  brownout: on('butter', (c, W, T) => { c.save(); c.scale(1.1, .92); loop(c, 0, 0, W.R * .88, 1.3, T.line); c.restore(); }, { sky: 0, deep: 6 }),
  eggs: on('mint', (c, W, T) => [-1, 1].forEach((s) => loop(c, s * 20.5 * W.k, 0, 15.5 * W.k, 4, T.soft)), { sky: 0, deep: 4 }),
  // Five points, five tones, so you see which one is going out.
  parol: on('pearl', (c, W) => { const C = ['lilac', 'butter', 'sky', 'mint', 'peri']; W.pieces.forEach((p, i) => path(c, p.poly, i < 10 ? TONE[C[i >> 1]].soft : TONE.pearl.flat)); }, { sky: 0, deep: 4, seam: '#FFFFFFCC' }),
  sungka: on('cream', (c, W, T) => W.holes.forEach((h) => { dot(c, h.x, h.y, h.r + 2, T.soft); loop(c, h.x, h.y, h.r + 1, 1.6, T.line); }), { deep: 9 }),
  trampoline: on('sky', (c, W) => { const R = W.R; dot(c, 0, 0, R * .8, '#A9B6F0'); loop(c, 0, 0, R * .8, 1.4, '#F5FBFF'); loop(c, 0, 0, R * .4, 1, '#C3CCF7'); }, { sky: 2, deep: 5 }),
  halohalo: on('cream', (c, W, T) => { W.scoops.forEach((p) => { if (p.ube) { dot(c, p.x, p.y, p.r, '#9A7BE0'); dot(c, p.x, p.y, p.r * .8, '#AC90EA'); } else { dot(c, p.x, p.y, p.r, '#9CCDF6'); dot(c, p.x, p.y, p.r * .86, '#BFE2FC'); c.lineCap = 'round'; line(c, [[p.x - 3.5, p.y + 1.5], [p.x + 1.5, p.y - 2]], 1.1, '#FFFFFF'); line(c, [[p.x, p.y + 3], [p.x + 3, p.y + .9]], 1.1, '#FFFFFF'); } }); void T; }, { deep: 9 }),
  court: on('butter', (c, W) => { const [X, Y] = edge(W), k = W.k, s = '#FFFDF4'; [-1, 1].forEach((d) => loop(c, d * (X - 2 * k), 0, 19 * k, 1.3, s)); loop(c, 0, 0, 7.5 * k, 1.3, s); line(c, [[0, -Y], [0, Y]], 1.3, s); }, { deep: 6 }),
  treadmill: on('peri', (c, W) => { const [X, Y] = edge(W); [-X, X - 3].forEach((x) => { c.fillStyle = '#F6F4FF'; c.fillRect(x, -Y, 3, Y * 2); }); }, { deep: 7 }),
  mayon: on('mint', (c, W, T) => { const R = W.R; [[.78, T.soft], [.56, '#BCE1CF'], [.34, '#AAD6C1']].forEach(([q, f]) => dot(c, 0, 0, R * q, f)); dot(c, 0, 0, 6.6, '#8D78C4'); dot(c, 0, 0, 5, '#FF8FA6'); }, { sky: 2, deep: 11 }),
  wedding: on('lilac', ring(.9), { deep: 9, wall: ['#FFFDF6', '#DCCBA8'], tier(c, W) { const R = 17.5 * W.k; dot(c, 0, 0, R + 1, TONE.cream.flat); loop(c, 0, 0, R * .9, 1, TONE.cream.line); } }),
  doubledeck: on('sky', (c, W, T) => { const [X] = edge(W); void T; [-1, 1].forEach((s) => box(c, s * (X - 7.5) - 4, -9.5, 8, 19, 3.4, '#F8FCFF')); }, { sky: 0, stars: 1, deep: 8, wall: ['#F1E9FF', '#9A84D6'], tier(c, W) { const x = 19 * W.k, y = 11.5 * W.k, T = TONE.lilac; box(c, -x, -y, x * 2, y * 2, 1, T.flat); [-1, 1].forEach((s) => box(c, s * (x - 5) - 2.8, -5.6, 5.6, 11.2, 2.4, '#FFFFFF')); } }),
  topload: on('pearl', (c, W) => { const [X, Y] = edge(W); [-Y + 3, Y - 3].forEach((y) => { c.fillStyle = '#B9C1F4'; c.fillRect(-X, y - 1.2, X * 2, 2.4); }); }, { deep: 10, wall: ['#FFF8E4', '#CDB27A'], tier(c, W) { const x = 22 * W.k, y = 9 * W.k, T = TONE.butter; box(c, -x, -y, x * 2, y * 2, .6, T.flat); for (let i = -x + 3; i < x; i += 6) { c.fillStyle = T.soft; c.fillRect(i, -y, 3, y * 2); } } }),
  seesaw: on('mint', (c, W, T) => { const [X, Y] = edge(W); [-1, 1].forEach((s) => { c.fillStyle = '#FBE9AE'; c.fillRect(s * (X - 5) - 5, -Y, 10, Y * 2); }); line(c, [[0, -Y], [0, Y]], 1.3, T.line); }, { deep: 5 })
};
// The top of a place, on its own canvas. q = dots per floor unit.
export function paintTop(W, q, r) { const c = document.createElement('canvas'), n = Math.ceil((W.R + 1.5) * 2 * q); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); x.scale(q, q); FLOORS[W.map].paint(x, W, r); return c; }

/* ---------- what's far below ---------- */
// The colors of the game's own card on the home page (--card in theme.css), at three times of the day, with one soft light in the middle. That's all: nothing down there is worth a look while you're fighting.
const SKY = [['#2B2F80', '#3F45B0', '#5259CC'], ['#3F45B0', '#575ED2', '#757CE6'], ['#5058C8', '#737AE6', '#9AA1F5']];
export function paintBack(W, w, h, r) {
  const c = document.createElement('canvas'), F = FLOORS[W.map]; c.width = w; c.height = h; const x = c.getContext('2d'), u = Math.max(w, h), g = x.createLinearGradient(0, 0, 0, h); SKY[F.sky].forEach((s, i) => g.addColorStop(i / 2, s)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (F.stars) some(46, u * .6, r, (a, b, i) => dot(x, w / 2 + a, h / 2 + b, u * (.0008 + r() * .0012), i % 4 ? 'rgba(255,255,255,.5)' : 'rgba(255,233,168,.7)'));
  [.5, .36].forEach((q) => { x.beginPath(); x.ellipse(w / 2, h * .53, u * q, u * q * .66, 0, 0, TAU); x.fillStyle = 'rgba(255,255,255,.035)'; x.fill(); });
  const s = x.createRadialGradient(w / 2, h * .5, Math.min(w, h) * .2, w / 2, h * .5, u * .68); s.addColorStop(0, 'rgba(35,38,110,.22)'); s.addColorStop(.55, 'rgba(35,38,110,.05)'); s.addColorStop(1, 'rgba(35,38,110,.34)'); x.fillStyle = s; x.fillRect(0, 0, w, h); return c;
}
