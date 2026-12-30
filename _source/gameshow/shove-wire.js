// Shove with no big screen: what the phone that leads tells the others, so everybody sees the fight on their own phone.
//   where everybody is, twenty-five times a second (it doesn't matter if one gets lost);
//   what happened: a shove, a hit, a slipper on its way. Those have to arrive.
// The place itself is never sent: it follows from the round's number and the time (shove-places.js).
// A phone without a straight line gets the same through the database, a few times a second, in pieces of at most 80 characters: ans/rtc-all.
const TAU = Math.PI * 2, EACH = 13, HEAD = 6, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), HOWS = 'uhfo';
export const stampOf = (at) => { let h = 7; for (const c of String(at)) h = (h * 31 + c.charCodeAt(0)) & 255; return h; };
const far = (v) => Math.round(clamp((v + 80) / 160, 0, 1) * 65535), near = (v) => v / 65535 * 160 - 80, sp = (v) => Math.round(clamp(v / 100, -1, 1) * 127 + 128), ps = (v) => (v - 128) / 127 * 100;
function one(v, o, p) {
  const x = far(p.x), y = far(p.y), flags = HOWS.indexOf(p.how) | (p.air ? 4 : 0) | (p.held ? 8 : 0) | (p.dash ? 16 : 0) | (p.away ? 32 : 0) | (p.safe > 0 ? 64 : 0) | (p.daze > .05 ? 128 : 0), n = p.how === 'u' ? Math.min(1, p.load) : p.n;
  v.set([x >> 8, x & 255, y >> 8, y & 255, Math.round(clamp(p.z + 80, 0, 255)), Math.round(((p.dir / TAU) % 1 + 1) % 1 * 255), sp(p.vx), sp(p.vy), sp(p.kx), sp(p.ky), flags, Math.round(clamp(n, 0, 1) * 255), p.hang ? Math.round(clamp(p.hang.left * 40, 1, 255)) : 0], o);
}
const back = (v, o) => { const f = v[o + 10]; return { x: near(v[o] << 8 | v[o + 1]), y: near(v[o + 2] << 8 | v[o + 3]), z: v[o + 4] - 80, dir: v[o + 5] / 255 * TAU, vx: ps(v[o + 6]), vy: ps(v[o + 7]), kx: ps(v[o + 8]), ky: ps(v[o + 9]), how: HOWS[f & 3], air: !!(f & 4), held: !!(f & 8), dash: !!(f & 16), away: !!(f & 32), safe: f & 64 ? .2 : 0, daze: f & 128 ? .2 : 0, n: v[o + 11] / 255, left: v[o + 12] / 40 }; };
// who = [[id, team], ...], the order everybody goes in. crew = its number, because it changes when somebody comes in.
export function packAll(sim, who, stamp, crew, from = 0, to = who.length) { const v = new Uint8Array(HEAD + (to - from) * EACH), ms = Math.max(0, Math.round(sim.t * 100)); v.set([1, stamp, crew & 255, ms >> 8, ms & 255, from]); for (let i = from; i < to; i++) { const p = sim.get(who[i][0]); if (p) one(v, HEAD + (i - from) * EACH, p); } return v; }
export function readAll(v) { const L = []; for (let o = HEAD; o + EACH <= v.length; o += EACH) L.push(back(v, o)); return { stamp: v[1], crew: v[2], t: (v[3] << 8 | v[4]) / 100, from: v[5], L }; }
// What the goal of the round is about: the ball, the bombs, the crown, or who the giants are, and the score. A message of its own, because everybody's place already fills one.
export function packGoal(sim, who, stamp, crew) { const G = sim.goal, ms = Math.max(0, Math.round(sim.t * 100)), v = [2, stamp, crew & 255, ms >> 8, ms & 255, Math.round(G.score[0] * 10), Math.round(G.score[1] * 10)]; G.things.forEach((o) => { const i = o.p ? who.findIndex((w) => w[0] === o.p.id) : -1, x = far(o.x), y = far(o.y); v.push(i < 0 ? 255 : i, x >> 8, x & 255, y >> 8, y & 255, Math.round(clamp(o.z + 90, 0, 255)), sp(o.vx), sp(o.vy), Math.round(clamp(o.n, 0, 1) * 127) | (o.wait > 0 ? 128 : 0)); }); return new Uint8Array(v); }
export function readGoal(v) { const L = []; for (let o = 7; o + 9 <= v.length; o += 9) L.push({ who: v[o], x: near(v[o + 1] << 8 | v[o + 2]), y: near(v[o + 3] << 8 | v[o + 4]), z: v[o + 5] - 90, vx: ps(v[o + 6]), vy: ps(v[o + 7]), n: (v[o + 8] & 127) / 127, away: v[o + 8] > 127 }); return { stamp: v[1], crew: v[2], t: (v[3] << 8 | v[4]) / 100, score: [v[5] / 10, v[6] / 10], L }; }
export const toText = (v) => btoa(String.fromCharCode(...v)), fromText = (s) => { try { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); } catch { return new Uint8Array(0); } };

/* ---------- what happened ---------- */
// As text: the kind, who (by number), by whom, where, and one more number. What the place does by itself isn't in here.
const KINDS = { shove: 'v', hit: 'h', clash: 'c', miss: 'm', bowl: 'b', hang: 'g', tug: 'u', save: 's', climb: 'k', fall: 'f', out: 'o', throw: 't', slap: 'p', back: 'r', bonk: 'n', boing: 'i', land: 'l', wipe: 'x', point: '1', boot: '2', pass: '3', boom: '4', take: '5', lose: '6', fresh: '7', fuse: '8', second: '9', wide: '0' }, FROM = Object.fromEntries(Object.entries(KINDS).map(([a, b]) => [b, a]));
export const packNews = (L, who) => { const at = (id) => { const i = who.findIndex((w) => w[0] === id); return i < 0 ? '' : i; }; return L.filter((e) => KINDS[e.k]).map((e) => [KINDS[e.k], at(e.id), at(e.by), Math.round((e.x || 0) * 10), Math.round((e.y || 0) * 10), e.team !== undefined ? e.team : e.k === 'slap' ? e.n : Math.round((e.q || 0) * 100)].join()); };
export const readNews = (s, who) => String(s).split(';').filter(Boolean).map((t) => { const [k, id, by, x, y, n] = t.split(','), w = (i) => (i === '' || !who[i] ? '' : who[i][0]), e = { k: FROM[k], id: w(id), by: w(by), x: x / 10, y: y / 10 }; if (['wipe', 'point', 'second'].includes(e.k)) e.team = +n; else if (e.k === 'slap') e.n = +n; else e.q = n / 100; return e; }).filter((e) => e.k);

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
      if (on.length && ms - all > 38) { all = ms; const v = packAll(sim, L, stamp, crew); on.forEach((p) => link.give(p, v, false)); if (sim.goal.things.length) { const g = packGoal(sim, L, stamp, crew); on.forEach((p) => link.give(p, g, false)); } }
      if (off.length && ms - slow > 190) { slow = ms; const o = {}; for (let i = 0; i < L.length; i += 4) o[`s${i / 4}`] = { tk: `${stamp}`, text: toText(packAll(sim, L, stamp, crew, i, Math.min(L.length, i + 4))) }; if (sim.goal.things.length) o.g0 = { tk: `${stamp}`, text: toText(packGoal(sim, L, stamp, crew)) }; relay(o); }
    }
  };
}
