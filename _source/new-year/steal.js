// Hands Off My Coke!: what it looks like, and a round of it. The rules are in steal-sim.js.
import { makeSteal, helper, FIELDS, WARM, GOAL, SECONDS, LINE, FLY, W, H } from './steal-sim.js';
import { YS, shade, loadArt, makeStage } from './stage.js';
import { arena } from './arena.js';
import { GENS } from './content.js';
import { stealPoints } from './score.js';
import { sfx } from './sound.js';
import { calm, foam, shell, slow } from './fx.js';
const TAU = Math.PI * 2, BACK = 1.9, view = { w: W, h: H, back: BACK }, UP = .62; // UP = how high the tables are, in tiles

// A street party at night: their half at the top, ours at the bottom, each in the color of its generation.
function street(x, t, pad, S, us, them) {
  const L = -pad.l, all = W * t + pad.l * 2, R = (a, b, w, h, c, r = 0) => { x.fillStyle = c; x.beginPath(); if (r && x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); }, end = H * YS * t + pad.d, mid = LINE * YS * t, half = (g, top) => shade(GENS[g].deep, top ? .8 : .9);
  const sky = x.createLinearGradient(0, -pad.u, 0, 0); sky.addColorStop(0, '#0A141B'); sky.addColorStop(1, '#30404F'); x.fillStyle = sky; x.fillRect(L, -pad.u, all, pad.u);
  for (let i = Math.floor(L / t / 1.1); i * 1.1 * t < L + all; i++) { const h = (1.0 + ((i * 7 + 70) % 5) * .22) * t, a = i * 1.1 * t; R(a, -h, 1.04 * t, h, ['#1B2D38', '#22343F', '#172733'][(i + 30) % 3]); for (let q = 0; q < 6; q++) if ((i * 5 + q * 3 + 50) % 4) R(a + (.16 + (q % 2) * .42) * t, -h + (.18 + Math.floor(q / 2) * .34) * t, .26 * t, .18 * t, (i + q) % 3 ? '#F0D68A' : '#C98A5E'); }
  R(L, 0, all, mid, half(them, 1)); R(L, mid, all, end - mid, half(us));
  // paving, a bit lighter and darker
  for (let j = 0; j * YS * t * .9 < end; j++) for (let i = Math.floor(L / t / .9) - 1; i * .9 * t < L + all; i++) if ((i * 3 + j * 5 + 60) % 4 === 0) R((i + (j % 2) * .5) * .9 * t, j * YS * .9 * t, .86 * t, .86 * YS * t, 'rgba(255,250,240,.07)', t * .08);
  const g = x.createLinearGradient(0, 0, 0, t); g.addColorStop(0, 'rgba(13,26,34,.45)'); g.addColorStop(1, 'rgba(13,26,34,0)'); x.fillStyle = g; x.fillRect(L, 0, all, t);
  // the line in the middle
  R(L, mid - t * .1, all, t * .2, '#FFFAF0'); for (let i = Math.floor(L / t / .5); i * .5 * t < L + all; i++) R(i * .5 * t, mid - t * .1, t * .25, t * .2, i & 1 ? '#C8483E' : '#C8483E');
}
const table = (g, y, wide, c) => { const { x } = g, t = g.t, a = g.X(W / 2 - wide / 2), w = wide * t, top = g.Y(y) - UP * t, d = .62 * YS * t; x.fillStyle = 'rgba(20,18,30,.22)'; x.fillRect(a - t * .06, g.Y(y) + d * .6, w + t * .12, t * .55); x.fillStyle = shade(c, .72); x.fillRect(a, top + d, w, UP * t * .92); x.fillStyle = 'rgba(255,250,240,.16)'; for (let i = 0; i * .5 < wide; i += 2) x.fillRect(a + i * .5 * t, top + d, Math.min(.5 * t, w - i * .5 * t), UP * t * .92); x.fillStyle = shade(c, 1.35); x.fillRect(a, top, w, d); x.strokeStyle = '#2A1420'; x.lineWidth = Math.max(1.2, t * .04); x.strokeRect(a, top, w, d + UP * t * .92); };
// String lights from one side to the other, above their table.
const lights = (g, now) => { const { x } = g, t = g.t, n = 9, C = ['#F0D68A', '#D98C82', '#8FAF9A', '#FFFAF0'], y0 = g.Y(0) - 1.5 * t, at = (i) => [g.X(W * i / n), y0 + Math.sin((i % 3) / 3 * Math.PI) * .34 * t]; x.strokeStyle = 'rgba(255,250,240,.5)'; x.lineWidth = t * .035; x.beginPath(); for (let i = -6; i <= n * 3 + 18; i++) { const [a, b] = at(i / 3); if (i === -6) x.moveTo(a, b); else x.lineTo(a, b); } x.stroke(); for (let i = -2; i <= n + 2; i++) { const [a, b] = at(i + .5), k = calm ? 1 : .65 + .35 * Math.sin(now * 2 + i * 2.1); x.globalAlpha = k * .35; x.fillStyle = C[(i + 8) % 4]; x.beginPath(); x.arc(a, b + t * .1, t * .24, 0, TAU); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(a, b + t * .1, t * .09, 0, TAU); x.fill(); } };

