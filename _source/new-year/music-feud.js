// Chorus's own tune: a bright disco band. Four chords that go round: F, D minor, G minor and C.
// n counts sixteenths. level: .5 = the band warms up, 1 = the whole band, 2 = something's at stake, 3 = somebody just won.
const CHORDS = [[174.6, 0, 4, 7], [146.8, 0, 3, 7], [196, 0, 3, 7], [130.8, 0, 4, 7]], up = (f, k) => f * 2 ** (k / 12), F = 349.2;
// Two tunes that answer each other, in half steps above F. _ = rest.
const _ = 99, A = [[12, _, _, 9, _, _, 7, _, 9, _, 12, _, 14, _, 12, _], [9, _, _, 5, _, _, 9, _, 5, _, _, _, _, _, _, _], [10, _, _, 7, _, _, 5, _, 7, _, 10, _, 12, _, 14, _], [16, _, 14, _, 12, _, _, _, 7, _, 7, _, 7, _, _, _]].map((r) => r.map((k) => (k === 16 ? 14 : k)));
const B = [[17, _, 17, _, _, 16, _, 14, _, _, 12, _, _, _, _, _], [14, _, 14, _, _, 12, _, 9, _, _, 5, _, _, _, _, _], [10, _, 10, _, _, 12, _, 14, _, _, 17, _, _, _, 14, _], [11, _, _, 11, _, _, 11, _, 14, _, 14, _, 19, _, _, _]];
const BASS = [0, _, 12, _, 0, _, 12, 7, 0, _, 12, _, 0, 7, 12, _], CHANK = [0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1];
const SOFT = .62; // keeps the band as loud as the other games' music, and clear of the effects
export const feudTune = (play) => {
  const note = (f, at, len, g, ...more) => play.note(f, at, len, g * SOFT, ...more), puff = (at, len, g, ...more) => play.puff(at, len, g * SOFT, ...more);
  const drums = (s, at, level) => {
    if (s % 4 === 0) note(135, at, .16, level < 1 ? .36 : .46, 'sine', 42); if (level >= 1 && (s === 4 || s === 12)) { puff(at, .13, .3, 'bandpass', 1700, 0, .8); puff(at + .012, .1, .2, 'bandpass', 2300, 0, .8); }
    if (s % 4 === 2) puff(at, .09, level < 1 ? .06 : .13, 'highpass', 7200); else if (level >= 1) puff(at, .025, .05, 'highpass', 8500); if (level === 3 && s % 2) puff(at, .04, .1, 'highpass', 5600);
  };
  const tense = (n, at) => {
    // One note that won't let go, a clock on top, and a line that keeps climbing.
    const s = n % 16, bar = (n / 16 | 0) % 4; if (s % 4 === 0) note(120, at, .18, .6, 'sine', 40); if (s % 2 === 0) note(bar === 3 && s > 7 ? 82.4 : 73.4, at, .12, .2, 'sawtooth', 0, 620); if (s % 4 === 0) note(s % 8 ? 1500 : 1900, at, .035, .1, 'square', 0, 3800); if (s % 2) puff(at, .03, .09, 'highpass', 7800);
    if (s % 8 === 6) [293.7, 349.2, 440].forEach((f) => note(f * (bar === 3 ? 1.122 : 1), at, .16, .05, 'sawtooth', 0, 1700)); if (bar === 3 && s > 9) puff(at, .07, .1 + (s - 9) * .025, 'bandpass', 1900, 0, .8);
  };
  return {
    step: .125, fast: .11,
    play(n, at, level) {
      if (level === 2) return tense(n, at);
      const s = n % 16, bar = (n / 16 | 0) % 4, half = (n / 64 | 0) % 4, [root, ...tri] = CHORDS[bar], full = level >= 1; drums(s, at, level);
      const b = BASS[s]; if (b !== _ && (full || s % 4 === 0)) note(up(root / 2, b), at, full ? .13 : .22, full ? .24 : .16, 'sawtooth', 0, 560);
      if (CHANK[s] && (full || s % 8 === 2)) tri.forEach((k) => note(up(root * 2, k), at, .055, .05, 'square', 0, 2600)); if (s === 0) tri.forEach((k) => note(up(root * 2, k), at, 1.5, .03, 'triangle'));
      const m = (half % 2 ? B : A)[bar][s]; if (m !== _ && (level === 3 || (full && half !== 0))) { note(up(F, m), at, .2, .1, 'sawtooth', 0, 2100); note(up(F, m) * 1.005, at, .2, .06, 'square', 0, 1500); if (level === 3) note(up(F * 2, m), at, .22, .07, 'triangle'); }
      if (half === 3 && bar === 3 && s > 11 && full) puff(at, .08, .24, 'bandpass', 1500 - s * 50, 0, 1.2); if (level === 3 && s === 0 && bar % 2 === 0) puff(at, .9, .16, 'highpass', 5200);
    }
  };
};
