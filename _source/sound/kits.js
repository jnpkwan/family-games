// The effects. Every game makes the same gestures, so people know them everywhere: up is good, down is not yet, and the family call means something was won.
// But each game plays them on its own instruments and in the key of its own music, so an effect always fits the tune under it.
// lead = taps, turns and most of the rest. bright = what shines. low = what goes wrong. horn = who announces. tick = the clock. minor = the dark games.
const KITS = {
  home: { key: 2, lead: 'vibes', bright: 'celesta', low: 'ep', horn: 'vibes', tick: 'rim' }, wheel: { key: 3, lead: 'vibes', bright: 'glass', low: 'ep', horn: 'mute', tick: 'rim' }, feud: { key: -5, lead: 'clav', bright: 'lyre', low: 'brass', horn: 'brass', tick: 'tock' },
  tempo: { key: -5, lead: 'celesta', bright: 'musicbox', low: 'pizz', horn: 'celesta', tick: 'tick' }, shade: { key: 2, minor: 1, lead: 'neon', bright: 'glass', low: 'sub', horn: 'neon', tick: 'snap' }, doodle: { key: 0, lead: 'marimba', bright: 'celesta', low: 'pizz', horn: 'whistle', tick: 'block' },
  bingo: { key: 5, lead: 'harp', bright: 'musicbox', low: 'harp', horn: 'flute', tick: 'block' }, ruse: { key: -2, minor: 1, lead: 'harpsi', bright: 'celesta', low: 'pizz', horn: 'accordion', tick: 'blockl' }, differ: { key: -5, lead: 'kalimba', bright: 'celesta', low: 'marimba', horn: 'kalimba', tick: 'rim' },
  seek: { key: -2, lead: 'banjo', bright: 'lyre', low: 'tuba', horn: 'clarinet', tick: 'blockl' }, tide: { key: -5, minor: 1, lead: 'pan', bright: 'calliope', low: 'ebass', horn: 'twang', tick: 'tom' }, simmer: { key: 2, lead: 'uke', bright: 'lyre', low: 'pizz', horn: 'clarinet', tick: 'spoon' },
  party: { key: 5, lead: 'marimba', bright: 'lyre', low: 'tuba', horn: 'brass', tick: 'block' }, trail: { key: 5, minor: 1, lead: 'vibes', bright: 'celesta', low: 'pizz', horn: 'mute', tick: 'tock' }
};
// How loud each instrument has to be played to sound as loud as the others. Measured.
const EVEN = { nylon: .79, uke: .95, banjo: .98, harp: .72, harpsi: 1.16, pizz: 1.2, clav: .97, marimba: 1.07, vibes: .72, lyre: .81, celesta: .8, musicbox: .74, kalimba: .87, pan: 1.05, glass: .81, ep: .47, whistle: .4, flute: .39, clarinet: .38, accordion: .5, mute: .31, twang: .74, calliope: .52, brass: .58, neon: .63, strings: .65, horn: .34, tuba: .45, ebass: .64, sub: .67, bass: .77 };
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], CALL = [0, 4, 2, 5, 7], FIVE = [0, 1, 2, 4, 5, 7, 8, 9]; // CALL = the family call, as steps of the scale
// How far the music steps back for an effect, and for how long.
const DUCK = { fanfare: [.75, 3.6], fanfare5: [.65, 2.2], toot: [.5, 1.2], start: [.5, .9], yes: [.45, .9], cheer: [.4, 1.8], nope: [.5, .9], bonk: [.5, .9], hit: [.45, .7], gasp: [.6, 1.4], aww: [.4, 1], horn: [.5, 1], bells: [.4, 1.6], time: [.4, .8], turn: [.4, .7], caught: [.5, 1], win: [.55, 1.4], lose: [.5, 1.2], auld: [1, 12.2], best: [.6, 1.8], night: [.4, 1.3] };

