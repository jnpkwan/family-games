// What the three games look like: one canvas with a floor on it, seen from above and a bit from the front, like Haven. The furniture is Haven's
// (gameshow/movers-art.js), the people are everybody's own bobbleheads (people.js), and the Coke is the one from the hunt (draw/coke.js).
import { LOOKS, YS, ZS, sprite, shade } from '../gameshow/movers-art.js';
import { COKES, FAKES, RED, DEEP, wave } from './draw/coke.js';
import { bobs } from './people.js';
import { calm } from './fx.js';
import { R } from './roam.js';
export { YS, ZS, shade, LOOKS };
const TAU = Math.PI * 2, FONT = 'Display, Inter, system-ui, sans-serif', INK = '#2A1420', TALL = 1.62; // how tall somebody is, in tiles
export const HIGH = { can: .62, bottle: .9, pack: .74 }; // how tall each of them stands, in tiles
// A case of cans: a red box with the tops of three of them looking out.
const PACK = [`${[-17, 0, 17].map((a) => `<g transform="translate(${a} -14) scale(.62)">${COKES.can[0]}</g>`).join('')}<path d="M-29-30H29L27 0H-27Z" fill="${RED}"/><path d="M14-30H29L27 0H12Z" fill="${DEEP}"/><g transform="scale(2 1)">${wave(13.8, -19, 9)}</g><path d="M-9-28Q0-36 9-28" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`, 58, 44], ART = { ...FAKES, ...COKES, pack: PACK };
Object.keys(ART).forEach((k) => { if (!HIGH[k]) HIGH[k] = ART[k][2] * .0124; }); // the golden ones and the look-alikes, as big as they'd be next to a can
// A slipper, for throwing.
ART.shoe = ['<path d="M-13-42C-13-52 11-54 13-41C14-30 9-24 10-13C10-3 6 0 0 0C-7 0-10-4-10-13C-10-24-14-30-13-42Z" fill="#2F6FC4"/><path d="M-9-41C-9-48 8-49 9-40C10-30 6-24 6-13C6-6 4-4 0-4C-4-4-6-7-6-13C-6-24-10-32-9-41Z" fill="#8FC0EE"/><path d="M-11-24Q-9-34 0-40Q9-33 10-23" fill="none" stroke="#FFFAF0" stroke-width="5.5" stroke-linecap="round"/>', 28, 52]; HIGH.shoe = .82;
const pics = {}; let asked = null;
// The drawings as pictures. They're in the page itself, so this never waits for the network.
export function loadArt() {
  if (!asked) asked = Promise.all(Object.keys(ART).map((k) => new Promise((ok) => { const [svg, w, h] = ART[k], H = 220, W = Math.round(H * (w + 4) / (h + 4)), im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0, W, H); const g = document.createElement('canvas'), y = g.getContext('2d'); g.width = W; g.height = H; y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#FFF3DC'; y.fillRect(0, 0, W, H); pics[k] = { c, g, w: W, h: H }; ok(); }; im.onerror = ok; im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w / 2 - 2} ${-h - 2} ${w + 4} ${h + 4}" width="${W}" height="${H}">${svg}</svg>`)}`; })));
  return asked;
}

// host = the element it fills. eye = how far down the one it follows stands. w, h = the floor in tiles, back = how much of the wall shows above it, in tiles. across = how many tiles fit from left to right at the most (0: all of it), or a way to work that out from the width and the height.
export function makeStage(host, { w, h, back, across = 0, eye = .42 }) {
  const cv = document.createElement('canvas'); cv.className = 'floor'; host.appendChild(cv); const x = cv.getContext('2d'); let W = 0, H = 0, t = 40, ox = 0, oy = 0, k = 1, cam = null, base = null, bits = [], pops = [], dt = 0, now = 0;
  const X = (a) => ox + a * t, Y = (b, z = 0) => oy + b * YS * t - z * ZS * t;
  function size() {
    const r = host.getBoundingClientRect(); k = Math.min(window.devicePixelRatio || 1, 2.5); const a = Math.max(1, Math.round(host.clientWidth * k)), b = Math.max(1, Math.round((host.clientHeight || r.height) * k)); if (a === W && b === H) return false; cv.width = W = a; cv.height = H = b; base = null; cam = null;
    const all = h * YS + back; t = Math.max(8, Math.floor(across ? W / (typeof across === 'function' ? across(W, H) : across) : Math.min(W / w, H / all))); ox = Math.round((W - w * t) / 2); oy = Math.round(back * t + Math.max(0, (H - all * t) * .42)); return true;
  }
  // When it doesn't fit, it follows somebody.
  function follow(px, py, d) { if (!across) return; const all = (h * YS + back) * t, cx = w * t <= W ? (W - w * t) / 2 : Math.max(W - w * t, Math.min(0, W / 2 - px * t)), cy = Math.max(H - all, Math.min(0, H * eye - (py * YS + back) * t)) + back * t; if (!cam) cam = [cx, cy]; const q = Math.min(1, d * 3); cam[0] += (cx - cam[0]) * q; cam[1] += (cy - cam[1]) * q; [ox, oy] = cam; }
  // draw(c, t) paints everything that stands still, once. Its 0,0 is the corner of the floor.
  function ground(draw) { if (!base) { const c = document.createElement('canvas'), padX = Math.ceil(Math.max(ox, t * 2)), padT = Math.ceil(Math.max(oy, back * t)) + 2, padB = Math.ceil(Math.max(H - oy - h * YS * t, t)) + 2; c.width = Math.ceil(w * t) + padX * 2; c.height = padT + Math.ceil(h * YS * t) + padB; const y = c.getContext('2d'); y.translate(padX, padT); draw(y, t, { l: padX, u: padT, d: padB }); base = { c, padX, padT }; } x.drawImage(base.c, Math.round(ox - base.padX), Math.round(oy - base.padT)); }
  const shadow = (a, b, r, s = .22) => { x.fillStyle = `rgba(20,18,30,${s})`; x.beginPath(); x.ellipse(X(a), Y(b), r * t, r * t * .42, 0, 0, TAU); x.fill(); };
  // One Coke, standing at a, b, z tiles up. size 1 = as it stands on the floor.
  function coke(kind, a, b, z = 0, { s = 1, turn = 0, alpha = 1, at, ghost } = {}) { const p = pics[kind]; if (!p) return; const hh = HIGH[kind] * t * s, ww = hh * p.w / p.h, px = at ? at[0] : X(a), py = at ? at[1] : Y(b, z); x.save(); x.globalAlpha *= alpha; x.translate(px, py); if (turn) { x.translate(0, -hh / 2); x.rotate(turn); x.translate(0, hh / 2); } x.drawImage(ghost ? p.g : p.c, -ww / 2, -hh, ww, hh); x.restore(); }
  function thing(kind, a, b, turn = 0) { const s = sprite(kind, turn, t, INK); shadow(a, b + .06, Math.min(.95, s.c.width / t * .42), .16); x.drawImage(s.c, Math.round(X(a) - s.x), Math.round(Y(b) - s.y)); }
  // Somebody. p = { x, y, vx, vy, dir }, o = { shirt, pose, hold: a list of kinds, me, alpha, tall }
  function person(id, p, o = {}) {
    const v = Math.hypot(p.vx || 0, p.vy || 0), side = Math.cos(p.dir), dir = v > .3 && Math.abs(side) > .38 ? Math.sign(side) : 0, tall = o.tall || TALL, hold = o.hold || [], hh = tall * t; shadow(p.x, p.y + .05, .34 * tall / TALL);
    if (o.me) { x.strokeStyle = '#fff'; x.lineWidth = t * .07; x.beginPath(); x.ellipse(X(p.x), Y(p.y + .05), t * .44, t * .2, 0, 0, TAU); x.stroke(); }
    bobs.draw(x, id, X(p.x), Y(p.y + .1), hh, { t: now, pose: o.pose || (hold.length ? 'lift' : undefined), shirt: o.shirt, rim: o.rim, dir, vx: calm ? 0 : (p.vx || 0) / tall, speed: v > .3 ? v / tall : 0, alpha: o.alpha, held: hold.length ? (c) => { const u = 200 / hh, n = hold.length, gap = Math.min(.46, .8 / Math.max(1, n - 1)); c.scale(u, u); hold.forEach((q, i) => { const e = pics[q]; if (!e) return; const eh = HIGH[q] * t * .9, ew = eh * e.w / e.h; c.save(); c.translate((i - (n - 1) / 2) * gap * t, t * .1); c.rotate((i - (n - 1) / 2) * .09); c.drawImage(e.c, -ew / 2, -eh, ew, eh); c.restore(); }); } : undefined });
  }
  // A pet: it hops along, looking where it's going.
  function pet(kind, p) { const hop = calm ? 0 : Math.abs(Math.sin(now * 9)) * .1, s = sprite(kind, p.vx < 0 ? Math.PI : 0, t, INK); shadow(p.x, p.y + .05, .34); x.drawImage(s.c, Math.round(X(p.x) - s.x), Math.round(Y(p.y, hop) - s.y)); }
  const words = (h2, a, b, z, c, line = INK) => { x.font = `800 ${z}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .3; x.strokeStyle = line; const half = x.measureText(h2).width / 2 + z * .3; a = Math.max(half, Math.min(W - half, a)); x.strokeText(h2, a, b); x.fillStyle = c; x.fillText(h2, a, b); };
  const pop = (text, a, b, c = '#fff', big = 1) => { pops = pops.filter((q) => q.text !== text).slice(-3); pops.push({ text, a, b, c, big, age: 0 }); };
  const spray = (a, b, z, colors, n = 14, power = 2.6) => { if (calm) return; for (let i = 0; i < n && bits.length < 150; i++) { const d = Math.random() * TAU, v = (.35 + Math.random()) * power; bits.push({ a, b, z, u: Math.cos(d) * v, v: Math.sin(d) * v * .5, w: 1.6 + Math.random() * 2.6, r: .035 + Math.random() * .06, l: .4 + Math.random() * .45, c: colors[i % colors.length] }); } };
  function over() {
    bits = bits.filter((q) => (q.l -= dt) > 0); bits.forEach((q) => { q.a += q.u * dt; q.b += q.v * dt; q.z += q.w * dt; q.w -= 9 * dt; x.globalAlpha = Math.min(1, q.l * 3); x.fillStyle = q.c; x.beginPath(); x.arc(X(q.a), Y(q.b, Math.max(0, q.z)), q.r * t, 0, TAU); x.fill(); }); x.globalAlpha = 1;
    pops = pops.filter((q) => (q.age += dt) < 1.1); pops.forEach((q) => { const s = q.age < .16 ? .5 + q.age / .16 * .65 : 1.15 - Math.min(.15, (q.age - .16) * .8); x.globalAlpha = Math.min(1, (1.1 - q.age) * 4); words(q.text, X(q.a), Y(q.b, 2.75 + q.age * .5), t * .5 * q.big * s, q.c); }); x.globalAlpha = 1;
  }
  // Where the thumb is: a ring for whoever drags, a mark on the floor for whoever taps.
  function thumb(T) { if (T.stick) { const [a, b, c, d] = T.stick.map((v) => v * k); x.fillStyle = 'rgba(255,250,240,.2)'; x.strokeStyle = 'rgba(255,250,240,.75)'; x.lineWidth = 2.5 * k; x.beginPath(); x.arc(a, b, 38 * k, 0, TAU); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,250,240,.85)'; x.beginPath(); x.arc(c, d, 17 * k, 0, TAU); x.fill(); } else if (T.want && T.want.go) { const [a, b] = T.want.go, s = .3 + (calm ? 0 : Math.sin(now * 8) * .05); x.strokeStyle = '#fff'; x.lineWidth = t * .07; x.beginPath(); x.ellipse(X(a), Y(b), s * t, s * t * .5, 0, 0, TAU); x.stroke(); } }
  const begin = (d, when) => { dt = d; now = when; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H); };
  // Page pixels to the floor, and back.
  const world = (px, py) => { const r = cv.getBoundingClientRect(); return [((px - r.left) * k - ox) / t, ((py - r.top) * k - oy) / (YS * t)]; }, page = (a, b, z = 0) => { const r = cv.getBoundingClientRect(); return [r.left + X(a) / k, r.top + Y(b, z) / k]; };
  return { cv, x, X, Y, size, follow, ground, shadow, coke, thing, person, pet, words, pop, spray, over, thumb, begin, world, page, get t() { return t; }, get W() { return W; }, get H() { return H; } };
}

// One finger does everything: tap to go somewhere, or press and slide to walk that way. The arrow keys work too.
export function makeThumb(host, stage, F) {
  const T = { want: null, stick: null }, keys = new Set(); let id = null, bx = 0, by = 0, slid = false; const here = (e) => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const go = (e) => { T.want = { go: F.reach(...stage.world(e.clientX, e.clientY)) }; };
  const down = (e, i) => { if (id !== null) return; id = i; slid = false; [bx, by] = here(e); T.stick = null; go(e); };
  const move = (e, i) => { if (i !== id) return; const [a, b] = here(e); let dx = a - bx, dy = b - by, l = Math.hypot(dx, dy); if (!slid && l < 12) return; slid = true; if (l > 46) { bx += dx * (1 - 46 / l); by += dy * (1 - 46 / l); dx = a - bx; dy = b - by; l = 46; } T.stick = [bx, by, a, b]; T.want = { a: Math.atan2(dy, dx), m: Math.min(1, l / 24) }; };
  const up = (i) => { if (i !== id) return; id = null; T.stick = null; if (slid) T.want = null; };
  if (window.PointerEvent) { host.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || e.button > 0) return; e.preventDefault(); try { host.setPointerCapture(e.pointerId); } catch { /* fine */ } down(e, e.pointerId); }); host.addEventListener('pointermove', (e) => move(e, e.pointerId)); ['pointerup', 'pointercancel'].forEach((n) => host.addEventListener(n, (e) => up(e.pointerId))); }
  else ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach((n, k) => host.addEventListener(n, (e) => { if (e.target.closest('button')) return; e.preventDefault(); [...e.changedTouches].forEach((t) => (k === 0 ? down(t, t.identifier) : k === 1 ? move(t, t.identifier) : up(t.identifier))); }, { passive: false }));
  ['touchstart', 'touchmove'].forEach((n) => host.addEventListener(n, (e) => { if (!e.target.closest('button') && e.cancelable) e.preventDefault(); }, { passive: false }));
  const WAY = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }, key = (e) => { const n = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!WAY[n]) return; e.preventDefault(); if (e.type === 'keydown') keys.add(n); else keys.delete(n); let u = 0, v = 0; keys.forEach((q) => { u += WAY[q][0]; v += WAY[q][1]; }); T.want = u || v ? { a: Math.atan2(v, u), m: 1 } : null; };
  const blur = () => { keys.clear(); id = null; T.want = T.stick = null; };
  ['keydown', 'keyup'].forEach((n) => document.addEventListener(n, key)); addEventListener('blur', blur);
  // Once they're there, they stand still.
  T.look = (p) => { if (T.want && T.want.go && id === null && Math.hypot(T.want.go[0] - p.x, T.want.go[1] - p.y) < .06) T.want = null; };
  T.stop = () => { ['keydown', 'keyup'].forEach((n) => document.removeEventListener(n, key)); removeEventListener('blur', blur); }; return T;
}
export { R };
