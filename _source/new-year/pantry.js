// Home Sweet Coke!: what it looks like, and a round of it. The rules are in pantry-sim.js.
import { makePantry, helper, KITCHENS, WARM, SPOT, SLIDE, FUSE, BLACK, W, H } from './pantry-sim.js';
import { makeDark } from './dark.js';
import { HIGH, YS, shade, loadArt, makeStage } from './stage.js';
import { arena } from './arena.js';
import { PANTRY } from './content.js';
import { pantryPoints, pantryTime } from './score.js';
import { sfx } from './sound.js';
import { calm, foam } from './fx.js';
const TAU = Math.PI * 2, BACK = 2.7, WOOD = '#A8693C', DARK = '#4C2C1E', WALLS = ['#47695E', '#46627E', '#7A4A5F', '#8A5B3C'], view = { w: W, h: H, back: BACK };
const seat = (kind, j) => (kind === 'pack' ? [j < 2 ? (j - .5) * 1.12 : 0, j < 2 ? 0 : 1] : [(j % 3 - 1) * .74, Math.floor(j / 3)]), ROW = [.24, 1.32], WIDE = 2.55, HIGHEST = 2.42; // where each one stands on its shelf: to the side, and on which board

// One shelf, with its middle at a, on the wall above b. They can change places, so they aren't a part of the wall.
const cabinet = (x, t, X, b) => { const a = X - WIDE / 2 * t, w = WIDE * t, R = (p, q, r, s, c, u) => { x.fillStyle = c; x.beginPath(); if (u && x.roundRect) x.roundRect(p, q, r, s, u); else x.rect(p, q, r, s); x.fill(); }; R(a - .06 * t, b - HIGHEST * t - .1 * t, w + .12 * t, (HIGHEST + .16) * t, 'rgba(20,12,16,.25)', t * .14); R(a, b - HIGHEST * t, w, HIGHEST * t, WOOD, t * .1); R(a + .1 * t, b + (-HIGHEST + .1) * t, w - .2 * t, (HIGHEST - .28) * t, DARK, t * .05); ROW.forEach((r) => { R(a + .06 * t, b - r * t, w - .12 * t, .11 * t, shade(WOOD, 1.2)); R(a + .06 * t, b + (-r + .11) * t, w - .12 * t, .05 * t, 'rgba(0,0,0,.35)'); }); };
// The kitchen itself: the wall, the floor, and a rug by the door where the groceries are.
function room(x, t, pad, K, n) {
  const wall = WALLS[n % WALLS.length], R = (a, b, w, h, c, r = 0) => { x.fillStyle = c; x.beginPath(); if (r && x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); }, L = -pad.l, all = W * t + pad.l * 2;
  R(L, -pad.u, all, pad.u, wall); x.globalAlpha = .09; for (let a = Math.floor(L / t) * t; a < L + all; a += t * .5) R(a, -pad.u, t * .25, pad.u, '#fff'); x.globalAlpha = 1; R(L, -.17 * t, all, .17 * t, shade(wall, .72));
  const z = t * .75, hh = z * YS, down = H * YS * t + pad.d; for (let j = 0; j * hh < down; j++) for (let i = Math.floor(L / z); i * z < L + all; i++) R(i * z, j * hh, z + .6, hh + .6, (i + j) & 1 ? '#E9DBC3' : '#F5EBDA');
  const g = x.createLinearGradient(0, 0, 0, t * .7); g.addColorStop(0, 'rgba(60,34,20,.28)'); g.addColorStop(1, 'rgba(60,34,20,0)'); x.fillStyle = g; x.fillRect(L, 0, all, t * .7);
  R(.3 * t, 7.35 * YS * t, 8.4 * t, 3.0 * YS * t, '#B9544A', t * .3); R(.45 * t, 7.5 * YS * t, 8.1 * t, 2.7 * YS * t, '#C9685C', t * .22); x.strokeStyle = 'rgba(255,243,220,.75)'; x.lineWidth = t * .05; x.setLineDash([t * .16, t * .12]); x.beginPath(); if (x.roundRect) x.roundRect(.62 * t, 7.68 * YS * t, 7.76 * t, 2.36 * YS * t, t * .14); x.stroke(); x.setLineDash([]);
}
// Somebody shook this one: bubbles come out at the top, and two little lines on each side say that it's shaking.
const fizz = (g, a, b, tall, now) => { const { x, t } = g, X = g.X(a), Y = g.Y(b) - tall * t; x.lineWidth = t * .025; for (let i = 0; i < 5; i++) { const u = calm ? i / 5 : (now * 1.3 + i / 5) % 1; x.globalAlpha = 1 - u; x.fillStyle = '#FFFAF0'; x.strokeStyle = '#8C4A2A'; x.beginPath(); x.arc(X + Math.sin(i * 2.4 + u * 3) * t * .16, Y - u * t * .5, t * (.05 + (i % 3) * .022), 0, TAU); x.fill(); x.stroke(); } x.globalAlpha = 1; x.strokeStyle = '#C8483E'; x.lineWidth = t * .055; x.lineCap = 'round'; const w = calm ? 0 : Math.sin(now * 38) * .03; [-1, 1].forEach((s) => [.3, .42].forEach((d, i) => { x.beginPath(); x.moveTo(X + s * (d + w) * t, Y + tall * t * (.3 + i * .06)); x.lineTo(X + s * (d + w) * t, Y + tall * t * (.72 - i * .06)); x.stroke(); })); x.lineCap = 'butt'; };
// cast = { me, shirt, kids: two of the family, of: the shirt of one of them }
export function makeSee(K, n, cast) {
  const dark = makeDark();
  return { view, draw(g, S, now, dt, A) {
    const { me } = S, t = g.t, x = g.x; g.follow(me.x, me.y, dt); g.ground((c, z, pad) => room(c, z, pad, K, n));
    // Two of them change places: one goes in front of the other.
    const q = S.slide ? Math.min(1, (S.t - S.slide.t) / SLIDE) : 1, e = calm ? 1 : q * q * (3 - 2 * q), slides = (i) => q < 1 && (i === S.slide.a || i === S.slide.b), spot = (i) => (slides(i) ? SPOT[i] * e + SPOT[S.slide.a + S.slide.b - i] * (1 - e) : SPOT[i]), low = (i) => (slides(i) && i === S.slide.a ? Math.sin(q * Math.PI) * .3 : 0);
    [0, 1, 2].sort((a, b) => low(a) - low(b)).forEach((i) => { const kind = S.shelf[i], Y0 = g.Y(0) + low(i) * t; cabinet(x, t, g.X(spot(i)), Y0);
      const all = S.I.filter((c) => c.k === kind).length, inn = S.I.filter((c) => c.k === kind && c.at === 'in').sort((a, b) => (a.when || 0) - (b.when || 0)), mine = S.hold.some((c) => c.k === kind);
      if (mine) { const v = calm ? .8 : .6 + Math.sin(now * 6) * .3; x.save(); x.strokeStyle = `rgba(240,214,138,${v})`; x.lineWidth = t * .12; x.strokeRect(g.X(spot(i) - WIDE / 2), Y0 - HIGHEST * t, WIDE * t, HIGHEST * t); x.restore(); }
      for (let j = 0; j < all; j++) {
        const [a, r] = seat(kind, j), X = g.X(spot(i) + a), Y = Y0 - ROW[r] * t, c = inn[j]; if (!c) { g.coke(kind, 0, 0, 0, { at: [X, Y], s: .98, ghost: 1, alpha: mine ? .34 : .16 }); continue; }
        // It flies there from their hands.
        const k = c.when === undefined || calm ? 1 : Math.min(1, (S.t - c.when) / .32); if (k < 1 && c.from) { const e = 1 - (1 - k) ** 2; g.coke(kind, 0, 0, 0, { at: [g.X(c.from[0]) * (1 - e) + X * e, (g.Y(c.from[1], 2.6)) * (1 - e) + Y * e - Math.sin(k * Math.PI) * t * .7], turn: (1 - k) * 2, s: .98 }); } else { const b = c.when === undefined ? 0 : Math.max(0, 1 - (S.t - c.when - .32) / .25); g.coke(kind, 0, 0, 0, { at: [X, Y], s: .98 + b * .12 }); }
      }
      if (mine && me.y > 2.6 && !calm) { const X = g.X(spot(i)), Y = Y0 + t * (.62 + Math.sin(now * 6) * .1); x.fillStyle = '#F0B93A'; x.strokeStyle = '#4C2C1E'; x.lineWidth = t * .06; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y - t * .42); x.lineTo(X + t * .36, Y); x.lineTo(X + t * .14, Y); x.lineTo(X + t * .14, Y + t * .32); x.lineTo(X - t * .14, Y + t * .32); x.lineTo(X - t * .14, Y); x.lineTo(X - t * .36, Y); x.closePath(); x.fill(); x.stroke(); }
    });
    const L = K.things.map(([k, a, b]) => [b, () => g.thing(k, a, b)]);
    S.I.forEach((c) => { if (c.at !== 'floor') return; const fell = c.fell === undefined ? 1 : Math.min(1, (S.t - c.fell) / .4), in0 = c.came === undefined || calm ? 1 : Math.min(1, (S.t - c.came) / .7), far = (1 - in0) ** 2 * 5; L.push([c.y - .1, () => { x.fillStyle = 'rgba(255,250,240,.5)'; x.beginPath(); x.ellipse(g.X(c.x), g.Y(c.y), t * .42, t * .25, 0, 0, TAU); x.fill(); g.shadow(c.x, c.y + far, .24); g.coke(c.k, c.x, c.y + .05 + far, (calm ? 0 : Math.max(0, Math.sin(now * 2.6 + c.i * 1.7)) * .1) + Math.sin(fell * Math.PI) * 1.2, { turn: (1 - fell) * 4 + (c.shook && !calm && fell === 1 ? Math.sin(now * 38) * .13 * (Math.sin(now * 5 + c.i) > -.3 ? 1 : .25) : 0) }); if (c.shook && fell === 1) fizz(g, c.x, c.y + far, HIGH[c.k], now); }]); });
    S.roam.forEach((r) => L.push([r.y, () => (r.k === 'kid' ? g.person(cast.kids[r.n], { ...r, dir: Math.atan2(r.vy, r.vx) }, { tall: 1.3, shirt: cast.of(cast.kids[r.n]) }) : (g.pet(r.k, r), r.chase && !r.rest && S.t > 2 && g.words('!', g.X(r.x), g.Y(r.y, 1.75), g.t * .62, '#FFD257')))]));
    L.push([me.y, () => g.person(cast.me, me, { shirt: cast.shirt, me: 1, pose: A && A.over ? 'cheer' : me.stun > 0 ? 'sulk' : undefined, hold: S.hold.map((c) => c.k) })]);
    L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    const u = S.t - S.dark; if (u < BLACK) dark(g, S, now, dt, .93 * Math.min(1, u / .3, (BLACK - u) / .5));
    // Somebody shook this one: how long it holds.
    const f = S.hold.find((c) => c.fuse); if (f) { const n = Math.max(0, f.fuse - S.t), X = Math.min(g.W - t * .55, g.X(me.x) + t * .95), Y = g.Y(me.y) - t * 2.1, s = t * (.42 + (calm ? 0 : Math.sin(now * (14 + (FUSE - n) * 6)) * .04)); x.fillStyle = '#FFFAF0'; x.strokeStyle = '#2A1420'; x.lineWidth = t * .06; x.beginPath(); x.arc(X, Y, s, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#E61B27'; x.lineWidth = t * .11; x.beginPath(); x.arc(X, Y, s * .76, -TAU / 4, -TAU / 4 + TAU * n / FUSE); x.stroke(); x.fillStyle = '#2A1420'; x.font = `800 ${t * .44}px Display, Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Math.ceil(n), X, Y + t * .03); }
    g.over(); if (A) g.thumb(A.T);
  } };
}
// What everybody hears and sees when something happens. Also in the moving cards, without the sound.
function react(e, g, S) { if (e.k === 'put') { e.c.from = [e.x, e.y]; g.spray(SPOT[S.shelf.indexOf(e.c.k)], .1, 2.4, ['#FFF3C9', '#F0D68A', '#E61B27'], 10, 2); } if (e.k === 'drop' && !calm) g.pop('Oops!', e.fx, e.fy, '#FFE0B0'); if (e.k === 'burst') { g.pop('Pssshhh!', e.x, e.y, '#FFFAF0', 1.3); g.spray(e.x, e.y, 2.4, ['#5A2A18', '#FFFAF0', '#8C4A2A', '#E8C9A8'], 60, 4.5); } }

// run = { t0, w: bumps, f: which ones are away already }.
export function pantry(box, run, save, done, me, cast) {
  const n = run.warm ? 3 : run.n % KITCHENS.length, K = run.warm ? WARM : KITCHENS[n], all = K.coke.length; run.t0 = run.t0 || Date.now(); run.f = run.f || []; run.w = run.w || 0; save(); const S = makePantry(K, run.f), had = run.w;
  return arena(box, { S, see: makeSee(K, n, cast), wall: shade(WALLS[n], .8), seconds: PANTRY.longest, up: 1, run, goal: all, first: run.f.length, tip: run.f.length ? '' : 'Tap where to walk, or press and drag',
    heard(e, A) {
      react(e, A.stage, S); if (e.k === 'pick') { sfx.play('pop', e.n * 2); sfx.buzz(12); if (e.n === 3 && !react.told) { react.told = 1; A.say('Hands full! To the shelves.'); } }
      if (e.k === 'put') { run.f = S.put(); save(); sfx.play('next', e.n); sfx.buzz(18); A.count(e.n); if (e.n === all) { const [x, y] = A.stage.page(4.5, 0, 2); foam(x, y, true); } else if (e.n === all - 1) A.say('One more!'); else if (e.n === Math.ceil(all / 2)) A.say('Halfway!'); }
      if (e.k === 'chase') { sfx.play('horn'); A.say('Uh-oh, that goat is after your Coke!', 2400); } if (e.k === 'swap') { sfx.play('whoosh'); sfx.buzz(30); A.say('The shelves switched places!', 2200); } if (e.k === 'more') { sfx.play('horn'); A.say('Special delivery! More Coke at the door.', 2400); } if (e.k === 'dark') { sfx.play('stop'); A.say('Brownout!', 1800); }
      if (e.k === 'shook') { sfx.play('beep'); sfx.buzz(50); A.say('Shaken! Shelve it before it sprays!', 2600); } if (e.k === 'burst') { sfx.play('pop'); sfx.play('bad'); sfx.buzz(120); A.say('It sprayed! You dropped everything.', 2200); const [x, y] = A.stage.page(e.x, e.y, 2.5); foam(x, y, true); }
      if (e.k === 'bump') { run.w = had + S.bumps; save(); sfx.play('bad'); sfx.buzz(60); }
    },
    bot: (o) => helper(S, o),
    finish(s) { const k = run.f.length; done(run.warm ? 0 : pantryPoints(pantryTime(k, s), run.n), `${k},${run.w},${s.toFixed(1)}`, { n: k, s }); } });
}
// The game that plays itself, for its card and the top of its page.
export function demo(host, cast, big) {
  const g = makeStage(host, { ...view, across: big ? 7.4 : 7, eye: big ? .4 : .37 }); let S, bot, see, wait = 0, owed = 0, n = 0; const fresh = () => { const K = KITCHENS[n % 3]; S = makePantry(K); bot = helper(S, { think: .12 }); see = makeSee(K, n % 3, cast()); n++; }; fresh(); for (let i = 0; i < 60 * 5; i++) S.step(bot()); S.take(); loadArt();
  return (now, dt) => { g.size(); owed = Math.min(.1, owed + dt); while (owed > 1 / 60) { owed -= 1 / 60; if (!S.done()) S.step(bot()); else if ((wait += 1 / 60) > 1.6) { wait = 0; fresh(); } } S.take().forEach((e) => react(e, g, S)); g.begin(dt, now); see.draw(g, S, now, dt, null); };
}
