// The rounds of Flinch. One rule for all of them: pull things out of your patient without touching the sides. What changes is who's on the table, how the channels run, and what trouble there is. The card says it in one line.
// A new round is a line in here. who = PATIENTS in patients.js. way = WAYS below. level 1 to 3 = how hard: how narrow, and points are double on 3. Every game has one of each, in that order, and none comes back the same night until all of its level have been on (pick).
// you = one of the players is on the table, as their own bobblehead ($ in the line becomes their names), and who is for a crew without players.
// The switches (they do their work in rules.js): hiccup = he hiccups now and then, and whoever holds something better lets go. two = some things are long and take two people. clock = an alarm clock that has to be out before it rings. tart = a tart flies to his mouth: tap it over to the others. rock = he sways from side to side. dark = you only see what's near somebody's hand. giggly = this many times as ticklish.
export const ROUNDS = [
  { id: 'king', level: 1, who: 'king', way: 'sun', name: 'The king’s supper', news: '<b>The king swallowed the silverware.</b> Pull it all out, and don’t touch the sides.' },
  { id: 'tart', level: 1, who: 'chef', way: 'sun2', tart: 1, name: 'One more tart', news: '<b>A tart flies to his mouth.</b> Tap it over to the other table, or he eats it.' },
  { id: 'giggle', level: 1, who: 'lady', you: 1, way: 'fan', giggly: 1.8, name: 'One of your own', news: '<b>$ on the table, and very ticklish.</b> Tap the others’ patient to make them laugh. Tap yours to calm them down.' },
  { id: 'hiccup', level: 2, who: 'general', way: 'hooks', hiccup: 1, name: 'The general’s hiccups', news: '<b>He has the hiccups.</b> When his cheeks puff up, let go. Then grab it again.' },
  { id: 'sword', level: 2, who: 'general', you: 1, way: 'broad', two: 1, name: 'The swallowed sword', news: '<b>Long things take two.</b> One of you at each end, and pull together. $ on the table.' },
  { id: 'clock', level: 2, who: 'chef', way: 'waves', clock: 1, name: 'Ten to midnight', news: '<b>Get the alarm clock out first.</b> When it rings, everybody drops what they have.' },
  { id: 'dark', level: 3, who: 'lady', way: 'hooks', dark: 1, name: 'Lights out', news: '<b>You only see what’s near your hand.</b> Double points.' },
  { id: 'rock', level: 3, who: 'general', way: 'waves', rock: 1, hiccup: 1, name: 'Seasick', news: '<b>He sways, and he has the hiccups.</b> Move with him. Double points.' },
  { id: 'feast', level: 3, who: 'king', way: 'maze', tart: 1, two: 1, name: 'The whole banquet', news: '<b>Long ways out, long things, and tarts.</b> Double points.' }
];
/** Three rounds for a game, from easy to hard: whatever wasn't on yet tonight. been = ids that were. The very first one of a night is always the plainest. And one of the three has a player on the table, as long as there's one left. */
export function pick(been = [], rnd = Math.random) { const out = []; for (const l of [1, 2, 3]) { const all = ROUNDS.filter((r) => r.level === l), L = all.filter((r) => !been.includes(r.id)), q = L.length ? L : all, you = l > 1 && !out.some((r) => r.you) ? q.filter((r) => r.you) : [], z = you.length ? you : q; out.push(been.length || l > 1 ? z[Math.floor(rnd() * z.length)] : q[0]); } return out; }
// How the channels run, from where something is stuck to the way out. A belly is a grid of squares one channel wide: [0, 0] is its middle, 3 to the left and right and 2 up and down are still inside, and 4 (or 3 up and down) is out. Two channels may lie right next to each other, but never closer than 1.
// The right patient has them the other way round, so it's the same for both. rest = where along the way (0 to 1) something stays when it slips, so nobody has to start all over. wide = more room than usual.
export const WAYS = {
  // To try it: four short ones in a flat belly.
  try: [{ p: [[-1, -.9], [-2.4, -.7], [-4.3, -.7]] }, { p: [[1, -.9], [2.4, -.7], [4.3, -.7]] }, { p: [[-.9, .9], [-1.6, 1.2], [-2.2, 3.2]] }, { p: [[.9, .9], [1.6, 1.2], [2.2, 3.2]] }],
  // Short ways out, all around.
  sun: [{ p: [[-1, -1], [-1.8, -1.8], [-2.5, -2.8]] }, { p: [[-1.6, 0], [-4.3, 0]] }, { p: [[-1.5, 1.1], [-3, 2.4]] }, { p: [[0, .8], [0, 3.3]] }, { p: [[1.5, 1.1], [3, 2.4]] }, { p: [[1.6, 0], [4.3, 0]] }, { p: [[1, -1], [1.8, -1.8], [2.5, -2.8]] }],
  sun2: [{ p: [[-.5, -1.2], [-1, -3.3]] }, { p: [[-1.5, -.6], [-4.2, -1]] }, { p: [[-1.4, .7], [-4.2, 1.2]] }, { p: [[-.5, 1.3], [-1, 3.3]] }, { p: [[1, 1.2], [1.9, 3]] }, { p: [[1.4, 0], [2.6, .4], [4.3, .5]] }, { p: [[1.1, -1.2], [2.6, -2.6]] }],
  // A little curve in each.
  fan: [{ p: [[-.2, -.9], [-1.3, -1.3], [-1.4, -3.3]] }, { p: [[-1.3, 0], [-2.6, -.2], [-3.9, -1.2]] }, { p: [[-1.4, 1.1], [-2.8, .8], [-4, 1.3]] }, { p: [[0, .5], [-.6, 1.6], [-.2, 3.3]] }, { p: [[1.1, 1.1], [1.3, 2.2], [2.4, 3]] }, { p: [[1.4, .1], [2.8, .5], [4.3, .1]] }, { p: [[1, -1], [2.2, -1.1], [2.6, -2.9]] }],
  // Around one corner.
  hooks: [{ p: [[0, -1], [-2, -1], [-2, -3.3]], rest: [.5] }, { p: [[-1, 0], [-3, 0], [-3, 1], [-4.2, 1.2]], rest: [.5] }, { p: [[-1.2, 2], [-1, 1], [0, 1], [0, 3.3]], rest: [.5] }, { p: [[1, 0], [3, 0], [3, -1], [3.9, -1.5]], rest: [.5] }, { p: [[1, 1], [2.1, 1], [2.1, 2], [2.3, 3.2]], rest: [.5] }, { p: [[1, -1], [1, -3.4]] }],
  waves: [{ p: [[0, -.8], [-1, -1.6], [-2, -.7], [-2.7, -2.7]], rest: [.5] }, { p: [[-1, .1], [-2, .7], [-3, -.1], [-4.3, .3]], rest: [.5] }, { p: [[0, .7], [-.5, 1.7], [-1.7, 1.7], [-2, 3.2]], rest: [.5] }, { p: [[1, .9], [.8, 2.2], [2, 1.7], [2.8, 2.7]], rest: [.5] }, { p: [[1, -.2], [2, .5], [3, -.3], [4.3, .1]], rest: [.5] }, { p: [[1, -1.4], [2, -1.9], [3.5, -1.9]] }],
  // For long things: fewer, and wider.
  broad: [{ p: [[-.6, -.9], [-1.9, -1.4], [-2.4, -3]], wide: 1.25 }, { p: [[-1, .5], [-2.4, .6], [-4.2, 1]], wide: 1.25 }, { p: [[.2, .8], [.2, 2], [-.2, 3.3]], wide: 1.25 }, { p: [[1.2, .3], [2.5, .4], [3.8, 1.7]], wide: 1.25 }, { p: [[.9, -1], [2.1, -1.2], [3.2, -2.3]], wide: 1.25 }],
  // The long way home.
  maze: [{ p: [[0, -1.2], [0, 0], [-1, 0], [-1, -1], [-2, -1], [-2, -3.2]], rest: [.3, .65] }, { p: [[0, 1], [-2, 1], [-2, 0], [-4.3, 0]], rest: [.5] }, { p: [[-1.8, 2], [1, 2], [1, 3.3]], rest: [.5] }, { p: [[1, 1], [2, 1], [2, 0], [1, 0], [1, -1], [2, -1], [2, -3.2]], rest: [.3, .65] }, { p: [[3, -1], [3, 1], [4.2, 1.3]], rest: [.5] }]
};
