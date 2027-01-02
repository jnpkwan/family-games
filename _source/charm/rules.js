// The game itself: two sides of witches and wizards, and one grumpy dragon between them. No page in here, so the computer can play it in the tests.
// Everybody's phone shows a spell (spells.js) that only their own side can cast for them, never they themselves. So they yell it, and somebody on their side draws it in the air.
// Every spell shoves the dragon toward the other side. A spell that nobody casts before its fuse runs out lets it stomp closer. When the time is up, it sits down on the side it's nearest to. All the way at one side, it sits down right away.
// Now and then the dragon dares everybody: the first side to draw one certain thing shoves it a long way.
// d = where the dragon is: 0 in the middle, -1 at Hocus (side 0), 1 at Pocus (side 1). Lengths are in screen heights, time in seconds.
import { SPELLS, pick, alike } from './spells.js';
export const SIDES = ['Hocus', 'Pocus'];
export const R = {
  secs: 75, ready: 3.6, go: 3, least: 2,      // how long a round is, the moment before it with its countdown, and how many a side has at least
  fuse: [14, 12, 13], more: .35, gap: 1.1,  // how long a spell waits in each round, how much longer for everybody over three on a side, and how long until the next one
  shove: .22, miss: 1.3, back: .45,           // how far a spell shoves it (shared by everybody on a side), how much a missed one counts against that, and how much harder it gets close to the other side
  fly: 1.6, again: 2.5,                       // how long a spell is on its way, and how long after it somebody who drew the same still gets half of it
  dare: [[38], [24, 50], [20, 46]], dared: 11, big: .24, // when the dragon dares everybody in each round, how long that lasts, and how far it goes
  easy: 14                                    // the first round has only so many of the spells, the simplest ones
};
// How good the computer is: seconds until it has heard a spell (from a real person, and from its own kind), how long it draws, and how often it goes wrong.
const BOT = { hear: [1.6, 3], own: [1.5, 3.6], wait: 6, draw: [1.1, 1.6], flub: .1, dare: [4.5, 8.5], pace: [.56, .62, .68] };
/** How tall somebody is when n are in. */
export const tall = (n) => Math.max(.12, Math.min(.2, .42 / Math.sqrt(Math.max(1, n))));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeGame({ rnd = Math.random, emit = () => {}, wide = 1.78 } = {}) {
  let phase = 'warm', t0 = 0, W = wide, d = 0, done = null, dare = null, dares = [], hits = [], fresh_ = [[], []], bag = [], luck = 0, seat = 0; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), one = (L) => L[Math.floor(rnd() * L.length)], live = () => phase === 'warm' || phase === 'play';
  const list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side)).sort((a, b) => people[a].seat - people[b].seat);
  const fresh = (side, bot) => ({ side, bot, on: true, seat: seat++, x: W * (side ? .7 : .3), y: .42, pen: false, ask: null, next: 0, job: null, rest: 0, casts: 0, helped: 0, missed: 0, wrong: 0 });
  const total = (s) => Object.values(people).reduce((n, p) => n + (p.side === s ? p.casts : 0), 0);
  const team = (s) => Math.max(1, list(s).length), toward = (s) => (s ? -1 : 1); // which way a side's spells shove
  /** Shoves the dragon away from side s, or toward it when by is less than nothing. */
  const move = (s, by) => { if (phase !== 'play') return; const k = toward(s) * Math.sign(by); d = clamp(d + k * Math.abs(by) * (1 - R.back * Math.max(0, d * k)), -1, 1); };

  /* ---------- who has to yell what ---------- */
  // Every spell comes by once before any comes back. The same side never has two that look alike.
  function deal(s) { const may = S.book, on = list(s).map((p) => people[p].ask && people[p].ask.k).filter((k) => k !== null && k !== undefined); if (!bag.some((k) => may.includes(k))) bag = S.shuffle(may); let i = bag.findIndex((k) => may.includes(k) && !on.some((o) => alike(o, k))); if (i < 0) { const L = S.shuffle(may).filter((k) => !on.includes(k)); return L.length ? L[0] : one(may); } return bag.splice(i, 1)[0]; }
  const fuse = (s) => R.fuse[clamp(S.round, 1, 3) - 1] + R.more * Math.max(0, team(s) - 3);
  const asks = (pid) => list(people[pid].side).filter((q) => q !== pid && people[q].ask);
  function settle(pid, t) { const p = people[pid]; p.ask = null; p.next = t + R.gap; }

  /* ---------- casting ---------- */
  /** Somebody has drawn something. G = what it may be, best first (spells.js). Gives { how, k, who }: hit, double (somebody was quicker), dare, own (it's their own, and only a friend can cast that), nobody (no one asked for it) or poof. */
  function cast(pid, G, t) {
    const p = people[pid]; if (!p || !p.on || !live()) return null; const s = p.side, L = asks(pid), old = fresh_[s].filter((o) => t - o.t < R.again && o.by !== pid).map((o) => o.k), k = pick(G, dare ? [dare.k] : [...L.map((q) => people[q].ask.k), ...old]), say = (how, who = '') => { const e = { how, k, who }; emit({ type: 'cast', pid, side: s, ...e }); return e; };
    if (dare && k === dare.k) { dare = null; p.casts++; hits.push({ s, at: t + R.fly, by: R.big, pid, big: true }); emit({ type: 'dared', side: s, pid }); return say('dare'); }
    const who = dare ? undefined : L.filter((q) => people[q].ask.k === k).sort((a, b) => people[a].ask.till - people[b].ask.till)[0];
    if (who) { p.casts++; people[who].helped++; settle(who, t); fresh_[s].push({ k, t, by: pid }); if (fresh_[s].length > 8) fresh_[s].shift(); hits.push({ s, at: t + R.fly, by: R.shove / Math.max(team(0), team(1)), pid }); return say('hit', who); }
    if (!dare && old.includes(k)) { hits.push({ s, at: t + R.fly, by: R.shove / 2 / Math.max(team(0), team(1)), pid }); return say('double'); }
    p.wrong++; return say(k < 0 ? 'poof' : p.ask && p.ask.k === k && !dare ? 'own' : 'nobody');
  }
  function finish(t, early) { hits.forEach((h) => move(h.s, h.by)); hits = []; const n = [total(0), total(1)], side = Math.abs(d) > .004 ? (d > 0 ? 0 : 1) : n[0] !== n[1] ? (n[0] > n[1] ? 0 : 1) : Math.floor(rnd() * 2); done = { side, n, early: !!early, d }; S.go('over', t); emit({ type: 'over' }); }

  /* ---------- the computer's people. They fill both sides up to the same number ---------- */
  const real = (s) => list(s).filter((p) => !people[p].bot).length;
  /** How quick the computer's people on a side are, 1 = as usual. A side without anybody real is there to give a good race, not to win it: when it's ahead it gets slow. */
  function speed(s) { if (phase !== 'play') return .8; const a = real(s), b = real(1 - s), lead = d * toward(s); if (!a && b) return clamp(BOT.pace[clamp(S.round, 1, 3) - 1] + luck - 2.6 * lead, .12, 1.15); if (a && b) return clamp(.8 - 2 * lead, .25, 1.5); return clamp(1 - .8 * lead, .5, 1.5); }
  function think(pid, t, dt) {
    const p = people[pid], s = p.side, v = speed(s), j = p.job;
    if (j) {
      if (j.who ? !people[j.who] || !people[j.who].on || !people[j.who].ask || people[j.who].ask.k !== j.k : !dare || dare.k !== j.k) { p.job = null; p.pen = false; p.rest = t + .5; return; }
      if (t < j.at) { p.pen = false; const k = 1 - Math.exp(-dt * 4), L = SPELLS[j.k].line[0]; p.x += (j.x + L[0] * j.r - p.x) * k; p.y += (j.y + L[1] * j.r - p.y) * k; return; }
      const k = Math.min(1, (t - j.at) / j.takes), L = SPELLS[j.k].line, f = k * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), a = L[i], b = L[i + 1]; p.pen = true; p.x = j.x + (a[0] + (b[0] - a[0]) * (f - i)) * j.r; p.y = j.y + (a[1] + (b[1] - a[1]) * (f - i)) * j.r;
      if (k >= 1) { p.pen = false; p.job = null; p.rest = t + span(.3, .9) / v; if (rnd() < BOT.flub) cast(pid, [], t); else cast(pid, [[j.k, 1]], t); } return;
    }
    p.pen = false; p.y += Math.sin(t * 2 + p.seat) * dt * .02; if (t < p.rest) return; const mine = list(s), busy = (q) => mine.some((o) => people[o].job && people[o].job.who === q), N = real(s);
    const go = (who, k, at) => { const r = span(.07, .09); p.job = { who, k, at: Math.max(at, t + .25), takes: span(...BOT.draw) / clamp(v, .7, 1.2), r, x: W * (s ? 1 - span(.17, .4) : span(.17, .4)), y: phase === 'warm' ? span(.5, .56) : span(.27, .46) }; };
    if (dare) { if (!p.tried || p.tried !== dare.t) { p.tried = dare.t; go('', dare.k, dare.t + span(...BOT.dare) / v + (N ? 2 : 0)); } return; }
    // A real person who's on their own with the computer gets an answer soon. Where there are more of them, they're first, and the computer only helps out.
    const L = asks(pid).filter((q) => !busy(q)).sort((a, b) => people[a].ask.t - people[b].ask.t); for (const q of L) { const o = people[q], a = o.ask, wait = N > (o.bot ? 0 : 1) ? BOT.wait / Math.max(.6, v) : span(...(o.bot ? BOT.own : BOT.hear)) / v; go(q, a.k, a.t + wait); return; }
  }

  const S = {
    round: 1, people, list, cast, asks, real, get phase() { return phase; }, get d() { return d; }, set d(v) { d = v; }, get dare() { return dare; }, set dares(L) { dares = L; }, get done() { return done; }, get h() { return tall(list().length); }, set wide(v) { W = v; }, n: () => [total(0), total(1)],
    /** Which spells come by in this round. */
    get book() { const A = SPELLS.map((_, i) => i); return S.round === 1 ? A.slice(0, R.easy) : S.round === 2 ? A.slice(4) : A; },
    shuffle(L) { const A = L.slice(); for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; },
    get bag() { return bag; }, set bag(L) { bag = L.slice(); },
    remain: (t) => Math.max(0, ({ play: R.secs, ready: R.ready }[phase] || 0) - (t - t0)),
    join(pid, side, bot = false) { const p = people[pid]; if (p) { p.on = true; if (p.side !== side) p.ask = null; p.side = side; p.job = null; } else people[pid] = fresh(side, bot); return people[pid]; },
    away(pid) { const p = people[pid]; if (p) { p.on = false; p.ask = null; p.pen = false; } }, drop(pid) { delete people[pid]; },
    go(p, t) {
      phase = p; t0 = t; hits = []; dare = null; fresh_ = [[], []]; if (p === 'over') { Object.values(people).forEach((q) => { q.pen = false; q.ask = null; q.job = null; }); return; } done = null; d = 0; luck = rnd() < .2 ? .2 : 0; dares = p === 'play' ? R.dare[clamp(S.round, 1, 3) - 1].map((v) => t + v + span(-3, 3)) : [];
      for (const s of [0, 1]) list(s).forEach((q, i) => { Object.assign(people[q], { ask: null, job: null, pen: false, rest: t + .5, next: t + .2 + i * Math.min(1.3, 6 / team(s)) }); }); if (p === 'ready' && S.round === 1) Object.values(people).forEach((q) => Object.assign(q, { casts: 0, helped: 0, missed: 0, wrong: 0 })); emit({ type: 'phase', phase });
    },
    /** Everything that's going on, and back again after a reload (../family/keep.js). */
    save: () => ({ round: S.round, phase, t0, d, done, dare, dares, hits, fresh_, bag, luck, seat, people }),
    load(v) { S.round = v.round; ({ phase, t0, d, done, dare, dares, hits, fresh_, bag, luck, seat } = v); Object.keys(people).forEach((p) => { delete people[p]; }); Object.assign(people, v.people); },
    /** The card is still up: the countdown waits. */
    hold(t) { if (phase === 'ready') t0 = t; },
    point(pid, x, y, pen) { const p = people[pid]; if (p && !p.bot) { p.x = x; p.y = y; p.pen = pen && live(); } },
    step(t, dt = 1 / 60) {
      if (phase === 'ready' && t - t0 >= R.ready) { S.go('play', t); return; } if (!live()) return; const L = list();
      if (dare) { for (const q of L) if (people[q].ask) people[q].ask.till += dt; if (t > dare.till) { dare = null; emit({ type: 'undared' }); } }
      else if (dares.length && t > dares[0] && t - t0 < R.secs - 8) { dares.shift(); const on = L.map((q) => people[q].ask && people[q].ask.k), A = S.shuffle(S.book).filter((k) => !on.includes(k)); dare = { k: A.length ? A[0] : one(S.book), t, till: t + R.dared }; L.forEach((q) => { people[q].job = null; people[q].pen = people[q].bot ? false : people[q].pen; }); emit({ type: 'dare', k: dare.k }); }
      for (const q of L) { const p = people[q]; if (!p.ask && !dare && t > p.next) { p.ask = { k: deal(p.side), t, all: fuse(p.side), till: phase === 'warm' ? Infinity : t + fuse(p.side) }; emit({ type: 'ask', pid: q }); } else if (p.ask && t > p.ask.till) { const k = p.ask.k; settle(q, t); p.missed++; move(p.side, -R.miss * R.shove / Math.max(team(0), team(1))); emit({ type: 'miss', pid: q, side: p.side, k }); } }
      for (const q of L) if (people[q].bot) think(q, t, dt);
      for (const h of hits.slice()) if (t >= h.at) { hits.splice(hits.indexOf(h), 1); move(h.s, h.by); emit({ type: 'shove', side: h.s, pid: h.pid, big: !!h.big }); }
      if (phase === 'play') { if (Math.abs(d) >= .999) finish(t, true); else if (t - t0 >= R.secs) finish(t); }
    }
  };
  return S;
}
