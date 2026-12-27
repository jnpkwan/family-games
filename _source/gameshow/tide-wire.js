// Tide with no big screen: what the phone that leads tells the others, so everybody sees the battle on their own phone.
// It runs the battle (tide-sim.js) and sends, over the straight lines (tide-link.js):
//   where everybody is, twenty times a second (it doesn't matter if one gets lost);
//   the paint that changed, ten times a second, in tiles of 8 by 8 cells;
//   what happened: a splat, a wave, a patch closed in.
// A phone without a straight line gets the same through the database, a few times a second, in pieces of at most 80 characters: ans/rtc-all.
import { W, H } from './tide-rules.js';
import { CW, CH, N } from './tide-sim.js';
const TILE = 8, TW = CW / TILE, TH = CH / TILE, EACH = 10, TAU = Math.PI * 2;
export const stampOf = (at) => { let h = 7; for (const c of String(at)) h = (h * 31 + c.charCodeAt(0)) & 255; return h; };

/* ---------- where everybody is ---------- */
const one = (v, o, p) => { const x = Math.round(p.x / W * 65535), y = Math.round(p.y / H * 65535), dir = ((p.dir / TAU) % 1 + 1) % 1, aim = p.aim === null || p.aim === undefined || p.dead > 0 ? 0 : 1 + Math.round(((p.aim / TAU) % 1 + 1) % 1 * 254); v.set([x >> 8, x & 255, y >> 8, y & 255, Math.round(dir * 255), aim, Math.max(0, Math.round(p.hp)), (p.dead > 0 ? Math.min(7, Math.ceil(p.dead)) : 0) | (p.safe > 0 ? 8 : 0) | (p.big > 0 ? 16 : 0) | (p.away ? 32 : 0) | (p.kit & 3) << 6, Math.round(p.ink), Math.round(p.wave)], o); };
const back = (v, o) => ({ x: (v[o] << 8 | v[o + 1]) / 65535 * W, y: (v[o + 2] << 8 | v[o + 3]) / 65535 * H, dir: v[o + 4] / 255 * TAU, aim: v[o + 5] ? (v[o + 5] - 1) / 254 * TAU : null, hp: v[o + 6], dead: v[o + 7] & 7, safe: v[o + 7] & 8 ? 1 : 0, big: v[o + 7] & 16 ? 1 : 0, away: !!(v[o + 7] & 32), kit: v[o + 7] >> 6, ink: v[o + 8], wave: v[o + 9] });
// who = [[id, team], ...], the order everybody goes in. crew = its number, because it changes when somebody comes in.
export function packAll(sim, who, stamp, crew, t, from = 0, to = who.length) {
  const v = new Uint8Array(12 + (to - from) * EACH), s = sim.share(), d = sim.drops[0], ms = Math.max(0, Math.round(t * 100)); v.set([1, stamp, crew & 255, ms >> 8, ms & 255, Math.round(s[0] * 250), Math.round(s[1] * 250), d ? 1 : 0, d ? Math.round(d.x) : 0, d ? Math.round(d.y) : 0, d ? Math.round(Math.max(0, d.wait) * 50) : 0, from]);
  for (let i = from; i < to; i++) { const p = sim.get(who[i][0]); if (p) one(v, 12 + (i - from) * EACH, p); } return v;
}
export function readAll(v) { const L = []; for (let o = 12; o + EACH <= v.length; o += EACH) L.push(back(v, o)); return { stamp: v[1], crew: v[2], t: (v[3] << 8 | v[4]) / 100, share: [v[5] / 250, v[6] / 250], drop: v[7] ? { x: v[8], y: v[9], wait: v[10] / 50 } : null, from: v[11], L }; }

/* ---------- the paint ---------- */
// Per cell: 0 bare, 1 the first team's, 2 the second's. A tile of one color is only its number.
export const cells = (sim, out = new Uint8Array(N)) => { const t = sim.tex; for (let i = 0, j = 0; i < N; i++, j += 4) out[i] = t[j] > 127 ? 1 : t[j + 1] > 127 ? 2 : 0; return out; };
export function packPaint(now, was, stamp) {
  const out = [was ? 2 : 3, stamp]; for (let k = 0; k < TW * TH; k++) {
    const x0 = k % TW * TILE, y0 = (k / TW | 0) * TILE; let news = !was, same = true; const first = now[y0 * CW + x0]; for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const i = (y0 + y) * CW + x0 + x; if (was && now[i] !== was[i]) news = true; if (now[i] !== first) same = false; } if (!news || (!was && same && !first)) continue;
    out.push(k >> 8 | (same ? first : 3) << 6, k & 255); if (!same) for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x += 4) { const i = (y0 + y) * CW + x0 + x; out.push(now[i] | now[i + 1] << 2 | now[i + 2] << 4 | now[i + 3] << 6); }
  } return out.length > 2 || !was ? new Uint8Array(out) : null;
}
export function readPaint(v, into) {
  if (v[0] === 3) into.fill(0); for (let o = 2; o < v.length;) { const k = (v[o] & 63) << 8 | v[o + 1], kind = v[o] >> 6, x0 = k % TW * TILE, y0 = (k / TW | 0) * TILE; o += 2; for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x += 4) { const i = (y0 + y) * CW + x0 + x, b = kind < 3 ? kind * 85 : v[o++]; into[i] = b & 3; into[i + 1] = b >> 2 & 3; into[i + 2] = b >> 4 & 3; into[i + 3] = b >> 6; } }
}
// For the database: one line of the floor at a time, two cells high and two wide, as "how many, which color". A line that says too much leaves out its smallest bits.
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', LINE = CW / 2; export const LINES = CH / 2;
export function packLine(now, y) {
  const R = []; for (let x = 0; x < LINE; x++) { const c = now[y * 2 * CW + x * 2]; if (R.length && R[R.length - 1][1] === c) R[R.length - 1][0]++; else R.push([1, c]); }
  while (R.length > 38) { let k = 1; for (let i = 1; i < R.length - 1; i++) if (R[i][0] < R[k][0]) k = i; const [n] = R.splice(k, 1)[0]; R[k - 1][0] += n; if (R[k] && R[k][1] === R[k - 1][1]) R[k - 1][0] += R.splice(k, 1)[0][0]; }
  return R.map(([n, c]) => ABC[n >> 4 | c << 4] + ABC[n & 15]).join('');
}
export function readLine(s, y, into) { for (let i = 0, x = 0; i + 1 < s.length; i += 2) { const a = ABC.indexOf(s[i]), n = (a & 15) << 4 | ABC.indexOf(s[i + 1]), c = a >> 4; for (let k = 0; k < n && x < LINE; k++, x++) [0, 1, CW, CW + 1].forEach((d) => { into[y * 2 * CW + x * 2 + d] = c; }); } }
export const toText = (v) => btoa(String.fromCharCode(...v)), fromText = (s) => { try { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); } catch { return new Uint8Array(0); } };

