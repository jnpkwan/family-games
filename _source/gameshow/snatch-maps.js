// The places of Snatch. Each has something of its own going on. What moves over time is worked out in tide-nature.js, the same for Tide; how it looks is in snatch-looks.js.
// Only the left half is written down: the right half is the same, turned around, so neither team has it easier. The field is 160 by 80 steps, and the flags stand at (15, 40) and (145, 40). Keep the space around them free.
// Only ever add at the END: phones tell each other what they've played by the place in this list.
// walls = [x, y, width, height]. pools = the same: nobody walks through, but a flag can be thrown across. posts = [x, y, size, 1] (trees and such).
// zones = [kind, x, y, w, h]: grass hides you, mud is slow, ice is slippery. The rest (jeeps, gates, belts, doors, pads, traps, arms, discs, balls, karts, blows, wind) is explained in tide-maps.js.
// calm = nothing here can hurt you, so a game may open with it.
export const MAPS = {
  school: { name: 'Schoolyard', look: 'grass', calm: 1, say: 'Hide in the tall grass. Only your eyes show.', walls: [], posts: [[41, 13, 3, 1], [44, 64, 3, 1], [63, 31, 3, 1]], zones: [['grass', 32, 47, 15, 11], ['grass', 54, 7, 16, 11], ['grass', 72, 49, 8, 14]] },
  river: { name: 'Three Bridges', look: 'river', calm: 1, say: 'Three bridges. Or throw the flag across.', walls: [], posts: [[47, 18, 3, 1], [47, 62, 3, 1], [58, 40, 3, 1]], pools: [[74, 0, 12, 5], [74, 21, 12, 9]], zones: [['grass', 56, 6, 12, 10]] },
  hedge: { name: 'Hedge Maze', look: 'hedge', calm: 1, say: 'Lots of corners. Don’t get cornered.', walls: [[36, 9, 4, 20], [36, 51, 4, 20], [51, 22, 14, 4], [51, 54, 14, 4], [63, 4, 4, 9], [77, 33, 6, 14]] },
  jeepney: { name: 'Jeepney Street', look: 'street', say: 'Look both ways. A jeepney sends you home.', walls: [[36, 7, 13, 10], [36, 63, 13, 10]], jeeps: [[70, 1, 7, 0]], zones: [['grass', 48, 33, 8, 14]] },
  rice: { name: 'Rice Field', look: 'rice', calm: 1, say: 'Mud is slow. Mind the carabaos.', walls: [], zones: [['mud', 30, 5, 22, 20], ['mud', 30, 55, 22, 20], ['mud', 58, 29, 14, 22], ['grass', 60, 6, 12, 9]], balls: [['buff', 62, 18, 6, 4, 4.4], ['buff', 74, 60, -5, 6, 4.4]] },
  fiesta: { name: 'Town Fiesta', look: 'fiesta', say: 'Trampolines! Jump right over the line.', walls: [[43, 24, 8, 7], [43, 49, 8, 7], [75, 28, 10, 24]], pads: [[57, 14, 95, 14], [57, 66, 95, 66]] },
  fort: { name: 'The Old Fort', look: 'fort', say: 'The gates open and close. Pick your moment.', walls: [[60, 23, 6, 14], [40, 52, 8, 8]], gates: [[60, 9, 6, 14, 11, 0], [60, 37, 6, 14, 11, .5]] },
  tunnels: { name: 'Secret Tunnels', look: 'stone', say: 'Step on a hatch and come up behind them.', walls: [[58, 18, 5, 14], [58, 48, 5, 14], [76, 0, 8, 12]], posts: [[43, 24, 3, 1], [43, 56, 3, 1]], doors: [[38, 10, 116, 24]] },
  dock: { name: 'Ferry Dock', look: 'dock', say: 'The walkways carry you. One goes there, one comes back.', walls: [[49, 24, 11, 8], [49, 48, 11, 8], [75, 31, 10, 18]], belts: [[30, 5, 100, 11, 12, 0]] },
  lake: { name: 'Frozen Lake', look: 'ice', like: 'turbo', say: 'It’s slippery. Start turning early.', walls: [], posts: [[49, 19, 3, 1], [49, 61, 3, 1], [66, 40, 3.4, 1]], zones: [['ice', 29, 0, 102, 80]], pools: [[74, 14, 12, 9]] },
  typhoon: { name: 'Typhoon Day', look: 'storm', say: 'The wind pushes you, then it turns.', walls: [[43, 12, 5, 16], [43, 52, 5, 16], [66, 31, 5, 18]], wind: [8, 10] },
  play: { name: 'Playground', look: 'play', calm: 1, say: 'The merry-go-round spins, and you with it.', walls: [], posts: [[56, 40, 2.6, 1], [37, 10, 3, 1]], discs: [[80, 40, 17, 1.1]], arms: [[52, 17, 21, 2.8, 8]], zones: [['grass', 36, 58, 16, 11]] },
  bumper: { name: 'Bumper Cars', look: 'carnival', say: 'The cars go round and round. They bump.', walls: [[50, 35, 7, 10], [75, 21, 10, 6]], karts: [80, 40, 44, 29, 11, 4] },
  stage: { name: 'Trapdoor Theater', look: 'stage', say: 'When a trapdoor shakes, get off it.', walls: [[34, 24, 4, 8], [34, 48, 4, 8]], traps: [[44, 8, 14, 13, 9, 0], [44, 59, 14, 13, 9, .5], [63, 34, 11, 12, 9, .25]] },
  splash: { name: 'Water Park', look: 'splash', say: 'When it bubbles, jump aside. Or fly.', walls: [[37, 13, 6, 9], [37, 58, 6, 9]], pools: [[62, 33, 7, 14]], blows: [[80, 40, 13, 8, 0], [56, 18, 12, 8, .5], [56, 62, 12, 8, .25]] }
};
