// A kitchen on its way to a phone, as a short text: everything in it, every time, so a lost one doesn't matter. The leader's device packs, the phone unpacks.
import { FOOD, COOKED, DISH, TROUBLE } from './simmer-rules.js';
const CODES = Object.keys(FOOD).flatMap((f) => (FOOD[f].chop ? [f, `${f}.`] : [f])).concat(Object.keys(COOKED)), CH = 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOQRSTUVWYZ!*$', DISHES = Object.keys(DISH), HARM = Object.keys(TROUBLE);
if (CODES.length > CH.length) throw new Error('Too many foods for one letter each');
export const EVENTS = ['take', 'put', 'plate', 'plop', 'bin', 'smash', 'throw', 'catch', 'order', 'serve', 'send', 'lost', 'back', 'done', 'warn', 'fire', 'out', 'chop', 'cut', 'wash', 'clean', 'scrape', 'slide', 'wave', 'horn', 'bump', 'trouble', 'trap', 'steal', 'shoo', 'mad'];
const ch = (c) => CH[CODES.indexOf(c)] || '', un = (x) => CODES[CH.indexOf(x)], item = (c) => (!c ? '' : c === 'x' ? 'X' : c.startsWith('p:') ? `P${c.slice(2).split(',').filter(Boolean).map(ch).join('')}` : ch(c)), back = (t) => (!t ? '' : t === 'X' ? 'x' : t[0] === 'P' ? `p:${[...t.slice(1)].map(un).join()}` : un(t));
const n36 = (n) => Math.max(0, Math.round(n)).toString(36), i36 = (t) => (t ? parseInt(t, 36) || 0 : 0), xy = (v) => n36((v + 6) * 50), yx = (t) => i36(t) / 50 - 6, pc = (v) => n36(v * 100), cp = (t) => i36(t) / 100;
const dir = (d) => n36((((d / (Math.PI * 2)) % 1) + 1) % 1 * 100);
// E = what just happened, each with a number of its own, so a phone never plays the same one twice.
export function pack(s, E = []) {
  return [
    ['k', n36(s.t * 100), pc(s.gx), pc(s.gy), n36((s.sway + 5) * 100), s.ride ? `${xy(s.ride[0])}_${xy(s.ride[1])}_${s.ride[2] > 0 ? 1 : 0}` : '', s.horn, s.trouble ? HARM.indexOf(s.trouble) + 1 : 0, n36(s.tips), n36(s.served), n36(s.streak), s.cat ? `${xy(s.cat[0])}_${xy(s.cat[1])}_${s.cat[2] > 0 ? 1 : 0}_${ch(s.cat[3])}` : ''].join(','),
    s.orders.map((o) => [n36(o.id), n36(DISHES.indexOf(o.d)), pc(o.f)].join('_')).join(','),
    s.P.map((p) => [p.id, xy(p.x), xy(p.y), dir(p.dir), item(p.held), p.work, p.down + p.spray * 2 + p.away * 4, n36(p.verb), n36(p.aim + 1), n36(p.tip + 1)].join('_')).join(','),
    s.S.map((o, i) => { const L = (o.L || []).map(ch).join(''); if (!o.item && !L && !o.fire && !o.prog && !o.n && !o.burnt) return ''; const v = [item(o.item), o.n ? n36(o.n) : '', o.prog ? pc(o.prog) : '', o.fire ? pc(o.fire) : '', L, o.cook ? pc(o.cook) : '', o.over ? pc(o.over) : '', o.burnt || '']; while (v.length && !v[v.length - 1]) v.pop(); return `${n36(i)}_${v.join('_')}`; }).filter(Boolean).join(','),
    s.floor.map((f) => [ch(f[0]), xy(f[1]), xy(f[2])].join('_')).join(','), s.air.map((f) => [ch(f[0]), xy(f[1]), xy(f[2]), pc(Math.max(0, f[3]))].join('_')).join(','),
    E.map((e) => [n36(e.no), n36(EVENTS.indexOf(e.k)), xy(e.x), xy(e.y), e.n ? n36(e.n) : '', e.id || '', e.t || ''].join('_')).join(',')
  ].join('|');
}
// many = how many stations this kitchen has.
export function unpack(text, many) {
  const [a, o, p, st, fl, ai, ev] = String(text).split('|'), list = (t) => (t ? t.split(',').map((x) => x.split('_')) : []), A = a.split(','); if (A[0] !== 'k' || ev === undefined) return null; const r = A[5] ? A[5].split('_') : null, c = A[11] ? A[11].split('_') : null;
  const S = Array.from({ length: many }, () => ({ item: '', L: [], cook: 0, over: 0, burnt: 0, fire: 0, prog: 0, n: 0 })); list(st).forEach((v) => { const s = S[i36(v[0])]; if (!s) return; s.item = back(v[1]); s.n = i36(v[2]); s.prog = cp(v[3]); s.fire = cp(v[4]); s.L = [...(v[5] || '')].map(un); s.cook = cp(v[6]); s.over = cp(v[7]); s.burnt = +v[8] || 0; });
  return {
    t: i36(A[1]) / 100, gx: cp(A[2]), gy: cp(A[3]), sway: i36(A[4]) / 100 - 5, ride: r && [yx(r[0]), yx(r[1]), +r[2] ? 1 : -1], horn: +A[6], trouble: HARM[A[7] - 1] || '', tips: i36(A[8]), served: i36(A[9]), streak: i36(A[10]), cat: c && [yx(c[0]), yx(c[1]), +c[2] ? 1 : -1, c[3] ? un(c[3]) : ''], orders: list(o).map((v) => ({ id: i36(v[0]), d: DISHES[i36(v[1])], f: cp(v[2]) })),
    P: list(p).map((v) => ({ id: v[0], x: yx(v[1]), y: yx(v[2]), dir: i36(v[3]) / 100 * Math.PI * 2, held: back(v[4]), work: +v[5], down: v[6] & 1, spray: (v[6] >> 1) & 1, away: (v[6] >> 2) & 1, verb: i36(v[7]), aim: i36(v[8]) - 1, tip: i36(v[9]) - 1 })), S,
    floor: list(fl).map((v) => [un(v[0]), yx(v[1]), yx(v[2])]), air: list(ai).map((v) => [un(v[0]), yx(v[1]), yx(v[2]), cp(v[3])]), ev: list(ev).map((v) => ({ no: i36(v[0]), k: EVENTS[i36(v[1])], x: yx(v[2]), y: yx(v[3]), n: i36(v[4]), id: v[5], t: v[6] }))
  };
}

