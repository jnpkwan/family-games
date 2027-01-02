// What's going on in a round, as text and back again, so a big screen that was reloaded in the middle of it goes on from there (big.js, keeps). It keeps everything that's plain data: objects that point at each other still do,
// also in a circle, and Infinity stays Infinity. Functions and pictures are left out, so a game gets those from itself. Numbers are rounded to five places.
const NOT = -1, NUL = -2, NAN = -3, INF = -4, MIN = -5, plain = (x) => { const p = Object.getPrototypeOf(x); return p === null || p === Object.prototype; };
export function pack(v) {
  const out = [], seen = new Map();
  const put = (x) => {
    if (x === undefined || typeof x === 'function' || typeof x === 'symbol') return NOT; if (x === null) return NUL; if (x !== x) return NAN; if (x === Infinity) return INF; if (x === -Infinity) return MIN;
    if (typeof x === 'number') x = Math.round(x * 1e5) / 1e5; if (seen.has(x)) return seen.get(x); const list = Array.isArray(x); if (typeof x === 'object' && !list && !plain(x)) return NOT; const i = out.length; seen.set(x, i); out.push(0);
    if (list) out[i] = [...x].map(put); else if (typeof x === 'object') { const o = {}; Object.keys(x).forEach((k) => { const n = put(x[k]); if (n !== NOT || (x[k] === undefined)) o[k] = n; }); out[i] = o; } else out[i] = x; return i;
  };
  return { at: put(v), all: out };
}
export function unpack({ at, all }) {
  const made = new Map(), ODD = { [NOT]: undefined, [NUL]: null, [NAN]: NaN, [INF]: Infinity, [MIN]: -Infinity };
  const get = (i) => { if (i < 0) return ODD[i]; if (made.has(i)) return made.get(i); const x = all[i]; if (x === null || typeof x !== 'object') { made.set(i, x); return x; } const o = Array.isArray(x) ? [] : {}; made.set(i, o); if (Array.isArray(x)) x.forEach((n) => o.push(get(n))); else Object.keys(x).forEach((k) => { o[k] = get(x[k]); }); return o; };
  return get(at);
}
