// Runs three small neural nets (find a face, trace it, tell people from the background) in plain JavaScript, on the phone itself.
// No library and no WebAssembly, so it works in old browsers too, and no photo ever leaves the phone for it. The nets are Google's MediaPipe
// models (Apache 2.0), packed by _source/cut-tools/pack.py: a list of steps, then the weights.
const half = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 5.960464477539063e-8 : e === 31 ? (f ? NaN : s * Infinity) : s * Math.pow(2, e - 25) * (1024 + f); };
let TABLE = null; // all 65,536 half numbers, worked out once
const halves = (buf, at, n) => { if (!TABLE) { TABLE = new Float32Array(65536); for (let i = 0; i < 65536; i++) TABLE[i] = half(i); } const u = new Uint16Array(buf, at, n), f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = TABLE[u[i]]; return f; };
const size = (s) => s.reduce((a, b) => a * b, 1);

function weights(buf, base, w) {
  const [kind, at, shape, axis] = w, n = size(shape); if (kind === 1) return halves(buf, base + at, n);
  const c = shape[axis], s = new Float32Array(buf.slice(base + at, base + at + c * 4)), q = new Int8Array(buf, base + at + c * 4, n), f = new Float32Array(n);
  if (axis === 0) { const m = n / c; for (let i = 0, k = 0; i < c; i++) for (let j = 0; j < m; j++, k++) f[k] = q[k] * s[i]; } else for (let k = 0; k < n; k++) f[k] = q[k] * s[k % c];
  return f;
}
// [out, before, after] for one direction.
const pads = (n, f, s, same) => { if (!same) return [Math.ceil((n - f + 1) / s), 0]; const o = Math.ceil(n / s); return [o, Math.max(0, (o - 1) * s + f - n) >> 1]; };
const act = (y, a) => { if (a) for (let i = 0; i < y.length; i++) { if (y[i] < 0) y[i] = 0; else if (a === 6 && y[i] > 6) y[i] = 6; } return y; };

