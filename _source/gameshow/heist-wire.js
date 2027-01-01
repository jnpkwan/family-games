// The mansion on its way to a phone, as a short text: everything in it, every time, so a lost one doesn't matter. The leader's device packs, the phone unpacks (heist-mirror.js).
// There are two of them. A thief gets everything. A guard's phone gets no more than the torches show, so nobody can find a thief by looking under the hood.
import { KINDS } from './heist-rules.js';
export { stampOf, pieces, glue } from './simmer-wire.js';
export const EVENTS = ['take', 'drop', 'bank', 'caught', 'free', 'out', 'round', 'dash', 'creak', 'glint', 'alarm', 'vent', 'pop', 'bark', 'spot', 'dazzle', 'near', 'hm', 'flat', 'flash', 'doors', 'vault', 'return', 'home', 'end', 'rocket', 'burst', 'open', 'shut', 'cut', 'back', 'spring', 'boo', 'dress', 'beep', 'growl', 'flame', 'hot', 'sale', 'yum', 'hug', 'laugh'];
const SECRET = ['take', 'out', 'round', 'vent', 'pop', 'dress'];
const n36 = (n) => Math.max(0, Math.round(n)).toString(36), i36 = (t) => (t ? parseInt(t, 36) || 0 : 0), xy = (v) => n36((v + 1) * 40), yx = (t) => i36(t) / 40 - 1, dir = (d) => n36((((d / (Math.PI * 2)) % 1) + 1) % 1 * 100), rid = (t) => i36(t) / 100 * Math.PI * 2;
const FLAGS = ['ghost', 'beam', 'flat', 'dash', 'glare', 'alarm', 'away', 'safe', 'wax', 'mask', 'out', 'rest', 'locked', 'sugar', 'hug'];
// dark = for a guard.
export function pack(n, E = [], dark = false) {
  return [['j', n36(n.t * 100), n36(n.cash), n36(n.flash * 20), n.over ? 1 : 0, n.open ? n36(n.open * 10) : ''].join(','),
    n.P.filter((p) => !dark || p.role === 'g' || p.jail > 0 || p.lit > 0 || p.wax || p.mask).map((p) => [p.id, p.role + p.team, xy(p.x), xy(p.y), dir(p.dir), n36(FLAGS.reduce((a, f, i) => a + (p[f] ? 1 << i : 0), 0)), n36(p.go * 9), n36(p.lit * 9), p.kind ? n36(KINDS.indexOf(p.kind) + 1) : '', p.jail ? n36(p.jail * 10) : '', n36(p.cool * 10), n36(p.batt * 30), p.feel || ''].join('_')).join(','),
    n.loot.filter((o) => o.st !== 1).map((o) => [n36(o.no), n36(KINDS.indexOf(o.k)), xy(o.x), xy(o.y), o.st || ''].join('_')).join(','), n.prints.slice(-70).map((q) => [xy(q[0]), xy(q[1]), dir(q[2]), n36(q[3] * 5)].join('_')).join(','), n.dogs.map((q) => [xy(q[0]), xy(q[1]), dir(q[2]), q[3] * 2 + q[4]].join('_')).join(','),
    E.filter((e) => !dark || !SECRET.includes(e.k)).map((e) => [n36(e.no), n36(EVENTS.indexOf(e.k)), xy(e.x), xy(e.y), e.n ? n36(e.n) : '', e.id || '', e.by || '', e.kind ? n36(KINDS.indexOf(e.kind) + 1) : ''].join('_')).join(',')].join('|');
}
export function unpack(text) {
  const [a, p, l, f, d, e] = String(text).split('|'), list = (t) => (t ? t.split(',').map((x) => x.split('_')) : []), A = a.split(','); if (A[0] !== 'j' || e === undefined) return null;
  return { t: i36(A[1]) / 100, cash: i36(A[2]), flash: i36(A[3]) / 20, over: A[4] === '1', open: i36(A[5]) / 10,
    P: list(p).map((v) => { const m = i36(v[5]), o = { id: v[0], role: v[1][0], team: +v[1][1], x: yx(v[2]), y: yx(v[3]), dir: rid(v[4]), go: i36(v[6]) / 9, lit: i36(v[7]) / 9, kind: v[8] ? KINDS[i36(v[8]) - 1] : '', jail: i36(v[9]) / 10, cool: i36(v[10]) / 10, batt: i36(v[11]) / 30, feel: +v[12] || 0 }; FLAGS.forEach((k, i) => { o[k] = (m >> i) & 1; }); return o; }),
    loot: list(l).map((v) => ({ no: i36(v[0]), k: KINDS[i36(v[1])], x: yx(v[2]), y: yx(v[3]), st: +v[4] || 0 })), prints: list(f).map((v) => [yx(v[0]), yx(v[1]), rid(v[2]), i36(v[3]) / 5]), dogs: list(d).map((v) => [yx(v[0]), yx(v[1]), rid(v[2]), v[3] >> 1, v[3] & 1]),
    ev: list(e).map((v) => ({ no: i36(v[0]), k: EVENTS[i36(v[1])], x: yx(v[2]), y: yx(v[3]), n: i36(v[4]), id: v[5], by: v[6], kind: v[7] ? KINDS[i36(v[7]) - 1] : '' })) };
}
// With a big screen a guard's phone only hears how its torch is doing, and whether somebody is near.
// out: 1 = a ghost blew it out, 2 = the power is cut.
export const packMine = (p, cut) => `V${Math.round(p.batt * 50)},${p.flat ? 1 : 0},${p.feel || 0},${p.caught || 0},${cut ? 2 : p.out ? 1 : 0}`;
export const readMine = (t) => { const [b, f, n, c, o] = String(t).slice(1).split(',').map(Number); return { batt: b / 50, flat: f, feel: n, caught: c, out: o || 0 }; };
// What a phone says: which way (in hundredths of a turn), how hard, is the button down, and how often it went down.
export const packPad = (p) => `${Math.round((((p.a / (Math.PI * 2)) % 1) + 1) % 1 * 200)},${Math.round(p.m * 20)},${p.on ? 1 : 0},${p.n},${p.ok ? 1 : 0}`;
export function readPad(t) { const v = String(t).split(',').map(Number); if (v.length < 5 || v.some((x) => !(x >= 0 && x < 1000))) return null; const a = v[0] / 200 * Math.PI * 2; return { x: Math.cos(a), y: Math.sin(a), m: Math.min(1, v[1] / 20), on: v[2] === 1, n: v[3], ok: v[4] === 1 }; }
