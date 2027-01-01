// Shove with no big screen: what the phone that leads tells the others, so everybody sees the fight on their own phone.
//   where everybody is, twenty-five times a second (it doesn't matter if one gets lost);
//   what happened: a shove, a hit, a slipper on its way. Those have to arrive.
// The place itself is never sent: it follows from the round's number and the time (shove-places.js).
// A phone without a straight line gets the same through the database, a few times a second, in pieces of at most 80 characters: ans/rtc-all.
import { codeOf, CODES } from './shove-extras.js';
const TAU = Math.PI * 2, EACH = 13, HEAD = 6, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), HOWS = 'uhfo';
export const stampOf = (at) => { let h = 7; for (const c of String(at)) h = (h * 31 + c.charCodeAt(0)) & 255; return h; };
const far = (v) => Math.round(clamp((v + 80) / 160, 0, 1) * 65535), near = (v) => v / 65535 * 160 - 80, sp = (v) => Math.round(clamp(v / 100, -1, 1) * 127 + 128), ps = (v) => (v - 128) / 127 * 100;
// Above the floor a height is told in quarters, so a jump is a curve and not a staircase. Below it you're falling anyway.
const high = (z) => Math.round(z < 0 ? clamp(z + 80, 0, 80) : clamp(80 + z * 4, 80, 255));
function one(v, o, p) {
  const x = far(p.x), y = far(p.y), flags = HOWS.indexOf(p.how) | (p.air ? 4 : 0) | (p.held ? 8 : 0) | (p.dash ? 16 : 0) | (p.away ? 32 : 0) | (p.safe > 0 ? 64 : 0) | (p.daze > .05 ? 128 : 0), n = p.how === 'u' ? Math.min(1, p.load) : p.n;
  v.set([x >> 8, x & 255, y >> 8, y & 255, high(p.z + (p.lv || 0)) /* on an upper level that counts too */, Math.round(((p.dir / TAU) % 1 + 1) % 1 * 255), ...(p.stuck > 0 ? [128, 128, 128, 128] /* the moment everything stops */ : [sp(p.vx), sp(p.vy), sp(p.kx), sp(p.ky)]), flags, Math.round(clamp(n, 0, 1) * 255), p.hang ? Math.round(clamp(p.hang.left * 40, 1, 255)) : 0], o);
}
const back = (v, o) => { const f = v[o + 10]; return { x: near(v[o] << 8 | v[o + 1]), y: near(v[o + 2] << 8 | v[o + 3]), z: v[o + 4] < 80 ? v[o + 4] - 80 : (v[o + 4] - 80) / 4, dir: v[o + 5] / 255 * TAU, vx: ps(v[o + 6]), vy: ps(v[o + 7]), kx: ps(v[o + 8]), ky: ps(v[o + 9]), how: HOWS[f & 3], air: !!(f & 4), held: !!(f & 8), dash: !!(f & 16), away: !!(f & 32), safe: f & 64 ? .2 : 0, daze: f & 128 ? .2 : 0, n: v[o + 11] / 255, left: v[o + 12] / 40 }; };
// who = [[id, team], ...], the order everybody goes in. crew = its number, because it changes when somebody comes in.
export function packAll(sim, who, stamp, crew, from = 0, to = who.length) { const v = new Uint8Array(HEAD + (to - from) * EACH), ms = Math.max(0, Math.round(sim.t * 100)); v.set([1, stamp, crew & 255, ms >> 8, ms & 255, from]); for (let i = from; i < to; i++) { const p = sim.get(who[i][0]); if (p) one(v, HEAD + (i - from) * EACH, p); } return v; }
export function readAll(v) { const L = []; for (let o = HEAD; o + EACH <= v.length; o += EACH) L.push(back(v, o)); return { stamp: v[1], crew: v[2], t: (v[3] << 8 | v[4]) / 100, from: v[5], L }; }
// What the goal of the round is about: the ball, the bombs, the crown, or who the giants are, and the score. A message of its own, because everybody's place already fills one.
// With more than five things it takes two messages when it goes through the database: the rest starts with a 5.
export function packGoal(sim, who, stamp, crew, from = 0, to = 99) { const G = sim.goal, ms = Math.max(0, Math.round(sim.t * 100)), v = [from ? 5 : 2, stamp, crew & 255, ms >> 8, ms & 255, from || Math.min(255, Math.round(G.score[0] * 10)), Math.min(255, Math.round(G.score[1] * 10))]; G.things.slice(from, to).forEach((o) => { const i = o.p ? who.findIndex((w) => w[0] === o.p.id) : -1, x = far(o.x), y = far(o.y); v.push(i < 0 ? 255 : i, x >> 8, x & 255, y >> 8, y & 255, Math.round(clamp(o.z + 90, 0, 255)), sp(o.vx), sp(o.vy), Math.round(clamp(o.n, 0, 1) * 127) | (o.wait > 0 ? 128 : 0)); }); return new Uint8Array(v); }
export function readGoal(v) { const L = []; for (let o = 7; o + 9 <= v.length; o += 9) L.push({ who: v[o], x: near(v[o + 1] << 8 | v[o + 2]), y: near(v[o + 3] << 8 | v[o + 4]), z: v[o + 5] - 90, vx: ps(v[o + 6]), vy: ps(v[o + 7]), n: (v[o + 8] & 127) / 127, away: v[o + 8] > 127 }); return { stamp: v[1], crew: v[2], t: (v[3] << 8 | v[4]) / 100, score: [v[5] / 10, v[6] / 10], from: v[0] === 5 ? v[5] : 0, L }; }
// What lies around in version 4 (shove-extras.js): things to grab, banana peels, the panda. Several messages when there are many. all = how many there are.
const LIE = 10, WAYS = ['away', 'roll', 'sleep', 'fall'];
export function packThings(sim, stamp, crew, from = 0, to = 99) { const L = sim.ex.things, ms = Math.max(0, Math.round(sim.t * 100)), v = [3, stamp, crew & 255, ms >> 8, ms & 255, from, L.length]; L.slice(from, to).forEach((o) => { const x = far(o.x), y = far(o.y); v.push(o.k === 'panda' ? 16 + WAYS.indexOf(o.how) : o.k === 'peel' ? 15 : o.k === 'aim' ? 14 : codeOf(o.c), (o.i || 0) & 255, x >> 8, x & 255, y >> 8, y & 255, Math.round(clamp(o.z + 90, 0, 255)), sp(o.vx || 0), sp(o.vy || 0), Math.round(clamp(o.still || 0, 0, 25) * 10)); }); return new Uint8Array(v); }
export function readThings(v) { const L = []; for (let o = 7; o + LIE <= v.length; o += LIE) { const c = v[o]; L.push({ k: c >= 16 ? 'panda' : c === 15 ? 'peel' : c === 14 ? 'aim' : 'item', c: c === 15 ? 'peel' : CODES[c] || '', how: WAYS[c - 16], i: v[o + 1], x: near(v[o + 2] << 8 | v[o + 3]), y: near(v[o + 4] << 8 | v[o + 5]), z: v[o + 6] - 90, vx: ps(v[o + 7]), vy: ps(v[o + 8]), still: v[o + 9] / 10 }); } return { stamp: v[1], crew: v[2], t: (v[3] << 8 | v[4]) / 100, from: v[5], all: v[6], L }; }
// And who holds what, how often it still works, and who's up in the air by themselves.
export const packHeld = (sim, who, stamp, crew) => new Uint8Array([4, stamp, crew & 255, ...who.map(([id]) => { const p = sim.get(id); return p ? codeOf(p.item) | (Math.min(3, p.uses || 0) << 4) | (p.fly ? 64 : 0) | (p.posed > 0 ? 128 : 0) : 0; })]);
export const readHeld = (v) => ({ stamp: v[1], crew: v[2], L: [...v.slice(3)].map((c) => ({ item: CODES[c & 15] || '', uses: c >> 4 & 3, fly: c & 64 ? 1 : 0, posed: c & 128 ? .2 : 0 })) });
export const toText = (v) => btoa(String.fromCharCode(...v)), fromText = (s) => { try { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); } catch { return new Uint8Array(0); } };

