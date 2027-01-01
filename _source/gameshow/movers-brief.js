// What a mover has to know. Before a round: how it works (basics) and what's odd this time (tells). During it: only what the twist is about to do (callout).
// Both the big screen (movers.js) and the phones (movers-phone.js) use it.
import { TEAMS, HOUSES, STUFF, VERBS, SURPRISES, sizeFor, surprises } from './movers-rules.js';
import { tide } from './movers-sim.js';
import { sprite } from './movers-art.js';
import { TWIST, chip } from './movers-signs.js';
import { doll, thing } from './movers-doll.js';
import { VAN } from './movers-van.js';
const shots = {}; // a thing as a picture for a page
export function pic(kind) { if (!STUFF[kind]) return ''; if (!shots[kind]) shots[kind] = sprite(kind, 0, 96).c.toDataURL(); return `<img class="mvp" src="${shots[kind]}" alt="">`; }

// The first round teaches three things, each with a picture. keys = how you walk and grab, on this device.
const at = (x, y, s, h, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${h}</g>`, scene = (h) => `<svg viewBox="0 0 240 150" aria-hidden="true">${h}</svg>`;
const WALK = () => scene(`<path d="M34 132H196" stroke="#E08596" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 17"/><path d="M190 112l24 20-24 20" transform="translate(0 -2)" fill="none" stroke="#A8426A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${at(112, 134, .62, doll(0, 0, { foot: [[-22, 0], [22, -9]], hand: [[-38, -48], [36, -56]], tilt: 5, look: 4 }))}`);
const LIFT = () => scene(`${at(120, 82, .98, thing('sofa', 100))}${at(52, 136, .56, doll(1, 0, { hand: [[-30, -44], [48, -66]], mood: 3, look: 6 }))}${at(188, 136, .56, doll(5, 0, { hand: [[-48, -66], [30, -44]], mood: 3, look: -6 }))}`);
const FILL = () => scene(at(120, 92, .62, VAN.replace(/^<svg[^>]*>|<\/svg>$/g, '')));
export const basics = (keys) => `<ol class="mv3"><li>${WALK()}<p>${keys ? '<b>Arrow keys</b> to walk.' : '<b>Slide your thumb</b> to walk.'}</p></li><li>${LIFT()}<p><b>${keys ? 'Space' : 'Tap'}</b> to grab. Grab big things together.</p></li><li>${FILL()}<p><b>Fill your truck</b> first. Hold ${keys ? 'Space' : 'the button'} to throw small things in.</p></li></ol>`;
// What's odd this round, in words: the map's twist, and the surprise that's coming. Each says if it helps or hurts, and what to do. The moving picture of it is movers-demo.js, which marks the one it's showing.
export const tells = (r) => { const K = HOUSES[r.h], w = TWIST[r.h], row = (good, b, t, sub = '') => `<li>${chip(good)}<p><b>${b}</b>${t ? `<span${sub}>${t}</span>` : ''}</p></li>`, L = (w ? [row(w[0], w[1], K.how, ' class="mvhow"')] : []).concat(surprises(r.x).map(([, k]) => SURPRISES[k]).filter(Boolean).map((S) => row(S[2], `Surprise: ${S[0]}`, S[1]))); return L.length ? `<ul class="mvtell">${L.join('')}</ul>` : ''; };
// "Last 5!": a house that's nearly empty.
export const FEW = 5, few = (k) => k.total > FEW * 2 && k.total - k.packed <= FEW;
// What the phone calls out while you play. Only what you can't work out by looking: the twist is about to get you, or you need hands. Never what to get or where to put it. now = a snapshot of the house, p = one mover in it.
export function callout(now, p, h) {
  if (!p || p.down) return ''; if (now.ghosts.some((g) => g[3] === 11 && Math.abs(p.y - g[1]) < 1)) return 'Freeze! She’s looking'; const it = now.I[p.held]; if (!it) return '';
  if (h === 'island' && [1, 2].includes(tide(now.t).st) && HOUSES[h].maps[sizeFor(now.P.length)].rows[Math.round(it.y)][0] === '.') return 'Let go! The wave takes it to the boat'; const short = p.big ? it.need - it.n : 0; return short > 0 ? `Needs ${short} more` : '';
}
// What the button says: what a tap does, and under it what holding it does.
export const button = (m) => (m.toss ? ['Let go', 'to throw'] : m.verb === 2 ? [VERBS[2], 'Hold to throw'] : m.verb === 3 ? [VERBS[3], m.strain ? '' : 'Slide to pull'] : [VERBS[m.verb] || 'Grab', '']);
// Every sound in a house, for the big screen and the phones.
export const LOUD = { grab: 'pop', squawk: 'squawk', ready: 'go', put: 'tap', load: 'loaded', done: 'cheer', swish: 'sparkle', catch: 'pop', smash: 'crash', bonk: 'thunk', throw: 'whoosh', scrape: 'scrape', chute: 'slide', land: 'plop', horn: 'honk', bump: 'bonk', gate: 'thunk', gong: 'ding', honk: 'honk', boo: 'giggle', steal: 'spook', thud: 'settle', creak: 'creak', boing: 'boing', hop: 'pop', zap: 'zap', growl: 'growl', bark: 'bark', hopon: 'pop', toot: 'choo', sneak: 'tap', warn: 'alert', rain: 'rain', quake: 'bass', snack: 'ding', gift: 'whoosh', yum: 'sparkle', tsk: 'tap', mine: 'spook', hand: 'giggle', gulp: 'gurgle', caught: 'caught', turn: 'headsup', stare: 'gasp', fly: 'bells', roll: 'rumble', splash: 'splash', trunk: 'baton', swell: 'swell', glow: 'alert', burn: 'blaze', shade: 'ding', scoop: 'whoosh', bubble: 'gurgle', popped: 'pop' };
// On the big screen both houses play at once, so only what matters is loud: a load, a throw, a crash, a surprise. The rest comes now and then. Seconds between two of the same; 0 = never.
const RARE = { grab: .9, put: 1.4, scrape: 0, creak: 0, thud: 1.6, ready: 1.5, catch: .6, tap: 1.4, hop: .8, hopon: .8, squawk: .8, chute: .8, land: 0, load: .16, swish: .6, throw: .5, bonk: .6, boing: .4, sneak: 0, roll: 0, caught: .6, gulp: .6, trunk: .4, burn: .6, bubble: .8, popped: 1, glow: 0 };
export function hush() { const last = {}; return (k, now) => { const g = RARE[k]; if (g === undefined) return true; if (!g || now - (last[k] === undefined ? -9e9 : last[k]) < g * 1000) return false; last[k] = now; return true; }; }
// What's coming, for the big screen and the phones. n = which one, from 1.
export const alarm = (n) => { const S = Object.values(SURPRISES)[n - 1]; return S ? `<b class="${S[2] ? 'good' : 'bad'}">${S[0]}</b><span>${S[1]}</span>` : ''; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// How a round went, in a sentence.
export function how(st) { const [a, b] = st.left || [0, 0], w = st.win, L = [a, b]; if (st.secs) return w < 0 ? `Both packed in ${mmss(st.secs)}.` : `Packed in ${mmss(st.secs)}. ${TEAMS[1 - w].name} still had ${L[1 - w]} to go.`; return w < 0 ? `Both had ${a} to go.` : `${TEAMS[w].name} had ${L[w]} to go, ${TEAMS[1 - w].name} had ${L[1 - w]}.`; }