/* ---------- what happened ---------- */
// As text: the kind, who (by number), by whom, the team, where, and one more number.
const KINDS = { splat: 's', hit: 'h', wave: 'w', flip: 'f', wipe: 'x', big: 'b', back: 'k', drop: 'd' }, FROM = Object.fromEntries(Object.entries(KINDS).map(([a, b]) => [b, a]));
export const packNews = (L, who) => { const at = (id) => { const i = who.findIndex((w) => w[0] === id); return i < 0 ? '' : i; }; return L.filter((e) => KINDS[e.k]).map((e) => [KINDS[e.k], at(e.id), at(e.by), e.team === undefined ? '' : e.team, Math.round(e.x || 0), Math.round(e.y || 0), e.k === 'wave' ? Math.round(((e.a / TAU) % 1 + 1) % 1 * 255) : e.k === 'flip' ? Math.round(e.n * 1000) : ''].join()); };
export const readNews = (s, who) => String(s).split(';').filter(Boolean).map((t) => { const [k, id, by, team, x, y, n] = t.split(','), w = (i) => (i === '' || !who[i] ? '' : who[i][0]); return { k: FROM[k], id: w(id), by: w(by), team: team === '' ? undefined : +team, x: +x, y: +y, a: k === 'w' ? n / 255 * TAU : 0, n: k === 'f' ? n / 1000 : 0 }; }).filter((e) => e.k);

/* ---------- the phone that leads ---------- */
// link = answerPhones(). relay(pieces) writes under ans/rtc-all, wipe() clears it. slowly(pid) = has this phone no straight line?
export function makeCast({ sim, who, stamp, link, relay }) {
  let crew = 0, L = who, sent = null, at = { all: 0, paint: 0, slow: 0, lines: 0 }, news = [], seq = 0; const lines = [], now = new Uint8Array(N);
  return {
    crew(list, n) { L = list; crew = n; },
    // A phone that just opened its picture wants the whole floor. It gets what the others have, so the next changes fit.
    all(pid) { if (!sent) sent = cells(sim); link.give(pid, packPaint(sent, null, stamp), true); },
    news(E) { if (E.length) news.push(...packNews(E, L)); },
    tick(ms, t, pids) {
      const far = pids.filter((p) => !link.up(p)), near = pids.filter((p) => link.up(p));
      if (news.length) { const T = []; news.forEach((n) => { if (T.length && T[T.length - 1].length + n.length < 72) T[T.length - 1] += `;${n}`; else T.push(n); }); near.forEach((p) => link.give(p, `E${stamp}|${news.join(';')}`, true)); if (far.length) { const o = {}; T.forEach((text) => { seq++; o[`e${seq % 12}`] = { tk: `${stamp}.${seq}`, text }; }); relay(o); } news = []; }
      if (near.length && ms - at.all > 48) { at.all = ms; const v = packAll(sim, L, stamp, crew, t); near.forEach((p) => link.give(p, v, false)); }
      if (ms - at.paint > 95) { at.paint = ms; cells(sim, now); if (!sent) sent = now.slice(); else { const v = packPaint(now, sent, stamp); if (v) { sent.set(now); near.forEach((p) => link.give(p, v, true)); } } }
      if (far.length && ms - at.slow > 190) { at.slow = ms; const o = {}; for (let i = 0; i < L.length; i += 4) o[`s${i / 4}`] = { tk: `${stamp}`, text: toText(packAll(sim, L, stamp, crew, t, i, Math.min(L.length, i + 4))) }; if (ms - at.lines > 380) { at.lines = ms; for (let y = 0; y < LINES; y++) { const text = packLine(now, y); if (lines[y] !== text) { lines[y] = text; o[`y${y}`] = { tk: `${stamp}`, text }; } } } relay(o); }
    }
  };
}