/* ---------- on the way ---------- */
// Which round a message belongs to, so the last words of the round before don't get in.
export const stampOf = (at) => { let h = 7; for (const c of String(at)) h = (h * 31 + c.charCodeAt(0)) % 46655; return h.toString(36); };
// Through the database a message goes in pieces of 76 characters: tk = its number and how many there are.
let nth = 0; export const pieces = (text) => { const L = text.match(/[\s\S]{1,76}/g) || [], o = {}; nth++; L.forEach((t, i) => { o[`s${i}`] = { tk: `${nth}.${L.length}`, text: t }; }); return o; };
export function glue(v) { const [no, n] = String(((v || {}).s0 || {}).tk || '').split('.'); if (!(n > 0 && n < 60)) return ''; let t = ''; for (let i = 0; i < n; i++) { const p = v[`s${i}`]; if (!p || p.tk !== `${no}.${n}`) return ''; t += p.text; } return t; }
// With a big screen a phone only hears what its button does now, and what its cook is holding.
export const packMine = (p, say = '') => `V${p.verb},${p.work ? 1 : 0},${p.down > 0 ? 1 : 0},${!p.held ? '' : p.held.k === 'f' ? ch(p.held.c) : p.held.k === 'x' ? 'X' : `P${p.held.L.map(ch).join('')}`},${say}`;
export const readMine = (t) => { const [v, w, d, h, say = ''] = String(t).slice(1).split(','); return { verb: +v || 0, work: +w, down: +d, held: back(h), say }; };
