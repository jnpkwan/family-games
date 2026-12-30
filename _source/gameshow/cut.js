// Cuts the head out of a selfie, on the phone that took it: finds the face, traces the jaw, tells hair from background, and gives back an outline.
// The outline travels inside the JPEG itself (a comment, which every browser skips), so a photo is still one picture and nothing else had to change.
import { makeNet } from './nets.js';

const N = 256, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const paper = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
let nets = null;
// where = the folder with the three nets. Safe to call early, so they're here by the time the photo is.
export function getReady(where) {
  if (!nets) { nets = Promise.all(['find', 'face', 'person'].map(async (n) => { const r = await fetch(`${where}${n}.bin`); if (!r.ok) throw new Error(`${n}: ${r.status}`); return makeNet(await r.arrayBuffer()); })); nets.catch(() => { nets = null; }); }
  return nets;
}

// A square piece of the picture, turned by a, as n x n. Outside the picture its edges go on, which fools the nets least. at() takes a point of the piece back to the picture, to() the other way.
function piece(img, [cx, cy], s, a, n, bare) {
  const [c, x] = paper(n), k = n / s, co = Math.cos(a), si = Math.sin(a), W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, B = s * 2; x.imageSmoothingQuality = 'high';
  x.setTransform(co * k, -si * k, si * k, co * k, n / 2 - k * (co * cx + si * cy), n / 2 - k * (-si * cx + co * cy));
  if (!bare) [[0, 0, 1, 1, -B, -B, B, B], [W - 1, 0, 1, 1, W, -B, B, B], [0, H - 1, 1, 1, -B, H, B, B], [W - 1, H - 1, 1, 1, W, H, B, B], [0, 0, W, 1, 0, -B, W, B + 1], [0, H - 1, W, 1, 0, H - 1, W, B], [0, 0, 1, H, -B, 0, B + 1, H], [W - 1, 0, 1, H, W - 1, 0, B, H]].forEach((r) => x.drawImage(img, ...r));
  x.drawImage(img, 0, 0);
  return { c, x, at: (u, v) => { const p = (u - n / 2) / k, q = (v - n / 2) / k; return [cx + co * p - si * q, cy + si * p + co * q]; }, to: (X, Y) => { const p = X - cx, q = Y - cy; return [n / 2 + k * (co * p + si * q), n / 2 + k * (-si * p + co * q)]; } };
}
const dots = (P, n) => P.x.getImageData(0, 0, n, n).data;
const numbers = (d, gain, from, to) => { const f = new Float32Array(d.length / 4 * 3), k = (to - from) / 255; for (let i = 0, o = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) f[o++] = from + Math.min(255, d[i + c] * gain) * k; return f; };
// How bright the brightest few are.
const top = (d, part) => { const H = new Uint32Array(256), n = d.length / 4; for (let i = 0; i < d.length; i += 4) H[Math.max(d[i], d[i + 1], d[i + 2])]++; let k = n * part, v = 255; while (v > 0 && (k -= H[v]) > 0) v--; return Math.max(1, v); };

// The same question about the mirror image, and the average of both answers: steadier than one look.
async function twice(net, a) {
  const b = new Float32Array(a.length); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 3; c++) b[(y * N + x) * 3 + c] = a[(y * N + N - 1 - x) * 3 + c];
  const [p] = await net(a), [q] = await net(b); return p.map((v, i) => (v + q[i - i % N + N - 1 - i % N]) / 2);
}

let ANCHORS = null;
async function find(net, img, W, H, gain) {
  if (!ANCHORS) { ANCHORS = []; [[16, 2], [8, 6]].forEach(([s, n]) => { for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) for (let i = 0; i < n; i++) ANCHORS.push([(x + .5) / s, (y + .5) / s]); }); }
  const L = Math.max(W, H), looks = [[W / 2, H / 2, L], [W / 2, H / 2, L * 1.6], [W / 2, H * .42, Math.min(W, H) * .7]]; let best = null;
  for (const [cx, cy, s] of looks) {
    const [box, sure] = await net(numbers(dots(piece(img, [cx, cy], s, 0, 128), 128), gain, -1, 1));
    for (let i = 0; i < 896; i++) {
      if (sure[i] < .3) continue; const b = (k) => box[i * 16 + k] / 128, X = (k) => (b(k) + ANCHORS[i][0] - .5) * s + cx, Y = (k) => (b(k) + ANCHORS[i][1] - .5) * s + cy, w = b(2) * s, x = X(0), y = Y(1);
      const q = (1 / (1 + Math.exp(-sure[i]))) * w * (1 - .5 * Math.hypot(x - W / 2, y - H / 2) / L); // the biggest one near the middle: whoever holds the phone
      if (!best || q > best.q) best = { q, x, y, w, a: Math.atan2(Y(7) - Y(5), X(6) - X(4)) };
    }
    if (best) return best;
  }
  return null;
}

