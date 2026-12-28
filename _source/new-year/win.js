// The music of the ending: a drumroll while everybody waits, then a street party for the winners. Four on the floor, claps, a cowbell and a horn section with the tune on top.
// Both are in the key of the party, whose effects (pops, cheers, booms) play over them. Our own tune, like everything in ../sound/.
import { SCORES } from '../sound/scores.js';
SCORES.roll = {
  id: 'roll', beats: 4, grid: 8, key: 5, swing: 0, room: [1.4, .5], bpm: 126, loud: { s: 1, 1: 1, 2: 1, 3: 1 }, form: 'A', chords: { A: 'Gs G' }, parts: [
    { i: 'field', hit: 'xoooxoooxoooxooo', v: .13, pan: .1, echo: .2 }, { i: 'snare', hit: 'oooooooo', v: .05, pan: -.15, echo: .2 }, { i: 'boom', hit: 'X...............', v: .16, echo: .2 }, { i: 'strings', comp: 'x-------------------------------', v: .06, mid: 74, strum: 0, echo: .4 }, { i: 'tuba', bass: 'R-------R-------', v: .07, echo: .1 }
  ]
};
SCORES.win = {
  id: 'win', beats: 4, grid: 4, key: 5, swing: .05, room: [1.2, .4], bpm: 132, loud: { s: 1, 1: 1, 2: 1, 3: 1 }, form: 'ABCAB', gains: { brass: .9 },
  chords: { A: 'C Am F G C Am F,G C', B: 'F G Em Am F G C C7', C: 'C C F F C C G G' }, parts: [
    { i: 'kick', hit: 'X...X...X...X..x', v: .2, echo: 0 }, { i: 'clap', hit: '....X.......X...', v: .13, echo: .2 }, { i: 'clap', hit: '........x.x.x...', v: .13, pan: -.4, echo: .3, on: 'C' }, { i: 'ohat', hit: '..x...x...x...x.', v: .11, pan: .25, off: 'C' }, { i: 'tamb', hit: 'oxoxoxoxoxoxoxox', v: .06, pan: .45 },
    { i: 'cow', hit: 'x..x..x...x.x...', v: .06, pan: -.4 }, { i: 'conga', hit: '...x..x....x..xx', v: .11, pan: -.3 }, { i: 'field', hit: '............ooxx................................xxxxxxxxXXXXXXXX', v: .13, pan: .15, echo: .15 }, { i: 'crack', hit: '..........................................x.xx....x.............', v: .08, pan: -.7, echo: .5 },
    { i: 'ebass', bass: 'R.8.R.8.R.8.5.a.', v: .13, echo: .02, off: 'C' }, { i: 'ebass', bass: 'R..R..8.........', v: .14, echo: .02, on: 'C' }, { i: 'tuba', bass: 'R---....5---....', v: .06, echo: .06 },
    { i: 'uke', comp: '..x...x...x...x.', v: .09, pan: -.35, mid: 69 }, { i: 'clav', comp: '..x..xx...x.x.xx', v: .055, pan: .45, echo: .1, mid: 69, gate: .5, off: 'C' }, { i: 'strings', comp: 'x---------------', v: .05, pan: .3, echo: .35, mid: 74, strum: 0, off: 'C' }, { i: 'brass', comp: '......x.......x.', v: .17, pan: -.25, echo: .15, mid: 65, gate: .5, on: 'B' },
    { i: ['brass'], v: .2, pan: .06, echo: .22, let: 2, third: 3, line: {
      A: ['0.7.4.9.c---c.e.', 'g..g..e.c---....', '9.c.h.g.h---..h.', 'j..h..g.e---....', 'g.j.g.e.c---c.e.', 'g..g..j.l---....', 'l.j.h.g.h.g.e.b.', 'c..c..c.c-------'],
      B: ['l--l--j.h---....', 'j--j--h.e---....', 'g--g--e.b---....', 'c.e.g.e.c---....', 'l--l--j.h---..h.', 'j.h.j.l.n---....', 'o--j--g.j--g--e.', 'c.c.c...c.......'],
      C: ['0.7.4.9.c.......', '........c.c.c...', '0.5.9.c.h.......', '........h.h.h...', '4.7.c.g.j.......', '........j.j.j...', '7.7.b.b.e.e.h.h.', 'j.j.j.j.j.......'] } },
    { i: 'lyre', v: .12, pan: -.1, echo: .3, let: 2, line: { A: ['0.7.4.9.c---c.e.', 'g..g..e.c---....', '9.c.h.g.h---..h.', 'j..h..g.e---....', 'g.j.g.e.c---c.e.', 'g..g..j.l---....', 'l.j.h.g.h.g.e.b.', 'c..c..c.c---g.j.'], B: ['............c.h.', '............b.e.', '............7.b.', '............9.c.', '............c.h.', '............b.e.', 'o--j--g.j--g--e.', 'c.c.c...c.e.g.j.'] } }
  ]
};
