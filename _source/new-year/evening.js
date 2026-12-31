// The music of every page that isn't a game: the street gets ready for the last night of the year. It's lively, because the games are: congas, claps on two and four, a bass that skips,
// a ukulele on the offbeat, and horns that answer. People leave it on for a long time, so the tune stays in the middle, never shrill, and there are stretches with only the groove.
// A turn takes almost two minutes, and the second time around a muted trumpet has the tune, so it's nearly four before anything comes back the same.
// It is in the key of the party, whose effects play over it.
import { SCORES } from '../sound/scores.js';
SCORES.evening = {
  id: 'evening', beats: 4, grid: 4, key: 5, swing: .1, room: [1.1, .4], bpm: 122, loud: { s: 1.22, 1: 1.22, 2: 1.22, 3: 1.22 }, form: 'CABACDB', gains: { marimba: 1.1, mute: .95 },
  chords: { A: 'C Am F G C Am Dm,G C', B: 'F G Em Am F G C C7', C: 'Am F C G Am F Dm G', D: 'Dm G C Am Dm G F,G C' }, parts: [
    { i: 'kick', hit: 'X.....x.X.......X.....x.X..x....', v: .17, echo: 0 }, { i: 'clap', hit: '....x.......x...', v: .085, echo: .18, off: 'C' }, { i: 'rim', hit: '....x.......x..o', v: .07, pan: .2, echo: .2, on: 'C' }, { i: 'shaker', hit: 'o.xoo.xoo.xoo.xo', v: .06, pan: .4 },
    { i: 'conga', hit: '..x...xx..x...x.', v: .1, pan: -.35 }, { i: 'congal', hit: 'x..x....x.......', v: .09, pan: -.2 }, { i: 'cow', hit: 'x.....x...x.....', v: .035, pan: .5, echo: .15, on: 'BD' }, { i: 'field', hit: '................................................................................................................o.o.o.x.x.xxxxXX', v: .09, pan: .1, echo: .15 },
    { i: 'ebass', bass: 'R..R..5.R.8.5.a.', v: .13, echo: .03 }, { i: 'uke', comp: '..x...x...x...x.', v: .09, pan: -.35, echo: .08, mid: 65, gate: .6 }, { i: 'clav', comp: '...x..x....x..x.', v: .045, pan: .4, echo: .1, mid: 62, gate: .5, on: 'BC' }, { i: 'brass', comp: '..............x-x...............', v: .085, pan: -.2, echo: .2, mid: 62, gate: .5, on: 'BD' },
    { i: ['marimba', 'mute'], v: .16, pan: .08, echo: .22, oct: -1, let: 3, line: {
      A: ['0..4..7.9.7.4...', '9..7..4.0.......', '5..9..c.9.7.5...', '7..b..e.b.......', '0..4..7.9.7.4...', 'c..b..9.7.4.....', '5.9.c.9.7.b.e.b.', 'c...7...c.......'],
      B: ['c.c...9.c...h...', 'b.b...7.b...e...', 'b.b...7.b...g...', 'g..e..c.9.......', 'c.c...9.c...h...', 'e.e...b.e...j...', 'j..g..e.c.......', '................'],
      D: ['9...5.9.c...9...', '..b.e.b.7.......', '7...4.7.c...7...', '..9.c.9.4.......', '9...5.9.c...e...', '..h.e.b.7.......', '9.c.9.5.b.e.b.7.', 'c.......c.......'] } }
  ]
};
