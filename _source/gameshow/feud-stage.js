// The people on Chorus's big screen: every player as a bobblehead in their team's color, standing behind their desk at the side of the board like a choir.
// Whoever is up steps to the middle, big, under the light. The mood (data-feel on the panel, host.html) makes them hop, cheer with both arms up, or slump.
import { esc } from './common.js';
import { av } from './faces.js';

const BASE = 130, HIGH = 200; // one person: as wide as their head, standing. Drawn this big and scaled, so a selfie stays sharp
export const TINT = ['#F5A524', '#1FAE7C']; // everybody wears their team's color
const hash = (t) => [...t].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619)) >>> 0, 2166136261);
const POSE = { cheer: 'cheer', oops: 'sulk' };
const person = (p, t, pose = 'stand') => `<div class="fpb"><i class="fph">${av(p, pose, TINT[t])}</i></div><b class="fpn">${esc(p.name)}</b><em class="fpk">✓</em>`;

// Where everybody stands, as [x, y, size, how far in front]. The one who's up stands in the middle, big, right behind the desk. The others fill the rows around and above them, front row first.
// UP = how much of somebody shows above the desk (OUT for whoever is up: their name shows too), ROW = how far the next row stands higher, STEP = how close they stand, FEET = where their shoes are. All in heads.
const UP = 1.14, OUT = 1.36, ROW = .82, STEP = .98, FEET = 1.46;
export function places(n, W, H, lead) {
  const L = lead ? (n ? Math.min(W * .45, H * (W > H * 1.2 ? .7 : .43)) : Math.min(W * .74, H / OUT)) : 0, top = H - UP * L, out = [], steps = [];
  const rowsAt = (s, over) => { // over = nobody next to the one who's up, everybody behind them
    const R = []; for (let r = 0, y = over ? top - .8 * s : H - UP * s; y >= -.02 * H; r++, y -= ROW * s) {
      const beside = L && !over && y + .86 * s > top, w = beside ? (W - L * .92) / 2 : W, c = Math.floor((w * 1.04 - s) / (s * STEP) + 1.001); R.push({ y, beside, w, c: Math.max(0, c) * (beside ? 2 : 1) });
    } return R;
  };
  if (n) {
    const fit = (over) => { let s = Math.min(W * .47, H * .5, L ? L * .72 : 1e9), R = rowsAt(s, over); while (s > 8 && R.reduce((k, r) => k + r.c, 0) < n) { s *= .975; R = rowsAt(s, over); } return [s, R]; };
    const near = fit(false), far = L ? fit(true) : near, [s, R] = far[0] > near[0] ? far : near; // whichever way they come out bigger
    let left = n; const rows = []; R.forEach((r) => { const k = Math.min(left, r.c); if (k) rows.push({ ...r, k }); left -= k; });
    const free = rows.filter((r) => !r.beside); if (free.length > 1) { const all = free.reduce((k, r) => k + r.k, 0); free.forEach((r, i) => { r.k = Math.floor((all + free.length - 1 - i) / free.length); }); } // the fuller rows stand in front
    rows.forEach((r, i) => {
      if (r.y + FEET * s < H) steps.push([r.y + FEET * s, 20 - i]);
      const line = (k, x0, w) => { const step = k > 1 ? Math.min(s * 1.12, (w - s) / (k - 1)) : 0, x = x0 + (w - s - step * (k - 1)) / 2; for (let j = 0; j < k; j++) out.push([x + j * step, r.y, s, 20 - i]); };
      if (r.beside) { line(Math.ceil(r.k / 2), 0, r.w); line(Math.floor(r.k / 2), W - r.w, r.w); } else line(r.k, 0, W);
    });
  }
  return { front: lead ? [(W - L) / 2, H - OUT * L, L, 30] : null, rest: out, steps };
}

