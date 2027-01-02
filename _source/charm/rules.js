// The game itself: freeze tag on broomsticks. No page in here, so the computer can play it in the tests.
// Two sides, 0 and 1. Everybody flies to where they point. A tap zaps the rival they're after, and whoever is hit becomes a panda in a bubble.
// A panda can't zap. A friend who stays close for a moment pops the bubble, two friends do it twice as fast. Every tap of their own makes the bubble float a little toward where they point and wears it out, so nobody is ever stuck for good.
// Every rival somebody turns into a panda is a point, and two in the last seconds. A whole side of pandas is more points, and then they all fly again. The side with more points wins. Lengths are in screen heights, time in seconds.
export const SIDES = ['Ember', 'Frost'];
export const R = {
  secs: 60, twice: 15, all: 3, ready: 3.6, go: 3, least: 4, sudden: 15,   // how long a round is, when points start to count twice, what a whole side of pandas is worth, the moment before it with its countdown, how many a side has at least, and how long a tie goes on
  top: .25, low: .56, foot: .83, edge: .08,                      // how high (in the practice round the words are up there), how low and how close to the sides they fly
  fast: .78, pull: 3.4, turn: 7,                      // as fast as a broom gets, how eager it is to arrive, and how quickly it turns
  bolt: 1.05, far: .6, bend: 1.3, again: 1.3, early: .6, hit: .4,        // a zap: how fast, how far, how much it bends after somebody, how long until the next, how much too early a tap may be, and how close it has to come (in people)
  push: .15, drag: 1.5, pop: 1.1, near: 1.4, own: [7, 3, 30], safe: 2.5, // what a panda's tap does, how soon a bubble slows down, how long a friend needs to pop it, how close (in people), how many taps of their own do it (the first number, plus the second for everybody on their side, the third at most), and how long nothing sticks to somebody who was just freed
  boom: .36, wind: .17                                // how wide a big zap is, and a whirlwind
};
// Best of three, and each round a step wilder. star = seconds from one star to the next, wind = how many whirlwinds, fast = the brooms.
export const ROUNDS = [{ star: 13, wind: 0, fast: 1 }, { star: 11, wind: 1, fast: 1.06 }, { star: 8, wind: 2, fast: 1.15 }];
// The card before each round (../family/card.js). boxes = what to do, each with its picture (pics.js). tells = what's special: true helps you, false is trouble.
const DOUBLE = [true, 'The last 15 seconds', 'Every zap is 2 points.'];
export const CARDS = [
  { name: 'Moonlight', boxes: [['fly', '<b>Point to fly.</b> Your broom goes where your phone points.'], ['zap', '<b>Tap to zap.</b> Your rival becomes a panda, and you get a point.'], ['free', '<b>Free your friends.</b> Stay close to a panda until the bubble pops.'], ['tap', '<b>You’re a panda?</b> Tap, tap, tap, and float to a friend.']], tells: [[true, 'A star', 'Grab it, and your next zap gets everybody near you.'], DOUBLE] },
  { name: 'Whirlwind', boxes: [], tells: [[false, 'A whirlwind', 'It throws everybody about, pandas too.'], [true, 'A star', 'Your next zap gets everybody near you.'], DOUBLE] },
  { name: 'Storm', boxes: [], tells: [[false, 'Two whirlwinds', 'Don’t get caught between them.'], [true, 'Faster brooms, more stars', 'Everybody is quicker now.'], DOUBLE] }
];
// How good the computer is: how fast it flies, how long it takes over things, how far off it aims, how often it sees a zap coming, and taps a second.
const BOT = { fast: .8, pace: [.5, 1.2], off: .22, sees: .3, taps: 3.6 };
/** How tall somebody is when n fly. */
export const tall = (n) => Math.max(.108, Math.min(.18, .43 / Math.sqrt(Math.max(1, n))));

