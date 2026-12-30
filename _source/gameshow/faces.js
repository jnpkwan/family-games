// Selfies. They live at pics/<player> in the group's room, away from scores and names, so each phone downloads each
// photo once and score updates never resend them. "New game" deletes them, and so do two hours without activity (room.js).
// They're never written to a file or to this repo.
import { esc } from './common.js';
import { cutPhoto, outlineIn, shirtIn, dye, moveIn, teach } from './cut.js';
import { makeBobbles, liveStep, SHIRTS, MOVES } from './bobble.js';

const PATH = 'pics', MAX = 19500; // the database refuses anything over 20,000 characters
const urls = {}, seen = {}; // player -> picture on this device, player -> the text it came from
// Everybody is a bobblehead (bobble.js): the head cut out of their selfie, or without one a drawn face under a cap with their letter.
// No player at all: a letter or a sign. pose = the whole person and not only the head, in a shirt of that color.
const inside = (pid, a, pose, shirt) => (!pid ? esc(a) : pose ? bobs.svg(pid, { pose, shirt }) : `<img src="${shirt ? bobs.face(pid, shirt) : bobs.src(pid)}" alt=""${bobs.waiting(pid) ? ' style="opacity:0"' : ''}>`);
export const initial = (name) => ([...String(name)].find((c) => /[\p{L}\p{N}]/u.test(c)) || '🎉').toUpperCase();

// A player: only the head, or with a pose the whole bobblehead (stand, cheer, trophy, sulk … see figure() in bobble.js). A photo that arrives later slips into every one already on screen.
// While two teams play, everybody can wear their team's color wherever they show up: dress((pid) => a color, or '' for their own).
let worn = () => ''; export const dress = (f) => { worn = f; };
export const av = (p, pose = '', color = '') => { const shirt = color || (p && p.pid && worn(p.pid)) || ''; return `<span class="av${pose ? ' full' : ''}" data-f="${esc((p && p.pid) || '')}" data-e="${esc((p && p.av) || '🎉')}" data-b="${pose}" data-c="${shirt}">${inside(p && p.pid, (p && p.av) || '🎉', pose, shirt || undefined)}</span>`; };
const redraw = (pid) => document.querySelectorAll('.av').forEach((e) => { if (e.dataset.f === pid) e.innerHTML = inside(pid, e.dataset.e, e.dataset.b, e.dataset.c || undefined); });
export const hasFace = (pid) => !!urls[pid];
export const faceURL = (pid) => urls[pid] || ''; // for a canvas (Tide)
// So av() can tell whose player record it has, and a bobblehead without a photo knows its letter.
const letters = {};
export function tag(players) { Object.entries(players).forEach(([pid, p]) => { if (p && typeof p === 'object') letters[pid] = /^[\p{L}\p{N}]/u.test(p.av || '') ? p.av : initial(p.name || ''); if (p && typeof p === 'object') Object.defineProperty(p, 'pid', { value: pid, configurable: true }); }); return players; }

// Every player as a bobblehead: bobs.draw(canvas context, player, x, y of the feet, height, { t, pose, shirt, dir, vx … }) and bobs.svg(player, { pose, shirt }) for pages. See bobble.js.
let mine = '', turning = false, quiet = 0, odd = false;
export const bobs = makeBobbles({ url: faceURL, letter: (pid) => (letters[pid] && letters[pid] !== '🎉' ? letters[pid] : '★'), changed: (pid) => redraw(pid), twin: (pid) => (pid === '@me' && mine) || pid, live: () => { if (!turning && !still()) { turning = true; quiet = 0; requestAnimationFrame(turn); } } });

// The cut-out head of somebody with a photo, for a canvas (Simmer, Tide): { c, size, x, y, top, skin }, see makeHead(). Null without one, or while it loads.
export const cutOut = (pid) => (urls[pid] && !bobs.waiting(pid) ? bobs.head(pid) : null);

// Somebody who isn't in the game yet, with the photo they just took.
export function preview(d, name, pid) { mine = pid; urls['@me'] = d; letters['@me'] = initial(name); return av({ pid: '@me', av: letters['@me'] }, 'move'); }

// Another shirt, or another move. d = the selfie, pid = who it is on this screen. Gives the selfie with the next one in it, and shows it right away.
// Until it's saved (saveFace), what the room still has doesn't change them back.
const ahead = {};
function next(d, pid, k, L, now, put, key) { const n = ((k < 0 ? L.indexOf(now(pid)) : k) + 1) % L.length, to = put(d, n), what = { [key]: L[n] }; bobs.src(pid); if (pid === '@me') { urls['@me'] = to; bobs.wear(pid, what); } else { ahead[pid] = to; show(pid, to, what); } return to; }
export const nextShirt = (d, pid) => next(d, pid, shirtIn(d), SHIRTS, bobs.teeOf, dye, 'tee');
export const nextMove = (d, pid) => next(d, pid, moveIn(d), MOVES, bobs.moveOf, teach, 'move');
// The same shirt and move on another photo of them.
export const sameLook = (d, was) => { if (!d || !was) return d; const k = shirtIn(was), m = moveIn(was); if (k >= 0) d = dye(d, k); return m >= 0 ? teach(d, m) : d; };

