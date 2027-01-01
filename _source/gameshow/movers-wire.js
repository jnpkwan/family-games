// A house on its way to a phone, as a short text: everything in it, every time, so a lost one doesn't matter. The leader's device packs, the phone unpacks.
// What each thing is doesn't travel: both ends work it out from the round (stock in movers-rules.js).
import { IN, ATTIC, HELD, GIFT } from './movers-sim.js';
export { stampOf, pieces, glue } from './simmer-wire.js';
export const EVENTS = ['grab', 'squawk', 'ready', 'put', 'load', 'done', 'swish', 'catch', 'smash', 'bonk', 'throw', 'scrape', 'chute', 'land', 'horn', 'bump', 'gate', 'gong', 'honk', 'boo', 'steal', 'thud', 'creak', 'boing', 'hop', 'zap', 'growl', 'bark', 'hopon', 'toot', 'sneak', 'warn', 'rain', 'quake', 'snack', 'gift', 'yum', 'tsk', 'mine', 'hand', 'gulp', 'caught', 'turn', 'stare', 'fly', 'roll', 'splash', 'trunk', 'swell', 'glow', 'burn', 'shade', 'scoop', 'bubble', 'popped'];
const n36 = (n) => Math.max(0, Math.round(n)).toString(36), i36 = (t) => (t ? parseInt(t, 36) || 0 : 0), xy = (v) => n36((v + 6) * 50), yx = (t) => i36(t) / 50 - 6, pc = (v) => n36(v * 100), cp = (t) => i36(t) / 100, TAU = Math.PI * 2, dir = (d) => n36((((d / TAU) % 1) + 1) % 1 * 100), rid = (t) => i36(t) / 100 * TAU;
// E = what just happened, each with a number of its own, so a phone never plays the same one twice.
export function pack(s, E = []) {
  return [
    ['m', n36(s.t * 100), xy(s.tx), s.a + s.b * 2, n36((s.push + 5) * 100), s.horn, n36(s.packed), s.glass.map(n36).join('_'), s.ride ? `${xy(s.ride[0])}_${xy(s.ride[1])}_${s.ride[2] > 0 ? 1 : 0}` : '', s.ghosts.map((g) => [xy(g[0]), xy(g[1]), (g[2] > 0 ? 1 : 0) + g[3] * 2].join('_')).join('-'), s.boost ? 1 : '', s.plate ? s.plate.map(xy).join('_') : '', (s.x || []).map((v) => (v < 0 ? '' : n36(v * 100))).join('_')].join(','),
    s.P.map((p) => [p.id, xy(p.x), xy(p.y), dir(p.dir), n36(p.held + 1), n36(p.big + p.down * 2 + p.strain * 4 + p.toss * 8 + p.away * 16 + p.hop * 32 + (p.giant || 0) * 64), p.verb, n36(p.aim + 1), n36(p.tip + 1)].join('_')).join(','),
    s.I.map((o) => { if (o.st === IN) return `i${n36(o.slot)}`; if (o.st === ATTIC) return 'a'; if (o.st === GIFT) return 'g'; const v = [`${o.st}${xy(o.x)}`, xy(o.y), dir(o.a), o.z ? pc(o.z) : '', o.n ? n36(o.n) : '', o.need > 1 ? o.need : '', o.small ? 1 : '']; while (!v[v.length - 1]) v.pop(); return v.join('_'); }).join(','),
    E.map((e) => [n36(e.no), n36(EVENTS.indexOf(e.k)), xy(e.x), xy(e.y), e.n ? n36(e.n) : '', e.id || '', e.t ? n36(e.t) : ''].join('_')).join(',')
  ].join('|');
}
export function unpack(text) {
  const [a, p, o, ev] = String(text).split('|'), list = (t) => (t ? t.split(',').map((x) => x.split('_')) : []), A = a.split(','); if (A[0] !== 'm' || ev === undefined) return null; const r = A[8] ? A[8].split('_') : null;
  const I = o ? o.split(',').map((t) => { if (t[0] === 'i') return { st: IN, x: 0, y: 0, a: 0, z: 0, n: 0, need: 1, slot: i36(t.slice(1)) }; if (t[0] === 'a' || t[0] === 'g') return { st: t[0] === 'a' ? ATTIC : GIFT, x: 0, y: 0, a: 0, z: 0, n: 0, need: 1, slot: 0 }; const v = t.split('_'); return { st: +v[0][0], x: yx(v[0].slice(1)), y: yx(v[1]), a: rid(v[2]), z: cp(v[3]), n: i36(v[4]), need: +v[5] || 1, slot: 0, small: +v[6] || 0 }; }) : [];
  return {
    t: i36(A[1]) / 100, tx: yx(A[2]), a: A[3] & 1, b: (A[3] >> 1) & 1, push: i36(A[4]) / 100 - 5, horn: +A[5], packed: i36(A[6]), total: I.filter((o) => o.st !== GIFT).length, boost: +A[10] || 0, x: A[12] === undefined ? [] : A[12].split('_').map((v) => (v ? i36(v) / 100 : -1)), plate: A[11] ? A[11].split('_').map(yx) : null, glass: A[7] ? A[7].split('_').map(i36) : [], ride: r && [yx(r[0]), yx(r[1]), +r[2] ? 1 : -1], ghosts: A[9] ? A[9].split('-').map((g) => { const [x, y, q] = g.split('_'); return [yx(x), yx(y), q & 1 ? 1 : -1, q >> 1]; }) : [],
    P: list(p).map((v) => { const f = i36(v[5]); return { id: v[0], x: yx(v[1]), y: yx(v[2]), dir: rid(v[3]), held: i36(v[4]) - 1, big: f & 1, down: (f >> 1) & 1, strain: (f >> 2) & 1, toss: (f >> 3) & 1, away: (f >> 4) & 1, hop: (f >> 5) & 1, giant: (f >> 6) & 3, verb: +v[6] || 0, aim: i36(v[7]) - 1, tip: i36(v[8]) - 1 }; }), I,
    ev: list(ev).map((v) => ({ no: i36(v[0]), k: EVENTS[i36(v[1])], x: yx(v[2]), y: yx(v[3]), n: i36(v[4]), id: v[5], t: i36(v[6]) }))
  };
}
// With a big screen a phone only hears what its button does now, what its mover is holding, and what to do next.
export const packMine = (p, kind = '', say = '', slot = 0) => `V${p.verb},${p.big | p.down << 1 | p.strain << 2 | p.toss << 3 | (slot % 10) << 4},${kind},${say}`;
export const readMine = (t) => { const [v, f, held = '', ...say] = String(t).slice(1).split(','); return { verb: +v || 0, big: f & 1, down: (f >> 1) & 1, strain: (f >> 2) & 1, toss: (f >> 3) & 1, slot: (f >> 4) & 15, held, say: say.join(',') }; };
