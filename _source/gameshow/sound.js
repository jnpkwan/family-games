// Every sound in the game shows, made in code (no files, no songs). Browsers keep it off until somebody taps, clicks or presses a key.
// Nothing here may ever stop the game: if sound isn't available, every call does nothing.
import { makeTunes } from './music.js';
const KEY = 'gameshow-sound', PAGE = new URLSearchParams(location.search).get('game') || '';
// The host's own player page lies over the big screen (seat.js). It plays through that page, so there's one volume and one mute button.
const boss = (() => { try { return window.parent !== window && new URLSearchParams(location.search).has('seat') && window.parent.SOUND || null; } catch { return null; } })();
let vol = .7, muted = false, ctx = null, out = null, under = null, aim = null, hiss = null, onChange = () => {}, last = {};
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.vol >= .1 && s.vol <= 1) vol = s.vol; } catch { /* private mode */ }
// Sound is always on when a game opens. Muting lasts for that one game in this tab, also when the page is reloaded, and a volume turned all the way down isn't kept either.
try { muted = sessionStorage.getItem(KEY) === `muted ${PAGE}`; } catch { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ vol })); sessionStorage.setItem(KEY, muted ? `muted ${PAGE}` : 'on'); } catch { /* private mode */ } };
const level = () => (muted ? 0 : vol * vol * 3.2);

function unlock() {
  if (boss) return boss.unlock();
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = level(); out.connect(lim);
      under = ctx.createGain(); under.gain.value = .8; under.connect(out); // the music has its own volume, under the effects
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ctx.onstatechange = () => { late(); onChange(); };
    }
    wakeUp();
  } catch { ctx = null; }
}
const wakeUp = () => { if (ctx && ctx.state !== 'running') { const p = ctx.resume(); if (p && p.then) p.then(late, () => {}); } };
// The first tap switches the sound on, and that takes a moment. What it should have played comes right after. The same goes for a phone that comes back from its camera.
let owed = null; const late = () => { if (!owed || !ctx || ctx.state !== 'running') return; const [f, t] = owed; owed = null; if (performance.now() - t < 700) f(); };
const listen = (doc) => ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => doc.addEventListener(n, unlock, true));
listen(document);

