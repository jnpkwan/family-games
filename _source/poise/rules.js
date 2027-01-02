// The game itself: two patients on the table, what's stuck inside of them, and who pulls. No page in here, so the computer can play whole rounds against itself (test.mjs).
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
// The game: each crew has a patient full of things, and pulls them out through the channels. Hold to grab, follow the channel, and don't touch the side: it buzzes, and the thing slips back. Whoever has their patient empty first gets a bonus, and the round is over.
// It's a loud game: nobody can win it without a word. What a surgeon has to pull out next (calls) is only on their friends' phones, and which way in is open for a smuggler (gate) is only on the surgeon's. Anything else that comes out is swallowed again, and every other way in is shut.
// One rule for the phone: hold on a thing to pull it. Letting go leaves it where it is, and anybody of the crew can go on from there. A smuggler (jobs.js) does the same the other way round: off their own tray, over to the others' patient, and in through a channel. It scores, he shakes with laughter, and the others have one thing more to pull out, for nothing. What he can do about it: a nurse's lamp on a smuggler, or a friend pulling something out through the same channel. Taps calm a patient who laughs, and send a tart over to the others.
import { WAYS } from './ways.js';
export const SIDES = ['Oops', 'Ouch'];
// What's stuck inside (art.js draws them). long = it takes two people, one at each end, and that's how long it is.
export const THINGS = ['fork', 'spoon', 'ring', 'duck', 'key', 'glasses', 'bell', 'shoe', 'teacup', 'trumpet', 'candle', 'fish', 'card', 'anchor', 'sock', 'yarn'], LIVE = ['canary', 'mouse', 'rabbit'], LONG = ['sword', 'flute', 'umbrella'];
export const R = { secs: 75, read: 45, try: 45, last: 15, min: 3, reach: .07, r: .017, clear: [.036, .024, .0195, .017], light: .007, lampR: .125, soft: .014, scrape: .32, stun: 1.3, wake: .35, back: .5, kind: .009, slip: .12, lost: 1.5, follow: 22, fast: 1.5, long: .1, laugh: 3, hush: .4, shake: .017, rest: 5, mouth: .05, sly: .006, spot: 1.7, stock: 4, shut: .45, late: 2, again: .07, hic: .065, warn: 1, clock: 24, tart: 2.6, tartR: .1, eye: 1.7, stir: .9, still: .04, hot: 5, cool: 1.6, butter: .11, breath: .03, pts: 10, two: 30, gold: 30, empty: 50, lot: [1.5, 3.5, 5, 28], near: 3, crowd: 1 };
// reach = how near you have to point to grab something, r = how big it is, clear = the room on each side of it (practice, and level 1 to 3), soft = this far into the side only scrapes, and only for so long (scrape). stun = seconds somebody can't do anything after a buzz, wake = what a tap takes off that, back = seconds until the thing is back where it slips to.
// (Somebody who sits far away gets more room, too: the same small turn of a hand goes further on the screen for them.)
// kind = how much more room somebody gets after every buzz in a row: this is for grandmothers, too. slip = a thumb that lets go for less than this never let go. follow = how closely a thing keeps up with the hand, fast = how fast it may go.
// laugh = how long a patient laughs when something was sneaked in, hush = what a tap on the head takes off that, shake = how far it shakes, rest = seconds in which the next thing doesn't make him laugh again. mouth = how near to the end of a channel something has to come to go in, sly = how much more room a smuggler gets, spot = seconds in the light of the others' nurse until they're caught (longer when there are more nurses), stock = seconds until an empty tray gets something from the kitchen. shut = seconds at a wrong way in until it's back on the tray (so nobody loses anything on their way past one), late = seconds for which the last number still counts, because the word takes a moment. hic = how far a hiccup throws him, up and from side to side (further than the channels are wide, so holding on is never a good idea), warn = how long his cheeks puff up before. clock = seconds until it rings. tart = seconds a tart flies.
// eye = how long a sleeping patient looks, stir = how long he blinks before, still = how far a hand may sway meanwhile. hot = seconds until tweezers are too hot to hold, cool = until they're cold again. butter = how fast something nobody holds slides back in. breath = how far up and down a belly goes.
// lot = how many things are stuck inside: some, and some more for each surgeon, and the fewest and the most. near = from here on it's counted down. crowd = how much longer a light takes to catch a smuggler for every other nurse there is, so there's a way in past ten people, too.
// light = how much wider the way is where a nurse's lamp shines (or everywhere, without a nurse), lampR = how far a lamp reaches.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, soft = (k) => { const v = clamp(k, 0, 1); return v * v * (3 - 2 * v); };

