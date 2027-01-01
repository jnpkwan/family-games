// The instruments of the games. Every one is worked out here, sample by sample: no recordings, no downloads.
// playTone(name, f) gives one note as plain numbers (RATE a second), and playDrum(name) one hit. The desk (desk.js) keeps them and plays them.
export const RATE = 32000;
const TAU = Math.PI * 2;
let dice = 1; const noise = () => { dice = (dice * 1664525 + 1013904223) >>> 0; return dice / 2147483648 - 1; }; // the same every time, so a note always sounds the same
const room = (s) => new Float32Array(Math.ceil(RATE * s));

/* ---------- filters ---------- */
// One pass over a buffer. kind = low, high or band.
function sieve(x, kind, f, q = .7) {
  const w = TAU * Math.min(f, RATE * .46) / RATE, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a; let b0, b1, b2;
  if (kind === 'low') { b1 = (1 - c) / n; b0 = b2 = b1 / 2; } else if (kind === 'high') { b1 = -(1 + c) / n; b0 = b2 = -b1 / 2; } else { b0 = a / n; b1 = 0; b2 = -b0; }
  const a1 = -2 * c / n, a2 = (1 - a) / n; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x;
}
const add = (x, y, g = 1, at = 0) => { const o = Math.floor(at * RATE), n = Math.min(y.length, x.length - o); for (let i = 0; i < n; i++) x[o + i] += y[i] * g; return x; };
// The box of an instrument: a few resonances on top of the string.
const boxed = (x, L) => { const dry = Float32Array.from(x); L.forEach(([f, q, g]) => add(x, sieve(Float32Array.from(dry), 'band', f, q), g)); return x; };

/* ---------- plucked strings ---------- */
// A string that is plucked, goes round and loses its brightness. ring = seconds until it's gone, dull = how fast the brightness goes (0 to .5), pick = where it's plucked, hard = how sharp the pick is (Hz).
function string(f, { ring = 1.6, len = Math.min(2.4, ring), dull = .4, pick = .18, hard = 5000, box = 0, buzz = 0 }) {
  const P = RATE / f, out = room(len), g = 10 ** (-3 / (ring * f)), D = Math.max(2, Math.floor(P - dull - .4)), d = P - dull - D, ap = (1 - d) / (1 + d), n = Math.ceil(P), hit = new Float32Array(n);
  for (let i = 0; i < n; i++) hit[i] = noise(); sieve(hit, 'low', hard); const c = Math.max(1, Math.round(pick * P)), burst = new Float32Array(n + c); for (let i = 0; i < n; i++) { burst[i] += hit[i]; burst[i + c] -= hit[i]; }
  const line = new Float32Array(D); let at = 0, last = 0, ax = 0, ay = 0;
  for (let i = 0; i < out.length; i++) {
    const v = line[at]; let y = g * ((1 - dull) * v + dull * last); last = v; if (buzz && y > 0) y *= 1 - buzz * Math.min(1, y * 3);
    const z = ap * y + ax - ap * ay; ax = y; ay = z; const s = z + (i < burst.length ? burst[i] : 0); line[at] = s; at = at + 1 === D ? 0 : at + 1; out[i] = s;
  }
  return box ? boxed(out, box) : out;
}
const GUITAR = [[110, 2, .7], [220, 3, .5], [420, 3, .25]], SMALL = [[260, 2.5, .8], [520, 3, .5], [1100, 3, .2]], DOUBLE = [[70, 1.5, .8], [140, 2, .5], [700, 2, .18]];

/* ---------- things you strike ---------- */
// parts = [times the note, how loud, seconds until it's gone]. knock = the sound of the stick.
function bar(f, parts, { len, knock = 0, tone = 2500, shake = 0 }) {
  const out = room(len); parts.forEach(([r, a, t]) => { const w = TAU * f * r / RATE; if (f * r > RATE * .44) return; const c = 2 * Math.cos(w), e = Math.exp(-6.9 / (t * RATE)); let y1 = 0, y2 = -Math.sin(w), g = a; for (let i = 0; i < out.length; i++) { out[i] += y1 * g; const y = c * y1 - y2; y2 = y1; y1 = y; g *= e; } });
  if (shake) for (let i = 0; i < out.length; i++) out[i] *= 1 - .35 * (.5 - .5 * Math.cos(TAU * shake * i / RATE)); if (knock) { const k = room(.03); for (let i = 0; i < k.length; i++) k[i] = noise() * Math.exp(-i / (RATE * .004)); add(out, sieve(k, 'band', tone, 1.2), knock); } return out;
}

