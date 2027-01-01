// What a mover has to know. Before a round: how it works and what's odd about this house (news). During it: the next step, in words (nextStep).
// Both the big screen (movers.js) and the phones (movers-phone.js) use it. Which thing comes next is worked out by advise in movers-crew.js.
import { TEAMS, HOUSES, STUFF, VERBS, SURPRISES, stock, sizeFor, needOf, surprises } from './movers-rules.js';
import { TRUCK_TIP, MAT_TIP, HELD } from './movers-sim.js';
import { sprite } from './movers-art.js';
import { doll, thing } from './movers-doll.js';
import { VAN } from './movers-van.js';
const people = (n) => `<i class="mvn" aria-label="${n}">${'<svg viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="6" r="5"/><path d="M1 24c0-8 3-12 9-12s9 4 9 12z"/></svg>'.repeat(n)}</i>`, the = (k) => STUFF[k].name;
const shots = {}; // a thing as a picture for a page
export function pic(kind) { if (!STUFF[kind]) return ''; if (!shots[kind]) shots[kind] = sprite(kind, 0, 96).c.toDataURL(); return `<img class="mvp" src="${shots[kind]}" alt="">`; }

// The first round teaches three things, each with a picture. keys = how you walk and grab, on this device.
const at = (x, y, s, h, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${h}</g>`, scene = (h) => `<svg viewBox="0 0 240 150" aria-hidden="true">${h}</svg>`;
const WALK = () => scene(`<path d="M34 132H196" stroke="#E08596" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 17"/><path d="M190 112l24 20-24 20" transform="translate(0 -2)" fill="none" stroke="#A8426A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${at(112, 134, .62, doll(0, 0, { foot: [[-22, 0], [22, -9]], hand: [[-38, -48], [36, -56]], tilt: 5, look: 4 }))}`);
const LIFT = () => scene(`${at(120, 82, .98, thing('sofa', 100))}${at(52, 136, .56, doll(1, 0, { hand: [[-30, -44], [48, -66]], mood: 3, look: 6 }))}${at(188, 136, .56, doll(5, 0, { hand: [[-48, -66], [30, -44]], mood: 3, look: -6 }))}`);
const FILL = () => scene(at(120, 92, .62, VAN.replace(/^<svg[^>]*>|<\/svg>$/g, '')));
export const basics = (keys) => `<ol class="mv3"><li>${WALK()}<p>${keys ? '<b>Arrow keys</b> to walk.' : '<b>Slide your thumb</b> to walk.'}</p></li><li>${LIFT()}<p><b>${keys ? 'Space' : 'Tap'}</b> to grab. Grab big things together.</p></li><li>${FILL()}<p><b>Fill your truck</b> before they fill theirs.</p></li></ol>`;
export const odd = (r) => { const K = HOUSES[r.h]; return K.how ? `<p><b>${K.name}.</b> ${K.how}</p>` : ''; };
// "Last 5!": a house that's nearly empty.
export const FEW = 5, few = (k) => k.total > FEW * 2 && k.total - k.packed <= FEW;
// n = which round.
export function news(n, r) {
  const K = HOUSES[r.h], L = [K.how || K.tip]; if (n === 2 && surprises(r.x).length) L.push('<b>From now on, expect surprises.</b> They hit both sides at the same moment.'); return L.map((t) => `<p>${t}</p>`).join('');
}
// The big things in this house, with how many it takes to carry them. z = movers a side.
export function heavies(r, z, T, most = 6) {
  const all = stock({ h: r.h, size: sizeFor(z), seed: r.s, n: z, T }).map((s) => s.k).filter((k) => !STUFF[k].cart), big = {}; all.forEach((k) => { if (STUFF[k].w > 1) big[k] = (big[k] || 0) + 1; }); const L = Object.keys(big).sort((a, b) => STUFF[b].w - STUFF[a].w || big[b] - big[a]);
  return { total: all.length, html: `<ul class="mvbig">${L.slice(0, most).map((k) => `<li>${pic(k)}<b>${the(k)}${big[k] > 1 ? ` ×${big[k]}` : ''}</b>${people(needOf(k, T, r.h))}</li>`).join('')}</ul>` };
}
// The next step in words. now = a snapshot of the house, p = one mover in it, kinds = what everything is.
export function nextStep(kinds, now, p, h) {
  const to = (HOUSES[h] || {}).to || 'truck'; if (!p || p.down) return ''; if (now.ghosts.some((g) => g[3] === 11 && Math.abs(p.y - g[1]) < 1)) return 'Freeze! She’s looking'; const it = now.I[p.held]; if (p.tip >= MAT_TIP) return p.big ? 'Somebody, stand on the yellow mat!' : 'Stand on the yellow mat';
  if (it) { if (!p.big) return p.toss ? 'Aim, then let go' : p.tip === TRUCK_TIP ? `Take it to the ${to}` : ''; const short = it.need - it.n; return short > 0 ? `Needs ${short} more. Call them, or let go` : p.tip === TRUCK_TIP ? `All pull it to the ${to}` : ''; }
  const o = now.I[p.tip]; if (!o) return ''; const k = kinds[p.tip]; if (STUFF[k].cart) return 'Push the stretcher to the truck'; if (STUFF[k].run) return `Catch the ${the(k)}`; if (STUFF[k].w > 1 && !o.small) return o.st === HELD && o.n ? `Help with the ${the(k)}` : `Grab the ${the(k)}${o.need > 1 ? `. It takes ${o.need}` : ''}`; return `Get the ${the(k)}`;
}
// What the button says: what a tap does, and under it what holding it does.
export const button = (m) => (m.toss ? ['Let go', 'to throw'] : m.verb === 2 ? [VERBS[2], 'Hold to throw'] : m.verb === 3 ? [VERBS[3], m.strain ? '' : 'Slide to pull'] : [VERBS[m.verb] || 'Grab', '']);
// Every sound in a house, for the big screen and the phones.
export const LOUD = { grab: 'pop', squawk: 'squawk', ready: 'go', put: 'tap', load: 'loaded', done: 'cheer', swish: 'sparkle', catch: 'pop', smash: 'crash', bonk: 'thunk', throw: 'whoosh', scrape: 'scrape', chute: 'slide', land: 'plop', horn: 'honk', bump: 'bonk', gate: 'thunk', gong: 'ding', honk: 'honk', boo: 'giggle', steal: 'spook', thud: 'settle', creak: 'creak', boing: 'boing', hop: 'pop', zap: 'zap', growl: 'growl', bark: 'bark', hopon: 'pop', toot: 'choo', sneak: 'tap', warn: 'alert', rain: 'rain', quake: 'bass', snack: 'ding', gift: 'whoosh', yum: 'sparkle', tsk: 'tap', mine: 'spook', hand: 'giggle', gulp: 'gurgle', caught: 'caught', turn: 'headsup', stare: 'gasp', fly: 'bells', roll: 'rumble', splash: 'splash', trunk: 'baton', swell: 'swell', glow: 'alert', burn: 'blaze', shade: 'headsup', scoop: 'whoosh', bubble: 'gurgle', popped: 'pop' };
// On the big screen both houses play at once, so only what matters is loud: a load, a throw, a crash, a surprise. The rest comes now and then. Seconds between two of the same; 0 = never.
const RARE = { grab: .9, put: 1.4, scrape: 0, creak: 0, thud: 1.6, ready: 1.5, catch: .6, tap: 1.4, hop: .8, hopon: .8, squawk: .8, chute: .8, land: 0, load: .16, swish: .6, throw: .5, bonk: .6, boing: .4, sneak: 0, roll: 0, caught: .6, gulp: .6, trunk: .4, burn: .6, bubble: .8, popped: 1, glow: 0 };
export function hush() { const last = {}; return (k, now) => { const g = RARE[k]; if (g === undefined) return true; if (!g || now - (last[k] === undefined ? -9e9 : last[k]) < g * 1000) return false; last[k] = now; return true; }; }
// What's coming, for the big screen and the phones. n = which one, from 1.
export const alarm = (n) => { const S = Object.values(SURPRISES)[n - 1]; return S ? `<b>${S[0]}</b><span>${S[1]}</span>` : ''; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// How a round went, in a sentence.
export function how(st) { const [a, b] = st.left || [0, 0], w = st.win, L = [a, b]; if (st.secs) return w < 0 ? `Both packed in ${mmss(st.secs)}.` : `Packed in ${mmss(st.secs)}. ${TEAMS[1 - w].name} still had ${L[1 - w]} to go.`; return w < 0 ? `Both had ${a} to go.` : `${TEAMS[w].name} had ${L[w]} to go, ${TEAMS[1 - w].name} had ${L[1 - w]}.`; }