/** The channels of a patient whose belly is at x, y. flip = the other way round. Each is { path: [{ x, y, s, w }], len, rest, big }: s = how far along, w = the room from the middle to the side, for the middle of a thing. */
export function dig(way, { x, y, rx, ry }, { flip = false, clear = R.clear[1] } = {}) {
  // On a narrow screen the squares are narrower, too, so what's in them is a bit smaller (r), and there's still a wall between them.
  const slim = rx < .4, r = slim ? .012 : R.r, room = slim ? Math.min(clear, .134 * rx - r - .0085 - R.light) : clear, more = slim ? .35 : 1;
  const all = WAYS[way].map((T, i) => {
    const P = [], half = room * (T.wide || 1); let L = T.p.map(([u, v]) => ({ x: x + (flip ? -u : u) * .268 * rx, y: y + v * .345 * ry })), s = 0, o = null;
    // Every corner is cut off three times over, and then it's round.
    for (let n = 0; n < 3; n++) { const M = [L[0]]; for (let j = 0; j < L.length - 1; j++) { const a = L[j], b = L[j + 1], q = (z) => ({ x: a.x + (b.x - a.x) * z, y: a.y + (b.y - a.y) * z }); if (j) M.push(q(.25)); if (j < L.length - 2) M.push(q(.75)); } M.push(L[L.length - 1]); L = M; }
    for (let j = 0; j < L.length - 1; j++) { const a = L[j], b = L[j + 1], m = hyp(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(m / .005)); for (let q = j ? 1 : 0; q <= n; q++) { const X = a.x + (b.x - a.x) * q / n, Y = a.y + (b.y - a.y) * q / n; if (o) s += hyp(X - o.x, Y - o.y); o = { x: X, y: Y, s }; P.push(o); } }
    // It's out where the channel leaves the belly. The place where things are stuck is a bit roomier, and so is the way out.
    const out = P.find((p) => p.s > .05 && hyp((p.x - x) / rx, (p.y - y) / ry) > 1.02) || P[P.length - 1], path = P.filter((p) => p.s <= out.s + .03); path.forEach((p) => { p.w = half + .005 * more * (1 - soft(p.s / .07)) + .01 * more * soft(1 - (out.s - p.s) / .05); }); return { i, path, r, len: out.s, half, rest: [0, ...(T.rest || [])].map((q) => q * out.s) };
  });
  // Every way in has a number (n), around the clock from the top, so people can yell it.
  const turn = (T) => { const e = T.path[T.path.length - 1]; return (Math.atan2(e.x - x, y - e.y) + Math.PI * 2) % (Math.PI * 2); }; [...all].sort((a, b) => turn(a) - turn(b)).forEach((T, i) => { T.n = i + 1; }); return all;
}
/** The place on a channel that's s along. */
export const along = (T, s) => { const P = T.path, n = P.length; if (s <= 0) return P[0]; for (let i = 1; i < n; i++) if (P[i].s >= s) { const a = P[i - 1], b = P[i], k = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s, w: a.w }; } return P[n - 1]; };
/** How far something at x, y is off the middle of a channel, only looking near s. deep = how far it's into the side (below zero is free). */
export function into(T, x, y, s, span = .09) { let best = null, d = Infinity; for (const p of T.path) { if (Math.abs(p.s - s) > span) continue; const m = hyp(x - p.x, y - p.y); if (m - p.w < d) { d = m - p.w; best = p; } } return { deep: d, near: best || along(T, s) }; }

