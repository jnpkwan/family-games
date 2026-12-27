// Tide: two teams paint the same floor, and each other. This file has the maps, the draw of a game, and how phones and the big screen talk.
// The battle itself is in tide-sim.js, how it looks in tide-view.js, the referee in tide.js, the controls in tide-phone.js.
export const W = 160, H = 80, CELL = .5; // the floor, in steps, and how fine the paint is
export const TEAMS = [{ name: 'Coral', c: '#FF5340', dark: '#B81E17' }, { name: 'Marine', c: '#2F5BFF', dark: '#1226A3' }];
export const BASE = [[10, H / 2], [W - 10, H / 2]], BASE_R = 9;
// Half of each map's walls, as [x, y, width, height]. The other half is the same, turned around, so neither side has it easier.
export const MAPS = {
  harbor: { name: 'Harbor', walls: [[40, 16, 6, 20], [40, 52, 18, 6], [72, 0, 6, 18], [68, 34, 10, 6]] },
  lanes: { name: 'The Lanes', walls: [[32, 21, 34, 5], [32, 54, 34, 5], [77, 30, 6, 20]] },
  pillars: { name: 'Pillars', walls: [[36, 12, 7, 7], [36, 61, 7, 7], [55, 29, 7, 7], [55, 48, 7, 7], [73, 9, 7, 7], [76.5, 36.5, 7, 7]] },
  cross: { name: 'Crossing', walls: [[77, 11, 6, 22], [56, 37, 14, 6], [34, 11, 15, 6], [34, 63, 15, 6]] },
  rooms: { name: 'Four Rooms', walls: [[46, 11, 5, 21], [46, 48, 5, 21], [51, 11, 16, 5], [51, 64, 16, 5]] },
  crooked: { name: 'Crooked', walls: [[34, 27, 5, 26], [51, 0, 5, 24], [60, 48, 5, 18], [66, 30, 16, 5]] },
  square: { name: 'The Square', walls: [[56, 21, 10, 10], [56, 49, 10, 10], [32, 8, 5, 14], [32, 58, 5, 14]] }
};
export const wallsOf = (m) => MAPS[m].walls.flatMap(([x, y, w, h]) => [[x, y, w, h], [W - x - w, H - y - h, w, h]]).filter((r, i, L) => L.findIndex((q) => q.join() === r.join()) === i);
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Five different maps. The first and third round are plain, the others each have a surprise.
export function drawTide(G) {
  const maps = mix(Object.keys(MAPS)), tw = mix(Object.keys(G.tide.twists));
  return { rounds: maps.slice(0, G.tide.rounds).map((m, i) => Object.assign({ m }, G.twists && [1, 3, 4].includes(i) ? { tw: tw[i % tw.length] } : {})) };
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
export const CLASH = `<svg class="clash" viewBox="-150 -110 300 220" aria-hidden="true"><path d="M-140-20C-150-90-80-108-40-92-10-120 40-100 34-60 60-40 40-14 12-10 34 22 10 60-22 58-40 100-110 96-116 56-150 50-152 8-140-20z" fill="${TEAMS[0].c}"/><path d="M140 14C152 84 84 108 44 90 8 114-34 92-22 56-46 30-24 2 0 4-16-30 14-62 44-54 62-92 124-84 122-44 148-36 150-10 140 14z" fill="${TEAMS[1].c}"/><circle cx="-6" cy="-84" r="9" fill="${TEAMS[1].c}"/><circle cx="8" cy="84" r="8" fill="${TEAMS[0].c}"/>${drop(-66, -16, .92, TEAMS[0].dark, 8, 1)}${drop(70, 18, .92, TEAMS[1].dark, 188, -1)}</svg>`;