/* ---------- things you blow, bow or hold ---------- */
// One turn of a wave from its overtones, with none that are too high to exist.
function cycle(f, amp) { const n = 1024, t = new Float32Array(n + 1), top = Math.min(40, Math.floor(13000 / f)); for (let k = 1; k <= top; k++) { const a = amp(k); if (a) for (let i = 0; i < n; i++) t[i] += a * Math.sin(TAU * ((k * i) % n) / n + k * k * .7); } t[n] = t[0]; return t; }
// soft and full = its overtones when it's quiet and when it's loud. glow(t) = how loud, from 0 to 1. voices = [out of tune in cents, how loud].
function held(f, { len = 2.6, soft, full = soft, glow = () => 1, rise = .03, voices = [[0, 1]], sway = 0, pace = 5.4, late = .25, air = 0, airy = 2, scoop = 0, fall = 0 }) {
  const out = room(len), A = cycle(f, soft), B = soft === full ? A : cycle(f, full);
  voices.forEach(([cents, g], v) => {
    let p = v * 331.7 % 1024; const base = 1024 * f * 2 ** (cents / 1200) / RATE; let bend = 1, m = glow(0);
    for (let i = 0; i < out.length; i++) {
      if (i % 32 === 0) { const t = i / RATE; m = glow(t); bend = 1 + sway * Math.min(1, Math.max(0, (t - late) * 4)) * Math.sin(TAU * pace * t + v) - scoop * Math.exp(-t / .035); }
      const k = p | 0, r = p - k; out[i] += g * ((A[k] + (A[k + 1] - A[k]) * r) * (1 - m) + (B[k] + (B[k + 1] - B[k]) * r) * m); p += base * bend; while (p >= 1024) p -= 1024;
    }
  });
  if (air) { const w = room(len); for (let i = 0; i < w.length; i++) w[i] = noise(); add(out, sieve(w, 'band', Math.min(9000, f * airy), 3), air); }
  for (let i = 0; i < out.length; i++) { const t = i / RATE; out[i] *= Math.min(1, t / rise) * (fall ? Math.exp(-t / fall) : 1) * Math.min(1, (len - t) / .05); } return out;
}
const saw = (cut, slope = 2) => (k) => 1 / k / (1 + (k / cut) ** slope), near = (f, L, base = .1) => (k) => { const h = k * f; let g = base; L.forEach(([c, w, a]) => { g += a * Math.exp(-(((h - c) / w) ** 2)); }); return g / k ** .4; };