/* ---------- shapes. m = N x N numbers from 0 to 1 ---------- */
function blur(m, r) {
  const g = Array.from({ length: r * 2 + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (r * r / 2.6))), s = g.reduce((a, b) => a + b), pass = (a, dx, dy) => { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (let k = -r; k <= r; k++) v += g[k + r] * a[clamp(y + k * dy, 0, N - 1) * N + clamp(x + k * dx, 0, N - 1)]; o[y * N + x] = v / s; } return o; };
  return pass(pass(m, 1, 0), 0, 1);
}
// Everything in one piece with the dot at x, y, holes filled.
function whole(m, x, y) {
  const flood = (seeds, ok) => { const on = new Uint8Array(N * N), Q = []; const add = (i) => { if (!on[i] && ok(i)) { on[i] = 1; Q.push(i); } }; seeds.forEach(add); while (Q.length) { const i = Q.pop(), a = i % N; if (a) add(i - 1); if (a < N - 1) add(i + 1); if (i >= N) add(i - N); if (i < N * N - N) add(i + N); } return on; };
  const one = flood([Math.round(y) * N + Math.round(x)], (i) => m[i] >= .5), rim = []; for (let i = 0; i < N; i++) rim.push(i, N * N - 1 - i, i * N, i * N + N - 1);
  const out = flood(rim, (i) => !one[i]); return Float32Array.from(out, (v) => 1 - v);
}
// Once around the edge, between the dots.
function trace(m) {
  const v = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : m[y * N + x]), next = {}, mid = (a, b) => (Math.abs(a - b) < 1e-6 ? .5 : (.5 - a) / (b - a));
  for (let y = -1; y < N; y++) for (let x = -1; x < N; x++) {
    const a = v(x, y), b = v(x + 1, y), c = v(x + 1, y + 1), d = v(x, y + 1), k = (a >= .5) | (b >= .5) << 1 | (c >= .5) << 2 | (d >= .5) << 3; if (!k || k === 15) continue;
    const T = [`h${x},${y}`, x + mid(a, b), y], R = [`v${x + 1},${y}`, x + 1, y + mid(b, c)], B = [`h${x},${y + 1}`, x + mid(d, c), y + 1], L = [`v${x},${y}`, x, y + mid(a, d)];
    ({ 1: [[L, T]], 2: [[T, R]], 3: [[L, R]], 4: [[R, B]], 5: [[L, T], [R, B]], 6: [[T, B]], 7: [[L, B]], 8: [[B, L]], 9: [[B, T]], 10: [[T, R], [B, L]], 11: [[B, R]], 12: [[R, L]], 13: [[R, T]], 14: [[T, L]] })[k].forEach(([p, q]) => { next[p[0]] = { x: p[1], y: p[2], to: q[0] }; });
  }
  let best = []; const seen = new Set(); Object.keys(next).forEach((k) => { if (seen.has(k)) return; const L = []; let i = k; while (next[i] && !seen.has(i)) { seen.add(i); L.push([next[i].x, next[i].y]); i = next[i].to; } if (L.length > best.length) best = L; }); return best;
}
// The same line in n even steps.
function even(L, n) {
  const at = [0]; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; at.push(at[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); const all = at[L.length], out = [];
  for (let i = 0, k = 0; i < n; i++) { const d = all * i / n; while (at[k + 1] < d) k++; const p = L[k], q = L[(k + 1) % L.length], u = (d - at[k]) / (at[k + 1] - at[k] || 1); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } return out;
}

// Q = the points of the face in the piece. Leaves the head: down to the jaw, and hair as far as the chin.
function head(person, Q, hd, lift) {
  const oval = OVAL.map((i) => Q[i]), chin = Q[152], brow = Q[10], l = Q[234][0], r = Q[454][0], fw = Math.max(r - l, (chin[1] - brow[1]) * .62), fh = chin[1] - brow[1], cx = (l + r) / 2, nose = Q[2][1], eye = (Q[33][1] + Q[263][1]) / 2, m = new Float32Array(N * N), on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && person[Math.round(y) * N + Math.round(x)] > .5;
  const [c, x] = paper(N); x.fillStyle = '#fff'; x.beginPath(); oval.forEach((p) => x.lineTo(p[0], p[1])); x.fill(); x.lineWidth = fh * .035; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.stroke(); const face = dots({ x }, N);
  // How far the hair goes to each side, above the ears. Somebody's head behind this one makes one side much wider than the other.
  const reach = [-1, 1].map((k) => { const from = k < 0 ? l : r, L = []; for (let y = brow[1]; y < nose; y += 3) { let d = 0; while (d < fw && on(from + k * d, y)) d++; L.push(d); } L.sort((a, b) => a - b); return L[L.length * .6 | 0] || 0; });
  // Long hair on this side? Follow a strip just outside the face, from the eyes to the chin. An ear means no. A sudden change of color is a collar or a neck.
  const cheek = [205, 425].map((i) => (clamp(Math.round(Q[i][1]), 0, N - 1) * N + clamp(Math.round(Q[i][0]), 0, N - 1))), color = (L) => [0, 1, 2].map((c) => L.map((i) => Math.min(255, hd[i * 4 + c] * lift)).sort((a, b) => a - b)[L.length >> 1]), apart = (a, b) => Math.hypot(...a.map((v, c) => Math.log((v + 14) / (b[c] + 14))));
  const skin = color(cheek.flatMap((i) => [i, i - 3, i + 3, i - 3 * N, i + 3 * N, i - 6 * N])), step = fh * .09;
  const long = [-1, 1].map((k) => {
    const X = (k < 0 ? l : r) + k * fw * .02, band = (y) => { const L = []; for (let v = Math.round(y); v < y + step; v++) for (let d = 0; d < fw * .13; d++) if (on(X + k * d, v)) L.push(clamp(v, 0, N - 1) * N + clamp(Math.round(X + k * d), 0, N - 1)); return L.length > step * fw * .13 * .7 ? color(L) : null; };
    const L = []; for (let y = eye; y < chin[1] - step * 2.2; y += step) L.push(band(y));
    return L.every((c, i) => c && (i > 3 || apart(c, skin) > .45) && (!i || apart(c, L[i - 1]) < (i > 3 ? .85 : .62)));
  });
  const turned = clamp(((Q[1][0] - l) / (r - l || 1) - .5) * 2, -1, 1), most = [0, 1].map((i) => fw * .16 + reach[1 - i] * 1.45 + Math.max(0, i ? -turned : turned) * fw * .75), roof = brow[1] - fh * .62;
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) {
    const i = y * N + X; if (face[i * 4] > 127) { m[i] = 1; continue; } if (y > chin[1] + fh * .03) continue;
    const k = X < cx ? 0 : 1, out = k ? X - r : l - X, u = Math.abs(X - cx) / fw; let v = person[i];
    if (out > most[k] || (y > nose && out > reach[k] + fw * (long[k] ? .14 : .04))) continue; if (y < roof) v *= 1 - clamp((roof - y) / (fh * .3), 0, 1); if (y > eye) { const low = long[k] ? chin[1] + fh * .03 - fh * .3 * Math.max(0, u - .45) ** 2 * 4 : nose + fh * .06 - Math.max(0, out) * 1.1; v *= clamp((low - y) / 3 + .5, 0, 1); }
    m[i] = v;
  }
  let s = blur(m, 4); for (let i = 0; i < s.length; i++) s[i] = clamp((s[i] - .5) * 3 + .5, 0, 1); const mid = [0, 1].map((k) => clamp(Math.round(oval.reduce((a, p) => a + p[k], 0) / oval.length), 2, N - 3));
  // Take off what's thinner than a thumb: wisps, a finger, a bit of somebody else.
  const cutoff = (a, r, t) => { const b = blur(a, r); for (let i = 0; i < b.length; i++) b[i] = b[i] >= t ? 1 : 0; return b; };
  s = whole(s, ...mid); { const o = cutoff(cutoff(s, 10, .8), 10, .24); for (let i = 0; i < s.length; i++) s[i] = face[i * 4] > 127 ? 1 : Math.min(s[i], o[i]); } s = whole(s, ...mid); s = blur(s, 6); s = whole(s, ...mid); s = blur(s, 5); const T = trace(s); if (T.length < 40) return null; return { L: even(T, 72), long, chin, fh, fw, cx, m: s };
}

