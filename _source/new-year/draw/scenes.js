// The three pictures, ready to draw: what's in them, in the right order and the right colors.
import { dress, toned } from './kit.js';
import { beach } from './beach.js';
import { christmas } from './christmas.js';
import { store } from './store.js';
export const SCENES = {};
const done = (make) => () => {
  const { K, land, w, over = [] } = make(); K.L.sort((a, b) => a.z - b.z); const own = K.L.filter((it) => it.own).map((it) => [it, it.a]); dress(w, K.L); own.forEach(([it, a]) => { it.a = a; });
  const draw = (it) => (it.a ? `<g transform="translate(${it.x} ${it.y}) scale(${(it.f * it.s).toFixed(3)} ${it.s.toFixed(3)})">${it.a}</g>` : '');
  return { K, cokes: K.cokes, fakes: K.fakes, layers: (skip) => [[land], [K.L.filter((it) => !skip(it)).map(draw).join('')], ...over] };
};
SCENES.beach = done(beach);
SCENES.christmas = done(christmas);
SCENES.store = done(store);
