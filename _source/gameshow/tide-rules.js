// Tide: two teams paint the same floor, and each other. This file has the maps, the draw of a game, and how phones and the big screen talk.
// The battle itself is in tide-sim.js, how it looks in tide-view.js, the referee in tide.js, the controls in tide-phone.js.
import { keep, leastSeen } from './seen.js';
export const W = 160, H = 80, CELL = .5; // the floor, in steps, and how fine the paint is
export const TEAMS = [{ name: 'Coral', c: '#FF5340', dark: '#B81E17' }, { name: 'Marine', c: '#2F5BFF', dark: '#1226A3' }];
export const BASE = [[10, H / 2], [W - 10, H / 2]], BASE_R = 9;
// Ten places. Each has its own look (tide-looks.js) and most have something going on. Only half of every map is written down: the other half is the same, turned around, so neither side has it easier.
// walls and pools = [x, y, width, height]. Nobody gets past a wall. You can't walk into a pool, but you can shoot across it.
// movers = a wall that slides: how far it goes each way (x, y), and the seconds there and back. belts = a floor that carries you, x and y steps a second.
// flood = how far in from the long sides the sea comes, every so often. It takes the paint with it.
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
  storm: { name: 'Storm Deck', look: 'storm', say: 'Waves come over the side, and the cargo is loose.', walls: [[36, 20, 14, 5], [36, 55, 14, 5]], movers: [[60, 36, 8, 8, 0, 15, 10]], flood: 13 }
};
export const mapOf = (m) => MAPS[m] || MAPS.harbor;
const twin = (L, turned) => (L || []).flatMap((r) => [r, turned(r)]).filter((r, i, A) => A.findIndex((q) => q.join() === r.join()) === i), over = ([x, y, w, h]) => [W - x - w, H - y - h, w, h];
export const wallsOf = (m) => twin(mapOf(m).walls, over), poolsOf = (m) => twin(mapOf(m).pools, over), beltsOf = (m) => twin(mapOf(m).belts, (r) => [...over(r), -r[4], -r[5]]), moversOf = (m) => twin(mapOf(m).movers, (r) => [...over(r), -r[4], -r[5], r[6]]);
// How far in the sea is, t seconds into the round. It comes every 22 seconds and stays for a few.
export const floodAt = (m, t) => { const far = mapOf(m).flood; if (!far || t < 10) return 0; const u = (t - 10) % 22, k = u < 1.8 ? u / 1.8 : u < 5 ? 1 : u < 7.4 ? 1 - (u - 5) / 2.4 : 0; return far * k * k * (3 - 2 * k); };

// Two ways to win a round. cover: more of the floor. hold: a ring in the middle has to stay yours.
// A score in words: percent of the floor, or seconds in a round about the ring (secs = how many take it). A second counts once it's over.
// ended = the round is over, and the winner's number comes first. If both would read the same, they get a decimal, so nobody wins 35% to 35%.
export const amount = (v, secs, d = 0) => { const n = secs ? v * secs + 1e-6 : v * 100; return secs ? `${(Math.floor(n * 10 ** d) / 10 ** d).toFixed(d)}s` : `${n.toFixed(d)}%`; };
export const ended = ([a, b], secs) => { const L = [Math.max(a, b), Math.min(a, b)], d = a === b ? 0 : [0, 1, 2].find((k) => amount(L[0], secs, k) !== amount(L[1], secs, k)) || 0; return L.map((v) => amount(v, secs, d)).join(' to '); };
// How much of the bar a team fills. Seconds in the ring: half of it each, so they meet in the middle and never cover each other.
export const filled = (v, secs) => `${(v * (secs ? 50 : 100)).toFixed(1)}%`;
// Long names on the floor and in the messages. The result shows them whole.
export const short = (n) => { const L = [...String(n)]; return L.length > 15 ? `${L.slice(0, 14).join('').trim()}…` : L.join(''); };
export const GOALS = { cover: ['Cover the floor', 'Most color wins.'], hold: ['Hold the ring', 'Paint the ring in the middle and keep it.'] }, RING = [W / 2, H / 2, 15];
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Every phone and the big screen remember the places they have played (seen.js), so the room gets new ones, whichever device hosts. before = the list the hosting device kept until now, newest first.
keep('tide', { all: Object.keys(MAPS), of: (st) => (st.r && !st.secs && MAPS[st.r.m] && ['fight', 'done'].includes(st.phase) ? [st.r.m] : []), before: (demo) => { try { return demo ? {} : Object.fromEntries((JSON.parse(localStorage.getItem('tide-maps')) || []).map((m, i) => [m, Date.now() - (i + 1) * 36e5])); } catch { return {}; } } });
// Five places. want = the ones somebody picked: they come first, because a game can be over after three. Then what the fewest people here have played, and what was longest ago. The second and fourth round are about the ring, the third and the last have a surprise.
export function drawTide(G, saw, want = []) {
  const all = Object.keys(MAPS), ours = mix(all.filter((m) => want.includes(m))), maps = [...ours, ...leastSeen(all.filter((m) => !ours.includes(m)), saw)].slice(0, G.tide.rounds), tw = mix(Object.keys(G.tide.twists));
  return { rounds: maps.map((m, i) => Object.assign({ m }, i % 2 ? { g: 'hold' } : {}, G.twists && i && i % 2 === 0 ? { tw: tw[i % tw.length] } : {})) };
}

