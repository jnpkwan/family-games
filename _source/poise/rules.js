// The ball itself: who carries which cake, how it wobbles, who bumps into whom. No page in here, so the computer can play whole rounds against itself (test.mjs).
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds. Where somebody is means where their feet are.
// One rule for the phone: hold on a cake to carry it, tap on anything else to do something to it. A rival's cake wobbles, a teammate's gets steadied, a guest goes flying, and cream comes off a face.
export const SIDES = ['Cherry', 'Lemon'];
// pts = what it's worth, lim = how much of a jolt it stands, w = how fast it sways (slower is harder to catch), tall = how high it is, two = needs two people.
export const CAKES = {
  cupcakes: { pts: 50, lim: 2.6, w: 6, tall: .05 },
  layers: { pts: 100, lim: 1.9, w: 5, tall: .075 },
  tower: { pts: 150, lim: 1.4, w: 4.2, tall: .115 },
  wedding: { pts: 500, lim: 2.1, w: 3.8, tall: .15, two: true, name: 'the wedding cake' },
  royal: { pts: 750, lim: 2, w: 3.7, tall: .17, two: true, name: 'the royal cake' }
};
// The three rounds of a game, and every one brings one new thing: first carrying and tipping, then the big cake that needs two people, then the dark with a cake in the middle that both crews want.
// two = the crews have a wedding cake each, dark = only a candle's light around everybody, royal = the one in the middle.
export const ROUNDS = [{ name: 'The first dance' }, { name: 'The wedding cake', two: true }, { name: 'Lights out', two: true, dark: true, royal: true }];
export const R = { secs: 60, read: 45, try: 30, last: 20, twice: 2, reach: .075, arm: .15, carry: .66, heavy: .5, wind: .78, run: 2.2, follow: 15, lift: .25, slip: .14, lost: 1.5, tap: .55, again: .07, steady: .5, guest: .42, flung: 1.15, fling: 1, puddle: .5, dry: 7, mess: 3, wipe: .28, help: .8, floor: 6, table: .12, min: 3, apart: .34, flick: 1.5, air: .75, far: .85, near: .3, hands: .13, pass: 50, grace: .9 };
// follow = how closely a tray keeps up with the hand (higher = sooner), lift = seconds until it does after picking up.
// Tossing (from the round with two: on): flick = how fast the hand has to move when the thumb lets go, air = seconds in the air, near and far = how wide it goes, hands = how near to where it lands somebody has to be to catch it, pass = what a caught one is worth more, grace = seconds a catcher has to hold on.
// reach = how near you have to point, arm = how near the waiter has to be to pick up, carry and heavy = how fast a tray may go, wind = how far a cake leans back at full speed (so a fast one falls more easily), slip = a thumb that lets go for less than this never let go.
// tap = how far one tap tips a cake (1 = it falls), again = between two taps of the same person, steady = what's left of the wobble after a friend's tap. guest = a dancing couple bumps into you, flung = somebody sent them.
// puddle = stepping into cream, mess = seconds with cake in your face, wipe = what your own tap takes off that, help = a friend's. floor = how long a cake that was put down waits. min = people on each side, the computer fills up. apart = how far two people may pull a big cake apart.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), gap = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.35);

