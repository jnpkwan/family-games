// Projector sound, made in code (no files, no songs). Browsers keep it off until the host clicks or presses a key.
// Nothing here may ever stop the game: if sound isn't available, every call does nothing.
const KEY = 'gameshow-sound';
let vol = .7, muted = false, ctx = null, out = null, hiss = null, onChange = () => {}, last = {};
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.vol >= 0 && s.vol <= 1) vol = s.vol; } catch { /* private mode */ }
// Muting lasts until this tab closes, so the next party doesn't start silent.
try { muted = sessionStorage.getItem(KEY) === 'muted'; } catch { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ vol })); sessionStorage.setItem(KEY, muted ? 'muted' : 'on'); } catch { /* private mode */ } };
const level = () => (muted ? 0 : vol * vol * 1.1);

function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = level(); out.connect(lim);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ctx.onstatechange = () => onChange();
    }
    if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch { ctx = null; }
}
['pointerdown', 'click', 'keydown'].forEach((n) => document.addEventListener(n, unlock, true));

const ok = () => ctx && ctx.state === 'running' && !muted && vol > 0;
// One note: rises fast, fades out. to = where the pitch slides.
function note(f, at, len, g = .3, type = 'sine', to = 0, cut = 0) {
  const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  let end = o; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); end = l; }
  end.connect(a); a.connect(out); o.start(t); o.stop(t + len + .05);
}
// A puff of noise through a filter: whooshes, drums, bells, cymbals.
function puff(at, len, g, type, f, to = 0, q = 1, soft = 0) {
  const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime + at;
  s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (soft || .005)); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(l); l.connect(a); a.connect(out); s.start(t, Math.random()); s.stop(t + len + .05);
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
  squirt: () => { puff(0, .09, .1, 'bandpass', 900 + Math.random() * 700, 300, 2.5); },
  splat: () => { puff(0, .34, .5, 'lowpass', 1500, 180, 2); note(170, 0, .3, .5, 'sine', 48); puff(.05, .2, .22, 'bandpass', 2400, 600, 3); },
  surge: () => { puff(0, 1.1, .6, 'bandpass', 260, 2400, .8, .35); note(70, 0, .9, .4, 'sine', 130); },
  closed: () => { [392, 523, 659, 880].forEach((f, i) => note(f, i * .05, .35, .16, 'square', 0, 2600)); puff(0, .4, .3, 'bandpass', 500, 3000, 1.2, .15); },
  horn: () => { [[196, 0], [294, .02], [392, .04]].forEach(([f, t]) => brass(f, t, 1.1, .18)); puff(0, .5, .3, 'highpass', 5000); note(98, 0, 1, .5, 'sine', 50); }
});
let rolling = null;
// Drums and bass for Tide, written a moment ahead so they never stumble. fast = the last stretch.
const RIFF = [41, 0, 41, 49, 0, 41, 55, 0, 41, 0, 41, 62, 0, 55, 49, 0]; let band = null;
function strike(n, at, fast) {
  const s = n % 16, bar = (n / 16 | 0) % 4; if (s % 4 === 0 || s === 10) { note(130, at, .17, .5, 'sine', 40); } if (s === 4 || s === 12) puff(at, .15, .3, 'bandpass', 1900, 0, .7); if (fast || s % 2) puff(at, .035, s % 4 === 2 ? .13 : .07, 'highpass', 7500);
  const b = RIFF[s] * (bar === 3 ? 1.189 : 1); if (b) note(b * 2, at, .13, .17, 'sawtooth', 0, fast ? 900 : 480); if (fast && s % 2 === 0) note([330, 392, 494, 392, 330, 494, 587, 494][s / 2] * (bar === 3 ? 1.189 : 1), at, .1, .055, 'square', 0, 2400); if (bar === 3 && s > 11) puff(at, .08, .22, 'bandpass', 1100 - s * 40, 0, 1.2);
}
// The caller's voice, for Quint: the device's own, as loud as the rest. iPhones only let it talk once it has spoken during a tap.
const talker = window.speechSynthesis; let woken = false;
const wakeVoice = () => { if (woken || !talker || !document.getElementById('stage')) return; woken = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; talker.speak(u); } catch { /* no voice */ } };
document.addEventListener('click', wakeVoice, true);
export const sfx = {
  play(name) { try { if (!ok() || !kinds[name]) return; const t = ctx.currentTime; if (t - (last[name] || -1) < .045) return; last[name] = t; kinds[name](); } catch { /* never stop the game */ } },
  say(text) { try { if (!talker || muted || !vol || document.hidden) return; if (talker.speaking || talker.pending) talker.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .92; u.pitch = 1.05; u.volume = Math.min(1, vol * 1.3); talker.speak(u); } catch { /* never stop the game */ } },
  // A drumroll that gets louder for this many milliseconds.
  roll(ms) {
    try {
      this.stop(); if (!ok() || ms < 250) return;
      const g = ctx.createGain(), t = ctx.currentTime, len = ms / 1000, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), trem = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      s.buffer = hiss; s.loop = true; l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(1300, t + len);
      trem.gain.value = .5; lfo.type = 'sawtooth'; lfo.frequency.value = 23; depth.gain.value = -.5; lfo.connect(depth); depth.connect(trem.gain);
      g.gain.setValueAtTime(.12, t); g.gain.linearRampToValueAtTime(.75, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .05);
      s.connect(l); l.connect(trem); trem.connect(g); g.connect(out); s.start(t); lfo.start(t); s.stop(t + len + .1); lfo.stop(t + len + .1); rolling = { s, lfo };
    } catch { /* never stop the game */ }
  },
  // on = 0 quiet, 1 the beat, 2 the last stretch.
  band(on) {
    if (!on) { if (band) clearInterval(band.t); band = null; return; } if (band) { band.fast = on > 1; return; }
    band = { fast: on > 1, n: 0, next: 0 }; band.t = setInterval(() => { try { if (!ok()) { band.next = 0; return; } const now = ctx.currentTime; if (band.next < now) band.next = now + .05; while (band.next < now + .25) { strike(band.n++, band.next - now, band.fast); band.next += band.fast ? .098 : .113; } } catch { /* never stop the game */ } }, 90);
  },
  stop() { this.band(0); if (rolling) { try { rolling.s.stop(); rolling.lfo.stop(); } catch { /* already over */ } rolling = null; } },
  get muted() { return muted; }, get vol() { return vol; }, get waiting() { return !ctx || ctx.state !== 'running'; },
  set(v, m) { vol = Math.max(0, Math.min(1, v)); muted = m; save(); try { if (out) out.gain.setTargetAtTime(level(), ctx.currentTime, .02); } catch { /* fine */ } if (m) this.stop(); onChange(); },
  onChange(f) { onChange = f; }
};