// box = the panel, L = who's on this team, lead = who's out in front, ok = who has answered already.
export function drawCrowd(box, L, players, t, { lead = '', ok = [] } = {}) {
  const W = box.clientWidth, H = box.clientHeight, front = L.includes(lead) ? lead : '', pose = POSE[box.parentNode.dataset.feel] || 'stand', sig = `${W},${H},${front},${L.join()}`, all = box._all || (box._all = new Map());
  if (box._ok !== ok.join()) { box._ok = ok.join(); all.forEach((e, p) => e.classList.toggle('ok', ok.includes(p))); }
  if (box._pose !== pose) { box._pose = pose; all.forEach((e, p) => { e.querySelector('.fph').innerHTML = av(players[p] || { name: '' }, pose, TINT[t]); }); }
  if (box._sig === sig || !W || !H) return; const quiet = !box._sig || box._w !== W; box._sig = sig; box._w = W;
  all.forEach((e, p) => { if (!L.includes(p)) { e.remove(); all.delete(p); } });
  L.forEach((p) => { if (all.has(p)) return; const e = document.createElement('div'); e.className = 'fp'; e.dataset.p = p; e.style.setProperty('--i', hash(p) % 7); e.innerHTML = person(players[p] || { name: '' }, t, pose); e.classList.toggle('ok', ok.includes(p)); box.append(e); all.set(p, e); });
  const put = (p, [x, y, s, z]) => { const e = all.get(p); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(s / BASE).toFixed(4)})`; e.style.zIndex = z; e.classList.toggle('lead', p === front); };
  if (quiet) box.classList.add('still');
  const rest = L.filter((p) => p !== front), at = places(rest.length, W, H, !!front); if (front) put(front, at.front); rest.forEach((p, i) => put(p, at.rest[i] || [0, H, 8, 1]));
  box.querySelectorAll('.fstep').forEach((e) => e.remove()); box.insertAdjacentHTML('afterbegin', at.steps.map(([y, z]) => `<i class="fstep" style="top:${y.toFixed(1)}px;z-index:${z}"></i>`).join('')); // the risers the back rows stand on
  if (quiet) { void box.offsetWidth; box.classList.remove('still'); }
}

// The two who face off: they leave their team and stand in the middle of the stage.
export const rival = (p, t) => `<div class="fpb"><i class="fph">${av(p, 'stand', TINT[t])}</i></div>`;

// The winners, over the board: everybody in a row or two, their name and what they take home.
export function hooray(L, players, t, title, line, top = '') {
  return `<div class="yay t${t}"><q></q>${top}<div class="yfs">${L.map((p, i) => `<div class="yf" style="--i:${i}"><div class="fp">${person(players[p] || { name: '' }, t, 'cheer')}</div></div>`).join('')}</div><h2>${title}</h2><p>${line}</p></div>`;
}
// Sizes them to the room there is. Called once they're on the screen.
export function lineUp(e) {
  const b = e.querySelector('.yfs'); if (!b) return; b.style.width = ''; const n = b.children.length, w = b.clientWidth, h = b.clientHeight, TALL = HIGH / BASE + .16; let s = 0, per = n;
  for (let rows = 1; rows <= n; rows++) { const k = Math.min(w / (Math.ceil(n / rows) * 1.16), h / ((rows - 1) * 1.1 + TALL)); if (k > s) { s = k; per = Math.ceil(n / rows); } }
  b.style.setProperty('--s', `${Math.floor(s)}px`); b.style.setProperty('--k', (s / BASE).toFixed(4)); b.style.width = `${Math.ceil(per * Math.floor(s) * 1.16) + 2}px`; // even rows
}

// Behind it all: the same drape on the left and the right, one step darker than the curtain (chorus.css).
const DRAPE = '<svg viewBox="0 0 400 900" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400C352 150 176 262 110 520Q88 610 118 900H0Z" fill="#7C0E18"/><path d="M0 0H280C250 150 120 280 78 520Q60 620 84 900H40Q30 640 44 520C70 300 150 150 176 0H92C84 170 30 330 16 520V900H0Z" fill="#5E0A14" opacity=".6"/><path d="M400 0C352 150 176 262 110 520Q88 610 118 900" fill="none" stroke="#A3171D" stroke-width="7" vector-effect="non-scaling-stroke"/></svg>';
export const SET = `<div class="fset" aria-hidden="true">${DRAPE}${DRAPE}</div>`;