export function makeBall({ rnd = Math.random, emit = () => {}, secs = R.secs } = {}) {
  let rule = {};
  let phase = 'rest', t0 = 0, last = 0, id = 0, A = null, cakes = [], guests = [], puddles = [], score = [0, 0], served = [[], []], spare = [0, 0], big = [0, 0], far = 1, final = false; const people = {};
  const span = (a, b) => a + (b - a) * rnd(), list = (side) => Object.keys(people).filter((p) => people[p].on && (side === undefined || people[p].side === side)), live = () => phase !== 'rest';
  const fresh = (side, bot) => ({ side, bot: !!bot, on: true, x: A ? A.start[side].x + span(-.06, .06) : .5, y: A ? A.start[side].y + span(-.05, .05) : .7, vx: 0, vy: 0, px: 0, py: 0, t: -9, grip: false, n: null, openAt: 0, hold: null, want: null, mess: 0, tapAt: -9, trail: [], bumps: {}, out: 0, pts: 0, taps: 0, saves: 0, spills: 0, wore: 0, dropped: 0, passes: 0, caught: 0 });
  const held = (c) => c.by.length > 0, full = (c) => c.by.length >= (c.def.two ? 2 : 1), top = (c) => ({ x: c.x, y: c.y - .17 });
  const kindFor = () => { const q = rnd(); return q < .34 ? 'cupcakes' : q < .74 ? 'layers' : 'tower'; };
  // (Side -1: it belongs to nobody, so whoever gets there first.)
  function bake(side, slot, kind, t) { const def = CAKES[kind], s = side < 0 ? A.royal : def.two ? A.stand[side] : A.cart[side], n = A.slots[side], c = { id: ++id, kind, def, side, slot, x: def.two ? s.x : s.x + (slot - (n - 1) / 2) * .098, y: s.y, by: [], lx: 0, ly: 0, lvx: 0, lvy: 0, vx: 0, vy: 0, born: t, floor: 0, hit: null, look: Math.floor(rnd() * 3) }; cakes.push(c); return c; }
  // Something jolts a cake: dx, dy = which way, much = how far it tips (1 = it falls).
  function jolt(c, dx, dy, much, by, t, how) { const m = Math.hypot(dx, dy) || 1; c.lvx += dx / m * much * c.def.w * 1.65; c.lvy += dy / m * much * c.def.w * 1.65; if (by) c.hit = { by, t, how }; }
  function letGo(pid, t, how) {
    const p = people[pid], c = p.hold; p.hold = null; p.want = null; p.openAt = 0; if (!c) return; c.by = c.by.filter((q) => q !== pid); if (how === 'fall') return;
    if (c.def.two && c.by.length) { jolt(c, pid === c.first ? -1 : 1, 0, .5, null, t); return; } c.vx = c.vy = c.lx = c.ly = c.lvx = c.lvy = 0; c.floor = t; emit({ type: 'down', pid, c });
  }
  function fall(c, t) {
    const who = [...c.by], by = c.hit && t - c.hit.t < 2 ? c.hit : null, a = Math.atan2(c.ly, c.lx), at = { x: clamp(c.x + Math.cos(a) * .05, A.x0, A.x1), y: clamp(c.y + Math.sin(a) * .03, A.y0, A.y1) }; who.forEach((pid) => { const p = people[pid]; p.dropped++; letGo(pid, t, 'fall'); });
    cakes.splice(cakes.indexOf(c), 1); if (phase === 'play' && c.def.two) big[c.side] = t + 5; puddles.push({ ...at, t, r: c.def.two ? .085 : .055, a: rnd() * 6, look: c.look }); if (puddles.length > 9) puddles.shift();
    // Whoever stands close gets some, too.
    const wet = list().filter((pid) => who.includes(pid) || gap(people[pid], at) < (c.def.two ? .15 : .085)); wet.forEach((pid) => { const p = people[pid]; p.mess = Math.max(p.mess, t + (who.includes(pid) ? R.mess : R.mess * .6)); p.wore++; if (p.hold && p.hold !== c) letGo(pid, t, 'slip'); p.want = null; });
    if (by && people[by.by]) people[by.by].spills++; emit({ type: 'splat', c, x: at.x, y: at.y, who, wet, by: by && by.by, how: by && by.how, a });
  }
  // A small cake goes flying to a friend, when the thumb lets go in the middle of a flick. It helps a little: it goes to the friend who's about where the flick went. Whoever is there catches it, a rival too, if their thumb is down.
  function toss(pid, dx, dy, v, t) {
    const p = people[pid], c = p.hold; if (!rule.two || phase !== 'play' || !c || c.def.two || t - c.ease < .35) return false; const m = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); let to = null, best = .8, x = c.x + dx / m * clamp(v * .24, R.near, R.far), y = c.y + dy / m * clamp(v * .24, R.near, R.far);
    for (const q of list(p.side)) { const o = people[q], d = Math.hypot(o.x - c.x, o.y - c.y); if (q === pid || o.hold || o.mess > t + R.air || d < R.near * .6 || d > R.far * 1.15) continue; let z = Math.abs(Math.atan2(o.y - c.y, o.x - c.x) - a); z = Math.min(z, Math.PI * 2 - z); if (z < best) { best = z; to = q; x = o.x; y = o.y; } }
    p.hold = null; p.want = null; p.openAt = 0; p.grip = false; c.by = []; c.slot = -9; c.floor = 0; c.vx = c.vy = 0; c.hit = null; c.air = { by: pid, to, side: p.side, x0: c.x, y0: c.y, x: clamp(x, A.x0 + .03, A.x1 - .03), y: clamp(y, A.y0 + .03, A.y1 - .03), t, k: 0 }; emit({ type: 'toss', pid, c, to }); return true;
  }
  function fly(c, t) {
    const f = c.air, k = f.k = clamp((t - f.t) / R.air, 0, 1); c.x = f.x0 + (f.x - f.x0) * k; c.y = f.y0 + (f.y - f.y0) * k; if (k < 1) return; const at = { x: f.x, y: f.y };
    const L = list().filter((q) => q !== f.by && !people[q].hold && people[q].mess <= t && (people[q].grip || people[q].side === f.side)).map((q) => ({ q, d: Math.min(gap(people[q], at), Math.hypot(people[q].px - at.x, people[q].py - at.y)) - (people[q].grip ? .03 : 0) })).filter((o) => o.d < R.hands * (people[o.q].side === f.side ? 1 : .8)).sort((a, b) => a.d - b.d); delete c.air; c.lx = c.ly = 0;
    if (!L.length) { c.lx = .01; fall(c, t); return; } const pid = L[0].q, p = people[pid], stolen = p.side !== f.side; p.x = at.x; p.y = at.y; grab(pid, c, t); if (!p.grip) p.openAt = t + R.grace - R.slip; if (!stolen) { c.plus = Math.min(100, (c.plus || 0) + R.pass); people[f.by].passes++; } p.caught++; jolt(c, c.x - f.x0, 0, .22, null, t); emit({ type: 'caught', pid, c, by: f.by, stolen, x: c.x, y: c.y });
  }
  // What somebody points at: the nearest thing that can be held or tapped.
  function target(pid, x, y, t) {
    const p = people[pid], r = R.reach * Math.max(1, p.far || far); let best = null, d = Infinity; const see = (kind, o, m, more = 0) => { if (m < r + more && m < d) { d = m; best = { kind, o }; } }, near = (o, up) => Math.min(Math.hypot(x - o.x, y - o.y + .05), Math.hypot(x - o.x, y - o.y + up));
    for (const c of cakes) { if (c.air) continue; if (!held(c) ? (c.floor || c.side < 0 || c.side === p.side) : (c.def.two && !full(c) && people[c.by[0]].side === p.side && c.by[0] !== pid)) see('take', c, near(c, held(c) ? .2 : .03) - .012, c.def.two ? .03 : 0); else if (held(c) && !c.by.includes(pid)) see(people[c.by[0]].side === p.side ? 'steady' : 'wobble', c, near(c, .2) - .01, .01); }
    for (const q of list()) if (q !== pid && people[q].mess > t && people[q].side === p.side) see('wipe', q, near(people[q], .12)); for (const g of guests) see('fling', g, near(g, .09) + .03); return best;
  }
  function press(pid, t) {
    const p = people[pid]; if (p.hold) return; if (p.mess > t) { p.mess -= R.wipe; emit({ type: 'wipe', pid, x: p.x, y: p.y, done: p.mess <= t }); return; }
    // The tap itself shakes the phone, so it counts where somebody pointed a moment before.
    const L = p.trail.filter((q) => q.t > t - .17 && q.t < t - .05), n = L.length, x = n ? L.reduce((s, q) => s + q.x, 0) / n : p.px, y = n ? L.reduce((s, q) => s + q.y, 0) / n : p.py, g = target(pid, x, y, t) || target(pid, p.px, p.py, t); if (!g) { emit({ type: 'miss', pid, x, y }); return; }
    if (g.kind === 'take') { p.want = g.o; return; } if (t - p.tapAt < R.again) return; p.tapAt = t; p.taps++; const o = g.o;
    if (g.kind === 'wobble') { const w = o.def.w, go = Math.hypot(o.lvx, o.lvy) / w > .1, dx = go ? o.lvx : span(-1, 1), dy = go ? o.lvy : span(-.4, .4); jolt(o, dx, dy, R.tap * (o.def.two ? .75 : 1), pid, t, 'tap'); }
    if (g.kind === 'steady') { const was = Math.hypot(o.lx, o.ly); o.lx *= R.steady; o.ly *= R.steady; o.lvx *= R.steady * .7; o.lvy *= R.steady * .7; if (was > .5) p.saves++; }
    if (g.kind === 'wipe') { people[o].mess -= R.help; p.saves += people[o].mess <= t ? 1 : 0; }
    if (g.kind === 'fling') { // off they go, at the nearest rival with a cake, or straight away from whoever tapped
      let aim = null, d = .75; for (const c of cakes) if (held(c) && people[c.by[0]].side !== p.side) { const m = gap(c, o); if (m < d) { d = m; aim = { x: c.x + c.vx * .3, y: c.y + c.vy * .3 }; } } const a = aim ? Math.atan2(aim.y - o.y, aim.x - o.x) : Math.atan2(o.y - p.y, o.x - p.x) + span(-.3, .3); o.vx = Math.cos(a) * R.fling; o.vy = Math.sin(a) * R.fling; o.flung = t; o.by = pid; o.hits = {};
    }
    emit({ type: g.kind, pid, o, x: g.kind === 'wipe' ? people[o].x : o.x, y: g.kind === 'wipe' ? people[o].y : o.y });
  }
  function grab(pid, c, t) { const p = people[pid]; p.hold = c; p.want = null; if (!c.by.length) { c.first = pid; c.lx = c.ly = c.lvx = c.lvy = c.fx = c.fy = 0; if (!c.floor && c.slot >= 0 && !c.def.two) spare[c.side]++; } c.by.push(pid); c.floor = 0; c.ease = t; c.ox = c.x; c.oy = c.y; emit({ type: 'take', pid, c, both: c.by.length > 1 }); }
  function carry(c, t, dt) {
    const H = c.by.map((q) => people[q]), px = H.reduce((s, p) => s + p.px, 0) / H.length, py = H.reduce((s, p) => s + p.py, 0) / H.length, ok = full(c); let vx = 0, vy = 0;
    if (ok) { const k = clamp((t - c.ease) / R.lift, 0, 1), X = c.ox + (clamp(px, A.x0, A.x1) - c.ox) * k, Y = c.oy + (clamp(py, A.y0, A.y1) - c.oy) * k, w = R.follow; vx = c.vx + (w * w * (X - c.x) - 2 * w * c.vx) * dt; vy = c.vy + (w * w * (Y - c.y) - 2 * w * c.vy) * dt; const m = Math.hypot(vx, vy), most = c.def.two ? R.heavy : R.carry; if (m > most) { vx *= most / m; vy *= most / m; } if (k < 1) { c.ox += vx * dt * .5; c.oy += vy * dt * .5; } }
    const z = Math.hypot(vx, vy) / R.carry, lean = R.wind * z * c.def.lim * z / (z || 1), f = Math.min(1, dt * 9), fx = (c.fx || 0) + (vx - (c.fx || 0)) * f, fy = (c.fy || 0) + (vy - (c.fy || 0)) * f, ax = (fx - (c.fx || 0)) / dt + vx / R.carry * lean, ay = (fy - (c.fy || 0)) / dt + vy / R.carry * lean, w = c.def.w; c.fx = fx; c.fy = fy; c.vx = vx; c.vy = vy; c.x += vx * dt; c.y += vy * dt;
    c.lvx += (-w * w * c.lx - .6 * w * c.lvx - ax * w * w / c.def.lim) * dt; c.lvy += (-w * w * c.ly - .6 * w * c.lvy - ay * .7 * w * w / c.def.lim) * dt; c.lx += c.lvx * dt; c.ly += c.lvy * dt;
    if (ok && c.def.two && t - c.ease > 1.5) { const q = Math.hypot(H[0].px - H[1].px, H[0].py - H[1].py); if (q > R.apart) { c.lvx += Math.sign(H[1].px - H[0].px || 1) * (q - R.apart) * 26 * dt; } }
    c.lean = Math.hypot(c.lx, c.ly); if (c.lean >= 1) { fall(c, t); return; } if (!ok) return;
    const s = people[c.by[0]].side, T = A.table[s]; if (Math.abs(c.x - T.x) < R.table && Math.abs(c.y - T.y) < R.table * .8) { const pts = phase === 'play' ? (c.def.pts + (c.plus || 0)) * (final ? R.twice : 1) : 0, who = [...c.by]; who.forEach((q) => { const p = people[q]; p.hold = null; p.out++; p.pts += pts / who.length; }); cakes.splice(cakes.indexOf(c), 1); if (phase === 'play' && c.def.two) big[c.side] = t + 4; score[s] += pts; served[s].push(c); emit({ type: 'served', c, who, pts, side: s, x: c.x, y: c.y }); }
  }
  function dance(t, dt) {
    const quick = final ? 1.7 : 1; for (const g of guests) {
      g.a += dt * (g.flung && t - g.flung < 1.1 ? 9 : 1.9 * quick) * g.turn; g.th += dt * .2 * quick * g.turn; const X = A.mid.x + Math.cos(g.th) * g.rx, Y = A.mid.y + Math.sin(g.th) * g.ry;
      if (g.flung && t - g.flung < 1.1) { const k = Math.exp(-dt * 1.1); g.vx *= k; g.vy *= k; } else { g.flung = 0; const m = Math.hypot(X - g.x, Y - g.y) || 1, v = Math.min(.34 * quick, m * 2.2); g.vx += ((X - g.x) / m * v - g.vx) * Math.min(1, dt * 5); g.vy += ((Y - g.y) / m * v - g.vy) * Math.min(1, dt * 5); }
      g.x += g.vx * dt; g.y += g.vy * dt; if (g.x < A.x0 || g.x > A.x1) { g.vx *= -.7; g.x = clamp(g.x, A.x0, A.x1); } if (g.y < A.y0 || g.y > A.y1) { g.vy *= -.7; g.y = clamp(g.y, A.y0, A.y1); }
      for (const c of [...cakes]) { if (!held(c)) continue; const q = gap(c, g); if (q > .066 + (c.def.two ? .03 : 0) || (g.hits[c.id] && t - g.hits[c.id] < 1.2)) continue; g.hits[c.id] = t; const sent = g.flung && t - g.flung < 1.1, by = sent && people[g.by] && people[g.by].side !== people[c.by[0]].side ? g.by : null; jolt(c, c.x - g.x, (c.y - g.y) * .5, sent ? R.flung : R.guest, by, t, 'guest'); const m = Math.hypot(g.x - c.x, g.y - c.y) || 1; g.vx = (g.x - c.x) / m * .45; g.vy = (g.y - c.y) / m * .45; if (!sent) g.flung = t - .7; emit({ type: 'bump', c, g, x: (c.x + g.x) / 2, y: (c.y + g.y) / 2 - .06, sent: !!sent, by }); }
    }
  }
  const S = {
    get phase() { return phase; }, get cakes() { return cakes; }, get guests() { return guests; }, get puddles() { return puddles; }, get score() { return score; }, get served() { return served; }, get area() { return A; }, get final() { return final; }, get dark() { return !!rule.dark; }, get royal() { return !!rule.royal; }, get two() { return !!rule.two; }, people, list, target, held, full, top, toss,
    /** A cake that's on its way to where somebody is or points. */
    coming: (pid, t) => { const p = people[pid]; return p && !p.hold && p.mess <= t ? cakes.find((c) => c.air && c.air.by !== pid && (c.air.to === pid || Math.min(gap(p, c.air), Math.hypot(p.px - c.air.x, p.py - c.air.y)) < R.hands * 1.6)) || null : null; },
    /** Is a friend about near enough for a toss? */
    canToss: (pid, t) => { const p = people[pid], c = p && p.hold; return !!(rule.two && phase === 'play' && c && !c.def.two && t - c.ease > .35 && list(p.side).some((q) => { const o = people[q], d = Math.hypot(o.x - c.x, o.y - c.y); return q !== pid && !o.hold && o.mess <= t && d > R.near * .6 && d < R.far; })); },
    secs, remain: (t) => (phase === 'play' ? Math.max(0, secs - (t - t0)) : 0),
    join(pid, side, bot) { const p = people[pid]; if (p && p.side === side) p.on = true; else { if (p) S.drop(pid); people[pid] = fresh(side, bot); } },
    away(pid) { if (people[pid]) { letGo(pid, last, 'slip'); people[pid].on = false; } }, drop(pid) { if (people[pid]) { letGo(pid, last, 'slip'); delete people[pid]; } },
    /** A room. at = { x0, x1, y0, y1, warm } = the floor, k = how much further a small turn goes from where people sit, unless a person has a number of their own (far), which = one of ROUNDS, on = the points so far stay. */
    build(at, t, k = 1, which = {}, on = false) {
      far = k; rule = which; const W = at.warm, slots = [0, 1].map((s) => (W ? 3 : clamp(list(s).length, 3, 5))), w = at.x1 - at.x0, mid = { x: (at.x0 + at.x1) / 2, y: (at.y0 + at.y1) / 2 }; A = { ...at, mid, slots, royal: { x: mid.x, y: mid.y - .02 }, cart: W ? [{ x: at.x0 + .13, y: at.y0 + .05 }, { x: at.x0 + .13, y: at.y0 + .05 }] : [{ x: at.x0 + .01 + slots[0] * .05, y: at.y0 + .03 }, { x: at.x1 - .01 - slots[1] * .05, y: at.y0 + .03 }], table: W ? [{ x: at.x1 - .1, y: mid.y }, { x: at.x1 - .1, y: mid.y }] : [{ x: at.x1 - .12, y: at.y1 - .1 }, { x: at.x0 + .12, y: at.y1 - .1 }], stand: [{ x: at.x0 + .09, y: at.y0 + .19 }, { x: at.x1 - .09, y: at.y0 + .19 }], start: W ? [{ x: at.x0 + .3, y: mid.y }, { x: at.x0 + .3, y: mid.y }] : [{ x: at.x0 + .3, y: at.y0 + .16 }, { x: at.x1 - .3, y: at.y0 + .16 }] };
      cakes = []; puddles = []; served = [[], []]; if (!on) score = [0, 0]; final = false; phase = 'rest'; last = t;
      const n = W ? 2 : clamp(5 + Math.round(list().length / 3), 6, 10); guests = Array.from({ length: n }, (_, i) => { const th = i / n * Math.PI * 2 * (W ? 1 : 1), inner = !W && i % 2, g = { id: i, th, a: i * 1.3, turn: inner ? -1 : 1, rx: W ? w * .14 : w * (inner ? .15 : .29), ry: (at.y1 - at.y0) * (W ? .16 : inner ? .17 : .33), vx: 0, vy: 0, flung: 0, by: null, hits: {}, look: i }; g.x = mid.x + Math.cos(th) * g.rx; g.y = mid.y + Math.sin(th) * g.ry; return g; });
      for (const pid of Object.keys(people)) { const p = people[pid]; p.hold = p.want = null; p.mess = 0; p.x = A.start[p.side].x + span(-.08, .08); p.y = A.start[p.side].y + span(-.05, .05); p.px = p.x; p.py = p.y; p.vx = p.vy = 0; }
      for (const s of W ? [0] : [0, 1]) { for (let i = 0; i < A.slots[s]; i++) bake(s, i, W ? ['cupcakes', 'layers', 'tower'][i] : kindFor(), t - 9); if (!W && rule.two) bake(s, -1, 'wedding', t - 9); } if (rule.royal) bake(-1, -1, 'royal', t - 9); if (W) cakes.forEach((c) => { c.floor = t; c.keep = true; }); big = [0, 0];
    },
    go(t, how = 'play') { phase = how; t0 = last = t; final = false; big = [0, 0]; },
    stop(t) { cakes = cakes.filter((c) => !c.air); Object.keys(people).forEach((pid) => letGo(pid, t, 'slip')); phase = 'rest'; },
    clear() { Object.keys(people).forEach((pid) => { const { side, bot, on } = people[pid]; people[pid] = { ...fresh(side, bot), on, far: people[pid].far }; }); },
    step(t) {
      let dt = clamp(t - last, 0, .1); last = t; if (!live() || dt <= 0) return; if (phase === 'play' && !final && S.remain(t) <= Math.min(R.last, secs / 3)) { final = true; emit({ type: 'final' }); }
      // (p.grip and no cake: a thumb that's down already takes the first cake it gets to, so nobody has to lift it and press again.)
      for (; dt > 1e-6; dt -= 1 / 60) { const h = Math.min(dt, 1 / 60);
        for (const pid of Object.keys(people)) { const p = people[pid]; if (!p.on) continue; if (p.hold && t - p.t > R.lost) letGo(pid, t, 'slip'); if (p.openAt && t - p.openAt > R.slip) { p.openAt = 0; p.grip = false; p.want = null; if (p.hold) letGo(pid, t, 'slip'); }
          if (p.want && (full(p.want) || !cakes.includes(p.want))) p.want = null; if (p.hold) continue; if (p.grip && !p.openAt && !p.want && p.mess <= t && t - p.t < .5) { const g = target(pid, p.px, p.py, t); if (g && g.kind === 'take') p.want = g.o; } const stuck = p.mess > t, gx = p.want ? p.want.x : p.px, gy = p.want ? p.want.y + .03 : p.py, X = clamp(gx, A.x0, A.x1), Y = clamp(gy, A.y0, A.y1), m = Math.hypot(X - p.x, Y - p.y) || 1, v = stuck ? 0 : Math.min(R.run, m * 11); p.vx += ((X - p.x) / m * v - p.vx) * Math.min(1, h * 16); p.vy += ((Y - p.y) / m * v - p.vy) * Math.min(1, h * 16); p.x = clamp(p.x + p.vx * h, A.x0, A.x1); p.y = clamp(p.y + p.vy * h, A.y0, A.y1); if (p.want && p.grip && !stuck && Math.hypot(p.x - p.want.x, p.y - p.want.y) < R.arm) grab(pid, p.want, t); }
        for (const c of [...cakes]) if (c.air) fly(c, t); else if (held(c)) carry(c, t, h);
        for (const c of cakes) if (held(c)) { c.by.forEach((q, i) => { const p = people[q], x = c.def.two ? c.x + (i ? .07 : -.07) * (c.first === c.by[0] ? 1 : -1) : c.x; p.vx = c.vx; p.vy = c.vy; p.x += (x - p.x) * Math.min(1, h * 14); p.y += (c.y - p.y) * Math.min(1, h * 14); }); for (const q of puddles) if (t - q.t < R.dry && t - q.t > .4 && !(q.hits || {})[c.id] && gap(c, q) < q.r) { (q.hits = q.hits || {})[c.id] = 1; jolt(c, c.vx || 1, c.vy, R.puddle, null, t); emit({ type: 'slip', c, x: c.x, y: c.y }); } }
        dance(t, h); }
      puddles = puddles.filter((q) => t - q.t < R.dry); for (const c of [...cakes]) if (c.floor && !c.keep && t - c.floor > R.floor) { cakes.splice(cakes.indexOf(c), 1); if (c.def.two) big[c.side] = t + 2; emit({ type: 'gone', c }); }
      // Fresh cakes: as soon as somebody takes one, the next is on its way.
      if (A.warm) { ['cupcakes', 'layers', 'tower'].forEach((k, i) => { if (!cakes.some((c) => c.slot === i)) { if (!spare[i % 2] || t > A.next) { A.next = t + .8; const c = bake(0, i, k, t); c.floor = t; c.keep = true; } } }); } else for (const s of [0, 1]) { for (let i = 0; i < A.slots[s]; i++) if (!cakes.some((c) => c.side === s && c.slot === i && !held(c) && !c.floor)) { const k = `${s}${i}`; A.at = A.at || {}; if (!A.at[k]) A.at[k] = t + 1.2; else if (t > A.at[k]) { A.at[k] = 0; bake(s, i, kindFor(), t); } } if (rule.two && !cakes.some((c) => c.side === s && c.def.two) && t > big[s]) bake(s, -1, 'wedding', t); } if (rule.royal && !cakes.some((c) => c.side < 0) && t > (big[-1] || 0)) bake(-1, -1, 'royal', t);
      if (phase === 'play' && t - t0 >= secs) { S.stop(t); emit({ type: 'over' }); }
    },
    /** Somebody points at x, y at the moment t. grip = a thumb is down, n = how often it went down so far (so no tap gets lost). */
    hand(pid, x, y, t, grip, n) {
      const p = people[pid]; if (!p || !p.on || !Number.isFinite(x + y)) return; p.t = Math.max(p.t, t); p.px = x; p.py = y; if (p.trail.length && t - p.trail[p.trail.length - 1].t > .2) p.trail = []; p.trail.push({ x, y, t }); while (p.trail.length > 2 && t - p.trail[0].t > .3) p.trail.shift();
      const more = n === undefined || p.n === null ? (grip && !p.grip ? 1 : 0) : clamp((n - p.n + 36) % 36, 0, 4); if (n !== undefined) p.n = n;
      if (more && live()) { if (p.hold && p.openAt) { p.openAt = 0; } else for (let i = 0; i < more; i++) { if (i) p.tapAt = -9; press(pid, t); } } if (grip) { p.grip = true; p.openAt = 0; } else if ((p.grip || more) && !p.openAt) { const o = p.trail[0], s = Math.max(.05, t - o.t), v = Math.hypot(x - o.x, y - o.y) / s; if (p.hold && v > R.flick && toss(pid, x - o.x, y - o.y, v, t)) return; if (p.hold) p.openAt = t; else { if (p.want && !p.bot) emit({ type: 'short', pid, c: p.want }); p.grip = false; p.want = null; } }
    },
    winner: () => (score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1)
  };
  return S;
}
