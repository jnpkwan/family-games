// Brink: the missions. In a mission the round isn't won by shoving but by doing something together, and shoving is how you stop the others. One mission in a round, for the whole team.
// Every mission is one entry in MISSIONS (what it says, where it goes) and one in MAKE (the rules). shove-goals.js calls them the same way as the other ways to win, so the fight, the phones and the computer players know nothing about them. How they look is in shove-missions-view.js.
import { dice } from './shove-places.js';
import { R } from './shove-rules.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const CALM = ['pizza', 'choco', 'flan', 'pancake', 'mooncake', 'halohalo', 'ice'];
// And places that are lively by themselves, where a mission works as well. No guest comes there.
export const LIVELY = ['tray', 'banig', 'popcorn', 'checkout', 'sandbar', 'banca', 'billiard', 'jeepney', 'rice', 'kite', 'fridge', 'court', 'washer', 'drum', 'treadmill', 'lazy'];

// name = on the card, line = what to do, with how many it takes, me = what it says on the phone of whoever has it, unit = what the number behind the best one means.
export const MISSIONS = {
  videoke: { name: 'Videoke', say: 'Keep somebody singing on your stage. Shove their singer off.', line: (n) => `Keep somebody singing on your stage, and shove their singer off. First team to sing for ${n} seconds wins.`, label: (n) => `First to sing ${n} seconds`, late: 'Last seconds', many: (f, n) => (n > 13 ? f - 10 : n > 8 ? f - 5 : f), close: 6, me: ['You’ve got the mic!', 'Stay on your stage. Your button is the high note.'], most: 'Longest on the mic', unit: ' s', did: (n) => `sang for ${n} s`, only: CALM }
};
Object.values(MISSIONS).forEach((o) => { o.next = 1; o.mission = 1; o.also = o.also || LIVELY; });

// How many it takes. With more people it can be more, or less when there are more of them to stop you.
export const firstOf = (T, kind, n) => { const f = ((T.goals || {})[kind] || {}).first, o = MISSIONS[kind]; return o && o.many ? o.many(f, n) : f; };

