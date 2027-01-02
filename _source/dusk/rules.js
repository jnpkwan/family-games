// Dusk, the game itself: two teams and one valley. No page in here, so the computer can play it in the tests.
// Every kind of round (rounds/*.js) is something else to do in the sky, and all of them are about the same thing: the trees and rice terraces below light up in the color of whoever did it, also the ones the others had. Whoever has more at the end wins.
// This file has what every round shares: the teams, the lights, whoever's soaked, the water balloons, the clock and the computer's players.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
import { valley } from './rounds/valley.js';
import { pandas } from './rounds/pandas.js';
import { river } from './rounds/river.js';
import { rain } from './rounds/rain.js';
import { stars } from './rounds/stars.js';
import { storm } from './rounds/storm.js';
import { forest } from './rounds/forest.js';
export const ROUNDS = { valley, pandas, river, rain, stars, storm, forest };
export const KINDS = Object.keys(ROUNDS);
export const T = { secs: 75, rush: 12, quick: .085, on: 1.1, over: .7, splash: .13, fly: .5, water: 6, wet: 5, dry: 9, grace: 4 };
// quick = a thumb can't count faster than this. on = somebody who tapped this long ago still counts as being at it. over = nothing below this can be tapped, it's behind the hill.
// water = seconds until the next balloon, wet = how long it lasts at most, dry = how many taps dry it, grace = nobody gets soaked twice within this long.

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', t0 = 0, last = 0, id = 0, left = 0, W = wide, balloons = [], lights = [], round = null; const people = {}, lit = [0, 0];
  const person = (pid, team = 0) => people[pid] || (people[pid] = { pid, team, x: W / 2, y: .5, there: false, won: 0, stolen: 0, soaked: 0, helped: 0, taps: 0, hits: 0, wet: 0, tapsLeft: 0, safe: 0, water: 0, loading: 0, holds: false, at: null, atT: -9, next: 0 });
  const live = () => Object.values(people).filter((p) => p.on !== false), team = (k) => live().filter((p) => p.team === k);
  const dry = (p, t) => { p.wet = 0; p.safe = t + T.grace; emit({ type: 'dry', pid: p.pid }); };
  const S = {
    T, rnd, emit, people, person, lit, live, team, id: () => ++id, span: (a, b) => a + (b - a) * rnd(), any: (L) => L[Math.floor(rnd() * L.length)],
    get phase() { return phase; }, get round() { return round; }, get kind() { return round ? round.id : ''; }, get things() { return round ? round.things : []; }, get balloons() { return balloons; }, get lights() { return lights; }, get t0() { return t0; }, get W() { return W; }, get left() { return left; },
    get total() { return lights.length; }, share: (k) => (lights.length ? lit[k] / lights.length : 0), secs: () => (round && round.secs) || T.secs, remain: (t) => (phase === 'play' ? Math.max(0, S.secs() - (t - t0)) : 0), rush: (t) => phase === 'play' && t - t0 > S.secs() - T.rush,
    room(l, w) { left = l; W = w; },
    /** Every light of the place: [[x, y], …] in screen heights. */
    land(L) { lights = L.map(([x, y], i) => ({ i, x, y, team: -1 })); lit[0] = lit[1] = 0; },
    /** Lights turn a team's color: everything within `wide` of x (the nearest `most` of it), or the `part` of all lights that's nearest to x and isn't theirs yet (more for a team that's behind). by = who did it. */
    turn(k, x, { wide: w, part, most }, by = []) {
      const far = (v) => Math.abs(v.x - x), rest = lights.filter((v) => v.team !== k), L = part ? rest.sort((a, b) => far(a) - far(b)).slice(0, Math.max(1, Math.round(lights.length * part * (1 + .8 * S.behind(k))))) : most ? rest.filter((v) => far(v) < w).sort((a, b) => far(a) - far(b)).slice(0, most) : rest.filter((v) => far(v) < w), took = L.filter((v) => v.team >= 0).length, who = by.filter((q) => people[q] && people[q].team === k);
      L.forEach((v) => { if (v.team >= 0) lit[v.team]--; lit[k]++; v.team = k; }); who.forEach((q) => { people[q].won += L.length / who.length; people[q].stolen += took / who.length; }); return { turned: L, took, by: who };
    },
    /** How far a team is behind, 0 to 1. Rounds give it a little more wind, so one quick team can't end it early. */
    behind: (k) => Math.max(0, S.share(1 - k) - S.share(k)),
    /** How much a push of somebody counts. The computer's push less than people do, so nobody taps and sees nothing happen. */
    force: (p) => (p.bot && live().some((o) => !o.bot) ? .55 : 1),
    dark() { lights.forEach((v) => { v.team = -1; }); lit[0] = lit[1] = 0; },
    /** Who of a team was at this thing just now. */
    mates: (f, k, t) => Object.keys(f.by).filter((o) => people[o] && people[o].team === k && t - f.by[o] < T.on),
    go(p, t, kind = 'valley') {
      phase = p; t0 = last = t; balloons = []; if (p !== 'over') { round = ROUNDS[kind](S); S.dark(); }
      if (p === 'play') Object.values(people).forEach((q) => Object.assign(q, { won: 0, stolen: 0, soaked: 0, helped: 0, taps: 0, hits: 0, wet: 0, safe: 0, water: t + 3, loading: 0, holds: false, grab: null, bag: 0, beat: '', at: null, next: 0 })); if (p !== 'over') round.start(t); else if (round) round.things = [];
    },
    step(t) {
      if (phase === 'over') return; const dt = Math.min(.05, t - last); last = t; round.step(t, dt);
      for (const b of balloons.slice()) if (t >= b.land) { balloons.splice(balloons.indexOf(b), 1); splash(b, t); }
      live().forEach((p) => { if (p.wet && t > p.wet) dry(p, t); if (p.holds && !p.grab && round.hold) round.hold(p, t); });
      if (phase === 'play' && t - t0 >= S.secs()) { if (round.end) round.end(t); phase = 'over'; round.things = []; balloons = []; live().forEach((p) => { p.holds = false; p.grab = null; p.loading = 0; }); emit({ type: 'over' }); }
    },
    aim(pid, x, y) { const p = people[pid]; if (p) { p.x = x; p.y = y; p.there = true; } },
    /** Somebody taps, pointing at x, y. seen = the moment they were looking at: the picture took time to reach them, and the tap to get here. */
    tap(pid, x, y, t, seen = t) {
      const p = people[pid]; if (!p || phase === 'over' || t < p.next) return ''; p.next = t + T.quick; p.taps++; seen = Math.min(t, Math.max(seen, t - .4));
      if (p.wet) { if (--p.tapsLeft <= 0) dry(p, t); else emit({ type: 'wring', pid }); return 'wet'; }
      const r = round.tap(p, x, y, t, seen); if (r) { p.hits++; return r; }
      // Tapping a soaked teammate dries them.
      const q = team(p.team).find((o) => o !== p && o.wet && Math.hypot(o.x - x, o.y - y) < .12); if (q) { q.tapsLeft -= 2; p.helped++; emit({ type: 'help', pid, to: q.pid, x: q.x, y: q.y }); if (q.tapsLeft <= 0) dry(q, t); return 'help'; }
      emit({ type: 'miss', pid, x, y }); return 'miss';
    },
    /** The thumb stays down. In most rounds a balloon is being filled, and everybody can see it. In a round with a grip it takes hold of something. */
    load(pid, t) { const p = people[pid]; if (!p || p.wet || phase === 'over') return; if (round.grip) { p.holds = true; if (round.hold) round.hold(p, t); } else if (t >= p.water) p.loading = t; },
    /** And it lets go. A balloon lands a moment later where they pointed. */
    toss(pid, x, y, t) {
      const p = people[pid]; if (!p) return ''; if (p.holds) { p.holds = false; if (round.let && phase !== 'over') round.let(p, t); return 'let'; } if (round.grip || phase === 'over' || p.wet || t < p.water) { p.loading = 0; return ''; }
      p.loading = 0; p.water = t + (round.water || T.water); balloons.push({ pid, team: p.team, x, y, t, land: t + T.fly }); emit({ type: 'toss', pid }); return 'toss';
    },
    /** Somebody can't do anything until they've tapped it off. */
    soak(p, t) { p.wet = t + T.wet; p.tapsLeft = T.dry; p.loading = 0; p.at = null; if (p.holds) { p.holds = false; if (round.let) round.let(p, t, true); } },
    drop(pid) { const p = people[pid]; if (p && p.holds && round && round.let) round.let(p, last, true); delete people[pid]; }, rest(t) { if (round && round.rest) round.rest(t); },
    table() { return Object.values(people).map((p) => ({ ...p, won: Math.round(p.won), stolen: Math.round(p.stolen) })).sort((a, b) => b.won - a.won); }
  };
  function splash(b, t) {
    const hit = live().filter((p) => p.team !== b.team && p.there && !p.wet && t > p.safe && Math.hypot(p.x - b.x, p.y - b.y) < (round.splashes || T.splash)), by = people[b.pid]; hit.forEach((p) => S.soak(p, t)); if (by) by.soaked += hit.length;
    if (round.splash) round.splash(b, t); emit({ type: 'splash', pid: b.pid, team: b.team, x: b.x, y: b.y, hit: hit.map((p) => p.pid) });
  }
  return S;
}

