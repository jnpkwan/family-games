// The people on Chorus's big screen: every player's own face, standing with their team at the side of the board like a choir.
// Whoever is up steps out in front, big, under the light. The mood (data-feel on the panel, host.html) makes them hop, cheer with both arms up, or slump.
import { esc } from './common.js';
import { av } from './faces.js';

const BASE = 200; // everybody is drawn this wide and scaled down, so a selfie stays sharp
const SHIRTS = [['#C8203A', '#2B4C9B', '#F4F1EA', '#6B3FCB', '#1C7A5C', '#E2527A'], ['#F0572E', '#6B3FCB', '#FFF4DA', '#C22E6A', '#1F4E9E', '#F4B51E']];
const hash = (t) => [...t].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619)) >>> 0, 2166136261);
const arm = (k, c) => `<g class="fpa"><path d="M${100 + 46 * k} 176Q${100 + 88 * k} 150 ${100 + 80 * k} 62" fill="none" stroke="${c}" stroke-width="25" stroke-linecap="round"/><circle cx="${100 + 79 * k}" cy="42" r="19" fill="#fff"/></g>`;
const person = (pid, p, t) => { const c = SHIRTS[t][hash(pid) % 6]; return `<div class="fpb"><svg viewBox="0 0 200 270" aria-hidden="true">${arm(-1, c)}${arm(1, c)}<path d="M24 270V214Q24 164 74 160H126Q176 164 176 214V270Z" fill="${c}"/><path d="M78 159Q100 186 122 159" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="7" stroke-linecap="round"/></svg><i class="fph">${av(p)}</i></div><b class="fpn">${esc(p.name)}</b><em class="fpk">✓</em>`; };

// The biggest size at which n people fit in a box, in rows that overlap a little like in a group photo.
const ROW = .8, TALL = 1.2;
export function fitRows(n, w, h, most = 1e9) {
  let best = { s: 0, rows: 1 };
  for (let rows = 1; rows <= n; rows++) { const c = Math.ceil(n / rows), s = Math.min(w / (c * .9 + .1), h / ((rows - 1) * ROW + TALL), most); if (s > best.s + .5) best = { s, rows }; }
  return best;
}
const spread = (n, rows) => Array.from({ length: rows }, (_, r) => Math.floor((n + r) / rows)); // the fuller rows stand in front

// box = the panel, L = who's on this team, lead = who's out in front, ok = who has answered already.
export function drawCrowd(box, L, players, t, { lead = '', ok = [] } = {}) {
  const W = box.clientWidth, H = box.clientHeight, front = L.includes(lead) ? lead : '', sig = `${W},${H},${front},${L.join()}`, all = box._all || (box._all = new Map());
  if (box._ok !== ok.join()) { box._ok = ok.join(); all.forEach((e, p) => e.classList.toggle('ok', ok.includes(p))); }
  if (box._sig === sig || !W || !H) return; const quiet = !box._sig || box._w !== W; box._sig = sig; box._w = W;
  all.forEach((e, p) => { if (!L.includes(p)) { e.remove(); all.delete(p); } });
  L.forEach((p) => { if (all.has(p)) return; const e = document.createElement('div'); e.className = 'fp'; e.dataset.p = p; e.style.setProperty('--i', hash(p) % 7); e.innerHTML = person(p, players[p] || { name: '' }, t); e.classList.toggle('ok', ok.includes(p)); box.append(e); all.set(p, e); });
  const put = (p, x, y, s, z) => { const e = all.get(p); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(s / BASE).toFixed(4)})`; e.style.zIndex = z; e.classList.toggle('lead', p === front); };
  if (quiet) box.classList.add('still');
  const rest = L.filter((p) => p !== front), wide = W > H * 1.5; let x0 = 0, w = W, y0 = 0, h = H;
  if (front) {
    // Out in front: above everybody on a tall panel, beside them on a wide one. The name goes under the chin.
    const s = !rest.length ? Math.min(W * .82, H / 1.36) : wide ? Math.min(W * .36, H / 1.3) : Math.min(W * .62, H * .36);
    if (!rest.length) put(front, (W - s) / 2, Math.max(0, H - s * 1.36), s, 30); else if (wide) { put(front, W * .01, H - s * 1.3, s, 30); x0 = s * 1.04; w = W - x0; } else { put(front, (W - s) / 2, 0, s, 30); y0 = s * 1.3; h = H - y0; }
  }
  if (rest.length) {
    const { s, rows } = fitRows(rest.length, w, h, Math.min(W * .56, H * .62)), R = spread(rest.length, rows); let k = 0; const top = y0 + h - ((rows - 1) * ROW + TALL) * s;
    R.forEach((n, r) => { const step = n > 1 ? Math.min(s * 1.04, (w - s) / (n - 1)) : 0, x = x0 + (w - s - step * (n - 1)) / 2; for (let i = 0; i < n; i++) put(rest[k++], x + i * step, top + r * ROW * s, s, 2 + r); });
  }
  if (quiet) { void box.offsetWidth; box.classList.remove('still'); }
}

// The winners, over the board: their faces in a row or two, their name and what they take home.
export function hooray(L, players, t, title, line, top = '') {
  const n = L.length, rows = n > 14 ? 3 : n > 6 ? 2 : 1;
  return `<div class="yay t${t}" style="--n:${Math.ceil(n / rows)};--r:${rows}"><q></q>${top}<div class="yfs">${L.map((p, i) => `<div class="yf" style="--i:${i}"><div class="fp">${person(p, players[p] || { name: '' }, t)}</div></div>`).join('')}</div><h2>${title}</h2><p>${line}</p></div>`;
}
// Sizes them to the room there is. Called once they're on the screen.
export function lineUp(e) {
  const b = e.querySelector('.yfs'); if (!b) return; const n = b.children.length, { s } = fitRows(n, b.clientWidth * .96, b.clientHeight, b.clientHeight / TALL);
  b.style.setProperty('--s', `${Math.floor(s)}px`); b.style.setProperty('--k', (s / BASE).toFixed(4));
}