/* ---------- inside the JPEG ---------- */
const TAG = 'bob1', b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const bytes = (d) => { const b = atob(d.slice(d.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
// o = { L: the outline, 0 to 1, skin: [r, g, b], chin: [x, y] }
export function tuck(jpeg, o) {
  const u = bytes(jpeg), n = o.L.length, c = new Uint8Array(4 + 4 + 3 + 4 + 1 + n * 4), v = new DataView(c.buffer), put = (i, x) => v.setUint16(i, clamp(Math.round(x * 65535), 0, 65535)); v.setUint16(0, 0xFFFE); v.setUint16(2, c.length - 2); [...TAG].forEach((t, i) => { c[4 + i] = t.charCodeAt(0); });
  c.set(o.skin, 8); put(11, o.chin[0]); put(13, o.chin[1]); c[15] = n; o.L.forEach((p, i) => { put(16 + i * 4, p[0]); put(18 + i * 4, p[1]); });
  const all = new Uint8Array(u.length + c.length); all.set(u.subarray(0, 2)); all.set(c, 2); all.set(u.subarray(2), 2 + c.length); return `data:image/jpeg;base64,${b64(all)}`;
}
export function outlineIn(u) {
  if (typeof u === 'string') { try { u = bytes(u.slice(0, 1200).replace(/^([^,]*,)?((?:.{4})*).*$/, '$1$2')); } catch { return null; } } if (!u || u.length < 40 || u[2] !== 0xFF || u[3] !== 0xFE || String.fromCharCode(...u.subarray(6, 10)) !== TAG) return null;
  const v = new DataView(u.buffer, u.byteOffset), g = (i) => v.getUint16(i) / 65535, n = u[17]; if (n < 8 || u.length < 18 + n * 4) return null;
  return { skin: [u[10], u[11], u[12]], chin: [g(13), g(15)], L: Array.from({ length: n }, (_, i) => [g(18 + i * 4), g(20 + i * 4)]) };
}

// The shirt and the move somebody picked go along in the selfie too, each as a note of its own after the outline: four letters and a number.
const SHIRT = 'tee1', MOVE = 'mov1';
function notes(u) { const L = []; let i = 2; while (u[i] === 0xFF && u[i + 1] === 0xFE && i + 4 < u.length) { const n = 2 + (u[i + 2] << 8 | u[i + 3]); L.push([i, n, String.fromCharCode(...u.subarray(i + 4, i + 8))]); i += n; } return { L, end: i }; }
function noteIn(u, what) { try { if (typeof u === 'string') u = bytes(u); const n = notes(u).L.find((x) => x[2] === what); return n ? u[n[0] + 8] : -1; } catch { return -1; } } // -1 = none picked
export const shirtIn = (u) => noteIn(u, SHIRT);
export const moveIn = (u) => noteIn(u, MOVE);
export const dye = (d, k) => jot(d, k, SHIRT);
export const teach = (d, k) => jot(d, k, MOVE);
function jot(d, k, what) {
  let u = bytes(d); const n = notes(u), had = n.L.find((x) => x[2] === what); if (had) { u[had[0] + 8] = k; return `data:image/jpeg;base64,${b64(u)}`; }
  const c = [0xFF, 0xFE, 0, 7, ...[...what].map((t) => t.charCodeAt(0)), k], all = new Uint8Array(u.length + c.length); all.set(u.subarray(0, n.end)); all.set(c, n.end); all.set(u.subarray(n.end), n.end + c.length); return `data:image/jpeg;base64,${b64(all)}`;
}

// img = a picture or canvas, W x H. Gives a small square JPEG of the head with its outline inside, or null when there's no face to be found.
export async function cutHead(img, W, H, max, where) {
  const [findNet, faceNet, personNet] = await getReady(where), all = piece(img, [W / 2, H / 2], Math.max(W, H), 0, 200, true), gain = clamp(215 / top(dots(all, 200), .02 * Math.min(W, H) / Math.max(W, H)), 1, 8);
  const f = await find(findNet, img, W, H, gain < 1.15 ? 1 : gain); if (!f) return null;
  const fp = piece(img, [f.x, f.y], f.w * 1.5, f.a, N), fd = dots(fp, N), lift = clamp(212 / top(fd, .02), 1, 6), [p, sure] = await faceNet(numbers(fd, lift, 0, 1)); if (sure[0] < .5) return null;
  const P = Array.from({ length: 478 }, (_, i) => fp.at(p[i * 3], p[i * 3 + 1])), up = [P[10][0] - P[152][0], P[10][1] - P[152][1]], fh = Math.hypot(...up), a = Math.atan2(up[0], -up[1]), mid = [P[152][0] + up[0] * .74, P[152][1] + up[1] * .74], S = fh * 2.2;
  const hp = piece(img, mid, S, a, N), hd = dots(hp, N), person = await twice(personNet, numbers(hd, lift, 0, 1)), Q = P.map((q) => hp.to(...q));
  // Nothing outside the photo is hair.
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [X, Y] = hp.at(x, y); if (X < 0 || Y < 0 || X > W || Y > H) person[y * N + x] = 0; }
  const h = head(person, Q, hd, lift); if (!h) return null; const xs = h.L.map((q) => q[0]), ys = h.L.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), side = Math.max(x1 - x0, y1 - y0) * 1.1, ox = (x0 + x1) / 2 - side / 2, oy = (y0 + y1) / 2 - side / 2, L = h.L.map(([x, y]) => [(x - ox) / side, (y - oy) / side]);
  // The color of the cheeks, for the hands.
  const skin = [0, 0, 0]; let n = 0; [205, 425, 50, 280, 151].forEach((i) => { for (let v = -3; v < 4; v++) for (let u = -3; u < 4; u++) { const k = (clamp(Math.round(Q[i][1]) + v, 0, N - 1) * N + clamp(Math.round(Q[i][0]) + u, 0, N - 1)) * 4; for (let c = 0; c < 3; c++) skin[c] += hd[k + c]; n++; } });
  const glow = clamp(lift, 1, 3.4), o = { L, skin: skin.map((v) => clamp(Math.round(v / n * glow), 0, 255)), chin: [(h.chin[0] - ox) / side, (h.chin[1] - oy) / side] };
  const ctr = hp.at(ox + side / 2, oy + side / 2), real = side * S / N;
  for (const [z, q] of [[360, .8], [320, .74], [320, .6], [256, .62], [256, .45], [200, .5], [160, .4]]) {
    const b = piece(img, ctr, real, a, z), id = b.x.getImageData(0, 0, z, z), d = id.data; if (glow > 1.03) { for (let i = 0; i < d.length; i++) if (i % 4 < 3) { const v = d[i] * glow; d[i] = v < 200 ? v : 200 + 55 * (1 - Math.exp((200 - v) / 55)); } b.x.putImageData(id, 0, 0); }
    // Behind the head: only a blur. The bytes go to the face, and the living room stays private.
    const [c, x] = paper(z), [s, sx] = paper(10); sx.imageSmoothingQuality = 'high'; sx.drawImage(b.c, 0, 0, 10, 10); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, z, z); x.save(); outline(x, L, z); x.lineJoin = 'round'; x.clip(); x.drawImage(b.c, 0, 0); x.restore();
    const [e, ex] = paper(z); ex.save(); outline(ex, L, z); ex.lineWidth = z * .05; ex.lineJoin = 'round'; ex.stroke(); ex.fill(); ex.globalCompositeOperation = 'source-in'; ex.drawImage(b.c, 0, 0); ex.restore(); x.drawImage(e, 0, 0);
    const j = tuck(c.toDataURL('image/jpeg', q), o); if (j.length <= max) return { d: j, o };
  }
  return null;
}
// A photo from the camera, any size, held any way (turn = how it was held, for browsers that don't know: faces.js). Same answer as cutHead.
export async function cutPhoto(img, turn, max, where) {
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 1280 / Math.max(w, h)), side = turn > 4, W = Math.round((side ? h : w) * k), H = Math.round((side ? w : h) * k), [c, x] = paper(W, H);
  x.imageSmoothingQuality = 'high'; x.translate(W / 2, H / 2); x.rotate({ 3: Math.PI, 6: Math.PI / 2, 8: -Math.PI / 2 }[turn] || 0); x.drawImage(img, -w * k / 2, -h * k / 2, w * k, h * k);
  return cutHead(c, W, H, max, where);
}
// The outline as a smooth path on x, z wide.
export function outline(x, L, z, dx = 0, dy = 0) { const n = L.length, m = (i) => [(L[i % n][0] + L[(i + 1) % n][0]) / 2 * z + dx, (L[i % n][1] + L[(i + 1) % n][1]) / 2 * z + dy]; x.beginPath(); x.moveTo(...m(0)); for (let i = 1; i <= n; i++) x.quadraticCurveTo(L[i % n][0] * z + dx, L[i % n][1] * z + dy, ...m(i)); x.closePath(); }
