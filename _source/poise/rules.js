// The game itself: what a hand may do in the tunnels, the surprises, and the yeti. The mountains are in maps.js, what a game is made of in plan.js. No page in here, so the computer can play it in the tests.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
// A treasure sits in a ball of ice. The ball is what touches the walls, so what you see is exactly what counts.
import { dig, into, surface } from './maps.js';
import { LEVELS, TWISTS, AVALANCHE, EVERY, QUICK, halfOf } from './plan.js';
export const KINDS = ['tsinelas', 'mic', 'halohalo', 'tabo', 'duck', 'glasses', 'jeep', 'parol', 'ball', 'remote', 'uke', 'fan', 'cooker', 'crown', 'fish', 'cake'];
export const SIZES = [{ r: .027, pts: 50 }, { r: .032, pts: 75 }, { r: .038, pts: 100 }], GOLD = { r: .038, pts: 200 };
export const HEAVY = { r: .046, pts: 150 };
const WARM = { map: 'lobby', tw: '', clear: .05, worth: 0, secs: 1e9 };
export const R = { pick: .06, soft: .016, scrape: .35, stun: 1.1, slide: .55, slip: .14, lost: 1.5, settle: 1.5, look: 2.5, still: .07, after: .7, caught: 50, steady: 50, most: 6, mine: 4, wait: 12, apart: .17, melt: 8, try: 12 };
// pick = how near the tongs have to be. soft = this far into the wall is only a scrape, and a scrape may last this long (scrape). Deeper or longer, and the ice cracks.
// Somebody who cracks several in a row gets a little more leeway each time, until one is out: this is for grandmothers, too.
// slip = a thumb that lets go for less than this never let go. settle = from "Don't move!" until he looks, look = how long he looks, still = further than this is moving.
// apart = how far two people may be from the ball they lift together. melt = seconds until a ball has lost all it can lose. try = how long everybody may try a tricky surprise.
// A long way out has ledges. A ball that cracks slides back to the last ledge it passed, not all the way. For a moment (mine) only the one who carried it may take it again, and when nobody comes (wait) it rolls home.
// The same hand has the same chance wherever people sit: k = 1 in the middle, more from far away, where a small turn goes further on the screen. Near is never narrower.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
// Halfway between two points of a tunnel, s along its way.
const along = (T, s) => { const P = T.path; for (let i = 1; i < P.length; i++) if (P[i].s >= s) { const a = P[i - 1], b = P[i], k = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } return P[P.length - 1]; };
// His snores (gust): he breathes in, and then everything in somebody's tongs is blown away from him. 0 to 1.
export const SNORE = { every: 5.5, from: 2.6, len: 1.9 }; export const blow = (q) => { const k = ((q % SNORE.every) - SNORE.from) / SNORE.len; return k > 0 && k < 1 ? Math.sin(k * Math.PI) ** 1.4 : 0; };

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'rest', t0 = 0, last = 0, k = 1, tunnels = [], things = [], id = 0, noise = 0, yeti = 'sleep', yetiAt = 0, wakeAt = 0, goldAt = 0, top = .3, full = wide, L = WARM, V = LEVELS.medium, tw = '', twAt = 0, twN = 0, order = [], bag = [], safeUntil = 0; const people = {};
  const any = (A) => A[Math.floor(rnd() * A.length)], span = (a, b) => a + (b - a) * rnd();
  const fresh = () => ({ pts: 0, out: 0, cracks: 0, grabs: 0, steady: 0, caught: 0, scrapes: 0, row: 0, secs: 0, x: 0, y: 0, sx: 0, t: -9, grip: false, used: false, openAt: 0, hold: null, scr: 0, stun: 0, since: 0, ref: null, moved: false, trail: [] });
  const person = (pid) => people[pid] || (people[pid] = fresh()), playing = () => Math.max(1, Object.values(people).filter((p) => p.on !== false).length), caves = () => tunnels.filter((T) => !T.hall && !T.twin), live = () => phase === 'play' || phase === 'try';
  // How far the mountain has swayed to the side.
  const shift = (t) => (tw === 'sway' && live() ? .034 * k * Math.sin((t - twAt) * 1.15) * smooth((t - twAt) / 2) : 0);
  const spot = (T) => { const A = things.filter((o) => o.tun === T.i && !o.by && !o.base); let best = null, far = -1; for (let i = 0; i < 11; i++) { const a = i * 2.4 + rnd(), d = i ? Math.max(0, T.room - .044) * (.45 + .55 * ((i % 3) / 2)) : 0, p = { x: T.x + Math.cos(a) * d, y: T.y + Math.sin(a) * d }, m = Math.min(1, ...A.map((o) => Math.hypot(o.hx - p.x, o.hy - p.y))); if (m > far + .004) { far = m; best = p; } } return best; };
  function put(T, t, gold, heavy) {
    const h = spot(T), s = heavy ? HEAVY : gold ? GOLD : any(SIZES); if (!bag.length) bag = KINDS.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const o = { id: ++id, kind: bag.pop(), gold: !!(gold || heavy), need: heavy ? 2 : 1, r: s.r, pts: (gold && tw === 'gold' ? 150 : s.pts) * L.worth, tun: T.i, hx: h.x, hy: h.y, x: h.x, y: h.y, vx: 0, vy: 0, by: null, with: null, held: 0, base: 0, back: null, born: t, a: span(-.3, .3) }; things.push(o); return o;
  }
  // Enough for everybody in every cave, so nobody waits for a turn. Where two have to lift, half of them are big ones.
  function fill(t, all) { const C = caves(), want = clamp(Math.ceil(Math.max(C.length, playing() * 1.3, 4) / C.length), 1, R.most), add = (T) => put(T, t, tw === 'gold', tw === 'pair' && things.filter((o) => o.need > 1).length <= things.length * .5); for (const T of C) { T.next = T.next || 0; const have = things.filter((o) => o.tun === T.i && !o.by && !o.base).length; if (have >= want) { T.next = 0; continue; } if (all) { for (let i = have; i < want; i++) add(T); continue; } if (!T.next) T.next = t + .4; else if (t >= T.next) { T.next = 0; add(T); } } }
  // One of the people who hold a ball lets go of it. The other one, if there is one, still holds it, but can't lift it alone.
  function letGo(pid, p, why, t) {
    const o = p.hold; if (!o) return; p.secs += t - p.since; p.hold = null; p.scr = 0; p.openAt = 0; if (o.by === pid) { o.by = o.with; o.with = null; } else o.with = null; emit({ type: why, pid, o, x: o.x, y: o.y });
    if (o.by) { const q = people[o.by]; q.off = null; return; } const at = into(tunnels.filter((x) => !x.hall && x.group === tunnels[o.tun].group), o.x, o.y, o.r), T = at.tun || tunnels[o.tun], q = at.near || T.path[0]; o.tun = T.i; o.base = Math.max(0, ...T.rest.filter((s) => s < q.s + .015)); o.mine = o.base ? { pid, t: t + R.mine } : null; o.vx = o.vy = 0; o.back = { s: q.s, x: o.x - q.x, y: o.y - q.y, t };
  }
  function crack(pid, p, t) {
    const o = p.hold, both = [o.by, o.with].filter(Boolean); both.forEach((b) => { const q = people[b]; q.cracks++; q.row++; q.stun = t + R.stun; q.used = true; letGo(b, q, 'crack', t); });
    if (phase === 'play') { noise += V.noise * (tw === 'light' ? 1.5 : 1) / (4 + playing() * .6); if (noise >= 1 && yeti === 'sleep') wake(t); }
  }
  function wake(t) { noise = Math.max(noise, 1); if (phase === 'play' && t - t0 > L.secs - R.settle - R.look - 1) { noise = .9; return; } yeti = 'stir'; yetiAt = t; emit({ type: 'stir' }); }
  function grab(pid, p, t) {
    if (!p.grip || p.used || p.hold || t < p.stun || phase === 'rest') return; let best = null, d = Infinity; const from = t - .15;
    for (const o of things) { if (o.by && (o.need < 2 || o.with || o.by === pid)) continue; if (o.mine && o.mine.pid !== pid && t < o.mine.t && people[o.mine.pid]) continue; for (const q of p.trail) { if (q.t < from) continue; const m = Math.hypot(q.x - o.x, q.y - o.y) - o.r * .4; if (m < R.pick && m < d) { d = m; best = o; } } }
    if (!best) return; const o = best; p.hold = o; p.used = true; if (o.by) o.with = pid; else o.by = pid; o.back = null; o.mine = null; p.ledge = o.base; p.grabs++; p.since = t; p.scr = 0; const c = middle(o); o.off = { x: o.x - c.x, y: o.y - c.y, t }; emit({ type: 'grab', pid, o, x: o.x, y: o.y, both: !!o.with });
  }
  // Where the hands that hold a ball want it: one hand, or halfway between two.
  const middle = (o) => { const a = people[o.by], b = people[o.with]; return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : { x: a.x, y: a.y }; };
  // The ball goes where the tongs go. A quick move is looked at bit by bit, so nothing jumps through a wall.
  function carry(pid, p, t, dt) {
    const o = p.hold; o.held += o.by === pid ? dt : 0; o.wall = null;
    if (o.need > 1 && (!o.with || Math.hypot(p.x - o.x, p.y - o.y) > R.apart * Math.max(1, k))) { if (o.with) letGo(pid, p, 'slip', t); return; }
    const c = middle(o), f = 1 - smooth((t - o.off.t) / .3); let X = c.x + o.off.x * f, Y = c.y + o.off.y * f;
    if (tw === 'gust') X += (o.x < full / 2 ? -1 : 1) * .046 * k * blow(t - twAt);
    if (tw === 'string') { // it hangs a little under the tongs and swings after them
      const n = clamp(Math.ceil(dt / .008), 1, 14), h = dt / n, w = 7.2, z = .3; Y += .05 * (1 - f); let x = o.x, y = o.y; for (let i = 0; i < n; i++) { o.vx += (w * w * (X - x) - 2 * z * w * o.vx) * h; o.vy += (w * w * 1.6 * (Y - y) - 2 * .6 * w * o.vy) * h; x += o.vx * h; y += o.vy * h; } X = x; Y = y;
    }
    const n = clamp(Math.ceil(Math.hypot(X - o.x, Y - o.y) / .008), 1, 60), x0 = o.x, y0 = o.y, safe = yeti === 'look' || t < safeUntil, kind = V.kind * (1 + .5 * Math.min(3, p.row)); let worst = -1;
    for (let i = 1; i <= n; i++) {
      o.x = x0 + (X - x0) * i / n; o.y = y0 + (Y - y0) * i / n; if (o.y < surface(o.x, full, top) - o.r * .2 && into(tunnels, o.x, o.y, 0).deep < .03) { won(o, t); return; }
      const q = into(tunnels, o.x, o.y, o.r); worst = Math.max(worst, q.deep); if (q.deep > 0 && q.near) { const m = Math.hypot(o.x - q.near.x, o.y - q.near.y) || 1; o.wall = { x: o.x + (o.x - q.near.x) / m * o.r, y: o.y + (o.y - q.near.y) / m * o.r }; }
      if (q.tun && q.tun.rest.length) { const z = Math.max(0, ...q.tun.rest.filter((s) => s < q.near.s)); if (z > (o.far || 0)) { o.far = z; emit({ type: 'ledge', pid, o, x: o.x, y: o.y }); } }
      if (!safe && q.deep > R.soft * Math.max(1, k) * kind) { crack(pid, p, t); return; }
    }
    if (worst > 0 && !safe) { if (!p.scr) { p.scrapes++; emit({ type: 'scrape', pid, o }); } p.scr += Math.max(dt, .001); if (p.scr > R.scrape * kind) crack(pid, p, t); } else if (p.scr) p.scr = Math.max(0, p.scr - dt * 1.5);
  }
  // What a ball is worth right now.
  const worth = (o) => (tw === 'melt' ? Math.max(25 * (L.worth || 1), Math.round(o.pts * 2 * (1 - .75 * Math.min(1, o.held / R.melt)) / 5) * 5) : o.pts) * (L.worth ? 1 : 0);
  function won(o, t) { const pts = phase === 'try' ? 0 : worth(o); things.splice(things.indexOf(o), 1); [o.by, o.with].filter(Boolean).forEach((pid, i) => { const p = people[pid]; p.secs += t - p.since; p.hold = null; p.scr = 0; p.row = 0; p.out++; p.pts += pts; emit({ type: 'out', pid, o, pts, x: o.x + i * .09, y: o.y, second: !!i }); }); }
  // Another surprise takes over (the avalanche).
  function turn(to, t) { tw = to; twAt = t; wakeAt = to === 'light' ? t + 3 : 0; if (to === 'gold') things.forEach((o) => { if (!o.by) { o.gold = true; o.pts = 150 * L.worth; } }); emit({ type: 'twist', tw: to }); }
  const S = {
    get phase() { return phase; }, get level() { return V; }, get round() { return L; }, get things() { return things; }, get tunnels() { return tunnels; }, get noise() { return Math.min(1, noise); }, get yeti() { return yeti; }, get yetiAt() { return yetiAt; }, get top() { return top; }, get full() { return full; }, get tw() { return tw; }, get twAt() { return twAt; }, people, person, shift, worth, blowing: (t) => (tw === 'gust' && live() ? blow(t - twAt) : 0), breath: (t) => (t - twAt) % SNORE.every,
    remain: (t) => (phase === 'play' ? Math.max(0, L.secs - (t - t0)) : phase === 'try' ? Math.max(0, R.try - (t - t0)) : 0),
    /** A new mountain. r = one round of plan(), or nothing for the lobby. at = { wide, left, top, bottom, k } for this screen. */
    build(r, at, level, t) {
      L = r || WARM; V = LEVELS[level] || LEVELS.medium; tw = L.tw === 'avalanche' ? '' : L.tw || ''; twAt = t; wide = at.wide; full = at.full || wide; k = at.k || 1; top = at.top; Object.values(people).forEach((p) => { p.hold = null; p.scr = 0; p.stun = 0; }); things = []; const W = L.tw === 'avalanche' ? AVALANCHE.room : tw ? TWISTS[tw].room : 1, mid = tw === 'gold' ? GOLD.r : SIZES[1].r;
      tunnels = dig(L.map, at, halfOf(L, V, k, W, mid), tw === 'pair' ? HEAVY.r + .012 : .046); tunnels.forEach((T, i) => { T.twin = tunnels.some((o, j) => j < i && !o.hall && Math.hypot(o.x - T.x, o.y - T.y) < .02); }); noise = 0; yeti = 'sleep'; phase = 'rest'; fill(t, true);
    },
    go(t, how = 'play') { phase = how; t0 = last = twAt = t; noise = 0; yeti = 'sleep'; safeUntil = 0; if (how === 'play') things = []; wakeAt = how === 'play' ? t + (tw === 'light' ? 4 : L.secs * span(.42, .7)) : 0; goldAt = how === 'play' && tw !== 'gold' && tw !== 'pair' ? t + span(6, 16) : 0; if (L.tw === 'avalanche') { order = QUICK.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); twN = 0; tw = ''; } fill(t, true); },
    stop(t) { Object.keys(people).forEach((pid) => letGo(pid, people[pid], 'slip', t)); phase = 'rest'; yeti = 'sleep'; },
    clear() { Object.keys(people).forEach((pid) => { const on = people[pid].on; people[pid] = fresh(); people[pid].on = on; }); },
    step(t) {
      const dt = clamp(t - last, 0, .1); last = t;
      for (const o of things) if (o.back) {
        const b = o.back, T = tunnels[o.tun], q = t - b.t; b.s = Math.max(o.base, b.s - R.slide * dt * Math.min(1, .25 + q * 2)); const a = along(T, b.s), e = Math.max(0, 1 - q * 4), h = o.base ? 0 : smooth(1 - b.s / .1); o.x = (a.x + b.x * e) * (1 - h) + o.hx * h; o.y = (a.y + b.y * e) * (1 - h) + o.hy * h;
        if (b.s <= o.base && e <= 0) { o.back = null; if (o.base) o.since = t; else { o.held = 0; o.far = 0; o.x = o.hx; o.y = o.hy; const c = tunnels[o.tun]; if (Math.hypot(c.x - o.hx, c.y - o.hy) > c.room) { o.hx = c.x; o.hy = c.y; } } }
      } else if (o.base && !o.by && t - o.since > R.wait) { o.back = { s: o.base, x: 0, y: 0, t }; o.base = 0; o.mine = null; }
      for (const pid of Object.keys(people)) { const p = people[pid]; if (p.hold && t - p.t > R.lost) letGo(pid, p, 'slip', t); if (p.openAt && t - p.openAt > R.slip) { p.openAt = 0; p.grip = p.used = false; letGo(pid, p, 'slip', t); } }
      if (phase === 'rest') return; fill(t, false); if (phase === 'try' && t - t0 >= R.try) { S.stop(t); emit({ type: 'tried' }); return; }
      if (phase === 'play') {
        if (goldAt && t >= goldAt) { goldAt = 0; const o = put(any(caves()), t, true); emit({ type: 'gold', o }); }
        if (L.tw === 'avalanche' && yeti === 'sleep' && t - t0 > 1.5 + twN * EVERY && twN < Math.min(QUICK.length, Math.floor(L.secs / EVERY))) turn(order[twN++], t);
      }
      if (yeti === 'sleep') { noise = Math.max(0, noise - dt * .015); if (wakeAt && t >= wakeAt) { wakeAt = tw === 'light' ? t + span(8.5, 12) : 0; if (noise < 1) wake(t); } }
      else if (yeti === 'stir' && t - yetiAt > R.settle) { yeti = 'look'; yetiAt = t; for (const p of Object.values(people)) { p.ref = p.on === false || t - p.t > .6 ? null : { x: p.sx, y: p.y }; p.moved = false; } emit({ type: 'look' }); }
      else if (yeti === 'look' && t - yetiAt > R.look) {
        yeti = 'sleep'; noise = 0; safeUntil = t + R.after; const good = [], pts = R.steady * L.worth; for (const pid of Object.keys(people)) { const p = people[pid]; if (p.hold && p.ref && !p.moved) { p.pts += pts; p.steady++; good.push(pid); emit({ type: 'steady', pid, pts, x: p.x, y: p.y }); } p.ref = null; } emit({ type: 'asleep', good });
      }
      if (phase === 'play' && t - t0 >= L.secs) { S.stop(t); emit({ type: 'over' }); }
    },
    /** Somebody's hand is at x, y on the screen at the moment t, with the tongs closed or open (grip). */
    hand(pid, x, y, t, grip) {
      if (tw === 'mirror' && live()) x = full - x; const p = person(pid), dt = clamp(t - p.t, 0, .1); p.sx = x; x -= shift(t); p.t = Math.max(p.t, t); p.x = x; p.y = y; p.trail.push({ x, y, t }); while (p.trail.length > 2 && t - p.trail[0].t > .25) p.trail.shift();
      if (grip) { if (!p.grip) { p.grip = true; p.used = false; } p.openAt = 0; } else if (p.grip) { if (!p.hold) { p.grip = p.used = false; } else if (!p.openAt) p.openAt = t; }
      if (phase === 'rest') return;
      if (yeti === 'look' && p.ref && !p.moved && Math.hypot(p.sx - p.ref.x, y - p.ref.y) > R.still * Math.max(.85, k) * V.still) { p.moved = true; p.caught++; const lose = L.worth ? Math.min(p.pts, R.caught) : 0; p.pts -= lose; p.stun = yetiAt + R.look + .2; p.used = true; emit({ type: 'caught', pid, pts: -lose, x, y }); letGo(pid, p, 'slip', t); }
      if (p.hold) carry(pid, p, t, dt); else grab(pid, p, t);
    },
    /** Is there something to take hold of right where somebody points? For the words on their phone. */
    near(pid) { const p = people[pid]; return !!p && !p.hold && things.some((o) => (!o.by || (o.need > 1 && !o.with)) && Math.hypot(o.x - p.x, o.y - p.y) - o.r * .4 < R.pick); },
    drop(pid) { if (people[pid]) { letGo(pid, people[pid], 'slip', last); delete people[pid]; } },
    wake(t) { if (phase !== 'rest' && yeti === 'sleep') wake(t); },
    // Who's ahead. The same points, the same place.
    table() { const A = Object.keys(people).map((pid) => ({ pid, ...people[pid] })).sort((a, b) => b.pts - a.pts || a.cracks - b.cracks); A.forEach((p, i) => { p.place = i && A[i - 1].pts === p.pts ? A[i - 1].place : i + 1; }); return A; }
  };
  return S;
}