export function makeGame({ rnd = Math.random, emit = () => {}, wide = 1.78 } = {}) {
  let phase = 'warm', t0 = 0, W = wide, bolts = [], booms = [], star = null, starAt = 0, winds = [], id = 0, done = null, last = false, turn = false, pts = [0, 0]; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), one = (L) => L[Math.floor(rnd() * L.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side)), up = (side) => list(side).filter((p) => !people[p].panda), live = () => phase === 'warm' || phase === 'play', wild = () => ROUNDS[phase === 'warm' ? 0 : S.round - 1], h = () => tall(list().length);
  const fresh = (side, bot) => ({ side, bot, on: true, x: W / 2, y: .6, vx: 0, vy: 0, tx: W / 2, ty: .6, panda: 0, pop: 0, own: 0, safe: 0, cool: 0, star: false, want: false, hits: 0, frees: 0, taps: 0, next: 0, job: null });
  const sum = ({ hits, frees, taps }) => ({ hits, frees, taps }); // what somebody did counts for the whole match
  // Where everybody starts: the two sides face each other, in rows.
  function homes() { for (const s of [0, 1]) { const L = list(s), n = L.length, cols = n > 6 ? 3 : n > 3 ? 2 : 1, per = Math.ceil(n / cols); L.forEach((p, i) => { const c = Math.floor(i / per), r = i % per, k = Math.min(per, n - c * per), X = .16 + c * .17, Y = .58 + (r - (k - 1) / 2) * Math.min(.22, .62 / per); people[p].hx = s ? W - X : X; people[p].hy = Y + (c % 2) * .03; }); } }

  function freeze(pid, by, t, big) { const p = people[pid]; if (p.panda) return; if (p.safe > 0) { emit({ type: 'shield', pid }); return; } p.panda = t || .001; p.pop = p.own = 0; p.star = false; p.job = null; p.next = t + span(.4, 1); if (people[by]) people[by].hits++; const n = worth(t); if (phase === 'play') pts[1 - p.side] += n; emit({ type: 'panda', pid, by, big, n });
    if (!up(p.side).length) { if (phase === 'play') pts[1 - p.side] += R.all; emit({ type: 'all', side: p.side }); list(p.side).forEach((q) => free(q, '')); } if (last) finish(t); }
  const worth = (t) => (phase === 'play' && !last && R.secs - (t - t0) <= R.twice ? 2 : 1);
  function free(pid, by) { const p = people[pid]; p.panda = 0; p.safe = R.safe; p.job = null; if (people[by]) people[by].frees++; emit({ type: 'free', pid, by }); }
  /** Whom a tap would zap: a rival close by, and rather the one they point at. */
  function aim(pid) { const p = people[pid]; if (!p || p.panda) return ''; let b = '', d = 9; for (const q of up(1 - p.side)) { const o = people[q], a = dist(p, o); if (a > R.far * .92) continue; const z = a * .6 + Math.hypot(p.tx - o.x, p.ty - o.y); if (z < d) { d = z; b = q; } } return b; }
  /** The friend nearest to somebody who waits to be freed. */
  const sick = (pid) => { const p = people[pid]; return p ? list(p.side).filter((q) => q !== pid && people[q].panda).sort((a, b) => dist(people[a], p) - dist(people[b], p))[0] || '' : ''; };
  function zap(pid, t, off = 0) {
    const p = people[pid]; if (p.cool > 0) { if (p.cool < R.early) p.want = true; return 'wait'; } p.want = false; // a tap that's a little early still counts, as soon as it can
    p.cool = R.again;
    if (p.star) { p.star = false; booms.push({ x: p.x, y: p.y, t, side: p.side, by: pid, hit: {} }); emit({ type: 'boom', pid }); return 'boom'; }
    const to = aim(pid), o = people[to]; let a = o ? Math.atan2(o.y + o.vy * .12 - p.y, o.x + o.vx * .12 - p.x) : Math.hypot(p.tx - p.x, p.ty - p.y) > .03 ? Math.atan2(p.ty - p.y, p.tx - p.x) : p.side ? Math.PI : 0; a += off;
    bolts.push({ id: ++id, x: p.x + Math.cos(a) * h() * .4, y: p.y + Math.sin(a) * h() * .4, a, to, by: pid, side: p.side, t, L: [] }); emit({ type: 'zap', pid, to }); return 'zap';
  }
  function finish(t) { done = { side: pts[0] !== pts[1] ? (pts[0] > pts[1] ? 0 : 1) : rnd() < .5 ? 0 : 1, pts: [...pts] }; S.go('over', t); emit({ type: 'over' }); }

  /* ---------- the computer's people. They fill both sides up, and they zap and help like anybody ---------- */
  // Whoever is behind gets better help from the computer, and whoever is far ahead gets a little less. So it stays close, also with an odd number of players.
  const edge = (side) => (phase === 'play' ? clamp((pts[1 - side] - pts[side]) / 9, -.6, 1) : 0), pace = (side) => span(...BOT.pace) * (1 - .45 * edge(side));
  function think(pid, t) {
    const p = people[pid], to = (o, dx = 0, dy = 0) => { p.tx = o.x + dx; p.ty = o.y + dy; };
    if (p.panda) { const f = up(p.side).sort((a, b) => dist(people[a], p) - dist(people[b], p))[0]; if (f) to(people[f]); if (t > p.next) { p.next = t + span(.7, 1.3) / BOT.taps; S.tap(pid, t); } return; }
    const J = p.job, o = J && people[J.who];
    // Somebody sees a zap coming and gets out of its way.
    const b = bolts.find((v) => v.side !== p.side && dist(v, p) < .3 && !(v.seen || (v.seen = {}))[pid]); if (b) { b.seen[pid] = 1; if (rnd() < BOT.sees) { const a = b.a + (rnd() < .5 ? 1.4 : -1.4); p.job = { do: 'dodge', x: p.x + Math.cos(a) * .4, y: p.y + Math.sin(a) * .4 }; p.next = t + .55; return; } }
    if (!J || t > p.next || (J.who && (!o || !o.on || (J.do === 'free') !== !!o.panda))) {
      const s = sick(pid), F = up(1 - p.side), real = list(p.side).filter((q) => q !== pid && people[q].panda && !people[q].bot)[0]; p.next = t + span(1.4, 3.2);
      if (star && rnd() < .5 && dist(star, p) < .7) p.job = { do: 'star' }; else if (s && rnd() < (real ? .75 : .5)) p.job = { do: 'free', who: real && rnd() < .8 ? real : s }; else if (F.length && rnd() < .8) { F.sort((a, c) => dist(people[a], p) - dist(people[c], p)); p.job = { do: 'hunt', who: F[Math.floor(rnd() ** 1.4 * F.length)], shot: t + pace(p.side), a: span(0, 6.28), d: span(.26, .46) }; } else p.job = { do: 'roam', x: span(.15, W - .15), y: span(R.top, R.foot) }; return;
    }
    if (J.do === 'star') { if (star) to(star); else p.job = null; } else if (J.do === 'free') to(o); else if (J.do === 'hunt') { to(o, Math.cos(J.a + t * .5) * J.d, Math.sin(J.a + t * .5) * J.d * .8); if (t > J.shot && dist(p, o) < (p.star ? R.boom * .8 : R.far * .8)) { J.shot = t + pace(p.side); zap(pid, t, span(-BOT.off, BOT.off) * (1 - .7 * edge(p.side))); } } else { p.tx = J.x; p.ty = J.y; }
  }

  const ownOf = (side) => Math.min(R.own[2], R.own[0] + R.own[1] * list(side).length);
  const S = {
    round: 1, // 1 to 3, set by the page before it starts one
    people, list, up, aim, sick, get phase() { return phase; }, get bolts() { return bolts; }, get booms() { return booms; }, get star() { return star; }, get winds() { return winds; }, get done() { return done; }, get last() { return last; }, get pts() { return pts; }, worth, left: (pid) => { const p = people[pid]; return p && p.panda ? Math.max(0, 1 - Math.max(p.pop, p.own / ownOf(p.side))) : 0; }, get h() { return h(); }, set wide(v) { W = v; },
    remain: (t) => Math.max(0, ({ play: R.secs, ready: R.ready }[phase] || 0) - (t - t0)),
    join(pid, side, bot = false) { const p = people[pid]; if (p) { p.on = true; p.side = side; } else { const q = people[pid] = fresh(side, bot); homes(); q.x = q.tx = q.hx; q.y = q.ty = q.hy; q.x += side ? .3 : -.3; if (phase === 'play') q.safe = R.safe; } return people[pid]; },
    away(pid) { if (people[pid]) people[pid].on = false; }, drop(pid) { delete people[pid]; },
    go(p, t) { phase = p; t0 = t; bolts = []; booms = []; star = null; if (p === 'over') return; last = false; done = null; pts = [0, 0]; winds = []; starAt = t + 9; homes(); Object.values(people).forEach((q) => Object.assign(q, fresh(q.side, q.bot), p !== 'warm' && S.round > 1 ? sum(q) : {}, { on: q.on, x: q.x, y: q.y, hx: q.hx, hy: q.hy, next: t + span(.3, 1.6) })); if (p === 'play') for (let i = 0; i < wild().wind; i++) winds.push({ x: W / 2, y: i ? .74 : .36, k: span(0, 9), t }); emit({ type: 'phase', phase }); },
    /** The card is still up: the countdown waits. */
    hold(t) { if (phase === 'ready') t0 = t; },
    /** Where somebody points. */
    point(pid, x, y) { const p = people[pid]; if (p && !p.bot) { p.tx = x; p.ty = y; } },
    /** A tap. Gives what came of it. */
    tap(pid, t) {
      const p = people[pid]; if (!p || !p.on || !live()) return ''; p.taps++; if (!p.panda) return zap(pid, t); const d = Math.max(.02, Math.hypot(p.tx - p.x, p.ty - p.y)); p.vx += (p.tx - p.x) / d * R.push; p.vy += (p.ty - p.y) / d * R.push; emit({ type: 'float', pid }); if (++p.own >= ownOf(p.side)) free(pid, ''); return 'float';
    },
    step(t, dt = 1 / 60) {
      if (phase === 'ready' && t - t0 >= R.ready) { S.go('play', t); return; } const L = list(), H = h(), game = live(); if (turn = !turn) L.reverse(); // so nobody is always first
      if (game) L.forEach((p) => { if (people[p].bot) think(p, t); else if (people[p].want && !people[p].panda && people[p].cool - dt <= 0) { people[p].cool = 0; zap(p, t); } });
      // Flying. A broom pulls toward where somebody points, a bubble only floats.
      for (const pid of L) {
        const p = people[pid], top = phase === 'warm' ? R.low : R.top; p.safe = Math.max(0, p.safe - dt); p.cool = Math.max(0, p.cool - dt); if (p.panda && !(t - p.held < .15)) p.pop = Math.max(0, p.pop - dt * .5);
        if (p.panda && game) { const k = Math.exp(-dt * R.drag), v = Math.hypot(p.vx, p.vy), m = R.fast * .55; if (v > m) { p.vx *= m / v; p.vy *= m / v; } p.vx *= k; p.vy = p.vy * k + Math.sin(t * 1.3 + p.x * 7) * .02 * dt; }
        else { const X = game ? p.tx : p.hx, Y = game ? p.ty : p.hy, m = R.fast * (p.bot ? BOT.fast + .15 * edge(p.side) : 1) * (game ? wild().fast : 1); let a = (clamp(X, R.edge, W - R.edge) - p.x) * R.pull, b = (clamp(Y, top, R.foot) - p.y) * R.pull; const v = Math.hypot(a, b); if (v > m) { a *= m / v; b *= m / v; } const k = 1 - Math.exp(-dt * R.turn); p.vx += (a - p.vx) * k; p.vy += (b - p.vy) * k; }
        if (phase !== 'over') for (const o of winds) { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d < R.wind) { const q = (1 - d / R.wind) * 9 * dt, n = Math.max(.01, d); p.vx += (-dy / n * 1.1 + dx / n * .7) * q; p.vy += (dx / n * 1.1 + dy / n * .7) * q; if (!(p.spun > t)) { p.spun = t + 1.2; emit({ type: 'spin', pid }); } } }
        p.x = clamp(p.x + p.vx * dt, R.edge, W - R.edge); p.y = clamp(p.y + p.vy * dt, top, R.foot);
      }
      // Nobody sits on top of somebody else.
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = people[L[i]], b = people[L[j]], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001; if (game && a.side === b.side && !a.panda !== !b.panda && d < H * R.near) { const k = a.panda ? i : j, v = people[L[k]]; v.held = t; v.pop += dt / R.pop; if (v.pop >= 1) { free(L[k], L[k === i ? j : i]); continue; } } const q = H * (a.side === b.side ? 1.05 : 1.5) - d; if (q > 0) { const k = Math.min(1, dt * 16) * q / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
      for (const p of L) { const q = people[p]; q.x = clamp(q.x, R.edge, W - R.edge); q.y = clamp(q.y, phase === 'warm' ? R.low : R.top, R.foot); }
      if (phase === 'over') return;
      for (const o of winds) { o.k += dt; o.x = W / 2 + Math.sin(o.k * .37) * (W / 2 - .2); o.y = (R.top + R.foot) / 2 + Math.sin(o.k * .83 + 1) * .24; } if (!game) return;
      for (const b of bolts.slice()) {
        const o = people[b.to]; if (o && o.on && !o.panda) { let d = Math.atan2(o.y - b.y, o.x - b.x) - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); b.a += clamp(d, -R.bend * dt, R.bend * dt); } b.L.unshift([b.x, b.y]); if (b.L.length > 12) b.L.pop(); b.x += Math.cos(b.a) * R.bolt * dt; b.y += Math.sin(b.a) * R.bolt * dt;
        const q = up(1 - b.side).find((p) => dist(people[p], b) < H * R.hit); if (q) { bolts.splice(bolts.indexOf(b), 1); freeze(q, b.by, t); if (!live()) return; } else if ((t - b.t) * R.bolt > R.far) bolts.splice(bolts.indexOf(b), 1);
      }
      for (const b of booms.slice()) { const k = (t - b.t) / .4; for (const q of up(1 - b.side)) if (!b.hit[q] && dist(people[q], b) < R.boom * Math.min(1, k) + H * .3) { b.hit[q] = 1; freeze(q, b.by, t, true); if (!live()) return; } if (k > 1) booms.splice(booms.indexOf(b), 1); }
      // A star: whoever gets it has one big zap, for everybody close by. It comes where the crowd isn't, so there's somewhere to go.
      if (!star && t > starAt) { const mid = L.reduce((n, p) => n + people[p].x, 0) / Math.max(1, L.length); star = { x: mid > W / 2 ? span(.16, W * .36) : span(W * .64, W - .16), y: span((phase === 'warm' ? R.low : R.top) + .06, R.foot - .1), t }; emit({ type: 'star' }); } if (star) { const q = L.filter((p) => !people[p].panda && !people[p].star).find((p) => dist(people[p], star) < H * .62); if (q) { people[q].star = true; star = null; starAt = t + wild().star; emit({ type: 'got', pid: q }); } }
      // Practice never leaves anybody a panda for long.
      if (phase === 'warm') { L.forEach((p) => { if (people[p].panda && t - people[p].panda > 7) free(p, ''); }); return; }
      if (t - t0 >= R.secs) { if (pts[0] !== pts[1] || t - t0 > R.secs + R.sudden) finish(t); else if (!last) { last = true; emit({ type: 'last' }); } }
    }
  };
  return S;
}