// cast = { me, gen, foe: their generation, mates: two, foes: three }
export function makeSee(K, n, cast) {
  const us = GENS[cast.gen], them = GENS[cast.foe], deep = (g) => g.deep;
  return { view, draw(g, S, now, dt, A) {
    const { me } = S, t = g.t, x = g.x, wide = S.goal * .56 + .7; g.follow(me.x, me.y, dt); g.ground((c, z, pad) => street(c, z, pad, S, cast.gen, cast.foe)); lights(g, now);
    const L = [[.62, () => { table(g, .35, wide, them.color); S.I.forEach((c) => { if (c.at === 'theirs') g.coke(c.k, 0, 0, 0, { at: [g.X(c.x), g.Y(.72) - UP * t - (calm ? 0 : Math.max(0, Math.sin(now * 3 - c.i * .6)) * .06 * t)], s: .95 }); }); }]];
    const y1 = H - .72; L.push([H - .3, () => { table(g, y1, wide, us.color); S.I.forEach((c) => { const X = g.X(c.x), Y = g.Y(y1 + .37) - UP * t; if (c.at !== 'ours') { g.coke(c.k, 0, 0, 0, { at: [X, Y], s: .95, ghost: 1, alpha: .3 }); return; } const k = c.when === undefined || calm ? 1 : Math.min(1, (S.t - c.when) / .55); if (k < 1 && c.from) { const e = k * k * (3 - 2 * k); g.coke(c.k, 0, 0, 0, { at: [g.X(c.from[0]) * (1 - e) + X * e, g.Y(c.from[1], 2.6) * (1 - e) + Y * e - Math.sin(k * Math.PI) * t * 1.1], turn: (1 - k) * 6, s: .95 }); } else g.coke(c.k, 0, 0, 0, { at: [X, Y], s: .95 }); }); }]);
    K.things.forEach(([k, a, b]) => L.push([b, () => g.thing(k, a, b)]));
    const foe = (p, id, hold) => L.push([p.y, () => { g.person(id, p, { shirt: deep(them), rim: '#1B2430', pose: p.out > 0 || p.rest > .3 ? 'sulk' : S.awe ? 'cheer' : undefined, hold, alpha: p.out > 0 ? Math.min(1, p.out * 2) : 1 }); if (S.awe) return; if (p.hunts || (p.on && !p.out)) g.words('!', g.X(p.x), g.Y(p.y, 3.05), t * .62, '#FFD257'); }]);
    S.guards.forEach((p, i) => foe(p, cast.foes[i], [])); if (S.raider) foe(S.raider, cast.foes[2], S.raider.has >= 0 ? [S.I[S.raider.has].k] : []);
    S.mates.forEach((p, i) => L.push([p.y, () => g.person(cast.mates[i], p, { shirt: deep(us), pose: S.awe ? 'cheer' : undefined })]));
    if (S.beast && S.beast.on) L.push([S.beast.y, () => g.pet(S.beast.k, S.beast)]);
    const shoe = S.shoe; if (shoe && shoe.at === 'floor') L.push([H.y - .1, () => { const p = calm ? 1 : 1 + Math.sin(now * 6) * .12; x.fillStyle = 'rgba(255,250,240,.55)'; x.beginPath(); x.ellipse(g.X(shoe.x), g.Y(shoe.y), t * .5 * p, t * .3 * p, 0, 0, TAU); x.fill(); g.coke('shoe', shoe.x, shoe.y + .1, calm ? 0 : Math.abs(Math.sin(now * 3)) * .25, { turn: .35 }); }]);
    // Caught: they sit it out where it happened, and then they're back at the start.
    L.push([me.y, () => g.person(cast.me, me, { shirt: deep(us), me: me.out <= 0, pose: A && A.over ? 'cheer' : me.out > 0 || S.stun > 0 ? 'sulk' : me.has < 0 && me.joy > 0 ? 'cheer' : undefined, hold: [...(me.has >= 0 ? [S.I[me.has].k] : []), ...(shoe && shoe.at === 'me' ? ['shoe'] : [])], alpha: me.out > 0 ? Math.min(1, me.out * 2.5) : me.safe > 0 && me.has < 0 && !calm ? .55 + .45 * Math.abs(Math.sin(now * 14)) : 1 })]);
    L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    if (me.has >= 0 && me.y < LINE && !calm) { const X = g.X(me.x), Y = g.Y(me.y) + t * (.55 + Math.sin(now * 9) * .08); x.fillStyle = '#FFFAF0'; x.strokeStyle = '#2A1420'; x.lineWidth = t * .06; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y + t * .36); x.lineTo(X + t * .3, Y); x.lineTo(X - t * .3, Y); x.closePath(); x.stroke(); x.fill(); }
    if (shoe && shoe.at === 'air') { const u = Math.min(1, (S.t - shoe.t) / FLY); g.coke('shoe', shoe.from[0] * (1 - u) + shoe.to.x * u, shoe.from[1] * (1 - u) + shoe.to.y * u, 2 - u * .4 + Math.sin(u * Math.PI) * .6, { turn: u * 14 }); }
    g.over(); if (A) g.thumb(A.T);
  } };
}
function react(e, g) {
  if (e.k === 'hit') { g.pop('Bonk!', e.by.x, e.by.y, '#8FC0EE', 1.2); g.spray(e.by.x, e.by.y, 2.4, ['#FFD257', '#FFFAF0'], 16, 3); } if (e.k === 'butt') g.pop('Beeeh!', e.x, e.y, '#FFE0B0', 1.1); if (e.k === 'show') g.pop('Ooooh!', W / 2, 3.2, '#F0D68A', 1.3);
  if (e.k === 'grab') { g.pop('Got one!', e.x, e.y, '#FFF3C9'); g.spray(e.c.x, 1, 1, ['#FFF3C9', '#E61B27'], 10); } if (e.k === 'home') { e.c.from = [e.x, e.y]; g.pop('Yes!', e.x, e.y, '#F0D68A', 1.2); g.spray(e.x, e.y, 2, ['#FFF3C9', '#F0D68A', '#E61B27'], 22, 3.2); }
  if (e.k === 'caught') g.pop('Caught!', e.x, e.y, '#FFB3A6', 1.15); if (e.k === 'tired') g.pop('Phew…', e.by.x, e.by.y, '#DCE3E0', .8); if (e.k === 'tagged') { g.pop(e.saved ? 'Got it back!' : 'Tagged!', e.px, e.py, '#CDE5D3'); g.spray(e.px, e.py, 1.4, ['#CDE5D3', '#FFFAF0'], 12); }
}
// run = { t0, w: times caught, h: Cokes home }.
export function steal(box, run, save, done, me, cast) {
  const n = run.warm ? 3 : run.n % FIELDS.length, K = run.warm ? WARM : FIELDS[n], goal = K.goal || GOAL; run.t0 = run.t0 || Date.now(); run.w = run.w || 0; run.h = run.h || 0; save(); const S = makeSteal(K, run.h), told = {}, had = run.w, keep = () => { run.h = S.home(); run.w = had + S.caught; save(); };
  return arena(box, { S, see: makeSee(K, n, cast), wall: '#13252E', seconds: SECONDS, run, goal, first: run.h, tip: run.h ? '' : 'Tap where to run, or press and drag',
    heard(e, A) {
      react(e, A.stage);
      if (e.k === 'grab') { sfx.play('pop', 4); sfx.buzz(20); if (!run.h && !run.w) A.say('Now bring it home!', 2200); }
      if (e.k === 'home') { keep(); sfx.play('next', e.n); sfx.buzz(30); A.count(e.n); const [x, y] = A.stage.page(e.x, e.y, 2); foam(x, y, e.n === goal); if (e.n === goal - 1) A.say('One more!'); else if (e.n === goal / 2) A.say('Halfway!'); }
      if (e.k === 'caught') { keep(); sfx.play('bad'); sfx.buzz(80); if (e.lost >= 0) A.say('They took it back!'); }
      if (e.k === 'slipper' && !told.shoe) { told.shoe = 1; A.say('A tsinelas! Get it.', 2000); } if (e.k === 'armed') { sfx.play('pop', 6); if (!told.arm) { told.arm = 1; A.say('Get close to one of them, and it flies!', 2400); } } if (e.k === 'throw') sfx.play('whoosh'); if (e.k === 'hit') { sfx.play('bonk'); sfx.buzz(30); }
      if (e.k === 'show') { [0, 260, 620, 1100].forEach((ms, i) => setTimeout(() => { if (!box.isConnected || !box.querySelector('.sh')) return; sfx.play('boom'); if (!calm && !slow()) shell(innerWidth * (.2 + (i * .37) % .65), innerHeight * (.16 + (i % 2) * .08), 40); }, ms)); A.say('Fireworks! They’re not looking. Go!', 2500); }
      if (e.k === 'beast') { sfx.play('horn'); A.say(`Watch out, ${e.by.k === 'pig' ? 'a pig' : 'a goat'} got loose!`, 2200); } if (e.k === 'butt') { sfx.play('bad'); sfx.buzz(60); }
      if (e.k === 'raid') { sfx.play('beep'); A.say('They’re coming for yours!', 2200); }
      if (e.k === 'took') { sfx.play('bad'); A.say('Stop them! Touch them!', 2200); keep(); A.count(run.h); }
      if (e.k === 'lost') { sfx.play('bad'); A.say('They got away with one!', 1900); }
      if (e.k === 'tagged') { keep(); A.count(run.h); sfx.play('stop'); sfx.buzz(20); }
    },
    bot: (o) => helper(S, o),
    finish(s) { keep(); done(run.warm ? 0 : stealPoints(run.h, s), `${run.h},${run.w},${s.toFixed(1)}`, { n: run.h, s }); } });
}
// The game that plays itself, for its card and the top of its page.
export function demo(host, cast, big) {
  const g = makeStage(host, { ...view, across: big ? 7.8 : 7.2, eye: big ? .4 : .37 }); let S, bot, see, wait = 0, owed = 0, n = 0; const fresh = () => { S = makeSteal(FIELDS[n % 3], 2); bot = helper(S, { care: 1.9, nap: .1 }); see = makeSee(FIELDS[n % 3], n % 3, cast()); n++; }; fresh(); for (let i = 0; i < 100; i++) S.step(bot()); S.take(); loadArt();
  return (now, dt) => { g.size(); owed = Math.min(.1, owed + dt); while (owed > 1 / 60) { owed -= 1 / 60; if (!S.done()) S.step(bot()); else if ((wait += 1 / 60) > 1.6) { wait = 0; fresh(); } } S.take().forEach((e) => react(e, g)); g.begin(dt, now); see.draw(g, S, now, dt, null); };
}