/* ---------- the instruments ---------- */
const TONES = {
  // strings
  nylon: (f) => string(f, { ring: 1.9, dull: .46, pick: .22, hard: 2600, box: GUITAR }), uke: (f) => string(f, { ring: .9, dull: .42, pick: .2, hard: 3600, box: SMALL }),
  banjo: (f) => string(f, { ring: .55, dull: .2, pick: .09, hard: 8000, box: [[420, 2, .9], [900, 2.5, .7], [2300, 2, .3]] }), harp: (f) => string(f, { ring: 2.6, len: 2.2, dull: .44, pick: .4, hard: 2400, box: [[180, 1.5, .4]] }),
  koto: (f) => string(f, { ring: 1.3, dull: .3, pick: .07, hard: 7000, box: [[300, 2, .5], [1400, 3, .3]] }), sitar: (f) => string(f, { ring: 1.6, dull: .16, pick: .08, hard: 9000, buzz: .025, box: [[700, 2, .4], [2100, 3, .4]] }),
  oud: (f) => string(f, { ring: .9, dull: .4, pick: .14, hard: 4200, box: [[130, 2, .8], [380, 2, .5]] }), bouz: (f) => add(string(f, { ring: 1.1, dull: .24, pick: .1, hard: 8000, box: SMALL }), string(f * 2.006, { ring: .9, len: 1.1, dull: .24, pick: .1, hard: 8000 }), .5),
  harpsi: (f) => add(string(f, { ring: 1.2, dull: .12, pick: .06, hard: 12000 }), string(f * 2.003, { ring: .9, len: 1.2, dull: .12, pick: .06, hard: 12000 }), .35), pizz: (f) => string(f, { ring: .42, len: .6, dull: .5, pick: .3, hard: 2200, box: [[280, 1.5, .8], [470, 2, .5]] }),
  bass: (f) => { const x = string(f, { ring: 1.3, len: 1.3, dull: .5, pick: .24, hard: 1500, box: DOUBLE }), k = room(.02); for (let i = 0; i < k.length; i++) k[i] = noise() * Math.exp(-i / 90); return add(x, sieve(k, 'low', 1400), .5); },
  ebass: (f) => { const x = string(f, { ring: 1.5, len: 1.2, dull: .36, pick: .12, hard: 3800, box: [[90, 1.2, .8], [800, 1.5, .3]] }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 1.6); return x; },
  // a dark electric bass, played with the thumb and pushed hard: all growl and no twang, so small speakers hear it too
  deep: (f) => { const x = string(f, { ring: 1.7, len: 1.3, dull: .47, pick: .24, hard: 1500, box: [[85, 1.2, .9], [380, 1.3, .5]] }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 2.4); return sieve(x, 'low', 1500); },
  twang: (f) => { const x = string(f, { ring: 1.5, len: 1.4, dull: .17, pick: .1, hard: 9000, box: [[250, 1, .5], [2600, 1.6, .7]] }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 2.2); return sieve(x, 'high', 140); },
  clav: (f) => { const x = string(f, { ring: .5, len: .5, dull: .16, pick: .06, hard: 9000, box: [[700, 1.4, .7], [1800, 1.6, .7]] }); return sieve(x, 'high', 260); },
  // mallets and bells
  marimba: (f) => bar(f, [[1, 1, .62], [3.93, .2, .16], [9.6, .06, .06]], { len: .8, knock: .5, tone: 1400 }), vibes: (f) => bar(f, [[1, 1, 2.6], [3.98, .13, .7], [10.2, .04, .2]], { len: 2.4, knock: .12, tone: 2600, shake: 5.2 }),
  lyre: (f) => bar(f, [[1, 1, 1.3], [2.76, .42, .5], [5.4, .2, .22]], { len: 1.4, knock: .22, tone: 6000 }), celesta: (f) => bar(f, [[1, 1, 1.3], [2.01, .16, .7], [4.02, .2, .3], [7.1, .05, .1]], { len: 1.4, knock: .16, tone: 3400 }),
  musicbox: (f) => bar(f, [[1, 1, 1.6], [2.99, .1, .5], [6.3, .22, .22], [11.2, .06, .08]], { len: 1.7, knock: .18, tone: 7000 }), kalimba: (f) => bar(f, [[1, 1, 1.05], [2.02, .07, .4], [5.8, .16, .09], [8.4, .08, .05]], { len: 1.2, knock: .4, tone: 1900 }),
  toy: (f) => bar(f, [[1, 1, .7], [2.72, .5, .4], [5.1, .28, .18], [8.2, .1, .08]], { len: .9, knock: .7, tone: 3200 }), pan: (f) => bar(f, [[1, 1, .9], [2.005, .5, .7], [3.01, .22, .4], [4.03, .12, .3], [1.007, .3, .8]], { len: 1.1, knock: .3, tone: 1700 }),
  gong: (f) => bar(f, [[1, 1, 2.2], [1.01, .6, 2.1], [2.71, .5, .9], [4.2, .25, .5], [5.4, .16, .3]], { len: 2.2, knock: .3, tone: 1500 }), glass: (f) => bar(f, [[1, 1, 1.5], [2.32, .2, .7], [4.25, .12, .4], [1.002, .4, 1.4]], { len: 1.6, knock: .1, tone: 5000 }),
  ep: (f) => { const n = room(1.8), w = TAU * f / RATE; for (let i = 0; i < n.length; i++) { const t = i / RATE; n[i] = Math.sin(w * i + 1.1 * Math.exp(-t / .5) * Math.sin(w * i) + .35 * Math.exp(-t / .06) * Math.sin(w * 14 * i)) * Math.exp(-t / .75) * Math.min(1, t / .003) * Math.min(1, (1.8 - t) / .05); } return n; },
  // wind, brass, bows
  whistle: (f) => held(f, { soft: (k) => [0, 1, .05, .02][k] || 0, rise: .04, sway: .006, late: .12, air: .22, airy: 1, scoop: .035 }), flute: (f) => held(f, { soft: (k) => [0, 1, .4, .16, .05, .02][k] || 0, rise: .06, sway: .005, air: .3, scoop: .01 }),
  panflute: (f) => held(f, { len: 1.6, soft: (k) => [0, 1, .06, .2, .02, .05][k] || 0, rise: .035, air: .9, airy: 1, sway: .003, scoop: .02 }), calliope: (f) => held(f, { len: 1.6, soft: (k) => [0, 1, .45, .1, .12][k] || 0, voices: [[-5, .6], [6, .6]], rise: .015, air: .3, scoop: .02 }),
  clarinet: (f) => held(f, { soft: (k) => (k % 2 ? 1 / k ** 1.5 : .05 / k), full: (k) => (k % 2 ? 1 / k ** .95 : .16 / k), glow: (t) => .75 * Math.exp(-t / .5) + .15, rise: .03, sway: .003, late: .3, scoop: .015 }),
  accordion: (f) => held(f, { soft: near(f, [[500, 500, 1], [1700, 700, .5]], .12), voices: [[-9, .6], [8, .6]], rise: .04 }), fiddle: (f) => held(f, { soft: near(f, [[450, 300, .7], [1100, 500, .6], [2900, 900, .45]], .22), rise: .05, sway: .0075, late: .1, pace: 5.9, air: .05, airy: 5, scoop: .02 }),
  strings: (f) => held(f, { len: 4, soft: saw(4), full: saw(8), glow: (t) => Math.min(1, t * 1.5) * .6, voices: [[-9, .4], [0, .45], [8, .4]], rise: .22, sway: .003, late: 0 }), pad: (f) => held(f, { len: 4, soft: saw(2.2, 2.5), voices: [[-7, .5], [6, .5]], rise: .35, sway: .002, pace: 3.1, late: 0 }),
  trumpet: (f) => held(f, { soft: near(f, [[900, 600, .8]], .2), full: near(f, [[1300, 900, 1.1], [2600, 1100, .6]], .25), glow: (t) => Math.min(1, t / .06) * (.55 + .45 * Math.exp(-t / .3)), rise: .022, sway: .005, late: .25, scoop: .02 }),
  mute: (f) => held(f, { soft: near(f, [[1500, 600, 1], [2800, 700, .7]], .07), rise: .025, sway: .006, late: .15, air: .06, airy: 4, scoop: .025 }), brass: (f) => held(f, { soft: saw(3), full: saw(11), glow: (t) => Math.min(1, t / .045) * (.4 + .5 * Math.exp(-t / .22)), voices: [[-8, .5], [3, .5], [10, .4]], rise: .02, scoop: .012 }),
  tuba: (f) => held(f, { len: 1.2, soft: saw(2.4, 2), full: saw(6), glow: (t) => .8 * Math.exp(-t / .16) + .1, rise: .018, scoop: .03 }), horn: (f) => held(f, { len: 1.4, soft: near(f, [[1200, 700, 1], [2700, 1000, .8]], .3), voices: [[-14, .6], [12, .6]], rise: .012, scoop: .05 }),
  // synths
  // the home page's. low: a round bass that can hold a note. growl: only the top half of deep, to lay over low, so a phone plays it too. reese: a wide, snarling synth bass. saws: a bright stack of synths for stabs and hooks
  low: (f) => { const x = held(f, { len: 3.4, soft: saw(3.4, 2.2), full: saw(8), glow: (t) => .7 * Math.exp(-t / .25) + .3, rise: .005, fall: 2.6 }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 2.1); return sieve(x, 'low', 2000); },
  growl: (f) => sieve(sieve(TONES.deep(f), 'high', 170), 'high', 170),
  reese: (f) => { const x = held(f, { len: 2.4, soft: saw(5, 2), full: saw(14), glow: (t) => .8 * Math.exp(-t / .3) + .2, voices: [[-9, .5], [0, .5], [10, .5]], rise: .004, fall: 2 }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 1.8); return sieve(sieve(x, 'low', 2400), 'high', 120); },
  saws: (f) => sieve(held(f, { len: 1.8, soft: saw(7), full: saw(24), glow: (t) => .85 * Math.exp(-t / .2) + .15, voices: [[-12, .4], [-4, .4], [5, .4], [13, .4]], rise: .004, fall: .8 }), 'high', 180),
  neon: (f) => held(f, { len: .7, soft: saw(1.8, 2.5), full: saw(12), glow: (t) => Math.exp(-t / .07), voices: [[-6, .5], [6, .5]], rise: .003, fall: .22 }), sub: (f) => held(f, { len: .8, soft: saw(1.6), full: saw(5), glow: (t) => Math.exp(-t / .08), rise: .005, fall: .7 }),
};
const boom = (len, from, to, slide, fade) => { const x = room(len); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; p += TAU * (to + (from - to) * Math.exp(-t / slide)) / RATE; x[i] = Math.sin(p) * Math.exp(-t / fade) * Math.min(1, (len - t) / .01); } return x; };
const spray = (len, fade, kind, f, q = .8, rise = 0) => { const x = room(len); for (let i = 0; i < x.length; i++) x[i] = noise(); sieve(x, kind, f, q); for (let i = 0; i < x.length; i++) { const t = i / RATE; x[i] *= (rise ? Math.min(1, t / rise) : 1) * Math.exp(-t / fade) * Math.min(1, (len - t) / .008); } return x; };
const metal = (len, fade, f, L = [1, 1.34, 1.79, 2.21, 2.77, 3.4]) => { const x = room(len); L.forEach((r, k) => { const w = f * r / RATE; let p = k * .13; for (let i = 0; i < x.length; i++) { p += w; x[i] += (p % 1 < .5 ? .25 : -.25) * Math.exp(-i / (RATE * fade)); } }); return x; };
const DRUMS = {
  kick: () => add(boom(.32, 150, 50, .025, .1), spray(.02, .004, 'low', 2600), .5), thud: () => boom(.22, 110, 62, .02, .07), boom: () => add(boom(.7, 90, 48, .04, .22), spray(.06, .015, 'low', 700), .5),
  punch: () => add(boom(.36, 210, 50, .022, .13), spray(.02, .005, 'band', 2800), .5), drop: () => boom(1.6, 130, 43, .22, .55), crisp: () => add(add(room(.26), boom(.14, 240, 190, .01, .05), .8), spray(.24, .07, 'high', 1100, .6), .8), riser: () => { const x = room(3.6); for (let i = 0; i < x.length; i++) x[i] = noise(); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const t = i / x.length, k = .03 + .5 * t * t; a += k * (x[i] - a); b += .02 * (a - b); x[i] = (a - b) * t * t * Math.min(1, (1 - t) * 60); } return x; },
  snare: () => add(add(room(.3), boom(.12, 260, 185, .01, .045), .6), spray(.26, .06, 'high', 1500, .6), .7), field: () => add(add(room(.22), boom(.08, 330, 260, .01, .03), .5), spray(.2, .04, 'high', 2400, .8), .8), brush: () => spray(.22, .06, 'band', 3400, .5, .012), sweep: () => spray(.34, .16, 'band', 4200, .6, .12),
  rim: () => add(bar(1700, [[1, 1, .05], [1.55, .6, .03]], { len: .08, knock: .4 }), spray(.03, .006, 'band', 2600), .4), snap: () => add(spray(.09, .014, 'band', 2100, 1.6), spray(.05, .006, 'band', 3600, 2, .004), .5),
  clap: () => { const x = room(.24); [0, .011, .021].forEach((t) => add(x, spray(.03, .006, 'band', 1500, 1), .8, t)); return add(x, spray(.2, .05, 'band', 1300, .9), .8, .03); },
  hat: () => sieve(add(metal(.06, .014, 3300), spray(.06, .012, 'high', 8000), .8), 'high', 7000), ohat: () => sieve(add(metal(.3, .09, 3300), spray(.3, .08, 'high', 7500), .7), 'high', 6500), ride: () => sieve(add(metal(.7, .22, 2500), bar(3100, [[1, .5, .2]], { len: .3 }), .5), 'high', 4500),
  shaker: () => spray(.08, .022, 'band', 7200, 1, .014), salt: () => spray(.06, .014, 'high', 9000, .8, .008), tamb: () => add(sieve(metal(.16, .045, 5200), 'high', 6500), spray(.12, .03, 'band', 9000, 1.5), .7), sleigh: () => { const x = room(.2); [0, .018, .04].forEach((t, i) => add(x, bar([5200, 6300, 5700][i], [[1, 1, .12], [1.31, .7, .09], [1.72, .5, .06]], { len: .14 }), .5, t)); return x; },
  conga: () => add(boom(.3, 240, 205, .012, .08), spray(.02, .004, 'band', 1800), .35), congal: () => add(boom(.36, 175, 148, .014, .1), spray(.02, .004, 'band', 1300), .35), slap: () => add(boom(.1, 420, 320, .01, .025), spray(.07, .012, 'band', 2200, 1), .8),
  tom: () => add(boom(.36, 190, 128, .04, .11), spray(.03, .008, 'low', 2000), .3), toml: () => add(boom(.42, 140, 88, .045, .13), spray(.03, .008, 'low', 1600), .3),
  block: () => bar(1050, [[1, 1, .07], [2.6, .3, .03]], { len: .1, knock: .3 }), blockl: () => bar(760, [[1, 1, .08], [2.6, .3, .03]], { len: .11, knock: .3 }), tock: () => bar(520, [[1, 1, .06], [2.4, .5, .03], [5.1, .2, .012]], { len: .1, knock: .6, tone: 1800 }), tick: () => bar(2100, [[1, .6, .035], [2.7, .5, .02]], { len: .06, knock: .6, tone: 5000 }),
  tri: () => bar(4100, [[1, 1, 1.1], [1.48, .6, .9], [2.13, .5, .6]], { len: 1 }), cast: () => { const x = room(.1); [0, .022].forEach((t, i) => add(x, bar(1900 + i * 160, [[1, 1, .03], [1.8, .5, .02]], { len: .05, knock: .5, tone: 3000 }), .8, t)); return x; },
  scratch: () => { const x = spray(.11, .05, 'band', 4600, 1.4, .02); for (let i = 0; i < x.length; i++) x[i] *= .6 + .4 * Math.sin(i * .055); return x; }, spoon: () => add(bar(2600, [[1, 1, .04], [1.62, .7, .03]], { len: .07, knock: .5, tone: 4200 }), bar(3100, [[1, .7, .03]], { len: .05 }), .8, .018),
  pot: () => bar(690, [[1, 1, .3], [2.31, .8, .22], [3.87, .5, .14], [5.6, .3, .08]], { len: .4, knock: .6, tone: 3000 }), cow: () => sieve(metal(.22, .06, 560, [1, 1.48]), 'band', 1500, .8), crash: () => add(sieve(metal(1.8, .5, 2900), 'high', 3500), spray(1.8, .45, 'high', 4500), .9), wash: () => spray(2.4, .9, 'band', 900, .5, .7), crack: () => add(spray(.12, .018, 'high', 1200), boom(.1, 300, 120, .01, .03), .6),
};
// Everything leaves here equally strong: the loudest twentieth of a second is the same in every one.
function even(x, to) { let best = 0, sum = 0, top = 0; const w = Math.min(x.length, RATE / 20 | 0); for (let i = 0; i < x.length; i++) { sum += x[i] * x[i]; if (i >= w) sum -= x[i - w] * x[i - w]; if (sum > best) best = sum; top = Math.max(top, Math.abs(x[i])); } const k = Math.min(to / Math.sqrt(best / w || 1), .97 / (top || 1)); for (let i = 0; i < x.length; i++) x[i] *= k; return x; }
export const isTone = (name) => !!TONES[name];
export const isDrum = (name) => !!DRUMS[name];
export function playTone(name, f) { dice = 12345 + Math.round(f * 7); return even(TONES[name](f), .22); }
export function playDrum(name) { dice = 777; return even(DRUMS[name](), .22); }
export const allSounds = () => [Object.keys(TONES), Object.keys(DRUMS)];
