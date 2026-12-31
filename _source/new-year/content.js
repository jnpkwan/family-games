// Everything you'd want to change is here. Rebuild after editing: cd _source && node build-new-year.mjs
export const SITE = 'https://jnpkwan.github.io/family-games/new-year/';
export const DB = 'https://kwan-family-games-default-rtdb.asia-southeast1.firebasedatabase.app/ny'; // its own corner of the database, away from the other games
export const TITLE = 'Battle of the Chiew Generations', TAG = 'The New Year’s Edition', CLAN = 'Chiew Family';
// One game opens a day, at midnight in Manila (UTC+8), and stays open until the end. Signing up is possible before the first one.
// These dates are in database.rules.json too, so change both.
export const OPENS = { steal: Date.UTC(2026, 11, 28, 16, 0), pantry: Date.UTC(2026, 11, 29, 16, 0), hunt: Date.UTC(2026, 11, 30, 16, 0) };
// Midnight, New Year's Eve, in Manila: what everybody is counting down to. The games close then, and every phone shows the winner.
export const MIDNIGHT = Date.UTC(2026, 11, 31, 16, 0), CLOSE = MIDNIGHT, YEAR = 2027;
// The generations, oldest first. The database only accepts these three, so change database.rules.json too.
export const GENS = {
  3: { name: '3rd Generation', short: '3rd', tag: '3rd Gen', color: '#D98C82', deep: '#B4635B', ink: '#14262F' },
  4: { name: '4th Generation', short: '4th', tag: '4th Gen', color: '#8FAF9A', deep: '#648671', ink: '#14262F' },
  5: { name: '5th Generation', short: '5th', tag: '5th Gen', color: '#E8C94A', deep: '#C09A22', ink: '#14262F' }
};
// What the games are called, everywhere.
// Together they're one story: find the Coke, steal it from the other generation, and put it away.
export const NAMES = { hunt: 'Where’s My Coke?', steal: 'Hands Off My Coke!', pantry: 'Put It Away!' };
// Every game is worth 1,000 points. What earns them is in score.js.
export const STEAL = {
  tries: 3,    // each on another street (FIELDS in steal-sim.js, with how fast the other team is)
  goal: 10,    // Cokes to bring home
  seconds: 75, // to do it
  fast: 40     // seconds for all 10 that earn the full 1,000
};
export const PANTRY = {
  tries: 3,          // each in another kitchen (KITCHENS in pantry-sim.js), with 15 Cokes in it
  all: 15,
  longest: 120,      // seconds. Whoever isn't done by then gets points for how far they got
  fast: [28, 34, 44] // seconds in each kitchen that earn the full 1,000
};
export const HUNT = {
  seconds: 150, // to find all 10 (it's also in words in app.js)
  wrong: 3,     // seconds a look-alike costs
  warm: { id: 'room', name: 'The living room' }, // the practice place, with 3 Cokes
  help: 14,     // seconds without a find before an arrow points at one of them
  // One place for each try, in this order, and each is bigger than the one before (PLACES in find-sim.js). fast: seconds for all 10 that earn everything a place has.
  // top: the most a place is worth. Only the best one counts, so the bigger ones have to be worth more, or nobody would play on after a good first one.
  maps: [{ id: 'house', name: 'The house', fast: 30, top: 800, line: 'It was here a minute ago.' }, { id: 'store', name: 'The grocery', fast: 40, top: 900, line: 'Six shelves, and no lights.' }, { id: 'street', name: 'The street', fast: 45, top: 1000, line: 'The whole neighborhood is dark.' }]
};