// ctx = the same few things of the fight that shove-goals.js gets.
export function makeMission(kind, { P, W, T, S, seed, n, say, knock, fall, drift, now }) {
  const info = MISSIONS[kind], C = Object.assign({ seconds: 75, extra: 15 }, (T.goals || {})[kind], { first: firstOf(T, kind, n) }), r = dice(seed * 17 + 11), things = [], score = [0, 0], up = (p) => p.how === 'u'; let over = null;
  const thing = (o) => { const q = Object.assign({ p: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, n: 0, wait: 0, how: 'u' }, o); things.push(q); return q; }, mates = (k) => P.filter((p) => p.team === k), holds = (p) => things.find((o) => o.p === p) || null, first = r() < .5 ? 1 : 0;
  const done = (k) => { if (over || k < 0) return; over = { win: k, at: now() }; say('wipe', { team: k }); }, point = (k, o) => { score[k]++; say('point', { team: k, x: o.x, y: o.y }); if (score[k] >= C.first || now() > C.seconds) done(k); };
  // What the computer players ask: am I one of the nearest of my team to that?
 const rank = (p, o) => mates(p.team).filter(up).sort((a, b) => far(a, o) - far(b, o)).indexOf(p);
  // Round things that nobody walks through. at = {x, y, r}
  const solid = [], round = (p) => solid.forEach((b) => { const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01, q = b.r + R * .8; if (d >= q || p.z > 9) return; const px = b.x + x / d * q, py = b.y + y / d * q; if (W.solid(px, py, now())) { p.x = px; p.y = py; } });
  const M = MAKE[kind]({ P, W, T, S, C, R, r, n, k: W.k, say, knock, fall, drift, now, up, things, thing, score, done, point, holds, mates, rank, solid, first, isOver: () => !!over });
  // Time's up: whoever is ahead. If it's a tie, the next one decides, and in the end whoever has it, or a coin.
  function clock() { if (over || !C.seconds || now() <= C.seconds) return; const d = score[0] - score[1]; if (Math.abs(d) > .5) return done(d > 0 ? 0 : 1); if (now() > C.seconds + C.extra) done(M.tie ? M.tie() : d ? (d > 0 ? 0 : 1) : first); }
  function step(dt) { M.step(dt); P.forEach((p) => { if (up(p)) { round(p); if (M.stay) M.stay(p); } }); clock(); }
  const time = () => (C.seconds ? C.seconds - now() : 99), save = (no) => ({ score, over, things: things.map((o) => Object.assign({}, o, { p: no(o.p), by: no(o.by), last: no(o.last) })), more: M.save ? M.save() : null });
  function load(v) { score.splice(0, 2, ...v.score); over = v.over; things.splice(0, 99, ...v.things.map((o) => Object.assign(o, { p: P[o.p] || null, by: P[o.by] || null, last: P[o.last] || null }))); if (M.load) M.load(v.more); }
  return {
    mission: info, M, save, load, kind, C, boxes: [], RB: 0, side: () => 0, things, score, step, holds, back: C.back || 0, get over() { return over; }, falls: () => null, kick: () => null, boot() {},
    // holding = the button does something else for whoever has it, and toss is what it does.
    holding: (p) => !!(M.button && M.button(p)), toss: (p) => M.button && M.button(p) && M.press(p), hit: (p, q) => M.hit && M.hit(p, q), knocked: (q) => M.knocked && M.knocked(q), out: (p, by) => M.out && M.out(p, by), speed: (p) => (M.speed ? M.speed(p) : 1), role: (p) => (M.role ? M.role(p) : ''),
    keepOut(p) { round(p); if (M.stay) M.stay(p); }, bot: (p, o) => M.bot(p, o), points: () => score.map((v) => Math.floor(v + 1e-6)),
    label: () => { const L = time(); return L > 15 ? info.label(C.first) : L > 0 ? `${Math.ceil(L)} seconds left` : info.late || 'Next point wins'; }, hot: () => Math.max(...score) >= C.first - (info.close || 1) || time() < 12,
    // On a phone that only watches: what the leader said.
    show(s, list) { score[0] = s.score[0]; score[1] = s.score[1]; s.L.forEach((o, i) => { const e = things[i] || thing({}), p = o.who < 255 && list[o.who] ? P.find((q) => q.id === list[o.who][0]) : null; Object.assign(e, { p: p || null, x: o.x, y: o.y, z: o.z, vx: o.vx, vy: o.vy, n: o.n, wait: o.away ? 1 : 0 }); }); }
  };
}

