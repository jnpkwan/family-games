// Simmer: two kitchens race through the same orders. This file has the food, the menus, the kitchens, the draw of a game, and how the kitchen travels to a phone.
// The race itself is in simmer-sim.js, the computer's cooks in simmer-cooks.js, how it looks in simmer-art.js and simmer-view.js, the referee in simmer.js, the phones in simmer-phone.js.
export const TEAMS = [{ name: 'Mango', c: '#FFB21E', dark: '#B85C00', ink: '#4A2500', pale: '#FFE3A6' }, { name: 'Ube', c: '#8E5BEB', dark: '#4C1F9E', ink: '#FFFFFF', pale: '#DDCBFF' }];

/* ---------- the food ---------- */
// chop: it goes on a board first. A code with a dot is food that's ready to use: 'tomato' is whole, 'tomato.' is chopped. What needs no chopping is ready as it is.
export const FOOD = {
  lettuce: { name: 'Lettuce', chop: 1 }, tomato: { name: 'Tomato', chop: 1 }, cucumber: { name: 'Cucumber', chop: 1 }, mushroom: { name: 'Mushroom', chop: 1 }, onion: { name: 'Onion', chop: 1 },
  bun: { name: 'Bun' }, beef: { name: 'Beef', chop: 1 }, rice: { name: 'Rice' }, egg: { name: 'Egg' }, sausage: { name: 'Longganisa' }, shrimp: { name: 'Shrimp', chop: 1 }, greens: { name: 'Kangkong', chop: 1 },
  nori: { name: 'Nori' }, salmon: { name: 'Salmon', chop: 1 }, noodles: { name: 'Noodles' }
};
export const whole = (code) => code.replace('.', ''), raw = (code) => !code.includes('.') && !!(FOOD[code] || {}).chop, ready = (id) => (FOOD[id].chop ? `${id}.` : id);
// What comes off the stove. It has to go straight onto a plate.
export const COOKED = {
  '@tomato': { in: 'pot', of: ['tomato.', 'tomato.', 'tomato.'] }, '@mushroom': { in: 'pot', of: ['mushroom.', 'mushroom.', 'mushroom.'] }, '@onion': { in: 'pot', of: ['onion.', 'onion.', 'onion.'] },
  '@shrimpsour': { in: 'pot', of: ['shrimp.', 'tomato.', 'greens.'] }, '@beefsour': { in: 'pot', of: ['beef.', 'tomato.', 'greens.'] },
  '@rice': { in: 'pot', of: ['rice'] }, '@noodles': { in: 'pot', of: ['noodles'] },
  '@patty': { in: 'pan', of: ['beef.'] }, '@egg': { in: 'pan', of: ['egg'] }, '@sausage': { in: 'pan', of: ['sausage'] }, '@shrimp': { in: 'pan', of: ['shrimp.'] }
};
// Every dish: what has to be on the plate, and how it's drawn (simmer-art.js).
const D = (id, name, ...parts) => ({ id, name, parts });
export const MENUS = {
  salads: { name: 'Salads', easy: 1, dishes: [D('green', 'Green salad', 'lettuce.'), D('garden', 'Garden salad', 'lettuce.', 'tomato.'), D('house', 'House salad', 'lettuce.', 'tomato.', 'cucumber.')] },
  soups: { name: 'Soups', dishes: [D('tomsoup', 'Tomato soup', '@tomato'), D('mushsoup', 'Mushroom soup', '@mushroom'), D('onisoup', 'Onion soup', '@onion')] },
  burgers: { name: 'Burgers', dishes: [D('burger', 'Burger', 'bun', '@patty'), D('crisp', 'Crisp burger', 'bun', '@patty', 'lettuce.'), D('deluxe', 'Deluxe burger', 'bun', '@patty', 'lettuce.', 'tomato.')] },
  silog: { name: 'Silog', dishes: [D('longsilog', 'Longsilog', '@rice', '@egg', '@sausage'), D('tapsilog', 'Tapsilog', '@rice', '@egg', '@patty'), D('eggrice', 'Egg and rice', '@rice', '@egg')] },
  sinigang: { name: 'Sinigang', dishes: [D('sinhipon', 'Sinigang na hipon', '@shrimpsour'), D('sinbaka', 'Sinigang na baka', '@beefsour')] },
  maki: { name: 'Maki', dishes: [D('cucmaki', 'Cucumber maki', 'nori', '@rice', 'cucumber.'), D('salmaki', 'Salmon maki', 'nori', '@rice', 'salmon.')] },
  pancit: { name: 'Pancit', dishes: [D('pancitveg', 'Pancit with greens', '@noodles', 'greens.'), D('pancithipon', 'Pancit with shrimp', '@noodles', '@shrimp'), D('pancitall', 'Pancit with everything', '@noodles', '@shrimp', 'greens.')] }
};
export const DISH = Object.fromEntries(Object.values(MENUS).flatMap((m) => m.dishes).map((d) => [d.id, d]));
export const needs = (d) => d.parts.flatMap((p) => (COOKED[p] ? COOKED[p].of : [p]));
export const stuffOf = (menu) => [...new Set(MENUS[menu].dishes.flatMap(needs).map(whole))];
export const potsOf = (menu) => { const L = [...new Set(MENUS[menu].dishes.flatMap((d) => d.parts).filter((p) => COOKED[p]).map((p) => COOKED[p].in))]; return L.sort().reverse(); };
// What a dish is worth: more for every part, for chopping and for cooking.
export const worth = (d) => 10 + d.parts.length * 5 + needs(d).filter((c) => c.includes('.')).length * 3 + d.parts.filter((p) => COOKED[p]).length * 4;
export const fits = (small, big) => { const L = [...big]; return small.every((x) => { const i = L.indexOf(x); if (i < 0) return false; L.splice(i, 1); return true; }); };
export const less = (big, small) => { const L = [...big]; small.forEach((x) => { const i = L.indexOf(x); if (i >= 0) L.splice(i, 1); }); return L; };

