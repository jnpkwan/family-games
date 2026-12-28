// The three pictures, ready to draw: what's in them, in the right order and the right colors.
import { dress, toned } from './kit.js';
import { beach } from './beach.js';
import { store } from './store.js';
import { city } from './city.js';
export const SCENES = {};
// Each picture is this much of its drawing: from x and y, so wide and so high. Every map is about half as big again as the one before,
// with the same 10 Cokes, so it gets harder little by little. All are 6 to 5, like the small ones on the page.
const done = (make, frame) => () => {
  const { K, land, w, over = [] } = make(); K.L.sort((a, b) => a.z - b.z); const own = K.L.filter((it) => it.own).map((it) => [it, it.a]); dress(w, K.L); own.forEach(([it, a]) => { it.a = a; });
  const draw = (it) => (it.a ? `<g transform="translate(${it.x} ${it.y}) scale(${(it.f * it.s).toFixed(3)} ${it.s.toFixed(3)})">${it.a}</g>` : '');
  return { K, frame, size: frame.slice(2), cokes: K.cokes, fakes: K.fakes, layers: (skip) => [[land], [K.L.filter((it) => !skip(it)).map(draw).join('')], ...over] };
};
SCENES.beach = done(beach, [300, 500, 1200, 1000]);
SCENES.pool = done(() => beach(true), [1830, 1050, 600, 500]); // only for practice
SCENES.store = done(store, [830, 335, 1500, 1250]);
SCENES.city = done(city, [100, 250, 1800, 1500]);
