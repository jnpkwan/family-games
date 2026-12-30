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
  piano: F('piano', 3, 's', { long: .8 }), pool: F('billiard table', 3, 'sg', { long: 1.05 }), safe: F('safe', 3, 'bs'),
  chicken: F('chicken', 1, 'y', { run: 1 }), pig: F('pig', 2, 'y', { run: .55, r: .34 }), goat: F('goat', 1, 'y', { run: .8, r: .28 })
};
export const KINDS = Object.keys(STUFF);

/* ---------- the houses ---------- */
// One letter is one tile. s living room, k kitchen, b bedroom, c bathroom, h hallway, y yard; a capital is another room of the same sort. . is grass, = the street, ~ the flood, T the truck.
// Between two different rooms there's a wall by itself. doors and windows are holes in it: '4,5v' is between tile 4,5 and the one below, '4,1>' between 4,1 and the one to the right.
// load = how much more or less there is in it than in an ordinary house.
// The first map is for up to three a side, the second for up to ten.
const H = (name, tip, how, maps, o = {}) => Object.assign({ name, tip, how, maps: maps.map(([rows, doors, windows = '', more = {}]) => Object.assign({ rows, doors, windows }, more)) }, o);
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
  belts: H('The Travelator', 'Put it down. It’ll find its own way out.', 'The dark strips move. The one in the middle runs straight into the truck: drop things on it and it does the rest.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 4,5v 5,5v 0,5v 9,5v', '2,5v 7,5v', { belts: '4,2,6v 5,2,6v 0,2,6^ 9,2,6^' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '1,2v 2,2v 8,2v 9,2v 5,6v 6,6v 0,6v 11,6v', '3,6v 8,6v', { belts: '5,3,6v 6,3,6v 0,3,6^ 11,3,6^' }]]),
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
  tramp: H('The Trampoline', 'The kids left it behind. Lucky you.', 'Put anything on a trampoline and it flies into your truck. Yes, the sofa too.', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,3v 5,3v', '2,3v 7,3v', { tramp: '1.6,5.3 7.4,5.3' }],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '1,1v 2,1v 7,1v 8,1v 5,4v 6,4v', '2,4v 9,4v', { tramp: '2,6.3 9,6.3' }]], { load: 1.15 }),
  wind: H('Habagat', 'Hold on to your plants.', 'The wind outside keeps turning. When it blows toward the truck, let go and it helps. When it blows back, hold on.', [
    [['bbbbbbkkkk', 'bbbbbbkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...LAWN, ...TRUCK], '2,1v 3,1v 7,1v 8,1v 4,4v 5,4v', '1,4v 8,4v'],
    [['bbbbbbbkkkkk', 'bbbbbbbkkkkk', 'bbbbbbbkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 4,5v 5,5v 6,5v', '1,5v 9,5v']]),
  dog: H('Beware of Bantay', 'He’s a good boy. He just takes his job seriously.', 'Bantay naps, then wakes up. When he’s awake he chases anybody inside his circle, and they drop what they’re holding. Go around it, or go while he naps.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 1,3v 2,3v 7,3v 8,3v', '4,3v 5,3v', { dog: '4.5,5.4,2.4' }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '2,1v 3,1v 7,1v 8,1v 1,4v 2,4v 9,4v 10,4v', '5,4v 6,4v', { dog: '5.5,6.3,2.8' }]], { load: .95 }),
  spin: H('The Lazy Susan', 'They built the house around the table.', 'The middle of the floor turns. Put something on it and it comes around to the front door by itself.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...TRUCK], '3,1v 4,1v 5,1v 6,1v 4,6v 5,6v', '1,6v 8,6v', { spin: '4.5,4,2.35' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '3,1v 4,1v 7,1v 8,1v 5,6v 6,6v', '2,6v 9,6v', { spin: '5.5,4,2.4' }]]),
  ledge: H('The Balcony', 'The stairs are for going up.', 'Push things off the front edge and they land right by the truck. Nothing breaks. To get back in, take the stairs on the left.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '1,2v 2,2v 6,2v 7,2v 0,5v 1,5v', '', { ledge: '3,5v 4,5v 5,5v 6,5v 7,5v 8,5v' }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 0,6v 1,6v', '', { ledge: '3,6v 4,6v 5,6v 6,6v 7,6v 8,6v 9,6v 10,6v' }]], { load: 1.2 }),
  moon: H('House on the Moon', 'Great view. Terrible commute.', 'Nothing weighs much up here. You can carry a sofa alone. You can also throw it.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,2v 3,2v 6,2v 7,2v 4,5v 5,5v', '1,5v 2,5v 7,5v 8,5v'],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 5,6v 6,6v', '1,6v 2,6v 9,6v 10,6v']], { load: 1.9, light: 1, skip: ['rain'] }),
  shrink: H('The Shrinking Machine', 'Your uncle said not to touch it.', 'Pull something big into the machine in the corner and it comes out tiny. Then one person can carry it, or throw it.', [
    [['hhhbbbbbbb', 'hhhbbbbbbb', 'hhhbbbbbbb', 'sssssskkkk', 'sssssskkkk', 'sssssskkkk', ...LAWN, ...TRUCK], '2,1> 0,2v 1,2v 2,2v 7,2v 8,2v 5,3> 5,4> 3,5v 4,5v', '1,5v 7,5v', { zap: '1,.8' }],
    [['hhhhbbbbbbbb', 'hhhhbbbbbbbb', 'hhhhbbbbbbbb', 'ssssssskkkkk', 'ssssssskkkkk', 'ssssssskkkkk', 'ssssssskkkkk', ...FIELD, ...WIDE], '3,1> 0,2v 1,2v 2,2v 8,2v 9,2v 6,4> 6,5> 4,6v 5,6v 6,6v', '1,6v 9,6v', { zap: '1.5,.8' }]], { load: 1.15 }),
  mat: H('Hold the Door', 'Somebody has to. Or something.', 'The front door only stays open while a yellow mat is pressed. There’s one inside and one outside. Stand on it, or leave something on it.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '2,2v 3,2v 6,2v 7,2v', '8,5v', { a: '4,5v 5,5v', mat: '2.2,4.3 1.3,6.4' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v', '9,6v', { a: '4,6v 5,6v 6,6v', mat: '2.4,5.3 1.4,7.4' }]], { load: .95 }),
  maze: H('The Hedge Maze', 'It’s lovely until you’re holding a fridge.', 'The front garden is a maze. Big things go around. Small things fly right over the hedges.', [
    [['bbbbkkkkkk', 'bbbbkkkkkk', 'ssssssssss', 'ssssssssss', ...LAWN, ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 3,3v 4,3v', '7,3v', { hedge: '0,4v 1,4v 2,4v 3,4v 4,4v 5,4v 6,4v 3,6v 4,6v 5,6v 6,6v 7,6v 8,6v 9,6v' }],
    [['bbbbbkkkkkkk', 'bbbbbkkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...FIELD, ...WIDE], '2,1v 3,1v 7,1v 8,1v 3,4v 4,4v 5,4v', '9,4v', { hedge: '0,5v 1,5v 2,5v 3,5v 4,5v 5,5v 6,5v 7,5v 4,7v 5,7v 6,7v 7,7v 8,7v 9,7v 10,7v 11,7v' }]], { load: .62 }),
  ferry: H('On the Ferry', 'The captain says it’s calm today.', 'The boat leans one way, then the other, and whatever nobody’s holding slides along. You don’t.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...LAWN, ...TRUCK], '1,1v 2,1v 7,1v 8,1v 3,4v 4,4v 5,4v 6,4v', '1,4v 8,4v'],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', ...FIELD, ...WIDE], '2,2v 3,2v 8,2v 9,2v 4,5v 5,5v 6,5v 7,5v', '1,5v 10,5v']], { sway: 1 }),
  train: H('The Little Train', 'Next stop: the truck.', 'A toy train runs through the house and past your truck. Leave things on its track. It picks them up and delivers them.', [
    [['bbbbbkkkkk', 'bbbbbkkkkk', 'bbbbbkkkkk', 'ssssssssss', 'ssssssssss', 'ssssssssss', ...LAWN, ...TRUCK], '4,1> 1,2v 2,2v 7,2v 8,2v 1,5v 2,5v 7,5v 8,5v', '4,5v 5,5v', { track: '1.5,1 1.5,6.3 7.5,6.3 7.5,1' }],
    [['bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'bbbbbbkkkkkk', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', ...FIELD, ...WIDE], '5,1> 1,2v 2,2v 9,2v 10,2v 1,6v 2,6v 9,6v 10,6v', '5,6v 6,6v', { track: '1.5,1 1.5,7.3 9.5,7.3 9.5,1' }]], { load: 1.45 }),
  homesick: H('Homesick', 'The furniture likes it here.', 'Leave something outside and it walks back into the house. Keep hold of it until it’s in the truck.', [
    [['kkkkbbbbbb', 'kkkkbbbbbb', 'ssssssssss', 'ssssssssss', 'ssssssssss', '..........', ...LAWN, ...TRUCK], '1,1v 2,1v 6,1v 7,1v 4,4v 5,4v', '1,4v 8,4v'],
    [['kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'kkkkkbbbbbbb', 'ssssssssssss', 'ssssssssssss', 'ssssssssssss', '............', ...FIELD, ...WIDE], '1,2v 2,2v 7,2v 8,2v 5,5v 6,5v', '2,5v 9,5v']], { home: 1 })
};
export const sizeFor = (n) => (n <= 3 ? 0 : 1);
export const roomOf = (ch) => (/[a-z]/i.test(ch) && ch !== 'T' ? ch : '');
export const INSIDE = (ch) => !!roomOf(ch) && ch !== 'y';

/* ---------- how much there is to move ---------- */
// The same things in the same places for both teams. n = movers a side. What doesn't fit on the floor waits in the attic (later) and comes down when there's room.
const pickOne = (L, r) => L[Math.floor(r() * L.length)];
export const needOf = (kind, T, h = '') => ((HOUSES[h] || {}).light ? 1 : Math.min(STUFF[kind].w, T.heaviest || 3));
// x = the round's surprises. When there's a late delivery its boxes come last, and they aren't there yet (gift).
export function stock({ h, size, seed, n, T, x }) {
  const K = HOUSES[h], M = K.maps[size], rows = M.rows, r = rng(seed), rooms = {}, out = [], used = new Set(), key = (x, y) => `${x},${y}`, near = new Set();
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (roomOf(ch)) (rooms[ch.toLowerCase()] = rooms[ch.toLowerCase()] || []).push([x, y, ch]); }));
  // Nothing stands in front of a door, on a belt or on the chute.
  `${M.doors} ${M.a || ''} ${M.b || ''}`.split(' ').filter(Boolean).forEach((t) => { const [, x, y, s] = t.match(/(\d+),(\d+)([v>])/); near.add(key(+x, +y)); near.add(s === 'v' ? key(+x, +y + 1) : key(+x + 1, +y)); });
  beltsOf(M).forEach(([x, y]) => near.add(key(x, y))); chutesOf(M).forEach((c) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) near.add(key(c[0] + a, c[1] + b)); });
  const keepOff = (a, b, d) => rows.forEach((row, y) => [...row].forEach((ch, i) => { if (Math.hypot(i - a, y - b) < d) near.add(key(i, y)); }));
  spots(M.tramp).concat(spots(M.zap), spots(M.mat)).forEach(([a, b]) => keepOff(a, b, 1.05)); spots(M.spin).forEach(([a, b, d]) => keepOff(a, b, d)); if (M.track) { const q = trackOf(M); for (let s = 0; s < q.len; s += .5) keepOff(...q.at(s), .7); }
  const total = Math.round((T.things[0] + T.things[1] * n) * (K.load || 1)), pets = (K.pets || []).slice(0, Math.max(3, Math.round(total * .3))).filter((p) => n > 3 || p !== 'pig'), big3 = n < 3 ? 0 : Math.max(1, Math.round(total * T.huge)), big2 = Math.round(total * T.big), have = Object.keys(rooms), fits = (k) => [...STUFF[k].in].some((c) => rooms[c]) && !STUFF[k].run;
  const of = (w) => { let bag = []; return () => { if (!bag.length) bag = KINDS.filter((k) => STUFF[k].w === w && fits(k) && k !== 'lechon'); const k = pickOne(bag, r); bag.splice(bag.indexOf(k), 1); return k; }; }, a3 = of(3), a2 = of(2), a1 = of(1), list = [];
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
  for (let i = surprises(x).some((e) => e[1] === 'gift') ? (n > 3 ? 4 : 2) : 0; i > 0; i--) out.push({ k: 'box', x: 0, y: 0, a: 0, gift: true }); return out;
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
export const LEVELS = {
  easy: [['first', 'belts', 'tramp', 'ledge'], ['farm', 'wax', 'chute', 'train', 'moon'], ['belts', 'street', 'wax', 'farm', 'spin', 'shrink'], ['flood', 'parking', 'chute', 'street', 'ferry', 'wind'], ['ghost', 'flood', 'doors', 'parking', 'dog', 'homesick']],
  medium: [['first', 'belts', 'wax', 'tramp', 'ledge'], ['street', 'farm', 'chute', 'train', 'spin', 'wind'], ['flood', 'parking', 'doors', 'shrink', 'moon', 'dog'], ['ghost', 'hallway', 'farm', 'flood', 'ferry', 'maze'], ['brownout', 'ghost', 'hallway', 'parking', 'mat', 'homesick']],
  hard: [['street', 'first', 'chute', 'spin', 'wind'], ['hallway', 'parking', 'farm', 'dog', 'ferry'], ['flood', 'doors', 'belts', 'maze', 'shrink', 'moon'], ['ghost', 'hallway', 'wax', 'street', 'mat', 'train'], ['brownout', 'doors', 'ghost', 'flood', 'homesick', 'maze']]
};
// Surprises: they hit both houses at the same moment, so nobody can say it wasn't fair. [the name, what to do about it]. Each one is announced WARN seconds ahead. How many a round has is in content.js.
export const SURPRISES = {
  rain: ['Downpour!', 'Walking outside is slow. Throw things!'], tita: ['Tita’s back!', 'She’s taking something back. Walk into her!'], quake: ['Videoke next door!', 'The bass makes everything jump around.'],
  snack: ['Merienda!', 'Touch the turon and your team gets fast.'], gift: ['One more delivery!', 'Boxes are about to land in the yard.']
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
