// The game itself: crews of three on one breath, going down a trench. No page in here, so the computer can play it in the tests.
// Two teams. Each has one crew, or two when it has more than five people (crewsFor). The first half of the crews are team 0 (side), the others team 1.
// Everything is measured in screen heights. Every crew has a lane of its own, w wide: x goes from 0 to w, y is how deep (0 = the surface). Time is in seconds.
// The whole game: set animals free that are stuck in old nets, in one breath. Every dive has a clock, and a crew goes down and up as often as it likes. Whoever they set free counts once the crew is back up for air. Out of air, or not back when the time is up = this breath counts for nothing.
// The deeper, the bigger the animal. It takes all three: the harpoon cuts the net, the rescuer swims over and frees whoever is in it, they leave bubbles for whoever has the air, and with that air they all can stay down longer.
// Everybody swims by themselves, anywhere on their team's half. What they see only goes down or up when the whole crew heads that way (view()): one who stays behind, or goes the other way, holds everybody up. Somebody whose phone lies still doesn't count for that, and is taken along.
// Three jobs: the harpoon cuts nets and shoots creatures over to the other team, the rescuer is quicker (a tap kicks) and frees animals. Little ones they get out of their net alone, the big ones need the harpoon, and air pops bubbles for more of it.
// No tap gets lost: one that comes too early waits until it can be done (R.wait).
import { SITES, GROUPS } from './sites.js';
export const JOBS = ['gun', 'dive', 'air']; // dive = the rescuer
export const M = 12; // meters in one screen height
// The places and their twists are in sites.js. The last dive of a game counts double.
export const ROUNDS = GROUPS;
export const R = { top: .2, air: 26, most: 40, down: .45, side: .55, up: .58, rise: .44, sure: 2.5, calm: 6, idle: 6, bottom: 13.4, tear: 2, body: .034, kick: .85, kickFor: .3, kickCost: .3, kickAgain: .5, see: .3, big: 40, net: .42, bigger: 2.6, pair: 6, reach: .088, cut: .05, shot: 2.9, shotFor: .32, reload: .36, wait: .6, bubble: 1.2, bubbleGap: 2.2, pop: .085, ride: 1.3, rideAt: 1.1, safe: 1.5, ink: 5, wipe: 6, fly: .9, long: 75, hurry: 12, flow: .13, spring: .62, springAir: 1.6, door: 7, lamp: .95, hole: .1, ice: .15, prize: 12, cutWorth: 5, lastCut: 20 };
// flow = how fast the current is. spring = how fast a column of bubbles lifts, springAir = seconds of air it gives per second. door = how many hits a rock takes. lamp = how long a tap lights up the blind hole, and see = how far around whoever tapped. hole = half as wide as the hole in the ice, ice = how deep the ice goes. prize = how many cuts the great net takes. Every one of them is worth cutWorth, and the last one lastCut more: together as much as any whale.
// air, most = seconds of breath at the start, and the most a crew can have. down, side, up = how fast people swim, rise = how fast a crew gets up in the end. sure = how many seconds before it's too late the air diver hears "swim up", and calm = with this much to spare they can go on. idle = after how long a phone that doesn't move is no longer waited for. tear = how many taps it takes the rescuer to open a little net nobody has cut. A big one (big) only the harpoon opens. wipe = how many taps of the whole crew clear the ink. big = from how many points on an animal's net needs a hit from two harpoons, in a crew that has two. net = how far it is from one net to the next. bigger = every fifth net holds whoever lives this much deeper, so big ones turn up early, too. Every eighth has a baby whale in it: the first one is at 47 meters, just about as far as one breath goes. pair = after how many seconds one of them can do it alone. long = how long a dive is, hurry = when it says so.
// Who's down there: a little fish, a seahorse, a ray, a baby whale. What they're worth, by how deep they are (in screen heights).
export const WORTH = [[2, 10], [3.7, 20], [5.6, 40], [99, 80]], worth = (y) => WORTH.find((q) => y < q[0])[1];
export const COST = { jelly: 1.2, eel: 1.8, angler: 2.4, squid: 0, bad: 2 };
// What a level changes (../../gameshow/content.js): air = seconds of breath, gap = how long between two creatures, cost = how much air one takes, sure = how early the air diver hears "swim up", pairs = whether big ones need two harpoons. bots and even are for the seals (pace).
export const LEVEL = { air: R.air, gap: 1, cost: 1, sure: R.sure, pairs: 1, bots: .5, even: .35 };
/** How good the seals are: as good as the level says, and better the further their team is behind, so nobody plays against a wall. mine, theirs = points. */
export const pace = (L, mine, theirs) => Math.max(.3, Math.min(.95, L.bots + L.even * Math.max(-1, Math.min(1, (theirs - mine) / 120))));
// What people see of the water, measured from c.cam: from the top edge to the bottom one. Past DOWN they want to go further down, and the last of them has to be there. The same for UP.
export const VIEW = { top: 0, bottom: .66, down: .22, up: .5 }, NEAR = { gun: .2, air: .03, dive: 0 }; // NEAR = how far from their pointer somebody stays
const SIZE = { jelly: .036, eel: .03, squid: .05, angler: .05, turtle: .05 }, LIFE = { jelly: 1, eel: 2, squid: 1, angler: 1, turtle: 1 };
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mixed = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** How many crews there are in all, when the bigger team has this many people. */
export const crewsFor = (most) => (most > 5 ? 4 : 2);
/** The job of the i-th of n people in a crew on this dive. They move on by one every dive, so in three dives everybody had everything. A fourth and a fifth in a crew are one more harpoon and one more rescuer. */
export const jobOf = (i, dive, n = 3) => JOBS[((i + dive) % Math.max(3, n)) % 3];
// The practice dive before the first one: one job after the other has one thing to do, and everybody sees what it's good for. Nothing in it can go wrong, and it isn't worth anything.
// all = everybody swims down together. to = how deep that is. cam = what they see from then on. long = nobody waits longer than this for a crew. after = how long what it was good for stays up.
export const DRILL = ['all', 'gun', 'dive', 'air', 'up'], D0 = { to: 1.25, cam: .85, pops: 3, air: 12, last: 20, long: 14, after: 3.2, mate: 2.6 };
export const meters = (y) => Math.max(0, Math.round(y * M));
/** The seconds it takes from here to the top. */
export const wayUp = (y) => y / R.rise + .8;

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', dive = 0, now = 0, t0 = 0, id = 0, crews = [], flying = [], seq = [], seed = 1, doneAt = 0, people = {}, bubbles = [], drill = null, hurried = false, sites = [0, 1, 2, 3], swapped = false, vents = [], prize = null, lv = { ...LEVEL }; const D = () => (drill ? SITES[0] : SITES[sites[dive]]), T = () => (drill ? '' : D().twist || ''), span = (a, b) => a + (b - a) * rnd();
  const w = () => wide / Math.max(1, crews.length);
  // The trench, the same for every crew: its middle and how far it is from there to a wall.
  function walls(y) { const [a, b] = D().open, k = clamp((y - .5) / 1.2, 0, 1), o = 1 - (1 - (a + (b - a) * clamp(y / 6, 0, 1))) * k, s = Math.sin(y * 1.15 + seed) * .62 + Math.sin(y * 2.4 + seed * 2.1) * .38, W = w(); return { c: W / 2 + s * (1 - o) * W / 2, h: o * W / 2 }; }
  const inside = (x, y, r = R.body) => { const q = walls(y); return clamp(x, q.c - q.h + r, q.c + q.h - r); };
  const fresh = (i, n) => ({ i, side: i < n / 2 ? 0 : 1, score: 0, hands: [], rope: [], mid: { x: w() / 2, y: 0 }, wait: null, beasts: [], bubbles: [], shots: [], stuck: [], saved: [], gone: [], doors: [], cam: 0, air: lv.air, deep: 0, state: 'boat', ...idle() });
  const swimmer = (pid, x, y) => ({ pid, x, y, vx: 0, vy: 0, dir: 1.57, kick: -9, hurt: -9, tap: -9 });
  const idle = () => ({ wait: null, press: 0, seenAt: 0, ride: 0, safe: 0, ink: 0, wiped: 0, bump: 0, n: 0, next: 0, nextB: 0, won: 0, trips: 0, way: 1, go: false, endAt: 0 });
  // lead = the middle of the crew. at = where somebody of them is.
  const lead = (c) => c.mid, hand = (c, job) => c.hands.find((h) => h.job === job), at = (c, h) => c.rope[c.hands.indexOf(h)] || lead(c), nearest = (c, o) => c.rope.reduce((a, q) => (hyp(q.x - o.x, q.y - o.y) < hyp(a.x - o.x, a.y - o.y) ? q : a), c.rope[0] || c.mid);
  // Somebody the others wait for: a person who's playing, or the computer. Not a phone that lies on the table.
  const counts = (h) => h.bot || (h.seen && now - (h.moved || 0) < R.idle), team = (c) => { const L = c.hands.map((h, i) => [h, c.rope[i]]).filter(([h, q]) => q && counts(h)).map((o) => o[1]); return L.length ? L : c.rope; };
  // Where somebody points, in their own lane.
  const aim = (c, h) => ({ x: h.x - c.i * w(), y: h.y - R.top + c.cam });
  /* ---------- the twists (sites.js) ---------- */
  // The current: to the right when it's more than 0. It turns every seven seconds.
  const flow = (t = now) => (T() === 'flow' && phase === 'play' ? Math.tanh(Math.sin((t - t0) * .45 + seed) * 4) * R.flow : 0);
  // The hole in the ice: where its middle is, in every lane.
  const holeW = () => Math.min(R.hole, w() * .17), hole = () => w() / 2 + Math.sin((now - t0) * .22) * (w() / 2 - holeW() - .05);
  const vent = (x, y) => vents.find((v) => y < v.y && y > v.y - 1.25 && Math.abs(x - v.x) < .06);
  const door = (c, far = 9) => c.doors.find((d) => d.hp > 0 && d.y - Math.max(...c.rope.map((q) => q.y)) < far);
  function crack(c, d, x) { d.hp--; d.at = now; emit({ type: d.hp ? 'crack' : 'broken', crew: c.i, x, y: d.y, left: d.hp }); }
  const nextPrize = (y) => { prize = { y: Math.min(y, R.bottom - 1), hp: R.prize, from: now + (y > 3 ? 5 : 0), at: -9 }; };
  // One more cut in the great net. Both teams' cuts count, every one of them is worth something, and the last one a little more.
  function slash(c, h) { prize.hp--; prize.at = now; if (h) h.did++; const X = w() / 2, n = R.cutWorth + (prize.hp > 0 ? 0 : R.lastCut); let o = c.saved.find((q) => q.net); if (!o) c.saved.push(o = { worth: 0, net: true }); o.worth += n; if (prize.hp > 0) { emit({ type: 'slash', crew: c.i, x: X, y: prize.y, left: prize.hp, worth: n }); return; } c.gone.push({ worth: 80, side: 1, x: X, y: prize.y, t0: now }); emit({ type: 'prize', crew: c.i, x: X, y: prize.y, worth: n }); nextPrize(prize.y + 1.3); }
  const prizeUp = () => T() === 'prize' && prize && now > prize.from;
  /* ---------- what lives there ---------- */
  function add(c, kind, x, y, o = {}) { const b = { id: ++id, kind, x, y, vx: 0, vy: 0, r: SIZE[kind], hp: LIFE[kind], t0: now, w: span(0, 6), calm: now + .5, flee: 0, ...o }; c.beasts.push(b); return b; }
  function visit(c) {
    const e = seq[c.n % seq.length], p = lead(c), y = c.cam + (c.way > 0 ? .9 : -.26); if (!['eel', 'squid'].includes(e.kind) && Math.abs(c.cam - c.seenAt) < .15) return; c.n++; c.seenAt = c.cam; if (y < .45 || y > R.bottom + .1) return; const q = walls(y), x = q.c + e.u * (q.h - .05);
    if (e.kind === 'angler') add(c, 'angler', q.c + e.side * (q.h - .035), y, { side: e.side, state: 'wait' }); else if (e.kind === 'squid') add(c, 'squid', e.side < 0 ? -.06 : w() + .06, p.y + c.way * .3, { side: e.side, at: now + 2.9 }); else if (e.kind === 'turtle') add(c, 'turtle', x, y, { go: e.side, off: 0 }); else if (e.kind === 'eel') add(c, 'eel', x, y, { end: now + 9, trail: [] }); else add(c, 'jelly', x, y, { home: x });
  }
  function air(c) { const e = seq[(c.n * 3 + (c.b = (c.b || 0) + 1)) % seq.length], p = lead(c), y = p.y + (c.way > 0 ? span(.3, .58) : -span(.2, .5)); if (y < .2) return; c.bubbles.push({ id: ++id, x: inside(walls(y).c + e.v * walls(y).h, y, .04), y, bad: e.bad, t0: now, w: e.u * 6 }); }
  const lose = (c, s, why, x, y) => { s *= lv.cost; c.air = drill ? Math.max(3, c.air - s) : c.air - s; c.safe = now + R.safe; emit({ type: 'hurt', crew: c.i, why, x, y, s }); };
  /* ---------- animals in old nets ---------- */
  // The same for every crew, all the way down: along the walls, the left and the right one in turns as it comes.
  function place(c) { c.saved = []; c.gone = []; c.stuck = []; c.doors = T() === 'doors' ? [2.1, 4, 6, 8.2, 10.6].map((y) => ({ y, hp: R.door, at: -9 })) : []; for (let y = .95, i = 0; y < R.bottom + .1; y += R.net, i++) { const e = seq[(i * 7 + 3) % seq.length], q = walls(y), s = i % 2 ? e.side : -e.side; c.stuck.push({ id: ++id, x: q.c + s * (q.h - .05) * (.62 + .38 * Math.abs(e.u)), y, side: s, worth: i % 8 === 7 ? 80 : worth(y + (i % 5 === 3 ? R.bigger : 0)), t0: now, w: e.u * 6 }); } }
  // The net is cut: now the diver has to get there.
  const both = (c, o) => lv.pairs && o.worth >= R.big && c.hands.filter((h) => h.job === 'gun').length > 1;
  const snip = (c, o, h) => { o.at = now; if (h && both(c, o) && (!o.by || (o.by === h.pid && now - o.first < R.pair))) { if (!o.by) { o.by = h.pid; o.first = now; h.did++; } emit({ type: 'half', crew: c.i, x: o.x, y: o.y }); return; } o.cut = true; o.cutAt = now; if (h) h.did++; emit({ type: 'snip', crew: c.i, x: o.x, y: o.y }); if (drill && DRILL[drill.step] === 'gun') did(c); };
  // Free: it swims off by itself and leaves bubbles behind, for whoever has the air.
  const free = (c, o, h, how) => { c.stuck.splice(c.stuck.indexOf(o), 1); c.saved.push({ worth: o.worth }); c.gone.push({ worth: o.worth, side: o.side, x: o.x, y: o.y, t0: now }); if (c.gone.length > 6) c.gone.shift(); if (!drill) for (const s of [-1, 1]) c.bubbles.push({ id: ++id, x: inside(o.x - o.side * .06 + s * .04, o.y, .03), y: o.y - .03 + s * .03, bad: false, t0: now, w: s * 2 }); if (h) h.did++; emit({ type: 'free', crew: c.i, how, x: o.x, y: o.y, worth: o.worth, n: c.saved.length }); if (drill && DRILL[drill.step] === 'dive') did(c); };
  const saving = (c) => c.saved.reduce((n, o) => n + o.worth, 0);
  function rescue(c, dt) {
    for (const o of c.stuck.slice()) {
      if (T() === 'sail') { const q = walls(o.y), X = q.c + Math.sin((now - t0) * .75 + o.w) * (q.h - .06); o.side = X > o.x ? -1 : 1; o.x = X; }
      if (Math.abs(o.y - c.cam - .3) > 1) continue; if (o.cut && !(drill && DRILL[drill.step] !== 'dive')) { const h = c.hands.find((q) => q.job === 'dive' && hyp(at(c, q).x - o.x, at(c, q).y - o.y) < R.reach); if (h) free(c, o, h, 'dive'); }
    }
  }
  // A creature that's been hit swims over to the other team: the crew that's deepest gets most of them.
  function send(c, b) {
    const L = crews.filter((o) => o.side !== c.side && o.state === 'dive' && lead(o).y > .5 && o.beasts.length + flying.filter((f) => f.to === o.i).length < (crews.length > 2 ? 4 : 6)).sort((p, q) => lead(q).y - lead(p).y), to = drill ? crews[(c.i + crews.length / 2) % crews.length] : L[rnd() < .65 ? 0 : Math.floor(rnd() * L.length)]; if (!to || b.kind === 'angler' || (b.hops || 0) > 1) { emit({ type: 'gone', crew: c.i, kind: b.kind, x: b.x, y: b.y }); return false; }
    flying.push({ kind: b.kind, hops: (b.hops || 0) + 1, from: c.i, to: to.i, t0: now, x: b.x + c.i * w(), y: b.y - c.cam + R.top }); const g = hand(c, 'gun'); if (g) g.sent++; emit({ type: 'sent', crew: c.i, to: to.i, kind: b.kind, x: b.x, y: b.y }); return true;
  }
  function land(f) { const c = crews[f.to]; if (drill) { emit({ type: 'land', crew: f.to, from: f.from, kind: f.kind, x: w() / 2, y: lead(c).y }); return; } if (!c || c.state !== 'dive') return; const p = lead(c), s = f.from < f.to ? -1 : 1, y = Math.max(.4, p.y + c.way * .34), x = s < 0 ? .02 : w() - .02, o = { sent: f.from, hops: f.hops, calm: now + .9 }; if (f.kind === 'squid') add(c, 'squid', x, y, { ...o, side: s, at: now + 3.2 }); else if (f.kind === 'eel') add(c, 'eel', x, y, { ...o, end: now + 8, trail: [] }); else add(c, 'jelly', x, y, { ...o, home: inside(w() / 2 + span(-.2, .2) * w(), y, .05) }); emit({ type: 'land', crew: c.i, from: f.from, kind: f.kind, x, y }); }
  /* ---------- the practice dive ---------- */
  const myTurn = (h) => ['all', h.job].includes(turn());
  const turn = () => (drill ? (DRILL[drill.step] === 'up' ? 'all' : DRILL[drill.step]) : ''), did = (c) => { const q = drill.crews[c.i]; if (q.done) return; q.done = true; q.at = now; emit({ type: 'did', crew: c.i, step: drill.step }); };
  function begin(k) {
    drill.step = k; drill.t0 = now; drill.end = 0; drill.crews = crews.map(() => ({ done: false, held: 0, pops: 0, at: 0 }));
    crews.forEach((c) => { const q = walls(1.5), side = c.i % 2 ? -1 : 1; c.shots = [];
      if (DRILL[k] === 'gun') { c.beasts = []; c.stuck = [{ id: ++id, x: q.c + side * q.h * .62, y: D0.to + .17, side, worth: 10, t0: now, w: 0, still: true }]; }
      if (DRILL[k] === 'air') { c.beasts = []; c.air = D0.air; } c.go = DRILL[k] === 'up'; if (c.go) { c.bubbles = []; c.air = D0.last; } });
    emit({ type: 'step', step: k });
  }
  function practice(dt) {
    const k = DRILL[drill.step], t = now - drill.t0;
    crews.forEach((c) => { const q = drill.crews[c.i], p = lead(c), b = c.stuck.find((o) => o.still), late = t > D0.long;
      if (k === 'all' && (c.rope.every((o) => o.y >= D0.to - .1) || late)) did(c);
      if (k === 'gun' && b && !b.cut && late) snip(c, b); if (k === 'dive' && b && late) free(c, b, null, 'dive');
      if (k === 'air') { const good = c.bubbles.filter((o) => !o.bad).length; if (!q.done && good < 2) for (let i = good; i < 3; i++) { const y = p.y + span(-.02, .3), w1 = walls(y), s = i % 2 ? 1 : -1; c.bubbles.push({ id: ++id, x: inside(w1.c + s * w1.h * span(.35, .8), y, .05), y, bad: false, t0: now, w: span(0, 6) }); } if (q.pops >= D0.pops || late) did(c); }
      if (k === 'up' && c.state === 'dive' && (late || c.rope.every((o) => o.y < .16))) surface(c); });
    if (!drill.end && drill.crews.every((q) => q.done)) drill.end = now + D0.after; if (drill.end && now > drill.end) { if (drill.step < DRILL.length - 1) begin(drill.step + 1); else { drill.end = Infinity; emit({ type: 'drilled' }); } }
  }
  function surface(c) { c.state = 'safe'; c.endAt = now; c.beasts = []; c.bubbles = []; c.shots = []; c.stuck = []; did(c); emit({ type: 'practiced', crew: c.i, pts: saving(c) }); c.saved = []; }
  // In the blind hole only what's close to somebody who has just tapped can be seen.
  const lit = (c, x, y) => T() !== 'blind' || y < .8 || c.rope.some((q) => now < q.tap + R.lamp && hyp(x - q.x, y - q.y) < R.see);
  /* ---------- everybody's tap ---------- */
  function tap(pid) {
    if (phase === 'warm') { const p = people[pid]; if (p && now - p.kick > .7) { p.kick = now; p.vx = Math.cos(p.dir) * .6; p.vy = Math.sin(p.dir) * .6; emit({ type: 'kick', x: p.x, y: p.y }); } return; }
    if (phase !== 'play') return; for (const c of crews) { const h = c.hands.find((o) => o.pid === pid); if (h) { h.moved = now; if (c.state === 'dive' && h.seen) { if (cool(c, h)) h.want = now; else act(c, h); } return; } }
  }
  // Too early? Then the tap waits (crew() does it as soon as it can be done).
  const cool = (c, h) => now > c.ink && (h.job === 'dive' ? now - at(c, h).kick < R.kickAgain || now < c.ride : now - (h.fired || -9) < (h.job === 'gun' ? R.reload : .14));
  function act(c, h) {
    h.want = 0;
    if (drill && turn() !== 'all' && (h.job !== turn() || drill.crews[c.i].done)) return; const p = at(c, h), a = aim(c, h); p.tap = now;
    // Ink in everybody's face: every tap of the crew wipes some of it off.
    if (now < c.ink) { if (++c.wiped >= R.wipe) { c.ink = 0; emit({ type: 'wiped', crew: c.i, x: p.x, y: p.y }); } else emit({ type: 'wipe', crew: c.i, x: p.x, y: p.y }); return; }
    if (h.job === 'dive') {
      const o = !drill && c.stuck.find((q) => !q.cut && q.worth < R.big && hyp(q.x - p.x, q.y - p.y) < .13); p.kick = now; if (!drill && !o) c.air -= R.kickCost; p.vx = Math.cos(p.dir) * R.kick; p.vy = Math.sin(p.dir) * R.kick; emit({ type: 'kick', crew: c.i, x: p.x, y: p.y }); const d = door(c, .13); if (d && d.y - p.y < .13) { crack(c, d, p.x); h.did++; } if (prizeUp() && hyp(p.x - w() / 2, p.y - prize.y) < .2) slash(c, h);
      if (o) { o.torn = (o.torn || 0) + 1; o.at = now; if (o.torn >= R.tear) { o.cut = true; o.cutAt = now; } else emit({ type: 'tear', crew: c.i, x: o.x, y: o.y, left: R.tear - o.torn }); } return;
    }
    if (h.job === 'gun') { h.fired = now; const d = hyp(a.x - p.x, a.y - p.y) || 1; c.shots.push({ x: p.x, y: p.y, vx: (a.x - p.x) / d * R.shot, vy: (a.y - p.y) / d * R.shot, t0: now, by: h }); emit({ type: 'shoot', crew: c.i, x: p.x, y: p.y }); return; }
    h.fired = now; const b = c.bubbles.map((o) => [hyp(o.x - a.x, o.y - a.y), o]).sort((q, r) => q[0] - r[0])[0]; if (b && b[0] < R.pop) pop(c, b[1], h); else { const l = c.beasts.find((o) => o.kind === 'angler' && o.state === 'wait' && hyp(o.x - o.side * .065 - a.x, o.y - .06 - a.y) < .05); if (l) lose(c, COST.bad, 'lure', l.x, l.y); else emit({ type: 'miss', crew: c.i, x: a.x, y: a.y }); }
  }
  function pop(c, o, h) { c.bubbles.splice(c.bubbles.indexOf(o), 1); if (o.bad) { lose(c, COST.bad, 'bad', o.x, o.y); return; } c.air = Math.min(R.most, c.air + R.bubble); if (drill) drill.crews[c.i].pops++; if (h) h.did++; emit({ type: 'air', crew: c.i, x: o.x, y: o.y }); }
  /* ---------- a crew under water ---------- */
  // Everybody goes where they point. Whoever isn't playing right now drifts along with the others.
  function swim(c, dt) {
    const riding = now < c.ride, D1 = door(c), L = team(c), m = c.mid, drilling = drill && DRILL[drill.step];
    c.hands.forEach((h, i) => {
      const p = c.rope[i]; if (!p) return; const along = !counts(h), a = along ? { x: m.x + (i - 1.5) * .09, y: L.reduce((n, q) => n + q.y, 0) / L.length + (Math.abs(c.drift || 0) > .05 ? Math.sign(c.drift) * .2 : 0) } : aim(c, h), dx = a.x - p.x, dy = a.y - p.y, d = hyp(dx, dy), kicking = now < p.kick + R.kickFor, stay = along || a.y < .05 ? .02 : NEAR[h.job] || 0;
      if (d > .02) { const q = Math.atan2(dy, dx) - p.dir; p.dir += Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-dt * 16)); }
      const go = clamp((d - stay) / .07, 0, 1), fast = riding ? 1.9 : along ? 1.7 : 1, k = 1 - Math.exp(-dt * (kicking || riding ? 12 : 9)), X = kicking ? Math.cos(p.dir) * R.kick : d ? dx / d * R.side * go * fast : 0, Y = kicking ? Math.sin(p.dir) * R.kick : d ? dy / d * (dy < 0 ? R.up : R.down) * go * fast : 0;
      p.vx += (X - p.vx) * k; p.vy += (Y - p.vy) * k; c.rope.forEach((q) => { const e = hyp(p.x - q.x, p.y - q.y); if (q !== p && e < .07) { p.x += (e ? (p.x - q.x) / e : .5) * dt * .16; p.y += (e ? (p.y - q.y) / e : 0) * dt * .08; } });
      const y0 = p.y, v = T() === 'springs' && vent(p.x, p.y); p.x += (p.vx + (p.y > .5 ? flow() : 0)) * dt; p.y = clamp(p.y + (p.vy - (v ? R.spring : 0)) * dt, 0, R.bottom);
      if (v) { c.air = Math.min(R.most, c.air + R.springAir * dt); if (now > (c.lift || -9) + 2) emit({ type: 'lift', crew: c.i, x: p.x, y: p.y }); c.lift = now; }
      if (D1 && p.y > D1.y - .08) { p.y = Math.max(Math.min(y0, D1.y - .08), D1.y - .2); if (now > (c.stop || -9) + 3) emit({ type: 'blocked', crew: c.i, x: p.x, y: p.y }); c.stop = now; }
      if (T() === 'ice' && y0 >= R.ice && p.y < R.ice && Math.abs(p.x - hole()) > holeW()) { p.y = R.ice; if (now > (c.stop || -9) + 2.5) emit({ type: 'iced', crew: c.i, x: p.x, y: p.y }); c.stop = now; }
      p.y = clamp(p.y, Math.max(0, c.cam + VIEW.top), c.cam + VIEW.bottom); p.x = inside(p.x, p.y);
    });
    view(c, dt, drilling);
  }
  // What they see goes along once the last of them has come, and nobody swims the other way. Else it stays, and c.wait says who holds it up.
  function view(c, dt, drilling) {
    const L = team(c), ys = L.map((p) => p.y - c.cam), hi = Math.min(...ys), lo = Math.max(...ys), sink = L.every((p) => p.vy > -.07), rise = L.every((p) => p.vy < .07), all = L.reduce((n, p) => n + p.vy, 0) / L.length, was = c.cam;
    if (drilling && !['all', 'up'].includes(drilling)) c.cam += (D0.cam - c.cam) * (1 - Math.exp(-dt * 3));
    else if (sink && hi > VIEW.down && (all > .03 || lo > VIEW.bottom)) c.cam += Math.min((hi - VIEW.down) * 5, 1.4) * dt; else if (rise && lo < VIEW.up && all < -.03) c.cam -= Math.min((VIEW.up - lo) * 5, 1.6) * dt;
    c.cam = clamp(c.cam, 0, drilling === 'all' ? D0.cam : R.bottom - .6); const v = dt > 0 ? (c.cam - was) / dt : 0; c.drift = v; if (Math.abs(v) > .05) c.way += (Math.sign(v) - c.way) * (1 - Math.exp(-dt * 5));
    // Somebody is at the edge and wants to go on: who are they waiting for?
    const more = c.rope.some((p, i) => c.hands[i] && counts(c.hands[i]) && p.y - c.cam > VIEW.bottom - .06 && p.vy > .1), up = c.cam > .02 && c.rope.some((p, i) => c.hands[i] && counts(c.hands[i]) && p.y - c.cam < .07 && p.vy < -.1); c.press = (more || up) && Math.abs(v) < .05 ? c.press + dt : 0;
    c.wait = c.press > 1 && !(drilling && !['all', 'up'].includes(drilling)) && !door(c, .2) ? { way: more && up ? 0 : up ? -1 : 1, who: more && up ? [] : c.hands.filter((h, i) => c.rope[i] && counts(h) && (up ? c.rope[i].y - c.cam > VIEW.up - .05 : c.rope[i].y - c.cam < VIEW.down + .05)).map((h) => h.pid) } : null;
  }
  function beast(c, b, dt) {
    const p = lead(c), t = now, to = (x, y, v, k = 3) => { const dx = x - b.x, dy = y - b.y, d = hyp(dx, dy) || 1e-3, q = 1 - Math.exp(-dt * k); b.vx += (dx / d * v - b.vx) * q; b.vy += (dy / d * v - b.vy) * q; b.x += b.vx * dt; b.y += b.vy * dt; }, seen = lit(c, b.x, b.y);
    b.seen = seen; if (Math.abs(b.y - c.cam - .3) > 1.1) { b.dead = true; return; } const n = nearest(c, b), far = hyp(b.x - n.x, b.y - n.y);
    if (b.kind === 'jelly') { b.x += (b.home + Math.sin((t - b.t0) * .9 + b.w) * .07 - b.x) * (1 - Math.exp(-dt * 1.4)); b.x = inside(b.x, b.y, .02); b.y += Math.sin(t * 1.4 + b.w) * .03 * dt; if (t < b.flee) b.home += Math.sign(b.x - n.x || 1) * .22 * dt; }
    if (b.kind === 'turtle') { b.x += b.go * .07 * dt; const q = walls(b.y); if (b.x < q.c - q.h + .07) b.go = 1; if (b.x > q.c + q.h - .07) b.go = -1; if (t > b.off && t > c.ride && far < .085) { c.ride = c.safe = t + R.ride; b.dead = true; c.rides = (c.rides || 0) + 1; emit({ type: 'ride', crew: c.i, x: b.x, y: b.y }); } return; }
    if (b.kind === 'eel') { if (t > b.end) { to(b.x < w() / 2 ? -.4 : w() + .4, b.y, .5); if (b.x < -.1 || b.x > w() + .1) b.dead = true; } else if (t < b.flee) to(2 * b.x - n.x, 2 * b.y - n.y, .3); else to(n.x, n.y, .22); const L = b.trail, l = L[0]; if (!l || hyp(l.x - b.x, l.y - b.y) > .011) L.unshift({ x: b.x, y: b.y }); if (L.length > 20) L.pop(); }
    if (b.kind === 'squid') { if (b.done) { to(b.side < 0 ? -.4 : w() + .4, b.y + .2, .6); if (b.x < -.12 || b.x > w() + .12) b.dead = true; return; } const X = b.side < 0 ? .055 : w() - .055; to(X, p.y + c.way * .24, hyp(X - b.x, p.y + c.way * .24 - b.y) * 3.4 + .05, 6); if (t > b.at) { b.done = true; c.ink = t + R.ink; c.wiped = 0; emit({ type: 'ink', crew: c.i, x: b.x, y: b.y }); } return; }
    if (b.kind === 'angler') { const d = far; if (b.state === 'wait' && d < .17 && t > b.flee) { b.state = 'snap'; b.at = t + .4; emit({ type: 'snap', crew: c.i, x: b.x, y: b.y }); } else if (b.state === 'snap' && t > b.at) { b.state = 'rest'; b.at = t + 3; if (d < .15 && t > c.safe) lose(c, COST.angler, 'angler', b.x, b.y); } else if (b.state === 'rest' && t > b.at) b.state = 'wait'; return; }
    if (t > c.safe && t > b.calm && t > b.flee) { const q = c.rope.find((m) => hyp(m.x - b.x, m.y - b.y) < b.r + R.body * .8); if (q) { lose(c, COST[b.kind], b.kind, q.x, q.y); if (b.kind === 'eel') b.end = t; else b.calm = t + 3; q.hurt = t; q.vx = (q.x - b.x) * 5; q.vy *= .2; } }
  }
  function shoot(c, s, dt) {
    for (let i = 0; i < 2; i++) { s.x += s.vx * dt / 2; s.y += s.vy * dt / 2; const g = door(c, 1.2); if (g && Math.abs(s.y - g.y) < .05) { s.dead = true; s.by.did++; crack(c, g, s.x); return; } if (prizeUp() && hyp(s.x - w() / 2, s.y - prize.y) < .13) { s.dead = true; slash(c, s.by); return; } const o = c.stuck.find((q) => !q.cut && hyp(q.x - s.x, q.y - s.y) < R.cut); if (o) { s.dead = true; snip(c, o, s.by); return; } const b = c.beasts.find((o) => !o.dead && !o.done && hyp(o.x - s.x, o.y - s.y) < o.r + .024); if (!b) continue; s.dead = true; if (b.kind === 'turtle') { b.dead = true; emit({ type: 'oops', crew: c.i, x: b.x, y: b.y }); return; } s.by.did++; if (--b.hp > 0) { b.flee = now + .5; b.vx = s.vx * .2; b.vy = s.vy * .2; emit({ type: 'hit', crew: c.i, kind: b.kind, x: b.x, y: b.y }); return; } b.dead = true; send(c, b); return; }
    if (now > s.t0 + R.shotFor) s.dead = true;
  }
  // Back up: whoever they set free in this breath counts, the tank is full again, and down they go once more, until the time is up.
  function home(c, p, last) { const n = saving(c) * (dive === ROUNDS - 1 ? 2 : 1); c.won = n; if (n) { c.score += n; c.trips++; c.best = Math.max(c.best || 0, n); } emit({ type: n ? 'safe' : 'breath', crew: c.i, pts: n, x: p.x, y: p.y }); c.saved = []; if (last) { c.state = 'safe'; c.endAt = now; } else again(c); }
  function again(c) { c.lift = c.stop = -9; Object.assign(c, { state: 'dive', air: lv.air, deep: 0, go: false, way: 1, wait: null, press: 0, seenAt: 0, ride: 0, ink: 0, next: now + 1.2, nextB: now + 1 }); }
  /** The seconds this crew can still stay down here: the air, or the time, without what it takes to get up. */
  const spare = (c) => Math.min(c.air, drill ? R.long : R.long - (now - t0)) - wayUp(lead(c).y) - lv.sure;
  // Only the phone of whoever has the air says when it's time to go up: they have to shout it. When the computer has the air, it's called out on the big screen.
  const called = (c) => c.go && !drill && !c.hands.some((h) => h.job === 'air' && !h.bot);
  function crew(c, dt) {
    const p = c.mid, top = () => { p.x = c.rope.reduce((n, q) => n + q.x, 0) / (c.rope.length || 1); p.y = c.rope.reduce((n, q) => n + q.y, 0) / (c.rope.length || 1); }, up = !drill && phase === 'play' && now - t0 > R.long; if (c.state === 'dive') {
      for (const h of c.hands) if (h.want && now - h.want > R.wait) h.want = 0; else if (h.want && !cool(c, h)) act(c, h);
      swim(c, dt); top(); const last = Math.max(...team(c).map((q) => q.y)); if (!drill) c.air -= dt; else if (DRILL[drill.step] === 'up') c.air = Math.max(3, c.air - dt); c.deep = Math.max(c.deep, p.y); const t = now;
      if (!drill && t > c.next) { c.next = t + D().gap * lv.gap * (crews.length > 2 ? 1.35 : 1) * (1 - .35 * clamp(p.y / 9, 0, 1)); if (p.y > .35 && c.beasts.length < (crews.length > 2 ? 4 : 7)) visit(c); } if (!drill && t > c.nextB) { c.nextB = t + R.bubbleGap; air(c); }
      c.beasts.forEach((b) => beast(c, b, dt)); rescue(c, dt); c.shots.forEach((s) => shoot(c, s, dt)); for (const o of c.bubbles.slice()) { o.y -= .07 * dt; o.x = inside(o.x + (Math.sin(t * 1.6 + o.w) * .025 + flow()) * dt, o.y, .03); if (o.y < .05 || Math.abs(o.y - c.cam - .3) > 1) c.bubbles.splice(c.bubbles.indexOf(o), 1); else if (!drill && !o.bad) { const h = c.hands.find((q) => q.job === 'air' && hyp(o.x - at(c, q).x, o.y - at(c, q).y) < .05); if (h) pop(c, o, h); } }
      c.beasts = c.beasts.filter((b) => !b.dead); c.shots = c.shots.filter((s) => !s.dead);
      if (drill) return; const s = spare(c); if (!c.go && s <= 0 && p.y > .6) { c.go = true; emit({ type: 'turn', crew: c.i, x: p.x, y: p.y }); } else if (c.go && (s > R.calm || p.y < .2)) c.go = false;
      if (last < (up ? .3 : .16) && (c.deep > .6 || up)) home(c, p, up); else if (c.air <= 0 || up) { c.air = Math.max(0, c.air); const n = saving(c); c.saved = []; c.state = 'out'; c.endAt = t; emit({ type: 'out', crew: c.i, x: p.x, y: p.y, lost: n, late: up }); }
      if (c.state !== 'dive' || c.deep === 0) { c.beasts = []; c.bubbles = []; c.shots = []; c.ink = 0; }
    } else {
      // Out of air: up they go by themselves, all of them. At the boat everybody has a place of their own.
      const out = c.state === 'out', n = c.rope.length, g = Math.min(.1, w() / (n + .6)); c.wait = null; c.rope.forEach((q, i) => { const X = w() / 2 + (i - (n - 1) / 2) * g; q.x += ((out ? inside(q.x + (X - q.x) * .3, q.y) : X) - q.x) * (1 - Math.exp(-dt * 3)); q.y = out ? Math.max(0, q.y - Math.max(1.1, q.y * .8) * dt) : q.y * Math.exp(-dt * 4); q.vx = 0; q.vy = out ? -1 : 0; q.dir = out ? -1.57 : 1.57; }); top(); c.way = out ? -1 : 1;
      c.cam += (Math.max(0, p.y - .36) - c.cam) * (1 - Math.exp(-dt * 9)); if (out && p.y < .03 && phase === 'play') { if (up) c.state = 'safe'; else again(c); }
    }
  }
  /* ---------- before the game: everybody swims around ---------- */
  function warm(dt) {
    Object.values(people).forEach((p) => { const dx = p.px - p.x, dy = p.py - p.y, d = hyp(dx, dy), go = p.seen ? .3 * Math.min(1, d / .1) : 0, k = 1 - Math.exp(-dt * (now < p.kick + .3 ? 1 : 4.5)); if (d > .02) { const q = Math.atan2(dy, dx) - p.dir; p.dir += Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-dt * 11)); } p.vx += ((d ? dx / d * go : 0) - p.vx) * k; p.vy += ((d ? dy / d * go : 0) - p.vy) * k; p.x = clamp(p.x + p.vx * dt, .04, S.room - .04); p.y = clamp(p.y + p.vy * dt, R.top, .95); });
    if (now > S.nextB) { S.nextB = now + .9; if (bubbles.length < 9) bubbles.push({ id: ++id, x: span(.08, S.room - .08), y: 1.02, w: span(0, 6) }); } bubbles = bubbles.filter((o) => { o.y -= .075 * dt; o.x += Math.sin(now * 1.6 + o.w) * .02 * dt; const p = Object.values(people).find((q) => hyp(q.x - o.x, q.y - o.y) < .07); if (p) emit({ type: 'air', x: o.x, y: o.y, pid: p.pid }); return !p && o.y > R.top + .02; });
  }
  const S = {
    get phase() { return phase; }, get dive() { return dive; }, get crews() { return crews; }, get flying() { return flying; }, get people() { return people; }, get bubbles() { return bubbles; }, get now() { return now; }, get t0() { return t0; }, get lane() { return w(); }, room: wide, nextB: 0, walls, lit, both, spare, called, aim, at, lead, hand, counts, myTurn, tap, inside, saving, flow, hole, holeW, door, get twist() { return T(); }, get site() { return D(); }, get number() { return sites[dive]; }, get swapped() { return swapped; }, get vents() { return T() === 'springs' ? vents : []; }, get prize() { return prizeUp() ? prize : null; }, plan(L) { sites = L; }, /** What the level says, before go('new'). */ tune(o) { lv = { ...LEVEL, ...o }; }, get level() { return lv; }, get left() { return phase === 'play' && !drill ? Math.max(0, R.long - (now - t0)) : R.long; },
    wide(v) { if (Math.abs(v - wide) < 1e-6) return; const k = v / wide; wide = v; crews.forEach((c) => [...c.rope, ...c.beasts, ...c.bubbles, ...c.stuck].concat(c.i ? [] : vents).forEach((o) => { o.x *= k; if (o.home) o.home *= k; })); },
    /** Who does what: one list for every crew, [{ pid, job }]. Somebody who keeps their place keeps what they did. */
    man(lists) { lists.forEach((L, i) => { const c = crews[i]; if (!c) return; const old = c.hands; c.hands = L.map(({ pid, job }) => { const o = old.find((h) => h.pid === pid && h.job === job); return o || { pid, job, x: (i + .5) * w(), y: .6, seen: false, did: 0, sent: 0 }; }); // Everybody stays where they are, also when they get another job. Whoever comes in takes the place of whoever left.
      const was = c.rope, left = was.filter((q) => !L.some((h) => h.pid === q.pid)); c.rope = L.map(({ pid }) => { const q = was.find((o) => o.pid === pid) || left.shift(); return q ? Object.assign(q, { pid }) : swimmer(pid, c.mid.x + (rnd() - .5) * .1, c.mid.y); }); }); },
    /** warm, then new (how many crews, points at zero), ready (the boats, dive k), play, over. */
    go(p, t, k = 0) {
      now = t; drill = null; if (p === 'new') { crews = Array.from({ length: k }, (_, i) => fresh(i, k)); return; } phase = p; t0 = t; flying = []; if (p === 'warm') { crews = []; bubbles = []; return; }
      if (p === 'ready') { dive = k; seed = 1 + Math.floor(rnd() * 900); const r = mixed(seed), kinds = Object.entries(D().kinds), all = kinds.reduce((s, q) => s + q[1], 0); seq = Array.from({ length: 60 }, () => { let n = r() * all, kind = 'jelly'; for (const [q, v] of kinds) { n -= v; if (n <= 0) { kind = q; break; } } return { kind, u: r() * 2 - 1, v: (r() * 2 - 1) * .9, side: r() < .5 ? -1 : 1, bad: r() < D().bad }; }); crews.forEach((c) => { Object.assign(c, idle(), { beasts: [], bubbles: [], shots: [], cam: 0, air: lv.air, deep: 0, state: 'boat', b: 0 }); const n = Math.max(4, c.rope.length), g = Math.min(.1, w() / (n + .6)); const was = c.rope; c.rope = Array.from({ length: c.hands.length || 4 }, (_, i) => swimmer((was[i] || {}).pid, w() / 2 + (i - (n - 1) / 2) * g, 0)); c.mid = { x: w() / 2, y: 0 }; }); doneAt = 0; crews.forEach(place); vents = T() === 'springs' ? [1.9, 3.6, 5.2, 7, 8.8, 10.6, 12.4].map((y, i) => ({ y, x: walls(y - .6).c + (i % 2 ? 1 : -1) * walls(y - .6).h * .45 })) : []; prize = null; if (T() === 'prize') nextPrize(2.6); }
      hurried = swapped = false; if (p === 'play') crews.forEach((c) => { c.state = 'dive'; c.next = t + 2; c.nextB = t + 1.5; });
    },
    /** The practice dive. human(pid) = is that a person? It starts at the boats, after 'ready'. It says { type: 'step' } for every step, 'did' when a crew has done it, and 'drilled' at the end. */
    drill(t, human) { now = t; phase = 'play'; t0 = t; drill = { human, step: 0, crews: [] }; crews.forEach((c) => { c.state = 'dive'; c.stuck = []; c.saved = []; c.gone = []; }); begin(0); }, get drilling() { return drill; }, get turn() { return turn(); },
    step(t) {
      const dt = clamp(t - now, 0, .05); now = t; if (phase === 'warm') { warm(dt); return; } if (phase === 'over') return; crews.forEach((c) => crew(c, dt)); if (phase !== 'play') return; if (drill) practice(dt);
      flying = flying.filter((f) => { if (now < f.t0 + R.fly) return true; land(f); return false; }); if (!drill && !doneAt && t - t0 > R.long && crews.every((c) => c.state === 'safe' && lead(c).y < .05)) { doneAt = t + 1.6; } if (!drill && !hurried && t - t0 > R.long - R.hurry) { hurried = true; emit({ type: 'hurry' }); } if (T() === 'swap' && !swapped && t - t0 > R.long / 2) { swapped = true; emit({ type: 'swap' }); } if (doneAt && t > doneAt) { phase = 'ready'; emit({ type: 'up', last: dive === ROUNDS - 1 }); }
    },
    point(pid, x, y) { if (phase === 'warm') { const p = people[pid]; if (p) { p.px = x; p.py = y; p.seen = true; } return; } for (const c of crews) for (const h of c.hands) if (h.pid === pid) { if (!h.seen || hyp(x - h.ax, y - h.ay) > .012) { h.ax = x; h.ay = y; h.moved = now; } h.x = x; h.y = y; h.seen = true; } },
    /** Everything that's going on, and back again after a reload (../family/keep.js). */
    save: () => ({ phase, dive, now, t0, id, crews, flying, seq, seed, doneAt, people, bubbles, hurried, sites, swapped, vents, prize, wide, nextB: S.nextB }),
    load(v) { const was = wide; drill = null; ({ phase, dive, now, t0, id, crews, flying, seq, seed, doneAt, people, bubbles, hurried, sites, swapped, vents, prize, wide } = v); S.nextB = v.nextB; S.wide(was); },
    /** For tests: only so many seconds left. */
    hurryUp(s) { t0 = now - R.long + s; },
    person(pid) { return people[pid] || (people[pid] = { pid, x: span(.15, S.room - .15), y: R.top, vx: 0, vy: 0, px: S.room / 2, py: .5, dir: 1.57, kick: -9, seen: false }); }, drop(pid) { delete people[pid]; },
    where(pid) { for (const c of crews) { const h = c.hands.find((o) => o.pid === pid); if (h) return [c, h]; } return null; },
    /** What a phone should say. Everybody: holdd, holdu (the others wait for you to come down, or up), home (up now: no air left to stay. Only for the air, unless that's the computer), hurt, ride, ice. dive: down, help (a net is open), tear (a little one isn't, and they can open it), shut (a big one isn't), up. gun: aim, cut, both (a big one, for two harpoons), half (this one has hit, the other one hasn't), foe. air: ok. And: safe, out. From the twists: rock, whale. And ink. */
    /** In the practice dive: dip (everybody down), rise (everybody up), go (it's this one's turn), did (well done), look (it's somebody else's). */
    mood(c, h) { if (drill) return !myTurn(h) ? 'look' : drill.crews[c.i].done ? 'did' : DRILL[drill.step] === 'up' ? 'rise' : DRILL[drill.step] === 'all' ? 'dip' : 'go'; if (c.state === 'safe' || c.state === 'out') return c.state;
      const p = at(c, h), by = (o, d) => hyp(o.x - p.x, o.y - p.y) < d, foe = c.beasts.some((b) => b.kind !== 'turtle' && !b.done && by(b, .5)), near = c.stuck.filter((o) => by(o, .75)), rock = T() === 'doors' && door(c, h.job === 'dive' ? .16 : .6), whale = prizeUp() && hyp(p.x - w() / 2, p.y - prize.y) < .7;
      if (c.go && now >= p.hurt + .8 && (h.job === 'air' || called(c))) return 'home'; if (c.wait && c.wait.who.includes(h.pid)) return c.wait.way < 0 ? 'holdu' : 'holdd'; if (now < p.hurt + .8) return 'hurt'; if (now < c.ink) return 'ink'; if (T() === 'ice' && c.way < 0 && p.y < .8 && p.y > R.ice - .01) return 'ice'; if (now < c.ride) return 'ride';
      if (h.job === 'dive') return rock ? 'rock' : near.some((o) => o.cut) ? 'help' : near.some((o) => o.worth < R.big && by(o, .3)) ? 'tear' : near.some((o) => o.worth >= R.big && by(o, .2)) ? 'shut' : whale ? 'whale' : c.way < 0 && c.saved.length ? 'up' : 'down';
      if (h.job === 'gun') return foe ? 'foe' : rock ? 'rock' : whale ? 'whale' : near.some((o) => !o.cut && !both(c, o)) ? 'cut' : near.some((o) => !o.cut && o.by !== h.pid) ? 'both' : near.some((o) => !o.cut) ? 'half' : 'aim'; return 'ok'; }
  };
  return S;
}

