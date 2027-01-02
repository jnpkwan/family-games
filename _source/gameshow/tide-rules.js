// Tide: two teams paint the same floor, and each other. This file has the draw of a game, and how phones and the big screen talk. The maps are in tide-maps.js.
// The battle itself is in tide-sim.js, how it looks in tide-view.js, the referee in tide.js, the controls in tide-phone.js.
import { keep, leastSeen } from './seen.js';
import { MAPS } from './tide-maps.js';
export const W = 160, H = 80, CELL = .5; // the floor, in steps, and how fine the paint is
export const TEAMS = [{ name: 'Coral', c: '#FF5340', dark: '#B81E17' }, { name: 'Marine', c: '#2F5BFF', dark: '#1226A3' }];
export const BASE = [[10, H / 2], [W - 10, H / 2]], BASE_R = 9;
export { MAPS };
export const mapOf = (m) => MAPS[m] || MAPS.harbor;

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
  // Every other round is about the ring. A place where that doesn't work trades places with the round before it.
  maps.forEach((m, i) => { if (i % 2 && MAPS[m].noRing) [maps[i - 1], maps[i]] = [maps[i], maps[i - 1]]; });
  return { rounds: maps.map((m, i) => Object.assign({ m }, i % 2 ? { g: 'hold' } : {}, G.twists && i && i % 2 === 0 ? { tw: tw.splice(Math.max(0, tw.findIndex((t) => t !== MAPS[m].like)), 1)[0] } : {})) };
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

// The weapons, in the order of T.kits.
const icon = (h) => `<svg viewBox="0 0 48 48" aria-hidden="true">${h}</svg>`;
export const KITS = [
  icon('<path d="M20.5 6h7v17h-7z" rx="2"/><path d="M14 22h20a3 3 0 0 1 3 3v4H11v-4a3 3 0 0 1 3-3zM12 31h24c0 5-4 6-6 8-2 2-1 6-4 6-3 0-2-4-5-5-5-2-9-3-9-9z"/>'),
  icon('<path d="M5 6h32a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z"/><path d="M42 11h1.5a2.5 2.5 0 0 1 2.5 2.5V24a3 3 0 0 1-3 3H26v4h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2V33a2 2 0 0 1 2-2h1v-5a3 3 0 0 1 3-3h17z"/>'),
  icon('<path d="M7 17h34l-3.5 25a3.5 3.5 0 0 1-3.5 3H14a3.5 3.5 0 0 1-3.5-3zM24 2C13 2 7 7 6 14h4.5C12 9 16.5 6 24 6s12 3 13.5 8H42C41 7 35 2 24 2z"/>'),
  icon('<path d="M4 18h22v-4a2 2 0 0 1 2-2h5v24h-5a2 2 0 0 1-2-2v-4H15l-3 11a2 2 0 0 1-2 1.5H5.5A2 2 0 0 1 3.5 40L6 30H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM36 20h10v3H36zM36 25.5h10v3H36zM10 7h12a2 2 0 0 1 2 2v6H8V9a2 2 0 0 1 2-2z"/>')
];
