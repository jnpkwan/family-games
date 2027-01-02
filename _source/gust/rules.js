// Gust, the game itself: two villages, an evening sky full of paper lanterns, and everybody is the wind. No page in here, so the computer can play it in the tests.
// One rule, in every round: tap a lantern and it flies toward your own village. Each one that gets there lights a house. The first village with every house lit wins the round, or whoever has more when the time is up.
// What changes from round to round is the place (places.js): where the villages stand, what's in the way, the weather, and who else lives there.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds. Team 0 lives on the left, team 1 on the right.
import { PLACES } from './places.js';
export const KINDS = Object.keys(PLACES);
export const T = { secs: 60, rush: 12, quick: .05, full: .2, with: .7, reach: .06, hold: .07, push: .125, cap: .55, lift: .05, tilt: .26, sink: .06, drag: 1.35, air: 1.5, top: .2, edge: .215, low: 3, breath: 5, gust: .2, near: .14, off: 2.4, taps: 3, grace: 4, r: .044, rider: .058 };
// quick = a thumb can't count faster than this. full = a tap this long after the last one has its whole strength, a quicker one has less, so every tap does something and hammering doesn't win.
// with = two of a team who tap the same lantern within this long blow together. reach = how far beside a lantern still counts, hold = how much farther for the one they're already on: a hand in the air drifts while the thumb taps.
// push, lift, tilt = what one tap does: toward home, up a little, and up or down by where on the lantern it was. cap = never faster than this. sink, drag, air = how it floats.
// top = the highest it gets. edge = how wide a village is. low = how long a lantern on the ground still glows. breath = seconds until the next big gust, gust = how far it reaches, near = how close a rival has to point to be blown away by it, for `off` seconds or until `taps` taps. r, rider = how big a lantern is, and somebody on a ride.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', t0 = 0, last = 0, id = 0, W = wide, things = [], place = null, goal = 10, next = 0, plan = [], line = [[], []], seat = [0, 0];
  const people = {}, lit = [0, 0];
  const fresh = () => ({ won: 0, stolen: 0, blew: 0, helped: 0, taps: 0, hits: 0, off: 0, left: 0, safe: 0, breath: 0, loading: 0, next: 0, at: null, atT: -9 });
  const person = (pid, team = 0) => people[pid] || (people[pid] = { pid, team, x: W / 2, y: .5, there: false, ...fresh() });
  const live = () => Object.values(people), team = (k) => live().filter((p) => p.team === k);
  const S = {
    T, rnd, emit, people, person, live, team, lit,
    span: (a, b) => a + (b - a) * rnd(), any: (L) => L[Math.floor(rnd() * L.length)], id: () => ++id,
    get phase() { return phase; }, get kind() { return place ? place.id : ''; }, get place() { return place; }, get things() { return things; }, get W() { return W; }, get mid() { return W / 2; }, get t0() { return t0; }, get goal() { return goal; },
    wide(w) { W = w; if (place) { const p = place.id; place = PLACES[p](S); place.id = p; } },
    remain: (t) => (phase === 'play' ? Math.max(0, T.secs - (t - t0)) : 0), rush: (t) => phase === 'play' && t - t0 > T.secs - T.rush,
    share: (k) => lit[k] / goal, behind: (k) => clamp((lit[1 - k] - lit[k]) / goal, 0, 1),
    /** Which way home is. */
    way: (k) => (k ? 1 : -1), homeX: (k) => (k ? W - T.edge : T.edge),
    /** How much a push of somebody counts. The computer's push less than people do, so nobody taps and sees nothing happen, and a team that's behind gets a little more wind. */
    force: (p) => (p.bot && live().some((o) => !o.bot) ? .75 : 1) * (1 + .35 * S.behind(p.team)),
    mates: (f, k, t) => Object.keys(f.by).filter((o) => people[o] && people[o].team === k && t - f.by[o] < T.with),
    /** A new lantern. need = how many of a team it takes, worth = how many houses it lights, rider = who sits on it (a paper plane). */
    lantern(o = {}) { const f = { id: ++id, x: W / 2, y: .7, vx: 0, vy: 0, r: T.r, need: 1, worth: 1, kind: 'paper', team: -1, by: {}, down: 0, held: null, t0: last, hit: -9, past: [], spin: S.span(-1, 1), ...o }; things.push(f); return f; },
    lose(f, why) { const i = things.indexOf(f); if (i < 0) return; things.splice(i, 1); if (f.rider) rested(f); emit({ type: 'out', f, x: f.x, y: f.y, why }); },
    /** A puff that belongs to nobody in particular: a monkey that throws, a spring, a mill. */
    throw(f, vx, vy) { f.vx = vx; f.vy = vy; f.down = 0; },
    /** What somebody is pointing at, so the big screen can show it before they tap. */
    aimed: (p, t) => { const q = pick(p, p.x, p.y, t, t); return q && q.f ? q.f : null; },
    go(p, t, kind = KINDS[0]) {
      phase = p; t0 = last = t; things = []; if (p === 'over') return;
      lit[0] = lit[1] = 0; place = PLACES[kind](S); place.id = kind; next = t; plan = p === 'play' ? (place.plan || []).slice() : []; line = [[], []]; seat = [0, 1].map(() => t + S.span(1.5, 4)); goal = p === 'play' ? Math.round(clamp((8.7 + 1.1 * Math.max(team(0).length, team(1).length)) * (place.goal || 1), 8, 24)) : 8;
      live().forEach((q) => Object.assign(q, fresh())); if (place.start) place.start(t);
    },
    step(t) {
      if (phase === 'over') return; const dt = Math.min(.05, t - last); last = t; if (dt <= 0) return;
      live().forEach((p) => { if (p.off && t > p.off) back(p, t); });
      while (plan.length && t - t0 > plan[0][0]) plan.shift()[1](t);
      const n = live().length, most = place.most ? place.most(n) : phase === 'warm' ? 4 : Math.round(clamp(2 + .5 * n, 3, 13) * (S.rush(t) ? 1.25 : 1)) + (place.more || 0);
      if (t >= next && things.filter((f) => f.need < 2 && !f.held && !f.rider).length < most) { rise(); next = t + S.span(.35, .75); }
      board(t); if (place.step) place.step(t, dt); for (const f of things.slice()) if (!f.held) float(f, t, dt); else note(f, t);
      if (phase === 'play' && t - t0 >= T.secs) end('time');
    },
    aim(pid, x, y) { const p = people[pid]; if (p) { p.x = x; p.y = y; p.there = true; } },
    /** Somebody taps, pointing at x, y. seen = the moment they were looking at: the picture took time to reach them, and the tap to get here. */
    tap(pid, x, y, t, seen = t) {
      const p = people[pid]; if (!p || phase === 'over' || t < p.next) return ''; p.next = t + T.quick; p.taps++; seen = clamp(seen, t - .4, t);
      if (p.off) { if (--p.left <= 0) back(p, t); else emit({ type: 'shake', pid }); return 'off'; }
      const q = pick(p, x, y, t, seen); if (!q) { emit({ type: 'miss', pid, x, y }); return 'miss'; }
      p.hits++; if (q.f && q.f.rider === pid) { emit({ type: 'self', pid, f: q.f, x: q.f.x, y: q.f.y }); return 'self'; } if (!q.f) return q.hit(p, t) || 'hit'; return blow(p, q.f, clamp((y - q.y) / (q.f.r * 1.25), -1, 1), t);
    },
    /** The thumb stays down: they breathe in, and everybody can see it. */
    load(pid, t) { const p = people[pid]; if (p && !p.off && phase !== 'over' && t >= p.breath) p.loading = t; },
    /** And out: everything around flies toward their village, and rivals who point there lose their way for a moment. */
    gust(pid, x, y, t) {
      const p = people[pid]; if (!p) return ''; const was = p.loading; p.loading = 0; if (!was || phase === 'over' || p.off || t < p.breath) return ''; p.breath = t + T.breath; p.gusts = (p.gusts || 0) + 1;
      const L = things.filter((f) => hyp(f.x - x, f.y - y) < T.gust + f.r), hit = team(1 - p.team).filter((o) => o.there && !o.off && t > o.safe && hyp(o.x - x, o.y - y) < T.near);
      L.forEach((f) => { f.by[pid] = t; if (f.held) return; const k = S.force(p) * (f.need > 1 ? .45 : 1); take(f, p, t); f.vx = clamp(f.vx * .3 + S.way(p.team) * .55 * k, -.8, .8); f.vy = Math.min(f.vy, 0) - .16 * k; f.down = 0; f.hit = t; });
      hit.forEach((o) => { o.off = t + T.off; o.left = T.taps; o.loading = 0; o.at = null; }); p.blew += hit.length; if (place.gust) place.gust(p, x, y, t);
      emit({ type: 'gust', pid, team: p.team, x, y, n: L.length, hit: hit.map((o) => o.pid) }); return 'gust';
    },
    /** Somebody loses their way: blown off by a gust, or something in this place did it. */
    off(p, t) { if (p.off || t < p.safe) return false; p.off = t + T.off; p.left = T.taps; p.loading = 0; p.at = null; return true; },
    drop(pid) { delete people[pid]; }, end: () => end('stop'),
    table() { return live().map((p) => ({ ...p, won: Math.round(p.won) })).sort((a, b) => b.won - a.won); }
  };
  const rested = (f) => { const p = people[f.rider], [a, b] = place.rest || [2, 5]; if (p) seat[p.team] = Math.max(seat[p.team], last + S.span(a, b)); };
  const back = (p, t) => { p.off = 0; p.safe = t + T.grace; emit({ type: 'back', pid: p.pid }); };
  function end(why) { if (phase !== 'play') { phase = 'over'; return; } phase = 'over'; live().forEach((p) => { p.loading = 0; p.off = 0; }); emit({ type: 'over', why }); }
  // Somebody at the bottom of the valley lets a new lantern go.
  function rise() { const q = place.from ? place.from() : { x: W / 2 + S.span(-1, 1) * (W / 2 - T.edge) * .55, y: .7 }; if (q) S.lantern({ vy: -.3, ...q }); }
  // Somebody of each team is up there as well, one after the other, people before the computer's. Nobody can blow themselves: that's what the team is for.
  function board(t) {
    things.filter((f) => f.rider && !people[f.rider]).forEach((f) => S.lose(f, 'left'));
    for (const k of [0, 1]) {
      const L = team(k), up = things.filter((f) => f.rider && people[f.rider].team === k), seats = place.seats ? place.seats(L.length) : L.length > 7 ? 2 : 1; if (up.length >= seats || t < seat[k] || (phase === 'play' && L.length < 2)) continue;
      line[k] = line[k].filter((p) => people[p] && people[p].team === k); L.forEach((p) => { if (!line[k].includes(p.pid)) line[k].splice(p.bot ? line[k].length : line[k].filter((q) => !people[q].bot).length, 0, p.pid); });
      const pid = line[k].find((p) => !up.some((f) => f.rider === p)); if (!pid) continue; line[k].splice(line[k].indexOf(pid), 1); line[k].push(pid); const [a, b] = place.rest || [2, 5]; seat[k] = t + S.span(a, b); const q = place.from ? place.from() : null;
      S.lantern({ kind: 'rider', rider: pid, r: T.rider, worth: place.worth || 2, x: q ? q.x : W / 2 + S.span(-.18, .18), y: q ? q.y - .02 : .68, vy: -.44 }); emit({ type: 'board', pid, x: W / 2 });
    }
  }
  const note = (f, t) => { f.past.push({ t, x: f.x, y: f.y }); while (f.past.length > 2 && f.past[1].t < t - .45) f.past.shift(); };
  const seenAt = (f, t) => { const P = f.past; for (let i = P.length - 1; i >= 0; i--) if (P[i].t <= t) return P[i]; return P[0] || f; };
  // Whatever's nearest to where they point: a lantern, or something that belongs to this place.
  function pick(p, x, y, t, seen) {
    let best = null, d = 0; const on = t - p.atT < .7 ? p.at : null;
    for (const f of things) { const a = seenAt(f, seen), m = { x: (a.x + f.x) / 2, y: (a.y + f.y) / 2 }, k = [a, m, f].map((o) => hyp(o.x - x, o.y - y)), n = Math.min(...k), q = n - f.r - T.reach - (on === f.id ? T.hold : 0); if (q < d && !(best && f.rider === p.pid)) { d = f.rider === p.pid ? -1e-6 : q; best = { f, y: [a, m, f][k.indexOf(n)].y }; } }
    for (const o of place.marks ? place.marks(t) : []) { const q = hyp(o.x - x, o.y - y) - o.r - (o.reach === undefined ? .03 : o.reach); if (q < d) { d = q; best = o; } } return best;
  }
  function take(f, p, t) { if (f.team === 1 - p.team && Math.abs(f.x - S.homeX(f.team)) < .3 && !(t - f.swiped < 3)) { f.swiped = t; p.stolen++; emit({ type: 'steal', pid: p.pid, f, x: f.x, y: f.y }); } f.team = p.team; f.by[p.pid] = t; }
  // One breath. high = where on the lantern they pointed: 1 is its lower edge, -1 the upper one.
  function blow(p, f, high, t) {
    const pid = p.pid, s = clamp((t - (f.by[pid] || -9)) / T.full, .35, 1), dir = S.way(p.team); p.at = f.id; p.atT = t; f.by[pid] = t; f.hit = t; const n = S.mates(f, p.team, t).length, need = Math.min(f.need, team(p.team).length);
    if (n < need) { f.vx = clamp(f.vx + dir * .012, -T.cap, T.cap); emit({ type: 'alone', pid, f, x: f.x, y: f.y, n, need }); return 'alone'; }
    const k = s * S.force(p) * (f.need > 1 ? .5 * Math.min(1.5, n / need) : n > 1 ? 1.45 : 1), up = f.down ? 1 : 0; if (up) { p.helped++; f.down = 0; } take(f, p, t);
    f.vx = clamp((f.vx * dir < 0 ? f.vx * .7 : f.vx) + dir * T.push * k, -T.cap, T.cap); f.vy = clamp(f.vy - (T.lift + T.tilt * high) * k - up * .3, -.6, .5);
    emit({ type: up ? 'up' : 'blow', pid, f, x: f.x, y: f.y, n, k }); return up ? 'up' : 'blow';
  }
  function float(f, t, dt) {
    let [ax, ay] = place.air ? place.air(f, t) : [0, 0]; f.vx += (ax - f.vx * T.drag) * dt; f.vy += (ay + (T.sink * (place.sink || 1) - f.vy) * T.air) * dt;
    // The last bit goes by itself: the village pulls it in.
    const H = place.home, k = f.x < W / 2 ? 0 : 1, far = Math.abs(f.x - (k ? W : 0)); if (far < T.edge + .09 && f.y > H[0] && f.y < H[1] && !f.down) f.vx += S.way(k) * .7 * dt;
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.y < T.top + f.r) { f.y = T.top + f.r; f.vy = Math.abs(f.vy) * .3; } if (f.x < f.r) { f.x = f.r; f.vx = Math.abs(f.vx) * .5; } if (f.x > W - f.r) { f.x = W - f.r; f.vx = -Math.abs(f.vx) * .5; }
    for (const s of place.solids ? place.solids(t) : []) bump(f, s, t);
    const g = place.ground(f.x) - f.r; if (f.y >= g) { f.y = g; if (f.vy > 0) f.vy = 0; if (!(place.wet && place.wet(f.x))) { f.vx *= Math.exp(-5 * dt); if (!f.down) { f.down = t; emit({ type: 'land', f, x: f.x, y: f.y }); } } } else if (f.y < g - .01) f.down = 0;
    note(f, t); if (f.down && t - f.down > T.low * (f.need > 1 ? 3 : 1)) { S.lose(f, 'dark'); return; }
    if (far < T.edge && f.y > H[0] && f.y < H[1]) home(f, k, t);
  }
  // Against something hard: out of it, and off again. A thing that moves (vx, vy where they touch) takes it along.
  function bump(f, s, t) {
    const lx = s.x1 - s.x0, ly = s.y1 - s.y0, l = lx * lx + ly * ly; let x, y; if (s.box) { x = clamp(f.x, s.x0, s.x1); y = clamp(f.y, s.y0, s.y1); } else { const u = l ? clamp(((f.x - s.x0) * lx + (f.y - s.y0) * ly) / l, 0, 1) : 0; x = s.x0 + lx * u; y = s.y0 + ly * u; }
    let dx = f.x - x, dy = f.y - y, d = hyp(dx, dy); const R = f.r + (s.r || 0); if (d >= R) return;
    if (d < 1e-5) { const o = [[f.x - s.x0, -1, 0], [s.x1 - f.x, 1, 0], [f.y - s.y0, 0, -1], [s.y1 - f.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; dx = o[1]; dy = o[2]; d = 1; f.x += dx * (o[0] + R); f.y += dy * (o[0] + R); } else { f.x += dx / d * (R - d); f.y += dy / d * (R - d); }
    dx /= d; dy /= d; const [mx, my] = s.at ? s.at(x, y) : [0, 0], v = (f.vx - mx) * dx + (f.vy - my) * dy; if (v < 0) { const b = 1 + (s.bounce === undefined ? .35 : s.bounce); f.vx -= dx * v * b; f.vy -= dy * v * b; if (v < -.12) emit({ type: 'bump', f, x, y, v: -v }); }
  }
  function home(f, k, t) {
    const by = Object.keys(f.by).filter((q) => people[q] && people[q].team === k && t - f.by[q] < 5), n = f.worth * (S.rush(t) ? 2 : 1), was = lit[k]; things.splice(things.indexOf(f), 1); if (f.rider) rested(f);
    lit[k] = Math.min(goal, lit[k] + n); by.forEach((q) => { people[q].won += 1; }); emit({ type: 'home', f, team: k, x: f.x, y: f.y, by, from: was, to: lit[k], n: lit[k] - was });
    if (lit[k] >= goal) { if (phase === 'play') end('full'); else { emit({ type: 'dark', team: k }); lit[k] = 0; } }
  }
  return S;
}

/* ---------- the computer's players ---------- */
// They want what people want: a lantern that's nearly home, or one the others are about to get. They help people with the heavy ones. skill 1 = about as good as somebody who has played it twice.
export function makeBots(G, rnd = Math.random) {
  const B = {}, span = (a, b) => a + (b - a) * rnd(); let calm = 0, turn = 0;
  const zero = () => ({ goal: null, mark: null, think: 0, tapAt: 0, load: 0, blow: span(8, 15) });
  function think(b, p, t) {
    const L = G.things, mates = G.team(p.team).filter((o) => o !== p), call = mates.filter((o) => !o.bot && o.at && t - o.atT < 1.6).map((o) => L.find((f) => f.id === o.at)).find((f) => f && f.need > 1);
    if (call && b.goal !== call.id) { b.goal = call.id; b.mark = null; return; } const M = G.place.marks ? G.place.marks(t).filter((m) => m.want && m.want(p)) : []; if (M.length && rnd() < .5) { b.mark = G.any(M).key; b.goal = null; return; } b.mark = null;
    const heavy = L.filter((f) => f.need > 1 && !f.held), worth = (f) => {
      const mine = 1 - Math.abs(f.x - G.homeX(p.team)) / G.W, theirs = 1 - Math.abs(f.x - G.homeX(1 - p.team)) / G.W, busy = mates.filter((o) => o.bot && B[o.pid] && B[o.pid].goal === f.id).length;
      return (f.rider ? (G.people[f.rider].team === p.team ? .5 : .3) : f.team === p.team ? .5 : .25) + mine * .8 + (f.team === 1 - p.team && theirs > .55 ? theirs * .9 : 0) - Math.hypot(f.x - b.x, f.y - b.y) * .9 + (f.down ? .3 : 0) + (f.id === b.goal ? .3 : 0) + rnd() * .4 - (f.need > 1 ? -.25 * f.need : busy * .4) + (f.worth === 2 ? .25 : 0); };
    if (heavy.length && rnd() < .5) { b.goal = heavy[0].id; return; } const best = L.filter((f) => !f.held && f.rider !== p.pid).map((f) => ({ f, w: worth(f) })).sort((a, c) => c.w - a.w)[0]; b.goal = best ? best.f.id : null;
  }
  function spot(b, p, t) {
    if (b.mark) { const m = (G.place.marks ? G.place.marks(t) : []).find((o) => o.key === b.mark); if (m) return { x: m.x, y: m.y, tap: true }; b.mark = null; }
    const f = G.things.find((o) => o.id === b.goal); if (!f || f.held) return null; const want = G.place.path ? G.place.path(f.x, f.y, p.team) : .48; return { x: f.x, y: f.y + Math.max(-1, Math.min(1, (f.y + f.vy * .35 - want) * 9)) * f.r, tap: true };
  }
  return {
    B, think, spot, add(pid, team, skill = 1) { G.person(pid, team).bot = true; B[pid] = { pid, skill, x: G.W / 2 + span(-.4, .4), y: .5, ox: 0, oy: 0, ...zero() }; }, clear() { Object.keys(B).forEach((k) => { G.drop(k); delete B[k]; }); },
    fresh() { calm = 0; Object.values(B).forEach((b) => Object.assign(b, zero())); },
    step(t, dt) {
      const into = t - G.t0, L = Object.keys(B), k = turn++ % Math.max(1, L.length); if (G.phase !== 'play') return; // whoever goes last has the last word, so they take turns
      for (const pid of [...L.slice(k), ...L.slice(0, k)]) {
        const b = B[pid], p = G.people[pid]; if (!p) continue; const skill = b.skill * (1 + .6 * G.behind(p.team) - .3 * G.behind(1 - p.team)); // quicker when their team is behind, calmer when it's ahead, so it stays close
        if (t > b.think) {
          b.think = t + span(.35, .8) / skill; b.ox = span(-.022, .022); b.oy = span(-.016, .016); think(b, p, t);
          // Now and then a big gust, where a rival is at work, at people a little less often, and never two at the same moment.
          if (!b.load && into > b.blow && t > p.breath && t > calm && !p.off) { const V = G.team(1 - p.team).filter((o) => o.there && !o.off && t > o.safe), people = V.filter((o) => !o.bot), v = (people.length && rnd() < .45 ? people : V)[Math.floor(rnd() * V.length)]; if (v) { b.load = t + span(.8, 1.2); b.to = v; calm = t + 3.5; G.load(pid, t); } }
        }
        const want = (b.load ? b.to : spot(b, p, t)) || { x: b.x, y: Math.min(.5, b.y) }, tx = want.x + b.ox, ty = want.y + b.oy, d = Math.hypot(tx - b.x, ty - b.y), go = Math.min(d, (p.off ? .15 : (.25 + d * 3.4) * skill) * dt); if (d > 1e-4) { b.x += (tx - b.x) / d * go; b.y += (ty - b.y) / d * go; } G.aim(pid, b.x, b.y);
        if (b.load) { if (t > b.load) { b.load = 0; b.blow = into + span(9, 17); G.gust(pid, b.x, b.y, t); } continue; }
        if (t > b.tapAt && (p.off || d < .06)) { b.tapAt = t + span(.22, .4) / skill; if (p.off || want.tap) G.tap(pid, b.x, b.y, t); }
      }
    }
  };
}
