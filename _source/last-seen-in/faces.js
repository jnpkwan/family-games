// Everybody's selfie, next to their name. They live in the room that Flight shares with Carat and Chorus (g/rooms/CODE/pics/PLAYER, see
// gameshow/faces.js), so nobody takes a second one. Each phone tells the game which player it is over there. No photo, or no shared room: the first letter of the name.
import { shared, stream } from './net.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window: gone after this page */ } };
const good = id => (/^[A-Za-z0-9-]{1,20}$/.test(id || '') ? id : ''), JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
/** Who this device is in Carat and Chorus, and the selfie it took there. */
export const MYSELF = good(get('gameshow-me')) || (() => { const id = 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''); set('gameshow-me', id); return id; })();
export const mySelfie = () => { const d = get('gameshow-face'); return JPEG.test(d) ? d : ''; };
export const playerIn = cmd => { try { return good(JSON.parse(cmd).find(t => t[1] === 'me')?.[2].p); } catch { return ''; } };

const TINTS = ['#C8203A', '#0F6E84', '#B25C1C', '#4F6B22', '#7E1D5E', '#3B4EA8'], urls = {}, came = {};
const inside = (id, name) => (urls[id] ? `<img src="${urls[id]}" alt="">` : esc(([...String(name)].find(c => /[\p{L}\p{N}]/u.test(c)) || '?').toUpperCase()));
/** A round face: the selfie, or the first letter. */
export const pal = (id, name) => `<span class="pal" data-f="${good(id)}" data-n="${esc(name)}" style="--t:${TINTS[[...String(name)].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length]}" aria-hidden="true">${inside(good(id), name)}</span>`;
/** The whole team in one row, the lead in front. folk is [[id, name, player]]. */
/** Who voted for this. */
export const voters = folk => `<span class="votes" role="img" aria-label="Votes: ${esc(folk.map(f => f[1]).join(', '))}">${folk.slice(0, 8).map(f => pal(f[2], f[1])).join('')}${folk.length > 8 ? `<i>+${folk.length - 8}</i>` : ''}</span>`;
export const crew = (folk, lead) => (folk.length > 1 ? `<div class="crew" role="img" aria-label="On the case: ${esc(folk.map(f => f[1]).join(', '))}">${[...folk].sort((a, b) => (b[0] === lead) - (a[0] === lead)).map(f => pal(f[2], f[1])).join('')}</div>` : '');
/** The lobby: big faces with the names under them. */
export const wall = (folk, lead, none = '') => `<ul class="wall ${folk.length > 12 ? 'full' : folk.length > 6 ? 'many' : ''}">${folk.map(([id, n, p]) => `<li>${pal(p, n)}<b>${esc(n)}</b>${id === lead ? '<span>leads</span>' : ''}</li>`).join('') || `<li class="none">${none}</li>`}</ul>`;
/** The team card: the lead up front, everybody else in a grid with what they do. jobs is {id: text}, extra(id) adds a button. */
export const teamList = (folk, lead, jobs = {}, extra = () => '') => {
  const boss = folk.find(f => f[0] === lead), rest = folk.filter(f => f !== boss), job = id => (jobs[id] ? `<span>${esc(jobs[id])}</span>` : '');
  return `<div class="squad">${boss ? `<div class="boss">${pal(boss[2], boss[1])}<p><b>${esc(boss[1])}</b><span>Lead detective</span>${job(lead)}</p>${extra(lead)}</div>` : ''}
    ${rest.length ? `<ul class="wall ${rest.length > 9 ? 'full' : 'many'}">${rest.map(([id, n, p]) => `<li>${pal(p, n)}<b>${esc(n)}</b>${job(id)}${extra(id)}</li>`).join('')}</ul>` : ''}</div>`;
};

function show(id, d) {
  if (came[id] === d) return;
  came[id] = d;
  const old = urls[id]; delete urls[id];
  if (old) setTimeout(() => URL.revokeObjectURL(old), 5000);
  if (JPEG.test(d)) try { urls[id] = URL.createObjectURL(new Blob([Uint8Array.from(atob(d.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); } catch { /* the letter stays */ }
  // A photo that arrives later slips into every face already on screen.
  for (const e of document.querySelectorAll('.pal')) if (e.dataset.f === id) e.innerHTML = inside(id, e.dataset.n);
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
  i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; try { set('gameshow-face', await shrink(f)); done(''); } catch (e) { console.warn(e); done('That photo did not work. Try another.'); } };
  i.click();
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
