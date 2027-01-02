// The duel itself: spells that stick to people, friends who tap them off again, and giant spells that only a team can cast. No page in here, so the computer can play it in the tests.
// Two sides, 0 and 1. Draw a shape and your wand holds that spell. Then a tap does whatever you point at:
//   a rival = throw it at them · a spell on its way to your side = swat it back · a friend with something on them = knock it off, tap by tap · and in a bubble, a tap anywhere pops it a little.
// Nobody can take a spell off themselves (only a bubble, slowly). That's what friends are for.
// When enough people on a side hold the same shape, it grows into a giant one. Then both sides tap as fast as they can, and it lands on the side that gives way: on everybody there.
// When the time is up, the side with more people who are still themselves wins. Time is in seconds.
import { RUNES, MAY } from './runes.js';
export const SIDES = ['Ember', 'Frost'];
export const R = {
  secs: 60, ready: 13, go: 3, least: 3,      // how long a duel is, the card before it with its countdown, and how many wizards a side has at least
  fly: 2.9, back: 1.9, apart: .5,            // how long a spell is on its way, and after it was swatted
  free: 3, bubble: 2, own: 12, safe: 3,      // taps that take a spell off a friend, a bubble off a friend, and your own bubble. Who is rid of the last one can't get another for this many seconds
  gather: 2.6, calm: 7, again: 12,           // how long others can still join a giant spell, and how long it takes until the next one, for everybody and for the same side
  tug: 7.5, push: .115, drift: .05, join: .1 // the longest a giant spell is fought over, how much a tap moves it (shared by the side), how much it moves by itself, and what each extra friend adds
};
// Best of three, and each round a step wilder. fly = how long spells take, calm = how long until the next giant one, both times what it says in R.
export const ROUNDS = [{ fly: 1, calm: 1 }, { fly: .78, calm: .8, say: 'Spells fly faster' }, { fly: .72, calm: .4, say: 'Giants everywhere' }];
// How good the computer is. swat = how often it notices, pace = how long it takes over things, taps = a second.
const OWL = { swat: .27, pace: 1.45, taps: [3.7, 5.4] };

