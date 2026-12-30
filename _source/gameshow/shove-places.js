// The places of Shove: sixteen giant things from around the house, with toys fighting on top. This file has their shapes, the order they fall apart in, and what each one does to you.
// Everything here follows from the round's number (seed) and the time, so the device that leads and every phone work out the same thing without telling each other. How they look is in shove-paint.js.
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// The same row of numbers for everybody who starts from the same seed.
export const dice = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---------- shapes ---------- */
// A piece is { poly, x, y (its middle), o (when it goes: 0 = first, 1 = last), keep (it's the last bit left) }. Everything fits in a circle of about 40.
const piece = (poly, o, keep) => { const n = poly.length; return { poly, x: poly.reduce((s, p) => s + p[0], 0) / n, y: poly.reduce((s, p) => s + p[1], 0) / n, o, keep: !!keep }; };
const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [Math.cos(t) * r, Math.sin(t) * r]; });
function ring(r0, r1, n, turn, o) { return Array.from({ length: n }, (_, i) => { const a = (i + turn) * TAU / n, b = a + TAU / n, k = Math.max(3, Math.round(60 / n)); return piece([...arc(r1, a, b, k), ...(r0 ? arc(r0, a, b, k).reverse() : [])], o(i)); }); }
const disc = (r) => piece(arc(r, 0, TAU, 48).slice(0, -1), 1, true);
// cols by rows blocks. o(i, j, d) = when each goes, d = how far out it is (0 in the middle, 1 in the corner).
function blocks(cols, rows, w, h, o, keep) { const L = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i - cols / 2) * w, y = (j - rows / 2) * h, u = cols > 1 ? Math.abs(i - (cols - 1) / 2) / ((cols - 1) / 2) : 0, v = rows > 1 ? Math.abs(j - (rows - 1) / 2) / ((rows - 1) / 2) : 0, d = Math.max(u, v); L.push(piece([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o(i, j, d), keep(i, j))); } return L; }
// Two rings round a middle, the outer one first. Most round things fall apart like this.
const cake = (R, n0 = 10, n1 = 7, core = 14, mid = 27) => (r) => [...ring(mid, R, n0, .5, () => r() * .5), ...ring(core, mid, n1, 0, () => .56 + r() * .4), disc(core)];

