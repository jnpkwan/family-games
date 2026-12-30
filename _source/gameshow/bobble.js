// The players as bobbleheads: the head cut out of their own selfie (cut.js), with a thick white edge, on a tiny cartoon body in the color of their team.
// One drawing for everything. figure() says where every arm and leg is, and two pens draw it: draw() on a canvas, for games where people run around,
// and svg() for pages. All sizes are in units of a person 200 tall with their feet at 0,0.
import { outline, outlineIn, shirtIn, moveIn } from './cut.js';

export const SHIRTS = ['#E2435C', '#2F74D0', '#19A37A', '#F29F1F', '#8A55D7', '#EE6FA5', '#16A3B8', '#D9622B']; // new ones go at the end: people's selfies carry the number of theirs
// What everybody does while they wait. Everybody has one of their own, until they pick another on their phone. New ones go at the end here too. The movement is in bobble.css, except for LIVE.
export const MOVES = ['wave', 'cheer', 'dance', 'jacks', 'floss', 'run', 'flip', 'rock', 'walk'];
const TAU = Math.PI * 2, EDGE = 7, NECK = -76, HAIR = ['#2A1C18', '#4A2E1F', '#1B1B22', '#6A4227'], SKIN = ['#F0C39C', '#E0A878', '#C98A5B', '#F6D2B4'];
const hash = (t) => [...String(t)].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619)) >>> 0, 2166136261), hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mix = (a, b, k) => { const p = hex(a), q = hex(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
export const shirtOf = (pid) => SHIRTS[hash(pid) % SHIRTS.length];

/* ---------- the pose ---------- */
// pose: stand, walk, carry (something in front), lift (something overhead), push, cheer, trophy, sulk, dance, hope (fingers crossed), down. s = the step (goes up while they walk), t = seconds, dir = 1 to the right, -1 to the left, 0 to the front.
// Hands and feet are [x, y] from the middle of the feet. held = where something in their hands goes.
export function figure(pose, t = 0, s = 0, dir = 0) {
  const w = Math.sin(s), up = Math.abs(Math.cos(s)), f = { y: 0, lean: 0, tilt: 0, nod: 0, foot: [[-13, 0], [13, 0]], hand: [[-33, -40], [33, -40]], squash: 1, held: null, front: true }, breath = Math.sin(t * 2.4);
  const steps = (k = 1) => { f.y = -up * 6 * k; f.lean = dir * .1 * k; if (dir) f.foot = [[-w * 17 * k, -Math.max(0, Math.cos(s)) * 12 * k], [w * 17 * k, -Math.max(0, -Math.cos(s)) * 12 * k]]; else f.foot = [[-13, -Math.max(0, w) * 14 * k], [13, -Math.max(0, -w) * 14 * k]]; };
  if (pose === 'walk') { steps(); f.hand = dir ? [[w * 27, -44 - Math.abs(w) * 6], [-w * 27, -44 - Math.abs(w) * 6]] : [[-32, -42 - w * 7], [32, -42 + w * 7]]; }
  else if (pose === 'carry') { steps(s ? .7 : 0); f.hand = dir ? [[dir * 38, -48], [dir * 44, -58]] : [[-22, -50], [22, -50]]; f.held = [dir * 46, -52]; f.lean = -dir * .07; }
  else if (pose === 'lift') { steps(s ? .7 : 0); f.hand = [[-66, -150], [66, -150]]; f.held = [0, -205]; }
  else if (pose === 'push') { steps(); f.lean = (dir || 1) * .24; f.hand = [[(dir || 1) * 52, -56], [(dir || 1) * 52, -72]]; f.held = [(dir || 1) * 60, -60]; }
  else if (pose === 'cheer') { const j = Math.abs(Math.sin(t * 5.2)); f.y = -j * 24; f.foot = [[-15 - j * 5, 0], [15 + j * 5, 0]]; f.hand = [[-70 + breath * 3, -134 - j * 8], [70 - breath * 3, -134 - j * 8]]; f.tilt = Math.sin(t * 5.2) * .09; }
  else if (pose === 'trophy') { const j = Math.abs(Math.sin(t * 4)); f.y = -j * 10; f.hand = [[-38, -52], [72, -140 - j * 6]]; f.held = [76, -150 - j * 6]; f.tilt = Math.sin(t * 4) * .06 - .05; }
  else if (pose === 'sulk') { f.hand = [[-26, -30], [26, -30]]; f.nod = 7; f.tilt = .13 + Math.sin(t * 1.3) * .05; f.squash = .95; }
  else if (pose === 'dance') { const k = Math.sin(t * 6), j = Math.sin(t * 3); f.y = -Math.abs(k) * 7; f.lean = j * .1; f.hand = j > 0 ? [[-44, -46 + k * 8], [64, -122 + k * 10]] : [[-64, -122 - k * 10], [44, -46 - k * 8]]; f.foot = [[-15, j > .3 ? -8 : 0], [15, j < -.3 ? -8 : 0]]; f.tilt = -j * .14; }
  // (The next ones are only for pages: this is where they begin, bobble.css moves every arm and leg.)
  else if (pose === 'wave') f.hand = [[-33, -40], [66, -128]];
  else if (pose === 'hope') { f.hand = [[-80, -104], [80, -104]]; f.cross = true; } // both hands up, fingers crossed
  else if (pose === 'jacks') f.hand = [[-36, -34], [36, -34]];
  else if (pose === 'floss') f.hand = [[-42, -28], [42, -28]];
  else if (pose === 'run') f.hand = [[-44, -66], [44, -66]];
  else if (pose === 'flip') f.hand = [[-64, -112], [64, -112]];
  else if (pose === 'rock') f.hand = [[-36, -46], [62, -138]];
  else { f.squash = 1 + breath * .012; f.hand = [[-33, -40 + breath], [33, -40 + breath]]; f.tilt = Math.sin(t * 1.7) * .045; }
  return f;
}

// The dance and the walk are the ones from the games themselves, drawn again and again and not moved by bobble.css. Where they are after t seconds: the walk goes to and fro. x = how far to the side, swing = how far the head hangs behind.
const LIVE = ['dance', 'walk'];
function liveFigure(pose, t) { const a = t * TAU / 2.4, go = pose === 'walk'; return { f: figure(pose, t, go ? t * 8.8 : 0, go ? (Math.cos(a) < 0 ? -1 : 1) : 0), x: go ? Math.sin(a) * 34 : 0, swing: go ? Math.sin(a) * .04 : 0 }; }
// e = an svg of theirs that's on the page. Only the places change, so the colors here don't matter.
export function liveStep(e, t) {
  const b = e.firstElementChild, { f, x, swing } = liveFigure(e.dataset.live, t), K = b.children, r = (v) => Math.round(v * 100) / 100; b.setAttribute('transform', `translate(${r(x)} 0)`);
  parts(f, { shirt: '#000000', skin: '#000000', letter: '', edge: EDGE, still: e.dataset.live !== 'walk' }).forEach((p, i) => { const k = K[i + 1]; if (!k) return; if (p.d) { if (k._d !== p.d) k.setAttribute('d', k._d = p.d); } else if (p.k === 'head') k.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${r((p.a + swing) * 360 / TAU)})`); else if (p.k === 'text') { k.setAttribute('x', p.x); k.setAttribute('y', p.y); k.setAttribute('transform', `rotate(${r(p.a * 360 / TAU)} ${p.x} ${p.y})`); } });
}

/* ---------- the head ---------- */
// Without a photo it's a drawn one: a plain face under a cap with their letter on it.
function drawn(x, z, pid, letter, cap, rim) {
  const h = hash(pid), skin = SKIN[h % 4], hair = HAIR[(h >> 3) % 4], u = z / 200, e = (a, b, r, q, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(a * u, b * u, r * u, q * u, 0, 0, TAU); x.fill(); }, line = (c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w * u; x.lineCap = 'round'; x.beginPath(); x.moveTo(p[0] * u, p[1] * u); x.quadraticCurveTo(...p.slice(2).map((v) => v * u)); x.stroke(); };
  const shape = () => { x.beginPath(); x.moveTo(26 * u, 96 * u); x.bezierCurveTo(22 * u, 0, 178 * u, 0, 174 * u, 96 * u); x.bezierCurveTo(196 * u, 96 * u, 196 * u, 134 * u, 172 * u, 134 * u); x.bezierCurveTo(166 * u, 214 * u, 34 * u, 214 * u, 28 * u, 134 * u); x.bezierCurveTo(4 * u, 134 * u, 4 * u, 96 * u, 26 * u, 96 * u); x.closePath(); };
  x.lineJoin = 'round'; shape(); x.strokeStyle = rim; x.lineWidth = 24 * u; x.stroke(); x.fillStyle = skin; x.fill(); x.save(); shape(); x.clip();
  x.fillStyle = hair; x.fillRect(22 * u, 60 * u, 22 * u, 60 * u); x.fillRect(156 * u, 60 * u, 22 * u, 60 * u); e(20, 116, 9, 12, mix(skin, '#8A3B2A', .22)); e(180, 116, 9, 12, mix(skin, '#8A3B2A', .22));
  x.fillStyle = cap; x.fillRect(0, 0, z, 72 * u); e(100, 76, 86, 15, mix(cap, '#000000', .28)); e(100, 69, 80, 12, cap); x.restore();
  x.fillStyle = '#fff'; x.font = `800 ${40 * u}px -apple-system,"Helvetica Neue",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letter, 100 * u, 50 * u);
  [66, 134].forEach((a) => { e(a, 122, 8.5, 11, '#241A1C'); e(a + 3, 118, 3, 3.6, '#fff'); }); line(hair, 6, 52, 101, 66, 94, 79, 101); line(hair, 6, 121, 101, 134, 94, 148, 101); e(50, 146, 12, 8, 'rgba(232,96,84,.32)'); e(150, 146, 12, 8, 'rgba(232,96,84,.32)'); line(mix(skin, '#7A3320', .4), 5, 95, 138, 100, 142, 105, 138); line('#7E2B2B', 6, 78, 156, 100, 178, 122, 156);
}
// Where a photo has no outline (an old one, or no face was found), it becomes an egg around the middle.
const EGG = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, y = Math.sin(a); return [.5 + Math.cos(a) * (.36 - y * .045), .49 + y * .455]; });
const Z = 320, PAD = .07; // the head is drawn once at this size, and that picture is used from then on
// Gives { c: a canvas with the head on it, w, h: its size in units, x, y: where the chin is on it, in units, top: where the hair begins, mid: halfway across, skin }.
function makeHead(pid, letter, img, o, cap = shirtOf(pid), rim = '#fff') {
  const c = document.createElement('canvas'); c.width = c.height = Z; const x = c.getContext('2d'), z = Z * (1 - PAD * 2), d = Z * PAD; let L, chin, skin;
  if (img) {
    L = o ? o.L : EGG; chin = o ? o.chin : [.5, .945]; skin = o ? `rgb(${o.skin})` : SKIN[1]; x.save(); x.lineJoin = 'round'; outline(x, L, z, d, d); x.strokeStyle = x.fillStyle = rim; x.lineWidth = Z * .068; x.stroke(); x.fill(); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(img, d, d, z, z); x.restore();
  } else { x.save(); x.translate(d, d); drawn(x, z, pid, letter, cap, rim); x.restore(); L = [[.05, 0], [.95, .97]]; chin = [.5, .97]; skin = SKIN[hash(pid) % 4]; }
  const ys = L.map((p) => p[1]), xs = L.map((p) => p[0]), tall = Math.max(...ys) - Math.min(...ys), wide = Math.max(...xs) - Math.min(...xs), k = Math.min(122 / tall, 134 / wide) / z * Z; // units for the whole canvas
  return { c, size: k, x: (chin[0] * z + d) / Z * k, y: (Math.max(chin[1], .9) * z + d) / Z * k, top: (Math.min(...ys) * z + d) / Z * k, mid: ((Math.min(...xs) + Math.max(...xs)) / 2 * z + d) / Z * k, skin };
}

