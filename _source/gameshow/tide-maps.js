// The forty places of Tide. Each has its own look (tide-looks.js) and something going on. What it does over time is in tide-nature.js.
// Only half of every map is written down: the other half is the same, turned around, so neither side has it easier. The floor is 160 by 80 steps, and home is at (10, 40) and (150, 40).
// Only ever add at the END: phones tell each other what they've played by the place in this list.
// walls and pools = [x, y, width, height]. Nobody gets past a wall. You can't walk into a pool, but you can shoot across it.
// movers = a wall that slides: how far it goes each way (x, y), and the seconds there and back. belts = a floor that carries you, x and y steps a second, and after how many seconds it has turned around and back.
// flood = how far in the sea comes, every so often. It takes the paint with it. how: from the long sides, 'middle' = a river across the middle, 'rise' = it never goes back.
// arms = [x, y, length, thick, seconds around]. posts = [x, y, size, 1 = doesn't throw you]. gates = [x, y, w, h, seconds, when (0-1)]. traps = the same, but a floor that opens.
// jeeps = [x, which way, every so many seconds, when]. lanes = [x, y, which way, every, when]. balls = [kind, x, y, speed x, speed y, size]. karts = [x, y, across, down, seconds around, how many].
// doors = [x, y, x, y], both ways. pads = [from x, y, to x, y]. founts = [x, y, size, every, when]. blows = the same, but it throws people. pulls = [x, y, size, how hard, around]. discs = [x, y, size, how fast].
// zones = [ice, mud or zap, x, y, w, h]. wind = [how hard, turns after]. dark = [every, for how long]. dry = paint shrinks, or grows with -1. far = how much farther shots go. float = how slippery. gifts = when a giant brush lands. bounce = how often a shot bounces. noRing = never a round about the ring: the river would keep washing it clean. like = the round's surprise that would be the same thing again.
export const MAPS = {
  harbor: { name: 'Harbor', look: 'day', say: 'Mind the sliding crates.', walls: [[40, 18, 6, 18], [40, 56, 16, 6], [68, 34, 10, 6]], movers: [[76, 7, 8, 8, 20, 0, 9]] },
  lagoon: { name: 'Lagoon', look: 'lagoon', say: 'You can shoot across the water.', walls: [[54, 37, 6, 6]], pools: [[44, 12, 25, 18], [44, 50, 25, 18]] },
  pier: { name: 'Sunset Pier', look: 'sunset', say: 'The walkways carry you along.', walls: [[48, 28, 6, 24], [76, 34, 8, 12]], belts: [[30, 8, 100, 12, 13, 0]] },
  market: { name: 'Night Market', look: 'night', say: 'Stalls everywhere. Watch the corners.', walls: [[34, 10, 10, 6], [34, 37, 10, 6], [34, 64, 10, 6], [56, 22, 10, 6], [56, 52, 10, 6], [75, 37, 10, 6]] },
  volcano: { name: 'Volcano', look: 'volcano', say: 'Go around the lava, or shoot over it.', walls: [[52, 8, 6, 8]], pools: [[62, 21, 36, 9], [34, 30, 11, 20]] },
  clouds: { name: 'Above the Clouds', look: 'clouds', say: 'Holes in the floor, and blocks that move.', walls: [], pools: [[42, 17, 18, 16], [42, 47, 18, 16], [72, 0, 16, 18]], movers: [[76, 25, 8, 8, 12, 0, 8]] },
  reef: { name: 'Low Reef', look: 'reef', say: 'The sea comes in and washes the paint away.', walls: [[38, 24, 5, 12], [38, 44, 5, 12], [60, 36, 8, 8]], flood: 17 },
  jungle: { name: 'Jungle Ruins', look: 'jungle', say: 'Four rooms. Pick a door.', walls: [[46, 11, 5, 21], [46, 48, 5, 21], [51, 11, 16, 5], [51, 64, 16, 5]] },
  candy: { name: 'Candy Factory', look: 'candy', say: 'The belts go round and round.', walls: [[66, 28, 6, 6], [66, 46, 6, 6], [31, 30, 5, 20]], belts: [[48, 12, 64, 9, 12, 0], [103, 21, 9, 38, 0, 12]] },
  storm: { name: 'Storm Deck', look: 'storm', say: 'Waves come over the side, and the cargo is loose.', walls: [[36, 20, 14, 5], [36, 55, 14, 5]], movers: [[60, 36, 8, 8, 0, 15, 10]], flood: 13 },
  // The next thirty. Each has something of its own that no other place has.
  clock: { name: 'Clock Tower', look: 'clock', say: 'The hands go around. Don’t get swept along.', walls: [[42, 12, 6, 12], [42, 56, 6, 12]], arms: [[80, 40, 60, 3.6, 15], [30, 40, 16, 3, -6]] },
  pinball: { name: 'Pinball', look: 'arcade', say: 'Touch a bumper and you fly.', walls: [], posts: [[80, 40, 4.5], [58, 24, 4.5], [58, 56, 4.5], [40, 40, 4], [80, 13, 4], [33, 15, 3.5], [33, 65, 3.5]] },
  jeepney: { name: 'Jeepney Crossing', look: 'street', say: 'Look both ways. The jeepneys don’t stop.', walls: [[38, 12, 10, 8], [38, 60, 10, 8], [77, 14, 6, 10]], jeeps: [[61, 1, 8, 0]] },
  space: { name: 'Space Station', look: 'space', say: 'Walk into a ring and come out of the other one.', walls: [[46, 26, 6, 28], [74, 8, 12, 6]], pools: [[60, 28, 8, 24]], doors: [[30, 13, 98, 67]] },
  castle: { name: 'Castle Gates', look: 'castle', say: 'The gates open and close. Pick your moment.', walls: [[77, 0, 6, 11], [77, 25, 6, 8], [44, 20, 8, 8], [44, 52, 8, 8]], gates: [[77, 11, 6, 14, 13, 0], [77, 33, 6, 14, 13, .5]] },
  rooftops: { name: 'Rooftops', look: 'roofs', say: 'Step on a yellow pad and jump to the next roof.', walls: [[27, 36, 4, 8]], pools: [[46, 0, 9, 22], [46, 32, 9, 16], [46, 58, 9, 22], [75, 0, 10, 16]], pads: [[38, 40, 66, 40], [36, 10, 65, 10], [36, 70, 65, 70]] },
  plaza: { name: 'Fountain Plaza', look: 'plaza', say: 'Paint a fountain, and it paints for you.', walls: [[36, 33, 5, 14], [64, 8, 6, 8], [64, 64, 6, 8]], founts: [[80, 40, 11, 8, 0], [52, 20, 9, 8, .5], [52, 60, 9, 8, .5]] },
  rink: { name: 'Ice Rink', look: 'rink', like: 'ice', say: 'Mind the ice, and the pucks.', walls: [[50, 16, 7, 7], [50, 57, 7, 7]], zones: [['ice', 24, 4, 112, 72]], balls: [['puck', 80, 20, 26, 17, 3.2]] },
  paddies: { name: 'Rice Terraces', look: 'paddies', say: 'The mud slows you down. Stay on the paths, or shoot across.', walls: [[50, 9, 3, 15], [50, 56, 3, 15]], zones: [['mud', 27, 5, 20, 23], ['mud', 27, 52, 20, 23], ['mud', 50, 31, 17, 18], ['mud', 71, 3, 18, 17]] },
  desert: { name: 'Desert', look: 'desert', say: 'The sun dries up the paint. Keep painting.', walls: [[42, 13, 10, 7], [47, 52, 7, 12], [70, 24, 7, 6]], dry: 1 },
  lab: { name: 'Slime Lab', look: 'lab', say: 'This paint is alive. It grows by itself.', walls: [[43, 12, 6, 15], [43, 53, 6, 15]], posts: [[64, 40, 3.5, 1], [80, 16, 3.5, 1]], dry: -1 },
  cliff: { name: 'Windy Cliff', look: 'cliff', say: 'The wind pushes you and your shots. Then it turns.', walls: [[46, 8, 5, 20], [46, 52, 5, 20], [68, 31, 5, 18]], wind: [8, 12] },
  river: { name: 'River Crossing', look: 'river', say: 'The river bursts through the middle and takes the paint.', walls: [[40, 22, 6, 10], [40, 48, 6, 10], [58, 6, 6, 10], [58, 64, 6, 10]], flood: 14, how: 'middle', noRing: true },
  ship: { name: 'Sinking Ship', look: 'ship', say: 'The water keeps rising. The floor gets smaller.', walls: [[46, 32, 6, 16], [70, 22, 16, 5]], flood: 22, how: 'rise' },
  stage: { name: 'Magic Stage', look: 'stage', say: 'When a trapdoor shakes, get off it.', walls: [[32, 34, 4, 12]], traps: [[38, 9, 15, 15, 10, 0], [38, 56, 15, 15, 10, .5], [58, 32, 13, 16, 10, .25], [72, 7, 16, 13, 10, .7]] },
  bowling: { name: 'Bowling Alley', look: 'bowling', say: 'Balls roll out of the middle. Jump aside.', walls: [[36, 32, 22, 3], [36, 61, 22, 3]], lanes: [[80, 14, -1, 6.5, 0], [80, 48, -1, 6.5, .5]] },
  billiard: { name: 'Billiard Table', look: 'felt', say: 'The balls keep rolling, and they hit hard.', walls: [[48, 34, 5, 12]], pools: [[0, 0, 6, 6], [154, 0, 6, 6], [77, 0, 6, 5]], balls: [['ball', 60, 16, 27, 19, 4], ['ball', 80, 62, -21, 25, 4]] },
  whirl: { name: 'Whirlpool', look: 'whirl', say: 'It pulls you in. Run against it, or go with it.', walls: [[42, 10, 8, 8], [42, 62, 8, 8]], pools: [[74, 34, 12, 12]], pulls: [[80, 40, 42, 8, 13]] },
  record: { name: 'Record Player', look: 'disco', say: 'The floor spins, and you spin with it.', walls: [[28, 30, 4, 20], [60, 7, 5, 8]], posts: [[80, 40, 2.6, 1]], discs: [[80, 40, 24, .9], [44, 19, 11, -1.5], [44, 61, 11, -1.5]] },
  lighthouse: { name: 'Lighthouse', look: 'harbor2', like: 'dark', say: 'The lights go out. Watch the beam.', walls: [[76, 36, 8, 8], [44, 14, 8, 8], [44, 58, 8, 8], [58, 34, 5, 12]], dark: [20, 9] },
  snow: { name: 'Snow Hill', look: 'snow', say: 'Snowballs roll the paint away.', walls: [[44, 20, 8, 8], [44, 52, 8, 8], [72, 7, 16, 5]], balls: [['snow', 80, 25, 19, 14, 5.5]] },
  rain: { name: 'Rainy Season', look: 'rain', say: 'The clouds wash the paint off. Follow them, or stay away.', walls: [[36, 16, 12, 6], [36, 58, 12, 6], [62, 34, 5, 12]], balls: [['cloud', 60, 20, 11, 7, 9.5], ['cloud', 80, 70, -8, 9, 8]] },
  airport: { name: 'Airport', look: 'airport', say: 'The walkways turn around. Don’t miss your flight.', walls: [[48, 30, 8, 20], [73, 35, 14, 4]], belts: [[28, 8, 104, 12, 16, 0, 24]] },
  bridge: { name: 'Old Bridge', look: 'gorge', say: 'The bridges take turns falling down.', walls: [[44, 27, 6, 26]], pools: [[70, 0, 20, 9], [70, 24, 20, 7]], traps: [[70, 9, 20, 15, 12, 0], [70, 31, 20, 18, 12, .5]] },
  geyser: { name: 'Geyser Park', look: 'geyser', say: 'When it bubbles, step back. Or let it throw you.', walls: [[30, 33, 5, 14], [60, 8, 8, 6]], blows: [[80, 40, 15, 9, 0], [50, 20, 12, 9, .5], [50, 60, 12, 9, .5]] },
  moon: { name: 'Moon Base', look: 'moon', like: 'ice', say: 'Hardly any gravity. Shots go far, and stopping takes a while.', walls: [[44, 50, 8, 8], [72, 10, 8, 6]], pools: [[42, 14, 13, 13]], far: 1.6, float: 5 },
  treasure: { name: 'Treasure Cave', look: 'cave', like: 'giant', say: 'Giant brushes everywhere. Get there first.', walls: [[40, 8, 7, 22], [40, 50, 7, 22], [62, 33, 6, 14]], gifts: [80, 68, 56, 44, 32, 20, 10] },
  kart: { name: 'Go-Kart Track', look: 'track', say: 'The karts go round and round. They bump.', walls: [[76, 24, 8, 5], [52, 37, 6, 6]], karts: [80, 40, 44, 27, 10, 4] },
  mirror: { name: 'Mirror Palace', look: 'crystal', say: 'Shots bounce off every wall. Shoot around the corner.', walls: [[44, 14, 4, 20], [44, 46, 4, 20], [62, 7, 14, 4], [62, 31, 4, 18]], bounce: 2 },
  power: { name: 'Power Plant', look: 'power', like: 'surge', say: 'Stand on a yellow plate, and your wave fills up.', walls: [[56, 21, 5, 38]], zones: [['zap', 38, 11, 11, 11], ['zap', 38, 58, 11, 11], ['zap', 74, 34, 12, 12]] }
};