/* ---------- the places ---------- */
// calm = good for the first round. say = the twist, in one line. what it does: see makePlace below.
export const PLACES = {
  pizza: { name: 'Pizza', say: 'Somebody’s eating it, slice by slice.', calm: 1, cut: (r) => [...ring(0, 40, 8, 0, () => r() * .92)].flatMap((p, i) => { const a = i * TAU / 8, b = a + TAU / 8, o = p.o * .55; return [piece([...arc(40, a, b, 4), ...arc(25, a, b, 4).reverse()], o), piece([...arc(25, a, b, 3), ...arc(12, a, b, 3).reverse()], .5 + p.o * .5)]; }).concat(disc(12)) },
  choco: { name: 'Chocolate bar', say: 'It snaps off square by square.', calm: 1, cut: (r) => blocks(7, 5, 11, 11.6, (i, j, d) => clamp((1 - d) * .55 + r() * .42, 0, .98), (i, j) => i === 3 && j === 2) },
  donut: { name: 'Donut', say: 'Mind the hole in the middle.', calm: 1, cut: (r) => { const s = Math.floor(r() * 10); return [...ring(26, 40, 10, 0, () => r() * .5), ...ring(11, 26, 10, 0, (i) => .55 + r() * .4)].map((p, i) => (i >= 10 && [0, 1, 2].includes((i - 10 - s + 10) % 10) ? Object.assign(p, { o: 1, keep: true }) : p)); } },
  lazy: { name: 'Lazy Susan', say: 'It spins, and then it spins the other way.', spin: .42, cut: cake(40) },
  clock: { name: 'Wall clock', say: 'The big hand moves on every few seconds. Don’t be near it.', hand: 1, cut: cake(40, 12, 6) },
  tray: { name: 'Waiter’s tray', say: 'It tips to the side with the most people.', tip: 1, cut: cake(40, 9, 6, 15) },
  banig: { name: 'Banig', say: 'The electric fan turns. Hold on when it’s your turn.', fan: 1, cut: (r) => blocks(6, 5, 12.6, 11.8, (i, j, d) => clamp((1 - d) * .55 + r() * .42, 0, .98), (i, j) => (i === 2 || i === 3) && j === 2) },
  cake: { name: 'Birthday cake', say: 'You bounce off the candles.', posts: 1, cut: cake(40, 10, 6, 15) },
  drum: { name: 'Fiesta drum', say: 'Every beat throws everybody off their feet.', beat: 1, cut: cake(39, 9, 7) },
  popcorn: { name: 'Popcorn pan', say: 'Get off the spots that glow. They pop.', pops: 1, cut: cake(40, 10, 7) },
  flan: { name: 'Leche flan', say: 'It’s jelly. Everybody flies twice as far.', bouncy: 1.42, calm: 1, cut: cake(41, 8, 6, 16, 29) },
  piano: { name: 'Piano', say: 'It plays by itself, and keys that light up drop.', keys: 1, cut: (r) => blocks(12, 1, 6.9, 48, (i) => [0, .1, .28, .5, .74, 1][Math.min(i, 11 - i)] * .9 + r() * .1, (i) => i === 5 || i === 6) },
  checkout: { name: 'Checkout counter', say: 'The belt takes you to the edge. Then it turns around.', belt: 1, cut: (r) => blocks(7, 3, 11.6, 16, (i, j, d) => clamp((1 - d) * .6 + r() * .36, 0, .98), (i, j) => i === 3 && j === 1) },
  billiard: { name: 'Pool table', say: 'Look out for the balls. They don’t stop for you.', balls: 1, cut: (r) => blocks(6, 4, 13.4, 13, (i, j, d) => clamp((1 - d) * .55 + r() * .42, 0, .98), (i, j) => (i === 2 || i === 3) && (j === 1 || j === 2)) },
  ice: { name: 'Ice block', say: 'It’s melting, and nobody can stop.', ice: 1, cut: cake(40, 11, 8, 14, 28) },
  sink: { name: 'Kitchen sink', say: 'The plug is out. The drain pulls you in.', drain: 7.5, cut: (r) => { const s = Math.floor(r() * 9); return [...ring(27, 42, 10, .3, () => r() * .5), ...ring(7.5, 27, 9, 0, () => .55 + r() * .4)].map((p, i) => (i >= 10 && [0, 1, 2].includes((i - 10 - s + 9) % 9) ? Object.assign(p, { o: 1, keep: true }) : p)); } }
};
export const placeOf = (m) => PLACES[m] || PLACES.pizza;

