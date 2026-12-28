// Shade's boards for this game: the shared ones (gameshow/shade-rules.js), which stay as they are, and from the fifth tile on a bit harder every time.
// More tiles, and the odd one differs less. The tile still glows after a while, so nobody can get stuck.
import { board, rng } from '../gameshow/shade-rules.js';
const LAST = { shade: .5, shape: .5, size: .56, tilt: .45, move: .5, fade: .5 }; // how much of the difference is left on the last board
export function race(seed, c, all, me, still) {
  const T = board(seed, Math.round(c * 29 / (all - 1)), me, still), hard = Math.max(0, (c - 3) / (all - 4)) ** .8, k = 1 - (1 - LAST[T.kind]) * hard;
  if (hard > .3) { T.side = Math.min(8, T.side + 1); T.odd = Math.floor(rng(seed + c * 7919 + T.odd * 104729)() * T.side * T.side); }
  const closer = (from, v) => from + (v - from) * k;
  if (T.kind === 'shade') T.other = closer(T.l, T.other); if (T.kind === 'shape') T.corner = closer(T.round, T.corner); if (T.kind === 'size') T.scale = closer(1, T.scale); if (T.kind === 'tilt') T.turn *= k; if (T.kind === 'move') T.way *= k; if (T.kind === 'fade') T.low = closer(1, T.low);
  return T;
}
