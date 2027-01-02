// The game itself: the mountain, its tunnels, what a hand may do in them, and the yeti. No page in here, so the computer can play it in the tests.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
// A treasure sits in a ball of ice. The ball is what touches the walls, so what you see is exactly what counts.
export const KINDS = ['tsinelas', 'mic', 'halohalo', 'tabo', 'duck', 'glasses', 'jeep', 'parol'];
export const SIZES = [{ r: .027, pts: 50 }, { r: .032, pts: 75 }, { r: .038, pts: 100 }], GOLD = { r: .038, pts: 200 };
// clear = the room on each side of a middle-sized ball, amp = how far a tunnel bends, worth = what the points are multiplied by.
export const ROUNDS = [
  { name: 'Easy does it', say: 'Wide tunnels. Get a feel for it.', secs: 40, clear: .054, amp: .014, bends: 1, worth: 1 },
  { name: 'Around the bend', say: 'The tunnels curve. Double points.', secs: 45, clear: .041, amp: .052, bends: 1.5, worth: 2 },
  { name: 'Steady as ice', say: 'Narrow and crooked. Triple points.', secs: 50, clear: .031, amp: .075, bends: 2.2, worth: 3 }];
const WARM = { clear: .05, amp: .02, bends: .8, worth: 0, secs: 1e9 };
export const R = { pick: .06, soft: .016, scrape: .35, stun: 1.1, slide: .55, slip: .14, lost: 1.5, settle: 1.5, look: 2.5, still: .07, after: .7, caught: 50, steady: 50, gap: 11, most: 4 };
// pick = how near the tongs have to be. soft = this far into the wall is only a scrape, and a scrape may last this long (scrape). Deeper or longer, and the ice cracks.
// Somebody who cracks several in a row gets a little more leeway each time, until one is out: this is for grandmothers, too.
// slip = a thumb that lets go for less than this never let go. settle = from "Don't move!" until he looks, look = how long he looks, still = further than this is moving.
// ease = the choice on the big screen: wider tunnels or narrower ones.
export const EASE = { easy: 1.35, normal: 1, hard: .8 };
// The same hand has the same chance wherever people sit: k = 1 in the middle, more from far away, where a small turn goes further on the screen.

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
// The snow on top: higher in the middle, where he sleeps.
export const surface = (x, wide, top) => top + .035 * (1 - Math.cos((x / wide - .5) * TAU * .9)) / 2 + .006 * Math.sin(x * 23) + .004 * Math.sin(x * 41 + 1);