/* ---------- one of them, in a round ---------- */
const GRID = 240, STEP = .5, HALF = GRID * STEP / 2;
// How much bigger it is for more people. Two teams of three have a small one, two of ten a big one.
export const sizeFor = (n) => clamp(.79 + n * .015, .85, 1.09);
export function makePlace({ map, seed, n, T }) {
  const P = placeOf(map), r = dice(seed * 7 + 3), k = sizeFor(n), raw = P.cut(r).map((p) => ({ poly: p.poly.map(([x, y]) => [x * k, y * k]), x: p.x * k, y: p.y * k, o: p.o, keep: p.keep }));
  // They go one at a time, in the order of o, at an even pace. The last bit cracks at the very end.
  const L = raw.filter((p) => !p.keep).sort((a, b) => a.o - b.o), from = T.calmSeconds, to = T.coreSeconds; L.forEach((p, i) => { p.at = from + (to - from) * Math.pow(i / Math.max(1, L.length - 1), .86); }); raw.filter((p) => p.keep).forEach((p, i) => { p.at = T.lastSeconds; });
  const pieces = raw; pieces.forEach((p, i) => { p.i = i; });
  const grid = new Uint8Array(GRID * GRID), inside = (q, x, y) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
  pieces.forEach((p) => { const X = p.poly.map((q) => q[0]), Y = p.poly.map((q) => q[1]), a = (v) => clamp(Math.floor((v + HALF) / STEP), 0, GRID - 1); for (let j = a(Math.min(...Y)); j <= a(Math.max(...Y)); j++) for (let i = a(Math.min(...X)); i <= a(Math.max(...X)); i++) if (inside(p.poly, (i + .5) * STEP - HALF, (j + .5) * STEP - HALF)) grid[j * GRID + i] = p.i + 1; });
  const R = Math.max(...pieces.flatMap((p) => p.poly.map((q) => Math.hypot(...q))));

  /* what the place does, all by the clock */
  // Lazy Susan: how far it has turned. It slows down, stops, and goes the other way.
  const spinAt = (t) => (P.spin && t > 0 ? P.spin * 9 / TAU * 2 * (1 - Math.cos(t * TAU / 18)) : 0), turnAt = (t) => (P.spin && t > 0 ? P.spin * 2 * Math.sin(t * TAU / 18) : 0);
  // The clock's hand: it waits, trembles, and jumps on.
  const EVERY = 2.4, JUMP = .3, HOP = TAU / 12 * 1.5, hand0 = Math.floor(r() * 12) * TAU / 12;
  const handAt = (t) => { if (!P.hand) return null; const u = Math.max(0, t), i = Math.floor(u / EVERY), f = u - i * EVERY, w = clamp((f - EVERY + JUMP) / JUMP, 0, 1), s = w * w * (3 - 2 * w); return { a: hand0 + (i + s) * HOP, w: w > 0 && w < 1 && t > 0 ? HOP * 6 * w * (1 - w) / JUMP : 0, soon: f > EVERY - JUMP - .55 ? 1 : 0, long: R * .97, half: 1.5 }; };
  // The fan goes round the mat. It blows in a wide cone, and never harder than you can walk.
  const fan0 = r() * TAU, fanAt = (t) => (P.fan ? { a: fan0 + Math.sin(t * .23) * 2.6, on: t > 0 ? 1 : 0 } : null);
  const windAt = (x, y, t) => { const f = fanAt(t); if (!f || !f.on) return null; const fx = Math.cos(f.a) * (R + 9), fy = Math.sin(f.a) * (R + 9), dx = x - fx, dy = y - fy, d = Math.hypot(dx, dy) || 1, c = -(dx * Math.cos(f.a) + dy * Math.sin(f.a)) / d; if (c < .86) return null; const g = clamp((c - .86) * 12, 0, 1) * 12; return [dx / d * g, dy / d * g]; };
  // The drum: when the next beat lands, and where.
  const BEAT = 5.2, beats = Array.from({ length: 24 }, (_, i) => { const a = r() * TAU, d = r() * 9 * k; return { t: 4 + i * BEAT * (i > 6 ? .82 : 1) - (i > 6 ? 6 * BEAT * -.18 : 0), x: Math.cos(a) * d, y: Math.sin(a) * d }; });
  // The pan: kernels that glow and then pop, more and more of them.
  const pops = []; if (P.pops) for (let t = 3; t < 90; t += Math.max(.42, 1.35 - t * .016)) { const a = r() * TAU, d = Math.sqrt(r()) * R * clamp(1 - t / 130, .4, .92); pops.push({ t, x: Math.cos(a) * d, y: Math.sin(a) * d, r: 6.4 }); }
  // The piano plays: two or three keys that aren't next to each other.
  const tunes = []; if (P.keys) for (let t = 5, i = 0; t < 90; t += 3.6, i++) { const a = Math.floor(r() * 12), b = (a + 3 + Math.floor(r() * 3)) % 12, c = (b + 3 + Math.floor(r() * 2)) % 12; tunes.push({ t, L: i % 2 ? [a, b, c] : [a, b] }); }
  const keyAt = (i, t) => { for (const q of tunes) if (t > q.t - 1.15 && t < q.t + 1.7 && q.L.includes(i)) return t < q.t ? { soon: (t - q.t + 1.15) / 1.15 } : { down: 1, d: Math.min(1, (t - q.t) * 5, (q.t + 1.7 - t) * 4) }; return null; };
  // The belt runs one way for a while, and back. The first time is short, and starts toward either side, so it's fair.
  const first = Math.imul(seed, 2654435761) >>> 13 & 1 ? 1 : -1, beltWay = (t) => ((t + 3.5) % 14 < 7 ? first : -first), beltAt = (t) => { if (!P.belt || t <= 0) return 0; const s = beltWay(t), f = (t + 3.5) % 7; return s * clamp(f * 1.4, 0, 1) * clamp((7 - f) * 1.4, 0, 1) * 9.5; }, beltGone = (t) => { let s = 0; for (let u = 0; u < Math.max(0, t); u += .05) s += beltAt(u) * .05; return s; };
  // The balls roll right across, from any side.
  const balls = []; if (P.balls) for (let t = 4, i = 0; t < 90; t += Math.max(1.5, 3.4 - t * .03), i++) { const a = r() * TAU, off = (r() - .5) * R * .9, v = 30; balls.push({ t, a, x: -Math.cos(a) * (R + 12) - Math.sin(a) * off, y: -Math.sin(a) * (R + 12) + Math.cos(a) * off, v, n: i % 7, far: (R + 12) * 2 }); }
  const ballsAt = (t) => balls.filter((b) => t > b.t - 1.1 && t < b.t + b.far / b.v).map((b) => { const d = Math.max(0, t - b.t) * b.v; return { x: b.x + Math.cos(b.a) * d, y: b.y + Math.sin(b.a) * d, vx: Math.cos(b.a) * b.v, vy: Math.sin(b.a) * b.v, r: 4.3, n: b.n, d, soon: t < b.t, id: b.t, a: b.a }; });
  const posts = P.posts ? [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + .5) * 20.5, Math.sin(i * TAU / 6 + .5) * 20.5]), ...Array.from({ length: 5 }, (_, i) => [Math.cos(i * TAU / 5) * 33, Math.sin(i * TAU / 5) * 33])].map(([x, y]) => ({ x: x * k, y: y * k, r: 1.7 })) : [];

  /* the floor */
  // From the room to the thing itself, which may have turned.
  const inn = (x, y, t) => { const a = -spinAt(t); if (!a) return [x, y]; const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
  const at = (x, y, t) => { const [u, v] = inn(x, y, t), i = Math.floor((u + HALF) / STEP), j = Math.floor((v + HALF) / STEP); return i < 0 || j < 0 || i >= GRID || j >= GRID ? null : pieces[grid[j * GRID + i] - 1] || null; };
  const gone = (p, t) => t >= p.at, soon = (p, t) => t < p.at && t > p.at - T.warnSeconds;
  const solid = (x, y, t) => { const p = at(x, y, t); if (!p || gone(p, t)) return false; if (P.keys) { const q = keyAt(p.i, t); if (q && q.down && q.d > .5) return false; } return true; };
  // The nearest bit of floor to somebody who's just over the edge: [x, y, out x, out y], or null.
  function ledge(x, y, t, far) { let best = null, d = far; for (let i = 0; i < 28; i++) { const a = i * TAU / 28, c = Math.cos(a), s = Math.sin(a); for (let q = .4; q < d; q += .4) if (solid(x + c * q, y + s * q, t)) { d = q; best = [x + c * q, y + s * q, -c, -s]; break; } } return best; }
  // A good place to land: somewhere solid that stays for a while, near the middle.
  function landing(t, rnd = Math.random) { const L = pieces.filter((p) => p.at > t + 4); const S = (L.length ? L : pieces.filter((p) => !gone(p, t))).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)).slice(0, 5), p = S[Math.floor(rnd() * S.length)]; if (!p) return [0, 0]; const a = spinAt(t), c = Math.cos(a), s = Math.sin(a); return [p.x * c - p.y * s, p.x * s + p.y * c]; }
  // How far out there's still a floor. The saucers fly just outside of it and the camera comes closer, so both follow it slowly.
  const slow = (of) => { const L0 = Array.from({ length: 81 }, (_, i) => { let m = 12; pieces.forEach((p) => { if (!gone(p, i)) p.poly.forEach((q) => { m = Math.max(m, of(q)); }); }); return m; }), L = L0.map((_, i) => { let s = 0; for (let j = -4; j <= 0; j++) s += L0[clamp(i + j, 0, 80)]; return s / 5; }); return (t) => { const u = clamp(t, 0, 79.9), i = Math.floor(u); return L[i] + (L[i + 1] - L[i]) * (u - i); }; };
  const wideAt = slow((q) => (P.spin ? Math.hypot(...q) : Math.abs(q[0]))), deepAt = slow((q) => (P.spin ? Math.hypot(...q) : Math.abs(q[1])));
  return { P, map, k, R, wideAt, deepAt, pieces, posts, at, gone, soon, solid, ledge, landing, inn, spinAt, turnAt, handAt, fanAt, windAt, beats, pops, keyAt, beltAt, beltWay, beltGone, ballsAt, bouncy: P.bouncy || 1, ice: !!P.ice, drain: P.drain ? P.drain * k : 0 };
}
