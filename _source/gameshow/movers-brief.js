// What a mover has to know. Before a round: how it works and what's odd about this house (news). During it: the next step, in words (nextStep).
// Both the big screen (movers.js) and the phones (movers-phone.js) use it. Which thing comes next is worked out by advise in movers-crew.js.
import { TEAMS, HOUSES, STUFF, VERBS, SURPRISES, stock, sizeFor, needOf, surprises } from './movers-rules.js';
import { TRUCK_TIP, MAT_TIP, HELD } from './movers-sim.js';
import { sprite } from './movers-art.js';
const people = (n) => `<i class="mvn" aria-label="${n}">${'<svg viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="6" r="5"/><path d="M1 24c0-8 3-12 9-12s9 4 9 12z"/></svg>'.repeat(n)}</i>`, the = (k) => STUFF[k].name;
const shots = {}; // a thing as a picture for a page
export function pic(kind) { if (!STUFF[kind]) return ''; if (!shots[kind]) shots[kind] = sprite(kind, 0, 96).c.toDataURL(); return `<img class="mvp" src="${shots[kind]}" alt="">`; }

// n = which round. The first one teaches the basics.
export function news(n, r) {
  const K = HOUSES[r.h], L = []; if (n === 1) L.push('<b>Carry everything to your truck.</b> The first house that’s empty wins.', '<b>Big things take two or three.</b> Grab it together, pull the same way.', '<b>Small things you carry alone.</b> Or throw them, even out the window.');
  if (K.how) L.push(n === 1 ? `<b>${K.name}.</b> ${K.how}` : K.how); else if (n > 1) L.push(K.tip); if (n === 2 && surprises(r.x).length) L.push('<b>From now on, expect surprises.</b> They hit both houses at the same moment.'); return L.map((t) => `<p>${t}</p>`).join('');
}
// The big things in this house, with how many it takes to carry them. z = movers a side.
export function heavies(r, z, T) {
  const all = stock({ h: r.h, size: sizeFor(z), seed: r.s, n: z, T }).map((s) => s.k), big = {}; all.forEach((k) => { if (STUFF[k].w > 1) big[k] = (big[k] || 0) + 1; }); const L = Object.keys(big).sort((a, b) => STUFF[b].w - STUFF[a].w || big[b] - big[a]);
  return { total: all.length, html: `<ul class="mvbig">${L.slice(0, 6).map((k) => `<li>${pic(k)}<b>${the(k)}${big[k] > 1 ? ` ×${big[k]}` : ''}</b>${people(needOf(k, T, r.h))}</li>`).join('')}</ul>` };
}
// The next step in words. now = a snapshot of the house, p = one mover in it, kinds = what everything is.
export function nextStep(kinds, now, p) {
  if (!p || p.down) return ''; const it = now.I[p.held]; if (p.tip >= MAT_TIP) return p.big ? 'Somebody, stand on the yellow mat!' : 'Stand on the yellow mat';
  if (it) { if (!p.big) return p.toss ? 'Aim, then let go' : p.tip === TRUCK_TIP ? 'Take it to the truck' : ''; const short = it.need - it.n; return short > 0 ? `Needs ${short} more. Call somebody!` : p.tip === TRUCK_TIP ? 'All pull it to the truck' : ''; }
  const o = now.I[p.tip]; if (!o) return ''; const k = kinds[p.tip]; if (STUFF[k].run) return `Catch the ${the(k)}`; if (STUFF[k].w > 1 && !o.small) return o.st === HELD && o.n ? `Help with the ${the(k)}` : `Grab the ${the(k)}${o.need > 1 ? `. It takes ${o.need}` : ''}`; return `Get the ${the(k)}`;
}
// What the button says: what a tap does, and under it what holding it does.
export const button = (m) => (m.toss ? ['Let go', 'to throw'] : m.verb === 2 ? [VERBS[2], 'Hold to throw'] : m.verb === 3 ? [VERBS[3], m.strain ? '' : 'Slide to pull'] : [VERBS[m.verb] || 'Grab', '']);
// Every sound in a house, for the big screen and the phones.
export const LOUD = { grab: 'pop', squawk: 'squawk', ready: 'go', put: 'tap', load: 'loaded', done: 'cheer', swish: 'sparkle', catch: 'pop', smash: 'crash', bonk: 'thunk', throw: 'whoosh', scrape: 'scrape', chute: 'slide', land: 'plop', horn: 'honk', bump: 'bonk', gate: 'thunk', gong: 'ding', honk: 'honk', boo: 'giggle', steal: 'spook', thud: 'thunk', creak: 'creak', boing: 'boing', hop: 'pop', zap: 'zap', growl: 'growl', bark: 'bark', hopon: 'pop', toot: 'choo', sneak: 'tap', warn: 'alert', rain: 'rain', quake: 'bass', snack: 'ding', gift: 'whoosh', yum: 'sparkle', tsk: 'tap', mine: 'spook', hand: 'giggle' };
// What's coming, for the big screen and the phones. n = which one, from 1.
export const alarm = (n) => { const S = Object.values(SURPRISES)[n - 1]; return S ? `<b>${S[0]}</b><span>${S[1]}</span>` : ''; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// How a round went, in a sentence.
export function how(st) { const [a, b] = st.left || [0, 0], w = st.win, L = [a, b]; if (st.secs) return w < 0 ? `Both packed in ${mmss(st.secs)}.` : `Packed in ${mmss(st.secs)}. ${TEAMS[1 - w].name} still had ${L[1 - w]} to go.`; return w < 0 ? `Both had ${a} to go.` : `${TEAMS[w].name} had ${L[w]} to go, ${TEAMS[1 - w].name} had ${L[1 - w]}.`; }