/** The plain tools: one wave (note), one breath of noise (puff) and one slow swell, for everything that isn't an instrument. */
export function makeTools(D) {
  const { ctx } = D, hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Rises fast, fades out. to = where the pitch slides.
  const note = (f, at, len, g = .3, type = 'sine', to = 0, cut = 0) => {
    const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + len); let end = o; if (cut) { end = ctx.createBiquadFilter(); end.type = 'lowpass'; end.frequency.value = cut; o.connect(end); } end.connect(a); a.connect(D.effects); o.start(t); o.stop(t + len + .05);
  };
  const puff = (at, len, g, type, f, to = 0, q = 1, soft = .005) => {
    const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime + at; s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + soft); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(l); l.connect(a); a.connect(D.effects); s.start(t, Math.random()); s.stop(t + len + .05);
  };
  const swell = (f, at, len, g) => {
    const o = ctx.createOscillator(), h = ctx.createOscillator(), q = ctx.createGain(), a = ctx.createGain(), t = ctx.currentTime + at; o.frequency.value = f; h.frequency.value = f * 2; q.gain.value = .22;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + len * .35); a.gain.linearRampToValueAtTime(g * .8, t + len * .6); a.gain.linearRampToValueAtTime(0, t + len); o.connect(a); h.connect(q); q.connect(a); a.connect(D.music); [o, h].forEach((x) => { x.start(t); x.stop(t + len + .05); });
  };
  return { note, puff, swell, hiss };
}