export function dig({ wide = 16 / 9, full = wide, left = 0, top = .29, bottom = .87, k = 1, ease = 1, rnd = Math.random, level = ROUNDS[0] }) {
  const mid = SIZES[1].r, hw = level.clear * k * ease + mid, W = wide - left, need = 2 * hw + 2 * level.amp + .085, n = clamp(Math.floor((W - .04) / need), 1, 10), each = W / n, room = Math.min(each / 2 - .016, hw + .04, .13), T = [];
  for (let i = 0; i < n; i++) {
    const cx = left + each * (i + .5), y0 = bottom - room, a = Math.min(level.amp, each / 2 - hw - .02), turn = rnd() < .5 ? 1 : -1, ph = rnd() * .6, bends = level.bends * (.85 + rnd() * .3), P = [];
    const at = (s) => { const y = y0 + (top - .06 - y0) * s; return { x: cx + turn * a * Math.sin(bends * Math.PI * s + ph) * smooth(s * 3.2) * (a > 0 ? 1 : 0), y }; };
    let o = null, len = 0; for (let j = 0; j <= 400; j++) { const p = at(j / 400), d = o ? Math.hypot(p.x - o.x, p.y - o.y) : 0; if (o && d < .006 && j < 400) continue; len += d; o = { x: p.x, y: p.y, s: len }; P.push(o); }
    // The cave at the bottom is round and roomy, the tunnel starts where it ends, and the way out opens up a little.
    const out = P.find((p) => p.y < surface(p.x, full, top)) || P[P.length - 1]; P.forEach((p) => { const cave = p.s < room ? Math.sqrt(Math.max(0, room * room - p.s * p.s)) : 0; p.w = Math.max(p.s < room * .3 ? room : cave, hw + .022 * smooth(1 - (out.s - p.s) / .07)); });
    T.push({ i, path: P, len: out.s, x: cx, y: y0, room, hw });
  }
  return T;
}
// How far a ball at this place is into the wall: below zero is free. near = the place on the tunnel's middle that's closest.
export function into(T, x, y, r) { let best = Infinity, near = null; for (const p of T.path) { const d = Math.hypot(x - p.x, y - p.y) - p.w; if (d < best) { best = d; near = p; } } return { deep: best + r, near }; }
const along = (T, s) => { const P = T.path; for (let i = 1; i < P.length; i++) if (P[i].s >= s) { const a = P[i - 1], b = P[i], k = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } return P[P.length - 1]; };

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'rest', round = 0, t0 = 0, last = 0, k = 1, tunnels = [], things = [], id = 0, noise = 0, yeti = 'sleep', yetiAt = 0, wakeAt = 0, goldAt = 0, top = .29, full = wide, L = WARM, bagBefore = ''; const people = {};
  const any = (A) => A[Math.floor(rnd() * A.length)], span = (a, b) => a + (b - a) * rnd();
  const fresh = () => ({ pts: 0, out: 0, cracks: 0, grabs: 0, steady: 0, caught: 0, scrapes: 0, row: 0, secs: 0, x: 0, y: 0, t: -9, grip: false, used: false, openAt: 0, hold: null, scr: 0, stun: 0, since: 0, ref: null, moved: false, trail: [] });
  const person = (pid) => people[pid] || (people[pid] = fresh()), playing = () => Math.max(1, Object.values(people).filter((p) => p.on !== false).length);
  const home = (T) => { const A = things.filter((o) => o.tun === T.i && !o.by); let best = null, far = -1; for (let i = 0; i < 9; i++) { const a = i * 2.4 + rnd(), d = i ? (T.room - .042) * (.45 + .55 * ((i % 3) / 2)) : 0, p = { x: T.x + Math.cos(a) * d, y: T.y + Math.sin(a) * d }, m = Math.min(1, ...A.map((o) => Math.hypot(o.hx - p.x, o.hy - p.y))); if (m > far + .004) { far = m; best = p; } } return best; };
  function put(T, t, gold) {
    const h = home(T), s = gold ? GOLD : any(SIZES), kinds = KINDS.filter((x) => x !== bagBefore); bagBefore = any(kinds);
    const o = { id: ++id, kind: bagBefore, gold: !!gold, r: s.r, pts: s.pts * L.worth, tun: T.i, hx: h.x, hy: h.y, x: h.x, y: h.y, by: null, back: null, born: t, a: span(-.3, .3) }; things.push(o); return o;
  }
  // Enough for everybody in every cave, so nobody waits for a turn.
  function fill(t, all) { const want = clamp(Math.ceil(Math.max(tunnels.length, playing() * 1.3) / tunnels.length), 1, R.most); for (const T of tunnels) { T.next = T.next || 0; const have = things.filter((o) => o.tun === T.i && !o.by).length; if (have >= want) { T.next = 0; continue; } if (all) { for (let i = have; i < want; i++) put(T, t); continue; } if (!T.next) T.next = t + .5; else if (t >= T.next) { T.next = 0; put(T, t); } } }
  function letGo(pid, p, why, t) {
    const o = p.hold; if (!o) return; p.secs += t - p.since; const T = tunnels[o.tun], q = into(T, o.x, o.y, o.r).near; o.by = null; o.back = { s: q.s, x: o.x - q.x, y: o.y - q.y, t }; p.hold = null; p.scr = 0; p.openAt = 0; emit({ type: why, pid, o, x: o.x, y: o.y });
  }
  function crack(pid, p, t) { p.cracks++; p.row++; p.stun = t + R.stun; p.used = true; const o = p.hold; letGo(pid, p, 'crack', t); if (phase === 'play') { noise += 1 / (4 + playing() * .6); if (noise >= 1 && yeti === 'sleep') wake(t); } return o; }
  function wake(t) { noise = Math.max(noise, 1); if (t - t0 > L.secs - R.settle - R.look - 1) { noise = .9; return; } yeti = 'stir'; yetiAt = t; emit({ type: 'stir' }); }
  function grab(pid, p, t) {
    if (!p.grip || p.used || p.hold || t < p.stun || phase === 'rest') return; let best = null, d = Infinity; const from = t - .15;
    for (const o of things) { if (o.by) continue; for (const q of p.trail) { if (q.t < from) continue; const m = Math.hypot(q.x - o.x, q.y - o.y) - o.r * .4; if (m < R.pick && m < d) { d = m; best = o; } } }
    if (!best) return; p.hold = best; p.used = true; best.by = pid; best.back = null; best.off = { x: best.x - p.x, y: best.y - p.y, t }; p.grabs++; p.since = t; p.scr = 0; emit({ type: 'grab', pid, o: best, x: best.x, y: best.y });
  }
  // The ball in somebody's tongs goes to x, y. A quick move is looked at bit by bit, so nothing jumps through a wall.
  function carry(pid, p, x, y, t, dt) {
    const o = p.hold, T = tunnels[o.tun], f = 1 - smooth((t - o.off.t) / .3), X = x + o.off.x * f, Y = y + o.off.y * f, n = clamp(Math.ceil(Math.hypot(X - o.x, Y - o.y) / .008), 1, 60), x0 = o.x, y0 = o.y; let worst = -1; o.wall = null;
    const kind = 1 + .5 * Math.min(3, p.row), safe = yeti === 'look' || t < safeUntil;
    for (let i = 1; i <= n; i++) {
      o.x = x0 + (X - x0) * i / n; o.y = y0 + (Y - y0) * i / n;
      if (o.y < surface(o.x, full, top) - o.r * .2 && into(T, o.x, o.y, 0).near.s > T.len * .7) { won(pid, p, o, t); return; }
      const q = into(T, o.x, o.y, o.r); worst = Math.max(worst, q.deep); if (q.deep > 0) o.wall = { x: o.x + (o.x - q.near.x) / (Math.hypot(o.x - q.near.x, o.y - q.near.y) || 1) * o.r, y: o.y + (o.y - q.near.y) / (Math.hypot(o.x - q.near.x, o.y - q.near.y) || 1) * o.r };
      if (safe) continue; if (q.deep > R.soft * k * kind) { crack(pid, p, t); return; }
    }
    if (worst > 0 && !safe) { if (!p.scr) { p.scrapes++; emit({ type: 'scrape', pid, o }); } p.scr += Math.max(dt, .001); if (p.scr > R.scrape * kind) crack(pid, p, t); } else if (p.scr) p.scr = Math.max(0, p.scr - dt * 1.5);
  }
  let safeUntil = 0;
  function won(pid, p, o, t) { p.secs += t - p.since; p.hold = null; p.scr = 0; p.row = 0; p.out++; p.pts += o.pts; things.splice(things.indexOf(o), 1); emit({ type: 'out', pid, o, pts: o.pts, x: o.x, y: o.y }); }
  const S = {
    get phase() { return phase; }, get round() { return round; }, get level() { return L; }, get things() { return things; }, get tunnels() { return tunnels; }, get noise() { return Math.min(1, noise); }, get yeti() { return yeti; }, get yetiAt() { return yetiAt; }, get top() { return top; }, get full() { return full; }, people, person,
    remain: (t) => (phase === 'play' ? Math.max(0, L.secs - (t - t0)) : 0),
    /** A new mountain. where = { wide, left, top, bottom, k, ease } for this screen. round 0 = trying it out in the lobby. */
    build(n, where, t) { round = n; L = n ? ROUNDS[n - 1] : WARM; wide = where.wide; full = where.full || wide; k = where.k || 1; top = where.top; Object.values(people).forEach((p) => { p.hold = null; p.scr = 0; p.stun = 0; }); things = []; tunnels = dig({ ...where, rnd, level: L }); noise = 0; yeti = 'sleep'; phase = 'rest'; fill(t, true); },
    go(t, how = 'play') { phase = how; t0 = last = t; noise = 0; yeti = 'sleep'; safeUntil = 0; wakeAt = t + L.secs * span(.42, .7); goldAt = t + span(6, 16); if (how === 'play') fill(t, true); },
    stop(t) { Object.keys(people).forEach((pid) => letGo(pid, people[pid], 'slip', t)); phase = 'rest'; yeti = 'sleep'; },
    clear() { Object.keys(people).forEach((pid) => { const on = people[pid].on; people[pid] = fresh(); people[pid].on = on; }); },
    step(t) {
      const dt = clamp(t - last, 0, .1); last = t;
      for (const o of things) if (o.back) { const b = o.back, T = tunnels[o.tun], q = t - b.t; b.s = Math.max(0, b.s - R.slide * dt * Math.min(1, .25 + q * 2)); const a = along(T, b.s), e = Math.max(0, 1 - q * 4), h = smooth(1 - b.s / .1); o.x = (a.x + b.x * e) * (1 - h) + o.hx * h; o.y = (a.y + b.y * e) * (1 - h) + o.hy * h; if (!b.s && e <= 0) { o.back = null; o.x = o.hx; o.y = o.hy; } }
      for (const pid of Object.keys(people)) { const p = people[pid]; if (p.hold && t - p.t > R.lost) letGo(pid, p, 'slip', t); if (p.openAt && t - p.openAt > R.slip) { p.openAt = 0; p.grip = p.used = false; letGo(pid, p, 'slip', t); } }
      if (phase === 'rest') return; fill(t, false);
      if (phase !== 'play') return;
      if (goldAt && t >= goldAt) { goldAt = 0; const o = put(any(tunnels), t, true); emit({ type: 'gold', o }); }
      if (yeti === 'sleep') { noise = Math.max(0, noise - dt * .015); if (wakeAt && t >= wakeAt) { wakeAt = 0; if (noise < 1) wake(t); } }
      else if (yeti === 'stir' && t - yetiAt > R.settle) { yeti = 'look'; yetiAt = t; wakeAt = 0; for (const p of Object.values(people)) { p.ref = p.on === false || t - p.t > .6 ? null : { x: p.x, y: p.y }; p.moved = false; } emit({ type: 'look' }); }
      else if (yeti === 'look' && t - yetiAt > R.look) {
        yeti = 'sleep'; noise = 0; safeUntil = t + R.after; const good = []; for (const pid of Object.keys(people)) { const p = people[pid]; if (p.hold && p.ref && !p.moved) { p.pts += R.steady * L.worth; p.steady++; good.push(pid); emit({ type: 'steady', pid, pts: R.steady * L.worth, x: p.x, y: p.y }); } p.ref = null; } emit({ type: 'asleep', good });
      }
      if (t - t0 >= L.secs) { S.stop(t); emit({ type: 'over' }); }
    },
    /** Somebody's hand is at x, y at the moment t, with the tongs closed or open (grip). */
    hand(pid, x, y, t, grip) {
      const p = person(pid), dt = clamp(t - p.t, 0, .1); p.t = Math.max(p.t, t); p.x = x; p.y = y; p.trail.push({ x, y, t }); while (p.trail.length > 2 && t - p.trail[0].t > .25) p.trail.shift();
      if (grip) { if (!p.grip) { p.grip = true; p.used = false; } p.openAt = 0; } else if (p.grip) { if (!p.hold) { p.grip = p.used = false; } else if (!p.openAt) p.openAt = t; }
      if (phase === 'rest') return;
      if (yeti === 'look' && p.ref && !p.moved && Math.hypot(x - p.ref.x, y - p.ref.y) > R.still * k) { p.moved = true; p.caught++; const lose = Math.min(p.pts, R.caught); p.pts -= lose; p.stun = yetiAt + R.look + .2; p.used = true; emit({ type: 'caught', pid, pts: -lose, x, y }); letGo(pid, p, 'slip', t); }
      if (p.hold) carry(pid, p, x, y, t, dt); else grab(pid, p, t);
    },
    drop(pid) { if (people[pid]) { letGo(pid, people[pid], 'slip', last); delete people[pid]; } },
    wake(t) { if (phase === 'play' && yeti === 'sleep') wake(t); },
    // Who's ahead. The same points, the same place.
    table() { const A = Object.keys(people).map((pid) => ({ pid, ...people[pid] })).sort((a, b) => b.pts - a.pts || a.cracks - b.cracks); A.forEach((p, i) => { p.place = i && A[i - 1].pts === p.pts ? A[i - 1].place : i + 1; }); return A; }
  };
  return S;
}