/* ---------- bodies, kept as pictures ---------- */
const BOX = 118, KEEP = 16e6, bodies = new Map(); let held = 0; // half the width of the picture, in units, and how many pixels to keep at most
function ink(x, p) {
  if (p.k === 'text') { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.font = '800 23px -apple-system,"Helvetica Neue",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.t, 0, 0); x.restore(); return; }
  if (!p.d) return; const q = new Path2D(p.d); if (p.f) { x.fillStyle = p.f; x.fill(q); } if (p.s) { x.strokeStyle = p.s; x.lineWidth = p.w; x.stroke(q); }
}
const scaleOf = (x, k) => { if (!x.getTransform) return k * (window.devicePixelRatio || 1); const m = x.getTransform(); return Math.hypot(m.a, m.b); }; // pixels for one unit, on this canvas right now
function body(key, k, list) {
  const z = [48, 96, 160, 256, 400, 640].find((v) => v >= BOX * 2 * k * .9) || 900, id = `${key}|${z}`; let c = bodies.get(id); if (c) { bodies.delete(id); bodies.set(id, c); return c; }
  c = document.createElement('canvas'); c.width = c.height = z; const x = c.getContext('2d'), u = z / (BOX * 2); x.setTransform(u, 0, 0, u, BOX * u, BOX * 1.6 * u); x.lineCap = x.lineJoin = 'round'; list.forEach((p) => ink(x, p));
  bodies.set(id, c); held += z * z; while (held > KEEP && bodies.size > 1) { const [old, q] = bodies.entries().next().value; held -= q.width * q.height; q.width = q.height = 0; bodies.delete(old); } return c;
}

/* ---------- everybody's head ---------- */
// url(pid) = the address of their selfie or '', letter(pid) = the first letter of their name, twin(pid) = the player whose usual shirt they wear, changed(pid) = their head is ready, so whoever shows it should look again, live() = there's an svg with data-live now, which needs liveStep() all the time.
export function makeBobbles({ url, letter, changed, twin = (pid) => pid, live }) {
  const heads = {}, moves = {};
  // Always something to draw: the drawn head until the photo is in.
  function head(pid) {
    const u = url(pid) || '', l = letter(pid) || '?', h = heads[pid] || (heads[pid] = {});
    if (h.u !== u || h.l !== l) {
      const again = h.u === u && u && !h.wait; h.u = u; h.l = l; if (again) return h; // only the letter on the shirt
      if (!u || !h.is) { h.img = h.o = null; h.tee = h.move = ''; h.more = {}; h.is = makeHead(pid, l, null); h.src = h.is.c.toDataURL('image/png'); } h.wait = h.busy = !!u;
      if (u) {
        const im = new Image(), go = (o, tee, move) => { if (h.u !== u) return; h.tee = SHIRTS[tee] || ''; h.move = MOVES[move] || ''; h.img = im; h.o = o; h.more = {}; h.is = makeHead(pid, l, im, o); h.wait = false; h.is.c.toBlob((b) => { if (h.u !== u) return; const old = h.blob; h.blob = b ? URL.createObjectURL(b) : ''; h.src = h.blob || h.is.c.toDataURL('image/png'); h.busy = false; if (old) setTimeout(() => URL.revokeObjectURL(old), 5000); if (changed) changed(pid); }, 'image/png'); };
        im.onload = async () => { let o = null, tee = -1, move = -1; try { const b = /^data:/.test(u) ? u : new Uint8Array(await (await fetch(u)).arrayBuffer()); tee = shirtIn(b); move = moveIn(b); o = outlineIn(b); } catch { /* the egg */ } go(o, tee, move); }; im.onerror = () => { h.wait = h.busy = false; if (changed) changed(pid); }; im.src = u;
      }
    }
    return h;
  }
  // The same head for a team: its color on the cap of a drawn one, and another edge than white.
  function dressed(pid, cap, rim) {
    const h = head(pid), a = h.img ? '' : cap || '', b = rim || ''; if (!a && !b) return h.is; const k = `${a}|${b}`; return h.more[k] || (h.more[k] = makeHead(pid, h.l, h.img, h.o, a || undefined, b || undefined));
  }
  // x = the canvas, X and Y = where the feet are, H = how tall in pixels.
  // o: t (seconds), pose, shirt (a color), dir, vx (how fast to the side, in body heights a second: the head swings behind), step (or leave it out and it comes from the speed), speed, alpha, edge (0 = no edge around the body), rim (the color of the edge around head and body, white if left out), held(x, k) draws what they carry, with 0,0 in their hands.
  function draw(x, pid, X, Y, H, o = {}) {
    const m = moves[pid] || (moves[pid] = { a: 0, v: 0, s: 0, t: o.t || 0, vx: 0 }), dt = Math.max(0, Math.min(.05, (o.t || 0) - m.t)), vx = o.vx || 0, speed = o.speed === undefined ? Math.abs(vx) : o.speed; m.t = o.t || 0; m.s += dt * Math.min(18, 7 + speed * 5) * (speed > .05 ? 1 : 0);
    // The head is on a spring. Starting, stopping and turning make it swing.
    m.v += (-(vx - m.vx) * 1.7); m.vx = vx; for (let i = 0; i < 2; i++) { m.v += (-150 * m.a - 6.5 * m.v) * dt / 2; m.a += m.v * dt / 2; } m.a = Math.max(-.5, Math.min(.5, m.a));
    const pose = o.pose || (speed > .05 ? 'walk' : 'stand'), step = o.step === undefined ? (speed > .05 ? m.s : 0) : o.step, turn = Math.sign(o.dir || 0);
    // Twelve drawings make a step, and the body is kept as a picture: twenty people cost next to nothing. Only the head moves all the time.
    const T = Math.round(((o.t || 0) + hash(pid) % 7) * 24) / 24, S = step ? (Math.round(step / TAU * 12) % 12 || 12) / 12 * TAU : 0, f = figure(pose, T, S, turn), k = H / 200, h = dressed(pid, o.shirt, o.rim), shirt = o.shirt || heads[pid].tee || shirtOf(twin(pid));
    x.save(); x.translate(X, Y); x.scale(k, k); if (o.alpha !== undefined) x.globalAlpha *= o.alpha; if (pose === 'down') { x.translate(0, -26); x.rotate(1.45 * (o.dir < 0 ? -1 : 1)); x.translate(0, 60); }
    const look = { shirt, skin: h.skin, letter: heads[pid].l, edge: o.edge === undefined ? EDGE : o.edge, rim: o.rim || '#fff' }, near = ['stand', 'walk', 'carry', 'lift', 'push'].includes(pose);
    // (Standing, the breath is too small to see at this size, so one picture does.)
    const F = near && pose !== 'stand' ? f : pose === 'stand' ? figure('stand', 0, 0, 0) : f, list = parts(F, look); if (near) { const b = body(`${pose}|${turn}|${pose === 'stand' ? 0 : S.toFixed(2)}|${shirt}|${h.skin}|${look.letter}|${look.edge}|${look.rim}`, scaleOf(x, k), list); x.drawImage(b, -BOX, -BOX * 1.6, BOX * 2, BOX * 2); if (pose === 'stand') list.find((p) => p.k === 'head').a = f.tilt; }
    x.lineCap = x.lineJoin = 'round'; list.forEach((p) => {
      if (near && p.k !== 'head' && p.k !== 'held') return;
      if (p.k === 'head') { if (heads[pid].wait && !heads[pid].blob) return; x.save(); x.translate(p.x, p.y); x.rotate(p.a + m.a); x.drawImage(h.c, -h.x, -h.y, h.size, h.size); x.restore(); return; }
      if (p.k === 'held') { if (o.held && f.held) { x.save(); x.translate(p.x, p.y); o.held(x, k); x.restore(); } return; }
      ink(x, p);
    }); x.restore();
  }
  // The same person for a page. pose = one of figure(), or 'move' for the one they picked. cls = the page's own classes. Its movement is in bobble.css.
  function svg(pid, { pose = 'stand', shirt, cls = '' } = {}) {
    if (pose === 'move') pose = moveOf(pid);
    const h = head(pid), is = dressed(pid, shirt), href = is === h.is ? h.src : is.src || (is.src = is.c.toDataURL('image/png')), on = !!live && LIVE.includes(pose), f = on ? liveFigure(pose, 0).f : figure(pose, 0, 0, 0), P = parts(f, { shirt: shirt || h.tee || shirtOf(twin(pid)), skin: is.skin, letter: h.l, edge: EDGE, still: !['jacks', 'run', 'walk'].includes(pose) }), tag = (p) => (p.k === 'head' ? `<g transform="translate(${p.x} ${p.y})"><image class="bobf-h" href="${href}" x="${-is.x}" y="${-is.y}" width="${is.size}" height="${is.size}"/></g>` : p.k === 'held' ? (pose === 'trophy' ? `<g transform="translate(${p.x} ${p.y})">${CUP}</g>` : '') : p.k === 'text' ? `<text x="${p.x}" y="${p.y}" fill="${p.c}" font-size="23" font-weight="800" font-family="-apple-system,Helvetica Neue,Arial,sans-serif" text-anchor="middle" dominant-baseline="central">${p.t.replace(/[<&]/g, '')}</text>` : `<path d="${p.d}" fill="${p.f || 'none'}"${p.s ? ` stroke="${p.s}" stroke-width="${p.w}"` : ''}/>`);
    if (on) live();
    return `<svg class="bobf bobf-${pose}${on ? ' bobf-live' : ''} ${cls}"${on ? ` data-live="${pose}"` : ''} data-n="${hash(twin(pid)) % 997}" viewBox="-100 -212 200 222" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><g class="bobf-b"${h.busy && !h.blob ? ' opacity="0"' : ''}><path d="M-118 -240H118V26H-118Z" fill="#fff" fill-opacity="0"/>${on ? P.map(tag).join('') : limbs(P, tag)}</g></svg>`;
  }
  // The head alone, as the address of a picture, and whether their photo is still on its way.
  // Only the shirt or the move changed (tee = a color, move = a name): no need to cut the head out again.
  const wear = (pid, what) => { const h = head(pid); if (!h.busy) h.u = url(pid) || ''; Object.assign(h, what); if (changed) changed(pid); };
  const moveOf = (pid) => head(pid).move || MOVES[hash(`${twin(pid)}moves`) % MOVES.length];
  const teeOf = (pid) => head(pid).tee || shirtOf(twin(pid)); // the shirt they wear when no team decides
  const src = (pid) => head(pid).src, waiting = (pid) => { const h = head(pid); return h.busy && !h.blob; };
  return { draw, svg, src, teeOf, moveOf, wear, waiting, head: dressed, forget: (pid) => { delete heads[pid]; delete moves[pid]; } };
}
export const CUP = `<g transform="translate(0 -6)"><path d="M-24 -62H24V-46Q24 -20 4 -15V-6H15V4H-15V-6H-4V-15Q-24 -20 -24 -46Z" fill="#FFC93C" stroke="#fff" stroke-width="12"/><path d="M-24 -55H-36Q-37 -33 -19 -31M24 -55H36Q37 -33 19 -31" fill="none" stroke="#F0A21A" stroke-width="6"/><path d="M-24 -62H24V-46Q24 -20 4 -15V-6H15V4H-15V-6H-4V-15Q-24 -20 -24 -46Z" fill="#FFC93C"/><path d="M6 -62H24V-46Q24 -20 4 -15Z" fill="#F0A21A"/><path d="M-15 -55V-42" stroke="#FFF3C9" stroke-width="5"/></g>`;

/* ---------- the body: a list of shapes, back to front ---------- */
// For a page: the shapes of one arm or leg that follow each other go in a group (a0, a1, l0, l1), so bobble.css can move it. The see-through box behind them all keeps Safari from leaving bits of the edge behind when somebody jumps.
const limbs = (P, tag) => { let h = '', at = ''; P.forEach((p) => { const g = p.g || ''; if (g !== at) { h += `${at ? '</g>' : ''}${g ? `<g class="bobf-l bobf-${g}">` : ''}`; at = g; } h += tag(p); }); return h + (at ? '</g>' : ''); };
function parts(f, { shirt, skin, letter, edge, rim = '#fff', still }) {
  const sk = skin.startsWith('#') ? skin : `#${skin.match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('')}`, y = f.y, hip = -36 + y, sh = -70 * f.squash + y, tip = Math.tan(f.lean) * 40, n = (v) => Math.round(v * 10) / 10, dark = mix(shirt, '#1A1030', .24), pants = '#2C3150', L = [], white = [];
  const leg = (i) => { const [a, b] = f.foot[i], q = (i ? 1 : -1) * 10, by = b + Math.min(0, y) * (b < 0 || y > -8 ? .4 : 1) - 6; return { d: `M${q} ${n(hip)}Q${n((q + a) / 2 + (i ? 2 : -2))} ${n((hip + by) / 2)} ${n(a)} ${n(by)}`, a, by }; };
  const arm = (i) => { const k = i ? 1 : -1, x0 = k * 19 + tip, [a, b] = f.hand[i], Y = b + y, long = Math.hypot(a - x0, Y - sh), out = long < 50 ? 12 : 5; return { d: `M${n(x0)} ${n(sh)}Q${n((x0 + a) / 2 + k * out)} ${n((sh + Y) / 2 + (Y < sh ? 8 : 2))} ${n(a)} ${n(Y)}`, a, Y }; };
  const torso = `M${n(-15 + tip)} ${n(sh - 11)}H${n(15 + tip)}Q${n(27 + tip)} ${n(sh - 9)} ${n(26 + tip * .8)} ${n(sh + 10)}L22 ${n(hip - 2)}Q21 ${n(hip + 9)} 10 ${n(hip + 9)}H-10Q-21 ${n(hip + 9)} -22 ${n(hip - 2)}L${n(-26 + tip * .8)} ${n(sh + 10)}Q${n(-27 + tip)} ${n(sh - 9)} ${n(-15 + tip)} ${n(sh - 11)}Z`;
  const shoe = (g) => `M${n(g.a - 9)} ${n(g.by + 3)}Q${n(g.a - 9)} ${n(g.by - 6)} ${n(g.a)} ${n(g.by - 6)}T${n(g.a + 10)} ${n(g.by + 3)}Q${n(g.a)} ${n(g.by + 7)} ${n(g.a - 9)} ${n(g.by + 3)}Z`, ball = (a, b, r) => `M${n(a - r)} ${n(b)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  const legs = [leg(0), leg(1)], arms = [arm(0), arm(1)];
  // Two fingers of a hand, one over the other.
  const fingers = (g, i) => { const k = i ? 1 : -1, p = (x, q) => `${n(g.a + k * x)} ${n(g.Y + q)}`; return [`M${p(5, -8)}Q${p(5, -24)} ${p(-7, -40)}`, `M${p(-5, -8)}Q${p(-3, -26)} ${p(9, -43)}`]; };
  // The edge first, all the way around, so it reads as one sticker.
  if (edge) { legs.forEach((g, i) => { white.push({ g: `l${i}`, d: g.d, s: rim, w: 15 + edge * 2 }, { g: `l${i}`, d: shoe(g), f: rim, s: rim, w: edge * 2 }); }); if (still) white.push({ d: `M-10 ${n(hip)}H10L${n(legs[1].a)} ${n(legs[1].by + 5)}H${n(legs[0].a)}Z`, f: rim }); white.push({ d: torso, f: rim, s: rim, w: edge * 2 }); arms.forEach((g, i) => white.push({ g: `a${i}`, d: g.d, s: rim, w: 14 + edge * 2 }, { g: `a${i}`, d: ball(g.a, g.Y, f.cross ? 13 : 9), f: rim, s: rim, w: edge * 2 }, ...(f.cross ? [{ g: `a${i}`, d: fingers(g, i).join(''), s: rim, w: 12 + edge * 2 }] : []))); }
  legs.forEach((g, i) => { L.push({ g: `l${i}`, d: g.d, s: pants, w: 15 }, { g: `l${i}`, d: shoe(g), f: '#fff', s: '#1C2038', w: 3 }); });
  L.push({ d: torso, f: shirt }, { d: `M${n(8 + tip)} ${n(sh - 11)}H${n(15 + tip)}Q${n(27 + tip)} ${n(sh - 9)} ${n(26 + tip * .8)} ${n(sh + 10)}L22 ${n(hip - 2)}Q21 ${n(hip + 9)} 10 ${n(hip + 9)}H4Q16 ${n((sh + hip) / 2)} ${n(8 + tip)} ${n(sh - 11)}Z`, f: dark }, { k: 'text', x: n(tip * .5 - 1), y: n((sh + hip) / 2 + 7), a: f.lean, t: letter, c: 'rgba(255,255,255,.95)' });
  const line = mix(sk, '#5A2A1A', .3), hands = arms.flatMap((g, i) => [{ g: `a${i}`, d: g.d, s: i ? dark : mix(shirt, '#ffffff', .08), w: 14 }, { g: `a${i}`, d: ball(g.a, g.Y, f.cross ? 13 : 9), f: sk, s: line, w: 1.6 }, ...(f.cross ? [...fingers(g, i).flatMap((d) => [{ g: `a${i}`, d, s: line, w: 13 }, { g: `a${i}`, d, s: sk, w: 10 }]), { g: `a${i}`, d: `M${n(g.a - 9)} ${n(g.Y - 4)}Q${n(g.a)} ${n(g.Y + 5)} ${n(g.a + 9)} ${n(g.Y - 3)}`, s: line, w: 2 }] : [])]);
  L.push({ d: `M${n(-15 + tip)} ${n(sh - 9)}Q${n(tip)} ${n(sh + 9)} ${n(15 + tip)} ${n(sh - 9)}Z`, f: 'rgba(20,10,40,.22)' });
  return [...white, ...L, ...hands, { k: 'head', x: n(tip * 1.25), y: n(NECK * f.squash + y + f.nod), a: f.tilt + f.lean * .4 }, ...(f.held ? [{ k: 'held', x: f.held[0], y: f.held[1] + y }] : [])];
}
