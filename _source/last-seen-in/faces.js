// Everybody's selfie, next to their name. They live in the room that Flight shares with Carat and Chorus (g/rooms/CODE/pics/PLAYER, see
// gameshow/faces.js), so nobody takes a second one. Each phone tells the game which player it is over there. Everybody is a bobblehead, like in the other games:
// the head cut out of the selfie, or without one a drawn face under a cap with the first letter of the name.
import { shared, stream } from './net.js';
import { makeBobbles, liveStep } from '../gameshow/bobble.js';
import { cutPhoto } from '../gameshow/cut.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window: gone after this page */ } };
const good = id => (/^[A-Za-z0-9-]{1,20}$/.test(id || '') ? id : ''), JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
/** Who this device is in Carat and Chorus, and the selfie it took there. */
export const MYSELF = good(get('gameshow-me')) || (() => { const id = 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''); set('gameshow-me', id); return id; })();
export const mySelfie = () => { const d = get('gameshow-face'); return JPEG.test(d) ? d : ''; };
export const playerIn = cmd => { try { return good(JSON.parse(cmd).find(t => t[1] === 'me')?.[2].p); } catch { return ''; } };

const urls = {}, came = {}, letters = {}, WHERE = '../gameshow/cut/';
const refresh = id => { for (const e of document.querySelectorAll('.pal')) if (e.dataset.b === id) e.innerHTML = inside(id, e.dataset.p); };
/* Whoever dances is drawn again in every frame (liveStep in bobble.js), for as long as somebody on this page does. */
let dancing = false, odd = false;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function dance() { if (!dancing && !calm.matches) { dancing = true; requestAnimationFrame(() => requestAnimationFrame(step)); } }
function step() {
  const all = document.getElementsByClassName('bobf-live'), t = Date.now() % 3600000; if (!all.length || calm.matches) { dancing = false; return; }
  odd = !odd; let i = 0; for (const e of all) if (all.length < 3 || (i++ % 2 === 0) === odd) liveStep(e, (t + e.dataset.n * 7) / 1000);      // three or more take turns: half of them in every frame
  requestAnimationFrame(step);
}
const bobs = makeBobbles({ live: dance, url: id => urls[id] || '', letter: id => letters[id] || '?', changed: id => refresh(id) });
const inside = (id, pose) => (pose ? bobs.svg(id, { pose }) : `<img src="${bobs.src(id)}" alt=""${bobs.waiting(id) ? ' style="opacity:0"' : ''}>`);
/** A player: the head, or with a pose the whole bobblehead (stand, cheer … see gameshow/bobble.js). Somebody without a player id goes by their name. */
export const pal = (id, name, pose = '') => {
  const k = good(id) || `~${name}`; letters[k] = ([...String(name)].find(c => /[\p{L}\p{N}]/u.test(c)) || '?').toUpperCase();
  return `<span class="pal${pose ? ' full' : ''}" data-b="${esc(k)}" data-p="${pose}" aria-hidden="true">${inside(k, pose)}</span>`;
};
/** The whole team in one row, the lead in front. folk is [[id, name, player]]. */
/** Who voted for this. */
export const voters = folk => `<span class="votes" role="img" aria-label="Votes: ${esc(folk.map(f => f[1]).join(', '))}">${folk.slice(0, 8).map(f => pal(f[2], f[1])).join('')}${folk.length > 8 ? `<i>+${folk.length - 8}</i>` : ''}</span>`;
export const crew = (folk, lead) => (folk.length > 1 ? `<div class="crew" role="img" aria-label="On the case: ${esc(folk.map(f => f[1]).join(', '))}">${[...folk].sort((a, b) => (b[0] === lead) - (a[0] === lead)).map(f => pal(f[2], f[1])).join('')}</div>` : '');
/** The picture at the end: the whole team in front of the bird, dancing when it's caught. */
const rowsOf = n => (n > 12 ? 3 : n > 6 ? 2 : 1);
/** How many stand in how many rows, for .end.team in bobble.css: the cage and the bird stand behind them. */
export const rowed = n => `--rows:${rowsOf(n)};--cols:${Math.ceil(n / rowsOf(n))}`;
export const photo = (folk, lead, won) => (folk.length > 1 ? `<div class="photo ${folk.length > 12 ? 'full' : ''}" role="img" aria-label="${esc(folk.map(f => f[1]).join(', '))}">${[...folk].sort((a, b) => (b[0] === lead) - (a[0] === lead)).map(f => `<span>${pal(f[2], f[1], won ? 'dance' : 'sulk')}<b>${esc(f[1])}</b></span>`).join('')}</div>` : '');
/** The lobby: everybody, with the names under their feet. */
export const wall = (folk, lead, none = '') => `<ul class="wall ${folk.length > 12 ? 'full' : folk.length > 6 ? 'many' : ''}">${folk.map(([id, n, p]) => `<li>${pal(p, n, id === lead ? 'cheer' : 'stand')}<b>${esc(n)}</b>${id === lead ? '<span>leads</span>' : ''}</li>`).join('') || `<li class="none">${none}</li>`}</ul>`;
/** The team card: the lead up front, everybody else in a grid with what they do. jobs is {id: text}, extra(id) adds a button. */
export const teamList = (folk, lead, jobs = {}, extra = () => '') => {
  const boss = folk.find(f => f[0] === lead), rest = folk.filter(f => f !== boss), job = id => (jobs[id] ? `<span>${esc(jobs[id])}</span>` : '');
  return `<div class="squad">${boss ? `<div class="boss">${pal(boss[2], boss[1], 'stand')}<p><b>${esc(boss[1])}</b><span>Lead detective</span>${job(lead)}</p>${extra(lead)}</div>` : ''}
    ${rest.length ? `<ul class="wall ${rest.length > 9 ? 'full' : 'many'}">${rest.map(([id, n, p]) => `<li>${pal(p, n, 'stand')}<b>${esc(n)}</b>${job(id)}${extra(id)}</li>`).join('')}</ul>` : ''}</div>`;
};