// The same move at the same moment on every screen: how far along it is comes from the clock of the room, and from who it is, so two people with the same move don't do it together.
let clock = () => Date.now();
const FIG = '.bobf[data-n] :is(.bobf-b,.bobf-h,.bobf-l)';
function inStep(e) { if (!e.getAnimations) return; const f = e.closest('.bobf'), to = clock() % 3600000 + f.dataset.n * 7; e.getAnimations().forEach((a) => { if (/^bb/.test(a.animationName || '') && a.playState === 'running' && Math.abs(a.currentTime - to) > 60) a.currentTime = to; }); }
// The dance and the walk (LIVE in bobble.js), for as long as somebody on this page does them.
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
function turn() { const L = document.getElementsByClassName('bobf-live'), t = clock() % 3600000; if (L.length) quiet = 0; else if (++quiet > 120) { turning = false; return; } odd = !odd; let i = 0; for (const e of L) if (L.length < 3 || (i++ % 2 === 0) === odd) liveStep(e, (t + e.dataset.n * 7) / 1000); requestAnimationFrame(turn); } // three or more take turns: half of them in every frame
if (typeof document !== 'undefined') { document.addEventListener('animationstart', (e) => { if (e.target.matches && e.target.matches(FIG)) inStep(e.target); }); setInterval(() => { if (!document.hidden) document.querySelectorAll(FIG).forEach(inStep); }, 3000); }

function show(pid, d, what) {
  if (ahead[pid]) d = ahead[pid];
  if (seen[pid] === d) return; seen[pid] = d;
  if (urls[pid]) { const old = urls[pid]; setTimeout(() => URL.revokeObjectURL(old), 5000); delete urls[pid]; }
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(d || '');
  if (m) { try { const b = atob(m[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); urls[pid] = URL.createObjectURL(new Blob([a], { type: 'image/jpeg' })); } catch { /* the initial stays */ } }
  if (what) bobs.wear(pid, what); else redraw(pid);
}
export function watchFaces(net, changed) {
  clock = net.now;
  net.on(PATH, (v) => { const all = v || {}; new Set([...Object.keys(all), ...Object.keys(seen)]).forEach((pid) => show(pid, all[pid] && typeof all[pid].d === 'string' ? all[pid].d : '')); if (changed) changed(); });
}
export const saveFace = (net, pid, d) => { delete ahead[pid]; return net.set(`${PATH}/${pid}`, { d }); };
export const dropFace = (net, pid) => net.remove(`${PATH}/${pid}`);

/* ---------- taking one ---------- */
// Older browsers draw a photo the way the camera was held. Read which way is up from the file itself.
async function turnOf(file) {
  if (window.CSS && CSS.supports && CSS.supports('image-orientation', 'from-image')) return 1; // the browser does it
  const v = new DataView(await new Response(file.slice(0, 131072)).arrayBuffer()); let i = 2;
  if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return 1;
  while (i + 4 < v.byteLength) {
    const mark = v.getUint16(i), len = v.getUint16(i + 2);
    if (mark === 0xFFE1 && v.getUint32(i + 4) === 0x45786966) {
      const t = i + 10, le = v.getUint16(t) === 0x4949, dir = t + v.getUint32(t + 4, le);
      for (let n = v.getUint16(dir, le), k = 0; k < n; k++) if (v.getUint16(dir + 2 + k * 12, le) === 0x0112) return v.getUint16(dir + 10 + k * 12, le);
      return 1;
    }
    if ((mark & 0xFF00) !== 0xFF00) return 1; i += 2 + len;
  }
  return 1;
}
// A camera photo of any size -> a small square picture, about 14 KB.
export async function shrink(file) {
  const src = URL.createObjectURL(file);
  try {
    const img = await new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; setTimeout(no, 15000); i.src = src; });
    const turn = await turnOf(file).catch(() => 1), w = img.naturalWidth, h = img.naturalHeight, s = Math.min(w, h); if (!s) throw new Error('empty');
    for (const [size, q] of [[320, .72], [320, .55], [256, .6], [256, .42], [200, .5], [160, .4]]) {
      const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
      x.translate(size / 2, size / 2); x.rotate({ 3: Math.PI, 6: Math.PI / 2, 8: -Math.PI / 2 }[turn] || 0);
      // Faces sit a little above the middle of a tall photo.
      const lift = turn === 1 && h > w ? (h - s) * .4 : (h - s) / 2;
      x.drawImage(img, (w - s) / 2, lift, s, s, -size / 2, -size / 2, size, size);
      const d = c.toDataURL('image/jpeg', q); if (d.length > 1000 && d.length <= MAX) return d;
    }
    throw new Error('too big');
  } finally { URL.revokeObjectURL(src); }
}
// The same, but the head is cut out too (cut.js), and its outline goes along inside the picture. where = the folder with the nets.
// Gives { d, cut }: cut is false when no face was found, and then d is the plain square.
export async function takeHead(file, where) {
  const src = URL.createObjectURL(file);
  try {
    const img = await new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; setTimeout(no, 15000); i.src = src; }), got = await cutPhoto(img, await turnOf(file).catch(() => 1), MAX, where);
    if (got) return { d: got.d, cut: true };
  } catch (e) { console.warn('Not cut out', e); } finally { URL.revokeObjectURL(src); }
  return { d: await shrink(file), cut: false };
}
// An older selfie, cut out now. Gives the new picture, '' when there's nothing to do (it's cut already, or there's no face in it), or null when it couldn't try.
export async function recut(d, where) {
  if (outlineIn(d)) return '';
  try { const img = await new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = d; }), got = await cutPhoto(img, 1, MAX, where); return got ? sameLook(got.d, d) : ''; } catch (e) { console.warn('Not cut out', e); return null; }
}
