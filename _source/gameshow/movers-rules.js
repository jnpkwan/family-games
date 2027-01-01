// Movers: two crews each empty a house into a truck. This file has the furniture, the houses, what's in them, and the draw of a game.
// The race itself is in movers-sim.js, the computer's movers in movers-crew.js, how it looks in movers-art.js and movers-view.js, the referee in movers.js, the phones in movers-phone.js.
import { keep, leastSeen } from './seen.js';
import { rng, packPad, readPad } from './simmer-rules.js';
export { rng, packPad, readPad };
export const TEAMS = [{ name: 'Hakot', c: '#14C8A8', dark: '#075E52', ink: '#03332C', pale: '#B9F3E6' }, { name: 'Buhat', c: '#FF5C93', dark: '#A3124C', ink: '#FFFFFF', pale: '#FFD0E0' }];

/* ---------- the furniture ---------- */
// w = how many it takes to carry. in = the rooms it can stand in. r = how wide it is and long = from one end to the other, in tiles, for whatever has two ends and has to go around corners.
// A thing with w 1 is carried alone and can be thrown. run = it walks around by itself.
const F = (name, w, rooms, o = {}) => Object.assign({ name, w, in: rooms, r: w > 1 ? .36 : .24, long: 0 }, o);
export const STUFF = {
  box: F('box', 1, 'skbcgy'), lamp: F('lamp', 1, 'sb'), chair: F('chair', 1, 'skby'), plant: F('plant', 1, 'sbcy'), fan: F('electric fan', 1, 'sbk'), rice: F('rice cooker', 1, 'k'), water: F('water jug', 1, 'k'), tv: F('TV', 1, 'sb'),
  guitar: F('guitar', 1, 'sb'), bear: F('teddy bear', 1, 'b'), case: F('suitcase', 1, 'b'), sack: F('sack of rice', 1, 'ky'), toilet: F('toilet', 1, 'c'), pail: F('pail', 1, 'cy'), ball: F('ball', 1, 'by'), globe: F('globe', 1, 'sb'),
  sofa: F('sofa', 2, 's', { long: .92 }), bed: F('bed', 2, 'b', { long: 1.02 }), table: F('dining table', 2, 'sk', { long: .86 }), fridge: F('fridge', 2, 'k'), washer: F('washing machine', 2, 'kc'), karaoke: F('karaoke machine', 2, 's'), closet: F('cabinet', 2, 'bs', { long: .6 }), tub: F('bathtub', 2, 'c', { long: .8 }), tank: F('fish tank', 2, 's', { long: .5 }), stove: F('stove', 2, 'k'), lechon: F('lechon', 2, 'ks', { long: .98 }),
  // Only in the house they're named after.
  throne: F('throne', 2, 's', { only: 'castle' }), chest: F('treasure chest', 2, 'sb', { only: 'castle ferry island reef' }), cannon: F('cannon', 3, 's', { long: .8, only: 'castle ferry reef' }), armor: F('suit of armor', 1, 'sb', { only: 'castle' }), crown: F('crown', 1, 'bs', { only: 'castle ferry' }),
  xtree: F('Christmas tree', 2, 's', { only: 'xmas' }), parol: F('parol', 1, 'sb', { only: 'xmas' }), gift: F('present', 1, 'sbk', { only: 'xmas' }), snowman: F('snowman', 1, 'sk', { only: 'xmas' }),
  coffin: F('coffin', 2, 'sb', { long: .95, only: 'spooky' }), pumpkin: F('pumpkin', 1, 'skb', { only: 'spooky' }), bones: F('skeleton', 1, 'sb', { only: 'spooky ferry' }), broom: F('broom', 1, 'sk', { only: 'spooky' }),
  board: F('blackboard', 2, 'sb', { long: .95, only: 'school' }), locker: F('locker', 2, 'sb', { only: 'school' }), desk: F('school desk', 1, 'sb', { only: 'school' }), bag: F('school bag', 1, 'sbk', { only: 'school' }),
  hbed: F('hospital bed', 2, 'b', { long: 1, only: 'hospital' }), xray: F('X-ray machine', 3, 's', { only: 'hospital' }), wheels: F('wheelchair', 1, 'sb', { only: 'hospital' }), drip: F('drip stand', 1, 'bs', { only: 'hospital' }), aid: F('first aid kit', 1, 'sbc', { only: 'hospital' }),
  bbox: F('balikbayan box', 2, 'sbkc', { only: 'belts' }), surf: F('surfboard', 2, 'sbkc', { long: 0.95, only: 'belts island' }), engine: F('jet engine', 3, 'sbkc', { long: 0.7, only: 'belts' }), golf: F('golf bag', 1, 'sbkc', { only: 'belts' }), crib: F('cat in a carrier', 1, 'sbkc', { only: 'belts' }), duty: F('duty-free bag', 1, 'sbkc', { only: 'belts' }),
  pins: F('juggling pins', 1, 'sbkc', { only: 'tramp' }), uni: F('unicycle', 1, 'sbkc', { only: 'tramp' }), popcorn: F('popcorn', 1, 'sbkc', { only: 'tramp' }), drum: F('big drum', 2, 'sbkc', { only: 'tramp' }), seesaw: F('seesaw', 2, 'sbkc', { long: 0.95, only: 'tramp' }), cage: F('lion cage', 3, 'sbkc', { only: 'tramp' }),
  gold: F('gold bar', 1, 'sbkc', { only: 'train' }), gem: F('crystal', 1, 'sbkc', { only: 'train volcano' }), lantern: F('lantern', 1, 'sbkc', { only: 'train' }), tnt: F('dynamite', 1, 'sbkc', { only: 'train' }), beam: F('wooden beam', 2, 'sbkc', { long: 1, only: 'train' }), ore: F('crate of ore', 2, 'sbkc', { only: 'train' }), boulder: F('boulder', 2, 'sbkc', { only: 'train volcano' }), nugget: F('giant nugget', 3, 'sbkc', { only: 'train' }),
  urn: F('urn', 1, 'sbkc', { only: 'wind' }), idol: F('cat statue', 1, 'sbkc', { only: 'wind' }), mask: F('golden mask', 1, 'sbkc', { only: 'wind' }), cactus: F('cactus', 1, 'sbkc', { only: 'wind' }), sarco: F('mummy’s coffin', 2, 'sbkc', { long: 0.95, only: 'wind' }), sphinx: F('small sphinx', 2, 'sbkc', { long: 0.6, only: 'wind' }), obelisk: F('obelisk', 3, 'sbkc', { long: 1, only: 'wind' }),
  parrot: F('parrot', 1, 'sbkc', { only: 'ferry' }), keg: F('barrel', 2, 'sbkc', { only: 'ferry' }), helm: F('ship’s wheel', 1, 'sbkc', { only: 'ferry' }), anchor: F('anchor', 2, 'sbkc', { only: 'ferry reef' }),
  moonrock: F('moon rock', 1, 'sbkc', { only: 'moon' }), robot: F('robot', 1, 'sbkc', { only: 'moon' }), helmet: F('space helmet', 1, 'sbkc', { only: 'moon' }), alien: F('alien', 1, 'sbkc', { only: 'moon' }), dish: F('satellite dish', 2, 'sbkc', { only: 'moon' }), solar: F('solar panel', 2, 'sbkc', { long: 0.95, only: 'moon' }), rover: F('moon rover', 3, 'sbkc', { long: 0.7, only: 'moon' }),
  hay: F('bale of hay', 2, 'sbkc', { only: 'farm zoo' }), mango: F('basket of mangoes', 1, 'sbkc', { only: 'farm zoo' }), banana: F('bunch of bananas', 1, 'sbkc', { only: 'zoo' }), pine: F('pineapple', 1, 'sbkc', { only: 'zoo island' }), carrots: F('bunch of carrots', 1, 'sbkc', { only: 'zoo' }), fish: F('bucket of fish', 1, 'sbkc', { only: 'zoo' }), melon: F('giant watermelon', 2, 'sbkc', { only: 'zoo' }), bamboo: F('bundle of bamboo', 2, 'sbkc', { long: 1, only: 'zoo' }), langka: F('giant jackfruit', 3, 'sbkc', { only: 'zoo' }),
  coco: F('coconut', 1, 'sbkc', { only: 'island volcano' }), shell: F('seashell', 1, 'sbkc', { only: 'island reef' }), bottle: F('message in a bottle', 1, 'sbkc', { only: 'island reef' }), canoe: F('canoe', 2, 'sbkc', { long: 1.05, only: 'island' }), tiki: F('giant tiki', 3, 'sbkc', { only: 'island' }),
  egg: F('dinosaur egg', 1, 'sbkc', { only: 'volcano' }), baby: F('baby dinosaur', 1, 'sbkc', { only: 'volcano' }), fern: F('giant fern', 1, 'sbkc', { only: 'volcano' }), bone: F('dinosaur bone', 2, 'sbkc', { long: 0.95, only: 'volcano' }), rex: F('T. rex skull', 3, 'sbkc', { only: 'volcano' }),
  cupcake: F('cupcake', 1, 'sbkc', { only: 'picnic candy' }), cherry: F('cherries', 1, 'sbkc', { only: 'picnic' }), cookie: F('cookie', 1, 'sbkc', { only: 'picnic candy' }), fries: F('fries', 1, 'sbkc', { only: 'picnic' }), hotdog: F('hotdog', 2, 'sbkc', { long: 0.9, only: 'picnic' }), burger: F('burger', 2, 'sbkc', { only: 'picnic' }), soda: F('can of soda', 2, 'sbkc', { only: 'picnic' }), cake: F('birthday cake', 3, 'sbkc', { only: 'picnic' }),
  lolly: F('lollipop', 1, 'sbkc', { only: 'candy' }), donut: F('donut', 1, 'sbkc', { only: 'candy' }), cone: F('ice cream cone', 1, 'sbkc', { only: 'candy' }), choco: F('chocolate bar', 2, 'sbkc', { long: 0.9, only: 'candy' }), cane: F('candy cane', 2, 'sbkc', { long: 1, only: 'candy' }), jar: F('jar of candy', 2, 'sbkc', { only: 'candy' }), ginger: F('gingerbread house', 3, 'sbkc', { only: 'candy' }),
  star: F('starfish', 1, 'sbkc', { only: 'reef' }), diver: F('diving helmet', 1, 'sbkc', { only: 'reef' }), crab: F('crab', 1, 'sbkc', { only: 'reef island' }), clam: F('giant clam', 2, 'sbkc', { only: 'reef' }),
  gurney: F('stretcher', 2, '', { long: .9, r: .32, only: 'hospital', cart: 1 }), // it's pushed around, and it never goes in the truck
  piano: F('piano', 3, 's', { long: .8 }), pool: F('billiard table', 3, 'sg', { long: 1.05 }), safe: F('safe', 3, 'bs'),
  chicken: F('chicken', 1, 'y', { run: 1 }), pig: F('pig', 2, 'y', { run: .55, r: .34 }), goat: F('goat', 1, 'y', { run: .8, r: .28 })
};
export const KINDS = Object.keys(STUFF);

