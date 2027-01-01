// Snatch with no big screen: what the phone that leads tells the others, so everybody sees the match on their own phone.
// It runs the match (snatch-sim.js) and sends, over the straight lines (tide-link.js), where everybody and every flag is, twenty times a second, and what just happened.
// A phone without a straight line gets the same through the database, a few times a second, in pieces of at most 80 characters: ans/rtc-all.
import { W, H } from './snatch-rules.js';
const HEAD = 11, FLAG = 8, EACH = 9, TAU = Math.PI * 2, AT = ['home', 'held', 'air', 'loose'], HELD = ['', 'ice', 'jail'], FOUR = 4;
export const stampOf = (at) => { let h = 7; for (const c of String(at)) h = (h * 31 + c.charCodeAt(0)) & 255; return h; };
const put2 = (v, o, x) => { const n = Math.max(0, Math.min(65535, Math.round(x))); v[o] = n >> 8; v[o + 1] = n & 255; }, get2 = (v, o) => v[o] << 8 | v[o + 1], byte = (x) => Math.max(0, Math.min(255, Math.round(x)));

// who = [[id, team], ...], the order everybody goes in. crew = its number, because it changes when somebody comes in. from, to = which players are in this one, flags = with the flags or without.
export function packAll(sim, who, stamp, crew, t, from = 0, to = who.length, flags = true) {
  const F = flags ? sim.flags : [], v = new Uint8Array(HEAD + F.length * FLAG + (to - from) * EACH); v[0] = 1; v[1] = stamp; v[2] = crew & 255; put2(v, 3, t * 100); v[5] = sim.score[0]; v[6] = sim.score[1]; v[7] = byte(sim.far[0] * 200); v[8] = byte(sim.far[1] * 200); v[9] = F.length; v[10] = from;
  F.forEach((f, i) => { const o = HEAD + i * FLAG; put2(v, o, f.x / W * 65535); put2(v, o + 2, f.y / H * 65535); const n = who.findIndex((w) => w[0] === f.by); v[o + 4] = n + 1; v[o + 5] = AT.indexOf(f.at); v[o + 6] = byte(f.at === 'air' ? f.k * 255 : f.back * 255); v[o + 7] = byte(f.at === 'air' ? f.s * 60 : f.t * 10); });
  for (let i = from; i < to; i++) { const p = sim.get(who[i][0]), o = HEAD + F.length * FLAG + (i - from) * EACH; if (!p) continue; put2(v, o, p.x / W * 65535); put2(v, o + 2, p.y / H * 65535); v[o + 4] = byte((((p.dir / TAU) % 1 + 1) % 1) * 255); v[o + 5] = byte(p.dash * 255); v[o + 6] = (p.dead > 0 ? Math.min(7, Math.ceil(p.dead)) : 0) | (p.safe > .2 ? 8 : 0) | (p.stun > 0 ? 16 : 0) | (p.away ? 32 : 0) | HELD.indexOf(p.held) << 6; v[o + 7] = (p.flag + 1) & 7 | (p.dash_ > 0 ? 8 : 0) | (p.slow > 0 ? 16 : 0) | (p.big ? 32 : 0); v[o + 8] = p.hop ? 1 + byte(p.hop.t * 250) : 0; }
  return v;
}
export function readAll(v) {
  const n = v[9], F = [], L = []; for (let i = 0; i < n; i++) { const o = HEAD + i * FLAG; F.push({ x: get2(v, o) / 65535 * W, y: get2(v, o + 2) / 65535 * H, by: v[o + 4] - 1, at: AT[v[o + 5]] || 'home', k: v[o + 6] / 255, s: v[o + 7] }); }
  for (let o = HEAD + n * FLAG; o + EACH <= v.length; o += EACH) L.push({ x: get2(v, o) / 65535 * W, y: get2(v, o + 2) / 65535 * H, dir: v[o + 4] / 255 * TAU, dash: v[o + 5] / 255, dead: v[o + 6] & 7, safe: v[o + 6] & 8 ? .5 : 0, stun: v[o + 6] & 16 ? .2 : 0, away: !!(v[o + 6] & 32), held: HELD[v[o + 6] >> 6] || '', flag: (v[o + 7] & 7) - 1, dashing: !!(v[o + 7] & 8), slow: v[o + 7] & 16 ? .2 : 0, big: v[o + 7] & 32 ? 1 : 0, hop: v[o + 8] ? (v[o + 8] - 1) / 250 : -1 });
  return { stamp: v[1], crew: v[2], t: get2(v, 3) / 100, score: [v[5], v[6]], far: [v[7] / 200, v[8] / 200], F, from: v[10], L };
}
const toText = (v) => btoa(String.fromCharCode(...v)); export const fromText = (s) => { try { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); } catch { return new Uint8Array(0); } };

