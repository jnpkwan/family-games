// Carat's bonus round: the puzzles, and the letters the player may pick. The settings are in gameshow/content.js (wheel.bonus).
// Short answers on purpose. Each keeps at least two letters hidden after R S T L N E and the best four picks, so nobody gets it for free.
import { VOWELS } from './common.js';
import { WEDGES } from './art.js';
export const BONUS_KEY = 'w-bonus'; // it starts like a puzzle's key, so its points belong to Carat everywhere
export const MEET = 2600; // the drumroll before the name comes up. Phones wait too
const LIST = {
  'On the table': ['Mango shake', 'Chicken adobo', 'Pork barbecue', 'Pancit and lumpia', 'Avocado milkshake', 'Fishball sauce', 'Birthday cake'],
  'In the kitchen': ['Chopping board', 'Coffee mug', 'Cookie jar', 'Frying pan'],
  'Around the house': ['Backyard chickens', 'Squeaky door', 'Muddy footprints', 'Wobbly chair', 'Family photo album', 'Foggy window', 'Hidden piggy bank'],
  'At the beach': ['Coconut husk', 'Bamboo raft', 'Happy hour', 'Holding my breath'],
  'At a party': ['Magic show', 'Awkward dancing', 'Loud karaoke', 'Goodbye hug', 'Goofy group photo'],
  'On the road': ['Bumpy jeepney ride', 'Heavy traffic jam', 'Quick pit stop', 'Flooded highway'],
  'Late at night': ['Midnight snack', 'Spooky podcast', 'Barking dog'],
  'Something you lose': ['Phone charger', 'My good hair clip', 'Both my socks'],
  'Something you hear': ['Chirping gecko', 'Booming thunder', 'Loud chewing'],
  'Someone you know': ['Nosy neighbor', 'Chatty cab driver', 'Picky cousin'],
  'At school': ['Group project', 'Chalk dust', 'Flag ceremony'],
  'Rainy day': ['Hot champorado', 'Damp laundry', 'Jumping in a puddle', 'Cozy blanket'],
  'An animal, somewhere': ['Chubby puppy', 'Quacking duck', 'Hungry goldfish', 'Bouncy kangaroo'],
  'Game night': ['Lucky draw', 'Bad poker face', 'Joker card'],
  'A feeling': ['Good vibes only', 'Food coma'],
  'At the mall': ['Moving walkway', 'Payday shopping', 'Bubble tea kiosk']
};
export const BONUS = Object.entries(LIST).flatMap(([hint, L]) => L.map((text) => ({ hint, text })));

// What's in the box: the gem that goes with a prize.
const GEMS = { 1000: ['an emerald', 9], 1500: ['a sapphire', 4], 2000: ['a ruby', 0], 3000: ['a diamond', 11] };
export const gemFor = (n) => { const [name, i] = GEMS[n] || GEMS[3000]; return { name, f: WEDGES[i].f }; };

// The letters somebody has picked so far, in order: never a given one, never one twice, and no more of each kind than the rules say.
export function picksOf(text, B) {
  let c = 0, v = 0; const out = [];
  [...String(text || '')].forEach((l) => { if (!/^[A-Z]$/.test(l) || B.given.includes(l) || out.includes(l)) return; if (VOWELS.includes(l) ? v < B.vowels && ++v : c < B.consonants && ++c) out.push(l); });
  return { all: out.join(''), con: out.filter((l) => !VOWELS.includes(l)).join(''), vow: out.filter((l) => VOWELS.includes(l)).join(''), full: c === B.consonants && v === B.vowels };
}
// Time ran out while they were picking: the letters most used in English fill the gaps.
export const fillPicks = (text, B) => picksOf(`${picksOf(text, B).all}DHCMPGBAOIU`, B);

// Who goes to the bonus round: the highest score in Carat. On a tie it's whoever solved more puzzles, and then the draw decides.
// rows = [{ pid, score }]. tie = why, when somebody else had just as many points.
export function lineUp(rows, solvedBy, luck) {
  const L = rows.filter((r) => r.score > 0).sort((a, b) => b.score - a.score || solvedBy(b.pid) - solvedBy(a.pid) || luck(a.pid) - luck(b.pid));
  return L.map((r, i) => { const n = L[i + 1]; return { pid: r.pid, score: r.score, tie: n && n.score === r.score ? (solvedBy(r.pid) > solvedBy(n.pid) ? 'solved' : 'draw') : '' }; });
}
