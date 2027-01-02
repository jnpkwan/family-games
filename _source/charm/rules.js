// The game itself: freeze tag on broomsticks. No page in here, so the computer can play it in the tests.
// Two sides, 0 and 1. Everybody flies to where they point. A tap zaps the rival they're after, and whoever is hit becomes a frog in a bubble.
// A frog can't zap. A friend who stays close for a moment pops the bubble, two friends do it twice as fast. Every tap of their own makes the bubble float a little toward where they point and wears it out, so nobody is ever stuck for good.
// Every rival somebody turns into a frog is a point, and two in the last seconds. A whole side of frogs is more points, and then they all fly again. The side with more points wins. Lengths are in screen heights, time in seconds.
import { roundOf } from './places.js';
export const SIDES = ['Ember', 'Frost'];
export const R = {
  secs: 60, twice: 15, all: 3, ready: 3.6, go: 3, least: 4, sudden: 15,   // how long a round is, when points start to count twice, what a whole side of frogs is worth, the moment before it with its countdown, how many a side has at least, and how long a tie goes on
  top: .25, low: .56, foot: .83, edge: .08,                      // how high (in the practice round the words are up there), how low and how close to the sides they fly
  fast: .78, pull: 3.4, turn: 7,                      // as fast as a broom gets, how eager it is to arrive, and how quickly it turns
  bolt: 1.05, far: .6, bend: 1.3, again: 1.3, early: .6, hit: .4,        // a zap: how fast, how far, how much it bends after somebody, how long until the next, how much too early a tap may be, and how close it has to come (in people)
  push: .15, drag: 1.5, pop: 1.1, near: 1.4, own: [7, 3, 30], safe: 2.5, // what a frog's tap does, how soon a bubble slows down, how long a friend needs to pop it, how close (in people), how many taps of their own do it (the first number, plus the second for everybody on their side, the third at most), and how long nothing sticks to somebody who was just freed
  boom: .36, wind: .17                                // how wide a big zap is, and a whirlwind
};
// Best of three, and the brooms get a little faster every round. Where a round is and what comes along is in places.js.
export const FAST = [1, 1.06, 1.12];
export const X = {
  star: 12, shower: 2.6, fall: .1,                        // seconds from one star to the next, when they rain, and how fast they fall then
  tree: [.3, .5, .075], calm: .75,                        // the two hollows: how far from the middle, how high, how wide. How long somebody flies on after something threw them
  cloud: .185, seen: 1,                                   // how big a cloud is, and how long somebody is seen after a zap out of it
  cap: [[0, .4, .085], [-.42, .64, .075], [.42, .64, .075]], kick: .95, // the mushrooms: from the middle, how high, how wide, and how hard they kick
  giant: [6, 10, 2], roll: .52, big: .15,                 // the giant frog: the first time, from one to the next, how long it looks in first. How fast it rolls, how big it is
  crown: 5, next: 5                                          // what a captain is worth, and how many seconds later the next one is chosen
};
// How good the computer is: how fast it flies, how long it takes over things, how far off it aims, how often it sees a zap coming, and taps a second.
const TAU = Math.PI * 2;
const BOT = { fast: .8, pace: [.5, 1.2], off: .22, sees: .3, taps: 3.6 };
/** How tall somebody is when n fly. */
export const tall = (n) => Math.max(.108, Math.min(.18, .43 / Math.sqrt(Math.max(1, n))));

