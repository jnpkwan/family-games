// A canvas that writes down what's drawn on it as SVG. With it the cards of the pointer games use the games' own drawings (draw.mjs), which are made for a canvas.
// It knows what those drawings need: paths, ovals, curves, gradients, clips, dashes, letters, and a canvas drawn on a canvas.
const r = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s === '-0' ? '0' : s.replace(/^(-?)0\./, '$1.'); };
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const on = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], ID = [1, 0, 0, 1, 0, 0];
let count = 0; export const reset = (name) => { count = 0; prefix = name; }; let prefix = 'a';
const join = (a) => a.map(r).join(' ').replace(/ -/g, '-');
/** A path, kept as commands, so it can be turned and moved later. */
export class Path {
  constructor(d) { this.L = []; if (d) this.raw = String(d); }
  add(c, ...p) { this.L.push([c, ...p]); }
  moveTo(x, y) { this.add('M', x, y); this.p = [x, y]; } lineTo(x, y) { this.add(this.L.length ? 'L' : 'M', x, y); this.p = [x, y]; }
  quadraticCurveTo(a, b, x, y) { this.add('Q', a, b, x, y); this.p = [x, y]; } bezierCurveTo(a, b, c, d, x, y) { this.add('C', a, b, c, d, x, y); this.p = [x, y]; } closePath() { this.add('Z'); }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  roundRect(x, y, w, h, q = 0) { const a = [].concat(q), [tl, tr, br, bl] = (a.length === 1 ? [a[0], a[0], a[0], a[0]] : a.length === 2 ? [a[0], a[1], a[0], a[1]] : a).map((v) => Math.min(v || 0, Math.abs(w) / 2, Math.abs(h) / 2)), k = .448; this.moveTo(x + tl, y); this.lineTo(x + w - tr, y); this.bezierCurveTo(x + w - tr * k, y, x + w, y + tr * k, x + w, y + tr); this.lineTo(x + w, y + h - br); this.bezierCurveTo(x + w, y + h - br * k, x + w - br * k, y + h, x + w - br, y + h); this.lineTo(x + bl, y + h); this.bezierCurveTo(x + bl * k, y + h, x, y + h - bl * k, x, y + h - bl); this.lineTo(x, y + tl); this.bezierCurveTo(x, y + tl * k, x + tl * k, y, x + tl, y); this.closePath(); }
  arc(x, y, q, a, b, back) { this.ellipse(x, y, q, q, 0, a, b, back); }
  ellipse(x, y, rx, ry, turn, a, b, back = false) {
    const T = Math.PI * 2; let d = b - a; if (!back && d >= T || back && -d >= T) d = back ? -T : T; else { d %= T; if (!back && d < 0) d += T; if (back && d > 0) d -= T; }
    const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 2) - 1e-6)), s = d / n, k = 4 / 3 * Math.tan(s / 4), c = Math.cos(turn), t = Math.sin(turn), at = (u, v) => [x + u * rx * c - v * ry * t, y + u * rx * t + v * ry * c];
    this.lineTo(...at(Math.cos(a), Math.sin(a))); for (let i = 0; i < n; i++) { const p = a + s * i, q = p + s; this.bezierCurveTo(...at(Math.cos(p) - k * Math.sin(p), Math.sin(p) + k * Math.cos(p)), ...at(Math.cos(q) + k * Math.sin(q), Math.sin(q) - k * Math.cos(q)), ...at(Math.cos(q), Math.sin(q))); }
  }
  d(m = ID) { if (this.raw) throw new Error('a path from text is drawn with its own transform'); return this.L.map(([c, ...p]) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...on(m, p[i], p[i + 1])); return c + join(o); }).join(''); }
}
const color = (c) => { const m = String(c).match(/^rgba?\(([^)]+)\)/); if (!m) return [c, 1]; const v = m[1].split(/[, ]+/).map(Number); return [`#${v.slice(0, 3).map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')}`, v[3] === undefined ? 1 : v[3]]; };
class Shade { constructor(kind, p) { this.kind = kind; this.p = p; this.s = []; } addColorStop(o, c) { this.s.push([o, c]); } }
export class Pen {
  constructor(canvas) { this.canvas = canvas; this.out = []; this.m = ID; this.S = { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1, clip: '', dash: [], font: '', textAlign: 'start', globalCompositeOperation: 'source-over' }; this.stack = []; this.path = new Path(); for (const k of Object.keys(this.S)) if (k !== 'clip' && k !== 'dash') Object.defineProperty(this, k, { get: () => this.S[k], set: (v) => { this.S[k] = v; } }); }
  save() { this.stack.push([{ ...this.S }, this.m]); } restore() { const s = this.stack.pop(); if (s) [this.S, this.m] = s; }
  translate(x, y) { this.m = mul(this.m, [1, 0, 0, 1, x, y]); } scale(x, y = x) { this.m = mul(this.m, [x, 0, 0, y, 0, 0]); } rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [c, s, -s, c, 0, 0]); } setTransform(...a) { this.m = a; } getTransform() { const [a, b, c, d, e, f] = this.m; return { a, b, c, d, e, f }; }
  beginPath() { this.path = new Path(); this.path.L = []; }
  setLineDash(L) { this.S.dash = L; }
  // A path keeps the places where it was drawn, so the transform goes in right away, like on a canvas.
  ink(c) { if (c instanceof Shade) { const id = `${prefix}${count++}`, [k, p] = [c.kind, c.p], m = this.m.map((v) => +v.toFixed(4)).join(' '), at = k === 'linear' ? `x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}"` : `cx="${p[3]}" cy="${p[4]}" r="${p[5]}"`; this.out.push(`<${k}Gradient id="${id}" gradientUnits="userSpaceOnUse" ${at} gradientTransform="matrix(${m})">${c.s.map(([o, q]) => { const [h, a] = color(q); return `<stop offset="${o}" stop-color="${h}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`; }).join('')}</${k}Gradient>`); return [`url(#${id})`, 1]; } return color(c); }
  put(p, attr, a) { const o = this.S.globalAlpha * a; if (o <= .004) return; const mine = p === this.path, tag = p.raw ? `<path d="${p.raw}" transform="matrix(${this.m.map((v) => +v.toFixed(4)).join(' ')})"` : `<path d="${mine ? p.d() : p.d(this.m)}"`; const e = `${tag} ${attr}${o < .996 ? ` opacity="${+o.toFixed(2)}"` : ''}`; this.out.push(p.raw && this.S.clip ? `<g${this.S.clip}>${e}/></g>` : `${e}${this.S.clip}/>`); }
  fill(a, b) { const p = a instanceof Path ? a : this.path, rule = typeof a === 'string' ? a : b, [c, o] = this.ink(this.S.fillStyle); this.put(p, `fill="${c}"${rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}`, o); }
  stroke(a) { const p = a instanceof Path ? a : this.path, [c, o] = this.ink(this.S.strokeStyle), k = p.raw ? 1 : Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2])), S = this.S; this.put(p, `fill="none" stroke="${c}" stroke-width="${+(S.lineWidth * k).toFixed(2)}"${S.lineCap !== 'butt' ? ` stroke-linecap="${S.lineCap}"` : ''}${S.lineJoin !== 'miter' ? ` stroke-linejoin="${S.lineJoin}"` : ''}${S.dash.length ? ` stroke-dasharray="${S.dash.map((v) => +(v * k).toFixed(2)).join(' ')}"` : ''}`, o); }
  clip() { const id = `${prefix}${count++}`; this.out.push(`<clipPath id="${id}"><path d="${this.path.d()}"${this.S.clip}/></clipPath>`); this.S.clip = ` clip-path="url(#${id})"`; }
  fillRect(x, y, w, h) { const was = this.path; this.beginPath(); this.rect(x, y, w, h); this.fill(); this.path = was; } clearRect() {}
  createLinearGradient(...p) { return new Shade('linear', p); } createRadialGradient(...p) { return new Shade('radial', p); }
  fillText(t, x, y) { const size = +(this.S.font.match(/([\d.]+)px/) || [0, 16])[1], [c] = this.ink(this.S.fillStyle); this.out.push(`<text x="${x}" y="${y}" transform="matrix(${this.m.map((v) => +v.toFixed(4)).join(' ')})" fill="${c}" font-size="${+size.toFixed(1)}" font-weight="800" text-anchor="middle" dominant-baseline="central"${this.S.globalAlpha < 1 ? ` opacity="${this.S.globalAlpha}"` : ''}>${t}</text>`); }
  drawImage(c, x, y, w = c.width, h = c.height) { const m = mul(this.m, [w / c.width, 0, 0, h / c.height, x, y]), o = this.S.globalAlpha; if (!c.pen) return; const g = `<g transform="matrix(${m.map((v) => +v.toFixed(4)).join(' ')})"${o < .996 ? ` opacity="${+o.toFixed(2)}"` : ''}>${c.pen.out.join('')}</g>`; this.out.push(this.S.clip ? `<g${this.S.clip}>${g}</g>` : g); }
}
for (const k of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo']) Pen.prototype[k] = function (...p) { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...on(this.m, p[i], p[i + 1])); this.path[k](...o); };
Pen.prototype.closePath = function () { this.path.closePath(); };
for (const k of ['rect', 'roundRect', 'arc', 'ellipse']) Pen.prototype[k] = function (...p) { const q = new Path(); if (k === 'arc' || k === 'ellipse') q.L = []; q[k](...p); q.L.forEach(([c, ...a], i) => { const o = []; for (let j = 0; j < a.length; j += 2) o.push(...on(this.m, a[j], a[j + 1])); this.path.L.push([c === 'M' && i === 0 && (k === 'arc' || k === 'ellipse') && this.path.L.length ? 'L' : c, ...o]); }); };
/** What the drawings expect from a browser. */
export function stage() {
  globalThis.Path2D = Path; globalThis.window = globalThis.window || globalThis; globalThis.devicePixelRatio = 1; globalThis.innerHeight = 800; globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => {}; globalThis.addEventListener = globalThis.addEventListener || (() => {});
  const make = () => { const c = { width: 100, height: 100, toDataURL: () => '', getContext: () => c.pen || (c.pen = new Pen(c)) }; return c; };
  globalThis.document = { createElement: make, addEventListener() {}, getElementById: () => null, querySelectorAll: () => [], documentElement: {}, head: { append() {} }, body: { append() {} } };
}
/** One drawing as SVG. f gets the pen. */
export const svg = (f) => { const p = new Pen({}); f(p); return p.out.join(''); };
