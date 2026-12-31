// Everybody is a bobblehead, like in the other games: their own head, cut out of their selfie on their own phone (gameshow/cut.js), on a small drawn
// body in the shirt of their generation (gameshow/bobble.js). Without a selfie it's a drawn head under a cap with their letter.
import { makeBobbles, liveStep } from '../gameshow/bobble.js';
import { cutPhoto, getReady, outlineIn } from '../gameshow/cut.js';
import { GENS } from './content.js';
import { shrink, picture, turnOf } from './photo.js';
const NETS = '../gameshow/cut/', MAX = 19500, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const urls = {}, letters = {}, gens = {};
export const letterOf = (name) => ([...String(name || '')].find((c) => /[\p{L}\p{N}]/u.test(c)) || '★').toUpperCase();
export const shirt = (g) => (GENS[g] ? GENS[g].deep : '#5B7C94');

const ready = new Set(); // whoever wants to know when a head has changed (a canvas looks by itself)
export const onHead = (f) => ready.add(f);
let turning = false;
// The dance and the walk are drawn again in every frame, for as long as somebody on the page does them.
function turn() { const L = document.getElementsByClassName('bobf-live'); if (!L.length) { turning = false; return; } const t = performance.now() / 1000; for (const e of L) liveStep(e, t + e.dataset.n * .007); requestAnimationFrame(turn); }
export const bobs = makeBobbles({ url: (p) => urls[p] || '', letter: (p) => letters[p] || '★', changed: (p) => { redraw(p); ready.forEach((f) => f(p)); }, live: () => { if (!turning && !still) { turning = true; requestAnimationFrame(turn); } } });
// Who this is: their name, their generation and their selfie (a data address, or nothing).
export function know(p, name, gen, d) { letters[p] = letterOf(name); gens[p] = gen; if (d !== undefined && urls[p] !== d) urls[p] = d; }

// What goes inside [data-face]: the head alone, or the whole person with a pose ('move' is one of nine that's theirs).
const inner = (p, pose) => (pose ? bobs.svg(p, { pose, shirt: shirt(gens[p]) }) : `<img src="${urls[p] ? bobs.src(p) : bobs.face(p, shirt(gens[p]))}" alt=""${bobs.waiting(p) ? ' style="opacity:0"' : ''}>`);
export const inside = (p, pose = '') => inner(p, pose);
export function redraw(p) { document.querySelectorAll('[data-face]').forEach((e) => { if (e.dataset.face === p) e.innerHTML = inner(p, e.dataset.pose || ''); }); }

// A photo from the camera: the head is cut out right here, and the photo itself never leaves the phone. Without a face in it, or when it takes far too long, it's the plain photo, and that becomes an oval.
export const warmUp = () => { getReady(NETS).catch(() => {}); };
export async function takeHead(file) {
  const src = URL.createObjectURL(file);
  try {
    const img = await picture(src), got = await Promise.race([cutPhoto(img, await turnOf(file).catch(() => 1), MAX, NETS), new Promise((ok) => setTimeout(ok, 40000))]); if (got && got.d) return { d: got.d, cut: true };
  } catch (e) { console.warn('Not cut out', e); } finally { URL.revokeObjectURL(src); }
  return { d: await shrink(file), cut: false };
}
export const isCut = (d) => !!outlineIn(d);
