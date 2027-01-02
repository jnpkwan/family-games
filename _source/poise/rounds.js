// The rounds of Flinch. One rule for all of them: pull things out of your patient without touching the sides. What changes is who's on the table, how the channels run, and what trouble there is. The card says it in one line.
// A new round is a line in here. who = PATIENTS in patients.js. way = WAYS below. level 1 to 3 = how hard: how narrow, and points are double on 3. Every game has one of each, in that order, and none comes back the same night until all of its level have been on (pick).
// you = one of the players is on the table, as their own bobblehead ($ in the line becomes their names), and who is for a crew without players.
// The switches (they do their work in rules.js):
//   hiccup = he hiccups now and then, and whoever holds something better lets go.      peek = he's asleep, and opens his eyes now and then: then nobody may move.
//   two = some things are long and take two people.                                    hot = the tweezers get hot, so a friend has to go on.
//   clock = an alarm clock that has to be out before it rings.                         butter = whatever nobody holds slides back in.
//   tart = a tart flies to his mouth: tap it over to the others.                       live = some things run to and fro until somebody has them (live names which).
//   rock, breath = he sways from side to side, or goes up and down.                    gold = the longest way out is full of gold.
//   dark = you only see what's near somebody's hand.                                   giggly = this many times as ticklish.
export const ROUNDS = [
  // ---------- 1: short ways, and one new thing at a time
  { id: 'king', level: 1, who: 'king', way: 'sun', name: 'The king’s supper', news: '<b>The king swallowed the silverware.</b> Pull it all out, and don’t touch the sides.' },
  { id: 'tart', level: 1, who: 'chef', way: 'sun2', tart: 1, name: 'One more tart', news: '<b>A tart flies to his mouth.</b> Tap it over to the other table, or he eats it.' },
  { id: 'giggle', level: 1, who: 'lady', you: 1, way: 'fan', giggly: 1.8, name: 'One of your own', news: '<b>$ on the table, and very ticklish.</b> Tap the others’ patient to make them laugh. Tap yours to calm them down.' },
  { id: 'canary', level: 1, who: 'diva', way: 'star', live: 'canary', name: 'The diva’s canary', news: '<b>The canaries won’t sit still.</b> Wait for one, then grab it. They’re worth double.' },
  { id: 'butter', level: 1, who: 'chef', way: 'fan', butter: 1, name: 'Buttered fingers', news: '<b>Everything is buttered.</b> Let go, and it slides back in. A friend can catch it on the way.' },
  { id: 'gold', level: 1, who: 'captain', way: 'sun2', gold: 1, name: 'The captain’s gold', news: '<b>The longest way out is full of gold.</b> Every piece is worth three times as much.' },
  { id: 'nap', level: 1, who: 'granny', way: 'star', breath: 1, name: 'Granny’s nap', news: '<b>She breathes in, and she breathes out.</b> Move up and down with her.' },
  { id: 'jester', level: 1, who: 'jester', way: 'sun', giggly: 2.6, name: 'Easy to please', news: '<b>The jester laughs at everything.</b> A few taps and he shakes. Keep yours calm.' },
  { id: 'hocus', level: 1, who: 'magician', way: 'fan', hiccup: 1, name: 'Hic, hocus, pocus', news: '<b>He has the hiccups.</b> When his cheeks puff up, let go. Then grab it again.' },
  { id: 'hungry', level: 1, who: 'chef', you: 1, way: 'sun', tart: 1, name: 'Feeding time', news: '<b>$ on the table, and still hungry.</b> Tap the tarts over to the others.' },
  { id: 'knight', level: 1, who: 'knight', way: 'broad', two: 1, name: 'The knight’s sword', news: '<b>Long things take two.</b> One of you at each end, and pull together.' },
  { id: 'finders', level: 1, who: 'captain', you: 1, way: 'star', gold: 1, name: 'Finders, keepers', news: '<b>$ on the table.</b> The longest way out is full of gold, and that’s worth three times as much.' },
  { id: 'alarm', level: 1, who: 'granny', way: 'sun', clock: 1, name: 'Granny’s alarm clock', news: '<b>Get the alarm clock out first.</b> When it rings, everybody drops what they have.' },
  // ---------- 2: around corners
  { id: 'hiccup', level: 2, who: 'general', way: 'hooks', hiccup: 1, name: 'The general’s hiccups', news: '<b>He has the hiccups.</b> When his cheeks puff up, let go. Then grab it again.' },
  { id: 'sword', level: 2, who: 'general', you: 1, way: 'broad', two: 1, name: 'The swallowed sword', news: '<b>Long things take two.</b> One of you at each end, and pull together. $ on the table.' },
  { id: 'clock', level: 2, who: 'chef', way: 'waves', clock: 1, name: 'Ten to midnight', news: '<b>Get the alarm clock out first.</b> When it rings, everybody drops what they have.' },
  { id: 'sleep', level: 2, who: 'king', way: 'hooks', peek: 1, name: 'Don’t wake the king', news: '<b>The king is asleep.</b> When he opens his eyes, freeze. Whoever moves gets a shock.' },
  { id: 'hot', level: 2, who: 'knight', way: 'zig', hot: 1, name: 'Hot tweezers', news: '<b>Your tweezers get hot.</b> Let go in time, and a friend goes on from there.' },
  { id: 'mice', level: 2, who: 'granny', way: 'comb', live: 'mouse', name: 'Mice in the pantry', news: '<b>The mice run to and fro.</b> Wait for one, then grab it. They’re worth double.' },
  { id: 'tide', level: 2, who: 'captain', way: 'rows', rock: 1, name: 'High seas', news: '<b>The ship is rolling, and so is he.</b> Move from side to side with him.' },
  { id: 'tea', level: 2, who: 'lady', way: 'comb', two: 1, name: 'Tea for two', news: '<b>Long things take two.</b> One of you at each end, and pull together.' },
  { id: 'soap', level: 2, who: 'jester', way: 'zig', butter: 1, giggly: 1.8, name: 'The slippery jester', news: '<b>Let go, and it slides back in.</b> And he laughs at everything.' },
  { id: 'whose', level: 2, who: 'magician', you: 1, way: 'hooks', hiccup: 1, name: 'Who has the hiccups?', news: '<b>$ on the table, with the hiccups.</b> When it says let go, let go. Then grab it again.' },
  { id: 'relay', level: 2, who: 'knight', you: 1, way: 'waves', hot: 1, name: 'Pass it on', news: '<b>Your tweezers get hot.</b> Let go in time, and a friend goes on. $ on the table.' },
  { id: 'rabbits', level: 2, who: 'magician', way: 'zig', live: 'rabbit', name: 'Out of the hat', news: '<b>He swallowed his rabbits, and they hop.</b> Wait for one, then grab it. They’re worth double.' },
  { id: 'jewels', level: 2, who: 'diva', way: 'waves', gold: 1, name: 'The diva’s jewels', news: '<b>The longest way out is full of gold.</b> Every piece is worth three times as much.' },
  { id: 'wake', level: 2, who: 'granny', you: 1, way: 'comb', clock: 1, name: 'Wake-up call', news: '<b>Get the alarm clock out first.</b> When it rings, everybody drops what they have. $ on the table.' },
  // ---------- 3: the long way, and two kinds of trouble. Double points.
  { id: 'dark', level: 3, who: 'lady', way: 'hooks', dark: 1, name: 'Lights out', news: '<b>You only see what’s near your hand.</b> Double points.' },
  { id: 'rock', level: 3, who: 'general', way: 'waves', rock: 1, hiccup: 1, name: 'Seasick', news: '<b>He sways, and he has the hiccups.</b> Move with him. Double points.' },
  { id: 'feast', level: 3, who: 'king', way: 'maze', tart: 1, two: 1, name: 'The whole banquet', news: '<b>Long ways out, long things, and tarts.</b> Double points.' },
  { id: 'watch', level: 3, who: 'knight', way: 'snail', peek: 1, name: 'The night watch', news: '<b>When he opens his eyes, freeze.</b> And the ways out are long. Double points.' },
  { id: 'storm', level: 3, who: 'captain', way: 'snakes', rock: 1, gold: 1, name: 'Gold in a storm', news: '<b>He rolls from side to side, and the longest way is full of gold.</b> Double points.' },
  { id: 'night', level: 3, who: 'granny', way: 'snail', live: 'mouse', dark: 1, name: 'Mice at midnight', news: '<b>It’s dark, and the mice are out.</b> Listen to each other, and grab them. Double points.' },
  { id: 'hicha', level: 3, who: 'jester', you: 1, way: 'snakes', hiccup: 1, giggly: 1.8, name: 'Hic, ha, hic', news: '<b>$ on the table, with the hiccups, and very ticklish.</b> Double points.' },
  { id: 'kitchen', level: 3, who: 'chef', way: 'maze', butter: 1, tart: 1, name: 'Trouble in the kitchen', news: '<b>Everything slides back in, and tarts come flying.</b> Double points.' },
  { id: 'trick', level: 3, who: 'magician', way: 'snakes', live: 'rabbit', clock: 1, name: 'The last trick', news: '<b>The alarm clock has to be out in time, and the rabbits hop.</b> Double points.' },
  { id: 'coals', level: 3, who: 'king', you: 1, way: 'snail', hot: 1, name: 'Hot, hot, hot', news: '<b>A long way out, and tweezers that get hot.</b> You need each other. $ on the table. Double points.' },
  { id: 'curtain', level: 3, who: 'diva', way: 'zig', dark: 1, giggly: 1.8, name: 'Curtain down', news: '<b>The lights are out, and she can’t stop laughing.</b> Double points.' },
  { id: 'circus', level: 3, who: 'jester', way: 'snail', tart: 1, breath: 1, name: 'The circus', news: '<b>He bounces up and down, and tarts come flying.</b> Double points.' },
  { id: 'hands', level: 3, who: 'lady', you: 1, way: 'rows', two: 1, dark: 1, name: 'Hand in hand', news: '<b>Long things take two, and the lights are out.</b> $ on the table. Double points.' }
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
  star: [{ p: [[-.65, -.95], [-.9, -1.8], [-1.5, -3.2]] }, { p: [[.65, -.95], [.9, -1.8], [1.5, -3.2]] }, { p: [[-1.9, -.5], [-2.8, -.65], [-4.1, -1.2]] }, { p: [[1.9, -.5], [2.8, -.65], [4.1, -1.2]] }, { p: [[-1.3, .7], [-2.5, 1], [-3.7, 2]] }, { p: [[1.3, .7], [2.5, 1], [3.7, 2]] }, { p: [[0, .9], [0, 3.3]] }],
  // Eight with a corner each, close together.
  zig: [{ p: [[0, 0], [0, -1], [-1, -1], [-1, -3.3]], rest: [.5] }, { p: [[1, 0], [1, -1], [2, -1], [2, -3.2]], rest: [.5] }, { p: [[2, 0], [3, 0], [3, -1], [4.2, -1.1]], rest: [.5] }, { p: [[-1, 0], [-2, 0], [-2, -1], [-4, -1.2]], rest: [.5] }, { p: [[0, 1], [-2, 1], [-2, 3.2]], rest: [.5] }, { p: [[-1, 2], [1, 2], [1, 3.3]], rest: [.5] }, { p: [[1, 1], [2.1, 1], [2.1, 3.2]], rest: [.5] }, { p: [[-3, 0], [-3, 1], [-4.2, 1.1]] }],
  // Long and straight, up and down or side to side.
  comb: [{ p: [[-3, 1], [-3, -2.6]], rest: [.5] }, { p: [[-2, -1.5], [-2, 3.1]], rest: [.5] }, { p: [[-1, 1.8], [-1, -3.3]], rest: [.5] }, { p: [[0, -1.2], [0, 3.3]], rest: [.5] }, { p: [[1, 1.8], [1, -3.3]], rest: [.5] }, { p: [[2, -1.5], [2, 3.1]], rest: [.5] }, { p: [[3, 1], [3, -2.6]], rest: [.5] }],
  rows: [{ p: [[1.8, -2], [-3.6, -2]], rest: [.5] }, { p: [[-2.2, -1], [4.2, -1]], rest: [.5] }, { p: [[2.4, 0], [-4.3, 0]], rest: [.5] }, { p: [[-2.2, 1], [4.2, 1]], rest: [.5] }, { p: [[1.8, 2], [-3.6, 2]], rest: [.5] }],
  // For long things: fewer, and wider.
  broad: [{ p: [[-.6, -.9], [-1.9, -1.4], [-2.4, -3]], wide: 1.1 }, { p: [[-1, .55], [-2.4, .7], [-4.2, 1.15]], wide: 1.1 }, { p: [[.2, .8], [.2, 2], [-.2, 3.3]], wide: 1.1 }, { p: [[1.2, .3], [2.5, .4], [3.8, 1.7]], wide: 1.1 }, { p: [[.9, -1], [2.1, -1.2], [3.2, -2.3]], wide: 1.1 }],
  // The long way home.
  maze: [{ p: [[0, -1.2], [0, 0], [-1, 0], [-1, -1], [-2, -1], [-2, -3.2]], rest: [.3, .65] }, { p: [[0, 1], [-2, 1], [-2, 0], [-4.3, 0]], rest: [.5] }, { p: [[-1.8, 2], [1, 2], [1, 3.3]], rest: [.5] }, { p: [[1, 1], [2, 1], [2, 0], [1, 0], [1, -1], [2, -1], [2, -3.2]], rest: [.3, .65] }, { p: [[3, -1], [3, 1], [4.2, 1.3]], rest: [.5] }],
  snail: [{ p: [[0, 0], [1, 0], [1, 1], [-1, 1], [-1, -3.3]], rest: [.3, .6] }, { p: [[0, -1], [2, -1], [2, -3.2]], rest: [.5] }, { p: [[2, 0], [2, 3.2]], rest: [.5] }, { p: [[3, -1], [3, 1], [4.2, 1.1]], rest: [.5] }, { p: [[1, 2], [-1, 2], [-1, 3.3]], rest: [.5] }, { p: [[-2, -1.8], [-2, 1], [-4.2, 1.1]], rest: [.5] }, { p: [[-3, 0], [-3, -1], [-4.2, -1.1]] }],
  snakes: [{ p: [[-1, -2], [0, -2], [0, -1], [-2, -1], [-2, 0], [-4.3, 0]], rest: [.35, .7] }, { p: [[-1, 0], [-1, 1], [-3, 1], [-4.2, 1.2]], rest: [.5] }, { p: [[1, -2], [1, 0], [0, 0], [0, 2], [-1, 2], [-1, 3.3]], rest: [.35, .7] }, { p: [[2, -2], [2, 0], [4.3, 0]], rest: [.5] }, { p: [[1, 1], [3, 1], [4.2, 1.2]], rest: [.5] }, { p: [[1, 2], [2.1, 2], [2.1, 3.2]] }]
};