// The computer's crewmates, one for every job. zeal = how good they are. They go where the people in their crew want to go, and do their job on the way. Without people they watch the air themselves.
export function makeMate(rnd = Math.random) {
  let x = 0, y = .6, fresh = true, wait = 0, err = 0, goal = null, bold = .8 + rnd() * .5, way = 1, turnAt = 0;
  // Which way the people want to go: 1 down, -1 up, 0 they're busy here. Somebody who points at the edge says it louder than somebody who only points that way.
  function wish(g, c) { const L = c.hands.filter((h) => !h.bot && g.counts(h)); if (!L.length) return null; let n = 0; for (const h of L) { const y = g.aim(c, h).y, dy = y - g.at(c, h).y, v = y - c.cam; n += v > VIEW.bottom - .06 ? 2 : v < .03 ? -2 : Math.abs(dy) > .24 + NEAR[h.job] ? Math.sign(dy) : 0; } return n / L.length > .4 ? 1 : n / L.length < -.4 ? -1 : 0; }
  return { think(g, c, h, t, dt, zeal = .8) {
    h.bot = true; if (c.state !== 'dive') { fresh = true; return; } const D = g.drilling, k = D && DRILL[D.step], easy = D && t - D.t0 < D0.mate, W = g.lane, p = g.lead(c), me = g.at(c, h), i = Math.max(0, c.hands.indexOf(h)), n = c.hands.length; if (fresh) { fresh = false; x = me.x; y = me.y + .1; wait = t + .5 + rnd(); bold = .8 + rnd() * .5; way = 1; goal = null; } let v = 1.2;
    const bad = c.beasts.filter((b) => b.kind !== 'turtle' && !b.done && !b.dead), near = (b) => Math.hypot(b.x - me.x, b.y - me.y), left = Math.min(c.air, g.left) - wayUp(p.y), said = D ? null : wish(g, c);
    if (said === null) { if (D) way = k === 'all' ? 1 : k === 'up' ? -1 : 0; else { if (p.y < .3 && left > 6) c.way0 = 1; if (c.go || left < 1 || (c.saved.length > 3 && left < 8) || p.y > R.bottom - .5) c.way0 = -1; way = c.way0 || 1; } } else if (said !== way && t > turnAt) { way = said; turnAt = t + .35 + rnd() * .4; }
    // On the way, a harpoon points past what it aims at, so they keep going. And everybody has a place of their own, so they don't swim through each other.
    const held = !!c.wait && c.wait.who.includes(h.pid) && c.wait.way === way, along = way || (said === null && !D ? 1 : 0), late = way < 0 && left < 5, seen = (o) => { const u = o.y - c.cam; return !held && !(late && near(o) > .2) && u > (way > 0 ? VIEW.down - .02 : 0) && u < (way < 0 ? VIEW.up - .02 : VIEW.bottom + .06); }, Yw = along ? me.y + along * .36 : c.cam + .3 + (i % 2) * .16, q = g.walls(Yw); let X = q.c + (i - (n - 1) / 2) * Math.min(.13, q.h * 2 / (n + 1)), Y = Yw, busy = false; const at = (o, stay = 0) => { const d = near(o) || 1e-3; X = o.x; Y = o.y; if (stay && way && d < .45 && (o.y - me.y) * way > 0) { X = me.x + (o.x - me.x) / d * .45; Y = me.y + (o.y - me.y) / d * .45; } busy = true; }, tap = (gap) => { if (t <= wait || easy) return; g.tap(h.pid); wait = t + gap / zeal; }, close = (d) => Math.hypot(x - X, y - Y) < d, best = (L) => L.sort((a, b) => near(a) - near(b))[0];
    // Nobody stays with a creature for long while the others want to go on.
    const foes = held ? [] : !way ? bad : bad.filter((b) => { const q = b[h.job] || 0; if (near(b) > .3 || (way < 0 && b.y > me.y + .05)) return way > 0 && near(b) > .3; if (t > q + 4) b[h.job] = t; return t < (b[h.job] || 0) + 1.1; });
    if (D && !['all', 'up'].includes(k) && easy) { X = me.x; Y = me.y; }
    else if (h.job === 'dive') {
      const o = best(c.stuck.filter((l) => l.cut && seen(l))), r = left > 2 && !D && best(c.stuck.filter((l) => !l.cut && l.worth < R.big && seen(l) && t - (l.sawAt || (l.sawAt = t)) > 1.2 / zeal)), tu = way && best(c.beasts.filter((b) => b.kind === 'turtle' && seen(b) && near(b) < .4)); if (o && !(D && k !== 'dive')) at(o); else if (r) { at(r); if (near(r) < .12) tap(.5); } else if (tu) at(tu);
      if (way >= 0 && g.door(c, .2)) { if (rnd() < dt * 2.5) g.tap(h.pid); } else if (g.prize && Math.abs(g.prize.y - me.y) < .6 && way >= 0 && left > 3) { at({ x: W / 2, y: g.prize.y }); if (near({ x: W / 2, y: g.prize.y }) < .19) tap(.7); }
    } else if (h.job === 'gun') {
      const gate = way >= 0 && g.door(c, .7), big = g.prize, reach = R.shot * R.shotFor - .05, far = [gate && { x: me.x, y: gate.y }, big && { x: W / 2, y: big.y }].filter((o) => o && near(o) < reach)[0]; if (far && !bad.some((b) => near(b) < .25)) { at(far); if (close(.08)) tap(R.reload + .1 + rnd() * .3); } else {
        const mine = (o) => !o.for || o.for === h.pid || t - o.forAt > 1 || g.both(c, o), hook = c.stuck.filter((l) => !l.cut && !(l.by === h.pid && t - l.first < R.pair) && near(l) < reach && seen(l) && mine(l)); if (!goal || goal.dead || goal.done || goal.cut || !(foes.includes(goal) || hook.includes(goal))) { goal = best(foes.filter((b) => near(b) < .5 && b.seen && mine(b))) || best(hook) || null; if (goal) wait = Math.max(wait, t + (.35 + rnd() * .5) / zeal); err = (rnd() - .5) * .07 / zeal; }
        if (goal && !(D && k !== 'gun')) { goal.for = h.pid; goal.forAt = t; at({ x: goal.x + (goal.vx || 0) * .12 + err, y: goal.y + (goal.vy || 0) * .12 + err }, hook.includes(goal)); if (close(.05)) { tap(R.reload + .15 + rnd() * .3); err = (rnd() - .5) * .06 / zeal; } } }
    } else {
      if (!goal || !c.bubbles.includes(goal)) { goal = best(c.bubbles.filter((o) => (!o.bad || o.id % 11 === 0) && seen(o))) || null; if (goal) wait = Math.max(wait, t + (.4 + rnd() * .7) / zeal); } if (goal && !(D && k !== 'air')) { at(goal); if (close(.05) && t > wait) { tap(.2); goal = null; } }
    }
    if (t < c.ink || (g.twist === 'blind' && !busy)) tap(t < c.ink ? .5 : 1.3);
    // Under the ice there's only the hole. A column of bubbles is for when the air runs out.
    if (g.twist === 'ice' && me.y < 1 && way < 0) { X = g.hole(); Y = Math.abs(me.x - X) < g.holeW() * .7 ? -.3 : Math.max(R.ice + .03, Math.min(Y, me.y)); if (Math.abs(me.x - X) >= g.holeW() * .7 && me.y < R.ice) Y = -.3; }
    const jet = way > 0 && g.vents.find((o) => me.y > o.y - 1.5 && me.y < o.y + .1); if (jet && left > 5 && Math.abs(X - jet.x) < .1) X = jet.x > g.walls(Y).c ? jet.x - .17 : jet.x + .17;
    if (!D) for (const b of bad) { const d = near(b); if (d < .16 && b !== goal) { X = me.x + (me.x - b.x) / (d || 1) * .3; Y += (me.y - b.y) / (d || 1) * .15; } }
    const d = Math.hypot(X - x, Y - y), m = Math.min(d, v * dt); if (d > 1e-4) { x += (X - x) / d * m; y += (Y - y) / d * m; } y = Math.max(c.cam - .5, Math.min(c.cam + 1.1, y)); g.point(h.pid, x + c.i * W, y - c.cam + R.top);
  } };
}