export function makeKit(D, T) {
  const { note, puff } = T, now = () => D.ctx.currentTime, any = (L) => L[Math.floor(Math.random() * L.length)]; let K = KITS.party;
  // One note of the game's own scale: step i, 0 is home, 7 the same an octave up.
  const step = (i) => { const s = K.minor ? MINOR : MAJOR; return 72 + K.key - (K.minor ? 3 : 0) + s[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); };
  const on = (name, m, at, g, len, o) => D.hit(D.effects, name, m, now() + at, g * (EVEN[name] || 1), Object.assign({ len }, o)), P = (who, i, at, g, len, o) => on(K[who] || who, step(i), at, g, len, o);
  const drum = (name, at, g, rate) => D.hit(D.effects, name, 0, now() + at, g, { rate });
  const call = (who, at, gap, g, last = .6, up = 0) => CALL.forEach((i, n) => P(who, i + up, at + n * gap, g, n > 3 ? last : gap * 1.1));
  const chord = (who, L, at, g, len) => L.forEach((i, n) => P(who, i, at + n * .008, g, len));
  const jingle = (at, g = .12) => drum('sleigh', at, g * .8, .96 + Math.random() * .1);
  // The room, for Chorus: a crowd that cheers, claps and sighs, made of noise and a few made-up voices.
  const voice = (f, at, len, g, to, cut = 1500) => { note(f, at, len, g, 'sawtooth', to, cut); note(f * 1.007, at + .01, len, g * .7, 'triangle', to * 1.007); };
  const claps = (n, len, g = .2, at = 0) => { for (let i = 0; i < n; i++) puff(at + len * Math.random() ** 1.25, .03, g * (.5 + Math.random() * .6), 'bandpass', 1200 + Math.random() * 1500, 0, 1.3); };
  const F = {
    /* --- everywhere: taps, typing, joining --- */
    touch: () => { P('lead', 4, 0, .28, .07); drum(K.tick, 0, .1); }, tap: () => { P('lead', 4, 0, .28, .07); drum(K.tick, 0, .1); }, key: () => P(K.bright === 'calliope' ? 'lead' : 'bright', any(FIVE), 0, .22, .06), step: () => { P('lead', 0, 0, .28, .13); P('lead', 4, .09, .3, .3); },
    oops: () => { P('low', K.low === 'tuba' || K.low === 'ebass' || K.low === 'sub' ? -11 : -4, 0, .34, .13); P('low', K.low === 'tuba' || K.low === 'ebass' || K.low === 'sub' ? -13 : -6, .13, .34, .28); }, send: () => { P('lead', 4, 0, .2, .07); P('lead', 7, .06, .26, .22); puff(0, .16, .07, 'bandpass', 900, 3200, 1.4, .04); },
    snap: () => { puff(0, .03, .4, 'highpass', 2600); note(1500, 0, .03, .12, 'square', 700, 3500); puff(.085, .05, .3, 'bandpass', 1700, 900, 1.2); P('lead', 4, .2, .22, .2); P('bright', 7, .28, .24, .4); }, welcome: () => { call('lead', 0, .085, .28, .5); P('bright', 7, .34, .22, .8); P('bright', 11, .42, .14, .8); jingle(.36, .08); },
    bye: () => [4, 2, 0].forEach((i, n) => P('lead', i, n * .11, .22, n > 1 ? .4 : .12)), turn: () => [4, 7, 9].forEach((i, n) => { P('lead', i, n * .1, .36, n > 1 ? .5 : .12); P('bright', i, n * .1, .18, .4); }), good: () => { [2, 4, 7].forEach((i, n) => P('lead', i, n * .08, .32, n > 1 ? .5 : .1)); P('bright', 9, .24, .2, .5); },
    /* --- everywhere: the show --- */
    ding: () => { P('bright', 7, 0, .42, 1); P('bright', 11, .02, .3, 1); P('lead', 4, 0, .18, .4); }, open: () => { drum('rim', 0, .12); P('lead', 4, 0, .3, .1); P('lead', 7, .09, .34, .5); puff(0, .2, .12, 'highpass', 5000); },
    nope: () => { [[1, 0, .16], [0, .2, .55]].forEach(([i, at, len]) => { on(K.horn, step(i - 7) + (i ? 0 : -1), at, .34, len, i ? {} : { slide: -2, over: .5 }); on(K.horn, step(i - 7) - 6 + (i ? 0 : -1), at, .24, len, i ? {} : { slide: -2, over: .5 }); }); drum('thud', 0, .3); drum('thud', .2, .4); },
    bonk: () => { drum('boom', 0, .7); drum('pot', .02, .2); on(K.horn, step(-6), .32, .34, .6, { slide: -5, over: .55 }); }, beep: () => { P('lead', 4, 0, .34, .14); drum(K.tick, 0, .12); }, go: () => { P('lead', 7, 0, .4, .5); P('lead', 11, 0, .28, .5); P('bright', 7, .02, .2, .6); drum('boom', 0, .3); puff(0, .6, .3, 'bandpass', 400, 4200, 1.2, .22); },
    tick: () => drum(K.tick, 0, K.tick === 'tom' ? .3 : 1), time: () => { P('low', K.low === 'tuba' || K.low === 'ebass' || K.low === 'sub' ? -10 : -3, 0, .4, .3); P('low', K.low === 'tuba' || K.low === 'ebass' || K.low === 'sub' ? -14 : -7, .24, .44, .8); drum('boom', .24, .4); }, pop: () => P('lead', any(FIVE), 0, .3, .12, { slide: 4, over: .1 }), whoosh: () => puff(0, .55, .5, 'bandpass', 300, 2600, 1.4, .2),
    start: () => { call('lead', 0, .1, .34, .8); chord('bright', [4, 7, 9], .4, .2, .8); drum('thud', 0, .3); drum('boom', .4, .4); jingle(.4); }, toot: () => { call('horn', 0, .1, .36, .9); chord('lead', [2, 4], .4, .24, .8); P('bright', 11, .42, .16, .8); drum('boom', .4, .45); drum('crash', .4, .13); },
    hit: () => { drum('boom', 0, .8); drum('crash', 0, .22); chord('lead', [0, 2, 4], .02, .26, .8); }, sparkle: () => [7, 9, 11, 14, 16].forEach((i, n) => P('bright', i - (K.key > 2 ? 7 : 0), n * .06, .24, .35)), lead: () => { P('lead', 0, 0, .28, .1); P('lead', 4, .1, .32, .35); P('bright', 7, .1, .16, .4); }, baton: () => { jingle(0); jingle(.11); },
    bells: () => { [0, 4, 2, 5, 7, 11, 9, 12, 14].forEach((i, n) => P('bright', i - (K.key > 2 ? 7 : 0), n * .11, .3, .7)); for (let i = 0; i < 9; i++) jingle(i * .17, i % 2 ? .06 : .11); chord('horn', [0, 4, 7], .44, .16, .9); }, caught: () => { drum('boom', 0, .7); puff(0, .4, .2, 'bandpass', 1800); call('horn', .05, .1, .34, .7); },
    climb: () => { for (let i = 0; i < 8; i++) P('lead', i, i * .085, .16 + i * .018, .1); puff(0, .7, .12, 'bandpass', 500, 3000, 1.5, .3); }, away: () => P('horn', 0, 0, .3, .7, { slide: 14, over: .7 }), night: () => { [7, 4, 2, 0].forEach((i, n) => P(n % 2 ? 'low' : 'horn', i - 7, n * .22, .3, .5)); drum('boom', .66, .4); puff(0, 1.6, .1, 'lowpass', 900, 160, 1, .5); },
    gasp: () => { puff(0, .45, .3, 'bandpass', 700, 2600, 1.6, .3); drum('boom', .5, .8); [0, 3, 6, 9].forEach((k) => on('strings', step(-7) + k, .48, .12, 1, { fade: .2 })); on('strings', step(0) + 1, .48, .08, 1, { fade: .2 }); },
    fanfare5: () => { call('horn', 0, .13, .4, 1.3); CALL.forEach((i, n) => P('brass', i - 2, n * .13, .24, n > 3 ? 1.2 : .13)); chord('brass', [-7, 0, 4], .52, .2, 1.2); drum('boom', 0, .4); drum('boom', .52, .7); drum('crash', .52, .26); [7, 9, 11, 14].forEach((i, n) => P('bright', i - (K.key > 2 ? 7 : 0), .7 + n * .12, .22, .6)); for (let i = 0; i < 6; i++) jingle(.7 + i * .15, .08); },
    fanfare: () => { [[4, 0, .16], [4, .18, .16], [4, .36, .16], [7, .54, .5], [5, 1.06, .2], [6, 1.28, .2], [7, 1.5, .25], [9, 1.76, 1.7]].forEach(([i, t, l]) => { P('brass', i - 7, t, .36, l); P('brass', i - 9, t, .22, l); P('horn', i, t, .16, l); drum('field', t, .16); }); chord('brass', [-7, 0, 4], 1.76, .22, 1.7); drum('boom', .54, .5); drum('boom', 1.76, .85); drum('crash', 1.76, .32); CALL.concat([9, 11, 14]).forEach((i, n) => P('bright', i, 2 + n * .12, .24, .6)); for (let i = 0; i < 9; i++) jingle(1.9 + i * .16, .08); },
    /* --- Carat --- */
    clack: () => { drum('rim', 0, .75, .9 + Math.random() * .2); drum('tick', 0, .4); }, till: () => { drum('spoon', 0, .3); [4, 7, 9].forEach((i, n) => P('bright', i, .05 + n * .06, .32, .7)); jingle(.12, .1); }, slip: () => { puff(0, .07, .1, 'bandpass', 2600, 3800, 2); P('bright', 4, .04, .14, .15); }, breeze: () => { puff(0, 1, .14, 'bandpass', 500, 1500, 1.2, .3); [0, 1, 2, 4, 5, 7, 8, 9, 11].forEach((i, n) => P('lead', i, .08 + n * .06, .15, .6)); },
    /* --- Petal --- */
    bloom: () => { [0, 2, 4, 7, 9, 11].forEach((i, n) => P('lead', i - 7, n * .05, .28, 1)); P('bright', 7, .3, .24, .9); },
    /* --- Chorus --- */
    yes: () => { drum('boom', 0, .7); chord('brass', [-7, -3, 0, 2], 0, .24, .13); chord('brass', [-7, 0, 2, 4], .16, .27, .6); P('bright', 7, .16, .24, .6); P('bright', 9, .2, .2, .6); puff(.1, 1.3, .3, 'bandpass', 1000, 1900, .6, .12); claps(22, 1.4, .2, .12); for (let i = 0; i < 4; i++) voice(330 + Math.random() * 280, .1 + Math.random() * .2, .6 + Math.random() * .4, .035, 620 + Math.random() * 320); },
    cheer: () => { puff(0, 2.4, .4, 'bandpass', 900, 1700, .6, .25); puff(.1, 2.2, .16, 'bandpass', 2600, 3300, .8, .4); claps(60, 2.4, .2); for (let i = 0; i < 9; i++) { const f = 300 + Math.random() * 420; voice(f, Math.random() * .9, .6 + Math.random() * .7, .035, f * (1.4 + Math.random() * .6)); } }, aww: () => { [4, 2, 1, 6, -1].forEach((i, n) => { const f = D.HZ(step(i - 7)); voice(f, n * .012, 1.05, .055, f * .68, 900); }); puff(0, 1, .1, 'bandpass', 700, 380, 1, .15); },
    honk: () => [0, .2].forEach((t) => { P('horn', -3, t, .3, .13); on('horn', step(-3), t, .3, .13); on('horn', step(-1), t, .25, .13); }), heart: () => [0, .22, .95, 1.17].forEach((t, i) => { drum('boom', t, i % 2 ? .6 : .8, .8); note(i % 2 ? 116 : 144, t, .16, .16, 'triangle', 80); }),
    horn: () => { ['brass', 'horn'].forEach((n, k) => [-7, -3, 0].forEach((i, j) => on(n, step(i), j * .02, k ? .12 : .3, 1))); puff(0, .5, .2, 'highpass', 5000); drum('boom', 0, .6); },
    /* --- Easel --- */
    undo: () => { P('lead', 4, 0, .26, .16, { slide: -14, over: .15 }); drum('scratch', 0, .2, 1.3); }, crumple: () => { for (let i = 0; i < 9; i++) puff(i * .045 + Math.random() * .03, .05, .1 + Math.random() * .16, 'bandpass', 1500 + Math.random() * 3500, 0, 1.5); drum('thud', .42, .4, 1.4); }, splat: () => { puff(0, .34, .5, 'lowpass', 1500, 180, 2); note(170, 0, .3, .5, 'sine', 48); puff(.05, .2, .22, 'bandpass', 2400, 600, 3); },
    /* --- Tide --- */
    squirt: () => puff(0, .09, .7, 'bandpass', 900 + Math.random() * 700, 300, 2.5), surge: () => { puff(0, 1.3, .6, 'bandpass', 260, 2400, .8, .4); note(70, 0, .9, .4, 'sine', 130); drum('wash', .1, .25); }, closed: () => { chord('horn', [-7, -3, 0, 4], 0, .26, .4); P('bright', 4, .1, .16, .4); puff(0, .4, .2, 'bandpass', 500, 3000, 1.2, .15); },
    /* --- Simmer: a kitchen --- */
    clink: () => { drum('spoon', 0, .5); note(2100, 0, .22, .12, 'sine'); }, chop: () => { puff(0, .045, .6, 'bandpass', 1500 + Math.random() * 500, 700, 1.4); drum('blockl', 0, .8, .9 + Math.random() * .2); }, plop: () => { note(240, 0, .16, .34, 'sine', 620); puff(.08, .7, .16, 'highpass', 4200, 6500, .7, .05); }, blaze: () => { puff(0, .9, .6, 'lowpass', 300, 1700, .8, .12); [4, 2, 4, 2].forEach((i, n) => P('horn', i, n * .16, .28, .14)); }, steam: () => puff(0, .9, .36, 'highpass', 2600, 6500, .7, .05), splash: () => puff(0, .22, .5, 'bandpass', 900 + Math.random() * 700, 2300, 1.3, .06), scrape: () => puff(0, .16, .7, 'bandpass', 2600, 1500, 3, .03), swell: () => puff(0, 2, .34, 'lowpass', 240, 1100, .8, .9),
    meow: () => { note(620, 0, .16, .2, 'sawtooth', 980, 2400); note(980, .15, .34, .2, 'sawtooth', 520, 2200); }, crash: () => { drum('pot', 0, .5); drum('pot', .07, .35, 1.3); puff(0, .3, .4, 'highpass', 3000); [2489, 3136, 1865].forEach((f, i) => note(f, i * .04, .2, .08, 'triangle')); }, slide: () => { puff(0, 1.1, .3, 'lowpass', 420, 240, 1, .15); note(72, 0, 1, .3, 'sine', 58); },
    /* --- Flight --- */
    arrive: () => { puff(0, .5, .07, 'bandpass', 900, 3200, 1, .15); P('lead', 0, .1, .16, .6); P('lead', 4, .18, .14, .9); }, second: (hot) => drum(hot ? 'tick' : 'tock', 0, hot ? 1.1 : .7), bang: () => { drum('block', 0, 1, .7); puff(0, .05, .8, 'bandpass', 1200); }, coo: () => { note(330, 0, .16, .3, 'sine', 420); note(400, .18, .3, .3, 'sine', 300); }, jet: () => puff(0, 2.4, .5, 'bandpass', 300, 1800, 1, .7), stamp: () => { drum('thud', 0, .7, .8); puff(0, .06, .3, 'bandpass', 900); },
    alarm: () => [0, .24].forEach((t) => { P('horn', 4, t, .3, .1); on('mute', step(4) - 1, t + .1, .3, .12); }), giggle: () => [0, .09, .18, .3].forEach((t, i) => note(620 - i * 60, t, .1, .26, 'triangle', 860 - i * 70)), thunk: () => { drum('boom', 0, .9, .8); puff(0, .09, .5, 'bandpass', 700); }, chime: () => call('lead', 0, .28, .3, 1.4), win: () => { call('horn', 0, .11, .42, 1); chord('lead', [2, 4, 7], .44, .22, 1); drum('boom', .44, .5); drum('crash', .44, .14); }, lose: () => { [4, 3, 2].forEach((i, n) => P('horn', i - 7, n * .22, .34, .2)); P('horn', 0, .66, .36, .8, { slide: -3, over: .7 }); drum('boom', .66, .5); },
    /* --- Battle of the Generations --- */
    bad: () => { P('horn', -5, 0, .26, .1); on('horn', step(-7) - 1, .09, .3, .22, { slide: -3, over: .2 }); drum('thud', 0, .3); }, stop: () => { drum('kick', 0, .6); P('lead', 4, 0, .32, .2); }, next: (n = 0) => { const i = n % 7 + (n > 13 ? 7 : n > 6 ? 3 : 0); P('lead', i, 0, .3, .12); P('bright', i + 4, .06, .24, .3); }, right: () => { [0, 4, 2, 5, 7].forEach((i, n) => P('bright', i, n * .07, .32, n > 3 ? .7 : .1)); jingle(.28); jingle(.4); },
    cork: (n = 0) => { note(420, 0, .07, .5, 'sine', 1500); puff(0, .05, .3, 'highpass', 2500); puff(.05, .75, .16, 'highpass', 5200, 8500, .7, .03); for (let i = 0; i < 6; i++) note(1500 + Math.random() * 1900, .12 + i * .07 + Math.random() * .04, .05, .05); P('lead', n % 7, .05, .26, .3); P('bright', n % 7 + 2, .14, .22, .4); }, best: () => { call('horn', 0, .1, .4, 1); chord('bright', [4, 7, 9], .42, .24, .9); drum('boom', .4, .5); drum('crash', .4, .18); for (let i = 0; i < 6; i++) jingle(.45 + i * .13, .08); },
    launch: () => { note(520, 0, .85, .16, 'sine', 2600); puff(0, .85, .12, 'bandpass', 1200, 5200, 2, .1); drum('boom', .9, .6); puff(.9, .5, .22, 'lowpass', 900, 200); for (let i = 0; i < 7; i++) drum('crack', 1.05 + Math.random() * .5, .1, 1.2); }, boom: () => { drum('boom', 0, .6); puff(0, .5, .22, 'lowpass', 900, 200); for (let i = 0; i < 7; i++) drum('crack', .18 + Math.random() * .5, .1, 1.2); }, horns: () => [[0, .16], [.22, .16], [.44, .5]].forEach(([t, n]) => { on('horn', step(-5), t, .3, n); on('horn', step(-3), t, .22, n); }),
    // Auld Lang Syne, an old tune anyone may use, on the lyres: [step of the scale, beats].
    auld: () => { let t = 0; [[-3, 1], [0, 1.5], [0, .5], [0, 1], [2, 1], [1, 1.5], [0, .5], [1, 1], [2, 1], [0, 1.5], [0, .5], [2, 1], [4, 1], [5, 3], [5, 1], [4, 1.5], [2, .5], [2, 1], [0, 1], [1, 1.5], [0, .5], [1, 1], [2, 1], [0, 1.5], [-2, .5], [-2, 1], [-3, 1], [0, 3]].forEach(([i, n]) => { P('bright', i, t, .34, n * .5); P('musicbox', i + 7, t, .12, .4); if (n >= 1) P('strings', i - 9, t, .07, n * .3); t += n * .3; }); jingle(t); }
  };
  // What a line sounds like in Easel: one instrument for each color on the palette, and the eraser.
  const PENS = [['marimba', 0], ['uke', 0], ['clav', 0], ['glass', 12], ['kalimba', 0], ['pan', 0], ['celesta', 0], ['flute', 0], ['bass', -12], null];
  const last = {};
  return {
    has: (name) => !!F[name],
    use(id) { K = KITS[id] || KITS.party; },
    play(name, x) { const t = now(); if (t - (last[name] === undefined ? -1 : last[name]) < .045) return; last[name] = t; if (DUCK[name]) D.duck(...DUCK[name]); F[name](x); },
    // A few notes in a row, for a phone's own taps, given as they'd be in C.
    tones(L, gap = .06) { L.forEach((f, i) => { const low = f < 262; on(low ? K.low : K.lead, 69 + 12 * Math.log2(f / 440) + K.key + (low && !['pizz', 'harp', 'ep', 'marimba', 'brass'].includes(K.low) ? -12 : 0), i * gap, .34, .3); }); },
    // Somebody joined. The next note of the family call, a step higher each time around, so the lobby slowly plays the whole tune.
    joins(n) { const k = Math.max(0, n - 1), i = CALL[k % 5] + Math.min(1, k / 5 | 0) * 2; P('lead', i, 0, .32, .14); P('lead', i + 2, .08, .28, .14); P('bright', i + 4, .16, .28, .6); jingle(.2, .08); },
    /** A stroke in Easel. m = which note (60 = middle C), at = seconds from now. */
    pen(c, m, at, g) { const p = PENS[c]; if (!p) return drum('scratch', at, .2 * g, .8 + Math.random() * .4); on(p[0], m + p[1], at, .26 * g, .22); drum('scratch', at, .05 * g, .9 + Math.random() * .3); }
  };
}
export const EFFECTS = ['touch', 'key', 'step', 'oops', 'send', 'snap', 'welcome', 'bye', 'turn', 'good', 'ding', 'open', 'nope', 'bonk', 'beep', 'go', 'tick', 'time', 'pop', 'whoosh', 'start', 'toot', 'hit', 'sparkle', 'lead', 'bells', 'climb', 'fanfare5', 'fanfare'];