/* ---------- what happened ---------- */
// As text: the kind, who (by number), by whom, where, and one more number. What the place does by itself isn't in here.
const KINDS = { shove: 'v', hit: 'h', clash: 'c', miss: 'm', bowl: 'b', hang: 'g', tug: 'u', save: 's', climb: 'k', fall: 'f', out: 'o', throw: 't', slap: 'p', back: 'r', bonk: 'n', boing: 'i', land: 'l', wipe: 'x', point: '1', boot: '2', pass: '3', boom: '4', take: '5', lose: '6', fresh: '7', fuse: '8', second: '9', wide: '0', up: 'a', squash: 'd', slip: 'e', open: 'j', grab: 'q', use: 'w', clang: 'y', float: 'z', bear: 'A', shoo: 'B', chomp: 'C', pose: 'D', plank: 'E', lob: 'F', birit: 'G', nope: 'H', duo: 'I', held: 'J', stop: 'K', crash: 'L', snap: 'M', next: 'N' }, FROM = Object.fromEntries(Object.entries(KINDS).map(([a, b]) => [b, a]));
export const packNews = (L, who) => { const at = (id) => { const i = who.findIndex((w) => w[0] === id); return i < 0 ? '' : i; }; return L.filter((e) => KINDS[e.k]).map((e) => [KINDS[e.k], at(e.id), at(e.by), Math.round((e.x || 0) * 10), Math.round((e.y || 0) * 10), e.team !== undefined ? e.team + 10 * (e.m || 0) : e.k === 'slap' ? e.n : Math.round((e.q || 0) * 100)].join()); };
export const readNews = (s, who) => String(s).split(';').filter(Boolean).map((t) => { const [k, id, by, x, y, n] = t.split(','), w = (i) => (i === '' || !who[i] ? '' : who[i][0]), e = { k: FROM[k], id: w(id), by: w(by), x: x / 10, y: y / 10 }; if (['wipe', 'point', 'second', 'next'].includes(e.k)) { e.team = +n % 10; e.m = Math.floor(n / 10) || 1; } else if (e.k === 'slap') e.n = +n; else e.q = n / 100; return e; }).filter((e) => e.k);

