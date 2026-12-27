// Simmer: two kitchens race through the same orders. This file has the food, the menus, the kitchens, the draw of a game, and how the kitchen travels to a phone.
// The race itself is in simmer-sim.js, the computer's cooks in simmer-cooks.js, how it looks in simmer-art.js and simmer-view.js, the referee in simmer.js, the phones in simmer-phone.js.
export const TEAMS = [{ name: 'Mango', c: '#FFB21E', dark: '#B85C00', ink: '#4A2500', pale: '#FFE3A6' }, { name: 'Ube', c: '#8E5BEB', dark: '#4C1F9E', ink: '#FFFFFF', pale: '#DDCBFF' }];

/* ---------- the food ---------- */
// chop: it goes on a board first. A code with a dot is food that's ready to use: 'tomato' is whole, 'tomato.' is chopped. What needs no chopping is ready as it is.
export const FOOD = {
  mango: { name: 'Green mango', chop: 1 }, tomato: { name: 'Tomato', chop: 1 }, redegg: { name: 'Salted egg' }, rice: { name: 'Rice' }, egg: { name: 'Egg' }, sausage: { name: 'Longganisa' }, beef: { name: 'Beef', chop: 1 },
  shrimp: { name: 'Shrimp', chop: 1 }, greens: { name: 'Kangkong', chop: 1 }, noodles: { name: 'Noodles' }, chicken: { name: 'Chicken', chop: 1 }, papaya: { name: 'Green papaya', chop: 1 }, corn: { name: 'Corn', chop: 1 }, cabbage: { name: 'Cabbage', chop: 1 },
  pork: { name: 'Pork', chop: 1 }, wrapper: { name: 'Lumpia wrapper' }, togue: { name: 'Bean sprouts' }, lettuce: { name: 'Lettuce', chop: 1 }, carrot: { name: 'Carrot', chop: 1 }, ice: { name: 'Ice', chop: 1 }, ube: { name: 'Ube halaya' }, beans: { name: 'Sweet beans' }, saba: { name: 'Saba banana', chop: 1 }, bihon: { name: 'Bihon' }, sotanghon: { name: 'Sotanghon' }, dough: { name: 'Siopao dough' }
};
export const whole = (code) => code.replace('.', ''), raw = (code) => !code.includes('.') && !!(FOOD[code] || {}).chop, ready = (id) => (FOOD[id].chop ? `${id}.` : id);
// What comes off the stove. It has to go straight onto a plate.
export const COOKED = {
  '@tinola': { in: 'pot', of: ['chicken.', 'papaya.', 'papaya.'] }, '@bulalo': { in: 'pot', of: ['beef.', 'corn.', 'cabbage.'] }, '@flan': { in: 'pot', of: ['egg'] }, '@humba': { in: 'pot', of: ['pork.', 'saba.'] }, '@bihon': { in: 'pot', of: ['bihon'] }, '@sotanghon': { in: 'pot', of: ['sotanghon'] },
  '@asado': { in: 'pot', of: ['dough', 'pork.'] }, '@bola': { in: 'pot', of: ['dough', 'beef.', 'redegg'] }, '@manok': { in: 'pot', of: ['dough', 'chicken.'] },
  '@shrimpsour': { in: 'pot', of: ['shrimp.', 'tomato.', 'greens.'] }, '@beefsour': { in: 'pot', of: ['beef.', 'tomato.', 'greens.'] },
  '@rice': { in: 'pot', of: ['rice'] }, '@noodles': { in: 'pot', of: ['noodles'] },
  '@tapa': { in: 'pan', of: ['beef.'] }, '@egg': { in: 'pan', of: ['egg'] }, '@sausage': { in: 'pan', of: ['sausage'] }, '@shrimp': { in: 'pan', of: ['shrimp.'] },
  '@adobomanok': { in: 'pan', of: ['chicken.'] }, '@adobobaboy': { in: 'pan', of: ['pork.'] }, '@shanghai': { in: 'pan', of: ['wrapper', 'pork.'] }, '@lumpia': { in: 'pan', of: ['wrapper', 'togue'] }
};
// Every dish: what has to be on the plate, and how it's drawn (simmer-art.js).
const D = (id, name, ...parts) => ({ id, name, parts });
export const MENUS = {
  ensalada: { name: 'Ensalada', easy: 1, dishes: [D('mangga', 'Manggang hilaw', 'mango.'), D('ensmangga', 'Ensaladang mangga', 'mango.', 'tomato.'), D('ensitlog', 'Ensalada with salted egg', 'mango.', 'tomato.', 'redegg')] },
  sabaw: { name: 'Sabaw', dishes: [D('tinola', 'Tinolang manok', '@tinola'), D('bulalo', 'Bulalo', '@bulalo')] },
  ulam: { name: 'Adobo at humba', dishes: [D('adomanok', 'Adobong manok', '@rice', '@adobomanok'), D('adobaboy', 'Adobong baboy', '@rice', '@adobobaboy'), D('humba', 'Humba', '@rice', '@humba'), D('adoitlog', 'Adobo with egg', '@rice', '@adobobaboy', '@egg')] },
  lumpia: { name: 'Lumpia', dishes: [D('shanghai', 'Lumpiang shanghai', '@shanghai'), D('toge', 'Lumpiang togue', '@lumpia'), D('sariwa', 'Lumpiang sariwa', 'wrapper', 'lettuce.', 'carrot.')] },
  silog: { name: 'Silog', dishes: [D('longsilog', 'Longsilog', '@rice', '@egg', '@sausage'), D('tapsilog', 'Tapsilog', '@rice', '@egg', '@tapa'), D('eggrice', 'Egg and rice', '@rice', '@egg')] },
  sinigang: { name: 'Sinigang', dishes: [D('sinhipon', 'Sinigang na hipon', '@shrimpsour'), D('sinbaka', 'Sinigang na baka', '@beefsour')] },
  siopao: { name: 'Siopao', dishes: [D('asado', 'Siopao asado', '@asado'), D('bola', 'Siopao bola-bola', '@bola'), D('manok', 'Siopao manok', '@manok')] },
  halohalo: { name: 'Halo-halo', dishes: [D('mais', 'Mais con yelo', 'ice.', 'corn.'), D('halo', 'Halo-halo', 'ice.', 'ube', 'beans'), D('halospecial', 'Halo-halo special', 'ice.', 'ube', 'beans', '@flan')] },
  pancit: { name: 'Pancit', dishes: [D('pancitveg', 'Pancit canton', '@noodles', 'cabbage.'), D('sotanghon', 'Sotanghon', '@sotanghon', '@shrimp'), D('bihon', 'Pancit bihon', '@bihon', '@shrimp', 'cabbage.')] }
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
  sliding: { name: 'Sliding Block', floor: 'steel', tip: 'The block in the middle won’t stay put.', how: 'The block in the middle slides from side to side. Wait for it, or walk around it.', go: [2, 0], every: 13, maps: [
    ['##iiiii##', '#.......#', 's.......k', 's.@BB@..r', 's.......t', '#.......x', '###ppp###'],
    ['##iiiiiii##', '#.........#', 's.........#', 's..@BB@...k', 's..@@B@...r', 's.........t', '#.........x', '#.........#', '####ppp####']] },
  gate: { name: 'Two Rooms', floor: 'tile2', tip: 'One way through, and it moves. Pass things over the wall, or throw them.', how: 'A wall splits the room, and the gap in it moves. Put food on the wall and somebody on the other side can take it.', go: [0, 1], every: 14, maps: [
    ['#iii#sss#', 'i...@...#', 'i...@...r', '#...@...k', 'b...@...x', 'b.......#', '#t####pp#'],
    ['##iii#sss##', 'i....@....s', 'i....@....#', 'i....@....r', '#....@....k', 'b....@....x', 'b....@....#', 'b.........#', '##t####ppp#']] },
  street: { name: 'Street Food', floor: 'road', tip: 'The tricycle has the right of way.', how: 'Tricycles drive through the middle. They honk first. If one hits you, you drop what you’re holding.', maps: [
    ['##iiiii##', '#.......#', 'b.......b', '=========', '=========', 's.......r', '#sspp#xk#'],
    ['##iiiiiii##', '#.........#', 'b.........b', 'b..##.#x..t', '===========', '===========', 's.........k', 's.........r', '#sss#ppp###']] },
  belts: { name: 'Moving Floor', floor: 'steel', tip: 'The floor takes you places. Food too.', how: 'The dark strips carry you and loose food the way the arrows point.', maps: [
    ['##iiiii##', '#.......b', 's>>>>>>.b', 's..#x...k', 's.<<<<<<r', '#.......t', '###ppp###'],
    ['##iiiiiii##', '#.........b', 's>>>>>>>>.b', 's.........b', 's..#x.##..k', 's.........r', '#.<<<<<<<<t', '#.........#', '####ppp####']] },
  deck: { name: 'On Deck', floor: 'deck', tip: 'Big waves today. Stand still to hold on.', how: 'Waves push you while you walk. Stand still and you hold on.', maps: [
    ['##iiiii##', '#.......b', 's..##...b', 's.......k', 's...x#..r', '#.......t', '##ppp####'],
    ['##iiiiiii##', '#.........b', 's..##.##..b', 's.........b', 's..##.#x..k', 's.........r', '#.........t', '#..##.....#', '######ppp##']] },
  night: { name: 'Night Market', floor: 'road', tip: 'The power comes and goes. The lanterns stay on.', how: 'The lights go out now and then. You can still see around the cooks, the lanterns and the stove.', maps: [
    ['##iiiii##', 'b.......s', 'b..#x...s', 'k.......s', 'r..##...#', 't.......#', '###ppp###'],
    ['##iiiiiii##', 'b.........s', 'b..##.##..s', 'b.........s', 't..#x.##..#', 'k.........#', 'r..##.##..s', '#.........#', '####ppp####']] },
  haunt: { name: 'Haunted House', floor: 'deck', tip: 'No doors, only trapdoors. Step on one and see.', how: 'Two rooms and no door. Step on a trapdoor and you come out at the one with the same color.', maps: [
    ['#iii#sss#', 'i...#...#', 'i.o.#.q.r', '#...#...k', 'b...#...x', 'b.q.#.o.#', '#t####pp#'],
    ['##iii#sss##', 'i....#....s', 'i.o..#..q.#', 'i....#....r', '#....#....k', 'b....#....x', 'b.q..#..o.#', 'b....#....#', '##t####ppp#']] },
  round: { name: 'Merry-Go-Round', floor: 'tile2', tip: 'The floor goes in circles. So does lunch.', how: 'The dark ring carries you around, the way the arrows point. The middle keeps still.', maps: [
    ['##iiiii##', '#.......b', 's.>>>>v.k', 's.^#x.v.r', 's.^<<<<.t', '#.......b', '###ppp###'],
    ['##iiiiiii##', '#.........b', 's.>>>>>>v.b', 's.^.....v.b', 's.^.#x#.v.k', 's.^.....v.r', 's.^<<<<<<.t', '#.........#', '###ppp#####']] }
};
// Small or large, by how many cook in it. Never more than five a side, so the large one fits across a phone.
export const sizeFor = (n) => (n <= 2 ? 0 : 1);
const mix = (L, rnd = Math.random) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// A cook's next step (tip) is the number of a station, or from here on up the number of a piece of food on the floor.
export const ON_FLOOR = 100;
// Five menus in five different kitchens. It gets harder one step at a time: first ensalada, with nothing to cook, in a kitchen that stands still. Then one simple thing on the stove
// in a kitchen without surprises for your feet. After that anything goes. seed = the orders, the same ones for both sides.
const FIRST = { m: ['lumpia', 'siopao', 'halohalo', 'sabaw'], k: ['sliding', 'night'] };
export function drawSimmer(G) {
  const line = (all, start, then) => { const two = mix(then)[0]; return [start, two, ...mix(all.filter((x) => x !== start && x !== two))]; }, menus = line(Object.keys(MENUS), 'ensalada', FIRST.m), rooms = line(Object.keys(KITCHENS), 'corner', FIRST.k);
  return { rounds: menus.slice(0, G.simmer.rounds).map((m, i) => ({ m, k: rooms[i % rooms.length], s: Math.floor(Math.random() * 1e6) })) };
}
export const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- what trouble one kitchen can send the other ---------- */
export const TROUBLE = { dark: ['Lights out', 'Somebody tripped over the plug.'], slick: ['Sticky floor', 'Somebody spilled the syrup. Everybody walks slower.'], flare: ['High flame', 'Everything cooks fast, and burns faster.'], dizzy: ['Too much chili', 'Left is right and up is down.'], cat: ['Cat burglar', 'It wants whatever’s on your counters. Shoo it!'] };

/* ---------- the stick and the button ---------- */
// Which way (0-255), how far (0-100), whether the button is down, and how often it was pressed.
export const packPad = (p) => [Math.round(((p.a / (Math.PI * 2)) % 1 + 1) % 1 * 255), Math.round(Math.min(1, p.m) * 100), p.on ? 1 : 0, p.n % 256].join();
export const readPad = (t) => { const [a, m, on, n] = String(t).split(',').map(Number); return [a, m, on, n].every((x) => x >= 0 && x < 256) ? { a: a / 255 * Math.PI * 2, m: Math.min(1, m / 100), on: !!on, n } : null; };
// What the button does right now.
export const VERBS = ['', 'Take', 'Put down', 'Chop', 'Cook', 'Plate', 'Serve', 'Wash', 'Bin', 'Scrape', 'Spray', 'Throw', 'Pick up'];
