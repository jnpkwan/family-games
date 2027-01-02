// How a kitchen looks. It draws one kitchen onto one canvas from what simmer-sim.js calls a snap (everything there is to see), so the big screen,
// the leader's phone and everybody else's phone all draw the same thing. The pictures come from simmer-art.js.
import { setTimeout } from './pause.js';
import { KNIFE } from './simmer-brief.js';
import { FOOD, COOKED, DISH, MENUS, ON_FLOOR, FOOD as F, fits, stuffOf } from './simmer-rules.js';
import { scenery, stir, hangings, LAMP } from './simmer-scene.js';
import { SCARF, scarf, inner, station, vessel, FOLK, HAT, chefHead, guestHead, folkOf, TRIKE, FLAME, POT, PAN, STYLE, pic } from './simmer-art.js';
const TAU = Math.PI * 2, YS = .88, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,"Segoe UI",Arial,sans-serif';
const WALL = .62, FRONT = .42, UP = 1.05, FOOT = .78; // the wall behind the kitchen, the front of a counter, how much more wall there is when there's room, and the customers in front, in tiles

// SVG to picture, once for every size. While a new one loads there's nothing to draw yet, so everything likely is asked for before a round.
const made = new Map();
function picture(key, box, w, svg) {
  const k = `${key}@${Math.round(w)}`; let s = made.get(k); if (s) return s; const [x, y, a, b] = box, h = w * b / a; s = { ok: false, w, h, c: null }; made.set(k, s); if (made.size > 900) made.delete(made.keys().next().value);
  const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); c.getContext('2d').drawImage(im, 0, 0, w, h); s.c = c; s.ok = true; };
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${a} ${b}" width="${Math.ceil(w)}" height="${Math.ceil(h)}">${typeof svg === 'function' ? svg() : svg}</svg>`)}`; return s;
}
const BODY = (team, i) => `<path d="M-29 56C-32 24-22 6 0 6S32 24 29 56z" fill="#fff"/><path d="M12 8C26 14 31 32 29 56H18C22 34 20 18 12 8z" fill="#DDE3EE"/><path d="M-20 57V26h40v31z" fill="${STYLE[team].front}"/><path d="M-20 50h40v7h-40z" fill="${STYLE[team].low}"/><path d="M-14 26V11M14 26V11" stroke="${STYLE[team].front}" stroke-width="5" stroke-linecap="round"/><path d="M-9 34h18" stroke="${STYLE[team].low}" stroke-width="3.4" stroke-linecap="round"/>${scarf(i)}`;
const CAT = '<path d="M-44-8C-62-20-60-44-46-48" fill="none" stroke="#2F2A3A" stroke-width="9" stroke-linecap="round"/><path d="M-46-6C-46-24-20-26 8-24L34-20 30 8H-40z" fill="#2F2A3A"/><path d="M18-34l2-18 14 11h10l13-11 1 20c4 16-6 26-20 26S14-18 18-34z" fill="#2F2A3A"/><path d="M19-29h39v10H19z" fill="#fff"/><circle cx="31" cy="-24" r="4" fill="#2F2A3A"/><circle cx="48" cy="-24" r="4" fill="#2F2A3A"/><path d="M36-13h6l-3 4z" fill="#FF9AAE"/>', HEART = '<path d="M0 32C-46 2-36-32-14-30-4-29 0-20 0-16 0-20 4-29 14-30 36-32 46 2 0 32z" fill="#F0416B"/>';
const TICK = '<circle r="40" fill="#23A45B"/><path d="M-18 1l13 13 24-27" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', WARN = '<path d="M0-40L44 34H-44z" fill="#E5372B" stroke="#E5372B" stroke-width="12" stroke-linejoin="round"/><path d="M0-16V10" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cy="27" r="7" fill="#fff"/>';
const FLOOR = { tile: [['#F9DDA4', '#F3CD84'], ['#DDCDF9', '#CFBBF4']], tile2: [['#F9DDA6', '#F1C877'], ['#D9C8F8', '#C2A8F0']], steel: [['#E6DCC8', '#DACDB3'], ['#CDC8E0', '#BFB9D6']], road: [['#F0E2C4', '#E6D4AE'], ['#E4DDF2', '#D7CDEB']], deck: [['#D9A262', '#CF9553'], ['#C3A0CF', '#B791C6']] };

