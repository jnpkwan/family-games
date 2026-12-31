// Where's My Coke?: what it looks like, and a round of it. The rules are in find-sim.js.
import { PLACES, makeFind, helper, flash, EVERY } from './find-sim.js';
import { YS, ZS, shade, loadArt, makeStage } from './stage.js';
import { arena } from './arena.js';
import { HUNT } from './content.js';
import { COKES, FAKES } from './draw/coke.js';
import { huntPoints } from './score.js';
import { sfx } from './sound.js';
import { calm, foam, shell, slow } from './fx.js';
const TAU = Math.PI * 2, BACK = 2.1, NIGHT = '9,12,32', near = (W, H) => Math.max(7, 7.6 * W / H); // how many tiles are on the screen, from left to right
export const spriteOf = (k) => { const [art, w, h] = COKES[k]; return `<svg viewBox="${-w / 2 - 2} ${-h - 2} ${w + 4} ${h + 4}" aria-hidden="true">${art}</svg>`; };

/* ---------- the three places, and the practice room ---------- */
const box = (x, a, b, w, h, c, r = 0) => { x.fillStyle = c; x.beginPath(); if (r && x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); };
const planks = (x, t, a, b, c, d, col) => { box(x, a, b, c, d, col); for (let j = 0; j * t * .42 < d; j++) { box(x, a, b + j * t * .42, c, Math.max(1, t * .025), 'rgba(40,20,10,.3)'); for (let i = 0; i * 1.7 * t < c; i++) { const s = (i + (j % 3) * .33) * 1.7 * t; if (s < c) box(x, a + s, b + j * t * .42, Math.max(1, t * .025), Math.min(t * .42, d - j * t * .42), 'rgba(40,20,10,.22)'); } } };
const tiles = (x, t, a, b, c, d, z, one, two) => { const u = z * t, v = z * YS * t; for (let j = 0; j * v < d; j++) for (let i = 0; i * u < c; i++) box(x, a + i * u, b + j * v, Math.min(u, c - i * u) + .6, Math.min(v, d - j * v) + .6, (i + j) & 1 ? one : two); };
const rug = (x, t, a, b, w, h, c) => { box(x, a * t, b * YS * t, w * t, h * YS * t, shade(c, .8), t * .2); box(x, (a + .14) * t, (b + .14) * YS * t, (w - .28) * t, (h - .28) * YS * t, c, t * .14); };
const pane = (x, t, a, w = 1.7) => { box(x, (a - .1) * t, -1.72 * t, (w + .2) * t, 1.34 * t, '#F3E6CE', t * .05); box(x, a * t, -1.62 * t, w * t, 1.14 * t, '#16233F'); box(x, (a + w / 2 - .04) * t, -1.62 * t, .08 * t, 1.14 * t, '#F3E6CE'); box(x, a * t, -1.09 * t, w * t, .07 * t, '#F3E6CE'); };
const wallpaper = (x, t, L, all, u, c) => { box(x, L, -u, all, u, c); x.globalAlpha = .08; for (let a = Math.floor(L / t) * t; a < L + all; a += t * .5) box(x, a, -u, t * .25, u, '#fff'); x.globalAlpha = 1; box(x, L, -.16 * t, all, .16 * t, shade(c, .7)); };
const shadeTop = (x, t, L, all) => { const g = x.createLinearGradient(0, 0, 0, t * .7); g.addColorStop(0, 'rgba(30,16,20,.32)'); g.addColorStop(1, 'rgba(30,16,20,0)'); x.fillStyle = g; x.fillRect(L, 0, all, t * .7); };
const LOOK = {
  room: { wall: '#7A4A5F', tall: 1, side: '#C99A86', ground(x, t, K, p, L, all, end) { wallpaper(x, t, L, all, p.u, '#7A4A5F'); pane(x, t, 2.4); planks(x, t, L, 0, all, end, '#A8693C'); rug(x, t, .9, 2.6, 5.2, 3.2, '#3F6F78'); shadeTop(x, t, L, all); } },
  house: { wall: '#46627E', tall: 1.05, side: '#D9C3A0', ground(x, t, K, p, L, all, end) {
    const m = 6.5 * t, y = 7 * YS * t; wallpaper(x, t, L, all, p.u, '#46627E'); pane(x, t, 1.2); pane(x, t, 9.2, 2);
    planks(x, t, L, 0, m - L, y, '#A8693C'); tiles(x, t, m, 0, L + all - m, y, .75, '#E9DBC3', '#CBB48F'); planks(x, t, L, y, m - L, end - y, '#8A5A48'); tiles(x, t, m, y, L + all - m, end - y, .6, '#9FC0C4', '#C9DEDD');
    rug(x, t, 1.2, 1.5, 4, 3.2, '#B9544A'); rug(x, t, 1.0, 9.6, 3.6, 2.2, '#5E7FA6'); rug(x, t, 9.6, 8.9, 1.7, 1.1, '#E0A64A'); shadeTop(x, t, L, all); } },
  store: { wall: '#5E8578', tall: 1.75, side: '#4C6B78', ground(x, t, K, p, L, all, end) {
    wallpaper(x, t, L, all, p.u, '#5E8578'); box(x, 5.2 * t, -1.86 * t, 4.6 * t, .95 * t, '#C8483E', t * .14); x.fillStyle = '#FFFAF0'; x.font = `800 ${t * .62}px Display, Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GROCERY', 7.5 * t, -1.36 * t);
    tiles(x, t, L, 0, all, end, 1, '#D8D5C6', '#ECE8DA'); [1.6, 4.9, 7.9, 10.8].forEach((y) => box(x, .3 * t, y * YS * t - t * .04, (K.w - .6) * t, t * .08, 'rgba(200,72,62,.35)')); box(x, L, 13.4 * YS * t, all, t * .16, '#C8483E'); shadeTop(x, t, L, all); } },
  street: { wall: '#22343F', tall: .85, side: '#A8573F', ground(x, t, K, p, L, all, end) {
    const sky = x.createLinearGradient(0, -p.u, 0, 0); sky.addColorStop(0, '#0F1C3A'); sky.addColorStop(1, '#3A4668'); x.fillStyle = sky; x.fillRect(L, -p.u, all, p.u);
    for (let i = Math.floor(L / t / 2.3); i * 2.3 * t < L + all; i++) { const a = i * 2.3 * t, h = (1.15 + ((i * 7 + 70) % 3) * .2) * t, c = ['#8C5B4E', '#5F7486', '#A08455', '#6E7F62'][(i + 40) % 4]; box(x, a, -h, 2.2 * t, h, c); x.fillStyle = shade(c, .6); x.beginPath(); x.moveTo(a - t * .1, -h); x.lineTo(a + t * 1.1, -h - t * .55); x.lineTo(a + t * 2.3, -h); x.closePath(); x.fill(); box(x, a + t * .3, -h + t * .28, t * .5, t * .45, '#1B2D48'); box(x, a + t * 1.35, -h + t * .28, t * .5, t * .45, '#1B2D48'); }
    const g = (y0, y1) => { box(x, L, y0, all, y1 - y0, '#5E8A56'); for (let j = 0; y0 + j * t * .5 < y1 - t * .1; j++) for (let i = Math.floor(L / t); i * t < L + all; i++) if ((i * 3 + j * 5 + 90) % 4 === 0) box(x, (i + (j % 2) * .5) * t, y0 + (j * .5 + .12) * t, t * .34, t * .07, 'rgba(220,240,170,.3)', t * .03); }, a = 5.3 * YS * t, b = 13 * YS * t; g(0, a); g(b, end);
    box(x, L, a, all, b - a, '#5A5F6E'); for (let j = 0; a + j * YS * t * .9 < b - t * .5; j++) for (let i = Math.floor(L / t / .9) - 1; i * .9 * t < L + all; i++) if ((i * 3 + j * 5 + 60) % 4 === 0) box(x, (i + (j % 2) * .5) * .9 * t, a + j * YS * .9 * t, .86 * t, .8 * YS * t, 'rgba(255,250,240,.07)', t * .08); for (let i = Math.floor(L / t); i * t < L + all; i += 2) box(x, i * t, 9.05 * YS * t, t, t * .12, '#F0D68A'); box(x, L, a, all, t * .14, '#C9C4B4'); box(x, L, b - t * .14, all, t * .14, '#C9C4B4'); } }
};
// Walls, the shelves of the grocery with everything on them, and the low walls outside.
const GOODS = ['#E8C94A', '#8FAF9A', '#D98C82', '#6F9BC8', '#F0E4CC', '#C8783E', '#9A7FB8'];
function wall(g, K, id, [, cx, cy, w, d], n) {
  const { x, t } = g, { side, tall } = LOOK[id], a = g.X(cx - w / 2), W = w * t, up = tall * ZS * t, y0 = g.Y(cy - d / 2) - up, y1 = g.Y(cy + d / 2), D = d * YS * t, R = (p, q, r, s, c) => { x.fillStyle = c; x.fillRect(p, q, r, s); }; x.fillStyle = 'rgba(20,18,30,.2)'; x.fillRect(a - t * .05, y1 - t * .1, W + t * .1, t * .2); R(a, y0 + D, W, up, side); R(a, y0, W, D, shade(side, 1.28));
  if (id === 'store') for (let r = 0; r < 2; r++) { const h = up * .5, top = y0 + D + r * h; R(a + t * .06, top + t * .05, W - t * .12, h - t * .1, '#22343F'); for (let i = 0; i * .3 < w - .4; i++) { const k = (i * 5 + r * 3 + n * 4 + Math.floor(i / 3)) % 7, q = h - t * (.14 + (k % 3) * .06); R(a + (.12 + i * .3) * t, top + h - t * .05 - q, t * .24, q, GOODS[k]); R(a + (.12 + i * .3) * t, top + h - t * .05 - q * .62, t * .24, q * .26, 'rgba(255,250,240,.55)'); } }
  if (id === 'street') { for (let j = 0; j < 3; j++) for (let i = 0; i * .5 < w; i++) { const s = (i + (j % 2) * .5) * .5; if (s < w - .06) R(a + s * t, y0 + D + j * up / 3, Math.max(1, t * .03), up / 3, 'rgba(40,16,12,.35)'); } for (let j = 1; j < 3; j++) R(a, y0 + D + j * up / 3, W, Math.max(1, t * .03), 'rgba(40,16,12,.35)'); }
  x.strokeStyle = '#2A1420'; x.lineWidth = Math.max(1.2, t * .04); x.strokeRect(a, y0, W, y1 - y0);
}

/* ---------- the dark ---------- */
// It's painted small and drawn big, which makes the edges of the light soft and keeps old phones quick.
function makeDark() {
  const c = document.createElement('canvas'), y = c.getContext('2d'), Q = 6; let ang = -Math.PI / 2, beam = 1;
  const hole = (a, b, r, k, from = 0) => { const g = y.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(from, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; };
  return (g, S, now, dt, deep) => {
    const { me } = S, t = g.t / Q, W = Math.ceil(g.W / Q), H = Math.ceil(g.H / Q), light = flash(S.t); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    let turn = (me.dir - ang) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU; ang += turn * Math.min(1, dt * 9); beam += ((S.out > 0 ? (calm ? .15 : Math.sin(now * 40) > .5 ? .5 : .1) : 1) - beam) * Math.min(1, dt * 14);
    y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, W, H); y.fillStyle = `rgba(${NIGHT},${(deep * (1 - .82 * light)).toFixed(3)})`; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'destination-out';
    const a = g.X(me.x) / Q, b = g.Y(me.y, .7) / Q, r = (1.1 + .75 * beam) * t; hole(a, b, r, .95, .45); y.beginPath(); y.arc(a, b, r, 0, TAU); y.fill();
    const far = 4.6 * t; [.66, .52, .38].forEach((w) => { hole(a, b, far, .62 * beam, .5); y.beginPath(); y.moveTo(a, b); y.arc(a, b, far, ang - w, ang + w); y.closePath(); y.fill(); });
    S.roam.forEach((k) => { if (k.k !== 'kid') return; const p = g.X(k.x) / Q, q = g.Y(k.y, 1.2) / Q, z = (1.05 + (calm ? 0 : Math.sin(now * 23 + k.n * 5) * .07)) * t; hole(p, q, z, .7, .2); y.beginPath(); y.arc(p, q, z, 0, TAU); y.fill(); });
    const { x } = g; x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, W * Q, H * Q);
    const A = g.X(me.x), B = g.Y(me.y, .7), G = x.createRadialGradient(A, B, 0, A, B, 4.6 * g.t); G.addColorStop(0, `rgba(255,214,130,${.2 * beam})`); G.addColorStop(1, 'rgba(255,214,130,0)'); x.fillStyle = G; x.beginPath(); x.moveTo(A, B); x.arc(A, B, 4.6 * g.t, ang - .55, ang + .55); x.closePath(); x.fill();
  };
}
// A sparkler in a kid's hand.
const sparkler = (g, k, now) => { const { x, t } = g, a = g.X(k.x) + t * .36 * (k.vx < 0 ? -1 : 1), b = g.Y(k.y) - t * .95; x.strokeStyle = '#8C8577'; x.lineWidth = t * .04; x.beginPath(); x.moveTo(a - t * .06, b + t * .34); x.lineTo(a, b); x.stroke(); x.strokeStyle = '#FFE7A0'; x.lineWidth = t * .035; x.beginPath(); for (let i = 0; i < 8; i++) { const d = i / 8 * TAU + (calm ? 0 : Math.floor(now * 16) * 1.3), r = t * (.12 + ((i * 7 + (calm ? 0 : Math.floor(now * 16))) % 5) * .035); x.moveTo(a, b); x.lineTo(a + Math.cos(d) * r, b + Math.sin(d) * r); } x.stroke(); x.fillStyle = '#FFFAF0'; x.beginPath(); x.arc(a, b, t * .06, 0, TAU); x.fill(); };

/* ---------- a round of it ---------- */
// cast = { me, shirt, kids: two of the family, of: the shirt of one of them }
export function makeSee(id, cast, deep = .955) {
  const K = PLACES[id], dark = makeDark(); return { view: { w: K.w, h: K.h, back: BACK, across: near, eye: .5 }, draw(g, S, now, dt, A) {
    const { me } = S, t = g.t, x = g.x; g.follow(me.x, me.y, dt); g.ground((c, z, pad) => { const L = -pad.l; LOOK[id].ground(c, z, K, pad, L, K.w * z + pad.l * 2, K.h * YS * z + pad.d); });
    const L = K.things.map((q, n) => (q[0] === 'wall' ? [q[2] + q[4] / 2, () => wall(g, K, id, q, n)] : [q[2], () => g.thing(q[0], q[1], q[2])]));
    S.I.forEach((c) => { if (!c.got) L.push([c.y, () => { g.shadow(c.x, c.y, .22); g.coke(c.k, c.x, c.y + .05, 0, { s: 1.16 }); }]); });
    S.fakes.forEach((c) => { const u = c.got ? (S.t - (c.when || -9)) / .5 : 0; if (u < 1) L.push([c.y, () => { g.shadow(c.x, c.y, .22, .22 * (1 - u)); g.coke(c.k, c.x, c.y + .05, u * .5, { s: 1.16, alpha: 1 - u }); }]); });
    S.roam.forEach((r) => L.push([r.y, () => { if (r.k !== 'kid') { g.pet(r.k, r); return; } g.person(cast.kids[r.n], { ...r, dir: Math.atan2(r.vy, r.vx) }, { tall: 1.3, shirt: cast.of(cast.kids[r.n]) }); sparkler(g, r, now); }]));
    const got = S.last && S.t - S.last.t < .75; L.push([me.y, () => g.person(cast.me, me, { shirt: cast.shirt, me: 1, pose: got ? undefined : A && A.over ? 'cheer' : me.stun > 0 ? 'sulk' : undefined, hold: got ? [S.last.k] : [] })]);
    L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); if (A && A.over) S.lit = Math.min(1, (S.lit || 0) + dt * 1.6); dark(g, S, now, dt, deep * (1 - (S.lit || 0)));
    // Stuck: one of them shines through the dark, and an arrow points the way.
    if (S.hint >= 0 && !(A && A.over)) { const c = S.I[S.hint], a = g.X(c.x), b = g.Y(c.y, .45), d = Math.atan2(b - g.Y(me.y, .7), a - g.X(me.x)), m = Math.hypot(b - g.Y(me.y, .7), a - g.X(me.x)); [0, .5].forEach((o) => { const u = calm ? .6 : (now * .8 + o) % 1; x.globalAlpha = 1 - u * .8; x.strokeStyle = '#F0D68A'; x.lineWidth = t * .1; x.beginPath(); x.arc(a, b, t * (.3 + u * .7), 0, TAU); x.stroke(); }); x.globalAlpha = 1;
      if (m > t * 2) { const r = t * (1.45 + (calm ? 0 : Math.sin(now * 7) * .1)); x.save(); x.translate(g.X(me.x) + Math.cos(d) * r, g.Y(me.y, .7) + Math.sin(d) * r); x.rotate(d); x.fillStyle = '#F0B93A'; x.strokeStyle = '#2A1420'; x.lineWidth = t * .07; x.lineJoin = 'round'; x.beginPath(); x.moveTo(t * .42, 0); x.lineTo(0, -t * .32); x.lineTo(0, -t * .13); x.lineTo(-t * .3, -t * .13); x.lineTo(-t * .3, t * .13); x.lineTo(0, t * .13); x.lineTo(0, t * .32); x.closePath(); x.stroke(); x.fill(); x.restore(); } }
    g.over(); if (A) g.thumb(A.T);
  } };
}
function react(e, g, S) {
  if (e.k === 'got') { S.last = { k: e.c.k, t: S.t }; g.spray(e.c.x, e.c.y, .6, e.c.gold ? ['#FFC93C', '#FFF3C9', '#F0D68A'] : ['#FFF3C9', '#F0D68A', '#E61B27'], e.c.gold ? 34 : 16, 3); if (e.c.gold) g.pop('The golden one!', e.x, e.y - 1, '#F0D68A', 1.1); }
  if (e.k === 'fake') g.pop('Nope!', e.x, e.y, '#FFB3A6'); if (e.k === 'bump') g.pop(e.who.k === 'kid' ? 'Boo!' : 'Eek!', e.x, e.y, '#FFE0B0');
}
// run = { t0, w: seconds for wrong ones, f: which ones are found }.
export function hunt(box, run, save, done, me, cast) {
  const map = run.warm ? HUNT.warm : HUNT.maps[run.n], K = PLACES[map.id], all = K.coke.length; run.t0 = run.t0 || Date.now(); run.w = run.w || 0; run.f = (run.f || []).filter((i) => i >= 0 && i < all); save(); const S = makeFind(K, run.f); let show = 0;
  return arena(box, { S, see: makeSee(map.id, cast), wall: '#0D1A22', seconds: HUNT.seconds, plus: () => run.w, run, goal: all, first: run.f.length, tip: run.f.length ? '' : 'Tap where to walk, or press and drag',
    tick(A) { const n = Math.floor((S.t + EVERY - 1.2) / EVERY); if (n !== show) { show = n; sfx.play('boom'); if (!slow() && !calm) shell(innerWidth * (.2 + (n * .37) % .6), innerHeight * .2, 34); if (n === 1 && !run.f.length) A.say('Look around, quick!'); } },
    heard(e, A) {
      react(e, A.stage, S); if (e.k === 'got') { run.f = S.found(); save(); sfx.play('pop', e.n); sfx.buzz(e.c.gold ? 80 : 25); A.count(e.n); if (e.c.gold || e.n === all) { const [x, y] = A.stage.page(e.c.x, e.c.y, 1); foam(x, y, true); } if (e.c.gold) setTimeout(() => sfx.play('best'), 150); if (e.n === all) A.say('All of them!'); else if (e.n === all - 1) A.say('One more!'); else if (e.n === all / 2) A.say('Halfway!'); }
      if (e.k === 'fake') { run.w += HUNT.wrong; save(); sfx.play('bad'); sfx.buzz(60); A.say(`${FAKES[e.c.k][3]} −${HUNT.wrong} seconds`, 1900); }
      if (e.k === 'bump') { sfx.play('bad'); sfx.buzz(40); } if (e.k === 'hint') { sfx.play('sparkle'); A.say('Stuck? Follow the arrow.', 2400); }
    },
    bot: (o) => helper(S, o),
    finish(s) { const f = S.found(), gold = f.some((i) => S.I[i].gold), red = f.length - (gold ? 1 : 0); done(run.warm ? 0 : huntPoints(red, gold, s, map), `${red},${gold ? 1 : 0},${s.toFixed(1)}`, { red, gold, s }); } });
}
// The game that plays itself, for its card and the top of its page.
export function demo(host, cast, big) {
  const g = makeStage(host, { w: PLACES.house.w, h: PLACES.house.h, back: BACK, across: big ? 7.4 : 7, eye: big ? .4 : .37 }), K = PLACES.house; let S, bot, see, wait = 0, owed = 0; const fresh = () => { S = makeFind(K); bot = helper(S, { think: .35 }); see = makeSee('house', cast(), .9); }; fresh(); for (let i = 0; i < 60 * 2; i++) S.step(bot()); S.take(); loadArt();
  return (now, dt) => { g.size(); owed = Math.min(.1, owed + dt); while (owed > 1 / 60) { owed -= 1 / 60; if (!S.done()) S.step(bot(), 1e9); else if ((wait += 1 / 60) > 1.6) { wait = 0; fresh(); } } S.take().forEach((e) => react(e, g, S)); g.begin(dt, now); see.draw(g, S, now, dt, null); };
}