export function makeWard({ rnd = Math.random, emit = () => {}, secs = R.secs, loud = true } = {}) {
  let rule = {}, phase = 'rest', t0 = 0, last = 0, id = 0, A = null, final = false, doneAt = 0, bank = [0, 0], pats = [], tart = null, far = 1; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), any = (L) => L[Math.floor(rnd() * L.length)], list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side)), live = () => phase !== 'rest', worth = () => (rule.level === 3 ? 2 : 1);
  const fresh = (side, bot) => ({ side, bot: !!bot, on: true, px: A ? A.pat[side].x : .5, py: .6, t: -9, grip: false, n: null, openAt: 0, hold: null, end: 0, stun: 0, tapAt: -9, later: null, trail: [], out: 0, pts: 0, zaps: 0, row: 0, taps: 0, loot: null, sneaks: 0, nabs: 0, nabbed: 0, calms: 0, tarts: 0, wrong: 0, heat: 0, burnt: 0, still: null, job: '', light: 0 });
  // Who does what (jobs.js). Somebody without a job does everything, and so does everybody when nobody in the crew has that job, or their phone is gone.
  const has = (side, j) => list(side).some((q) => people[q].job === j && (people[q].bot || last - people[q].t < 3)), can = (p, j) => !p.job || p.job === j || !has(p.side, j);
  const lamps = (side) => list(side).filter((q) => people[q].job === 'lamp'), lit = (P, o) => !has(P.side, 'lamp') || lamps(P.side).some((q) => hyp(people[q].px - o.x - P.dx, people[q].py - o.y - P.dy) < R.lampR);
  /* ---------- what people have to yell ---------- */
  // As many things at a time as there are surgeons, and half as many when it takes two of them.
  function calls(P, t) {
    if (!loud || !live() || doneAt) { P.calls = []; P.gate = null; return; } const c = Math.max(1, list(P.side).filter((q) => people[q].job === 'cut').length), n = Math.min(4, rule.two || rule.hot ? Math.ceil(c / 2) : c), here = P.things.filter((o) => !o.sly);
    P.calls = P.calls.filter((e) => here.some((o) => o.kind === e.kind)); if (P.calls.length < n && t > P.mute) { /* rather something where no smuggler is on their way in, or the two would always meet in a big group */ const L1 = here.filter((o) => !o.by.length && !o.back && o.kind !== P.said && !P.calls.some((e) => e.kind === o.kind)), L0 = L1.filter((o) => !list(1 - P.side).some((q) => people[q].loot && people[q].loot.T === o.T)), L = L0.length ? L0 : L1, long = L.filter((o) => o.long), o = L.find((q) => q.clock) || (long.length && rnd() < .6 ? any(long) : any(L)); if (o) { P.calls.push({ kind: o.kind, t }); emit({ type: 'call', side: P.side, kind: o.kind }); } }
    for (const o of here) if (o.by.length && P.calls.some((e) => e.kind === o.kind)) o.ok = true;
    const F = pats[1 - P.side], g = P.gate; if (g && open(F, F.T[g.i])) return; gate(P, t);
  }
  function gate(P, t) { const F = pats[1 - P.side], L = F.T.filter((T) => open(F, T) && !(P.gate && P.gate.i === T.i)), calm = L.filter((T) => !F.things.some((o) => o.T === T && F.calls.some((e) => e.kind === o.kind))); if (!L.length) { P.gate = null; return; } const T = any(calm.length ? calm : L); /* rather one where the others aren't about to pull something out */ P.gate = { i: T.i, n: T.n, t, was: P.gate ? P.gate.i : -1 }; }
  // An alarm clock is always right, and so is something that was sneaked in: it's only in the way.
  const wanted = (P, o) => !loud || !live() || !P.calls.length || o.ok || o.clock || o.sly || P.calls.some((e) => e.kind === o.kind);
  /* ---------- what's stuck inside ---------- */
  // The next thing in a channel. What's left is shared out over all of the channels, so the patient gets empty everywhere at the same time.
  // What was sneaked in through a channel comes up first, and in that channel (at).
  const following = (P, T) => { const i = P.todo.findIndex((e) => e.at === T.i); return i < 0 ? P.todo.findIndex((e) => e.at === undefined) : i; };
  function stick(P, T, t) { const i = following(P, T); if (i < 0) return; let e = P.todo.splice(i, 1)[0]; if (rule.gold && T === P.best && !e.long && !e.clock && !e.sly) e = { kind: P.todo.length % 2 ? 'crown' : 'ring', gold: true }; const a = along(T, 0), o = { id: ++id, kind: e.kind, long: !!e.long, gold: !!e.gold, clock: e.clock ? t + R.clock : 0, live: e.kind === rule.live && !e.sly, sly: !!e.sly, ph: rnd() * 6, pts: e.sly ? 0 : (e.long ? R.two : e.gold ? R.gold : e.kind === rule.live ? R.pts * 2 : R.pts), T, s: 0, x: a.x, y: a.y, a: 0, by: [], ends: null, scr: 0, back: null, born: t, side: P.side }; if (o.long) lay(o, .05); P.things.push(o); }
  const full = (o) => o.by.length >= (o.long ? 2 : 1), ends = (o) => { const c = Math.cos(o.a) * R.long / 2, d = Math.sin(o.a) * R.long / 2; return [{ x: o.x - c, y: o.y - d }, { x: o.x + c, y: o.y + d }]; };
  // A long thing lies along its channel: end 1 is the one that's nearer to the way out.
  function lay(o, s) { const a = along(o.T, Math.max(0, s - R.long / 2)), b = along(o.T, s + R.long / 2); o.s = s; o.x = (a.x + b.x) / 2; o.y = (a.y + b.y) / 2; o.a = Math.atan2(b.y - a.y, b.x - a.x); }
  const left = (P) => P.things.length + P.todo.length;
  function letGo(pid, t, why) { const p = people[pid], o = p.hold; p.hold = null; p.openAt = 0; if (!o) return; o.by = o.by.filter((q) => q !== pid); o.scr = 0; if (why) emit({ type: why, pid, o, x: o.x, y: o.y }); }
  function zap(P, o, t, at) {
    const who = [...o.by]; who.forEach((pid) => { const p = people[pid]; p.zaps++; p.row++; p.stun = t + R.stun; p.grip = false; letGo(pid, t); }); const s = Math.max(...o.T.rest.filter((q) => q <= o.s - .02), 0); o.back = { s0: o.s, s1: o.long ? Math.max(.05, s) : s, t }; P.buzz = t; emit({ type: 'zap', who, o, side: P.side, x: at.x, y: at.y });
  }
  function won(P, o, t) {
    if (!wanted(P, o)) { const who = [...o.by]; who.forEach((q) => { people[q].row = 0; people[q].wrong++; people[q].grip = false; letGo(q, t); }); P.things.splice(P.things.indexOf(o), 1); P.todo.push({ kind: o.kind, long: o.long, gold: o.gold }); P.ate = t; emit({ type: 'wrong', o, who, side: P.side, x: o.x, y: o.y }); return; }
    const c = P.calls.findIndex((e) => e.kind === o.kind); if (c >= 0) { P.calls.splice(c, 1); P.said = o.kind; P.mute = t + .35; }
    const who = [...o.by], pts = phase === 'play' ? o.pts * worth() : 0; who.forEach((q) => { const p = people[q]; p.out++; p.row = 0; p.pts += pts / who.length; letGo(q, t); }); P.things.splice(P.things.indexOf(o), 1); P.got.push(o); bank[P.side] += pts; emit({ type: 'out', o, who, pts, side: P.side, x: o.x, y: o.y, left: left(P) }); if (phase === 'play' && left(P) && left(P) <= R.near && left(P) < (P.low || 99)) { P.low = left(P); emit({ type: 'near', side: P.side, left: P.low }); }
    if (phase === 'play' && !left(P) && !doneAt) { doneAt = t; P.done = t; bank[P.side] += R.empty * worth(); emit({ type: 'empty', side: P.side, pts: R.empty * worth() }); }
  }
  // How far the patient is from where he lies: laughing, hiccups, swaying, and a shiver after a buzz. What's inside goes along, and the hands don't.
  function shift(P, t) {
    let x = 0, y = 0; if (t < P.laugh) { const k = Math.min(1, (P.laugh - t) * 3, Math.max(0, t - P.laughAt) * 2.5); x += Math.sin(t * 19) * R.shake * k * .8; y += Math.sin(t * 23 + 1) * R.shake * k; } if (P.hic && t > P.hic) { const q = (t - P.hic) / .34; if (q < 1) { y -= Math.sin(q * Math.PI) * R.hic; x += Math.sin(q * Math.PI * 2) * R.hic * .9; } } if (rule.rock && phase === 'play') x += Math.sin((t - t0) * .9) * .035; if (rule.breath && phase === 'play') y += Math.sin((t - t0) * 1.15) * R.breath; const b = t - P.buzz; if (b < .4) x += Math.sin(b * 70) * .005 * (1 - b / .4); P.dx = x; P.dy = y;
  }
  /* ---------- pulling ---------- */
  function pull(P, o, t, dt) {
    if (!full(o) || o.by.some((q) => people[q].openAt)) return; /* a thumb that's just coming up drags nothing along */ const T = o.T, H = o.by.map((q) => people[q]), r = R.r * (o.long ? .8 : 1), give = R.kind * Math.min(4, Math.max(...H.map((p) => p.row))) + T.half * .6 * clamp(Math.max(...H.map((p) => p.far || far)) - 1, 0, .6) + R.light * (o.lit || 0), k = 1 - Math.exp(-R.follow * dt); let worst = -1, at = null;
    const check = (x, y, s) => { const q = into(T, x, y, s), deep = q.deep - give; if (deep > worst) { worst = deep; const m = hyp(x - q.near.x, y - q.near.y) || 1; at = { x: x + (x - q.near.x) / m * r, y: y + (y - q.near.y) / m * r }; } return q.near.s; };
    const want = H.map((p) => ({ x: p.px + p.off.x - P.dx, y: p.py + p.off.y - P.dy }));
    if (!o.long) { let X = o.x + (want[0].x - o.x) * k, Y = o.y + (want[0].y - o.y) * k; const m = hyp(X - o.x, Y - o.y), most = R.fast * dt; if (m > most) { X = o.x + (X - o.x) * most / m; Y = o.y + (Y - o.y) * most / m; } const n = Math.max(1, Math.ceil(hyp(X - o.x, Y - o.y) / .006)), x0 = o.x, y0 = o.y; for (let i = 1; i <= n; i++) { const x = x0 + (X - x0) * i / n, y = y0 + (Y - y0) * i / n, s = check(x, y, o.s); if (worst > R.soft) break; o.x = x; o.y = y; o.s = s; if (o.s >= T.len - .004) { won(P, o, t); return; } } }
    else { // Two hands: the thing is as long as it is, and lies between them.
      const a = want[H[0].end ? 1 : 0], b = want[H[0].end ? 0 : 1], m = hyp(b.x - a.x, b.y - a.y) || 1, turn = Math.atan2(b.y - a.y, b.x - a.x); let da = ((turn - o.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (m < .02) da = 0; const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dx = (c.x - o.x) * k, dy = (c.y - o.y) * k, q = hyp(dx, dy), most = R.fast * .6 * dt, z = q > most ? most / q : 1, n = Math.max(1, Math.ceil(q * z / .006)); da = clamp(da * k, -3 * dt, 3 * dt);
      for (let i = 1; i <= n; i++) { const o2 = { x: o.x + dx * z / n, y: o.y + dy * z / n, a: o.a + da / n }, [e, f] = ends(o2), s1 = check(e.x, e.y, Math.max(0, o.s - R.long / 2)), s2 = check(f.x, f.y, o.s + R.long / 2); if (worst > R.soft) break; Object.assign(o, o2); o.s = (s1 + s2) / 2; if (s2 >= T.len - .004) { won(P, o, t); return; } } }
    o.near = clamp(1 + worst / ((T.half + R.light * (o.lit || 0)) * .8), 0, 1); o.wall = worst > 0 ? at : null; if (worst > 0) { if (!o.scr) emit({ type: 'scrape', who: [...o.by], o, x: at.x, y: at.y }); o.scr += dt; } else o.scr = Math.max(0, o.scr - dt * 2); if (worst > R.soft || o.scr > R.scrape) zap(P, o, t, at);
  }
  /* ---------- sneaking something in ---------- */
  // What's on a tray and fits into somebody's hand. Something long doesn't.
  const spare = (P) => P.got.filter((o) => !LONG.includes(o.kind)), laughs = (P, t) => t < P.laugh;
  function take(pid, t) { const p = people[pid], P = pats[p.side], L = spare(P), e = L[L.length - 1], q = A.tray[p.side]; P.got.splice(P.got.lastIndexOf(e), 1); p.loot = { kind: e.kind, x: q.x, y: q.y - .02, T: null, s: 0, off: { x: q.x - p.px, y: q.y - .02 - p.py }, seen: 0, scr: 0, near: 0, no: 0, pid }; p.took = t; emit({ type: 'take', pid, x: q.x, y: q.y - .02, side: p.side }); }
  // Whatever goes wrong, it's back on the tray, and they can try again.
  function lose(pid, t, why) { const p = people[pid], o = p.loot; if (!o) return; p.loot = null; p.openAt = 0; const F = pats[1 - p.side], x = o.x + (o.T ? F.dx : 0), y = o.y + (o.T ? F.dy : 0); pats[p.side].got.push({ kind: o.kind }); emit({ type: 'back', pid, kind: o.kind, x, y, side: p.side, why }); }
  function shock(pid, t) { const p = people[pid]; p.row++; p.stun = t + R.stun; p.grip = false; lose(pid, t, 'shock'); }
  function nab(pid, by, t) { const p = people[pid], o = p.loot, F = pats[1 - p.side]; p.nabbed++; if (by) people[by].nabs++; emit({ type: 'nab', pid, by, side: F.side, x: o.x + F.dx, y: o.y + F.dy }); shock(pid, t); }
  const buzzed = (pid, o, F, t, at) => { people[pid].zaps++; emit({ type: 'zap', who: [pid], o, side: F.side, x: at.x, y: at.y, sly: true }); shock(pid, t); };
  // How far in a channel is free: up to what's stuck there.
  const ends2 = (F, T) => { const L = F.things.filter((o) => o.T === T); return L.reduce((a, o) => { const s = o.s + (o.long ? R.long / 2 : 0) + .045; return s > a.s ? { s, o } : a; }, { s: .03, o: null }); }, open = (F, T) => { const e = ends2(F, T); return e.s < T.len * .6 && !(e.o && e.o.by.length); };
  // (Shaking and hiccups don't throw a smuggler around: they'd lose everything, and they didn't see it coming.)
  function sneak(pid, t, dt) {
    const p = people[pid], o = p.loot, F = pats[1 - p.side], X = p.px + o.off.x, Y = p.py + o.off.y, k = 1 - Math.exp(-R.follow * dt), wide = Math.max(1, p.far || far);
    if (!o.T) { o.x += (X - o.x) * k; o.y += (Y - o.y) * k; if (t < o.no || doneAt) return; for (const T of F.T) { const m = along(T, T.len); if (hyp(o.x - m.x, o.y - m.y) < R.mouth * wide && open(F, T)) { const U = pats[p.side], g = U.gate; if (loud && g && g.i !== T.i && !(g.was === T.i && t - g.t < R.late)) { o.wrong = (o.wrong || 0) + dt; if (o.wrong > R.shut) { emit({ type: 'shut', pid, n: T.n, side: F.side, x: m.x, y: m.y }); p.wrong++; p.grip = false; lose(pid, t, 'shut'); gate(U, t); } return; } if (g) gate(U, t); Object.assign(o, { T, s: T.len, x: m.x, y: m.y, seen: 0, scr: 0, near: 0, still: null, off: { x: m.x - p.px, y: m.y - p.py } }); emit({ type: 'enter', pid, side: F.side, x: m.x, y: m.y }); return; } } o.wrong = 0; return; }
    const T = o.T, out = () => { Object.assign(o, { T: null, no: t + .5, near: 0, seen: 0, wall: null }); }, give = R.sly + R.kind * Math.min(4, p.row) + T.half * .6 * clamp(wide - 1, 0, .6) + R.light; let dx = (X - o.x) * k, dy = (Y - o.y) * k; const m = hyp(dx, dy), most = R.fast * dt; if (m > most) { dx *= most / m; dy *= most / m; } const n = Math.max(1, Math.ceil(hyp(dx, dy) / .006)), x0 = o.x, y0 = o.y; let worst = -1, at = null;
    for (let i = 1; i <= n; i++) { const x = x0 + dx * i / n, y = y0 + dy * i / n, q = into(T, x, y, o.s), deep = q.deep - give; if (deep > worst) { worst = deep; const z = hyp(x - q.near.x, y - q.near.y) || 1; at = { x: x + (x - q.near.x) / z * R.r, y: y + (y - q.near.y) / z * R.r }; } if (worst > R.soft) break; o.x = x; o.y = y; o.s = q.near.s; }
    if (o.s > T.len + .024 || (worst > 0 && o.s > T.len - .05)) { out(); return; } o.near = clamp(1 + worst / ((T.half + R.light) * .8), 0, 1); o.wall = worst > 0 ? at : null; if (worst > 0) { if (!o.scr) emit({ type: 'scrape', who: [pid], o: { side: F.side }, x: at.x, y: at.y }); o.scr += dt; } else o.scr = Math.max(0, o.scr - dt * 2); if (worst > R.soft || o.scr > R.scrape) { buzzed(pid, o, F, t, at); return; }
    // A sleeping patient who looks sees them, too.
    if (rule.peek && F.eye && t > F.eye + .3 && t < F.eye + R.eye) { if (!o.still) o.still = { x: p.px, y: p.py }; else if (hyp(p.px - o.still.x, p.py - o.still.y) > R.still * wide) { buzzed(pid, o, F, t, { x: o.x, y: o.y }); emit({ type: 'caught', pid, side: F.side }); return; } } else o.still = null;
    const L = lamps(F.side), by = L.find((q) => hyp(people[q].px - o.x - F.dx, people[q].py - o.y - F.dy) < R.lampR * .9); if (by) { o.seen += dt / (R.spot * (1 - R.crowd + R.crowd * L.length)); if (o.seen >= 1) { nab(pid, by, t); return; } } else o.seen = Math.max(0, o.seen - dt * .5);
    const e = ends2(F, T); if (o.s > e.s) return; if (e.o && e.o.by.length) { nab(pid, e.o.by[0], t); return; }
    const pts = phase === 'play' && !doneAt ? R.pts * worth() : 0; p.loot = null; p.row = 0; p.sneaks++; p.pts += pts; bank[p.side] += pts; F.todo.unshift({ kind: o.kind, sly: true, at: T.i }); F.total++; emit({ type: 'plant', pid, side: F.side, pts, kind: o.kind, x: o.x + F.dx, y: o.y + F.dy });
    if (t > F.calm) { F.joy = R.laugh * (rule.giggly || 1); F.laughAt = t + .5; F.laugh = F.laughAt + F.joy; F.calm = F.laugh + R.rest; emit({ type: 'laugh', side: F.side, by: pid }); }
  }
  /* ---------- what somebody points at ---------- */
  const over = (P, x, y) => hyp((x - P.x - P.dx) / A.rx, (y - P.y - P.dy) / A.ry) < 1.04 || hyp(x - P.x, y - P.hy) < A.hr * 1.15;
  function target(pid, x, y, t) {
    const p = people[pid], r = R.reach * Math.max(1, p.far || far), P = pats[p.side]; if (!P) return null; let best = null, d = Infinity;
    if (tart && tart.to === p.side && hyp(x - tart.x, y - tart.y) < R.tartR * Math.max(1, p.far || far)) return { kind: 'tart', o: tart };
    if (!(p.burnt > t) && can(p, 'cut')) for (const o of P.things) { if (full(o) || o.back) continue; const L = o.long ? ends(o) : [o]; L.forEach((e, i) => { if (o.long && o.by.length && people[o.by[0]].end === i) return; const m = hyp(x - P.dx - e.x, y - P.dy - e.y) - (o.long && o.by.length ? .015 : 0); if (m < r && m < d) { d = m; best = { kind: 'grab', o, end: i }; } }); }
    // Without a nurse, anybody catches a smuggler with a few taps.
    if (!has(p.side, 'lamp')) for (const q of list(1 - p.side)) { const o = people[q].loot; if (!o || !o.T) continue; const m = hyp(x - o.x - P.dx, y - o.y - P.dy); if (m < r * 1.2 && m < d) { d = m; best = { kind: 'catch', o, pid: q }; } }
    if (best) return best; if (can(p, 'joke') && spare(P).length && hyp(x - A.tray[p.side].x, y - A.tray[p.side].y + .02) < r * 1.35) return { kind: 'loot', o: P };
    if (laughs(P, t) && can(p, 'lamp') && (p.job === 'lamp' ? hyp(x - P.x, y - P.hy) < A.hr * 1.5 : over(P, x, y))) return { kind: 'calm', o: P }; return null;
  }
  function grab(pid, g, t) { const p = people[pid], o = g.o, P = pats[p.side], e = o.long ? ends(o)[g.end] : o; p.hold = o; p.end = g.end; p.off = { x: e.x + P.dx - p.px, y: e.y + P.dy - p.py }; o.by.push(pid); o.scr = 0; if (o.long && o.by.length === 2) o.by.forEach((q, i) => { const z = people[q], f = ends(o)[z.end]; z.off = { x: f.x + P.dx - z.px, y: f.y + P.dy - z.py }; }); emit({ type: 'grab', pid, o, x: e.x, y: e.y, both: o.by.length > 1 }); }
  function press(pid, t) {
    const p = people[pid]; if (p.hold || p.loot) return; if (p.stun > t) { p.stun -= R.wake; emit({ type: 'wake', pid, done: p.stun <= t }); return; }
    // The tap itself shakes the phone, so it counts where somebody pointed a moment before.
    const L = p.trail.filter((q) => q.t > t - .17 && q.t < t - .05), n = L.length, x = n ? L.reduce((s, q) => s + q.x, 0) / n : p.px, y = n ? L.reduce((s, q) => s + q.y, 0) / n : p.py, g = target(pid, p.px, p.py, t) || target(pid, x, y, t); if (!g) { emit({ type: 'miss', pid, x, y }); return; }
    if (g.kind === 'grab') { p.took = t; grab(pid, g, t); return; } if (g.kind === 'loot') { take(pid, t); return; } if (t - p.tapAt < R.again) return; p.tapAt = t; p.taps++;
    if (g.kind === 'catch') { g.o.seen += .42; emit({ type: 'catch', pid, x, y }); if (g.o.seen >= 1) nab(g.pid, pid, t); }
    if (g.kind === 'calm') { g.o.laugh = Math.max(t, g.o.laugh - R.hush); p.calms++; g.o.pat = t; emit({ type: 'calm', pid, side: g.o.side, x, y, done: g.o.laugh <= t }); }
    if (g.kind === 'tart') { const from = tart.to; p.tarts++; tart = { ...fling(1 - from, t, tart), hits: tart.hits + 1 }; emit({ type: 'bat', pid, x: tart.x, y: tart.y, to: tart.to }); }
  }
  // The trays stand between the two patients, so it isn't far for a smuggler.
  const trayAt = (w, warm) => [0, 1].map((side) => ({ x: w * (side ? .75 : .25) + (side ? -1 : 1) * Math.min(.3, w / 4 - .108), y: warm ? .59 : .27 }));
  // A tart on its way to a patient's mouth. Every time it's tapped it gets a bit faster.
  const fling = (to, t, from) => ({ to, x: from ? from.x : A.w / 2, y: from ? from.y : .2, x0: from ? from.x : A.w / 2, y0: from ? from.y : .2, t, dur: from ? Math.max(1.1, R.tart * .86 ** (from.hits + 1)) : R.tart, hits: from ? from.hits : 0, look: Math.floor(rnd() * 3) });
  const S = {
    get phase() { return phase; }, get pats() { return pats; }, get score() { return [...bank]; }, get area() { return A; }, get final() { return final; }, get dark() { return !!rule.dark; }, get rule() { return rule; }, get tart() { return tart; }, get doneAt() { return doneAt; }, people, list, target, lamps, has, can, lit, spare, open, wanted, full, ends, left, over, along,
    secs, remain: (t) => (phase === 'play' ? Math.max(0, secs - (t - t0)) : 0),
    join(pid, side, bot) { const p = people[pid]; if (p && p.side === side) p.on = true; else { if (p) S.drop(pid); people[pid] = fresh(side, bot); } },
    give(pid, job) { const p = people[pid]; if (!p || p.job === job) return; p.job = job; if (p.hold && !can(p, 'cut')) letGo(pid, last); if (p.loot && !can(p, 'joke')) lose(pid, last); },
    away(pid) { if (people[pid]) { letGo(pid, last, 'down'); lose(pid, last); people[pid].on = false; } }, drop(pid) { if (people[pid]) { letGo(pid, last, 'down'); lose(pid, last); delete people[pid]; } },
    /** Two patients on a screen that's w wide. k = how much further a small turn goes from where people sit, unless a person has a number of their own (far), which = one of ROUNDS, on = the points so far stay. */
    build({ w, warm = false }, t, k = 1, which = {}, on = false) {
      far = k; rule = which; const rx = Math.min(.42, w / 4 - .02), ry = warm ? .19 : .33, y = warm ? .785 : .64, hr = warm ? .058 : .1; A = { w, warm, rx, ry, hr, pat: [{ x: w * .25, y }, { x: w * .75, y }], tray: trayAt(w, warm) }; final = false; phase = 'rest'; last = t; doneAt = 0; tart = null; if (!on) bank = [0, 0];
      const pulls = (s) => { const L = list(s), c = L.filter((q) => people[q].job === 'cut').length; return c || Math.max(R.min, L.length); }, n = warm ? 99 : Math.round(clamp(R.lot[0] + Math.max(pulls(0), pulls(1)) * R.lot[1], R.lot[2], R.lot[3])), clear = R.clear[warm ? 0 : rule.level || 1];
      // The same things in the same order for both.
      const kinds = THINGS.map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), lot = Array.from({ length: n }, (_, i) => ({ kind: kinds[i % kinds.length] })); if (!warm) { if (rule.two) for (let i = 1, j = 0; i < n; i += 3, j++) lot[i] = { kind: LONG[j % LONG.length], long: true }; if (rule.live) for (let i = 0; i < n; i += 2) if (!lot[i].long) lot[i] = { kind: rule.live }; if (rule.clock) lot[0] = { kind: 'clock', clock: true }; lot[n - 1] = { kind: 'crown', gold: true }; }
      pats = A.pat.map((q, side) => { const P = { side, x: q.x, y: q.y, hy: q.y - ry - hr * .55, dx: 0, dy: 0, T: dig(rule.way || 'try', { x: q.x, y: q.y, rx, ry }, { flip: !!side, clear }), things: [], todo: lot.map((e) => ({ ...e })), got: Array.from({ length: Math.max(1, list(side).filter((z) => people[z].job === 'joke').length) }, (_, i) => ({ kind: kinds[(n + 3 + i * 5) % kinds.length] })), dry: 0, calls: [], gate: null, said: '', mute: 0, joy: 1, laugh: 0, laughAt: 0, calm: 0, hic: 0, next: 0, eye: 0, buzz: -9, pat: -9, done: 0, total: n }; P.best = P.T.reduce((a, b) => (b.len > a.len ? b : a)); P.T.forEach((T) => stick(P, T, t - 9)); return P; });
      for (const pid of Object.keys(people)) { const p = people[pid]; p.hold = p.loot = null; p.stun = 0; p.row = 0; p.grip = false; p.openAt = 0; p.heat = p.burnt = 0; p.still = null; p.px = A.pat[p.side].x + span(-.2, .2); p.py = y + span(-.1, .1); }
    },
    /** The same patients on a screen of another shape. Whoever holds something lets go. */
    fit(w) { if (!A) return; Object.keys(people).forEach((pid) => { letGo(pid, last); lose(pid, last); }); const rx = Math.min(.42, w / 4 - .02); A = { ...A, w, rx, pat: [{ x: w * .25, y: A.pat[0].y }, { x: w * .75, y: A.pat[0].y }], tray: trayAt(w, A.warm) }; tart = null; S.nextTart = last + 3; pats.forEach((P, side) => { const T = dig(rule.way || 'try', { x: A.pat[side].x, y: P.y, rx, ry: A.ry }, { flip: !!side, clear: R.clear[A.warm ? 0 : rule.level || 1] }), was = P.T; P.x = A.pat[side].x; P.T = T; P.best = T.reduce((a, b) => (b.len > a.len ? b : a)); P.things.forEach((o) => { const i = was.indexOf(o.T), k = o.s / (o.T.len || 1); o.T = T[i]; o.back = null; const s = k * T[i].len; if (o.long) lay(o, Math.max(.05, s)); else { const a = along(T[i], s); o.s = s; o.x = a.x; o.y = a.y; } }); }); },
    go(t, how = 'play') { phase = how; pats.forEach((P) => { P.nextEye = t + span(6, 9); }); t0 = last = t; final = false; doneAt = 0; pats.forEach((P) => { P.next = t + span(6, 8); P.things.forEach((o) => { if (o.clock) o.clock = t + R.clock; }); }); if (rule.tart) S.nextTart = t + 6; },
    stop(t) { Object.keys(people).forEach((pid) => { letGo(pid, t); lose(pid, t); }); tart = null; phase = 'rest'; },
    clear() { Object.keys(people).forEach((pid) => { const { side, bot, on } = people[pid]; people[pid] = { ...fresh(side, bot), on, far: people[pid].far, job: people[pid].job }; }); },
    step(t) {
      let dt = clamp(t - last, 0, .1); last = t; if (!live() || dt <= 0) return; if (phase === 'play' && !final && S.remain(t) <= Math.min(R.last, secs / 3)) { final = true; emit({ type: 'final' }); }
      for (const pid of Object.keys(people)) { const p = people[pid]; if (t - p.t > R.lost) { if (p.hold) letGo(pid, t, 'down'); if (p.loot) lose(pid, t, 'down'); } if (p.openAt && t - p.openAt > R.slip) { p.openAt = 0; p.grip = false; if (p.hold) letGo(pid, t, t - p.took < .35 && !p.bot ? 'short' : 'down'); if (p.loot) lose(pid, t, t - p.took < .35 && !p.bot ? 'short' : 'down'); }
        // Tweezers that get hot: whoever holds on too long drops it, and can't grab again until they've cooled down.
        if (rule.hot && phase === 'play') { if (p.hold && full(p.hold)) { p.heat += dt / R.hot; if (p.heat >= 1) { p.burnt = t + R.cool; p.grip = false; const o = p.hold; letGo(pid, t); emit({ type: 'hot', pid, o, x: o.x, y: o.y, side: p.side }); } } else p.heat = Math.max(0, p.heat - dt / R.cool); }
        // (A thumb that's down already takes the first thing it gets to, so nobody has to lift it and press again.)
        if (p.on && p.grip && !p.hold && !p.loot && !p.openAt && p.stun <= t && t - p.t < .5) { const g = target(pid, p.px, p.py, t); if (g && g.kind === 'grab') { p.took = t; grab(pid, g, t); } else if (g && g.kind === 'loot') take(pid, t); } }
      for (const P of pats) calls(P, t);
      for (const P of pats) {
        if (!spare(P).length && !list(P.side).some((q) => people[q].loot)) { P.dry += dt; if (P.dry > R.stock) { P.dry = 0; const kind = any(THINGS); P.got.push({ kind }); emit({ type: 'stock', side: P.side, kind }); } } else P.dry = 0; if (rule.hiccup && phase === 'play' && t > P.next) { P.hic = t + R.warn; P.next = t + R.warn + span(6, 10); emit({ type: 'hic', side: P.side }); }
        // A sleeping patient who opens his eyes: whoever holds something and moves gets a shock. Letting go is always safe.
        if (rule.peek && phase === 'play') { if (t > P.nextEye) { P.eye = t + R.stir; P.nextEye = P.eye + R.eye + span(5, 9); emit({ type: 'stir', side: P.side }); } const on = P.eye && t > P.eye + .3 && t < P.eye + R.eye; for (const q of list(P.side)) { const p = people[q]; if (!on || !p.hold) { p.still = null; continue; } if (!p.still) p.still = { x: p.px, y: p.py }; else if (hyp(p.px - p.still.x, p.py - p.still.y) > R.still * Math.max(1, p.far || far)) { const o = p.hold, seen = { x: o.x, y: o.y }; zap(P, o, t, seen); p.still = null; emit({ type: 'caught', pid: q, side: P.side }); } } }
        for (const o of P.things) o.lit = clamp((o.lit === undefined ? 1 : o.lit) + (lit(P, o) ? 5 : -3) * dt, 0, 1); if (phase === 'play') for (const q of lamps(P.side)) if (P.things.some((o) => o.by.length && hyp(people[q].px - o.x - P.dx, people[q].py - o.y - P.dy) < R.lampR)) people[q].light += dt;
        shift(P, t); for (let h = dt; h > 1e-6; h -= 1 / 60) for (const o of [...P.things]) if (o.by.length) pull(P, o, t, Math.min(h, 1 / 60)); for (let h = dt; h > 1e-6; h -= 1 / 60) for (const q of list(1 - P.side)) if (people[q].loot) sneak(q, t, Math.min(h, 1 / 60));
        for (const o of [...P.things]) {
          if (o.back) { const k = soft((t - o.back.t) / R.back), s = o.back.s0 + (o.back.s1 - o.back.s0) * k; if (o.long) lay(o, s); else { const a = along(o.T, s); o.x += (a.x - o.x) * Math.max(k, .3); o.y += (a.y - o.y) * Math.max(k, .3); o.s = s; } if (k >= 1) o.back = null; }
          // What runs to and fro, and what slides back in. Neither does while somebody holds it.
          if (!o.by.length && !o.back && o.live) { const m = o.T.len * .24; if (o.was) { o.ph = Math.acos(clamp(1 - o.s / m, -1, 1)); o.was = false; } o.ph += dt * 1.25; const want = m * (1 - Math.cos(o.ph)), a = along(o.T, want); o.s = want; o.x += (a.x - o.x) * .3; o.y += (a.y - o.y) * .3; } else if (o.by.length) o.was = true;
          else if (rule.butter && !o.back && phase === 'play' && o.s > (o.long ? .051 : .001)) { const s = Math.max(o.long ? .05 : 0, o.s - R.butter * dt); if (o.long) lay(o, s); else { const a = along(o.T, s); o.s = s; o.x += (a.x - o.x) * .3; o.y += (a.y - o.y) * .3; } }
          if (o.clock && t > o.clock && phase === 'play') { o.clock = 0; list(P.side).forEach((q) => { if (people[q].hold) letGo(q, t); people[q].stun = t + R.stun * .7; }); P.joy = 2; P.laughAt = t; P.laugh = t + P.joy; P.calm = Math.max(P.calm, P.laugh); P.buzz = t; emit({ type: 'ring', side: P.side, o, x: o.x, y: o.y }); }
        }
        // The next thing comes up as soon as the last one is on its way, so there's always something to grab.
        for (const T of P.T) if (following(P, T) >= 0 && !P.things.some((o) => o.T === T && o.s < .11)) { if (!T.next) T.next = t + .45; else if (t > T.next) { T.next = 0; stick(P, T, t); } }
      }
      if (rule.tart && phase === 'play' && !doneAt) { if (!tart && t > S.nextTart) { tart = fling(rnd() < .5 ? 0 : 1, t); emit({ type: 'serve', to: tart.to }); } if (tart) { const k = (t - tart.t) / tart.dur, P = pats[tart.to], e = clamp(k, 0, 1); tart.x = tart.x0 + (P.x - tart.x0) * e; tart.y = tart.y0 + (P.hy + A.hr * .4 - tart.y0) * e - Math.sin(e * Math.PI) * .03; if (k >= 1) { P.todo.push({ kind: 'tart' }); P.total++; P.ate = t; emit({ type: 'ate', side: P.side, x: tart.x, y: tart.y }); tart = null; S.nextTart = t + span(5, 8); } } }
      if (phase === 'play' && (t - t0 >= secs || (doneAt && t - doneAt > 2.6))) { S.stop(t); emit({ type: 'over' }); }
    },
    /** Everything that's going on, and back again after a reload (../family/keep.js). The computer's helpers let go of what they had. */
    save: () => ({ rule, phase, t0, last, id, A, final, doneAt, bank, pats, tart, far, people, nextTart: S.nextTart }),
    load(v) { ({ rule, phase, t0, last, id, A, final, doneAt, bank, pats, tart, far } = v); S.nextTart = v.nextTart; Object.keys(people).forEach((p) => { delete people[p]; }); Object.assign(people, v.people); Object.keys(people).forEach((p) => { if (people[p].bot) { letGo(p, last); lose(p, last); } }); },
    /** Somebody points at x, y at the moment t. grip = a thumb is down, n = how often it went down so far (so no tap gets lost). */
    hand(pid, x, y, t, grip, n) {
      const p = people[pid]; if (!p || !p.on || !Number.isFinite(x + y)) return; p.t = Math.max(p.t, t); p.px = x; p.py = y; if (p.trail.length && t - p.trail[p.trail.length - 1].t > .2) p.trail = []; p.trail.push({ x, y, t }); while (p.trail.length > 2 && t - p.trail[0].t > .3) p.trail.shift();
      const more = n === undefined || p.n === null ? (grip && !p.grip ? 1 : 0) : clamp((n - p.n + 36) % 36, 0, 4); if (n !== undefined) p.n = n; if (more && live() && !doneAt) { if (p.hold || p.loot) p.openAt = 0; else for (let i = 0; i < more; i++) { if (i) p.tapAt = -9; press(pid, t); } } if (grip) { p.grip = true; p.openAt = 0; } else if ((p.grip || p.hold || p.loot) && !p.openAt) { if (p.hold || p.loot) p.openAt = t; else p.grip = false; }
    },
    winner: () => (bank[0] === bank[1] ? -1 : bank[0] > bank[1] ? 0 : 1)
  };
  return S;
}