/* ---------- the computer's players ---------- */
// They want what people want. What that is, each round says itself: think() picks something now and then, and spot() says where to point for it, and whether to tap or to hold. skill 1 = about as good as somebody who has played it twice.
export function makeBots(G, rnd = Math.random) {
  const B = {}, span = (a, b) => a + (b - a) * rnd(); let calm = 0, turn = 0;
  return {
    B, add(pid, team, skill = 1) { G.person(pid, team).bot = true; B[pid] = { pid, skill, x: .4 + rnd(), y: .5, goal: null, think: 0, tapAt: 0, load: 0, toss: span(7, 14), ox: 0, oy: 0, ax: span(-1, 1), ay: span(-1, 1) }; }, clear() { Object.keys(B).forEach((k) => { G.drop(k); delete B[k]; }); },
    fresh() { Object.values(B).forEach((b) => Object.assign(b, { goal: null, help: null, think: 0, tapAt: 0, load: 0, toss: span(7, 14) })); },
    step(t, dt) {
      const into = t - G.t0, r = G.round, L = Object.keys(B), k = turn++ % Math.max(1, L.length); if (!r || G.phase !== 'play') return; // whoever goes last has the last word, so they take turns
      for (const pid of [...L.slice(k), ...L.slice(0, k)]) {
        const b = B[pid], p = G.people[pid]; if (!p) continue; const mates = G.team(p.team).filter((o) => o !== p), rivals = G.team(1 - p.team);
        if (t > b.think) {
          b.think = t + span(.35, .8) / b.skill; b.ox = span(-.03, .03); b.oy = span(-.03, .03); const wet = mates.find((o) => o.wet && !o.bot); b.help = null;
          if (wet && rnd() < .45) b.help = wet.pid; else r.think(b, p, t, { mates, rivals, rnd, span, B });
          // Somebody who's trying to move a big thing alone gets company.
          const call = mates.find((o) => !o.bot && o.at && t - o.atT < 2), heavy = call && !b.help && G.things.find((f) => f.id === call.at && (f.big || f.n > 1)); if (heavy && (b === B[mates.concat(p).filter((o) => o.bot).map((o) => o.pid).sort()[0]] || rnd() < .4)) { b.goal = heavy.id; b.hold = false; b.think = t + 1; }
          // Now and then a balloon, at people a little less often than at the computer, and never at the same moment as another one.
          if (!r.grip && !b.load && into > b.toss && t > p.water && t > calm && !p.wet) { const at = r.target && rnd() < .25 ? r.target(p, t) : null, free = rivals.filter((o) => o.there && !o.wet && t > o.safe), people = free.filter((o) => !o.bot), from = people.length && rnd() < .6 ? people : free, v = at || from[Math.floor(rnd() * from.length)]; if (v) { b.load = t + span(.8, 1.2); b.at = v; calm = t + 3.2; G.load(pid, t); } }
        }
        const help = b.help && G.people[b.help], want = b.load ? b.at : help || r.spot(b, p, t) || { x: b.x, y: Math.min(.5, b.y) }, q = want.wobble === undefined ? 1 : want.wobble, sp = want.spread || 0, tx = want.x + b.ox * q + b.ax * sp, ty = want.y + b.oy * q + b.ay * sp * .8, d = Math.hypot(tx - b.x, ty - b.y), go = Math.min(d, (p.wet ? .15 : (.25 + d * 3.4) * b.skill) * dt); if (d > 1e-4) { b.x += (tx - b.x) / d * go; b.y += (ty - b.y) / d * go; } G.aim(pid, b.x, b.y);
        if (b.load) { if (t > b.load) { b.load = 0; b.toss = into + span(9, 16); G.toss(pid, b.x, b.y, t); } continue; }
        const near = d < (want.near || .07); if (r.grip && !p.wet) { const hold = !!want.hold && near; if (hold && !p.holds) G.load(pid, t); if (p.holds && !want.hold) G.toss(pid, b.x, b.y, t); if (p.holds) continue; }
        if (t > b.tapAt && (p.wet || near)) { b.tapAt = t + span(.2, .36) / b.skill; if (p.wet || help || want.tap) G.tap(pid, b.x, b.y, t); }
      }
    }
  };
}