export function makeGame({ rnd = Math.random, emit = () => {}, wide = 1.78 } = {}) {
  let phase = 'warm', t0 = 0, W = wide, bolts = [], booms = [], star = null, starAt = 0, winds = [], id = 0, done = null, last = false, turn = false, pts = [0, 0], kind = roundOf(0), holes = [], clouds = [], caps = [], giant = null, giantAt = 0, rolls = 0, heads = [null, null], headAt = [0, 0]; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), one = (L) => L[Math.floor(rnd() * L.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side)), up = (side) => list(side).filter((p) => !people[p].frog), live = () => phase === 'warm' || phase === 'play', quick = () => FAST[phase === 'warm' ? 0 : S.round - 1], h = () => tall(list().length);
  const fresh = (side, bot) => ({ side, bot, on: true, x: W / 2, y: .6, vx: 0, vy: 0, tx: W / 2, ty: .6, frog: 0, pop: 0, own: 0, safe: 0, cool: 0, star: false, want: false, loose: 0, shown: 0, inHole: true, crowns: 0, hits: 0, frees: 0, taps: 0, next: 0, job: null });
  const sum = ({ hits, frees, taps, crowns }) => ({ hits, frees, taps, crowns }); // what somebody did counts for the whole match
  // Where everybody starts: the two sides face each other, in rows.
  function homes() { for (const s of [0, 1]) { const L = list(s), n = L.length, cols = n > 6 ? 3 : n > 3 ? 2 : 1, per = Math.ceil(n / cols); L.forEach((p, i) => { const c = Math.floor(i / per), r = i % per, k = Math.min(per, n - c * per), X = .16 + c * .17, Y = .58 + (r - (k - 1) / 2) * Math.min(.22, .62 / per); people[p].hx = s ? W - X : X; people[p].hy = Y + (c % 2) * .03; }); } }

  /* ---------- what a place or a surprise does ---------- */
  function place(t) {
    const at = kind.place, mid = W / 2; holes = at === 'trees' ? [-1, 1].map((d) => ({ x: mid + d * X.tree[0] * W, y: X.tree[1], r: X.tree[2] })) : []; caps = at === 'shrooms' ? X.cap.map(([a, y, r]) => ({ x: mid + a * W * .8, y, r, hit: -9 })) : [];
    clouds = at === 'fog' ? [0, 1, 2, ...(list().length > 12 ? [3] : [])].map((i) => ({ i, x: 0, y: 0, r: X.cloud * (.9 + .1 * (i % 3)) })) : []; drift(t); winds = []; if (kind.extra === 'wind') for (let i = 0; i < (S.round > 2 ? 2 : 1); i++) winds.push({ x: W / 2, y: i ? .74 : .36, k: span(0, 9), t }); giant = null; giantAt = t + X.giant[0]; heads = [null, null]; if (kind.extra === 'crown') [0, 1].forEach((s) => crown(s));
  }
  function drift(t) { for (const c of clouds) { const q = t * .19 + c.i * TAU / clouds.length; c.x = W / 2 + Math.cos(q) * W * .32; c.y = (R.top + R.foot) / 2 + Math.sin(q * 1.31 + c.i) * .2; } }
  /** In a cloud nobody can aim at somebody, until they zap. */
  const hidden = (pid) => { const p = people[pid]; return !!p && !p.frog && clouds.length > 0 && S.now > p.shown && clouds.some((c) => dist(c, p) < c.r * .86); };
  // Who wears the crown: everybody who's here gets their turn before anybody gets a second one.
  function crown(side, not) { const L = up(side).filter((p) => p !== not), real = L.filter((p) => !people[p].bot), A = real.length ? real : L, least = Math.min(...A.map((p) => people[p].crowns)), q = one(A.filter((p) => people[p].crowns === least)) || null; heads[side] = q; if (q) { people[q].crowns++; people[q].safe = R.safe; emit({ type: 'crown', pid: q }); } }
  /** Something throws somebody: they fly on by themselves for a moment. */
  function toss(p, vx, vy, t) { p.vx = vx; p.vy = vy; p.loose = t + X.calm; }
  function roll(t, dt) {
    if (!giant) { if (kind.extra !== 'giant' || t < giantAt || last) return; rolls++; const dir = rolls % 2 ? 1 : -1; giant = { dir, x: dir > 0 ? -.05 : W + .05, y: .66, from: t + X.giant[2], hit: {}, t }; emit({ type: 'rumble', dir }); return; }
    if (t < giant.from) return; if (!giant.go) { giant.go = true; giant.x = giant.dir > 0 ? -.2 : W + .2; emit({ type: 'roll' }); } giant.x += giant.dir * X.roll * dt; giant.y = .74 - Math.abs(Math.sin((t - giant.from) * 2.1)) * .36;
    for (const pid of list()) { const p = people[pid]; if (giant.hit[pid] || dist(p, giant) > X.big + h() * .32) continue; giant.hit[pid] = 1; const was = p.frog; if (was) free(pid, ''); else freeze(pid, '', t); toss(p, giant.dir * .9, p.y < giant.y ? -.5 : .35, t); if (!live()) return; }
    if (giant.x < -.3 || giant.x > W + .3) { giant = null; giantAt = t + X.giant[1] - X.giant[2]; }
  }
  // Hollow trees and mushrooms, for somebody who flies and for somebody in a bubble.
  function bump(pid, p, t, H) {
    let inside = false; holes.forEach((o, i) => { if (dist(p, o) > o.r) return; inside = true; if (p.inHole) return; const to = holes[1 - i], v = Math.hypot(p.vx, p.vy) || 1; p.inHole = true; p.x = to.x; p.y = to.y; toss(p, p.vx / v * .75, p.vy / v * .75, t); emit({ type: 'port', pid, x: o.x, y: o.y }); }); if (!inside) p.inHole = false;
    for (const c of caps) { const d = dist(p, c) || .001, m = c.r + H * .34; if (d >= m) continue; const a = (p.x - c.x) / d, b = (p.y - c.y) / d; p.x = c.x + a * m; p.y = c.y + b * m; c.hit = t; c.a = Math.atan2(b, a); const e = rnd() < .5 ? .25 : -.25; toss(p, (a - b * e) * X.kick, (b + a * e) * X.kick, t); p.loose = t + .4; emit({ type: 'boing', pid, x: c.x, y: c.y }); }
  }
  // A zap does the same: out of the other tree, or off a mushroom.
  function bend(b, t) {
    if (!b.port) holes.forEach((o, i) => { if (b.port || dist(b, o) > o.r) return; const to = holes[1 - i]; b.port = true; b.x = to.x; b.y = to.y; b.L = []; b.t = t - (t - b.t) * .5; emit({ type: 'port', x: to.x, y: to.y }); });
    for (const c of caps) { const d = dist(b, c) || .001; if (d >= c.r + .012) continue; const a = (b.x - c.x) / d, e = (b.y - c.y) / d, vx = Math.cos(b.a), vy = Math.sin(b.a), q = vx * a + vy * e; if (q >= 0) continue; b.a = Math.atan2(vy - 2 * q * e, vx - 2 * q * a); b.n = (b.n || 0) + 1; if (b.n < 5) b.t = t - R.far / R.bolt * .3; c.hit = t; c.a = Math.atan2(e, a); emit({ type: 'boing', x: c.x, y: c.y }); }
  }

  function freeze(pid, by, t, big) { const p = people[pid]; if (p.frog) return; if (p.safe > 0) { emit({ type: 'shield', pid }); return; } p.frog = t || .001; p.pop = p.own = 0; p.star = false; p.job = null; p.next = t + span(.4, 1); if (people[by]) people[by].hits++; const cap = heads[p.side] === pid, n = cap ? X.crown : worth(t); if (phase === 'play') pts[1 - p.side] += n; emit({ type: 'frog', pid, by, big, n, cap }); if (cap) { heads[p.side] = null; headAt[p.side] = t + X.next; }
    if (!up(p.side).length) { if (phase === 'play') pts[1 - p.side] += R.all; emit({ type: 'all', side: p.side }); list(p.side).forEach((q) => free(q, '')); } if (last) finish(t); }
  const worth = (t) => (phase === 'play' && !last && R.secs - (t - t0) <= R.twice ? 2 : 1);
  function free(pid, by) { const p = people[pid]; p.frog = 0; p.safe = R.safe; p.job = null; if (people[by]) people[by].frees++; emit({ type: 'free', pid, by }); }
  /** Whom a tap would zap: a rival close by, and rather the one they point at. */
  function aim(pid) { const p = people[pid]; if (!p || p.frog) return ''; let b = '', d = 9; for (const q of up(1 - p.side)) { const o = people[q], a = dist(p, o); if (a > R.far * .92 || hidden(q)) continue; const z = a * .6 + Math.hypot(p.tx - o.x, p.ty - o.y); if (z < d) { d = z; b = q; } } return b; }
  /** The friend nearest to somebody who waits to be freed. */
  const sick = (pid) => { const p = people[pid]; return p ? list(p.side).filter((q) => q !== pid && people[q].frog).sort((a, b) => dist(people[a], p) - dist(people[b], p))[0] || '' : ''; };
  function zap(pid, t, off = 0) {
    const p = people[pid]; if (p.cool > 0) { if (p.cool < R.early) p.want = true; return 'wait'; } p.want = false; p.shown = t + X.seen; // a tap that's a little early still counts, as soon as it can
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
    if (p.frog) { const f = up(p.side).sort((a, b) => dist(people[a], p) - dist(people[b], p))[0]; if (f) to(people[f]); if (t > p.next) { p.next = t + span(.7, 1.3) / BOT.taps; S.tap(pid, t); } return; }
    const J = p.job, o = J && people[J.who];
    // Somebody sees a zap coming and gets out of its way.
    const b = bolts.find((v) => v.side !== p.side && dist(v, p) < .3 && !(v.seen || (v.seen = {}))[pid]); if (b) { b.seen[pid] = 1; if (rnd() < BOT.sees) { const a = b.a + (rnd() < .5 ? 1.4 : -1.4); p.job = { do: 'dodge', x: p.x + Math.cos(a) * .4, y: p.y + Math.sin(a) * .4 }; p.next = t + .55; return; } }
    if (giant && giant.go && !(giant.seen || (giant.seen = {}))[pid] && (p.x - giant.x) * giant.dir > 0 && Math.abs(p.x - giant.x) < .42) { giant.seen[pid] = 1; if (rnd() < BOT.sees * 1.6) { p.job = { do: 'dodge', x: p.x + giant.dir * .15, y: p.y > .55 ? R.foot : R.top }; p.next = t + .8; return; } }
    if (!J || t > p.next || (J.do === 'hunt' && hidden(J.who)) || (J.who && (!o || !o.on || (J.do === 'free') !== !!o.frog))) {
      const s = sick(pid), F = up(1 - p.side).filter((q) => !hidden(q) && (kind.place !== 'dark' || dist(people[q], p) < .75)), king = heads[1 - p.side], real = list(p.side).filter((q) => q !== pid && people[q].frog && !people[q].bot)[0]; p.next = t + span(1.4, 3.2);
      if (star && rnd() < .5 && dist(star, p) < .7) p.job = { do: 'star' }; else if (s && rnd() < (real ? .75 : .5)) p.job = { do: 'free', who: real && rnd() < .8 ? real : s }; else if (F.length && rnd() < .8) { F.sort((a, c) => dist(people[a], p) - dist(people[c], p)); p.job = { do: 'hunt', who: king && F.includes(king) && rnd() < .3 ? king : F[Math.floor(rnd() ** 1.4 * F.length)], shot: t + pace(p.side), a: span(0, 6.28), d: span(.26, .46) }; } else p.job = { do: 'roam', x: span(.15, W - .15), y: span(R.top, R.foot) }; return;
    }
    if (J.do === 'star') { if (star) to(star); else p.job = null; } else if (J.do === 'free') to(o); else if (J.do === 'hunt') { to(o, Math.cos(J.a + t * .5) * J.d, Math.sin(J.a + t * .5) * J.d * .8); if (t > J.shot && dist(p, o) < (p.star ? R.boom * .8 : R.far * .8)) { J.shot = t + pace(p.side); zap(pid, t, span(-BOT.off, BOT.off) * (1 - .7 * edge(p.side))); } } else { p.tx = J.x; p.ty = J.y; }
  }

  const ownOf = (side) => Math.min(R.own[2], R.own[0] + R.own[1] * list(side).length);
  const S = {
    round: 1, now: 0, // 1 to 3, set by the page before it starts one
    get kind() { return kind; }, set kind(n) { kind = roundOf(n); }, get holes() { return holes; }, get clouds() { return clouds; }, get caps() { return caps; }, get giant() { return giant; }, get heads() { return heads; }, hidden,
    people, list, up, aim, sick, get phase() { return phase; }, get bolts() { return bolts; }, get booms() { return booms; }, get star() { return star; }, get winds() { return winds; }, get done() { return done; }, get last() { return last; }, get pts() { return pts; }, worth, left: (pid) => { const p = people[pid]; return p && p.frog ? Math.max(0, 1 - Math.max(p.pop, p.own / ownOf(p.side))) : 0; }, get h() { return h(); }, set wide(v) { W = v; },
    remain: (t) => Math.max(0, ({ play: R.secs, ready: R.ready }[phase] || 0) - (t - t0)),
    join(pid, side, bot = false) { const p = people[pid]; if (p) { p.on = true; p.side = side; } else { const q = people[pid] = fresh(side, bot); homes(); q.x = q.tx = q.hx; q.y = q.ty = q.hy; q.x += side ? .3 : -.3; if (phase === 'play') q.safe = R.safe; } return people[pid]; },
    away(pid) { if (people[pid]) people[pid].on = false; }, drop(pid) { delete people[pid]; },
    go(p, t) { phase = p; t0 = t; bolts = []; booms = []; star = null; if (p === 'over') return; last = false; done = null; pts = [0, 0]; winds = []; if (p === 'warm') kind = roundOf(0); starAt = t + (kind.extra === 'stars' ? 3 : 9); homes(); Object.values(people).forEach((q) => Object.assign(q, fresh(q.side, q.bot), p !== 'warm' && S.round > 1 ? sum(q) : {}, { on: q.on, x: q.x, y: q.y, hx: q.hx, hy: q.hy, next: t + span(.3, 1.6) })); S.now = t; if (p === 'play') place(t); else { holes = []; caps = []; clouds = []; giant = null; heads = [null, null]; if (p === 'ready') { place(t); winds = []; heads = [null, null]; } } emit({ type: 'phase', phase }); },
    /** The card is still up: the countdown waits. */
    hold(t) { if (phase === 'ready') t0 = t; },
    /** Where somebody points. */
    point(pid, x, y) { const p = people[pid]; if (p && !p.bot) { p.tx = x; p.ty = y; } },
    /** A tap. Gives what came of it. */
    tap(pid, t) {
      const p = people[pid]; if (!p || !p.on || !live()) return ''; p.taps++; if (!p.frog) return zap(pid, t); const d = Math.max(.02, Math.hypot(p.tx - p.x, p.ty - p.y)); p.vx += (p.tx - p.x) / d * R.push; p.vy += (p.ty - p.y) / d * R.push; emit({ type: 'float', pid }); if (++p.own >= ownOf(p.side)) free(pid, ''); return 'float';
    },
    step(t, dt = 1 / 60) {
      S.now = t; if (phase !== 'over') drift(t); if (phase === 'play') { roll(t, dt); if (phase !== 'play') return; if (kind.extra === 'crown') [0, 1].forEach((s) => { const q = heads[s] && people[heads[s]]; if (q && q.on && !q.frog && q.side === s) return; if (heads[s]) heads[s] = null; if (t > headAt[s]) crown(s); }); }
      if (phase === 'ready' && t - t0 >= R.ready) { S.go('play', t); return; } const L = list(), H = h(), game = live(); if (turn = !turn) L.reverse(); // so nobody is always first
      if (game) L.forEach((p) => { if (people[p].bot) think(p, t); else if (people[p].want && !people[p].frog && people[p].cool - dt <= 0) { people[p].cool = 0; zap(p, t); } });
      // Flying. A broom pulls toward where somebody points, a bubble only floats.
      for (const pid of L) {
        const p = people[pid], top = phase === 'warm' ? R.low : R.top; p.safe = Math.max(0, p.safe - dt); p.cool = Math.max(0, p.cool - dt); if (p.frog && !(t - p.held < .15)) p.pop = Math.max(0, p.pop - dt * .5);
        if (p.frog && game) { const k = Math.exp(-dt * R.drag), v = Math.hypot(p.vx, p.vy), m = R.fast * .55; if (v > m) { p.vx *= m / v; p.vy *= m / v; } p.vx *= k; p.vy = p.vy * k + Math.sin(t * 1.3 + p.x * 7) * .02 * dt; }
        else { const X = game ? p.tx : p.hx, Y = game ? p.ty : p.hy, m = R.fast * (p.bot ? BOT.fast + .15 * edge(p.side) : 1) * (game ? quick() : 1); let a = (clamp(X, R.edge, W - R.edge) - p.x) * R.pull, b = (clamp(Y, top, R.foot) - p.y) * R.pull; const v = Math.hypot(a, b); if (v > m) { a *= m / v; b *= m / v; } const k = 1 - Math.exp(-dt * (t < p.loose ? .6 : R.turn)); p.vx += (a - p.vx) * k; p.vy += (b - p.vy) * k; }
        if (phase !== 'over') for (const o of winds) { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d < R.wind) { const q = (1 - d / R.wind) * 9 * dt, n = Math.max(.01, d); p.vx += (-dy / n * 1.1 + dx / n * .7) * q; p.vy += (dx / n * 1.1 + dy / n * .7) * q; if (!(p.spun > t)) { p.spun = t + 1.2; emit({ type: 'spin', pid }); } } }
        p.x = clamp(p.x + p.vx * dt, R.edge, W - R.edge); p.y = clamp(p.y + p.vy * dt, top, R.foot); if (phase === 'play') bump(pid, p, t, H);
      }
      // Nobody sits on top of somebody else.
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = people[L[i]], b = people[L[j]], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001; if (game && a.side === b.side && !a.frog !== !b.frog && d < H * R.near) { const k = a.frog ? i : j, v = people[L[k]]; v.held = t; v.pop += dt / R.pop; if (v.pop >= 1) { free(L[k], L[k === i ? j : i]); continue; } } const q = H * (a.side === b.side ? 1.05 : 1.5) - d; if (q > 0) { const k = Math.min(1, dt * 16) * q / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
      for (const p of L) { const q = people[p]; q.x = clamp(q.x, R.edge, W - R.edge); q.y = clamp(q.y, phase === 'warm' ? R.low : R.top, R.foot); }
      if (phase === 'over') return;
      for (const o of winds) { o.k += dt; o.x = W / 2 + Math.sin(o.k * .37) * (W / 2 - .2); o.y = (R.top + R.foot) / 2 + Math.sin(o.k * .83 + 1) * .24; } if (!game) return;
      for (const b of bolts.slice()) {
        const o = people[b.to]; if (o && o.on && !o.frog) { let d = Math.atan2(o.y - b.y, o.x - b.x) - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); b.a += clamp(d, -R.bend * dt, R.bend * dt); } b.L.unshift([b.x, b.y]); if (b.L.length > 12) b.L.pop(); b.x += Math.cos(b.a) * R.bolt * dt; b.y += Math.sin(b.a) * R.bolt * dt; bend(b, t);
        const q = up(1 - b.side).find((p) => dist(people[p], b) < H * R.hit); if (q) { bolts.splice(bolts.indexOf(b), 1); freeze(q, b.by, t); if (!live()) return; } else if ((t - b.t) * R.bolt > R.far) bolts.splice(bolts.indexOf(b), 1);
      }
      for (const b of booms.slice()) { const k = (t - b.t) / .4; for (const q of up(1 - b.side)) if (!b.hit[q] && dist(people[q], b) < R.boom * Math.min(1, k) + H * .3) { b.hit[q] = 1; freeze(q, b.by, t, true); if (!live()) return; } if (k > 1) booms.splice(booms.indexOf(b), 1); }
      // A star: whoever gets it has one big zap, for everybody close by. It comes where the crowd isn't, so there's somewhere to go.
      if (!star && t > starAt) { const mid = L.reduce((n, p) => n + people[p].x, 0) / Math.max(1, L.length); star = { x: mid > W / 2 ? span(.16, W * .36) : span(W * .64, W - .16), y: span((phase === 'warm' ? R.low : R.top) + .06, R.foot - .1), t }; if (kind.extra === 'stars') star.y = R.top; emit({ type: 'star' }); } if (star && kind.extra === 'stars') { star.y += X.fall * dt; if (star.y > R.foot) { star = null; starAt = t + .8; } } if (star) { const q = L.filter((p) => !people[p].frog && !people[p].star).find((p) => dist(people[p], star) < H * .62); if (q) { people[q].star = true; star = null; starAt = t + (kind.extra === 'stars' ? X.shower : X.star); emit({ type: 'got', pid: q }); } }
      // Practice never leaves anybody a frog for long.
      if (phase === 'warm') { L.forEach((p) => { if (people[p].frog && t - people[p].frog > 7) free(p, ''); }); return; }
      if (t - t0 >= R.secs) { if (pts[0] !== pts[1] || t - t0 > R.secs + R.sudden) finish(t); else if (!last) { last = true; emit({ type: 'last' }); } }
    }
  };
  return S;
}