// look(id) = { name, head (their cut-out head from bobble.js, or null for one of the cast), me }. zoom = tiles across at the most (phones follow their cook when the kitchen is wider), 0 = always all of it.
export function makeView({ canvas, M, team, look, calm, zoom = 0, me = '', dim = .8 }) {
  const x = canvas.getContext('2d'), S = M.S; let W = 0, H = 0, t = 40, ox = 0, oy = 0, base = null, back = null, foot = FOOT, folks = {}, bits = [], pops = [], puffs = [], time = 0, cam = null, shake = 0; const mem = {}, hot = {};
  const X = (a) => ox + (a + .5) * t, Y = (b) => oy + (b + .5) * t * YS, tall = M.h * YS + WALL;
  function size(w, h, pad = [0, 0, 0, 0]) { // pad = what lies over the edges: top, right, bottom, left
    const k = Math.min(window.devicePixelRatio || 1, 2.5), cw = Math.round(w * k), ch = Math.round(h * k), sig = [cw, ch, ...pad].join(); if (sig === canvas._sig) return; canvas._sig = sig; foot = h < 500 ? 0 : FOOT; canvas.width = W = cw; canvas.height = ch; H = ch; pd = pad.map((n) => n * k); base = back = null;
    const aw = W - pd[1] - pd[3], ah = H - pd[0] - pd[2], fit = Math.min(aw / (M.w + .1), ah / (tall + foot)); t = Math.floor(zoom ? Math.max(fit, Math.min(aw / Math.min(zoom, M.w + .1), ah / Math.min(zoom * .78, tall + foot))) : fit); cam = null; warm();
  }
  // Counters under one another are drawn together, from the top one: nobody can stand behind the lower ones, only beside them.
  const tops = S.map((s) => { let y = s.y; while (S.some((q) => q.x === s.x && q.y === y - 1 && q.moves === s.moves)) y--; return y; });
  let pd = [0, 0, 0, 0];
  // Where the kitchen sits. If it's bigger than the screen, it follows this phone's own cook.
  function place(s, dt) {
    const aw = W - pd[1] - pd[3], ah = H - pd[0] - pd[2], fw = M.w * t, fh = (tall + foot) * t; let cx = pd[3] + (aw - fw) / 2, cy = pd[0] + Math.max(0, ah - fh) * .62 + Math.min(0, ah - fh) / 2; const p = me && s.P.find((q) => q.id === me);
    if (p) { if (fw > aw) cx = clamp(pd[3] + aw / 2 - (p.x + .5) * t, pd[3] + aw - fw, pd[3]); if (fh > ah) cy = clamp(pd[0] + ah / 2 - (p.y * YS + WALL + .5) * t, pd[0] + ah - fh, pd[0]); }
    if (!cam) cam = [cx, cy]; const q = Math.min(1, dt * 7); cam[0] += (cx - cam[0]) * q; cam[1] += (cy - cam[1]) * q; ox = Math.round(cam[0]); oy = Math.round(cam[1] + WALL * t);
  }

  /* ---------- pictures ---------- */
  const food = (code, k = .84) => picture(`f:${code}`, [-50, -50, 100, 100], t * k, () => inner(code)), stat = (s) => picture(`s:${s.t}${s.ing || ''}${team}`, [0, -24, 100, 156], t, () => station(s.t, team, s.t === 'i' ? `<g transform="translate(50 40) scale(1.02)">${inner(s.ing)}</g>` : ''));
  const pot = (s, v) => { const done = v.cook > 0 || v.burnt ? full(v.L, s.in) : v.L.length ? '' : ''; return picture(`v:${s.in}${v.L.join()}|${v.cook > .3 || s.in === 'pot' ? done : ''}|${v.burnt}`, [-55, -50, 124, 100], t * .98, () => vessel(s.in, v.L, v.cook > .3 || s.in === 'pot' ? done : '', v.burnt)); };
  const full = (L, kind) => Object.keys(COOKED).find((c) => COOKED[c].in === kind && COOKED[c].of.length === L.length && fits(L, COOKED[c].of)) || '';
  const put = (s, a, b, w = s.w) => { if (!s.ok) return; const h = w * s.h / s.w; x.drawImage(s.c, a - w / 2, b - h / 2, w, h); };
  // Everything this menu can need, so nothing pops in late.
  function warm() {
    S.forEach((s) => { stat(s); if (s.in) pot(s, { L: [], cook: 0, burnt: 0 }); }); const m = MENUS[M.menu]; stuffOf(M.menu).forEach((f) => { food(f); if (FOOD[f].chop) food(`${f}.`); }); food('x'); food('dirty'); food('p:');
    m.dishes.forEach((d) => { const n = d.parts.length; for (let i = 1; i < 1 << n; i++) food(`p:${d.parts.filter((_, j) => i >> j & 1).join()}`); d.parts.filter((c) => COOKED[c]).forEach((c) => { const C = COOKED[c], s = S.find((q) => q.in === C.in); if (!s) return; food(c); for (let i = 1; i <= C.of.length; i++) pot(s, { L: C.of.slice(0, i), cook: 0, burnt: 0 }); pot(s, { L: C.of, cook: 1, burnt: 0 }); pot(s, { L: C.of, cook: 1, burnt: 1 }); }); });
    [0, 1].forEach((k) => picture(`fl${k}`, [-45, -95, 90, 100], t * .7, () => FLAME(k))); SCARF.forEach((_, i) => body(i)); cat(); heart(); hat(); for (let i = 0; i < FOLK; i++) { head(i); guest(i); } if (M.street.length) trike(); tick(); warn(); ctop();
  }
  const body = (i) => picture(`body${team}${i}`, [-34, 2, 68, 60], t * .68, () => BODY(team, i)), cat = () => picture('cat', [-64, -58, 128, 74], t * 1.15, () => CAT), heart = () => picture('heart', [-40, -40, 80, 80], t * .4, () => HEART), hat = () => picture('hat', [-48, -46, 96, 64], t * .7, () => HAT), FACE = [-92, -134, 184, 226], head = (i) => picture(`head${i}${team}`, FACE, t * 1.07, () => chefHead(i, team)), guest = (i) => picture(`guest${i}`, FACE, t * .96, () => guestHead(i)), trike = () => picture('trike', [-125, -90, 250, 170], t * 3, () => TRIKE), tick = () => picture('tick', [-50, -50, 100, 100], t * .4, () => TICK), warn = () => picture('warn', [-56, -56, 112, 112], t * .5, () => WARN), ctop = () => picture(`ct${team}`, [0, -24, 100, 156], t, () => station('c', team));

  const hung = hangings(M.k, M.w), hang = (p) => picture(`w:${p.id}`, [0, 0, 100, 100], t * 1.15, p.svg);
  /* ---------- the floor, drawn once ---------- */
  const rr = (c, a, b, w, h, r) => { c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + w, b, a + w, b + h, r); c.arcTo(a + w, b + h, a, b + h, r); c.arcTo(a, b + h, a, b, r); c.arcTo(a, b, a + w, b, r); c.closePath(); };
  function ground() {
    const c = document.createElement('canvas'), y = c.getContext('2d'), q = t * YS, rise = Math.round(UP * t), top = WALL * t + rise, [A, B] = FLOOR[M.K.floor][team]; c.width = Math.ceil(M.w * t); c.height = Math.ceil(tall * t) + rise;
    // The wall at the back, with a rail of pans.
    y.fillStyle = STYLE[team].low; y.fillRect(0, 0, c.width, top + q * .2); y.fillStyle = STYLE[team].front; y.fillRect(0, t * .1, c.width, top); y.fillStyle = STYLE[team].line; y.globalAlpha = .28; for (let i = 0; i < M.w * 2; i++) for (let j = 0; j < 6; j++) { rr(y, (i + (j % 2 ? .5 : 0)) * t * .5 + t * .02, t * (.14 + j * .24), t * .46, t * .2, t * .05); y.fill(); } y.globalAlpha = 1; y.fillStyle = STYLE[team].top; y.fillRect(0, 0, c.width, t * .1); y.fillStyle = 'rgba(30,8,20,.14)'; y.fillRect(0, t * .1, c.width, t * .1); hung.forEach((p) => { const s = hang(p); if (s.ok) y.drawImage(s.c, p.x * t - s.w / 2, t * .24); });
    M.floor.forEach(([a, b, k]) => {
      const px = Math.round(a * t), py = Math.round(top + b * q), w = Math.ceil(t) + 1, h = Math.ceil(q) + 1;
      if (k === '=') { y.fillStyle = '#4B5061'; y.fillRect(px, py, w, h); y.fillStyle = '#575D70'; for (let i = 0; i < 4; i++) y.fillRect(px + ((a * 37 + b * 13 + i * 29) % 90) / 100 * t, py + ((a * 17 + i * 41) % 90) / 100 * q, t * .05, t * .04); return; }
      if (M.K.floor === 'deck') { y.fillStyle = A; y.fillRect(px, py, w, h); for (let j = 0; j < 3; j++) { y.fillStyle = (b * 3 + j) % 2 ? B : A; y.fillRect(px, py + h * j / 3, w, h / 3); y.fillStyle = 'rgba(60,25,10,.22)'; y.fillRect(px, py + h * j / 3, w, Math.max(1, t * .022)); if ((a * 2 + b * 3 + j) % 5 === 0) y.fillRect(px + t * .4, py + h * j / 3, Math.max(1, t * .025), h / 3); } return; }
      y.fillStyle = (a + b) % 2 ? A : B; y.fillRect(px, py, w, h);
      if (M.K.floor === 'tile2') { y.fillStyle = (a + b) % 2 ? B : A; y.beginPath(); y.moveTo(px + t / 2, py + q * .32); y.lineTo(px + t * .68, py + q / 2); y.lineTo(px + t / 2, py + q * .68); y.lineTo(px + t * .32, py + q / 2); y.fill(); }
      if (M.K.floor === 'steel') { y.fillStyle = 'rgba(60,50,80,.14)'; [[.14, .16], [.86, .16], [.14, .84], [.86, .84]].forEach(([u, v]) => { y.beginPath(); y.arc(px + t * u, py + q * v, t * .035, 0, TAU); y.fill(); }); }
      if ('<>^v'.includes(k)) { const on = (u, v) => M.belts.some((f) => f[0] === a + u && f[1] === b + v), e = t * .06; y.fillStyle = '#3A4052'; y.fillRect(px, py, w, h); y.fillStyle = '#FFC93C'; if (!on(0, -1)) y.fillRect(px, py, w, e); if (!on(0, 1)) y.fillRect(px, py + q - e, w, e); if (!on(-1, 0)) y.fillRect(px, py, e, h); if (!on(1, 0)) y.fillRect(px + t - e, py, e, h); }
    });
    if (M.street.length) { const a = M.street[0], b = M.street[M.street.length - 1]; y.fillStyle = '#F4F1E8'; y.fillRect(0, top + a * q, c.width, q * .07); y.fillRect(0, top + (b + 1) * q - q * .07, c.width, q * .07); for (let i = 0; i < M.w; i += 1.5) { y.fillStyle = '#FFC93C'; rr(y, (i + .3) * t, top + (b + a + 1) / 2 * q - t * .045, t * .8, t * .09, t * .04); y.fill(); } }
    // Where a block slides, there's a track in the floor.
    if (M.K.go) { const L = S.filter((s) => s.moves), a0 = Math.min(...L.map((s) => s.x)), a1 = Math.max(...L.map((s) => s.x)) + 1 + M.K.go[0], b0 = Math.min(...L.map((s) => s.y)), b1 = Math.max(...L.map((s) => s.y)) + 1 + M.K.go[1]; y.fillStyle = 'rgba(45,25,60,.13)'; rr(y, a0 * t, top + b0 * q, (a1 - a0) * t, (b1 - b0) * q, t * .12); y.fill(); y.strokeStyle = 'rgba(255,255,255,.7)'; y.lineWidth = t * .05; y.setLineDash([t * .2, t * .14]); rr(y, a0 * t + t * .06, top + b0 * q + t * .06, (a1 - a0) * t - t * .12, (b1 - b0) * q - t * .12, t * .1); y.stroke(); y.setLineDash([]); }
    // Light falls from the back wall.
    const g = y.createLinearGradient(0, top, 0, top + q * M.h); g.addColorStop(0, 'rgba(70,25,10,.16)'); g.addColorStop(.22, 'rgba(70,25,10,0)'); y.fillStyle = g; M.floor.forEach(([a, b]) => { if (b < 3) y.fillRect(a * t, top + b * q, t + 1, q + 1); }); return c;
  }

  /* ---------- things that fly about ---------- */
  const puff = (a, b, r, c, up = .5, life = .8) => { if (puffs.length < 90) puffs.push({ x: a + (Math.random() - .5) * .3, y: b, r, c, up, life, age: 0, d: (Math.random() - .5) * .3 }); };
  const spray = (a, b, c, n, power = 2.4) => { if (calm) n = Math.ceil(n / 4); for (let i = 0; i < n && bits.length < 160; i++) { const d = Math.random() * TAU, v = (.3 + Math.random()) * power; bits.push({ x: a, y: b, vx: Math.cos(d) * v, vy: Math.sin(d) * v * .7 - 1.6, r: .03 + Math.random() * .05, life: .35 + Math.random() * .35, c: Array.isArray(c) ? c[i % c.length] : c }); } };
  const pop = (h, a, b, c = '#fff', line = STYLE[team].low, big = 1) => pops.push({ h, x: a, y: b, c, line, big, age: 0 });
  function react(e) {
    const T = STYLE[team]; if (e.k === 'serve' && hot[e.id]) hot[e.id].joy = 1; if (e.k === 'steal') pop('Mine!', e.x, e.y - .9, '#fff', '#2F2A3A', .9); if (e.k === 'shoo') { pop('Shoo!', e.x, e.y - .9, '#fff', T.low, 1.1); spray(e.x, e.y - .2, ['#2F2A3A', '#fff'], 10, 2); } if (e.k === 'trap') { spray(e.x, e.y, ['#CDB8F3', '#fff'], 14, 2.2); puff(e.x, e.y - .2, .3, '#fff', .5, .5); }
    if (e.k === 'chop') spray(e.x, e.y - .35, ['#fff', '#CDEFA8', '#FFD0C0'], 4, 1.3); if (e.k === 'cut' || e.k === 'plate' || e.k === 'clean') spray(e.x, e.y - .4, ['#fff', T.line], 9, 1.7); if (e.k === 'wash') { spray(e.x, e.y - .4, ['#A5DAF7', '#fff'], 5, 1.3); } if (e.k === 'plop') spray(e.x, e.y - .6, ['#8CC5E8', '#fff'], 7, 1.4);
    if (e.k === 'serve') { pop(`+₱${e.n}`, e.x, e.y - .7, '#fff', '#177A41', 1.5); spray(e.x, e.y - .3, ['#FFC93C', '#fff', T.front], 26, 3.4); } if (e.k === 'lost') { shake = .6; } if (e.k === 'mad') pop('Hurry up!', e.x, e.y + .3, '#fff', '#B81E17', 1.1); if (e.k === 'done') { spray(e.x, e.y - .7, '#fff', 6, 1.4); }
    if (e.k === 'smash') { pop('Oops!', e.x, e.y - .5); spray(e.x, e.y, ['#fff', '#D9E0EB'], 16, 2.6); } if (e.k === 'bump') { pop('Beep beep!', e.x, e.y - .9, '#fff', '#B81E17', 1.2); shake = .5; spray(e.x, e.y, '#FFC93C', 12, 3); } if (e.k === 'fire') { shake = .5; spray(e.x, e.y - .4, ['#FF6A1E', '#FFC93C'], 14, 2.4); } if (e.k === 'out') { for (let i = 0; i < 7; i++) puff(e.x, e.y - .3, .22, '#fff', .8, 1); } if (e.k === 'catch') pop('Got it!', e.x, e.y - 1, '#fff', T.low, .8); if (e.k === 'scrape') spray(e.x, e.y - .4, ['#2B1A14', '#6B4A3A'], 5, 1.6);
  }

  /* ---------- the parts ---------- */
  const label = (h, a, b, s, c, line) => { x.font = `800 ${s}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .3; x.strokeStyle = line; x.strokeText(h, a, b); x.fillStyle = c; x.fillText(h, a, b); };
  const bar = (a, b, f, c) => { const w = t * .74, h = t * .15; x.fillStyle = '#2A1B22'; rr(x, a - w / 2 - t * .03, b - h / 2 - t * .03, w + t * .06, h + t * .06, h * .7); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; rr(x, a - w / 2, b - h / 2, w, h, h / 2); x.fill(); x.fillStyle = c; rr(x, a - w / 2, b - h / 2, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); x.fill(); };
  const shade = (a, b, w, h) => { x.fillStyle = 'rgba(60,25,35,.2)'; x.beginPath(); x.ellipse(a, b, w, h, 0, 0, TAU); x.fill(); };
  function drawStation(s, v, n, over) {
    const a = X(s.x + (s.moves ? n.gx : 0)), b = Y(s.y + (s.moves ? n.gy : 0)), y0 = b - t * YS / 2 - t * FRONT, m = mem[s.i] = mem[s.i] || { item: '', at: -9 }; let sp = stat(s); if (!sp.ok) sp = ctop(); // the top is lifted off the floor by the height of its front
    if (sp.ok) x.drawImage(sp.c, Math.round(a - t / 2), Math.round(y0 - t * .24), Math.ceil(t) + 1, sp.h);
    const cy = y0 + t * .43; if (m.item !== v.item) { m.item = v.item; m.at = time; } const pop1 = 1 + Math.max(0, .22 - (time - m.at)) * 1.3;
    if (s.t === 's') {
      const on = v.L && v.L.length && full(v.L, s.in) && !v.burnt; if (on) { x.globalAlpha = .75 + .25 * Math.sin(time * 13 + s.i); x.fillStyle = v.over > .45 ? '#FF4A1E' : '#FF9A2E'; x.beginPath(); x.ellipse(a, cy, t * .36, t * .27, 0, 0, TAU); x.fill(); x.globalAlpha = 1; }
      const jig = on && v.over > .45 && !calm ? Math.sin(time * 50) * t * .018 : 0; put(pot(s, v), a + t * .055 + jig, cy - t * .1, t * .98); if (on && Math.random() < .09) puff(s.x + (s.moves ? n.gx : 0), s.y - .85, .1 + v.cook * .06, v.over > .45 ? '#5B4A4A' : '#fff', .7, 1); if (v.burnt && Math.random() < .12) puff(s.x, s.y - .8, .16, '#3A3032', .8, 1.1);
      if (v.burnt) over.push(() => v.prog && bar(a, cy - t * .62, v.prog, '#fff')); else if (on && v.cook < 1) over.push(() => bar(a, cy - t * .62, v.cook, '#FFC93C')); else if (on) over.push(() => { const w = v.over > .45, k = 1 + .12 * Math.sin(time * (v.over > .75 ? 22 : w ? 14 : 5)); if (!w || Math.sin(time * (v.over > .75 ? 24 : 13)) > -.55) put(w ? warn() : tick(), a, cy - t * .72, t * (w ? .52 : .42) * k); });
    } else if (s.t === 'r') { for (let i = 0; i < Math.min(5, v.n); i++) put(food('p:', .7), a, cy - t * (.12 + i * .075), t * .74); }
    else if (s.t === 'k') { for (let i = 0; i < Math.min(4, v.n); i++) put(food('dirty', .6), a - t * .06, cy - t * (.06 + i * .08), t * .6); if (v.prog) over.push(() => bar(a, cy - t * .6, v.prog, '#6CC7F5')); }
    else if (v.item) { put(food(v.item, v.item[0] === 'p' ? .9 : .84), a - (s.t === 'b' ? t * .07 : 0), cy - t * (v.item[0] === 'p' ? .13 : v.item === 'x' ? .22 : .08), t * (v.item[0] === 'p' ? .9 : .84) * pop1); if (v.prog) over.push(() => bar(a, cy - t * .56, v.prog, '#7BD64B')); }
    if (v.fire > 0) { const k = Math.floor(time * 9 + s.i) % 2, f = picture(`fl${k}`, [-45, -95, 90, 100], t * .7, () => FLAME(k)); [[-.2, .1, .8], [.2, .12, .75], [0, .24, 1]].forEach(([u, w, z], i) => { if (f.ok) { const q = t * .72 * z * (.45 + .55 * v.fire) * (1 + .08 * Math.sin(time * 17 + i * 2)); x.drawImage(f.c, a + u * t - q / 2, cy + w * t - q * 1.1, q, q * 1.1); } }); if (Math.random() < .12) puff(s.x, s.y - .9, .22, '#4A3E40', 1, 1.2); }
    const mark = me ? (n.ring === s.i ? '#fff' : '') : aims[s.i]; if (mark) over.unshift(() => { const g = t * .04 * (1 + Math.sin(time * 7)); x.strokeStyle = mark; x.lineWidth = t * .075; rr(x, a - t / 2 - g, y0 - g, t + g * 2, t * .88 + g * 2, t * .16); x.stroke(); x.strokeStyle = STYLE[team].low; x.lineWidth = t * .03; rr(x, a - t / 2 - g - t * .045, y0 - g - t * .045, t + g * 2 + t * .09, t * .88 + g * 2 + t * .09, t * .19); x.stroke(); });
  }
  const held = (code, a, b, k) => put(food(code, code[0] === 'p' ? .9 : .84), a, b, t * k);
  // Names never lie on top of each other: when cooks stand together, one moves down until it's free. In the first seconds they're bigger, so everybody finds their own.
  let tags = [];
  function drawCook(p, n, over, slot) {
    const L = look(p.id), m = hot[p.id] = hot[p.id] || { x: p.x, y: p.y, step: 0, go: 0, joy: 0 }, moved = Math.hypot(p.x - m.x, p.y - m.y); m.x = p.x; m.y = p.y; m.step += Math.min(moved, .3) * 5.6; m.go += ((moved > .008 ? 1 : 0) - m.go) * .25;
    const a = X(p.x), g = Y(p.y) + t * .2, up = Math.sin(p.dir) < -.45, sx = Math.cos(p.dir), sy = Math.sin(p.dir), k = t * .0094, hop = Math.abs(Math.sin(m.step)) * m.go * t * .05 + (m.joy > 0 && !calm ? Math.abs(Math.sin(m.joy * 9.4)) * t * .34 : 0), scared = !calm && !p.held && n.S.some((s, i) => s.fire > 0 && Math.hypot(S[i].x - p.x, S[i].y - p.y) < 2.6), busy = p.work && !calm ? Math.sin(time * (p.work === 1 ? 30 : 14)) : 0;
    m.joy = Math.max(0, m.joy - .017); shade(a, g, t * .32, t * .12); if (p.id === me) { x.strokeStyle = '#fff'; x.lineWidth = t * .07; x.beginPath(); x.ellipse(a, g, t * .42, t * .19, 0, 0, TAU); x.stroke(); }
    x.save(); x.translate(a, g - hop); if (p.down) x.rotate(1.35 * (sx < 0 ? -1 : 1)); else { x.rotate(sx * m.go * .07 + Math.sin(m.step) * m.go * .04 + (scared ? Math.sin(time * 40) * .05 : 0)); if (!calm) x.scale(1, 1 + Math.sin(time * 3.2 + slot * 2) * .018 * (1 - m.go)); }
    const carry = () => { if (p.held) { const o = p.held[0] === 'p' ? .86 : .8; held(p.held, sx * t * .3, -t * .3 + sy * t * .13, o); } const hx = sx * t * .3, hy = -t * .24 + sy * t * .12, w = p.held ? (p.held[0] === 'p' ? .3 : .22) : .22; [-1, 1].forEach((q) => { x.fillStyle = '#FFE1C4'; x.strokeStyle = 'rgba(120,60,40,.35)'; x.lineWidth = t * .018; x.beginPath(); x.arc(hx * (p.held || p.work ? 1 : .35) + q * w * t, hy + (p.held ? t * .06 : p.work ? busy * q * t * .1 : t * .04 + Math.sin(m.step) * q * m.go * t * .05), t * .072, 0, TAU); x.fill(); x.stroke(); }); };
    if (up) carry(); [-1, 1].forEach((q) => { x.fillStyle = '#2B2230'; x.beginPath(); x.ellipse(q * t * .12 + sx * Math.sin(m.step) * q * m.go * t * .08, -t * .02 - Math.max(0, Math.sin(m.step) * q) * m.go * t * .07, t * .1, t * .065, 0, 0, TAU); x.fill(); });
    const bd = body(slot); if (bd.ok) x.drawImage(bd.c, -bd.w / 2 * .94, -t * .52, bd.w * .94, bd.h * .94);
    const hy = -t * .76, r = t * .33, f = L.head, z = f ? r * 2.5 / (f.y - f.top) : 0, who = folkOf(p.id), nod = p.work ? Math.abs(busy) * t * .015 : 0;
    if (f) x.drawImage(f.c, sx * t * .02 - f.x * z, hy + nod + r * 1.05 - f.y * z, f.size * z, f.size * z);
    else { const h = head(who); if (h.ok) x.drawImage(h.c, -h.w / 2 + sx * t * .03, hy - h.h * .655 + nod, h.w, h.h); } // the cast wears its own hat
    const ht = hat(); if (f && ht.ok) x.drawImage(ht.c, -ht.w * .46 + sx * t * .03, hy - r * 1.08 - ht.h * .74 + nod, ht.w * .92, ht.h * .92);
    if (!up) carry(); x.restore();
    if (p.spray) for (let i = 0; i < 2; i++) puffs.push({ x: p.x + sx * .7, y: p.y - .35 + sy * .6, r: .1 + Math.random() * .14, c: '#fff', up: 0, life: .45, age: 0, d: 0, vx: sx * 4.5 + Math.random() - .5, vy: sy * 4.5 + Math.random() - .5 });
    if (scared && Math.random() < .12) bits.push({ x: p.x + (Math.random() - .5) * .5, y: p.y - 1, vx: (Math.random() - .5) * 2, vy: -1.4, r: .05, life: .45, c: '#9BDDF7' });
    if (p.down || (n.trouble === 'dizzy' && !p.id.startsWith('cpu-'))) over.push(() => { [0, 1, 2].forEach((i) => { const u = time * 6 + i * 2.1; label('✦', a + Math.cos(u) * t * .42, g - t * .75 + Math.sin(u) * t * .13, t * .26, '#FFC93C', '#4A1028'); }); });
    if (p.id === me) over.push(() => { const b = g - hop - t * (1.62 + .05 * Math.sin(time * 5)); x.fillStyle = '#fff'; x.strokeStyle = STYLE[team].low; x.lineWidth = t * .09; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a - t * .15, b - t * .12); x.lineTo(a + t * .15, b - t * .12); x.lineTo(a, b + t * .08); x.closePath(); x.stroke(); x.fill(); });
    else if (L.name) over.push(() => { const s = Math.max(t * .25, 10 * (canvas.width / (canvas.clientWidth || canvas.width))) * (me ? 1 : 1 + .7 * clamp(4.5 - n.t, 0, 1)), nm = L.name.length > 9 ? `${L.name.slice(0, 8)}…` : L.name; x.font = `700 ${s}px ${FONT}`; const w = x.measureText(nm).width + s * .9, b0 = g + t * .17; let low = 0; for (let i = 0; i < 5 && tags.some((q) => Math.abs(q.a - a) < (q.w + w) / 2 && Math.abs(q.b - b0 - low) < s * 1.3); i++) low += s * .7; tags.push({ a, b: b0 + low, w }); m.tag = calm ? low : (m.tag || 0) + (low - (m.tag || 0)) * .25; const b = b0 + m.tag; x.fillStyle = STYLE[team].low; rr(x, a - w / 2, b - s * .66, w, s * 1.32, s * .66); x.fill(); x.fillStyle = SCARF[slot]; x.fillRect(a - w / 2 + s * .5, b + s * .5, w - s, s * .18); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.away ? `${nm} zzz` : nm, a, b + s * .04); });
  }

  /* ---------- the customers. One for every order, in front of where the dishes go out ---------- */
  const doors = S.filter((s) => s.t === 'p'), mid = doors.reduce((a, s) => a + s.x, 0) / (doors.length || 1);
  function line(n, dt, over) {
    if (!foot) return; const L = n.orders, b0 = oy + M.h * YS * t + t * .4, half = (L.length - 1) / 2, m0 = clamp(mid, half * .98 + .1, M.w - 1.1 - half * .98);
    L.forEach((o, i) => { const q = folks[o.id] = folks[o.id] || { x: o.id % 2 ? -2 : M.w + 1, i: (o.id * 7 + M.w) % FOLK, step: 0 }; q.f = o.f; q.to = m0 + (i - half) * .98; q.seen = time; });
    Object.keys(folks).forEach((id) => {
      const q = folks[id], here = q.seen === time; if (!here && !q.bye) { q.bye = time; q.ok = q.f > .03; q.to = q.x + (q.x < M.w / 2 ? -1 : 1) * M.w; } const w = time - (q.bye || time); if (w > 2.4) { delete folks[id]; return; } const go = !q.bye || w > .5 ? clamp(q.to - q.x, -dt * 5, dt * 5) : 0; q.x += go; q.step += Math.abs(go) * 6;
      const late = here && q.f <= .25, a = X(q.x) + (late && !calm ? Math.sin(time * 38 + q.i) * t * .02 : 0), hop = Math.abs(Math.sin(q.step)) * t * .06 + (q.bye && q.ok && w < .5 ? Math.sin(w * TAU) * t * .3 : 0), b = b0 - hop, h = guest(q.i); if (a < -t || a > W + t) return;
      shade(a, b0 + t * .42, t * .3, t * .09); x.fillStyle = ['#3FA37C', '#8E4A78', '#5FB7C9', '#E98C7A', '#F2C14E', '#F0722E', '#C22E6A', '#4E7FD0'][q.i]; x.beginPath(); x.ellipse(a, b + t * .34, t * .27, t * .2, 0, 0, TAU); x.fill(); if (h.ok) x.drawImage(h.c, a - h.w / 2, b - h.h * .68, h.w, h.h);
      if (late) { x.globalAlpha = .3 + .14 * Math.sin(time * 12); x.fillStyle = '#E5372B'; x.beginPath(); x.ellipse(a, b, t * .3, t * .27, 0, 0, TAU); x.fill(); x.globalAlpha = 1; over.push(() => put(warn(), a + t * .3, b - t * .3, t * .3)); } if (q.bye && q.ok) over.push(() => put(heart(), a + t * .28, b - t * (.35 + w * .3), t * .34));
    });
  }

  /* ---------- a picture of the kitchen ---------- */
  let loaded = 0, aims = {};
  function frame(n, dt) {
    time += dt; if (!W) return; place(n, dt); const hy = oy - (WALL + UP) * t, clear = me ? 0 : pd[0] * .5, sig = `${ox},${oy}`, hungUp = hung.every((p) => hang(p).ok); if (!base || (hungUp && !loaded)) { base = ground(); } loaded = hungUp;
    if (!back || back._at !== sig) { back = back || document.createElement('canvas'); back._at = sig; back.width = W; back.height = H; scenery(back.getContext('2d'), { W, H, k: M.k, team, t, hy, ox, oy, M, YS, clear }); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(back, 0, 0); stir(x, { W, H, k: M.k, team, t, hy, time: calm ? 0 : time, sway: n.sway, clear }); if (!me) { aims = {}; n.P.forEach((p, i) => { if (!/^(cpu|bot)-/.test(p.id) && p.verb && p.aim >= 0) aims[p.aim] = SCARF[i % 5]; }); } shake = Math.max(0, shake - dt * 2);
    tags = []; const over = [], sea = M.k === 'deck' && !calm ? n.sway * .012 : 0; if (sea) { x.translate(W / 2, H / 2); x.rotate(sea); x.translate(-W / 2, -H / 2); } if (shake > .02 && !calm) x.translate(Math.sin(time * 70) * shake * t * .1, Math.cos(time * 83) * shake * t * .08);
    x.fillStyle = 'rgba(40,12,5,.28)'; rr(x, ox - t * .1, hy + t * .1, M.w * t + t * .2, (tall + UP) * t, t * .2); x.fill(); x.drawImage(base, ox, Math.round(oy - WALL * t) - Math.round(UP * t));
    M.belts.forEach(([a, b, k]) => { const f = (time * 1.5) % 1, turn = '>v<^'.indexOf(k) * TAU / 4; x.save(); x.beginPath(); if (turn % Math.PI > .1) x.rect(X(a) - t * .4, Y(b) - t * YS / 2, t * .8, t * YS); else x.rect(X(a) - t / 2, Y(b) - t * .4, t, t * .8); x.clip(); x.translate(X(a), Y(b)); x.scale(1, YS); x.rotate(turn); x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = t * .07; x.lineJoin = x.lineCap = 'round'; for (let i = -1; i < 2; i++) { const c = (i + f - .5) * t; x.beginPath(); x.moveTo(c - t * .1, -t * .18); x.lineTo(c + t * .1, 0); x.lineTo(c - t * .1, t * .18); x.stroke(); } x.restore(); });
    M.doors.forEach((D, i) => D.forEach(([a, b]) => { const u = X(a), v = Y(b), c = ['#22C7A9', '#FF6FB0'][i]; x.fillStyle = '#2A1536'; x.beginPath(); x.ellipse(u, v, t * .44, t * .37, 0, 0, TAU); x.fill(); x.strokeStyle = c; x.lineWidth = t * .08; x.stroke(); x.lineWidth = t * .05; x.lineCap = 'round'; for (let j = 0; j < 3; j++) { const q = time * -2.6 + j * TAU / 3; x.globalAlpha = .85; x.beginPath(); for (let z = 0; z <= 8; z++) { const r = t * (.06 + z * .034), h = q + z * .26; x.lineTo(u + Math.cos(h) * r, v + Math.sin(h) * r * .84); } x.stroke(); } x.globalAlpha = 1; }));
    if (n.trouble === 'slick') { x.fillStyle = 'rgba(255,214,90,.5)'; M.floor.forEach(([a, b], i) => { if (i % 3 === 0) { x.beginPath(); x.ellipse(X(a) + Math.sin(i) * t * .2, Y(b), t * (.34 + .1 * Math.sin(i * 7)), t * .2, 0, 0, TAU); x.fill(); } }); x.fillStyle = 'rgba(255,255,255,.65)'; M.floor.forEach(([a, b], i) => { if (i % 3 === 0) { x.beginPath(); x.ellipse(X(a) + Math.sin(i) * t * .2 - t * .1, Y(b) - t * .06, t * .1, t * .035, -.3, 0, TAU); x.fill(); } }); }
    x.fillStyle = 'rgba(70,30,45,.2)'; S.forEach((s) => { if (s.y < M.h - 1) x.fillRect(X(s.x + (s.moves ? n.gx : 0)) - t * .5, Y(s.y + (s.moves ? n.gy : 0)) + t * YS * .5 - 1, t + 1, t * .16); });
    const L = S.map((s) => ({ y: tops[s.i] + (s.moves ? n.gy : 0) + .02, f: () => drawStation(s, n.S[s.i], n, over) })).concat(n.P.map((p, i) => ({ y: p.y + .3, f: () => drawCook(p, n, over, i % 5) })), n.floor.map(([c, a, b]) => ({ y: b, f: () => { shade(X(a), Y(b) + t * .16, t * .2, t * .08); held(c, X(a), Y(b), .52); } })), n.air.map(([c, a, b, far]) => ({ y: b + .5, f: () => { const h = Math.sin(clamp(far / 5.6, 0, 1) * Math.PI) * .75 + .35; shade(X(a), Y(b) + t * .16, t * .16, t * .06); x.save(); x.translate(X(a), Y(b) - h * t); x.rotate(time * 9); held(c, 0, 0, .56); x.restore(); } })));
    if (n.cat) L.push({ y: n.cat[1] + .3, f: () => { const [a, b, s, got] = n.cat, c = cat(), h = Math.abs(Math.sin(time * 13)) * t * .1; shade(X(a), Y(b) + t * .28, t * .4, t * .1); if (!c.ok) return; x.save(); x.translate(X(a), Y(b) + t * .1 - h); x.scale(s, 1); x.drawImage(c.c, -c.w / 2, -c.h * .7); if (got) held(got, t * .5, -t * .02, .46); x.restore(); } });
    if (n.ride) L.push({ y: n.ride[1] + .42, f: () => { const r = trike(), [a, b, s] = n.ride; if (!r.ok) return; x.save(); x.translate(X(a), Y(b) - t * .42 + Math.sin(time * 30) * t * .012); x.scale(s, 1); x.drawImage(r.c, -r.w / 2, -r.h / 2); x.restore(); if (Math.random() < .3) puff(a - s * 1.6, b - .1, .12, '#8A8390', .3, .6); } });
    x.save(); if (n.ride) { x.beginPath(); x.rect(Math.max(0, ox - t * .06), 0, Math.min(W, M.w * t + t * .12), H); x.clip(); } L.sort((a, b) => a.y - b.y).forEach((o) => o.f()); x.restore(); line(n, dt, over);
    if (n.horn && M.street.length && Math.sin(time * 16) > -.2) { const b = (M.street[0] + M.street[M.street.length - 1]) / 2; [0, M.w - 1].forEach((a) => put(warn(), X(a) + (a ? -1 : 1) * t * .1, Y(b), t * .62)); }
    puffs = puffs.filter((q) => (q.age += dt) < q.life); puffs.forEach((q) => { q.y -= q.up * dt; q.x += (q.d + (q.vx || 0)) * dt; q.y += (q.vy || 0) * dt; const f = q.age / q.life; x.globalAlpha = (1 - f) * .7; x.fillStyle = q.c; x.beginPath(); x.arc(X(q.x), Y(q.y), t * q.r * (.6 + f * 1.1), 0, TAU); x.fill(); }); x.globalAlpha = 1;
    bits = bits.filter((q) => (q.life -= dt) > 0); bits.forEach((q) => { q.vy += 6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.fillStyle = q.c; x.beginPath(); x.arc(X(q.x), Y(q.y), Math.max(1, t * q.r), 0, TAU); x.fill(); });
    const out = M.k === 'night' ? clamp(Math.min((n.t % 19) - 12, 19 - (n.t % 19)) * 2, 0, 1) : 0; if (n.trouble === 'dark' || out) dark(n, n.trouble === 'dark' ? .93 : dim * out); if (M.k === 'night') lanterns(); if (n.trouble === 'flare') { x.fillStyle = `rgba(255,96,20,${.13 + .05 * Math.sin(time * 9)})`; x.fillRect(ox, oy - WALL * t, M.w * t, tall * t); }
    over.forEach((f) => f()); n.P.forEach((p, i) => { if (p.tip >= 0 && (me ? p.id === me : !/^(cpu|bot)-/.test(p.id))) arrow(p.tip, n, me ? '#fff' : SCARF[i % 5], me ? 1 : .78); }); pops = pops.filter((q) => (q.age += dt) < 1.25); pops.forEach((q) => { const g = Math.min(1, q.age * 8), s = t * .44 * q.big * (g + Math.sin(g * Math.PI) * .3); x.globalAlpha = Math.min(1, (1.25 - q.age) * 4); label(q.h, clamp(X(q.x), t * 1.2, W - t * 1.2), Y(q.y - q.age * .9), Math.max(1, s), q.c, q.line); }); x.globalAlpha = 1;
  }
  let night = null; function dark(n, deep) {
    const c = night || (night = document.createElement('canvas')), y = c.getContext('2d'), q = 4, w = Math.ceil(W / q), h = Math.ceil(H / q); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, w, h); y.fillStyle = `rgba(22,8,20,${deep})`; y.fillRect(Math.floor((ox - t * .06) / q), Math.floor((oy - (WALL + UP) * t) / q), Math.ceil((M.w + .12) * t / q), Math.ceil((tall + UP) * t / q)); y.globalCompositeOperation = 'destination-out';
    const hole = (a, b, r) => { const g = y.createRadialGradient(a / q, b / q, 0, a / q, b / q, r / q); g.addColorStop(0, '#000'); g.addColorStop(.5, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect((a - r) / q, (b - r) / q, r * 2 / q, r * 2 / q); };
    n.P.forEach((p) => hole(X(p.x), Y(p.y) - t * .4, t * 1.9)); S.forEach((s) => { const v = n.S[s.i]; if (v.fire > 0 || (v.cook > 0 && !v.burnt)) hole(X(s.x), Y(s.y) - t * .4, t * (v.fire > 0 ? 2 : 1.1)); }); if (M.k === 'night') glow.forEach(([a, b]) => hole(X(a), Y(b), t * 1.7)); x.drawImage(c, 0, 0, w * q, h * q);
  }
  // Go there next: an arrow that bounces over a station, or over food on the floor.
  function arrow(tip, n, c, big) {
    const s = S[tip], f = n.floor[tip - ON_FLOOR]; if (!s && !f) return; const a = s ? s.x + (s.moves ? n.gx : 0) : f[1], b = s ? s.y + (s.moves ? n.gy : 0) : f[2], u = t * .3 * big, v = Y(b) - t * (s ? .62 : .3) - (calm ? .1 : Math.abs(Math.sin(time * 4.2)) * .24) * t;
    x.beginPath(); [[0, 0], [-1, -1.05], [-.42, -1.05], [-.42, -2], [.42, -2], [.42, -1.05], [1, -1.05]].forEach(([p, q], i) => x[i ? 'lineTo' : 'moveTo'](X(a) + p * u, v + q * u)); x.closePath(); x.lineJoin = 'round'; x.strokeStyle = STYLE[team].low; x.lineWidth = u * .62; x.stroke(); x.strokeStyle = x.fillStyle = c; x.lineWidth = u * .2; x.stroke(); x.fill();
  }
  // The lanterns over the night market hang above everybody and never go out.
  const glow = [[1.6, 2.6], [M.w - 2.6, 2.6], [1.6, M.h - 2.8], [M.w - 2.6, M.h - 2.8]];
  function lanterns() { glow.forEach(([a, b], i) => { const u = X(a) + Math.sin(time * 1.3 + i * 2) * t * .06, v = Y(b) - t * 1.2; const g = x.createRadialGradient(u, v, 0, u, v, t * .9); g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.fillRect(u - t, v - t, t * 2, t * 2); put(picture('lantern', [15, 0, 70, 92], t * .42, () => LAMP), u, v, t * .42); }); }
  return { size, frame, react, get tile() { return t; }, get ready() { return [...made.values()].every((s) => s.ok); } };
}

/* ---------- the orders, along the top ---------- */
const mini = (svg) => `<svg viewBox="-50 -50 100 100" aria-hidden="true">${svg}</svg>`;
// The ingredients are the biggest thing on it: that's what everybody has to find. A knife on one means chop it, a pot or a pan beside them means cook it.
const FACE = mini('<circle r="46" fill="#E5372B" stroke="#fff" stroke-width="8"/><path d="M-26-20l18 10M26-20L8-10" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="-14" cy="0" r="5.500" fill="#fff"/><circle cx="14" cy="0" r="5.500" fill="#fff"/><path d="M-16 25q16-16 32 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>');
const card = (d) => `<div class="smd">${pic(`p:${d.parts.join()}`)}</div><div class="smn">${d.parts.map((c) => { const C = COOKED[c], L = C ? C.of : [c]; return `<span class="${C ? 'hot' : ''}">${L.map((f) => `<u>${pic(f.replace('.', ''))}${f.includes('.') ? KNIFE : ''}</u>`).join('')}${C ? `<em>${mini(C.in === 'pot' ? POT : PAN)}</em>` : ''}</span>`; }).join('')}</div><i class="smb"></i><b class="smad">${FACE}</b>`;
// most = how many show at a time (a phone has room for three big ones). The rest are a number at the end, and move up when there's room.
export function tickets(box, calm, most = () => 9) {
  // The cards are as big as the rail allows: all of them get smaller together when there are many.
  const E = {}, more = document.createElement('div'); more.className = 'smmore'; more.hidden = true; box.append(more); let had = ''; const fit = () => { const L = [...box.children].filter((e) => !e.matches('[hidden]')), C = getComputedStyle(box), room = box.clientWidth - parseFloat(C.paddingLeft) - parseFloat(C.paddingRight); box.style.setProperty('--k', 1); const big = +C.getPropertyValue('--grow') || 1, w = L.reduce((n, e) => n + e.offsetWidth, 0) + Math.max(0, L.length - 1) * parseFloat(C.columnGap || 0); box.style.setProperty('--k', w ? Math.max(.4, Math.min(big, room / w * .985)).toFixed(3) : 1); }; if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
  return {
    set(all) {
      const top = all.slice(0, most()), off = most() < 9 ? box.querySelectorAll('.gone,.lost').length + Object.keys(E).filter((id) => !top.some((o) => String(o.id) === id)).length : 0, L = top.filter((o, i) => E[o.id] || i < Math.max(1, most() - off)) /* the next card waits until the one that leaves has made room */, rest = all.length - L.length; if (more.hidden !== !rest || (rest && more.textContent !== `+${rest}`)) { more.hidden = !rest; more.textContent = `+${rest}`; had = ''; }
      L.forEach((o) => { let e = E[o.id]; if (!e) { e = E[o.id] = document.createElement('div'); e.className = 'smt'; e.setAttribute('aria-label', DISH[o.d].name); e.innerHTML = card(DISH[o.d]); e._f = -1; box.insertBefore(e, more); } const f = Math.max(0, Math.round(o.f * 50) / 50); if (f !== e._f) { e._f = f; e.style.setProperty('--f', f); e.classList.toggle('mid', f <= .55 && f > .25); e.classList.toggle('late', f <= .25); e.classList.toggle('mad', f <= .04); } });
      Object.keys(E).forEach((id) => { if (L.some((o) => String(o.id) === id)) return; const e = E[id], late = e._f <= .03; delete E[id]; e.classList.add(late ? 'lost' : 'gone'); setTimeout(() => { e.remove(); fit(); }, calm ? 0 : 420); }); const now = L.map((o) => o.id).join(); if (now !== had) { had = now; fit(); }
    }
  };
}
export { F };
