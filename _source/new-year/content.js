// Everything you'd want to change is here. Rebuild after editing: cd _source && node build-new-year.mjs
export const SITE = 'https://jnpkwan.github.io/family-games/new-year/';
export const DB = 'https://kwan-family-games-default-rtdb.asia-southeast1.firebasedatabase.app/ny'; // its own corner of the database, away from the other games
export const TITLE = 'Battle of the Chiew Generations', TAG = 'The New Year’s Edition', CLAN = 'Chiew Family';
// One game opens a day, at midnight in Manila (UTC+8), and stays open until the end. Signing up is possible before the first one.
// These dates are in database.rules.json too, so change both.
export const OPENS = { tempo: Date.UTC(2026, 11, 28, 16, 0), shade: Date.UTC(2026, 11, 29, 16, 0), hunt: Date.UTC(2026, 11, 30, 16, 0) };
// Midnight, New Year's Eve, in Manila: what everybody is counting down to. The games close then, and every phone shows the winner.
export const MIDNIGHT = Date.UTC(2026, 11, 31, 16, 0), CLOSE = MIDNIGHT, YEAR = 2027;
// The generations, oldest first. The database only accepts these three, so change database.rules.json too.
export const GENS = {
  3: { name: '3rd Generation', short: '3rd', tag: '3rd Gen', color: '#D98C82', deep: '#B4635B', ink: '#14262F' },
  4: { name: '4th Generation', short: '4th', tag: '4th Gen', color: '#8FAF9A', deep: '#648671', ink: '#14262F' },
  5: { name: '5th Generation', short: '5th', tag: '5th Gen', color: '#E8C94A', deep: '#C09A22', ink: '#14262F' }
};
// What the games are called, everywhere. In the code they're still tempo, shade and hunt.
export const NAMES = { tempo: 'Wait for It', shade: 'Oddball', hunt: 'Where’s My Coke?' };
// Every game is worth 1,000 points. What earns them is in score.js.
export const TEMPO = {
  tries: 3,
  warm: [5, 7, 6, 9, 8], // practice is one of these
  // Everybody gets the same times in the same try. They always add up to 42 seconds, and one round is odd: [which, how].
  sets: [{ s: [6, 9, 5, 12, 10], odd: 3, how: 'down' }, { s: [7, 10, 4, 9, 12], odd: 4, how: 'twice' }, { s: [5, 8, 11, 6, 12], odd: 2, how: 'blind' }]
};
export const SHADE = {
  tries: 3, seeds: [270101, 270102, 270103],
  find: 20,     // tiles in one race. It starts easy, and ends hard (boards.js)
  longest: 120, // seconds. Whoever isn't done by then gets points for how far they got
  warm: 5,      // tiles in a practice round
  fast: 27      // seconds for all of them that earn the full 1,000
};
export const HUNT = {
  seconds: 150, // to find all 10
  wrong: 3,     // seconds a look-alike costs
  warm: { id: 'pool', name: 'The pool' }, // the practice map, with 3 Cokes. It's a part of the beach that isn't on the real one
  help: 15,     // seconds without a find before one of them sparkles
  // One map for each try, in this order, and each is about half as big again as the one before (draw/scenes.js). The drawings are in draw/, and
  // draw/make.mjs turns them into new-year/pics. fast: seconds for all 10 that earn everything a map has.
  // top: the most a map is worth. Only the best map counts, so the bigger ones have to be worth more, or nobody would play on after a good first one.
  maps: [{ id: 'beach', name: 'Pearl Farm', fast: 20, top: 800, line: 'The family reunion on Samal.' }, { id: 'store', name: 'The hardware store', fast: 30, top: 900, line: 'Everybody’s shopping today.' }, { id: 'city', name: 'New Year in the city', fast: 40, top: 1000, line: 'One minute to midnight, and the whole city’s outside.' }]
};
