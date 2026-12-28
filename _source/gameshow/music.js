// The music under every game on the big screen, made in code like the effects (sound.js plays it, host.js says when). No recordings and nobody's songs.
// A tune is { step, fast, play(n, at, level) }: play() writes one sixteenth note, number n, "at" seconds from now. step and fast = seconds from one to the next.
// level: .25 = nothing with a beat (slow bells, and in Tempo a warm sound under them), .5 = light, 1 = the whole band, 2 = the last stretch.
import { feudTune } from './music-feud.js';
const UP = (f, n) => f * 2 ** (n / 12), C3 = 130.81, C5 = 523.25;
// Melodies: one sign for every sixteenth. 0 is the C in the middle of the staff, then up by half steps to z. A G F E D B are the notes just under it, a dot is a rest.
const LOW = { D: -10, E: -8, F: -7, G: -5, A: -3, B: -1 }, pitch = (c) => (c === '.' ? null : c in LOW ? LOW[c] : parseInt(c, 36));

export function makeTunes(ring, blow, swell) {
  const LOUD = 1.6, note = (f, at, len, g, ...more) => ring(f, at, len, g * LOUD, ...more), puff = (at, len, g, ...more) => blow(at, len, g * LOUD, ...more);
  const LEAD = {
    marimba: (f, at, g) => { note(f, at, .3, g, 'sine'); note(f * 4, at, .06, g * .28, 'sine'); },
    whistle: (f, at, g) => { note(f * .97, at, .42, g * .62, 'sine', f); puff(at, .1, g * .16, 'bandpass', f * 2, 0, 6, .03); },
    bell: (f, at, g) => { note(f, at, .8, g * .6, 'sine'); note(f * 2.76, at, .3, g * .16, 'sine'); },
    pluck: (f, at, g) => note(f, at, .2, g * .7, 'sawtooth', 0, 1500),
    low: (f, at, g) => { note(f / 2, at, .17, g, 'triangle', 0, 1300); note(f, at, .05, g * .3, 'square', 0, 1800); },
    horn: (f, at, g) => { note(f, at, .22, g * .42, 'sawtooth', 0, 1700); note(f * 1.006, at, .22, g * .3, 'sawtooth', 0, 1300); }
  };
  // The warm sound under Tempo's clock: a few soft notes that slowly come and go, all from one scale, so any of them fit together.
  // Nothing in it can be counted. A new one comes when another has died away, each lasts as long as chance has it, and no two are a bit out of tune, because that would throb.
  let voices = [];
  function warm(at) {
    const now = performance.now() / 1000 + at; voices = voices.filter((v) => v.end > now); if (voices.length > 5) return;
    const free = [-5, 2, 4, 7, 9, 11, 14, 16, 19].filter((k) => !voices.some((v) => v.k === k)), k = free[Math.floor(Math.random() * free.length)], len = 3.5 + Math.random() * 5;
    voices.push({ k, end: now + len * (.6 + Math.random() * .25) }); swell(UP(C3 * 2, k), at + Math.random() * .3, len, (k < 5 ? .034 : .025) * LOUD);
  }
  // chords = one a bar, as [half steps above C, minor or not]. lines = the melody, one a bar; it goes round, and every other time it changes instruments. drums = how much of them.
  const tune = ({ step, fast = step * .84, key = 0, chords, lines, lead, other = lead, drums = 1, swing = 0, pad = false }) => ({
    step, fast,
    play(n, at, level) {
      const s = n % 16, bar = n / 16 | 0, [up, minor] = chords[bar % chords.length], root = UP(C3, (key + up) % 12), tones = [0, minor ? 3 : 4, 7];
      if (level < .5) { if (pad) warm(at); if (Math.random() < .08) note(UP(root * (Math.random() < .4 ? 1 : 2), tones[Math.random() * 3 | 0]), at + Math.random() * step, 3 + Math.random() * 2, .09, 'sine'); return; }   // at any moment, never on a beat
      const t = at + (s % 2 ? step * swing : 0), full = level >= 1, hot = level > 1;
      if (s === 0 || s === 8 || (full && s === 6) || (hot && s === 14)) note(s === 8 ? root * .749 : root, t, .24, .17, 'triangle', 0, 620);
      if (s % 8 === 4 || (full && (s === 7 || s === 14))) tones.forEach((k, i) => note(UP(root * 2, k), t + i * .011, .13, .03, 'triangle'));
      if (full && drums) {
        if (s === 0 || (hot && s % 4 === 0)) note(115, t, .13, .3 * drums, 'sine', 45);
        if (s % 8 === 4) puff(t, .07, .1 * drums, 'bandpass', 1900, 0, 1); if (s % 2 === 0) puff(t, .03, (s % 4 ? .045 : .025) * drums, 'highpass', 8000); if (s === 11 && bar % 2) note(880, t, .05, .05 * drums, 'sine', 740);
        if (bar % 8 === 7 && s > 11) puff(t, .06, .1 * drums, 'bandpass', 1300 + s * 90, 0, 2);
      }
      const lap = bar / lines.length | 0, p = pitch(lines[bar % lines.length][s]);
      if (p !== null && (bar > 1 || full)) LEAD[lap % 2 ? other : lead](UP(C5, p + key), t, full ? .1 : .07);
    }
  });
  const I = [0], ii = [2, 1], iii = [4, 1], IV = [5], V = [7], vi = [9, 1];
  return {
    // Easel: hands in pockets, whistling, a pencil behind the ear. It's in C, and so is every line somebody draws.
    doodle: tune({ step: .125, swing: .22, lead: 'marimba', other: 'whistle', chords: [I, vi, IV, V, I, vi, IV, V, IV, V, iii, vi, IV, V, I, I],
      lines: ['4..7..9.7..4....', '0..4..9.7..4....', '5..9..c.9..5....', '7...2..4.5.2....', '4..7..9.7..c....', 'c..9..7.4..0....', '5.7.9...5.4.2...', 'B..2..5.4...2...', '9.....c...9.....', 'b.....7.......7.', '7...4...7..b....', 'c.....9.........', '5..9..c...9.....', 'b..7..2...5.4.2.', '0..4..7..4..0...', '................'] }),
    // Carat: a hotel lounge with a chandelier.
    wheel: tune({ step: .14, swing: .1, key: 3, lead: 'bell', other: 'marimba', drums: .6, chords: [I, vi, ii, V, iii, vi, ii, V],
      lines: ['7.....4...7...b.', '9.......4.......', '5.....9...c.....', 'b.....7...5.....', '7.....b...e.....', 'c.......9.......', '9...5...2...5...', '4...2...B.......'] }),
    // Chorus: a disco band, in a file of its own.
    feud: feudTune({ note, puff }),
    // Tempo has no beat while its clock runs, because it would count the seconds for you.
    tempo: tune({ pad: true, step: .127, swing: .08, key: 7, lead: 'pluck', other: 'marimba', chords: [vi, IV, I, V], lines: ['9..9..c.9..7....', '5..5..9.5..4....', '4..7..c.7..4....', '2..7..b.7.......'] }),
    shade: tune({ step: .121, key: 2, lead: 'pluck', other: 'bell', chords: [vi, vi, IV, V, vi, vi, ii, iii], lines: ['9..c..9...4.....', '9..c..e...c.....', '9...5..9...c....', 'b...7..b...e....', '9..c..9...4.....', 'g..e..c...9.....', '5..9..e...9.....', '8...4...B.......'] }),
    // Petal: a music box in the garden. Light on the drums, because somebody is reading out numbers.
    bingo: tune({ step: .15, key: 5, lead: 'bell', other: 'marimba', drums: .35, chords: [I, IV, I, V, vi, IV, V, I], lines: ['4...7...c...7...', '9...5...9.......', '7...4...0...4...', '2...7...........', '9...c...g...c...', '9.......5.......', '7...b...e...b...', 'c...............'] }),
    // Ruse: tiptoeing down a hallway.
    ruse: tune({ step: .148, lead: 'low', other: 'marimba', drums: .5, chords: [vi, vi, ii, [4], vi, IV, ii, [4]], lines: ['9...c...b.9.....', '4...8...9.......', '5...9...8.5.....', '4...8...b.......', '9...c...g...e...', 'c...9...5.......', 'e...c...9...5...', '8.b.8...4.......'] }),
    // Echo: the same few notes, then again, a little different.
    differ: tune({ step: .128, swing: .12, key: 7, lead: 'marimba', other: 'pluck', chords: [I, I, vi, vi, IV, IV, V, V], lines: ['0.4.7...4.......', '0.4.9...4.......', '9.7.4...7.......', '9.7.4...0.......', '5.9.c...9.......', '5.9.e...9.......', 'b.7.2...7.......', 'b.7.5...2.......'] }),
    // Seek: off on an expedition.
    seek: tune({ step: .134, swing: .06, key: 10, lead: 'whistle', other: 'marimba', chords: [I, V, vi, IV, I, V, IV, I], lines: ['0...4...7.....7.', '7...5...2.......', '4...0...4.....7.', '9.......5.......', '7...c...b...7...', '5...2...7.......', '9.7.5...4.2.....', '0...............'] }),
    // Battle of the Generations: a street party on the thirty-first.
    party: tune({ step: .117, swing: .1, key: 5, lead: 'marimba', other: 'horn', chords: [I, IV, V, I, vi, ii, V, I], lines: ['7.7.4..7..c.7...', '9..9..c.9.......', 'b.b.7..b..e.b...', 'c..7..4.0.......', '9.9.c..9..e.c...', '9..5..9.5.......', '7..9..b..7.b.e..', 'c...c.c.........'] })
  };
}
