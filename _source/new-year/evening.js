// The music of every page that isn't a game: a warm band on a rooftop on the last night of the year. People leave this one on for a long time, so nothing in it is loud, high or sharp:
// an electric piano, a guitar, a round bass, a shaker and a conga, and a tune that says a few notes and then waits. It has whole stretches without a tune, and a turn takes two minutes.
// The second time around the guitar has the tune, so it's four minutes before anything comes back the same.
// It is in the key of the party, whose effects play over it.
import { SCORES } from '../sound/scores.js';
SCORES.evening = {
  id: 'evening', beats: 4, grid: 4, key: 5, swing: .14, room: [1.7, .65], bpm: 96, loud: { s: 1.25, 1: 1.25, 2: 1.25, 3: 1.25 }, form: 'CABCDB', gains: { nylon: 1.1 },
  chords: { A: 'C6 Am7 Dm7 G9 C6 Am7 FM7 G9', B: 'FM7 Em7 Dm7 CM9 FM7 Em7 Dm7 Gs', C: 'Am9 FM7 CM9 G9 Am9 FM7 Dm9 G9', D: 'C6 Am7 FM7 Fm6 Em7 Am7 Dm7 G9' }, parts: [
    { i: 'thud', hit: 'x.....x.x.......', v: .15, echo: 0 }, { i: 'rim', hit: '....x.......x...', v: .05, pan: .2, echo: .25 }, { i: 'shaker', hit: 'o.x.o.x.o.x.o.xo', v: .05, pan: .4 }, { i: 'conga', hit: '......o....x..o.', v: .07, pan: -.35, off: 'C' },
    { i: 'bass', bass: 'R-----5---R-5---', v: .14, echo: .04 }, { i: 'ep', comp: 'x-------..o-----', v: .085, pan: -.15, echo: .25, strum: .02, mid: 61 }, { i: 'nylon', comp: '......x-......o-', v: .06, pan: .35, echo: .2, strum: .015, mid: 65, on: 'ABD' }, { i: 'nylon', arp: '..0...1.2...3.1.', v: .075, pan: .35, echo: .25, let: 0, mid: 64, on: 'C' },
    { i: 'pad', comp: 'x---------------', v: .028, echo: .5, mid: 60, strum: 0, on: 'BD' },
    { i: ['vibes', 'nylon'], v: .15, pan: .08, echo: .35, oct: -1, line: {
      A: ['0---7---4-------', '9-----7-4-------', '5---9---c-----9-', 'b-------7-------', '0---7---4-------', 'c-----b-9-------', '9---7---4---2---', 'B---------------'],
      B: ['....c---9-------', '....b---7-------', '....9---5-----4-', '4---------------', '....c---e-------', '....e---b-------', '9---c---9---5---', '7---------------'],
      D: ['g-----e-c-------', '9---7-----------', 'c-----b-9-------', '8---5-----------', '7-----9-b-------', 'c---9-----------', '9---5---4---2---', '2---B-----------'] } }
  ]
};
