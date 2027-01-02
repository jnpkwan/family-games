// The duel itself: who throws what at whom, who blocks it, and who wins. No page in here, so the computer can play it in the tests.
// Two sides, 0 and 1. Everybody casts at the same time. A spell flies to somebody on the other side, who draws the same shape before it lands.
// Time is in seconds. Places (only for the last clash) are in screen heights: y = 0 is the top, 1 the bottom.
import { RUNES, which, GREAT } from './runes.js';
export const SIDES = ['Ember', 'Frost'];
// Three rounds with more shapes each time, and then the clash, which counts double. may = how many shapes, fly = how long a spell is on its way.
export const ROUNDS = [{ may: 3, fly: 4.4, name: 'Round 1' }, { may: 5, fly: 3.8, name: 'Round 2' }, { may: 6, fly: 3.3, name: 'Round 3' }];
export const R = { secs: 45, sudden: 15, pause: 8, life: 3.7, out: 2.6, rest: .45, apart: 1, grace: .25, hover: .9, quick: 1.7, clash: 14, worth: 2, ready: 3.2 };
// life = for each wizard. apart = between two spells that land on the same one. grace = a shield that comes this late still counts, because it took time to get here. hover = a spell waits this long for somebody who's in the middle of drawing.

export function makeDuel({ rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', round = 0, t0 = 0, spells = [], id = 0, wins = [0, 0], life = [1, 1], knot = 0, last = -1, done = null, sudden = false; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side));
  const fresh = (side, bot) => ({ side, bot, on: true, out: 0, how: '', rest: 0, pen: false, hits: 0, blocks: 0, backs: 0, great: 0, casts: 0, misses: 0, q: 0, hold: 0, held: 0, x: 0, y: 0, seen: 0, still: 0, next: 0, aim: null });
  const may = () => (phase === 'warm' ? 3 : ROUNDS[round].may), coming = (pid) => spells.filter((s) => s.to === pid).sort((a, b) => a.t1 - b.t1);
  const full = (side) => Math.max(1, list(side).length) * R.life;
  // Somebody over there who has the least on their hands, and who can see again when it lands.
  function target(side, t) { const L = list(1 - side); if (!L.length) return ''; const load = (p) => coming(p).length * 2 + (people[p].out > t ? 1 : 0) + rnd() * .9; return L.map((p) => [load(p), p]).sort((a, b) => a[0] - b[0])[0][1]; }
  function throwOne(from, to, rune, t, fly, more = {}) { const L = coming(to), end = Math.max(t + fly, L.length ? L[L.length - 1].t1 + R.apart : 0, people[to].out + 1.2), s = { id: ++id, rune, from, to, side: people[from].side, t0: t, t1: end, wait: 0, turns: 0, bow: span(-1, 1), ...more }; spells.push(s); return s; }
  function hit(s, t) {
    const p = people[s.to], by = people[s.from]; p.out = t + R.out; p.how = RUNES[s.rune].id; const power = Math.min(4, RUNES[s.rune].power + s.turns); if (by) by.hits += power;
    if (phase === 'play') { life[p.side] = Math.max(0, life[p.side] - power / full(p.side)); last = 1 - p.side; } emit({ type: 'hit', s, power });
  }
  function endRound(t, side) { wins[side]++; spells = []; done = { side, round, out: life[1 - side] <= 0 }; emit({ type: 'round', side, round }); S.go('pause', t); }
  /* ---------- the computer's owls. They only stand in where a side is short of people ---------- */
  function think(pid, t) {
    const p = people[pid]; if (p.out > t) { p.aim = null; p.pen = false; p.next = Math.max(p.next, p.out + .4); return; } if (t < p.next) return;
    if (!p.aim) { const c = coming(pid)[0]; if (c && c.t1 - t < 3.6 && rnd() < .72) p.aim = { rune: c.rune }; else p.aim = { rune: Math.floor(rnd() * may()) }; p.pen = true; p.next = t + span(.9, 1.7); return; }
    const k = p.aim.rune, q = span(.38, .93); p.aim = null; p.pen = false; S.cast(pid, RUNES.map((_, i) => (i === k ? q : .1)), t); p.next = t + span(.6, 2.2);
  }
  const S = {
    people, get phase() { return phase; }, get round() { return round; }, get spells() { return spells; }, get wins() { return wins; }, get life() { return life; }, get knot() { return knot; }, get done() { return done; }, get sudden() { return sudden; }, get since() { return t0; }, may, coming, list,
    remain: (t) => Math.max(0, ({ play: R.secs, pause: R.pause, ready: R.ready, clash: R.clash }[phase] || 0) - (t - t0)),
    join(pid, side, bot = false) { const p = people[pid]; if (p) { p.on = true; p.side = side; } else people[pid] = fresh(side, bot); return people[pid]; },
    /** Somebody is away for a while: nobody aims at them, and what was on its way is gone. */
    away(pid) { const p = people[pid]; if (!p || !p.on) return; p.on = false; p.pen = false; spells = spells.filter((s) => s.to !== pid); }, drop(pid) { S.away(pid); delete people[pid]; },
    begin(t) { round = 0; wins = [0, 0]; done = null; Object.values(people).forEach((p) => Object.assign(p, fresh(p.side, p.bot), { on: p.on })); S.go('play', t); },
    go(p, t) {
      if (p === 'idle') round = 0; phase = p; t0 = t; spells = []; Object.values(people).forEach((q) => { q.out = 0; q.aim = null; q.pen = false; q.next = t + span(.8, 2.4); });
      if (p === 'play') { life = [1, 1]; last = -1; sudden = false; } if (p === 'clash') knot = 0; emit({ type: 'phase', phase, round });
    },
    pen(pid, down) { if (people[pid]) people[pid].pen = down; },
    /** What somebody drew. scores = how good it is as each of the shapes (read() in runes.js). Gives what became of it. */
    cast(pid, scores, t) {
      const p = people[pid]; if (!p || !p.on || !['warm', 'play'].includes(phase)) return null; if (p.out > t) return { what: 'out' };
      const L = coming(pid), n = may(); let s = null, k = -1; for (const c of L) if (which(scores, c.rune, n) === c.rune) { s = c; k = c.rune; break; } if (k < 0) k = which(scores, -1, n);
      if (k < 0) { p.misses++; emit({ type: 'miss', pid }); return { what: 'miss' }; } const q = scores[k], great = q >= GREAT; p.q += q; p.casts++; if (great) p.great++;
      if (s) {
        spells.splice(spells.indexOf(s), 1); p.blocks++;
        // A shield drawn with a steady hand throws the spell back, faster and stronger.
        if (great && people[s.from] && people[s.from].on) { p.backs++; const b = throwOne(pid, s.from, s.rune, t, Math.max(R.quick, (s.fly || ROUNDS[round].fly) * .8), { turns: s.turns + 1, fly: Math.max(R.quick, (s.fly || ROUNDS[round].fly) * .8) }); emit({ type: 'back', pid, s, b, great }); return { what: 'back', rune: k, great }; }
        emit({ type: 'block', pid, s, great }); return { what: 'block', rune: k, great };
      }
      if (t < p.rest) return { what: 'rest', rune: k }; p.rest = t + R.rest; const to = target(p.side, t); if (!to) { emit({ type: 'puff', pid, rune: k }); return { what: 'puff', rune: k, great }; }
      const fly = ROUNDS[round].fly * (great ? .84 : 1) * (phase === 'warm' ? 1.15 : 1), b = throwOne(pid, to, k, t, fly, { fly, great }); emit({ type: 'cast', pid, s: b, great }); return { what: 'cast', rune: k, great, to };
    },
    /* The clash: everybody holds their wand on a star of their own, and the stars won't hold still. */
    spot(pid, t, wide = 16 / 9) {
      const p = people[pid], L = list(p.side), i = L.indexOf(pid), n = L.length, cols = n > 6 ? 3 : n > 3 ? 2 : 1, rows = Math.ceil(n / cols), c = Math.floor(i / rows), r = i % rows, inRow = Math.min(rows, n - c * rows), zone = wide * .5 - .2;
      const s = Math.max(0, t - t0), k = .35 + .65 * Math.min(1, s / 9), cell = Math.min(.12, .26 / rows), x = .1 + zone * ((c + .5) / cols), y = .25 + .51 * ((r + .5) / inRow), m = (i * 2.4 + p.side * 1.3);
      return { x: (p.side ? wide - x : x) + Math.sin(s * .9 * k + m) * .05 * k * 1.4, y: y + Math.sin(s * 1.25 * k + m * 1.7) * cell * .5 * k, r: n > 6 ? .043 : .06 };
    },
    /** Where somebody's wand is. Only counts in the clash. */
    at(pid, x, y, t) { const p = people[pid]; if (p) { p.x = x; p.y = y; p.seen = t; } },
    step(t, dt = 1 / 60, wide = 16 / 9) {
      if (phase === 'warm' || phase === 'play') {
        list().filter((p) => people[p].bot).forEach((p) => think(p, t));
        for (const s of spells.slice()) {
          const p = people[s.to]; if (!p) { spells.splice(spells.indexOf(s), 1); continue; } if (t < s.t1 + R.grace) continue;
          if (p.pen && p.out < t && t < s.t1 + R.hover) { s.wait = t - s.t1; continue; }
          spells.splice(spells.indexOf(s), 1); hit(s, t); if (phase === 'play' && life[p.side] <= 0) { endRound(t, 1 - p.side); return; } if (phase === 'play' && sudden) { endRound(t, 1 - p.side); return; }
        }
        if (phase === 'play' && t - t0 >= R.secs) {
          if (Math.abs(life[0] - life[1]) > 1e-6) { endRound(t, life[0] > life[1] ? 0 : 1); return; } if (!sudden) { sudden = true; emit({ type: 'sudden' }); }
          if (t - t0 >= R.secs + R.sudden) { const b = [0, 1].map((s) => list(s).reduce((n, p) => n + people[p].blocks, 0) / Math.max(1, list(s).length)); endRound(t, b[0] === b[1] ? (rnd() < .5 ? 0 : 1) : b[0] > b[1] ? 0 : 1); }
        }
      } else if (phase === 'pause') { if (t - t0 >= R.pause) { if (round < ROUNDS.length - 1) { round++; S.go('play', t); } else S.go('ready', t); } }
      else if (phase === 'ready') { if (t - t0 >= R.ready) S.go('clash', t); }
      else if (phase === 'clash') {
        const pull = [0, 0]; for (const side of [0, 1]) { const L = list(side); for (const pid of L) {
          const p = people[pid], q = S.spot(pid, t, wide); if (p.bot) { p.still += (rnd() - .5) * .5 * Math.sqrt(dt * 60) * .3; p.still *= .985; p.x = q.x + p.still * .09; p.y = q.y + Math.sin(t * 2 + q.x * 9) * .02; p.seen = t; }
          const d = t - p.seen < .6 ? Math.hypot(p.x - q.x, p.y - q.y) / q.r : 9, v = d < .55 ? 1 : d < 1.25 ? .6 : 0; p.hold += (v - p.hold) * Math.min(1, dt * 7); p.held += v * dt; pull[side] += v / L.length; } }
        knot = Math.max(-1, Math.min(1, knot + (pull[0] - pull[1]) * dt * .3)); // to the right = Ember pushes
        if (Math.abs(knot) >= 1 || t - t0 >= R.clash) { let w = knot > 0 ? 0 : 1; if (Math.abs(knot) < .004) { const h = [0, 1].map((s) => list(s).reduce((n, p) => n + people[p].held, 0) / Math.max(1, list(s).length)); w = h[0] === h[1] ? (rnd() < .5 ? 0 : 1) : h[0] > h[1] ? 0 : 1; } wins[w] += R.worth; done = { side: w, round: 3 }; emit({ type: 'clash', side: w }); S.go('over', t); emit({ type: 'over' }); }
      }
    },
    get winner() { return wins[0] > wins[1] ? 0 : 1; }
  };
  return S;
}