/* ---------- what goes back and forth ---------- */
// A phone sends its stick and its buttons: which way (0-255), how far (0-100), firing, and how often Wave was pressed.
export const packPad = (p) => [Math.round(((p.a / (Math.PI * 2)) % 1 + 1) % 1 * 255), Math.round(Math.min(1, p.m) * 100), p.fire ? 1 : 0, p.waves % 256].join();
export const readPad = (t) => { const [a, m, f, w] = String(t).split(',').map(Number); return [a, m, f, w].every((x) => x >= 0 && x < 256) ? { a: a / 255 * Math.PI * 2, m: Math.min(1, m / 100), fire: !!f, waves: w } : null; };
// After that comes how long a message takes, and the weapon that player wants next.
export const readPick = (t) => { const k = +String(t).split(',')[5]; return k >= 0 && k < 4 ? k | 0 : -1; };
// The big screen sends each phone how its own player is doing: ink, wave, seconds until it's back, who got it, how often it was hit, how many it splatted.
export const packMe = (x) => [Math.round(x.ink), Math.round(x.wave), x.dead > 0 ? Math.ceil(x.dead) : 0, x.by || '', x.hits, x.kills, x.big ? 1 : 0, x.kit].join();
export const readMe = (t) => { const [ink, wave, dead, by, hits, kills, big, kit] = String(t).split(','); return { ink: +ink || 0, wave: +wave || 0, dead: +dead || 0, by, hits: +hits || 0, kills: +kills || 0, big: +big || 0, kit: +kit || 0 }; };

/* ---------- the picture ---------- */
const drop = (x, y, s, c, turn, face) => `<g transform="translate(${x} ${y}) scale(${s})"><g transform="rotate(${turn})"><path d="M62 0C40-22 30-44 0-44A44 44 0 1 0 0 44C30 44 40 22 62 0z" fill="${c}"/></g><circle r="31" fill="#fff"/><g fill="#141A3C"><circle cx="${face * 5 - 10}" cy="-3" r="5"/><circle cx="${face * 5 + 10}" cy="-3" r="5"/><path d="M${face * 5 - 17}-15l12 5M${face * 5 + 17}-15l-12 5" stroke="#141A3C" stroke-width="4.5" stroke-linecap="round"/><path d="M${face * 5 - 9} 13q9 7 18 0" fill="none" stroke="#141A3C" stroke-width="4.5" stroke-linecap="round"/></g></g>`;
// The weapons, in the order of T.kits.
const icon = (h) => `<svg viewBox="0 0 48 48" aria-hidden="true">${h}</svg>`;
export const KITS = [
  icon('<path d="M20.5 6h7v17h-7z" rx="2"/><path d="M14 22h20a3 3 0 0 1 3 3v4H11v-4a3 3 0 0 1 3-3zM12 31h24c0 5-4 6-6 8-2 2-1 6-4 6-3 0-2-4-5-5-5-2-9-3-9-9z"/>'),
  icon('<path d="M5 6h32a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z"/><path d="M42 11h1.5a2.5 2.5 0 0 1 2.5 2.5V24a3 3 0 0 1-3 3H26v4h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V33a2 2 0 0 1 2-2h1v-5a3 3 0 0 1 3-3h17z"/>'),
  icon('<path d="M7 17h34l-3.5 25a3.5 3.5 0 0 1-3.5 3H14a3.5 3.5 0 0 1-3.5-3zM24 2C13 2 7 7 6 14h4.5C12 9 16.5 6 24 6s12 3 13.5 8H42C41 7 35 2 24 2z"/>'),
  icon('<path d="M4 18h22v-4a2 2 0 0 1 2-2h5v24h-5a2 2 0 0 1-2-2v-4H15l-3 11a2 2 0 0 1-2 1.5H5.5A2 2 0 0 1 3.5 40L6 30H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM36 20h10v3H36zM36 25.5h10v3H36zM10 7h12a2 2 0 0 1 2 2v6H8V9a2 2 0 0 1 2-2z"/>')
];
// Three from one team, for the page where everybody picks a side.
export const squad = (t) => `<svg class="crew" viewBox="-140 -74 280 142" aria-hidden="true">${drop(-78, 10, .84, TEAMS[t].dark, t ? 188 : -8, t ? -1 : 1)}${drop(80, 10, .84, TEAMS[t].dark, t ? 172 : 8, t ? -1 : 1)}${drop(0, -8, 1.12, TEAMS[t].dark, t ? 180 : 0, t ? -1 : 1)}</svg>`;
export const CLASH = `<svg class="clash" viewBox="-150 -110 300 220" aria-hidden="true"><path d="M-140-20C-150-90-80-108-40-92-10-120 40-100 34-60 60-40 40-14 12-10 34 22 10 60-22 58-40 100-110 96-116 56-150 50-152 8-140-20z" fill="${TEAMS[0].c}"/><path d="M140 14C152 84 84 108 44 90 8 114-34 92-22 56-46 30-24 2 0 4-16-30 14-62 44-54 62-92 124-84 122-44 148-36 150-10 140 14z" fill="${TEAMS[1].c}"/><circle cx="-6" cy="-84" r="9" fill="${TEAMS[1].c}"/><circle cx="8" cy="84" r="8" fill="${TEAMS[0].c}"/>${drop(-66, -16, .92, TEAMS[0].dark, 8, 1)}${drop(70, 18, .92, TEAMS[1].dark, 188, -1)}</svg>`;