/* ---------- the houses ---------- */
// One letter is one tile. s living room, k kitchen, b bedroom, c bathroom, h hallway, y yard; a capital is another room of the same sort. . is grass, = the street, ~ the flood, - the moat, T the truck.
// Between two different rooms there's a wall by itself. doors and windows are holes in it: '4,5v' is between tile 4,5 and the one below, '4,1>' between 4,1 and the one to the right.
// load = how much more or less there is in it than in an ordinary house. no = what never stands in it.
// own = a place where no family lives: only its own things are there (only, in STUFF), and what also says. to = what everything goes into, if it isn't a truck.
// The first map is for up to three a side, the second for up to ten.
const H = (name, tip, how, maps, o = {}) => Object.assign({ name, tip, how, maps: maps.map(([rows, doors, windows = '', more = {}]) => Object.assign({ rows, doors, windows }, more)) }, o);
const row = (y, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${a + i},${y}v`).join(' '); // the lower edge of a row of tiles
const TRUCK = ['...TTTT...', '...TTTT...'], WIDE = ['...TTTTTT...', '...TTTTTT...'], LAWN = ['..........', '..........'], FIELD = ['............', '............'];
export const HOUSES = {
  first: H('First House', 'Nothing odd about this one. It’s just full.', '', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,2v 2,2v 6,2v 7,2v 4,5v 5,5v', '1,5v 8,5v'],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'sssssssssccc', 'sssssssssccc', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '1,2v 2,2v 6,2v 7,2v 8,3> 10,4v 4,6v 5,6v 6,6v', '1,6v 9,6v']]),
  hallway: H('The Hallway', 'Somebody got that sofa in. It has to come out.', 'One narrow hallway goes around the whole house. Lead long things through by the front end. Small things fit out the window.', [
    [['bbbbhkkkkk', 'bbbbhkkkkk', 'bbbbhkkkkk', 'hhhhhhhhhh', 'ssssssscch', 'ssssssscch', ...LAWN, ...TRUCK], '3,1> 4,1> 2,3v 5,3v 7,3v 9,5v', '2,5v 5,5v'],
    [['bbbbbhkkkkkk', 'bbbbbhkkkkkk', 'bbbbbhkkkkkk', 'hhhhhhhhhhhh', 'hsssssssccch', 'hsssssssccch', 'hsssssssccch', ...FIELD, ...WIDE], '4,1> 5,1> 3,3v 6,3v 9,3v 0,6v 11,6v', '3,6v 6,6v']], { load: .58 }),
  street: H('Across the Street', 'Look both ways. The jeepney won’t.', 'Jeepneys drive between the house and your truck. They honk first. If one hits you, you drop what you’re holding.', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', '==========', '==========', ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,4v 5,4v', '1,4v 8,4v'],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', '============', '============', ...WIDE], '2,2v 3,2v 7,2v 8,2v 4,5v 5,5v 6,5v', '1,5v 9,5v']], { load: .88 }),
  flood: H('Baha', 'Good news: the fridge floats.', 'The street is flooded, and the water pushes you sideways. Big things float, so in the water they take one person less.', [
    [['bbbbbbkkkk', 'bbbbbbkkkk', 'sssssskkkk', 'ssssssssss', 'ssssssssss', '~~~~~~~~~~', '~~~~~~~~~~', '~~~~~~~~~~', ...TRUCK], '2,1v 3,1v 7,2v 8,2v 4,4v 5,4v', '1,4v 8,4v'],
    [['bbbbbbbkkkkk', 'bbbbbbbkkkkk', 'ssssssskkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '~~~~~~~~~~~~', '~~~~~~~~~~~~', '~~~~~~~~~~~~', ...WIDE], '3,1v 4,1v 8,2v 9,2v 4,5v 5,5v 6,5v', '1,5v 9,5v']], { load: .88 }),
  parking: H('No Parking', 'The traffic enforcer has seen the truck.', 'The truck can’t stay in one spot. It honks, then it moves to the other side of the house. Look where it is before you carry something out.', [
    [['cccbbbbbbb', 'cccbbbbbbb', 'cccbbbbbbb', 'kkkkssssss', 'kkkkssssss', 'kkkkssssss', ...LAWN, 'TTTT======', 'TTTT======'], '2,1> 6,2v 7,2v 3,4> 1,5v 2,5v 7,5v 8,5v', '5,5v'],
    [['ccccbbbbbbbb', 'ccccbbbbbbbb', 'ccccbbbbbbbb', 'kkkkksssssss', 'kkkkksssssss', 'kkkkksssssss', 'kkkkksssssss', ...FIELD, 'TTTTTT======', 'TTTTTT======'], '3,1> 8,2v 9,2v 4,4> 4,5> 1,6v 2,6v 8,6v 9,6v', '5,6v 11,6v']], { go: 6, every: 17 }),
  doors: H('Open, Shut', 'Two front doors. They never agree.', 'When one front door opens, the other one shuts. Go to the open one, or throw small things out the window in the middle.', [
    [['kkkkkbbbbb', 'kkkkkbbbbb', 'kkkkkbbbbb', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,2v 3,2v 6,2v 7,2v', '4,5v 5,5v', { a: '1,5v 2,5v', b: '7,5v 8,5v' }],
    [['kkkkkkbbbbbb', 'kkkkkkbbbbbb', 'kkkkkkbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v', '5,6v 6,6v', { a: '1,6v 2,6v 3,6v', b: '8,6v 9,6v 10,6v' }]], { every: 9 }),
  belts: H('The Airport', 'Final call. Everything’s carry-on now.', 'The dark strips move. The one in the middle runs straight into the plane. Drop things on it and it does the rest.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 4,5v 5,5v 0,5v 9,5v', '2,5v 7,5v', { belts: '4,2,6v 5,2,6v 0,2,6^ 9,2,6^' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '1,2v 2,2v 8,2v 9,2v 5,6v 6,6v 0,6v 11,6v', '3,6v 8,6v', { belts: '5,3,6v 6,3,6v 0,3,6^ 11,3,6^' }]], { own: 1, also: 'case bear guitar', to: 'plane' }),
  farm: H('Sa Bukid', 'The chickens are moving too. They haven’t agreed to it.', 'Everything goes in the truck, and that includes the animals. They run away, but they get tired. Walk up to one and grab it.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', 'yyyyyyyyyy', 'yyyyyyyyyy', 'yyyyyyyyyy', '..........', ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,3v 5,3v 4,6v 5,6v', '1,3v 8,3v'],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'yyyyyyyyyyyy', 'yyyyyyyyyyyy', 'yyyyyyyyyyyy', 'yyyyyyyyyyyy', '............', ...WIDE], '2,1v 3,1v 7,1v 8,1v 3,3v 4,3v 7,3v 8,3v 4,7v 5,7v 6,7v 7,7v', '1,3v 10,3v']], { pets: ['chicken', 'chicken', 'goat', 'chicken', 'pig', 'chicken', 'chicken', 'goat'] }),
  wax: H('Waxed Floors', 'Freshly waxed. Everything goes, and keeps going.', 'You won’t slip, but the furniture does. Let go while you’re walking and it slides on. One person can push what takes two.', [
    [['bbbbbsssss', 'bbbbbsssss', 'bbbbbsssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '4,1> 1,2v 2,2v 3,5v 4,5v 5,5v 6,5v', '1,5v 8,5v'],
    [['bbbbbskkkkkk', 'bbbbbskkkkkk', 'bbbbbskkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '4,1> 5,1> 1,2v 2,2v 9,2v 10,2v 4,6v 5,6v 6,6v 7,6v', '1,6v 10,6v']], { load: 1.45 }),
  chute: H('The Laundry Chute', 'Straight down, and out by the truck.', 'See the hole in the floor? Anything you push in comes out on the grass. So do you.', [
    [['bbbbbbbbbb', 'bbbbbbbbbb', 'bbbbbbbbbb', 'cccsssssss', 'cccsssssss', 'cccsssssss', ...LAWN, ...TRUCK], '7,2v 2,4> 5,5v 6,5v', '4,5v 8,5v', { chute: '1,1:1,7' }],
    [['bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'ccccsssskkkk', 'ccccsssskkkk', 'ccccsssskkkk', 'ccccsssskkkk', ...FIELD, ...WIDE], '5,2v 6,2v 3,4> 7,4> 5,6v 6,6v', '2,6v 9,6v', { chute: '1,1:1,8 10,1:10,8' }]], { load: 1.3 }),
  ghost: H('Somebody Stayed', 'They’ve lived here since 1896. They like the lamp.', 'A ghost takes small things out of your hands and carries them back inside. It’s slow. Walk into it and it lets go.', [
    [['bbbBBBBkkk', 'bbbBBBBkkk', 'bbbBBBBkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,2v 4,2v 5,2v 8,2v 4,5v 5,5v', '1,5v 8,5v'],
    [['bbbbBBBBkkkk', 'bbbbBBBBkkkk', 'bbbbBBBBkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '1,2v 2,2v 5,2v 6,2v 9,2v 10,2v 4,6v 5,6v 6,6v', '1,6v 9,6v']], { ghosts: [1, 2] }),
  brownout: H('Brownout', 'It’ll be back in a minute. It always says that.', 'The lights go out now and then. You carry a flashlight, so you still see what’s close to you.', [
    [['kkkkkkbbbb', 'kkkkkkbbbb', 'ssssssbbbb', 'ssssssbbbb', 'sssssscccc', 'sssssscccc', ...LAWN, ...TRUCK], '2,1v 3,1v 5,2> 7,3v 5,5> 3,5v 4,5v', '1,5v 8,5v'],
    [['kkkkkkkbbbbb', 'kkkkkkkbbbbb', 'kkkkkkkbbbbb', 'sssssssbbbbb', 'sssssssccccc', 'sssssssccccc', 'sssssssccccc', ...FIELD, ...WIDE], '2,2v 3,2v 6,3> 9,3v 6,5> 3,6v 4,6v 5,6v', '1,6v 9,6v']], { dark: [16, 6] }),
  tramp: H('The Circus', 'The clowns left. Their trampolines didn’t.', 'Put anything on a trampoline and it flies into your truck. Yes, the lion cage too.', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,3v 5,3v', '2,3v 7,3v', { tramp: '1.6,5.3 7.4,5.3' }],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '1,1v 2,1v 7,1v 8,1v 5,4v 6,4v', '2,4v 9,4v', { tramp: '2,6.3 9,6.3' }]], { load: 1.15, own: 1, also: 'ball guitar' }),
  wind: H('The Pyramids', 'The pharaoh would like his things moved.', 'The desert wind keeps turning. When it blows toward the truck, let go and it helps. When it blows back, hold on.', [
    [['bbbbbbkkkk', 'bbbbbbkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...LAWN, ...TRUCK], '2,1v 3,1v 7,1v 8,1v 4,4v 5,4v', '1,4v 8,4v'],
    [['bbbbbbbkkkkk', 'bbbbbbbkkkkk', 'bbbbbbbkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 4,5v 5,5v 6,5v', '1,5v 9,5v']], { own: 1 }),
  dog: H('Beware of Bantay', 'He’s a good boy. He just takes his job seriously.', 'Bantay naps, then wakes up. When he’s awake he chases anybody inside his circle, and they drop what they’re holding. Go around it, or go while he naps.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 1,3v 2,3v 7,3v 8,3v', '4,3v 5,3v', { dog: '4.5,5.4,2.4' }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '2,1v 3,1v 7,1v 8,1v 1,4v 2,4v 9,4v 10,4v', '5,4v 6,4v', { dog: '5.5,6.3,2.8' }]], { load: .95 }),
  spin: H('The Lazy Susan', 'They built the house around the table.', 'The middle of the floor turns. Put something on it and it comes around to the front door by itself.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...TRUCK], '3,1v 4,1v 5,1v 6,1v 4,6v 5,6v', '1,6v 8,6v', { spin: '4.5,4,2.35' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '3,1v 4,1v 7,1v 8,1v 5,6v 6,6v', '2,6v 9,6v', { spin: '5.5,4,2.4' }]]),
  ledge: H('The Balcony', 'The stairs are for going up.', 'Push things off the front edge and they land right by the truck. Nothing breaks. To get back in, take the stairs on the left.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,2v 2,2v 6,2v 7,2v 0,5v 1,5v', '', { ledge: '3,5v 4,5v 5,5v 6,5v 7,5v 8,5v' }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 0,6v 1,6v', '', { ledge: '3,6v 4,6v 5,6v 6,6v 7,6v 8,6v 9,6v 10,6v' }]], { load: 1.2 }),
  moon: H('Moon Base', 'Great view. Terrible commute.', 'Nothing weighs much up here. You can carry a moon rover alone. You can also throw it.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,2v 3,2v 6,2v 7,2v 4,5v 5,5v', '1,5v 2,5v 7,5v 8,5v'],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 5,6v 6,6v', '1,6v 2,6v 9,6v 10,6v']], { load: 1.9, light: 1, skip: ['rain'], own: 1, to: 'rocket' }),
  shrink: H('The Shrinking Machine', 'Your uncle said not to touch it.', 'Pull something big into the machine in the corner and it comes out tiny. Then one person can carry it, or throw it.', [
    [['hhhbbbbbbb', 'hhhbbbbbbb', 'hhhbbbbbbb', 'sssssskkkk', 'sssssskkkk', 'sssssskkkk', ...LAWN, ...TRUCK], '2,1> 0,2v 1,2v 2,2v 7,2v 8,2v 5,3> 5,4> 3,5v 4,5v', '1,5v 7,5v', { zap: '1,.8' }],
    [['hhhhbbbbbbbb', 'hhhhbbbbbbbb', 'hhhhbbbbbbbb', 'ssssssskkkkk', 'ssssssskkkkk', 'ssssssskkkkk', 'ssssssskkkkk', ...FIELD, ...WIDE], '3,1> 0,2v 1,2v 2,2v 8,2v 9,2v 6,4> 6,5> 4,6v 5,6v 6,6v', '1,6v 9,6v', { zap: '1.5,.8' }]], { load: 1.15 }),
  mat: H('Hold the Door', 'Somebody has to. Or something.', 'The front door only stays open while a yellow mat is pressed. There’s one inside and one outside. Stand on it, or leave something on it.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,2v 3,2v 6,2v 7,2v', '8,5v', { a: '4,5v 5,5v', mat: '2.2,4.3 1.3,6.4' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v', '9,6v', { a: '4,6v 5,6v 6,6v', mat: '2.4,5.3 1.4,7.4' }]], { load: .95 }),
  maze: H('The Hedge Maze', 'It’s lovely until you’re holding a fridge.', 'The front garden is a maze. Big things go around. Small things fly right over the hedges.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 3,3v 4,3v', '7,3v', { hedge: '0,4v 1,4v 2,4v 3,4v 4,4v 5,4v 6,4v 3,6v 4,6v 5,6v 6,6v 7,6v 8,6v 9,6v' }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '2,1v 3,1v 7,1v 8,1v 3,4v 4,4v 5,4v', '9,4v', { hedge: '0,5v 1,5v 2,5v 3,5v 4,5v 5,5v 6,5v 7,5v 4,7v 5,7v 6,7v 7,7v 8,7v 9,7v 10,7v 11,7v' }]], { load: .62 }),
  ferry: H('The Pirate Ship', 'The captain says it’s calm today.', 'The ship leans one way, then the other, and whatever nobody’s holding slides along. You don’t.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 3,4v 4,4v 5,4v 6,4v', '1,4v 8,4v'],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 4,5v 5,5v 6,5v 7,5v', '1,5v 10,5v']], { sway: 1, own: 1, also: 'guitar', to: 'boat' }),
  train: H('The Gold Mine', 'Nobody said it was still running.', 'A mine train runs through the tunnels and past your truck. Leave things on its track. It picks them up and delivers them.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '4,1> 1,2v 2,2v 7,2v 8,2v 1,5v 2,5v 7,5v 8,5v', '4,5v 5,5v', { track: '1.5,1 1.5,6.3 7.5,6.3 7.5,1' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '5,1> 1,2v 2,2v 9,2v 10,2v 1,6v 2,6v 9,6v 10,6v', '5,6v 6,6v', { track: '1.5,1 1.5,7.3 9.5,7.3 9.5,1' }]], { load: 1.45, own: 1 }),
  homesick: H('Homesick', 'The furniture likes it here.', 'Leave something outside and it walks back into the house. Keep hold of it until it’s in the truck.', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,4v 5,4v', '1,4v 8,4v'],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', ...FIELD, ...WIDE], '1,2v 2,2v 7,2v 8,2v 5,5v 6,5v', '2,5v 9,5v']], { home: 1 }),
  castle: H('The Castle', 'The king left in a hurry. His stuff didn’t.', 'The drawbridge goes up now and then. Big things have to wait for it. Small things fly right over the moat.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', '----------', '----------', '..........', ...TRUCK], '2,1v 3,1v 6,1v 7,1v 4,4v 5,4v', '1,4v 8,4v', { a: '4,5v 5,5v 4,7v 5,7v', moat: [row(5, 0, 3), row(5, 6, 9), row(7, 0, 3), row(7, 6, 9)].join(' '), bridge: '4,2,6,2' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', '------------', '------------', '............', ...WIDE], '2,1v 3,1v 8,1v 9,1v 4,5v 5,5v 6,5v 7,5v', '1,5v 10,5v', { a: '4,6v 5,6v 6,6v 7,6v 4,8v 5,8v 6,8v 7,8v', moat: [row(6, 0, 3), row(6, 8, 11), row(8, 0, 3), row(8, 8, 11)].join(' '), bridge: '4,4,7,2' }]], { span: [11, 4.5], no: 'tv washer fan rice toilet karaoke stove fridge case water'.split(' ') }),
  xmas: H('Noche Buena', 'Santa’s early. He brought the big sleigh.', 'Santa parked his sleigh inside. Put things on it, big or small. When it’s full it flies everything to your truck.', [
    [['bbbssskkkk', 'bbbssskkkk', 'bbbssskkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,1> 5,1> 1,2v 7,2v 8,2v 4,5v 5,5v', '1,5v 8,5v', { sleigh: '4,.8' }],
    [['bbbbsssskkkk', 'bbbbsssskkkk', 'bbbbsssskkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '3,1> 7,1> 1,2v 2,2v 9,2v 10,2v 5,6v 6,6v', '1,6v 9,6v', { sleigh: '5.5,.8' }]], { load: 1.3 }),
  spooky: H('Halloween House', 'Don’t drink that. Actually, do.', 'When the witch’s pot glows, walk up to it with empty hands. You’re a giant for ten seconds, and a giant carries anything alone.', [
    [['bbbhhhkkkk', 'bbbhhhkkkk', 'bbbhhhkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,1> 5,1> 1,2v 3,2v 4,2v 5,2v 8,2v 4,5v 5,5v', '1,5v 8,5v', { brew: '4,.9' }],
    [['bbbbhhhhkkkk', 'bbbbhhhhkkkk', 'bbbbhhhhkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '3,1> 7,1> 1,2v 2,2v 4,2v 5,2v 6,2v 7,2v 9,2v 10,2v 4,6v 5,6v 6,6v', '1,6v 9,6v', { brew: '5.5,.9' }]], { load: 1.1 }),
  school: H('Last Day of School', 'Eyes on the board. She means it.', 'When the teacher turns around, stand still in the hallway. Whoever moves while she’s looking drops what they’re holding.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'hhhhhhhhhh', 'hhhhhhhhhh', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 4,3v 5,3v 4,5v 5,5v', '1,5v 8,5v', { teach: '.1,2.5' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'hhhhhhhhhhhh', 'hhhhhhhhhhhh', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,1v 3,1v 8,1v 9,1v 3,3v 4,3v 7,3v 8,3v 4,6v 5,6v 6,6v 7,6v', '1,6v 10,6v', { teach: '.1,2.5' }]], { own: 1, also: 'globe ball fan plant piano table guitar' }),
  hospital: H('The Hospital', 'Everything here has wheels. Use them.', 'Put up to four small things on the stretcher, and one person can push them all to the truck. Then it rolls back by itself.', [
    [['bbbbbbbccc', 'bbbbbbbccc', 'bbbbbbbccc', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '6,1> 2,2v 3,2v 4,2v 8,2v 4,5v 5,5v 6,5v', '1,5v 8,5v', { carts: '3,1.3' }],
    [['bbbbbbbbcccc', 'bbbbbbbbcccc', 'bbbbbbbbcccc', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '7,1> 1,2v 2,2v 5,2v 6,2v 9,2v 10,2v 4,6v 5,6v 6,6v 7,6v', '1,6v 10,6v', { carts: '1.5,1.3 5.5,1.3' }]], { load: 1.1, own: 1, also: 'chair plant water bear tank' }),
  zoo: H('Feeding Time', 'Everybody at the zoo is hungry. You’re late.', 'Give the elephant anything, big or small, and she throws it into the food cart. She keeps walking, so see where she is.', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,3v 5,3v', '2,3v 7,3v', { eleph: '1.7,5.3,5.6' }],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '1,1v 2,1v 7,1v 8,1v 5,4v 6,4v', '2,4v 9,4v', { eleph: '2,6.3,7' }]], { load: 1.1, own: 1, to: 'food cart' }),
  island: H('Deserted Island', 'You found the treasure. You’ve no idea how to get home.', 'The wave is a free ride. Leave things on the sand and let go. When the wave goes back, it takes them to your boat, even the big ones.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 4,3v 5,3v', '1,3v 8,3v', { wave: 1 }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '2,1v 3,1v 8,1v 9,1v 4,4v 5,4v 6,4v', '1,4v 10,4v', { wave: 1 }]], { load: 1.15, own: 1, to: 'boat' }),
  volcano: H('The Volcano', 'The dinosaurs moved out. Guess why.', 'The floor is lava! It glows first, then it burns. Whoever’s standing in it jumps and drops everything. Nothing melts, except your plan.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 2,5v 3,5v 6,5v 7,5v', '0,5v 9,5v', { lava: '0,2,5,4 5,6,5,2 5,2,5,4 0,6,5,2' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 2,6v 3,6v 8,6v 9,6v', '0,6v 11,6v', { lava: '0,3,6,4 6,7,6,2 6,3,6,4 0,7,6,2' }]], { own: 1, skip: ['rain'] }),
  picnic: H('The Giant’s Picnic', 'You’re the size of an ant. Lunch isn’t.', 'A giant hand comes down where you see its shadow. Whatever’s in the shadow, it lifts straight into your toy truck.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,2v 3,2v 6,2v 7,2v 4,5v 5,5v', '1,5v 8,5v', { hand: 1 }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 4,6v 5,6v 6,6v', '1,6v 10,6v', { hand: 1 }]], { load: 1.5, own: 1, to: 'toy truck' }),
  candy: H('The Candy Factory', 'Please don’t lick the floor.', 'There’s syrup on the floor and you walk slowly in it. Go around it, or throw small things right across.', [
    [['kkkkkkbbbb', 'kkkkkkbbbb', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,1v 3,1v 7,1v 8,1v 4,5v 5,5v', '1,5v 8,5v', { goo: '2,3.9,1.35 7.3,3.6,1.45 4.6,6.9,.95' }],
    [['kkkkkkkbbbbb', 'kkkkkkkbbbbb', 'kkkkkkkbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '3,2v 4,2v 8,2v 9,2v 4,6v 5,6v 6,6v', '1,6v 10,6v', { goo: '2.4,4.7,1.5 8.6,4.6,1.6 5.3,7.9,1' }]], { own: 1 }),
  reef: H('Under the Sea', 'Hold your breath. Kidding, you’re fine.', 'Walk into the bubbles and you float right over the walls for a few seconds, with whatever small thing you’re holding.', [
    [['bbbbbccccc', 'bbbbbccccc', 'bbbbbccccc', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,2v 2,2v 4,1> 0,5v 1,5v', '5,5v', { vents: '7.5,1 6.5,4' }],
    [['bbbbbbcccccc', 'bbbbbbcccccc', 'bbbbbbcccccc', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '1,2v 2,2v 5,1> 7,2v 8,2v 0,6v 1,6v 2,6v', '6,6v', { vents: '10,1 4.5,4.6 9.5,4.6' }]], { load: 1.05, own: 1, to: 'submarine' })
};
export const sizeFor = (n) => (n <= 3 ? 0 : 1);
export const roomOf = (ch) => (/[a-z]/i.test(ch) && ch !== 'T' ? ch : '');
export const INSIDE = (ch) => !!roomOf(ch) && ch !== 'y';

/* ---------- how much there is to move ---------- */
// The same things in the same places for both teams. n = movers a side. What doesn't fit on the floor waits in the attic (later) and comes down when there's room.
const pickOne = (L, r) => L[Math.floor(r() * L.length)];
export const needOf = (kind, T, h = '') => ((HOUSES[h] || {}).light || STUFF[kind].cart ? 1 : Math.min(STUFF[kind].w, T.heaviest || 3));
// x = the round's surprises. When there's a late delivery its boxes come last, and they aren't there yet (gift).
export function stock({ h, size, seed, n, T, x }) {
  const K = HOUSES[h], M = K.maps[size], rows = M.rows, r = rng(seed), rooms = {}, out = [], used = new Set(), key = (x, y) => `${x},${y}`, near = new Set();
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (roomOf(ch)) (rooms[ch.toLowerCase()] = rooms[ch.toLowerCase()] || []).push([x, y, ch]); }));
  // Nothing stands in front of a door, on a belt or on the chute.
  `${M.doors} ${M.a || ''} ${M.b || ''}`.split(' ').filter(Boolean).forEach((t) => { const [, x, y, s] = t.match(/(\d+),(\d+)([v>])/); near.add(key(+x, +y)); near.add(s === 'v' ? key(+x, +y + 1) : key(+x + 1, +y)); });
  beltsOf(M).forEach(([x, y]) => near.add(key(x, y))); chutesOf(M).forEach((c) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) near.add(key(c[0] + a, c[1] + b)); });
  const keepOff = (a, b, d) => rows.forEach((row, y) => [...row].forEach((ch, i) => { if (Math.hypot(i - a, y - b) < d) near.add(key(i, y)); }));
  spots(M.tramp).concat(spots(M.zap), spots(M.mat), spots(M.sleigh), spots(M.brew), spots(M.carts), spots(M.vents)).forEach(([a, b]) => keepOff(a, b, 1.05)); spots(M.spin).forEach(([a, b, d]) => keepOff(a, b, d)); if (M.track) { const q = trackOf(M); for (let s = 0; s < q.len; s += .5) keepOff(...q.at(s), .7); }
  const total = Math.round((T.things[0] + T.things[1] * n) * (K.load || 1)), pets = (K.pets || []).slice(0, Math.max(3, Math.round(total * .3))).filter((p) => n > 3 || p !== 'pig'), big3 = n < 3 ? 0 : Math.max(1, Math.round(total * T.huge)), big2 = Math.round(total * T.big), have = Object.keys(rooms), mine = (k) => (STUFF[k].only || '').split(' ').includes(h), also = (K.also || '').split(' '), fits = (k) => !STUFF[k].run && (also.includes(k) || ([...STUFF[k].in].some((c) => rooms[c]) && (K.own ? mine(k) : !STUFF[k].only || mine(k)) && !(K.no || []).includes(k)));
  const of = (w) => { let bag = []; return () => { if (!bag.length) { bag = KINDS.filter((k) => STUFF[k].w === w && fits(k) && k !== 'lechon'); if (!K.own) bag = bag.concat(bag.filter(mine), bag.filter(mine)); } /* what only this house has comes more often */ const k = pickOne(bag, r); bag.splice(bag.indexOf(k), 1); return k; }; }, a3 = of(3), a2 = of(2), a1 = of(1), list = [];
  // There's a lechon in every house.
  for (let i = 0; i < big3; i++) list.push(a3()); for (let i = 0; i < big2; i++) list.push(i ? a2() : 'lechon'); while (list.length < total - pets.length) list.push(a1());
  const cap = T.floor[size] - pets.length, first = []; { let i3 = 0; list.forEach((k, i) => { const late = i >= big3 && (i - big3) % Math.max(1, Math.ceil(list.length / Math.max(1, list.length - cap))) === 1 && first.length < list.length - cap; if (STUFF[k].w === 3 && i3++ > 1) first.push(i); else if (late) first.push(i); }); for (let i = list.length - 1; i >= 0 && list.length - first.length > cap; i--) if (!first.includes(i)) first.push(i); }
  const free = (x, y) => !used.has(key(x, y)) && !near.has(key(x, y)), wallish = (x, y, ch) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => ((rows[y + b] || '')[x + a] || '') !== ch).length;
  const place = (k) => {
    const S = STUFF[k], own = have.filter((c) => S.in.includes(c)).flatMap((c) => rooms[c]), any = have.filter((c) => c !== 'h' && (c !== 'y' || S.in.includes('y'))).flatMap((c) => rooms[c]);
    for (const L of [own, any]) {
      if (S.long) { const O = L.flatMap(([x, y, ch]) => [[1, 0], [0, 1]].filter(([a, b]) => (rows[y + b] || '')[x + a] === ch && free(x, y) && free(x + a, y + b)).map(([a, b]) => [x, y, a, b, wallish(x, y, ch) + wallish(x + a, y + b, ch) + r()])).sort((p, q) => q[4] - p[4]); if (O.length) { const [x, y, a, b] = O[Math.floor(r() * Math.min(4, O.length))]; used.add(key(x, y)); used.add(key(x + a, y + b)); return [x + a / 2, y + b / 2, b ? Math.PI / 2 : 0]; } } else { const O = L.filter(([x, y]) => free(x, y)).map(([x, y, ch]) => [x, y, (S.w > 1 ? wallish(x, y, ch) : 0) + r() * 1.4]).sort((p, q) => q[2] - p[2]); if (O.length) { const [x, y] = O[Math.floor(r() * Math.min(5, O.length))]; used.add(key(x, y)); return [x, y, 0]; } }
    }
    return null;
  };
  list.map((k, i) => [k, i]).filter(([, i]) => !first.includes(i)).sort((p, q) => STUFF[q[0]].w * 9 + (STUFF[q[0]].long ? 5 : 0) - STUFF[p[0]].w * 9 - (STUFF[p[0]].long ? 5 : 0)).forEach(([k]) => { const p = place(k); out.push(p ? { k, x: p[0], y: p[1], a: p[2], later: false } : { k, x: 0, y: 0, a: 0, later: true }); });
  pets.forEach((k) => { const p = place(k); out.push(p ? { k, x: p[0], y: p[1], a: 0, later: false } : { k: 'box', x: 0, y: 0, a: 0, later: true }); });
  first.forEach((i) => out.push({ k: list[i], x: 0, y: 0, a: 0, later: true }));
  for (let i = surprises(x).some((e) => e[1] === 'gift') ? (n > 3 ? 4 : 2) : 0; i > 0; i--) out.push({ k: 'box', x: 0, y: 0, a: 0, gift: true }); spots(M.carts).forEach(([x, y]) => out.push({ k: 'gurney', x, y, a: 0, later: false })); return out;
}
export const beltsOf = (M) => String(M.belts || '').split(' ').filter(Boolean).flatMap((t) => { const [, x, y, n, d] = t.match(/(\d+),(\d+),(\d+)([v^])/); return Array.from({ length: +n }, (_, i) => [+x, +y + i, d]); });
// '1.5,4 7,4' : places in a house, as numbers.
export const spots = (t) => String(t || '').split(' ').filter(Boolean).map((q) => q.split(',').map(Number));
// The train's track: a loop. at(s) = where you are after s tiles, and which way it goes there.
export function trackOf(M) {
  const P = spots(M.track), L = P.map((p, i) => { const q = P[(i + 1) % P.length]; return { p, q, n: Math.hypot(q[0] - p[0], q[1] - p[1]) }; }), len = L.reduce((a, l) => a + l.n, 0);
  return { len, P, at: (s) => { s = ((s % len) + len) % len; for (const l of L) { if (s <= l.n) return [l.p[0] + (l.q[0] - l.p[0]) * s / l.n, l.p[1] + (l.q[1] - l.p[1]) * s / l.n, Math.atan2(l.q[1] - l.p[1], l.q[0] - l.p[0])]; s -= l.n; } return [...P[0], 0]; } };
}
export const chutesOf = (M) => String(M.chute || '').split(' ').filter(Boolean).map((t) => t.split(/[,:]/).map(Number));

/* ---------- the draw of a game ---------- */
// Which houses suit which round, from the first to the last. Every house is somebody's favourite, so easy has nearly all of them too: what makes it easy is in content.js.
export const LEVELS = { // about half of every list are houses, and half are places
  easy: [['first', 'belts', 'tramp', 'ledge', 'island'], ['farm', 'wax', 'chute', 'train', 'moon', 'xmas', 'zoo'], ['street', 'wax', 'spin', 'shrink', 'hospital', 'picnic', 'reef'], ['parking', 'chute', 'street', 'ferry', 'wind', 'spooky', 'castle', 'candy'], ['ghost', 'flood', 'doors', 'dog', 'homesick', 'school', 'volcano']],
  medium: [['first', 'belts', 'wax', 'tramp', 'ledge', 'island'], ['street', 'farm', 'chute', 'train', 'spin', 'wind', 'xmas', 'zoo'], ['flood', 'parking', 'doors', 'shrink', 'moon', 'hospital', 'castle', 'picnic', 'reef'], ['dog', 'hallway', 'flood', 'ferry', 'maze', 'spooky', 'school', 'candy'], ['brownout', 'ghost', 'hallway', 'mat', 'homesick', 'volcano', 'castle', 'school']],
  hard: [['street', 'first', 'chute', 'spin', 'wind', 'island', 'tramp'], ['hallway', 'parking', 'farm', 'dog', 'ferry', 'xmas', 'zoo', 'reef'], ['flood', 'doors', 'belts', 'maze', 'shrink', 'moon', 'castle', 'hospital', 'picnic'], ['ghost', 'wax', 'mat', 'train', 'school', 'spooky', 'candy'], ['brownout', 'doors', 'ghost', 'flood', 'homesick', 'maze', 'volcano', 'castle', 'school']]
};
// Surprises: they hit both houses at the same moment, so nobody can say it wasn't fair. [the name, what to do about it]. Each one is announced WARN seconds ahead. How many a round has is in content.js.
export const SURPRISES = {
  rain: ['Downpour!', 'Walking outside is slow. Throw things!'], tita: ['Tita’s back!', 'She’s taking something back. Walk into her!'], quake: ['Videoke next door!', 'The bass makes everything jump around.'],
  snack: ['Merienda!', 'Touch the turon and your team gets fast.', 1], gift: ['One more delivery!', 'Boxes are about to land in the yard.']
};
export const WARN = 2.2, LASTS = { rain: 11, quake: 3.4, snack: 8 };
export const surprises = (x) => Object.values(x || {}).map((e) => Object.values(e));
// The times both houses have agreed on so far go into every picture of a house, so whoever draws it knows them too.
export const agree = (X, x) => (x || []).forEach((at, i) => { if (X[i]) X[i][0] = at; });
keep('movers', { all: Object.keys(HOUSES), of: (st) => (st.game === 'movers' && st.phase === 'move' && st.r ? [st.r.h] : []) });
const NIGHT = 12 * 36e5, shuffle = (L) => L.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
// Five different houses. What anybody here has had tonight comes back only when there's nothing else left. h = the house, s = what's in it.
export function drawMovers(G, lv, saw = () => ({ n: 0, t: 0 })) {
  const lists = LEVELS[lv] || LEVELS.medium, n = G.movers.rounds, now = Date.now(), tonight = (x) => { const t = saw(x).t; return t && now - t < NIGHT ? t : 0; }, all = Object.keys(HOUSES), listed = new Set(lists.flat()), out = [];
  const off = (x, i) => Math.min(9, ...lists.map((l, j) => (l.includes(x) ? Math.abs(i - j) : 9)));
  // The very first game starts in the First House.
  for (let i = 0; i < n; i++) { const free = all.filter((x) => !out.includes(x)), order = leastSeen(free, saw), rank = (x) => (!i && x === 'first' && !saw(x).n && lv !== 'hard' ? -1 : order.indexOf(x)); out.push(free.sort((a, b) => tonight(a) - tonight(b) || listed.has(b) - listed.has(a) || off(a, i) - off(b, i) || rank(a) - rank(b))[0] || all[i % all.length]); }
  // None in the first round. After that they take turns, so all five come by before one comes back.
  const many = ((G.movers.levels || {})[lv] || {}).surprises ?? G.movers.surprises ?? 0; let bag = []; const next = (no) => { for (let j = 0; j < 2; j++) { const i = bag.findIndex((k) => !no.includes(k)); if (i >= 0) return bag.splice(i, 1)[0]; bag = bag.concat(shuffle(Object.keys(SURPRISES))); } return ''; };
  return { rounds: out.map((h, i) => { const x = []; if (i) for (let j = 0; j < many; j++) { const k = next((HOUSES[h].skip || []).concat(x.map((e) => e[1]))); if (k) x.push([-1, k]); } return Object.assign({ h, s: Math.floor(Math.random() * 1e6) }, x.length ? { x } : {}); }) };
}
export const VERBS = ['', 'Grab', 'Put down', 'Let go', 'Catch'];
