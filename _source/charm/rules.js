// The game itself: two sides race to wake the creature in their half of the night sky. No page in here, so the computer can play it in the tests.
// A creature is made of lines between stars (creatures.js). Somebody points at a star, holds their thumb down and follows the line. When all lines are there, the creature wakes up and the round is won. If dawn comes first, the side with more of its creature wins.
// Any line can be started at both ends, so two people can meet in the middle. A golden line only moves while there's somebody at both ends.
// Now and then a star falls. Whoever points at it and taps has it, and their next tap throws it at the other side's drawing, where it breaks the lines it hits. A tap on a star that's on its way bursts it.
// With more people there's more than one creature to wake. Each one that wakes up flies over and breaks a few of the other side's lines. Once a round there's a surprise. Lengths are in screen heights, time in seconds.
import { pieces, CREATURES } from './creatures.js';
export const SIDES = ['Hocus', 'Pocus'];
export const R = {
  secs: 90, ready: 3.6, go: 3, least: 2, size: .3,                // how long until dawn, the moment before it with its countdown, how many a side has at least, and about how long a line is (in creatures)
  pace: [.42, .38, .3, .26], catch: .1, lose: .19, look: .1, near: .06, // how fast a light runs along a line at most (for 1 to 3, 4 to 6, 7 to 8 and 9 to 10 on a side), how close somebody has to point to take it, how far off they lose it, and how far ahead a quick hand may be: the light remembers the way and catches up
  need: [1, 2, 3], breath: 3,                                     // how many creatures a side has to wake (up to 2, 6 and 10 on a side), and how many lines one breaks as it flies by
  gold: 6,                                                        // one line in so many needs two people
  top: .15, foot: .97, mid: .56, big: .57                         // the sky: how high, how low, where the middle of a creature is and how big it is
};
// Falling stars: seconds to the first one and between two (with few people and with many), how fast they fall, how close a tap has to be, how long a thrown one is on its way, how wide it breaks things, and how many lines at most.
export const F = { first: 7, every: [10, 5.5], fall: .11, catch: .1, fly: 1.1, wide: .17, most: 3 };
// The surprises. Each happens somewhere in the middle of a round: the sky turns, the two sides trade drawings, or it rains stars.
export const WILD = ['turn', 'trade', 'rain'], WHEN = [15, 24], TURN = { secs: 14, far: .5 };
// How good the computer is: how fast it traces and flies, how long it takes from line to line, how often it loses its line, how often it gets a star and how often it bursts one.
const BOT = { trace: .1, move: .5, rest: [.5, 1.5], slip: .16, star: .35, burst: .12 };
/** How tall somebody is when n are in. */
export const tall = (n) => Math.max(.066, Math.min(.112, .28 / Math.sqrt(Math.max(1, n))));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function makeGame({ rnd = Math.random, emit = () => {}, wide = 1.78 } = {}) {
  let phase = 'warm', t0 = 0, W = wide, seq = Object.keys(CREATURES), skies = [[], []], deck = [], count = [0, 0], need = 1, stars = [], starAt = 0, done = null, wild = '', wildAt = 0, turnT = -99, id = 0, now = 0, luck = 0, warmAt = [0, 0]; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), one = (L) => L[Math.floor(rnd() * L.length)], live = () => phase === 'warm' || phase === 'play';
  const list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side));
  const fresh = (side, bot) => ({ side, bot, on: true, x: W * (side ? .75 : .25), y: .6, down: false, grip: null, job: null, star: false, lines: 0, caught: 0, burst: 0, taps: 0, off: 0, rest: 0, seen: {}, slip: 0, aim: null });
  const sum = ({ lines, caught, burst, taps }) => ({ lines, caught, burst, taps }); // what somebody did counts for the whole match

  /* ---------- the sky ---------- */
  const size = () => (phase === 'warm' ? .72 : 1) * Math.min(R.big, (W / 2 - .05) / 1.44), middle = (s) => ({ x: W * (s ? .75 : .25), y: phase === 'warm' ? .7 : R.mid });
  const spin = () => { const k = (now - turnT) / TURN.secs; return k > 0 && k < 1 ? Math.sin(k * Math.PI * 2) * TURN.far : 0; };
  /** A place on a creature as a place on the screen. Side 1's looks the other way, so the two face each other. */
  function at(s, [a, b]) { const z = size(), m = middle(s), q = spin() * (s ? -1 : 1), X = (s ? -a : a) * z, Y = b * z, c = Math.cos(q), d = Math.sin(q); return { x: m.x + X * c - Y * d, y: m.y + X * d + Y * c }; }
  const along = (o, u) => { const n = o.L.length - 1, f = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = o.L[i], b = o.L[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  /** Where the light at one end of a line is now. */
  const head = (s, i, e) => { const o = skies[s][i]; return at(s, along(o, e ? 1 - o.b : o.a)); };
  const whoOf = (s) => seq[count[s] % seq.length];
  // The same lines and the same golden ones for both sides.
  function deal(s, k) {
    if (!deck[k]) { const A = pieces(seq[k % seq.length], R.size), golds = []; for (let g = 0; g < Math.round(A.length / R.gold); g++) { const L = A.map((o, i) => i).filter((i) => A[i].len > .2 && !golds.some((v) => Math.abs(v - i) < 3)); if (L.length) golds.push(one(L)); } deck[k] = A.map((o, i) => ({ L: o.L, len: o.len, gold: golds.includes(i), i })); }
    skies[s] = deck[k].map((o) => ({ ...o, a: 0, b: 0, by: ['', ''], done: false })); list(s).forEach((q) => { people[q].grip = people[q].job = null; });
  }
  function deals() { deck = []; count = [0, 0]; skies = [[], []]; warmAt = [0, 0]; const n = Math.max(list(0).length, list(1).length); need = phase === 'warm' ? 1 : R.need[n > 6 ? 2 : n > 2 ? 1 : 0]; [0, 1].forEach((v) => deal(v, 0)); }
  /** How much of a side's creature is there, 0 to 1. */
  const much = (s) => { let a = 0, b = 0; for (const o of skies[s]) { a += o.len * (o.done ? 1 : Math.min(1, o.a + o.b)); b += o.len; } return b && count[s] < need ? (count[s] + a / b) / need : count[s] ? 1 : 0; };
  const pace = (s) => { const n = list(s).length; return R.pace[n > 8 ? 3 : n > 6 ? 2 : n > 3 ? 1 : 0]; };
  /** The golden lines with somebody at only one end. */
  const lonely = (s) => skies[s].filter((o) => o.gold && !o.done && !o.by[0] !== !o.by[1]);
  // Nobody starts a second golden line while a friend waits at another one. Otherwise two people could wait for each other forever.
  const freeEnd = (s, i, e, pid) => { const o = skies[s][i]; return o && !o.done && (!o.by[e] || o.by[e] === pid) && (!o.gold || !!o.by[1 - e] || !lonely(s).some((v) => v !== o && !v.by.includes(pid))); };
  function gather(s) { const [o, ...L] = lonely(s); L.forEach((v) => { const pid = v.by[0] || v.by[1]; let_go(pid); people[pid].job = { i: skies[s].indexOf(o), e: o.by[0] ? 1 : 0 }; }); }
  /** What somebody should trace next: a free end close by, rather a line nobody's at, where it isn't crowded, and a golden one where a friend is waiting. */
  function choose(pid) {
    const p = people[pid], s = p.side, mates = list(s).filter((q) => q !== pid), spots = mates.filter((q) => people[q].job && skies[s][people[q].job.i]).map((q) => head(s, people[q].job.i, people[q].job.e)); let best = null, d = 99; skies[s].forEach((o, i) => { if (!o.done) for (const e of [0, 1]) { if (!freeEnd(s, i, e, pid)) continue; const other = o.by[1 - e], h = head(s, i, e); let z = dist(h, p); if (o.gold) z += other ? -.7 : .1; else if (other) z += .3; if (mates.some((q) => people[q].job && !people[q].grip && people[q].job.i === i && people[q].job.e === e)) z += .45; z += .11 * spots.filter((m) => dist(m, h) < .13).length; if (z < d) { d = z; best = { i, e }; } } }); return best;
  }
  function let_go(pid) { const p = people[pid], g = p.grip; if (!g) return; const o = skies[p.side][g.i]; if (o && o.by[g.e] === pid) o.by[g.e] = ''; p.grip = null; }
  function grab(pid, i, e) { const p = people[pid]; let_go(pid); skies[p.side][i].by[e] = pid; p.grip = { i, e, goal: 0, to: 0 }; p.job = { i, e }; emit({ type: 'grip', pid }); }
  function finished(s, o, t) { o.done = true; o.t = t; const L = o.by.filter(Boolean); L.forEach((q) => { people[q].lines++; people[q].grip = people[q].job = null; }); o.by = ['', '']; const m = at(s, along(o, .5)); emit({ type: 'line', side: s, pid: L[0] || '', two: L.length > 1, gold: o.gold, x: m.x, y: m.y }); if (skies[s].every((v) => v.done)) wake(s, t); }
  function smash(L, t) { L.forEach((o) => { o.by.forEach((q) => { if (q) { people[q].grip = null; people[q].job = null; } }); Object.assign(o, { a: 0, b: 0, by: ['', ''], done: false, broke: t }); }); }
  function wake(s, t) {
    const kind = whoOf(s); if (phase === 'warm') { warmAt[s] = t; emit({ type: 'awake', side: s, kind }); return; } count[s]++; emit({ type: 'awake', side: s, kind, last: count[s] >= need }); if (count[s] >= need) { finish(t, s); return; }
    const L = skies[1 - s].filter((o) => o.done), B = []; while (B.length < R.breath && L.length) B.push(...L.splice(Math.floor(rnd() * L.length), 1)); smash(B, t); deal(s, count[s]); if (B.length) emit({ type: 'blown', side: 1 - s, pieces: B.map((o) => o.i) });
  }
  function trace(pid, t, dt) {
    const p = people[pid], s = p.side; if (!p.down || p.star) { let_go(pid); return; }
    if (!p.grip) { let b = null, d = R.catch; skies[s].forEach((o, i) => { for (const e of [0, 1]) if (freeEnd(s, i, e, pid)) { const z = dist(head(s, i, e), p) - (p.job && p.job.i === i && p.job.e === e ? .025 : 0); if (z < d) { d = z; b = [i, e]; } } }); if (!b) return; grab(pid, ...b); }
    const { i, e } = p.grip, o = skies[s][i], z = size() * o.len, u = e ? o.b : o.a, h = head(s, i, e), w = at(s, along(o, e ? 1 - p.grip.goal : p.grip.goal)); if (Math.min(dist(h, p), dist(w, p)) > R.lose) { let_go(pid); emit({ type: 'slip', pid }); return; } if (o.gold && !(o.by[0] && o.by[1])) return;
    // The wand may be quicker than the light: how far it has come along the line is kept in goal, and the light runs after that, never faster than it may, and never back.
    const most = o.gold ? .5 : 1 - (e ? o.a : o.b), g = p.grip; g.goal = Math.max(g.goal, u); let d = R.near; for (let k = 0; k <= 10; k++) { const v = Math.min(1, g.goal + k * R.look / 10 / z), a = at(s, along(o, e ? 1 - v : v)), q = dist(a, p); if (q < d) { d = q; if (k) g.to = v; } } if (g.to > g.goal) g.goal = g.to;
    const to = Math.min(most, g.goal, u + pace(s) * dt / z); if (to > u) { p.ran = t; if (e) o.b = to; else o.a = to; } if (o.a + o.b > .995) finished(s, o, t);
  }

  /* ---------- falling stars ---------- */
  const near = (pid, far = F.catch) => { const p = people[pid]; return stars.filter((v) => (v.to === undefined || v.to === p.side) && dist(v, p) < far).sort((a, b) => dist(a, p) - dist(b, p))[0]; };
  /** What somebody can do now: s throw their star, c catch one, b burst one that's on its way, h hold on at a golden line until a friend comes, t trace, n put the thumb down, g go to a friend who waits at a golden line, f find the next star. With the friend's id. */
  function state(pid) {
    const p = people[pid]; if (!p) return ['f', '']; if (p.star) return ['s', '']; const v = near(pid), g = p.grip, j = p.job, o = j && skies[p.side][j.i]; if (v) return [v.to === undefined ? 'c' : 'b', '']; if (g) { const q = skies[p.side][g.i]; return [q.gold && !q.by[1 - g.e] ? 'h' : 't', q.by[1 - g.e] || '']; }
    if (!o || o.done) return ['f', '']; const mate = o.gold ? o.by[1 - j.e] : ''; return [dist(head(p.side, j.i, j.e), p) < R.catch ? 'n' : mate ? 'g' : 'f', mate];
  }
  function drop(t) { const x = W / 2 + span(-.5, .5) * W * .3; stars.push({ id: ++id, x, y: R.top, vx: (W / 2 - x) * .12 + span(-.03, .03), vy: F.fall, t, L: [] }); emit({ type: 'star' }); }
  function tapStar(pid, t, far) {
    const p = people[pid], v = near(pid, far); if (!v) return ''; stars.splice(stars.indexOf(v), 1); if (v.to !== undefined) { p.burst++; emit({ type: 'burst', pid, x: v.x, y: v.y }); return 'burst'; } if (p.star) { stars.push(v); return ''; } p.star = true; p.caught++; let_go(pid); emit({ type: 'got', pid, x: v.x, y: v.y }); return 'got';
  }
  // A star goes where they point, if that's on the other side's half. Otherwise to where there's most to break.
  function throwStar(pid, t, x, y) {
    const p = people[pid], s = 1 - p.side; p.star = false; if (x === undefined) { x = p.x; y = p.y; } if (s ? x < W / 2 + .05 : x > W / 2 - .05) { const L = skies[s].filter((o) => o.done || o.a + o.b > .2), m = L.length ? at(s, along(one(L), .5)) : middle(s); x = m.x; y = m.y; } stars.push({ id: ++id, x: p.x, y: p.y, fx: p.x, fy: p.y, tx: x, ty: clamp(y, R.top + .05, R.foot - .05), to: s, by: pid, t, L: [] }); emit({ type: 'throw', pid }); return 'throw';
  }
  function crash(v, t) {
    const s = v.to, L = skies[s].filter((o) => o.done || o.a + o.b > .05).map((o) => ({ o, d: Math.min(...[0, .5, 1].map((u) => { const m = at(s, along(o, u)); return Math.hypot(m.x - v.x, m.y - v.y); })) })).filter((q) => q.d < F.wide).sort((a, b) => a.d - b.d).slice(0, F.most);
    smash(L.map((q) => q.o), t); emit({ type: 'crash', side: s, pid: v.by, x: v.x, y: v.y, n: L.length, pieces: L.map(({ o }) => o.i) });
  }
  function surprise(t) {
    emit({ type: 'wild', wild }); if (wild === 'turn') turnT = t; if (wild === 'rain') { const n = Math.max(3, Math.round(list().length * .6)); for (let i = 0; i < n; i++) stars.push({ id: ++id, x: W * (.5 + (i - (n - 1) / 2) * .8 / n), y: R.top - .05 - .12 * rnd(), vx: 0, vy: F.fall * span(.9, 1.3), t, L: [] }); }
    if (wild === 'trade') { skies.reverse(); count.reverse(); Object.values(people).forEach((p) => { p.grip = p.job = null; }); skies.forEach((A) => A.forEach((o) => { o.by = ['', '']; })); }
  }
  function finish(t, s) { const m = [much(0), much(1)].map((v) => Math.round(v * 100)); if (s === undefined) s = m[0] !== m[1] ? (m[0] > m[1] ? 0 : 1) : much(0) > much(1) ? 0 : 1; else m[1 - s] = Math.min(99, m[1 - s]); done = { side: s, pts: m, woke: count[s] >= need, count: [...count], need }; S.go('over', t); emit({ type: 'over' }); }

  /* ---------- the computer's people. They fill both sides up to the same number ---------- */
  // Whoever is behind gets better help from the computer, and whoever is far ahead gets a little less.
  const real = (s) => list(s).filter((p) => !people[p].bot).length, short = (s) => { const a = real(s), b = real(1 - s); return a && b ? clamp((b - a) * .5, -.3, 1) : 0; };
  const edge = (side) => (phase === 'play' ? clamp((much(1 - side) - much(side)) * 2.5 + short(side), -.6, 1.6) : 0);
  /** How quick the computer's people on a side are right now, 1 = as usual. A side without anybody real is there to give a good race, not to win it: it stays close behind, and only now and then it has a good day (luck). */
  function speed(s) {
    if (phase !== 'play') return 1; const d = much(1 - s) - much(s), a = real(s), b = real(1 - s); if (a && b) return 1 + .45 * edge(s); if (!a && b) return clamp(.55 + luck + 5 * d, d < 0 && much(s) > .75 ? .04 : .12, 1.1); return clamp(.95 + 2 * d, .6, 1.5);
  }
  function think(pid, t, dt) {
    const p = people[pid], s = p.side, v0 = speed(s), calm = !real(s) && real(1 - s) && phase === 'play', go = (x, y, v = BOT.move * clamp(v0, .5, 1.3)) => { const d = Math.hypot(x - p.x, y - p.y), k = Math.min(1, v * dt / Math.max(.001, d)); p.x += (x - p.x) * k; p.y += (y - p.y) * k; return d * (1 - k); };
    for (const v of stars) if (!p.seen[v.id] && (v.to === undefined ? v.y > R.top + .12 : v.to === s && t - v.t > .35)) { p.seen[v.id] = 1; if (!p.chase && !p.star && rnd() < (v.to === undefined ? BOT.star : BOT.burst) * (calm ? .5 : 1) * (1 + .5 * edge(s)) / Math.max(1, list(s).length / 2.5)) { p.chase = v; let_go(pid); p.down = false; } }
    if (p.chase) { const v = p.chase; if (!stars.includes(v)) p.chase = null; else { if (go(v.x, v.y, .8) < .04) { tapStar(pid, t); p.chase = null; p.rest = t + span(.6, 1.6); } return; } }
    if (p.star) { if (t > p.rest) { throwStar(pid, t, -9 * (s ? -1 : 1)); p.rest = t + span(.4, 1); } return; }
    // A friend waits at the other end of a golden line: that's first.
    const wait = skies[s].findIndex((o) => o.gold && !o.done && o.by.filter(Boolean).length === 1 && o.by.some((q) => q && q !== pid)); if (wait >= 0 && !(p.job && skies[s][p.job.i].gold) && !list(s).some((q) => q !== pid && people[q].bot && people[q].job && people[q].job.i === wait && !skies[s][wait].by.includes(q))) { const e = skies[s][wait].by[0] ? 1 : 0; let_go(pid); p.job = { i: wait, e }; p.rest = Math.min(p.rest, t + .4); }
    if (t < p.rest) { p.down = false; let_go(pid); return; } if (!p.job || !freeEnd(s, p.job.i, p.job.e, pid)) { p.job = choose(pid); if (!p.job) { p.down = false; return; } }
    const o = skies[s][p.job.i], h = head(s, p.job.i, p.job.e); if (!p.grip) { p.down = false; if (go(h.x, h.y) > .02) return; if (freeEnd(s, p.job.i, p.job.e, pid)) grab(pid, p.job.i, p.job.e); return; }
    p.x = h.x; p.y = h.y; if (o.gold && !(o.by[0] && o.by[1])) { if (t - (p.gripT || t) > 4) { let_go(pid); p.job = null; p.rest = t + .5; p.gripT = 0; } else p.gripT = p.gripT || t; return; } p.gripT = 0;
    if (rnd() < BOT.slip * dt) { let_go(pid); p.rest = t + span(...BOT.rest); return; } const e = p.grip.e, u = e ? o.b : o.a, to = Math.min(o.gold ? .5 : 1 - (e ? o.a : o.b), u + BOT.trace * Math.max(.35, v0) * dt / (size() * o.len)); if (e) o.b = to; else o.a = to; if (o.a + o.b > .995) { finished(s, o, t); p.rest = t + span(...BOT.rest) / Math.max(.15, v0); }
  }

  const S = {
    round: 1, whoOf, get seq() { return seq; }, set seq(L) { seq = L; }, get need() { return need; }, get count() { return count; }, people, list, at, along, head, much, spin, size, middle, near, state,
    get phase() { return phase; }, get skies() { return skies; }, get stars() { return stars; }, get done() { return done; }, get wild() { return wild; }, set wild(k) { wild = k; }, get h() { return tall(list().length); }, set wide(v) { W = v; }, pts: () => [0, 1].map((s) => Math.round(much(s) * 100)),
    remain: (t) => Math.max(0, ({ play: R.secs, ready: R.ready }[phase] || 0) - (t - t0)),
    join(pid, side, bot = false) { const p = people[pid]; if (p) { p.on = true; p.side = side; p.grip = p.job = null; } else people[pid] = fresh(side, bot); return people[pid]; },
    away(pid) { if (people[pid]) { let_go(pid); people[pid].on = false; } }, drop(pid) { if (people[pid]) { let_go(pid); delete people[pid]; } },
    go(p, t) { phase = p; t0 = now = t; if (p === 'over') { Object.keys(people).forEach(let_go); stars = []; return; } done = null; stars = []; turnT = -99; starAt = t + F.first * (p === 'warm' ? .8 : 1); deals(); wild = one(WILD); luck = rnd() < .2 ? .35 : 0; wildAt = t + span(...WHEN); Object.keys(people).forEach((q) => { const o = people[q]; people[q] = { ...fresh(o.side, o.bot), ...(p !== 'warm' && S.round > 1 ? sum(o) : {}), on: o.on, x: o.x, y: o.y, rest: t + span(.2, 1.4) }; }); emit({ type: 'phase', phase }); },
    /** The card is still up: the countdown waits. */
    hold(t) { if (phase === 'ready') t0 = t; },
    /** Where somebody points, and whether their thumb is down. */
    point(pid, x, y, down) { const p = people[pid]; if (p && !p.bot) { p.x = x; p.y = y; if (down !== undefined) p.down = down; } },
    /** A thumb comes down. Gives what came of it: a star caught, burst or thrown, or the start of a line. */
    tap(pid, t) { const p = people[pid]; if (!p || !p.on || !live()) return ''; p.taps++; const v = tapStar(pid, t); if (v) return v; if (p.star) return throwStar(pid, t); return ''; },
    step(t, dt = 1 / 60) {
      now = t; if (phase === 'ready' && t - t0 >= R.ready) { S.go('play', t); return; } if (!live()) return;
      gather(0); gather(1); for (const pid of list()) { const p = people[pid]; if (p.bot) think(pid, t, dt); else { if (p.job && !p.grip && !freeEnd(p.side, p.job.i, p.job.e, pid)) p.job = null; if (!p.grip && (!p.job || t > p.off)) { p.off = t + .6; const c = choose(pid); if (c && (!p.job || dist(head(p.side, c.i, c.e), p) < .5 * dist(head(p.side, p.job.i, p.job.e), p) || (skies[p.side][c.i].gold && skies[p.side][c.i].by[1 - c.e]))) p.job = c; } trace(pid, t, dt); } if (!live()) return; }
      for (const v of stars.slice()) { v.L.unshift([v.x, v.y]); if (v.L.length > 14) v.L.pop(); if (v.to === undefined) { v.x += v.vx * dt; v.y += v.vy * dt; if (v.y > R.foot) stars.splice(stars.indexOf(v), 1); } else { const k = (t - v.t) / F.fly; v.x = v.fx + (v.tx - v.fx) * k; v.y = v.fy + (v.ty - v.fy) * k - Math.sin(k * Math.PI) * .16; if (k >= 1) { stars.splice(stars.indexOf(v), 1); crash(v, t); } } }
      if (t > starAt) { drop(t); const n = list().length; starAt = t + (F.every[0] + (F.every[1] - F.every[0]) * clamp((n - 4) / 12, 0, 1)) * span(.8, 1.2); }
      // In the practice round a creature that's done goes back to sleep after a while, so there's always something to trace.
      if (phase === 'warm') { [0, 1].forEach((s) => { if (warmAt[s] && t - warmAt[s] > 5) { warmAt[s] = 0; skies[s].forEach((o) => Object.assign(o, { a: 0, b: 0, done: false, by: ['', ''] })); } }); return; }
      if (wildAt && t > wildAt) { wildAt = 0; surprise(t); } if (t - t0 >= R.secs) finish(t);
    },
    get woke() { return warmAt; }
  };
  return S;
}
