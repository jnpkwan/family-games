// The rounds of Flinch. One rule for all of them: pull things out of your patient without touching the sides. What changes is who's on the table, how the channels run, and what trouble there is. The card says it in one line.
// A new round is a line in here. who = PATIENTS in patients.js. Its ways out are in ways.js, under its id. level 1 to 3 = how hard: how narrow, and points are double on 3. Every game has one of each, in that order, and none comes back the same night until all of its level have been on (pick).
// The switches (they do their work in rules.js):
//   hiccup = he hiccups now and then, and whoever holds something better lets go.      peek = he's asleep, and opens his eyes now and then: then nobody may move.
//   two = some things are long and take two people.                                    hot = the tweezers get hot, so a friend has to go on.
//   clock = an alarm clock that has to be out before it rings.                         butter = whatever nobody holds slides back in.
//   tart = a tart flies to his mouth: tap it over to the others.                       live = some things run to and fro until somebody has them (live names which).
//   rock, breath = he sways from side to side, or goes up and down.                    gold = the longest way out is full of gold.
//   dark = you only see what's near somebody's hand.                                   giggly = he laughs this many times as long.
export const ROUNDS = [
  // ---------- 1: a corner or two, and one new thing at a time
  { id: 'king', level: 1, who: 'king', name: 'The king’s supper', news: '<b>The king swallowed the silverware.</b> Yell what has to come out, and don’t touch the sides.' },
  { id: 'tart', level: 1, who: 'chef', tart: 1, name: 'One more tart', news: '<b>A tart flies to his mouth.</b> Tap it over to the other table, or he eats it.' },
  { id: 'giggle', level: 1, who: 'lady', giggly: 1.4, name: 'The ticklish duchess', news: '<b>She’s very ticklish.</b> Sneak something in, and she laughs for ages. Tap your own patient’s head to calm them.' },
  { id: 'canary', level: 1, who: 'diva', live: 'canary', name: 'The diva’s canary', news: '<b>The canaries won’t sit still.</b> Wait for one, then grab it. They’re worth double.' },
  { id: 'butter', level: 1, who: 'chef', butter: 1, name: 'Buttered fingers', news: '<b>Everything is buttered.</b> Let go, and it slides back in. A friend can catch it on the way.' },
  { id: 'gold', level: 1, who: 'captain', gold: 1, name: 'The captain’s gold', news: '<b>The longest way out is full of gold.</b> Every piece is worth three times as much.' },
  { id: 'nap', level: 1, who: 'granny', breath: 1, name: 'Granny’s nap', news: '<b>She breathes in, and she breathes out.</b> Move up and down with her.' },
  { id: 'jester', level: 1, who: 'jester', giggly: 1.8, name: 'Easy to please', news: '<b>The jester laughs longer than anybody.</b> Catch the smugglers, and keep yours calm.' },
  { id: 'hocus', level: 1, who: 'magician', hiccup: 1, name: 'Hic, hocus, pocus', news: '<b>He has the hiccups.</b> When his cheeks puff up, let go. Then grab it again.' },
  { id: 'hungry', level: 1, who: 'general', tart: 1, gold: 1, name: 'The general wants seconds', news: '<b>Tarts fly in, and the longest way out is full of gold.</b> Tap the tarts over to the others.' },
  { id: 'knight', level: 1, who: 'knight', two: 1, name: 'The knight’s sword', news: '<b>Long things take two.</b> One of you at each end, and pull together.' },
  { id: 'finders', level: 1, who: 'captain', gold: 1, butter: 1, name: 'Slippery gold', news: '<b>The longest way out is full of gold.</b> But whatever you let go of slides back in.' },
  { id: 'alarm', level: 1, who: 'granny', clock: 1, name: 'Granny’s alarm clock', news: '<b>Get the alarm clock out first.</b> When it rings, everybody drops what they have.' },
  // ---------- 2: longer, narrower, and more corners
  { id: 'hiccup', level: 2, who: 'general', hiccup: 1, name: 'The general’s hiccups', news: '<b>He has the hiccups.</b> When his cheeks puff up, let go. Then grab it again.' },
  { id: 'sword', level: 2, who: 'general', two: 1, breath: 1, name: 'The swallowed sword', news: '<b>Long things take two, and he breathes in and out.</b> One of you at each end, and pull together.' },
  { id: 'clock', level: 2, who: 'chef', clock: 1, name: 'Ten to midnight', news: '<b>Get the alarm clock out first.</b> When it rings, everybody drops what they have.' },
  { id: 'sleep', level: 2, who: 'king', peek: 1, name: 'Don’t wake the king', news: '<b>The king is asleep.</b> When he opens his eyes, freeze. Whoever moves gets a shock.' },
  { id: 'hot', level: 2, who: 'knight', hot: 1, name: 'Hot tweezers', news: '<b>Your tweezers get hot.</b> Let go in time, and a friend goes on from there.' },
  { id: 'mice', level: 2, who: 'granny', live: 'mouse', name: 'Mice in the pantry', news: '<b>The mice run to and fro.</b> Wait for one, then grab it. They’re worth double.' },
  { id: 'tide', level: 2, who: 'captain', rock: 1, name: 'High seas', news: '<b>The ship is rolling, and so is he.</b> Move from side to side with him.' },
  { id: 'tea', level: 2, who: 'lady', two: 1, name: 'Tea for two', news: '<b>Long things take two.</b> One of you at each end, and pull together.' },
  { id: 'soap', level: 2, who: 'jester', butter: 1, giggly: 1.4, name: 'The slippery jester', news: '<b>Let go, and it slides back in.</b> And he laughs at everything.' },
  { id: 'whose', level: 2, who: 'magician', hiccup: 1, live: 'rabbit', name: 'Hic, hop, hic', news: '<b>He has the hiccups, and his rabbits hop.</b> When his cheeks puff up, let go. Then grab one again.' },
  { id: 'relay', level: 2, who: 'chef', hot: 1, tart: 1, name: 'Fresh from the oven', news: '<b>Your tweezers get hot, and tarts come flying.</b> Let go in time, and a friend goes on.' },
  { id: 'rabbits', level: 2, who: 'magician', live: 'rabbit', name: 'Out of the hat', news: '<b>He swallowed his rabbits, and they hop.</b> Wait for one, then grab it. They’re worth double.' },
  { id: 'jewels', level: 2, who: 'diva', gold: 1, name: 'The diva’s jewels', news: '<b>The longest way out is full of gold.</b> Every piece is worth three times as much.' },
  { id: 'wake', level: 2, who: 'granny', clock: 1, giggly: 1.4, name: 'Wake-up call', news: '<b>Get the alarm clock out first.</b> And keep her calm, because she’s very ticklish.' },
  // ---------- 3: the long way home, and often two kinds of trouble. Double points.
  { id: 'dark', level: 3, who: 'lady', dark: 1, name: 'Lights out', news: '<b>Only your nurse’s lamp shows the way.</b> Double points.' },
  { id: 'rock', level: 3, who: 'general', rock: 1, hiccup: 1, name: 'Seasick', news: '<b>He sways, and he has the hiccups.</b> Move with him. Double points.' },
  { id: 'feast', level: 3, who: 'king', tart: 1, two: 1, name: 'The whole banquet', news: '<b>Long ways out, long things, and tarts.</b> Double points.' },
  { id: 'watch', level: 3, who: 'knight', peek: 1, name: 'The night watch', news: '<b>When he opens his eyes, freeze.</b> And the ways out are long. Double points.' },
  { id: 'storm', level: 3, who: 'captain', rock: 1, gold: 1, name: 'Gold in a storm', news: '<b>He rolls from side to side, and the longest way is full of gold.</b> Double points.' },
  { id: 'night', level: 3, who: 'granny', live: 'mouse', dark: 1, name: 'Mice at midnight', news: '<b>It’s dark, and the mice are out.</b> Listen to each other, and grab them. Double points.' },
  { id: 'hicha', level: 3, who: 'jester', hiccup: 1, giggly: 1.4, name: 'Hic, ha, hic', news: '<b>He has the hiccups, and he’s very ticklish.</b> Double points.' },
  { id: 'kitchen', level: 3, who: 'chef', butter: 1, tart: 1, name: 'Trouble in the kitchen', news: '<b>Everything slides back in, and tarts come flying.</b> Double points.' },
  { id: 'trick', level: 3, who: 'magician', live: 'rabbit', clock: 1, name: 'The last trick', news: '<b>The alarm clock has to be out in time, and the rabbits hop.</b> Double points.' },
  { id: 'coals', level: 3, who: 'king', hot: 1, name: 'Hot, hot, hot', news: '<b>A long way out, and tweezers that get hot.</b> You need each other. Double points.' },
  { id: 'curtain', level: 3, who: 'diva', dark: 1, giggly: 1.4, name: 'Curtain down', news: '<b>The lights are out, and she can’t stop laughing.</b> Double points.' },
  { id: 'circus', level: 3, who: 'jester', tart: 1, breath: 1, name: 'The circus', news: '<b>He bounces up and down, and tarts come flying.</b> Double points.' },
  { id: 'hands', level: 3, who: 'lady', two: 1, dark: 1, name: 'Hand in hand', news: '<b>Long things take two, and the lights are out.</b> Double points.' }
];
ROUNDS.forEach((r) => { r.way = r.id; });
/** Three rounds for a game, from easy to hard: whatever wasn't on yet tonight. been = ids that were. The very first one of a night is always the plainest. */
export function pick(been = [], rnd = Math.random) { return [1, 2, 3].map((l) => { const all = ROUNDS.filter((r) => r.level === l), L = all.filter((r) => !been.includes(r.id)), q = L.length ? L : all; return been.length || l > 1 ? q[Math.floor(rnd() * q.length)] : q[0]; }); }
