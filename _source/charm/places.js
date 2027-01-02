// The rounds of Charm. The rule never changes: fly, zap, free your friends. What changes is the forest: a round is a place, with or without a surprise in it.
// Every place goes with every surprise, so 10 places make 50 rounds. Five are here. A new one needs its rules in rules.js, its drawing in screen.js and art.js, and its picture in pics.js.
// name = the title of the card, say = the picture and the words on it, good = it helps (true) or it's trouble (false), for the phone's card.
export const PLACES = [
  { id: 'moon', name: 'Moonlight' },
  { id: 'trees', name: 'Hollow trees', pic: 'trees', good: true, say: ['Hollow trees', 'Fly into one and pop out of the other. Zaps do, too.'] },
  { id: 'fog', name: 'Fog', pic: 'fog', good: true, say: ['Hide in a cloud', 'Nobody can aim at you in there, until you zap.'] },
  { id: 'dark', name: 'Lights out', pic: 'dark', good: false, say: ['It’s dark', 'You only see what’s close to you. Watch for the flash.'] },
  { id: 'shrooms', name: 'Bouncy mushrooms', pic: 'shrooms', good: true, say: ['Everything bounces', 'You do, frogs do, and zaps do, too.'] }
];
export const EXTRAS = [
  { id: '' },
  { id: 'wind', name: 'a whirlwind', pic: 'wind', good: false, say: ['A whirlwind', 'It throws everybody about, frogs too.'] },
  { id: 'giant', name: 'a giant frog', pic: 'giant', good: false, say: ['The giant frog', 'If it hops into you, you’re a frog. If you’re one already, it frees you.'] },
  { id: 'crown', name: 'two captains', pic: 'crown', good: false, say: ['Protect your captain', 'Whoever wears the crown is worth 5 points to the other side.'] },
  { id: 'stars', name: 'falling stars', pic: 'stars', good: true, say: ['Catch a star', 'Each one is a big zap that gets everybody near you.'] }
];
const E = EXTRAS.length, cap = (s) => s[0].toUpperCase() + s.slice(1);
export const ALL = PLACES.length * E;
/** A round is one number, so it fits in the message to a phone. */
export const roundOf = (n) => { const p = PLACES[Math.floor(n / E)] || PLACES[0], e = EXTRAS[n % E] || EXTRAS[0]; return { n, place: p.id, extra: e.id, has: [p, e].filter((v) => v.say), name: !e.id ? p.name : p.id === 'moon' ? cap(e.name.replace(/^a /, '')) : `${p.name} and ${e.name}` }; };
// The very first card says how to play. All others only say what's different.
const HOW = [['fly', '<b>Point to fly.</b> Your broom goes where your phone points.'], ['zap', '<b>Tap to zap.</b> Your rival becomes a frog, and you get a point.'], ['free', '<b>Free your friends.</b> Stay close to a frog until the bubble pops.'], ['tap', '<b>You’re a frog?</b> Tap, tap, tap, and float to a friend.']];
const STAR = [true, 'A star', 'Grab it, and your next zap gets everybody near you.'], DOUBLE = [true, 'The last 15 seconds', 'Every zap is 2 points.'];
/** What's on the card: boxes = [picture, words], tells = [good, title, words]. */
export function cardOf(n) { const r = roundOf(n); return { name: r.name, boxes: r.has.length ? r.has.map((v) => [v.pic, `<b>${v.say[0]}.</b> ${v.say[1]}`]) : HOW, tells: r.has.length ? [DOUBLE] : [STAR, DOUBLE] }; }
/** Which round comes next. k = 1 to 3 in a match, had = the numbers this night has had already, match = those of this match. Nothing comes twice in a night, the third is a place with a surprise, and before that there's only one new thing at a time. */
export function draw(k, had, match, rnd = Math.random) {
  if (!had.length) return 0; const free = Array.from({ length: ALL }, (_, n) => n).filter((n) => !had.includes(n)); if (!free.length) return draw(k, [0], match, rnd); // after all of them it starts over
  const P = (n) => Math.floor(n / E), X = (n) => n % E, knows = (f, v) => had.some((n) => f(n) === v);
  const cost = (n) => { const p = P(n), e = X(n), two = p && e, fresh = (p && !knows(P, p)) + (e && !knows(X, e)); return (match.some((m) => P(m) === p && p) ? 6 : 0) + (match.some((m) => X(m) === e && e) ? 5 : 0) + (k === 3 ? (two ? 0 : 4) : fresh > 1 ? 5 : fresh ? 0 : 1) + (!p && !e ? 3 : 0); };
  const best = Math.min(...free.map(cost)), L = free.filter((n) => cost(n) === best); return L[Math.floor(rnd() * L.length)];
}