const ok = () => ctx && ctx.state === 'running' && !muted && vol > 0;
// One note: rises fast, fades out. to = where the pitch slides.
function note(f, at, len, g = .3, type = 'sine', to = 0, cut = 0) {
  const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  let end = o; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); end = l; }
  end.connect(a); a.connect(aim || out); o.start(t); o.stop(t + len + .05);
}
// One soft note that slowly comes and slowly goes.
function swell(f, at, len, g) {
  const o = ctx.createOscillator(), h = ctx.createOscillator(), q = ctx.createGain(), a = ctx.createGain(), t = ctx.currentTime + at; o.frequency.value = f; h.frequency.value = f * 2; q.gain.value = .22;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + len * .35); a.gain.linearRampToValueAtTime(g * .8, t + len * .6); a.gain.linearRampToValueAtTime(0, t + len);
  o.connect(a); h.connect(q); q.connect(a); a.connect(aim || out); [o, h].forEach((x) => { x.start(t); x.stop(t + len + .05); });
}
// A puff of noise through a filter: whooshes, drums, bells, cymbals.
function puff(at, len, g, type, f, to = 0, q = 1, soft = 0) {
  const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime + at;
  s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (soft || .005)); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(l); l.connect(a); a.connect(aim || out); s.start(t, Math.random()); s.stop(t + len + .05);
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175];
const jingle = (at, g = .12) => { [4100, 5300, 6700].forEach((f) => note(f * (1 + Math.random() * .02), at, .16, g * .3)); puff(at, .09, g, 'highpass', 6500); };
const brass = (f, at, len, g = .16) => { note(f, at, len, g, 'sawtooth', 0, 1900); note(f * 1.004, at, len, g * .7, 'sawtooth', 0, 1400); };
// A torotot, the paper party horn: a buzzy reed that wobbles.
const toot = (f, at, len, g = .13, to = 0) => { [1, 1.012, 2.01].forEach((k, i) => note(f * k, at, len, g / (i + 1), 'sawtooth', to ? to * k : 0, 2600)); puff(at, len * .5, g * .4, 'bandpass', 1500, 0, 2); };
const kinds = {
  clack: () => { note(1900, 0, .03, .16, 'square', 900, 4000); puff(0, .03, .18, 'highpass', 3000); },
  ding: () => { [1175, 1760, 2349].forEach((f, i) => note(f, i * .02, .7, .16, 'sine')); },
  open: () => { [784, 1175].forEach((f, i) => note(f, i * .09, .5, .22, 'triangle')); puff(0, .2, .2, 'highpass', 5000); },
  nope: () => { toot(233, 0, .28, .16); toot(185, .3, .75, .18, 120); },
  bonk: () => { note(220, 0, .35, .6, 'sine', 60); puff(0, .12, .5, 'lowpass', 700); toot(208, .35, .6, .12, 110); },
  toot: () => { toot(466, 0, .14); toot(466, .18, .14); toot(622, .36, .6, .15); },
  beep: () => note(660, 0, .16, .28, 'triangle'),
  go: () => { note(1320, 0, .45, .3, 'triangle'); note(990, 0, .45, .18, 'triangle'); puff(0, .7, .5, 'bandpass', 400, 4200, 1.2, .25); },
  tick: () => { note(1150, 0, .06, .2, 'square', 900, 3000); },
  time: () => { note(392, 0, .5, .25, 'triangle'); note(262, .02, .6, .25, 'triangle'); },
  pop: () => { const f = SCALE[Math.floor(Math.random() * SCALE.length)]; note(f * .6, 0, .11, .22, 'sine', f * 1.5); },
  whoosh: () => puff(0, .55, .35, 'bandpass', 300, 2600, 1.4, .2),
  start: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * .09, .35, .22, 'triangle')); jingle(.36); jingle(.5); },
  hit: () => { note(150, 0, .5, .7, 'sine', 42); puff(0, 1.1, .3, 'highpass', 5000); [523, 659, 784].forEach((f) => note(f, .02, .8, .14, 'triangle')); },
  sparkle: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => note(f, i * .06, .3, .1)),
  lead: () => { note(659, 0, .12, .2, 'triangle'); note(988, .1, .25, .22, 'triangle'); },
  baton: () => { jingle(0); jingle(.11); },
  bells: () => { for (let i = 0; i < 14; i++) jingle(i * .13, i % 2 ? .09 : .16); [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .12, .5, .16, 'triangle')); },
  caught: () => { note(150, 0, .5, .7, 'sine', 42); puff(0, .5, .3, 'bandpass', 1800); [392, 494, 587, 784].forEach((f, i) => brass(f, .05 + i * .1, i > 2 ? .7 : .16, .12)); },
  breeze: () => { puff(0, 1, .16, 'bandpass', 500, 1500, 1.2, .3); [1047, 1319, 1568, 2093].forEach((f, i) => note(f, .1 + i * .11, .5, .05, 'sine')); },
  bloom: () => { note(262, 0, .5, .3, 'sine'); [523, 659, 784, 1047].forEach((f, i) => note(f, .02 + i * .055, .8, .13, 'triangle')); },
  fanfare5: () => { [523, 587, 659, 784, 1047].forEach((f, i) => { brass(f, i * .13, i > 3 ? 1.2 : .14); }); [784, 1319].forEach((f) => brass(f, .52, 1.2, .1)); puff(.52, 1.4, .28, 'highpass', 5000); for (let i = 0; i < 9; i++) jingle(.6 + i * .12, .1); },
  night: () => { [294, 233, 196, 147].forEach((f, i) => note(f, i * .22, 1.3, .16, 'triangle')); puff(0, 1.6, .12, 'lowpass', 900, 160, 1, .5); },
  gasp: () => { puff(0, .45, .3, 'bandpass', 700, 2600, 1.6, .3); note(110, .5, 1.1, .5, 'sine', 52); [311, 370, 440].forEach((f) => note(f, .5, 1, .1, 'triangle')); },
  away: () => note(420, 0, .75, .22, 'triangle', 1500),
  climb: () => { note(330, 0, .8, .16, 'triangle', 990); puff(0, .7, .16, 'bandpass', 500, 3000, 1.5, .3); },
  fanfare: () => { [[392, 0, .16], [392, .18, .16], [392, .36, .16], [523, .54, .5], [440, 1.06, .2], [494, 1.28, .2], [523, 1.5, .25], [659, 1.76, 1.6]].forEach(([f, t, l]) => { brass(f, t, l); brass(f * .75, t, l, .07); }); [784, 1047, 1319].forEach((f) => brass(f, 1.76, 1.7, .1)); note(98, 1.76, 1, .5, 'sine', 48); puff(1.76, 1.8, .28, 'highpass', 5000); for (let i = 0; i < 12; i++) jingle(1.8 + i * .13, .1); }
};
Object.assign(kinds, {
  heart: () => { [0, .22, .95, 1.17].forEach((t, i) => note(i % 2 ? 58 : 72, t, .24, .7, 'sine', 40)); },
  squirt: () => { puff(0, .09, .1, 'bandpass', 900 + Math.random() * 700, 300, 2.5); },
  splat: () => { puff(0, .34, .5, 'lowpass', 1500, 180, 2); note(170, 0, .3, .5, 'sine', 48); puff(.05, .2, .22, 'bandpass', 2400, 600, 3); },
  surge: () => { puff(0, 1.1, .6, 'bandpass', 260, 2400, .8, .35); note(70, 0, .9, .4, 'sine', 130); },
  closed: () => { [392, 523, 659, 880].forEach((f, i) => note(f, i * .05, .35, .16, 'square', 0, 2600)); puff(0, .4, .3, 'bandpass', 500, 3000, 1.2, .15); },
  horn: () => { [[196, 0], [294, .02], [392, .04]].forEach(([f, t]) => brass(f, t, 1.1, .18)); puff(0, .5, .3, 'highpass', 5000); note(98, 0, 1, .5, 'sine', 50); }
});
// A kitchen, for Simmer.
Object.assign(kinds, {
  tap: () => { note(300, 0, .05, .16, 'sine', 180); puff(0, .03, .12, 'bandpass', 1500, 0, 1.5); },
  clink: () => { note(2100, 0, .22, .08, 'sine'); note(3150, .01, .16, .05, 'sine'); puff(0, .03, .1, 'highpass', 6000); },
  chop: () => { puff(0, .045, .34, 'bandpass', 1500 + Math.random() * 500, 700, 1.4); note(210, 0, .06, .3, 'sine', 120); },
  plop: () => { note(240, 0, .16, .34, 'sine', 620); puff(.08, .7, .16, 'highpass', 4200, 6500, .7, .05); },
  till: () => { puff(0, .05, .3, 'highpass', 5200); [1568, 2093, 2637].forEach((f, i) => note(f, .05 + i * .06, .55, .14, 'triangle')); jingle(.1, .1); },
  slip: () => { puff(0, .07, .1, 'bandpass', 2600, 3800, 2); note(988, .04, .12, .07, 'triangle'); },
  blaze: () => { puff(0, .9, .6, 'lowpass', 300, 1700, .8, .12); [784, 622, 784, 622].forEach((f, i) => note(f, i * .16, .14, .13, 'square', 0, 2200)); },
  steam: () => puff(0, .9, .36, 'highpass', 2600, 6500, .7, .05),
  splash: () => { puff(0, .22, .2, 'bandpass', 900 + Math.random() * 700, 2300, 1.3, .06); },
  scrape: () => puff(0, .16, .22, 'bandpass', 2600, 1500, 3, .03),
  swell: () => puff(0, 2, .34, 'lowpass', 240, 1100, .8, .9),
  honk: () => { [0, .2].forEach((t) => { note(415, t, .14, .15, 'sawtooth', 0, 1900); note(523, t, .14, .13, 'sawtooth', 0, 1900); }); },
  meow: () => { note(620, 0, .16, .2, 'sawtooth', 980, 2400); note(980, .15, .34, .2, 'sawtooth', 520, 2200); },
  crash: () => { puff(0, .3, .5, 'highpass', 3000); [2489, 3136, 1865].forEach((f, i) => note(f, i * .04, .2, .1, 'triangle')); },
  slide: () => { puff(0, 1.1, .3, 'lowpass', 420, 240, 1, .15); note(72, 0, 1, .3, 'sine', 58); }
});
// The room, for Chorus: a crowd that cheers, claps and sighs, made of noise and a few made-up voices.
const voice = (f, at, len, g, to, cut = 1500) => { note(f, at, len, g, 'sawtooth', to, cut); note(f * 1.007, at + .01, len, g * .7, 'triangle', to * 1.007); };
const claps = (n, len, g = .2, at = 0) => { for (let i = 0; i < n; i++) { const t = at + len * Math.random() ** 1.25; puff(t, .03, g * (.5 + Math.random() * .6), 'bandpass', 1200 + Math.random() * 1500, 0, 1.3); } };
Object.assign(kinds, {
  yes: () => { note(140, 0, .4, .7, 'sine', 45); [[523, 0], [659, 0], [784, 0], [1047, .12]].forEach(([f, t]) => brass(f, t, t ? .7 : .14, .11)); [1568, 2093, 2637].forEach((f, i) => note(f, .14 + i * .05, .45, .09, 'triangle')); puff(.1, 1.3, .3, 'bandpass', 1000, 1900, .6, .12); claps(22, 1.4, .2, .12); for (let i = 0; i < 4; i++) voice(330 + Math.random() * 280, .1 + Math.random() * .2, .6 + Math.random() * .4, .035, 620 + Math.random() * 320); },
  cheer: () => { puff(0, 2.4, .4, 'bandpass', 900, 1700, .6, .25); puff(.1, 2.2, .16, 'bandpass', 2600, 3300, .8, .4); claps(60, 2.4, .2); for (let i = 0; i < 9; i++) { const f = 300 + Math.random() * 420; voice(f, Math.random() * .9, .6 + Math.random() * .7, .035, f * (1.4 + Math.random() * .6)); } },
  aww: () => { [[392, 0], [330, .03], [294, .05], [494, .02], [247, 0]].forEach(([f, t]) => voice(f, t, 1.05, .055, f * .68, 900)); puff(0, 1, .1, 'bandpass', 700, 380, 1, .15); }
});
// Joining, and everything small that happens on a phone.
Object.assign(kinds, {
  touch: () => { note(520, 0, .07, .13, 'sine', 380); puff(0, .02, .05, 'bandpass', 2200, 0, 1.5); },
  key: () => { note(880 + Math.random() * 260, 0, .045, .1, 'triangle', 700); puff(0, .015, .06, 'highpass', 4000); },
  step: () => { note(523, 0, .14, .2, 'triangle'); note(784, .09, .28, .2, 'triangle'); },
  oops: () => { note(294, 0, .13, .2, 'triangle'); note(233, .12, .24, .2, 'triangle'); },
  snap: () => { puff(0, .03, .4, 'highpass', 2600); note(1500, 0, .03, .12, 'square', 700, 3500); puff(.085, .05, .3, 'bandpass', 1700, 900, 1.2); [1047, 1568].forEach((f, i) => note(f, .2 + i * .08, .35, .13, 'triangle')); },
  welcome: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .075, .4, .2, 'triangle')); puff(.3, .5, .1, 'highpass', 5500); jingle(.32, .1); },
  bye: () => { [784, 659, 440].forEach((f, i) => note(f, i * .11, .26, .17, 'triangle')); },
  turn: () => { [659, 880, 1319].forEach((f, i) => note(f, i * .1, .32, .24, 'triangle')); },
  send: () => { note(520, 0, .2, .18, 'sine', 1250); puff(0, .16, .1, 'bandpass', 900, 3200, 1.4, .04); },
  good: () => { [659, 784, 1047].forEach((f, i) => note(f, i * .08, .35, .2, 'triangle')); }
});
let rolling = null, rollEnd = 0, inked = 0;
// Drums and bass for Tide, written a moment ahead so they never stumble. fast = the last stretch.
const RIFF = [41, 0, 41, 49, 0, 41, 55, 0, 41, 0, 41, 62, 0, 55, 49, 0]; let band = null;
function strike(n, at, fast) {
  const s = n % 16, bar = (n / 16 | 0) % 4; if (s % 4 === 0 || s === 10) { note(130, at, .17, .5, 'sine', 40); } if (s === 4 || s === 12) puff(at, .15, .3, 'bandpass', 1900, 0, .7); if (fast || s % 2) puff(at, .035, s % 4 === 2 ? .13 : .07, 'highpass', 7500);
  const b = RIFF[s] * (bar === 3 ? 1.189 : 1); if (b) note(b * 2, at, .13, .17, 'sawtooth', 0, fast ? 900 : 480); if (fast && s % 2 === 0) note([330, 392, 494, 392, 330, 494, 587, 494][s / 2] * (bar === 3 ? 1.189 : 1), at, .1, .055, 'square', 0, 2400); if (bar === 3 && s > 11) puff(at, .08, .22, 'bandpass', 1100 - s * 40, 0, 1.2);
}
// A small kitchen band for Simmer: a bouncing bass, spoons and a plucked tune, over four chords.
const ROOTS = [131, 110, 175, 196], TUNE = [0, 0, 4, 0, 7, 0, 9, 7, 0, 4, 0, 7, 12, 0, 9, 0], UP = (f, n) => f * 2 ** (n / 12);
function strum(n, at, fast) {
  const s = n % 16, r = ROOTS[(n / 16 | 0) % 4], minor = r === 110; if (s % 8 === 0 || s === 6) note(120, at, .13, .36, 'sine', 45); if (s % 4 === 0) note(s % 8 ? r * .75 : r, at, .2, .26, 'triangle', 0, 700); if (s % 4 === 2) { puff(at, .05, .13, 'bandpass', 3300, 0, 4); [0, minor ? 3 : 4, 7].forEach((k) => note(UP(r * 2, k), at, .09, .05, 'square', 0, 1700)); } if (fast || s % 2) puff(at, .025, .06, 'highpass', 8000);
  const m = TUNE[(s + (n / 16 | 0) % 2 * 5) % 16]; if (m && (n / 16 | 0) % 8 > 1) note(UP(r * 4, minor && m === 4 ? 3 : m), at, .14, .075, 'triangle'); if (fast && s % 2 === 0) note(UP(r * 4, [0, 7, 12, 7][s / 2 % 4]), at, .07, .045, 'square', 0, 2600);
}
const TUNES = Object.assign(makeTunes(note, puff, swell), { tide: { step: .113, fast: .098, play: (n, at, on) => strike(n, at, on > 1) }, simmer: { step: .128, fast: .098, play: (n, at, on) => strum(n, at, on > 1) } });
// What a line sounds like in Easel: one for each color on the palette, and the eraser.
const PENS = [
  (f, at, g) => { note(f, at, .26, g, 'sine'); note(f * 4, at, .05, g * .3, 'sine'); }, (f, at, g) => note(f, at, .2, g * .7, 'sawtooth', 0, 1900), (f, at, g) => note(f, at, .16, g * .45, 'square', 0, 2200),
  (f, at, g) => { note(f * 2, at, .5, g * .5, 'sine'); note(f * 5.5, at, .2, g * .12, 'sine'); }, (f, at, g) => note(f * .75, at, .14, g, 'triangle', f * 1.5), (f, at, g) => note(f * 1.5, at, .16, g, 'sine', f * .75),
  (f, at, g) => { note(f, at, .34, g * .6, 'sine'); note(f * 1.012, at, .34, g * .6, 'sine'); }, (f, at, g) => { note(f * 2, at, .22, g * .7, 'triangle'); note(f * 3, at + .02, .12, g * .2, 'sine'); }, (f, at, g) => note(f / 2, at, .16, g * 1.3, 'triangle', 0, 900),
  (f, at, g) => puff(at, .1, g * 1.1, 'bandpass', 900 + f, 600, 1.5, .02)
];
Object.assign(kinds, {
  undo: () => { note(880, 0, .16, .16, 'triangle', 330); puff(0, .1, .08, 'bandpass', 2600, 900, 2); },
  crumple: () => { for (let i = 0; i < 9; i++) puff(i * .045 + Math.random() * .03, .05, .1 + Math.random() * .16, 'bandpass', 1500 + Math.random() * 3500, 0, 1.5); note(300, .42, .14, .2, 'sine', 120); }
});
// The caller's voice, for Petal: the device's own, as loud as the rest. iPhones only let it talk once it has spoken during a tap.
const talker = window.speechSynthesis; let woken = false;
const wakeVoice = () => { if (woken || boss || !talker || !document.getElementById('stage')) return; woken = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; talker.speak(u); } catch { /* no voice */ } };
document.addEventListener('click', wakeVoice, true);
// Runs f if there's sound. If it's only just waking up, f waits for it.
let heard = -1e9;
const sound = (f) => { try { if (ok()) { heard = performance.now(); f(); } else if (ctx && !muted && vol > 0 && !document.hidden) { owed = [() => sound(f), performance.now()]; wakeUp(); } } catch { /* never stop the game */ } };
const own = {
  unlock, listen,
  play(name) { if (kinds[name]) sound(() => { const t = ctx.currentTime; if (t - (last[name] || -1) < .045) return; last[name] = t; kinds[name](); }); },
  // A few notes in a row, for a phone's own taps.
  tones(L) { sound(() => L.forEach((q, i) => note(q, i * .06, .28, .22, 'triangle'))); },
  // Somebody joined. Every new face sounds a step higher than the one before.
  joins(n) { sound(() => { const k = Math.max(0, n - 1), f = 523 * 2 ** ([0, 2, 4, 7, 9][k % 5] / 12 + Math.min(1, k / 5 | 0)); [1, 1.25, 1.5, 2].forEach((x, i) => note(f * x, i * .07, .4, .19, 'triangle')); jingle(.26, .09); }); },
  // A plain tap, unless that same tap already made a sound of its own.
  touch() { if (performance.now() - heard > 80 && !owed) own.play('touch'); },
  say(text) { try { if (!talker || muted || !vol || document.hidden) return; if (talker.speaking || talker.pending) talker.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .92; u.pitch = 1.05; u.volume = Math.min(1, vol * 1.3); talker.speak(u); } catch { /* never stop the game */ } },
  // A drumroll that gets louder for this many milliseconds.
  // The music makes room for it.
  roll(ms) {
    try {
      this.stop(true); if (!ok() || ms < 250) return;
      const g = ctx.createGain(), t = ctx.currentTime, len = ms / 1000, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), trem = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      s.buffer = hiss; s.loop = true; l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(1300, t + len);
      trem.gain.value = .5; lfo.type = 'sawtooth'; lfo.frequency.value = 23; depth.gain.value = -.5; lfo.connect(depth); depth.connect(trem.gain);
      g.gain.setValueAtTime(.12, t); g.gain.linearRampToValueAtTime(.75, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .05);
      s.connect(l); l.connect(trem); trem.connect(g); g.connect(out); s.start(t); lfo.start(t); s.stop(t + len + .1); lfo.stop(t + len + .1); rolling = { s, lfo }; rollEnd = t + len;
    } catch { /* never stop the game */ }
  },
  // on = 0 quiet, .25 chords without a beat, .5 light, 1 the whole band, 2 the last stretch, 3 a party. tune = whose: a game's id. Tide and Simmer have theirs here, the others in music.js.
  band(on, tune = 'tide') {
    if (!on) { if (band) clearInterval(band.t); band = null; return; } if (band && band.tune === tune) { band.level = on; return; } if (band) clearInterval(band.t);
    const T = TUNES[tune] || TUNES.feud, b = band = { tune, level: on, n: 0, next: 0, step: T.step };
    b.t = setInterval(() => { try { if (!ok() || document.hidden) { b.next = 0; return; } const now = ctx.currentTime; if (b.next < now) b.next = now + .05; while (b.next < now + .25) { if (b.next > rollEnd) { aim = under; try { T.play(b.n, b.next - now, b.level); } finally { aim = null; } } b.n++; b.step = b.level > 1 ? T.fast : T.step; b.next += b.step; } } catch { /* never stop the game */ } }, 90);
  },
  // One stroke of a drawing, in Easel: a note on the music's own beat. y = how far down the paper (0 to 1024), so higher up is a higher note. Every color is another instrument.
  ink(c, y, g = 1) {
    sound(() => {
      const t = ctx.currentTime; if (t < inked) return; const S = band ? band.step : .125; let at = 0; if (band && band.next > t) { at = (band.next - t) % S; } inked = t + at + S * .55;
      const k = Math.max(0, Math.min(11, Math.round((1 - y / 1024) * 11))), f = 262 * 2 ** ((k / 5 | 0) + [0, 2, 4, 7, 9][k % 5] / 12); puff(at, .07, .05 * g, 'bandpass', 2300 + k * 160, 0, 2); (PENS[c] || PENS[0])(f, at, .13 * g);
    });
  },
  // keep = only what's over with this screen, and let the music go on.
  stop(keep) { if (!keep) this.band(0); rollEnd = 0; if (rolling) { try { rolling.s.stop(); rolling.lfo.stop(); } catch { /* already over */ } rolling = null; } },
  get muted() { return muted; }, get vol() { return vol; }, get waiting() { return !ctx || ctx.state !== 'running'; },
  set(v, m) { vol = Math.max(0, Math.min(1, v)); muted = m; save(); try { if (out) out.gain.setTargetAtTime(level(), ctx.currentTime, .02); } catch { /* fine */ } if (m) this.stop(); onChange(); },
  onChange(f) { onChange = f; }
};
export const sfx = boss || own;