/* ---------- the kitchens ---------- */
// i crate, b board, s stove, p where dishes go out, k sink, r plates, t bin, x fire extinguisher, # counter, . floor, = the street, > < ^ v belts, o and q trapdoors: in at one, out at the other with the same letter.
// The same letters as capitals (and @ for a counter) belong to a block that moves: by 'go' [x, y] tiles, there and back.
export const KITCHENS = {
  corner: { name: 'The Corner', floor: 'tile', tip: 'Nothing moves here. Enjoy it.', maps: [
    ['##iiiii##', '#.......b', 's.......b', 's..#x...k', 's.......r', '#.......t', '###ppp###'],
    ['##iiiiiii##', '#.........b', 's.........b', 's..#x.##..b', 's.........k', 's..##.##..r', '#.........t', '#.........#', '###ppp#####']] },
  sliding: { name: 'Sliding Block', floor: 'steel', tip: 'The block in the middle won’t stay put.', go: [2, 0], every: 13, maps: [
    ['##iiiii##', '#.......#', 's.......k', 's.@BB@..r', 's.......t', '#.......x', '###ppp###'],
    ['##iiiiiii##', '#.........#', 's.........#', 's..@BB@...k', 's..@@B@...r', 's.........t', '#.........x', '#.........#', '####ppp####']] },
  gate: { name: 'Two Rooms', floor: 'tile2', tip: 'One way through, and it moves. Pass things over the wall, or throw them.', go: [0, 1], every: 14, maps: [
    ['#iii#sss#', 'i...@...#', 'i...@...r', '#...@...k', 'b...@...x', 'b.......#', '#t####pp#'],
    ['##iii#sss##', 'i....@....s', 'i....@....#', 'i....@....r', '#....@....k', 'b....@....x', 'b....@....#', 'b.........#', '##t####ppp#']] },
  street: { name: 'Street Food', floor: 'road', tip: 'The tricycle has the right of way.', maps: [
    ['##iiiii##', '#.......#', 'b.......b', '=========', '=========', 's.......r', '#sspp#xk#'],
    ['##iiiiiii##', '#.........#', 'b.........b', 'b..##.#x..t', '===========', '===========', 's.........k', 's.........r', '#sss#ppp###']] },
  belts: { name: 'Moving Floor', floor: 'steel', tip: 'The floor takes you places. Food too.', maps: [
    ['##iiiii##', '#.......b', 's>>>>>>.b', 's..#x...k', 's.<<<<<<r', '#.......t', '###ppp###'],
    ['##iiiiiii##', '#.........b', 's>>>>>>>>.b', 's.........b', 's..#x.##..k', 's.........r', '#.<<<<<<<<t', '#.........#', '####ppp####']] },
  deck: { name: 'On Deck', floor: 'deck', tip: 'Big waves today. Hold on to something.', maps: [
    ['##iiiii##', '#.......b', 's..##...b', 's.......k', 's...x#..r', '#.......t', '##ppp####'],
    ['##iiiiiii##', '#.........b', 's..##.##..b', 's.........b', 's..##.#x..k', 's.........r', '#.........t', '#..##.....#', '######ppp##']] },
  night: { name: 'Night Market', floor: 'road', tip: 'The power comes and goes. The lanterns stay on.', maps: [
    ['##iiiii##', 'b.......s', 'b..#x...s', 'k.......s', 'r..##...#', 't.......#', '###ppp###'],
    ['##iiiiiii##', 'b.........s', 'b..##.##..s', 'b.........s', 't..#x.##..#', 'k.........#', 'r..##.##..s', '#.........#', '####ppp####']] },
  haunt: { name: 'Haunted House', floor: 'deck', tip: 'No doors, only trapdoors. Step on one and see.', maps: [
    ['#iii#sss#', 'i...#...#', 'i.o.#.q.r', '#...#...k', 'b...#...x', 'b.q.#.o.#', '#t####pp#'],
    ['##iii#sss##', 'i....#....s', 'i.o..#..q.#', 'i....#....r', '#....#....k', 'b....#....x', 'b.q..#..o.#', 'b....#....#', '##t####ppp#']] },
  round: { name: 'Merry-Go-Round', floor: 'tile2', tip: 'The floor goes in circles. So does lunch.', maps: [
    ['##iiiii##', '#.......b', 's.>>>>v.k', 's.^#x.v.r', 's.^<<<<.t', '#.......b', '###ppp###'],
    ['##iiiiiii##', '#.........b', 's.>>>>>>v.b', 's.^.....v.b', 's.^.#x#.v.k', 's.^.....v.r', 's.^<<<<<<.t', '#.........#', '###ppp#####']] }
};
// Small or large, by how many cook in it. Never more than five a side, so the large one fits across a phone.
export const sizeFor = (n) => (n <= 2 ? 0 : 1);
const mix = (L, rnd = Math.random) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Five menus in five different kitchens. The first one is salads in a kitchen that stands still, so everybody learns to walk. seed = the orders, the same ones for both sides.
export function drawSimmer(G) {
  const menus = ['salads', ...mix(Object.keys(MENUS).filter((m) => m !== 'salads'))], rooms = ['corner', ...mix(Object.keys(KITCHENS).filter((k) => k !== 'corner'))];
  return { rounds: menus.slice(0, G.simmer.rounds).map((m, i) => ({ m, k: rooms[i % rooms.length], s: Math.floor(Math.random() * 1e6) })) };
}
export const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- what trouble one kitchen can send the other ---------- */
export const TROUBLE = { dark: ['Lights out', 'Somebody tripped over the plug.'], slick: ['Greasy floor', 'Stopping is the hard part.'], flare: ['High flame', 'Everything cooks fast, and burns faster.'], dizzy: ['Too much chili', 'Left is right and up is down.'], cat: ['Cat burglar', 'It wants whatever’s on your counters. Shoo it!'] };

/* ---------- the stick and the button ---------- */
// Which way (0-255), how far (0-100), whether the button is down, and how often it was pressed.
export const packPad = (p) => [Math.round(((p.a / (Math.PI * 2)) % 1 + 1) % 1 * 255), Math.round(Math.min(1, p.m) * 100), p.on ? 1 : 0, p.n % 256].join();
export const readPad = (t) => { const [a, m, on, n] = String(t).split(',').map(Number); return [a, m, on, n].every((x) => x >= 0 && x < 256) ? { a: a / 255 * Math.PI * 2, m: Math.min(1, m / 100), on: !!on, n } : null; };
// What the button does right now.
export const VERBS = ['', 'Take', 'Put down', 'Chop', 'Cook', 'Plate', 'Serve', 'Wash', 'Bin', 'Scrape', 'Spray', 'Throw', 'Pick up'];