const DO = {
  c(s, [x], [[, H, W, C]]) {
    const [, oh, ow, D] = s.h, [, , [, fh, fw]] = s.w, w = s.W, b = s.B, y = new Float32Array(oh * ow * D), [sy, sx] = s.s, py = pads(H, fh, sy, !s.p)[1], px = pads(W, fw, sx, !s.p)[1], row = fw * C;
    if (fh === 1 && fw === 1 && sy === 1 && sx === 1) {
      const N = H * W, C4 = C & ~3; // four at a time: twice as fast
      for (let p = 0, xi = 0, o = 0; p < N; p++, xi += C) for (let d = 0, k = 0; d < D; d++, o++) { let a = b[d], c = 0; for (; c < C4; c += 4, k += 4) a += x[xi + c] * w[k] + x[xi + c + 1] * w[k + 1] + x[xi + c + 2] * w[k + 2] + x[xi + c + 3] * w[k + 3]; for (; c < C; c++, k++) a += x[xi + c] * w[k]; y[o] = a; }
      return act(y, s.a);
    }
    for (let j = 0, o = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
      const y0 = j * sy - py, x0 = i * sx - px, fa = Math.max(0, -y0), fb = Math.min(fh, H - y0), ga = Math.max(0, -x0), gb = Math.min(fw, W - x0), len = (gb - ga) * C;
      for (let d = 0; d < D; d++, o++) { let a = b[d]; for (let f = fa; f < fb; f++) { let k = d * fh * row + f * row + ga * C, q = ((y0 + f) * W + x0 + ga) * C; for (const e = k + len; k < e; k++, q++) a += x[q] * w[k]; } y[o] = a; }
    }
    return act(y, s.a);
  },
  d(s, [x], [[, H, W, C]]) {
    const [, oh, ow] = s.h, [, , [, fh, fw]] = s.w, w = s.W, b = s.B, y = new Float32Array(oh * ow * C), [sy, sx] = s.s, py = pads(H, fh, sy, !s.p)[1], px = pads(W, fw, sx, !s.p)[1];
    for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
      const o = (j * ow + i) * C, y0 = j * sy - py, x0 = i * sx - px; for (let c = 0; c < C; c++) y[o + c] = b[c];
      for (let f = Math.max(0, -y0), F = Math.min(fh, H - y0); f < F; f++) for (let g = Math.max(0, -x0), G = Math.min(fw, W - x0); g < G; g++) { const k = (f * fw + g) * C, q = ((y0 + f) * W + x0 + g) * C; for (let c = 0; c < C; c++) y[o + c] += x[q + c] * w[k + c]; }
    }
    return act(y, s.a);
  },
  // Twice as big. Every pixel becomes a little square of its own.
  t(s, [x], [[, H, W, C]]) {
    const [, oh, ow, D] = s.h, [, , [, fh, fw]] = s.w, w = s.W, b = s.B, y = new Float32Array(oh * ow * D), [sy, sx] = s.s, py = Math.max(0, (H - 1) * sy + fh - oh) >> 1, px = Math.max(0, (W - 1) * sx + fw - ow) >> 1;
    for (let i = 0; i < y.length; i++) y[i] = b[i % D];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let f = 0; f < fh; f++) for (let g = 0; g < fw; g++) { const Y = j * sy + f - py, X = i * sx + g - px; if (Y < 0 || X < 0 || Y >= oh || X >= ow) continue; for (let d = 0; d < D; d++) { let a = 0; for (let c = 0, q = (j * W + i) * C, k = ((d * fh + f) * fw + g) * C; c < C; c++) a += x[q + c] * w[k + c]; y[(Y * ow + X) * D + d] += a; } }
    return y;
  },
  r(s, [x]) { const w = s.W, C = w.length, y = new Float32Array(x.length), one = s.w[2].length < 3 || size(s.w[2].slice(0, -1)) === 1, m = one ? w.length : x.length; for (let i = 0, k = 0; i < x.length; i++) { y[i] = x[i] < 0 ? x[i] * w[k % C] : x[i]; if (++k === m) k = 0; } return y; },
  l: (s, [x]) => act(new Float32Array(x), 1),
  h(s, [x]) { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const v = x[i]; y[i] = v <= -3 ? 0 : v >= 3 ? v : v * (v + 3) / 6; } return y; },
  g(s, [x]) { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = 1 / (1 + Math.exp(-x[i])); return y; },
  '+'(s, [x, z]) { const y = new Float32Array(Math.max(x.length, z.length)), n = x.length, m = z.length; for (let i = 0; i < y.length; i++) y[i] = x[i % n] + z[i % m]; return act(y, s.a); },
  '*'(s, [x, z]) { const y = new Float32Array(Math.max(x.length, z.length)), n = x.length, m = z.length; for (let i = 0; i < y.length; i++) y[i] = x[i % n] * z[i % m]; return act(y, s.a); },
  m(s, [x], [[, H, W, C]]) { return pool(s, x, H, W, C, true); },
  v(s, [x], [[, H, W, C]]) { return pool(s, x, H, W, C, false); },
  p(s, [x], [[, H, W, C]]) { const [, oh, ow, D] = s.h, [, [t], [l], [c0]] = s.q, y = new Float32Array(oh * ow * D); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < C; c++) y[((j + t) * ow + i + l) * D + c + c0] = x[(j * W + i) * C + c]; return y; },
  z(s, [x], [[, H, W, C]]) {
    const [, oh, ow] = s.h, [corners, mid] = s.k, y = new Float32Array(oh * ow * C), at = (i, n, o) => { const v = corners && o > 1 ? i * (n - 1) / (o - 1) : mid ? (i + .5) * n / o - .5 : i * n / o, u = Math.max(0, v), a = Math.min(n - 1, Math.floor(u)); return [a, Math.min(n - 1, a + 1), u - a]; };
    for (let j = 0, o = 0; j < oh; j++) { const [a, b, v] = at(j, H, oh); for (let i = 0; i < ow; i++) { const [l, r, u] = at(i, W, ow); for (let c = 0; c < C; c++, o++) { const p = x[(a * W + l) * C + c], q = x[(a * W + r) * C + c], m = x[(b * W + l) * C + c], n = x[(b * W + r) * C + c]; y[o] = (p + (q - p) * u) * (1 - v) + (m + (n - m) * u) * v; } } }
    return y;
  },
  k(s, L, S) { const y = new Float32Array(size(s.h)), ax = s.x < 0 ? s.x + s.h.length : s.x, out = size(s.h.slice(0, ax)), step = L.map((x) => x.length / out); let o = 0; for (let i = 0; i < out; i++) L.forEach((x, n) => { y.set(x.subarray(i * step[n], (i + 1) * step[n]), o); o += step[n]; }); return y; },
  e: (s, [x]) => x,
};
function pool(s, x, H, W, C, max) {
  const [, oh, ow] = s.h, [fh, fw] = s.f, [sy, sx] = s.s, py = pads(H, fh, sy, !s.p)[1], px = pads(W, fw, sx, !s.p)[1], y = new Float32Array(oh * ow * C);
  for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) for (let c = 0; c < C; c++) {
    let a = max ? -Infinity : 0, n = 0; for (let f = 0; f < fh; f++) for (let g = 0; g < fw; g++) { const Y = j * sy - py + f, X = i * sx - px + g; if (Y < 0 || X < 0 || Y >= H || X >= W) continue; const v = x[(Y * W + X) * C + c]; n++; if (max) { if (v > a) a = v; } else a += v; }
    y[(j * ow + i) * C + c] = max ? a : a / n;
  }
  return y;
}

// buf = one packed net. Gives a function: numbers in, a list of numbers out. It pauses now and then, so the page keeps moving.
export function makeNet(buf) {
  const n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n, last = {};
  M.s.forEach((s, i) => { if (s.w) s.W = weights(buf, base, s.w); if (s.b) s.B = weights(buf, base, s.b); s.i.forEach((t) => { last[t] = i; }); }); const shape = { [M.i]: M.h }; M.s.forEach((s) => { shape[s.t] = s.h; });
  return async (input) => {
    const V = { [M.i]: input }; let t = Date.now();
    for (let i = 0; i < M.s.length; i++) { const s = M.s[i]; V[s.t] = DO[s.o](s, s.i.map((k) => V[k]), s.i.map((k) => shape[k])); s.i.forEach((k) => { if (last[k] === i && !M.out.includes(k)) delete V[k]; }); if (Date.now() - t > 40) { await new Promise((r) => setTimeout(r)); t = Date.now(); } }
    return M.out.map((k) => V[k]);
  };
}