/* ---------- the phone that leads ---------- */
// link = answerPhones(). relay(pieces) writes under ans/rtc-all.
export function makeCast({ sim, who, stamp, link, relay }) {
  let crew = 0, L = who, all = 0, slow = 0, news = [], seq = 0;
  return {
    crew(list, n) { L = list; crew = n; }, all() {},
    news(E) { if (E.length) news.push(...packNews(E, L)); },
    tick(ms, pids) {
      const off = pids.filter((p) => !link.up(p)), on = pids.filter((p) => link.up(p));
      if (news.length) { on.forEach((p) => link.give(p, `E${stamp}|${news.join(';')}`, true)); if (off.length) { const T = [], o = {}; news.filter((n) => !'mulbi289'.includes(n[0])).forEach((n) => { if (T.length && T[T.length - 1].length + n.length < 74) T[T.length - 1] += `;${n}`; else T.push(n); }); T.forEach((text) => { seq++; o[`e${seq % 12}`] = { tk: `${stamp}.${seq}`, text }; }); if (T.length) relay(o); } news = []; }
      if (on.length && ms - all > 38) { all = ms; const v = packAll(sim, L, stamp, crew); on.forEach((p) => link.give(p, v, false)); if (sim.goal.things.length || sim.goal.mission) { const g = packGoal(sim, L, stamp, crew); on.forEach((p) => link.give(p, g, false)); } if (sim.ex.on) { const a = packThings(sim, stamp, crew), b = packHeld(sim, L, stamp, crew); on.forEach((p) => { link.give(p, a, false); link.give(p, b, false); }); } }
      if (off.length && ms - slow > 190) { slow = ms; const o = {}; for (let i = 0; i < L.length; i += 4) o[`s${i / 4}`] = { tk: `${stamp}`, text: toText(packAll(sim, L, stamp, crew, i, Math.min(L.length, i + 4))) }; for (let i = 0; i < Math.max(sim.goal.mission ? 1 : 0, sim.goal.things.length); i += 5) o[`g${i / 5}`] = { tk: `${stamp}`, text: toText(packGoal(sim, L, stamp, crew, i, i + 5)) }; if (sim.ex.on) { o.x0 = { tk: `${stamp}`, text: toText(packHeld(sim, L, stamp, crew)) }; for (let i = 0; i < Math.max(1, sim.ex.things.length); i += 5) o[`x${1 + i / 5}`] = { tk: `${stamp}`, text: toText(packThings(sim, stamp, crew, i, i + 5)) }; } relay(o); }
    }
  };
}