const MAKE = {
  /* ---------- videoke ---------- */
  // Each team has a stage. Whoever is on their own first has the mic and sings until somebody shoves them. Both sing at the same time, and the first song that's finished wins.
  // The mic also is a weapon: once in a while a high note blows everybody of the other team off the stage.
  videoke({ P, W, C, R, k, say, knock, now, up, thing, score, done, holds, mates, solid, first, isOver }) {
    const r0 = 9.5 * Math.min(1.2, k); let out = 25 * k; for (let i = 0; i < 9 && !W.solid(out + r0, 1.5, 0); i++) out--; /* not over the edge */ const Q = [-1, 1].map((q, team) => ({ x: q * out, y: 1.5, r: r0, team })), tv = Q.map((q) => ({ x: q.x, y: q.y - r0 - 4, r: 4 })), mics = Q.map((q) => thing({ k: 'mic', x: q.x, y: q.y })), LOUD = 17, sings = (p) => mics[p.team].p === p; tv.forEach((b) => W.solid(b.x, b.y, 0) && solid.push(b));
    const loose = (o, team) => { const p = o.p; if (!p) return; o.p = null; o.last = p; o.free = now() + 2; o.cool = C.again; o.n = 0; o.x = Q[team].x; o.y = Q[team].y; say('lose', { id: p.id, x: p.x, y: p.y }); };
    return {
      Q, tv, LOUD,
      step(dt) {
        const t = now(); if (t <= 0 || isOver()) return; const ends = [];
        mics.forEach((o, team) => {
          const q = Q[team], p = o.p; o.cool = Math.max(0, (o.cool || 0) - dt); if (p && (!up(p) || far(p, q) > q.r + 2.5)) return loose(o, team);
          if (p) { o.x = p.x; o.y = p.y; o.n = Math.min(1, o.n + dt / C.charge); const was = Math.floor(score[team]); p.goals += dt; score[team] = Math.min(C.first, score[team] + dt); if (Math.floor(score[team]) !== was) say('second', { id: p.id, team, x: p.x, y: p.y }); if (score[team] >= C.first) ends.push(team); return; }
          if (o.cool > 0) return; let b = null, d = 99; mates(team).forEach((m) => { if (!up(m) || m.z > 3 || m.daze > .1 || m.safe > .5 || (m === o.last && o.free > t)) return; const v = far(m, q); if (v < q.r + .4 && v < d) { d = v; b = m; } }); if (b) { o.p = b; o.n = 0; say('take', { id: b.id, x: b.x, y: b.y }); }
        });
        if (ends.length) done(ends.length > 1 ? first : ends[0]);
      },
      // The high note: everybody of the other team who stands close flies off.
      button: sings, press(p) { const o = mics[p.team]; if (o.n < 1) return; o.n = 0; say('birit', { id: p.id, x: p.x, y: p.y, q: 1 }); P.forEach((q) => { if (q.team === p.team || !up(q) || q.safe > 0) return; const d = far(p, q) || .01; if (d > LOUD) return; if (knock(q, (q.x - p.x) / d, (q.y - p.y) / d, 54 / W.bouncy, p.id, .4, .5)) { p.lands++; say('hit', { id: q.id, by: p.id, q: .2, x: q.x, y: q.y }); } }); },
      knocked(q) { if (sings(q)) loose(mics[q.team], q.team); }, speed: (p) => (holds(p) ? C.slow : 1), role: (p) => (sings(p) ? (mics[p.team].n >= 1 ? 'V' : 'v') : ''),
      // A singer doesn't walk off the stage by accident.
      stay(p) { if (!sings(p) || Math.hypot(p.kx, p.ky) > 6 || p.air) return; const q = Q[p.team], d = far(p, q), m = q.r - .6; if (d > m) { p.x = q.x + (p.x - q.x) / d * m; p.y = q.y + (p.y - q.y) / d * m; } },
      bot(p, { go, fire, foes, still, S }) {
        const q = Q[p.team], o = mics[p.team], their = mics[1 - p.team], e = Q[1 - p.team], hurry = Math.random() < S.brave + .3;
        if (o.p === p) { if (o.n >= 1 && foes.some((f) => far(f, p) < LOUD * .72) && Math.random() < S.brave * .7) { p.in.taps = (p.in.taps + 1) % 256; return true; } if (far(p, q) > 3) go(q.x, q.y, .7); else still(); return true; }
        const L = mates(p.team).filter((m) => up(m) && m !== o.p), i = L.sort((a, b) => far(a, q) - far(b, q)).indexOf(p), home = Math.max(1, Math.floor(L.length * .4));
        // Nobody sings: the nearest one goes, and one more, in case it's the one who just lost the mic.
        if (!o.p && i < 2) { go(q.x, q.y); return true; }
        const hunt = (f) => { if (far(f, p) < 12 && p.daze <= 0 && Math.random() < S.brave * .75) { fire(f, Math.random() < .7 ? .06 : .2); return true; } if (!hurry) { still(); return true; } go(f.x, f.y); return true; };
        // Some stay at home and shove whoever comes. The others go and get their singer.
        const near = foes.filter((f) => far(f, q) < q.r + 10).sort((a, b) => far(a, p) - far(b, p))[0]; if (i < home) { if (near) return hunt(near); if (far(p, q) > q.r + 6) { go(q.x, q.y + 4); return true; } still(); return true; }
        const f = their.p || foes.filter((a) => far(a, e) < e.r + 8).sort((a, b) => far(a, p) - far(b, p))[0]; return f && i - home < 4 ? hunt(f) : false;
      }
    };
  }
};