export function makeDuel({ rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', t0 = 0, spells = [], id = 0, giant = null, nextAt = [0, 0], soon = 0, done = null, last = false; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), one = (L) => L[Math.floor(rnd() * L.length)], list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side)), live = () => phase === 'warm' || phase === 'play';
  const fresh = (side, bot) => ({ side, bot, on: true, load: -1, loadAt: 0, charms: [], pen: false, hits: 0, swats: 0, frees: 0, taps: 0, giants: 0, next: 0, job: null, safe: 0, x: 0, y: 0 });
  const has = (pid, k) => people[pid].charms.some((c) => c.k === k), stuck = (pid) => has(pid, 0), self = (side) => list(side).filter((p) => !people[p].charms.length).length, total = (side) => list(side).reduce((n, p) => n + people[p].charms.length, 0);
  const need = (side) => (list(side).length > 5 ? 3 : 2), holders = (side, k) => list(side).filter((p) => people[p].load === k && !stuck(p));
  const wild = () => ROUNDS[phase === 'warm' ? 0 : S.round - 1], sum = ({ hits, swats, frees, taps, giants }) => ({ hits, swats, frees, taps, giants }); // what somebody did counts for the whole match
  const inGiant = () => !!giant && giant.stage === 'tug';

  function charm(pid, k, by, big) {
    const p = people[pid]; if (!big && p.safe > 0) { emit({ type: 'shield', pid }); return; } let c = k; if (has(pid, k)) { const L = Array.from({ length: MAY }, (_, i) => i).filter((i) => !has(pid, i)); if (!L.length) { emit({ type: 'full', pid }); return; } c = one(L); }
    p.charms.push({ k: c, left: c ? R.free : R.bubble, own: R.own }); if (!c) { p.load = -1; p.pen = false; } p.job = null; if (people[by]) people[by].hits++; emit({ type: 'charm', pid, k: c, by, big });
  }
  function throwAt(from, to, k, t) { const s = { id: ++id, k, from, to, side: people[from].side, t0: t, t1: Math.max(t + R.fly * wild().fly, ...spells.filter((q) => q.to === to).map((q) => q.t1 + R.apart)), turns: 0, bow: span(-1, 1) }; spells.push(s); return s; }
  function off(pid, c, by) { const p = people[pid]; p.charms.splice(p.charms.indexOf(c), 1); if (!p.charms.length) p.safe = R.safe; emit({ type: 'free', pid, k: c.k, by }); }

  /* ---------- giant spells ---------- */
  function gather(t) {
    if (giant || t < soon) return; for (const side of [0, 1]) if (t >= nextAt[side]) for (let k = 0; k < MAY; k++) if (holders(side, k).length >= need(side)) { giant = { side, k, stage: 'gather', t0: t, g: 0, with: [] }; emit({ type: 'gather', side, k }); return; }
  }
  function tugOn(t, dt) {
    const G = giant; if (!G) return;
    if (G.stage === 'gather') { const H = holders(G.side, G.k); if (!G.last && H.length < need(G.side)) { giant = null; emit({ type: 'lost', side: G.side }); return; } if (t - G.t0 < R.gather) return; G.with = H; H.forEach((p) => { people[p].load = -1; people[p].giants++; }); Object.assign(G, { stage: 'tug', t0: t, n: [0, 0] }); spells = []; list().forEach((p) => { people[p].pen = false; people[p].job = null; people[p].next = t + span(.25, .7); }); emit({ type: 'giant', side: G.side, k: G.k, with: H }); return; }
    if (phase === 'play') t0 += dt; if (!G.last) G.g += (G.side ? -1 : 1) * R.drift * dt; // g: to the right = toward Frost
    if (Math.abs(G.g) < 1 && t - G.t0 < R.tug) return; const on = G.g > 0 || (G.g === 0 && !G.side) ? 1 : 0; giant = null; soon = t + R.calm * wild().calm; nextAt[0] = nextAt[1] = soon; nextAt[G.side] = t + R.again * wild().calm; emit({ type: 'boom', side: on, k: G.k, back: on === G.side }); list(on).forEach((p) => charm(p, G.k, '', true)); if (G.last) finish(t);
  }
  const weight = (pid) => (has(pid, 3) ? .5 : 1); // somebody tiny taps half as hard
  function push(pid) { const p = people[pid], G = giant, extra = p.side === G.side && !G.last ? 1 + R.join * Math.max(0, G.with.length - need(G.side)) : 1; p.taps++; G.n[p.side]++; G.g = Math.max(-1, Math.min(1, G.g + (p.side ? -1 : 1) * R.push * extra * weight(pid) / Math.max(1, list(p.side).length))); }

  function finish(t) { const a = [self(0), self(1)], b = [total(0), total(1)]; done = { side: a[0] !== a[1] ? (a[0] > a[1] ? 0 : 1) : b[0] <= b[1] ? 0 : 1, self: a, of: [list(0).length, list(1).length] }; S.go('over', t); emit({ type: 'over' }); }

  /* ---------- the computer's owls. They stand in until both sides have as many wizards, and they make as much trouble as anybody ---------- */
  function think(pid, t) {
    const p = people[pid], foe = 1 - p.side; if (t < p.next) return; if (inGiant()) { push(pid); p.next = t + 1 / span(...OWL.taps); emit({ type: 'tap', pid }); return; }
    if (stuck(pid)) { S.tap(pid, null, t); p.next = t + span(.2, .36); return; }
    const J = p.job;
    if (J && J.do === 'free') { const q = people[J.who]; if (!q || !q.on || !q.charms.length) { p.job = null; p.next = t + span(.3, .8); return; } S.tap(pid, { who: J.who }, t); p.next = t + span(.17, .27); return; }
    if (J && J.do === 'draw') { p.pen = false; p.load = J.k; p.loadAt = t; p.job = { do: 'hold', until: t + (J.wait ? span(3.5, 5) : span(.5, 1.6)) }; p.next = t + .3; emit({ type: 'load', pid, k: J.k }); return; }
    const near = spells.filter((s) => people[s.to] && people[s.to].side === p.side && s.t1 - t < 1.5 && !(s.seen || (s.seen = {}))[pid]); for (const s of near) { s.seen[pid] = 1; if (rnd() < OWL.swat * (list(p.side).length > 4 ? .5 : 1)) { S.tap(pid, { spell: s.id }, t); p.next = t + span(.4, .9); return; } }
    if (giant && p.load === giant.k && p.side === giant.side) { p.next = t + .3; return; }
    if (J && J.do === 'hold') { if (p.load < 0) p.job = null; else if (t > J.until) { const L = list(foe).filter((q) => people[q].charms.length < MAY), w = L.flatMap((q) => Array(people[q].bot ? 2 : 3).fill(q).slice(0, people[q].charms.length > 1 ? 1 : 3)); if (w.length) S.tap(pid, { who: one(w) }, t); else p.load = -1; p.job = null; p.next = t + span(.7, 2) * OWL.pace; return; } p.next = t + .2; return; }
    // A friend holds a shape and waits: draw the same one. Real people get help first.
    if (!giant || (giant.stage === 'gather' && giant.side === p.side)) { const H = list(p.side).filter((q) => q !== pid && people[q].load >= 0 && !stuck(q) && (giant ? people[q].load === giant.k : t >= Math.max(soon, nextAt[p.side]) - 1 && t - people[q].loadAt > (people[q].bot ? 1.7 : .9))); if (H.length && rnd() < (people[H[0]].bot ? .35 : .8)) { p.job = { do: 'draw', k: people[H[0]].load, wait: true }; p.pen = true; p.next = t + span(.8, 1.3); return; } }
    const sick = list(p.side).filter((q) => q !== pid && people[q].charms.length), real = sick.filter((q) => !people[q].bot); if (sick.length && rnd() < .55) { p.job = { do: 'free', who: real.length && rnd() < .7 ? one(real) : one(sick) }; p.next = t + span(.5, 1.1); return; }
    p.job = { do: 'draw', k: Math.floor(rnd() * MAY), wait: rnd() < .22 }; p.pen = true; p.next = t + span(1, 1.8) * OWL.pace;
  }

  const S = {
    round: 1, // 1 to 3, set by the page before it starts one
    people, get phase() { return phase; }, get spells() { return spells; }, get giant() { return giant; }, get done() { return done; }, get since() { return t0; }, get last() { return last; }, list, has, stuck, self, total, need, holders, ready: (side, t) => !giant && t >= Math.max(soon, nextAt[side]),
    remain: (t) => Math.max(0, ({ play: R.secs, ready: R.ready }[phase] || 0) - (t - t0)),
    join(pid, side, bot = false) { const p = people[pid]; if (p) { p.on = true; p.side = side; } else people[pid] = fresh(side, bot); return people[pid]; },
    /** Somebody is away for a while: nobody aims at them, and what was on its way is gone. */
    away(pid) { const p = people[pid]; if (!p || !p.on) return; p.on = false; p.pen = false; p.load = -1; spells = spells.filter((s) => s.to !== pid); }, drop(pid) { S.away(pid); delete people[pid]; },
    go(p, t) { phase = p; t0 = t; spells = []; giant = null; if (p !== 'over') { last = false; done = null; soon = t + (p === 'play' ? 5 : 2); nextAt = [0, 0]; Object.values(people).forEach((q) => Object.assign(q, fresh(q.side, q.bot), p !== 'warm' && S.round > 1 ? sum(q) : {}, { on: q.on, next: t + span(.8, 2.4) })); } emit({ type: 'phase', phase }); },
    skip(t) { if (phase === 'ready' && S.remain(t) > R.go + .2) t0 = t - R.ready + R.go + .2; },
    pen(pid, down) { if (people[pid]) people[pid].pen = down && live() && !inGiant() && !stuck(pid); },
    /** Somebody drew a shape: k = which, or -1 for nothing that looks like one. */
    load(pid, k, t) {
      const p = people[pid]; if (!p || !p.on || !live() || inGiant()) return ''; if (stuck(pid)) return 'stuck'; if (k < 0) { emit({ type: 'miss', pid }); return 'miss'; } p.load = k; p.loadAt = t; emit({ type: 'load', pid, k }); return 'load';
    },
    /** A tap. at = { who } or { spell }, what it points at. Gives what came of it. */
    tap(pid, at, t) {
      const p = people[pid]; if (!p || !p.on || !live()) return ''; if (inGiant()) { push(pid); emit({ type: 'tap', pid }); return 'push'; } p.taps++;
      const b = p.charms.find((c) => c.k === 0); if (b) { b.own--; emit({ type: 'pop', pid, left: b.own / R.own }); if (b.own <= 0) off(pid, b, pid); return 'pop'; }
      if (at && at.spell) { const s = spells.find((q) => q.id === at.spell); if (!s || !people[s.to] || people[s.to].side !== p.side) return ''; p.swats++; const to = people[s.from] && people[s.from].on ? s.from : one(list(1 - p.side)); if (!to) { spells.splice(spells.indexOf(s), 1); return 'swat'; } emit({ type: 'swat', pid, s }); Object.assign(s, { from: pid, was: s.to, to, side: p.side, t0: t, t1: t + R.back * (s.turns ? .8 : 1), turns: s.turns + 1, bow: span(-1, 1), seen: {} }); return 'swat'; }
      const q = at && people[at.who]; if (!q || !q.on) return ''; if (q.side === p.side) { if (at.who === pid) return ''; const c = q.charms.find((v) => v.k === 0) || q.charms[q.charms.length - 1]; if (!c) return ''; c.left -= weight(pid); emit({ type: 'help', pid, who: at.who, k: c.k, left: c.left }); if (c.left <= 0) { p.frees++; off(at.who, c, pid); } return 'help'; }
      if (p.load < 0) return 'empty'; if (giant && giant.side === p.side && giant.k === p.load) return 'wait'; const s = throwAt(pid, at.who, p.load, t); p.load = -1; emit({ type: 'throw', pid, s }); return 'throw';
    },
    step(t, dt = 1 / 60) {
      if (phase === 'ready' && t - t0 >= R.ready) { S.go('play', t); return; } if (!live()) return; list().filter((p) => people[p].bot).forEach((p) => think(p, t)); gather(t); tugOn(t, dt); if (!live() || inGiant()) return;
      for (const pid in people) people[pid].safe = Math.max(0, people[pid].safe - dt);
      for (const s of spells.slice()) { if (!people[s.to] || !people[s.to].on) { spells.splice(spells.indexOf(s), 1); continue; } if (t >= s.t1) { spells.splice(spells.indexOf(s), 1); charm(s.to, s.k, s.from); } }
      // Practice never leaves anybody like that for long.
      if (phase === 'warm') list().forEach((p) => { const c = people[p].charms[0]; if (c) { c.at = c.at || t; if (t - c.at > 12) off(p, c, ''); } });
      if (phase === 'play' && !giant && t - t0 >= R.secs) { if (self(0) !== self(1) || last) { finish(t); return; } last = true; spells = []; giant = { side: 0, k: one([1, 2, 3]), stage: 'gather', t0: t, g: 0, with: [], last: true }; emit({ type: 'last' }); }
    }
  };
  return S;
}
