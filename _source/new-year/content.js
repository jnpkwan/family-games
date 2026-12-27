// Everything you'd want to change is here. Rebuild after editing: cd _source && node build-new-year.mjs
export const SITE = 'https://jnpkwan.github.io/family-games/new-year/';
export const DB = 'https://kwan-family-games-default-rtdb.asia-southeast1.firebasedatabase.app/ny'; // its own corner of the database, away from the other games
export const TITLE = 'Battle of the Generations', CLAN = 'Chiew Family';
// When it's open, unless the host page says otherwise. Both in Manila time (UTC+8).
export const OPEN = Date.UTC(2026, 11, 27, 0, 0), CLOSE = Date.UTC(2027, 0, 1, 15, 59);
// Midnight, New Year's Eve, in Manila: what everybody is counting down to.
export const MIDNIGHT = Date.UTC(2026, 11, 31, 16, 0), YEAR = 2027;
// The generations, oldest first. The database only accepts these three, so change database.rules.json too.
export const GENS = {
  3: { name: '3rd Generation', short: '3rd', color: '#E3203F', deep: '#A90F35', ink: '#FFFFFF' },
  4: { name: '4th Generation', short: '4th', color: '#FFC42E', deep: '#F09A12', ink: '#25104F' },
  5: { name: '5th Generation', short: '5th', color: '#1FD1BE', deep: '#0CA79C', ink: '#25104F' }
};
// Every game is worth 1,000 points. What earns them is in score.js.
export const TEMPO = {
  tries: 3,
  // Everybody gets the same times in the same try. They always add up to 42 seconds, and one round is odd: [which, how].
  sets: [{ s: [6, 9, 5, 12, 10], odd: 3, how: 'down' }, { s: [7, 10, 4, 9, 12], odd: 4, how: 'twice' }, { s: [5, 8, 11, 6, 12], odd: 2, how: 'blind' }]
};
export const SHADE = { tries: 3, seeds: [270101, 270102, 270103] };
export const HUNT = {
  seconds: 150, // to find all 10
  wrong: 3,     // seconds a look-alike costs
  help: 10,     // seconds without a find before one of them sparkles
  // One map for each try, in this order. The drawings are in draw/, and draw/make.mjs turns them into new-year/pics.
  maps: [{ id: 'beach', name: 'Pearl Farm', line: 'The family reunion on Samal.' }, { id: 'store', name: 'The hardware store', line: 'Everybody’s shopping today.' }, { id: 'city', name: 'New Year in the city', line: 'One minute to midnight, and the whole city’s outside.' }]
};
