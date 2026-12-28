// The music between Tempo's rounds, light (.5): bass, a hat, chords and the marimba. While the clock runs there's none at all (still() in sound.js).
// The whole band is a bouncy, shuffling street band with a slapped bass, a cowbell and a marimba.
// It is in the key of the party, whose effects play over it. A steady beat could count the seconds for you, so every round plays it at another speed, and none of them fits a second.
import { SCORES } from '../sound/scores.js';
export const SPEEDS = [104, 133, 93, 142, 111];
SCORES.bump = {
  id: 'bump', beats: 4, grid: 4, key: 5, swing: .3, room: [.7, .3], bpm: SPEEDS[0], loud: { s: .6, 1: 1, 2: 1, 3: 1 }, form: 'ABAC',
  chords: { A: 'C7 C7 F7 C7 Am7 D7 G7 C7', B: 'F7 F7 C7 C7 D7 D7 G7 G7', C: 'C7 C7 F7 F7 C7 A7 D7,G7 C7' }, parts: [
    { i: 'kick', hit: 'X..x..x.X..x....', v: .25, echo: 0 }, { i: 'clap', hit: '....x.......x...', v: .13, echo: .14 }, { i: 'hat', hit: 'o.xoo.xoo.xoo.xx', v: .15, pan: .3, lv: 's123' }, { i: 'cow', hit: 'x..x....x..x..x.', v: .06, pan: -.4 },
    { i: 'conga', hit: '......x....x..xx', v: .13, pan: -.3 }, { i: 'congal', hit: '..x.....x.......', v: .13, pan: -.2 },
    { i: 'ebass', bass: 'R..8..R.5.8..R.a', v: .17, echo: .02, lv: 's123' }, { i: 'tuba', bass: 'R.......5.......', v: .06, echo: .03 }, { i: 'clav', comp: '..x..x....x..x..', v: .075, pan: .4, echo: .1, mid: 66, gate: .5, lv: 's123' },
    { i: ['marimba', 'brass'], v: .22, pan: .05, echo: .16, let: 2, lv: 's123', line: {
      A: ['0..4..7.a..7....', '..c.a.7...4.0...', '5..9..c.e..c....', '..c.a.7...4.7...', '9..c..9.7..4....', '..6.9.c...e.c...', 'b..7..5.b..e....', 'c..c....7.a.c...'],
      B: ['9.9..c..9.9..5..', '........c.e.c.9.', '7.7..a..7.7..4..', '........a.c.a.7.', '6.6..9..6.6..2..', '........9.c.9.6.', '7.b..e..h..e..b.', 'j..j..h.e.b.7...'] } }
  ]
};
