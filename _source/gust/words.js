// What Gust says: the card before a round (and the same page on the phone), and the lines for the bar at the bottom of the phone.
import { JOB, paint } from './jobs.js';
import { JOBS } from './rules.js';
import { SKIES, KINDS } from './skies.js';
const INK = '#2E0631', GOLD = '#FFC93C', BLUE = '#45D6FF', PINK = '#D650AE', svg = (b) => `<svg viewBox="0 0 200 120" aria-hidden="true">${b}</svg>`, at = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`, tap = (b) => `<g class="tap">${b}</g>`;
const dot = (x, y, c = GOLD) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${INK}" stroke-width="13"/><circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${c}" stroke-width="6"/>`, go = (d, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const head = (x, c) => `<g transform="translate(${x} 0)"><path d="M-12 12Q-12-8 0-8 12-8 12 12z" fill="${c}"/><circle cy="-18" r="13" fill="#FFD3B8"/><path d="M-13-20Q-9-32 1-31 12-30 13-20 2-25-13-20z" fill="#3A0A40"/></g>`;
const plane = (x, y, s, r, c) => at(x, y, s, `<g transform="rotate(${r})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M66 8L-58-12-44 10z" fill="#FFF1B0"/>${head(-26, c)}${head(4, c)}${head(32, c)}<path d="M70 8L-64 12-30 32z" fill="#fff"/></g>`);
const cloud = (x, y, s, c) => at(x, y, s, `<path d="M-36 14C-54 12-50-10-34-10-30-28-2-30 8-16 24-26 42-12 38 0 50 4 46 16 32 16z" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-16-6L-6-2M16-6L6-2" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="-9" cy="3" r="3" fill="${INK}"/><circle cx="9" cy="3" r="3" fill="${INK}"/>`);
const PICS = {
  pilot: svg(`<path d="M150 120V76Q150 66 160 66H184Q194 66 194 76V120z" fill="#8A1877" stroke="${INK}" stroke-width="4"/>${plane(66, 78, .9, -20, GOLD)}<path d="M128 46L156 32" stroke="${PINK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12"/>${tap(dot(172, 24))}`),
  wind: svg(`${plane(124, 48, .9, -20, GOLD)}${go('M6 70C22 62 30 78 48 66M10 92C28 84 40 100 62 84', PINK)}${tap(dot(44, 88))}`),
  trouble: svg(`${plane(152, 82, .62, 0, BLUE)}${tap(cloud(52, 44, 1, '#B48CD8') + dot(52, 62))}${go('M98 42Q128 36 144 52M142 36L146 54 128 56')}`)
};
// Whoever isn't in this flight (they came late) has no job yet.
export const boxes = (who) => JOBS.map((j) => ({ pic: PICS[j], text: `<b>${JOB[j].name}.</b> ${JOB[j].does}`, ...(who && who[j] ? { sub: who[j] } : {}) }));
/** The one box that matters most, on a phone: what this player does. */
export const mine = (j, color) => ({ pic: `<svg viewBox="-60 -60 120 120"><circle r="56" fill="${INK}"/><g transform="translate(-36 -36) scale(.72)">${paint(j, color)}</g></svg>`, text: `<b>You’re the ${JOB[j].name.toLowerCase()}</b>${JOB[j].you}` });
export const nameOf = (kind) => SKIES[kind].name, skyAt = (n) => KINDS[n] || KINDS[0];
const HOLES = { pilot: 'Your troublemaker knows the good one. Listen!', wind: 'The troublemaker knows the good one.', trouble: 'Your phone knows the good one. Shout it!' }, STUCK = [false, 'Swallowed by a cloud?', 'Yell 3, 2, 1! You all have to tap at once.'];
/** What's odd: on the big screen for everybody, and on a phone for its own job j. */
export const tells = (j) => [[true, 'Two holes in the wall?', HOLES[j] || 'Only the troublemaker’s phone knows the good one. Shout it!'], STUCK];
/** What the wind and the pilot should know about each other, on the phone. */
export const TIP = { pilot: ['Fly past the clouds', 'Your troublemaker can only grab close ones.'], wind: ['Watch the nose', 'It goes up? Blow from below. Down? From above.'], trouble: ['A hit soaks them', 'And it pushes your plane ahead.'] };
export const TITLE = 'Beat the storm home';

// The lines for the bar on the phone, by number (the number comes with every message).
export const LINES = ['', 'Point where to fly', 'Aim for the gap!', 'Two holes! Ask your troublemaker', 'Tap to dodge!', 'Ride the golden wind', 'Tap behind the plane', 'Going up! Blow from below', 'Going down! Blow from above', 'Too far. Get behind the plane', 'Tap a cloud to grab it', 'It’s coming for you! Tap it back', 'Rain on your plane! Tap it 3 times', 'Shout “Go high!” and point there', 'Shout “Go low!” and point there', 'You’re home!', 'You fly in the next round', 'Faster! The storm’s right behind you', 'Got one! Aim at their plane and tap', 'No cloud near. Yell for your pilot!', 'Fly past a cloud for your troublemaker', 'Yell 3, 2, 1, and all tap at once', 'Slower! Let your breath fill up', 'Tap to take over again', 'A cloud’s coming! Tap to dodge'];
const n = (s) => LINES.findIndex((l) => l.startsWith(s)), STAY = 1.1;
export const HIGH = n('Shout “Go high'), LOW = n('Shout “Go low'), AWAY = n('Tap to take over');
/** G = the game, p = the player in it, h = what this player's bar says now { n, t }, which this changes. */
export function guide(G, p, t, h) {
  const P = G.planes[p.team], g = G.next(p.team), wall = G.wall(p.team), into = (t - G.t0) % 14;
  const which = () => {
    if (P.home) return n('You’re home'); const late = G.phase === 'play' && P.x - G.storm < .3;
    if (P.stuck) return n('Yell 3');
    if (p.job === 'pilot') { if (wall) return n('Two holes'); if (late) return n('Faster'); if (P.stream) return n('Ride'); if (G.clouds.some((c) => c.team === 1 - p.team && c.on < 0 && !c.held && !c.gone && !c.past)) return n('A cloud'); if (g && g.x - P.x < .8) return n('Aim'); const L = G.team(p.team, 'trouble'); if (!L.some((o) => o.human) && L.some((o) => !G.clouds.some((c) => c.held === o.pid)) /* somebody real has to yell for it */ && G.clouds.some((c) => c.team < 0 && !c.gone && c.x > P.x && c.x < P.x + .9 && Math.abs(c.y - P.y) > .2)) return n('Fly past'); return into > 11 ? n('Tap to dodge') : n('Point'); }
    if (p.job === 'wind') { const d = Math.hypot(p.x + G.cam - P.x, p.y - P.y); if (d > G.T.reach) return n('Too far'); if (p.hasty > .6) return n('Slower'); if (P.a < -.3) return n('Going up'); if (P.a > .3) return n('Going down'); return late ? n('Faster') : n('Tap behind'); }
    if (wall) return wall.good ? LOW : HIGH; if (G.clouds.some((c) => c.on === p.team && !c.gone)) return n('Rain'); if (G.clouds.some((c) => c.team === 1 - p.team && c.on < 0 && !c.gone)) return n('It’s coming'); if (G.clouds.some((c) => c.held === p.pid && !c.gone)) return n('Got one'); return n(G.clouds.some((c) => c.team < 0 && !c.gone && Math.hypot(c.x - P.x, c.y - P.y) < G.T.grab) ? 'Tap a cloud' : 'No cloud');
  };
  const k = which(); if (k !== h.n && (t - h.t > STAY || t < h.t || k === HIGH || k === LOW)) { h.n = k; h.t = t; } return h.n;
}
