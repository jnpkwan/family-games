// Everything you'd want to change is here. Rebuild after editing: cd _source && node build-new-year.mjs
export const SITE = 'https://jnpkwan.github.io/family-games/new-year/';
export const DB = 'https://kwan-family-games-default-rtdb.asia-southeast1.firebasedatabase.app/ny'; // its own corner of the database, away from the other games
export const TITLE = 'Battle of the Generations', CLAN = 'Chiew Family';
// When it's open, unless the host page says otherwise. Both in Manila time (UTC+8).
export const OPEN = Date.UTC(2026, 11, 27, 0, 0), CLOSE = Date.UTC(2027, 0, 1, 15, 59);
// The generations, oldest first. The database only accepts these four, so change database.rules.json too.
export const GENS = {
  2: { name: '2nd Generation', short: '2nd', color: '#A3163B', deep: '#7D0D2B', ink: '#FFFFFF' },
  3: { name: '3rd Generation', short: '3rd', color: '#2A3FC9', deep: '#1D2C96', ink: '#FFFFFF' },
  4: { name: '4th Generation', short: '4th', color: '#0B6E66', deep: '#07514B', ink: '#FFFFFF' },
  5: { name: '5th Generation', short: '5th', color: '#FF9A3D', deep: '#E07A17', ink: '#1B1238' }
};
// Every game is worth 1,000 points. What earns them is in score.js.
export const TEMPO = {
  tries: 3,
  // Everybody gets the same times in the same try. They always add up to 42 seconds, and one round is odd: [which, how].
  sets: [{ s: [6, 9, 5, 12, 10], odd: 3, how: 'down' }, { s: [7, 10, 4, 9, 12], odd: 4, how: 'twice' }, { s: [5, 8, 11, 6, 12], odd: 2, how: 'blind' }]
};
export const SHADE = { races: 3, seeds: [270101, 270102, 270103] };
export const HUNT = {
  seconds: 240, // for each picture
  wrong: 3,     // seconds a look-alike costs
  help: 20,     // seconds without a find before one of them sparkles
  pictures: [
    { id: 'beach', name: 'Pearl Farm', line: 'The family reunion, on the beach in Samal.' },
    { id: 'christmas', name: 'Christmas Eve', line: 'The whole town is in the plaza for Noche Buena.' },
    { id: 'store', name: 'CitiHardware', line: 'Everything here is red. Good luck.' }
  ]
};