/* ---------- what happened ---------- */
// As text: the kind, who (by number), by whom, the team, and where.
const KINDS = { tag: 't', bump: 'b', clash: 'c', grab: 'g', catch: 'h', throw: 'o', drop: 'd', win: 'w', save: 's', reset: 'r', free: 'f', back: 'k', jump: 'j', warp: 'p', big: 'i', gold: 'x', boing: 'y' }, FROM = Object.fromEntries(Object.entries(KINDS).map(([a, b]) => [b, a]));
export const packNews = (L, who) => { const at = (id) => { const i = who.findIndex((w) => w[0] === id); return i < 0 ? '' : i; }; return L.filter((e) => KINDS[e.k]).map((e) => [KINDS[e.k], at(e.id), at(e.by), e.team === undefined ? '' : e.team, Math.round(e.x || 0), Math.round(e.y || 0), e.how ? 1 : ''].join()); };
export const readNews = (s, who) => String(s).split(';').filter(Boolean).map((t) => { const [k, id, by, team, x, y, how] = t.split(','), w = (i) => (i === '' || i === undefined || !who[i] ? '' : who[i][0]); return { k: FROM[k], id: w(id), by: w(by), team: team === '' ? undefined : +team, x: +x, y: +y, how: how || '' }; }).filter((e) => e.k);

/* ---------- the phone that leads ---------- */
// link = answerPhones(). relay(pieces) writes under ans/rtc-all.
export function makeCast({ sim, who, stamp, link, relay }) {
  let crew = 0, L = who, at = { all: 0, slow: 0 }, news = [], seq = Math.ceil(sim.t * 20); // higher than before, when the leader's page was reloaded in a pause
  return {
    crew(list, n) { L = list; crew = n; },
    news(E) { if (E.length) news.push(...packNews(E, L)); },
    tick(ms, t, pids) {
      const far = pids.filter((p) => !link.up(p)), near = pids.filter((p) => link.up(p));
      if (news.length) { const T = []; news.forEach((n) => { if (T.length && T[T.length - 1].length + n.length < 72) T[T.length - 1] += `;${n}`; else T.push(n); }); near.forEach((p) => link.give(p, `E${stamp}|${news.join(';')}`, true)); if (far.length) { const o = {}; T.forEach((text) => { seq++; o[`e${seq % 12}`] = { tk: `${stamp}.${seq}`, text }; }); relay(o); } news = []; }
      if (near.length && ms - at.all > 48) { at.all = ms; const v = packAll(sim, L, stamp, crew, t); near.forEach((p) => link.give(p, v, false)); }
      if (far.length && ms - at.slow > 190) { at.slow = ms; const o = { f: { tk: `${stamp}`, text: toText(packAll(sim, L, stamp, crew, t, 0, 0)) } }; for (let i = 0; i < L.length; i += FOUR) o[`s${i / FOUR}`] = { tk: `${stamp}`, text: toText(packAll(sim, L, stamp, crew, t, i, Math.min(L.length, i + FOUR), false)) }; relay(o); }
    }
  };
}
