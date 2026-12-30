// Chorus: an answer the board refused, but that means the same as one that's on it. Another language, a brand, another word for it.
// The host says what it means, and the board looks for that. So nobody has to know or see what's still hidden, and an answer that isn't up there stays out: it's still a survey.
// Once the round is over everything is up, and then the host picks which one it was.
//
// st.miss = this round's refused answers, the newest last: { n: its number, p: who, t: what they typed, x: 1 if it cost a miss, s: 1 if it was a steal }.
// st.tried = what the host tried last, for the dashboard on their phone (desk-view.js): { t, w, up } when it didn't work, { t, ok } when it did.
import { esc } from './common.js';

const LAST = 4; // that many can still be picked. Older ones are forgotten
export const addMiss = (L, more) => (L || []).concat(more).slice(-8);
const spare = (st) => Object.keys(st.open || {}).filter((k) => st.open[k].late).map((k) => +k.slice(1)).sort((a, b) => a - b); // what nobody found, once it's all up
export const over = (st) => st.phase === 'done';
// The answers that can still be accepted, the newest first. text = nothing to show when the round is over and everything was found.
export const refused = (st) => (!st || !(st.miss || []).length || (over(st) && !spare(st).length) ? [] : [...st.miss].reverse().slice(0, LAST));
export const leftOver = (st) => spare(st).map((i) => ({ i, text: st.open[`s${i}`].text, pts: st.open[`s${i}`].pts }));
export const short = (t, n = 22) => ([...t].length > n ? `${[...t].slice(0, n - 1).join('').trim()}…` : t);

// tryIt(n, word) = '' when it counts, 'up' when that answer is up already, 'no' when it isn't on the board. pick(n, i) = that one, i.
export function makeAccept({ st, tryIt, pick, wait, go, who }) {
  let box = null, n = 0;
  const close = () => { if (box) box.remove(); box = null; };
  function draw(note = '') {
    const L = refused(st()), m = L.find((x) => x.n === n) || L[0]; if (!m) { close(); return go(); } n = m.n;
    box.innerHTML = `<div class="same${box.firstChild ? ' still' : ''}">${L.length > 1 ? `<div class="which" role="group" aria-label="Which answer?">${L.map((x) => `<button type="button" data-m="${x.n}" aria-pressed="${x.n === n}">${esc(short(x.t))}</button>`).join('')}</div>` : ''}${over(st())
      ? `<h2>Which one is “${esc(short(m.t, 34))}”?</h2><div class="row">${leftOver(st()).map((o) => `<button type="button" data-n="${o.i}">${esc(o.text)}<small>${o.pts}</small></button>`).join('')}</div>`
      : `<h2>What does “${esc(short(m.t, 34))}” mean?</h2><p>Say it another way. If that’s on the board, ${who(m.p)}’s answer counts.</p><form><input maxlength="40" aria-label="Another way to say it" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button>Check</button></form><p class="no" role="status">${note}</p>`}<button type="button" data-x>Never mind</button></div>`;
    const i = box.querySelector('input'); if (i) i.focus();
  }
  function show() {
    if (box || !refused(st()).length) return; n = 0; wait(); box = document.createElement('div'); box.className = 'choose'; document.body.append(box); draw();
    box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { n = +b.dataset.m; return draw(); } if (b.dataset.x !== undefined) { close(); return go(); } if (b.dataset.n) { const k = +b.dataset.n; close(); pick(n, k); } };
    box.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') { close(); go(); } };
    box.onsubmit = (e) => { e.preventDefault(); const w = box.querySelector('input').value.trim(); if (!w) return; const r = tryIt(n, w); if (!r) return close(); draw(r === 'up' ? `“${esc(w)}” is already up.` : `“${esc(w)}” isn’t on the board either.`); };
  }
  return { show, close };
}