function show(id, d) {
  if (came[id] === d) return;
  came[id] = d;
  const old = urls[id]; delete urls[id];
  if (old) setTimeout(() => URL.revokeObjectURL(old), 5000);
  if (JPEG.test(d)) try { urls[id] = URL.createObjectURL(new Blob([Uint8Array.from(atob(d.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); } catch { /* the drawn face stays */ }
  refresh(id); // a photo that arrives later slips into every face already on screen
}
let stop = null, now = '';
/** Follow the selfies in a shared room, for as long as we are in it. */
export function gallery(code) {
  if (code === now) return;
  stop?.(); stop = null; now = code;
  if (code) stop = stream(shared(code, 'pics'), v => { for (const id of new Set([...Object.keys(came), ...Object.keys(v || {})])) if (good(id)) show(id, typeof v?.[id]?.d === 'string' ? v[id].d : ''); });
}
/** A new shared room does not know this phone yet, so it brings its selfie along. Somebody who is a player there already has one, or had it taken off. */
export async function bring(code, always) {
  const d = mySelfie();
  if (!d || !code) return;
  try {
    const known = async path => (await (await fetch(shared(code, path))).json()) !== null;
    if (!always && (await known(`players/${MYSELF}/name`) || await known(`pics/${MYSELF}/d`))) return;
    const r = await fetch(shared(code, `pics/${MYSELF}`), { method: 'PUT', body: JSON.stringify({ d }) });
    if (!r.ok) throw new Error(`Database said ${r.status}`);
  } catch (e) { console.warn('The selfie stayed behind', e); if (always) throw e; }
}
/** The phone's own camera, through a plain photo picker. done(problem) runs when the selfie is kept, or did not work. */
export function takeSelfie(done) {
  document.querySelector('#camera')?.remove();
  const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', id: 'camera', hidden: true });
  i.setAttribute('capture', 'user'); document.body.append(i);
  i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; try { set('gameshow-face', await cutOut(f) || await shrink(f)); done(''); } catch (e) { console.warn(e); done('That photo did not work. Try another.'); } };
  i.click();
}
// The head cut out, on this phone. Nothing when there's no face in it, and then the plain square will do.
async function cutOut(file) {
  const src = URL.createObjectURL(file);
  try { const img = await new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(new Error('Not a photo')); i.src = src; }); return (await cutPhoto(img, 1, 19500, WHERE))?.d || ''; } catch (e) { console.warn('Not cut out', e); return ''; } finally { URL.revokeObjectURL(src); }
}
// A camera photo of any size becomes a small square, about 14 KB. The database refuses anything over 20,000 characters.
async function shrink(file) {
  const src = URL.createObjectURL(file);
  try {
    const img = await new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = () => no(new Error('Not a photo')); i.src = src; });
    const w = img.naturalWidth, h = img.naturalHeight, s = Math.min(w, h);
    for (const [size, q] of [[320, .72], [320, .55], [256, .6], [256, .42], [200, .5], [160, .4]]) {
      const c = document.createElement('canvas'); c.width = c.height = size;
      c.getContext('2d').drawImage(img, (w - s) / 2, (h - s) * (h > w ? .4 : .5), s, s, 0, 0, size, size);      // faces sit a little above the middle of a tall photo
      const d = c.toDataURL('image/jpeg', q);
      if (d.length > 1000 && d.length <= 19500) return d;
    }
    throw new Error('Too big');
  } finally { URL.revokeObjectURL(src); }
}
