// How Differ's pictures are put on a page. Used by the big screen (differ.js) and the phones (differ-phone.js).
import { EIGHT, W, H, LIES, changed } from './differ-rules.js';
// The ring round a difference, as wide or as tall as the thing itself. mine = this player found it; otherwise it's the answer.
export const ring = (s, cls = '') => { const a = Math.max(28, s.a + 7), b = Math.max(28, s.b + 7); return `<i class="rg ${cls}" style="left:${(s.x / W * 100).toFixed(2)}%;top:${(s.y / H * 100).toFixed(2)}%;width:${(a * 2 / W * 100).toFixed(2)}%;height:${(b * 2 / H * 100).toFixed(2)}%"><svg viewBox="${-a - 5} ${-b - 5} ${a * 2 + 10} ${b * 2 + 10}" preserveAspectRatio="none">${['b', 'a'].map((k) => `<rect class="${k}" x="${-a}" y="${-b}" width="${a * 2}" height="${b * 2}" rx="${Math.min(a, b)}" pathLength="1"/>`).join('')}</svg></i>`; };
// Both pictures. In two of the twists the second one is turned. In Blink there's one frame, and they take turns in it behind a pair of eyelids. In Shapeshifter they start out the same.
export const frame = (P, tw) => (tw === 'blink' ? `<div class="pic lone" data-side="0"><div class="in">${P.art[0]}<div class="over">${P.art[1]}</div><div class="rgs"></div></div><i class="lid"></i><i class="lid"></i></div>` : (tw === 'shift' ? [P.part(0, 0), P.part(1, 0)] : P.art).map((g, i) => `<div class="pic" data-side="${i}"><div class="in"${i && LIES[tw] ? ` style="transform:${LIES[tw]}"` : ''}>${tw === 'shift' ? `<div class="now">${g}</div>` : g}<div class="rgs"></div></div></div>`).join(''));
// Moves the two twists that move. Called all the time with t, the seconds since the round began. The room's clock decides, so every screen shows the same.
// The lids matter: without that moment of nothing, whatever changes would jump out at once.
export function play(box, P, D, tw, t) {
  if (tw === 'blink') { const e = box.querySelector('.lone'), n = Math.max(0, Math.floor(t / D.blinkSeconds)), p = Math.max(0, t) - n * D.blinkSeconds, end = D.blinkSeconds; if (e) { e.classList.toggle('shut', t > 0 && (p > end - .22 || p < .1)); e.classList.toggle('b', n % 2 === 1); } }
  if (tw === 'shift') {
    const n = changed(D, tw, t), was = +(box.dataset.n || 0); if (n === was) return; box.dataset.n = n;
    // One thing changed: only its own side gets a new picture, and it comes up slowly over the old one. After a reload they are all just there.
    const slow = n === was + 1 && t - D.shiftFirst - (n - 1) * D.shiftEvery < 1.5;
    (slow ? [P.sideOf(P.order[n - 1])] : [0, 1]).forEach((k) => { const at = box.querySelector(`.pic[data-side="${k}"] .rgs`), old = [...at.parentNode.querySelectorAll('.now')]; at.insertAdjacentHTML('beforebegin', `<div class="now${slow ? ' come' : ''}">${n === EIGHT ? P.art[k] : P.part(k, n)}</div>`); const drop = () => old.forEach((e) => e.remove()); if (slow) setTimeout(drop, 2600); else drop(); });
  }
}
// Afterwards: the two pictures in one place, taking turns, so every difference gives itself away. found = what this player had.
export const flicker = (P, found) => `<div class="pic two"><div class="in">${P.art[0]}<div class="over">${P.art[1]}</div><div class="rgs">${P.spots.map((s, i) => ring(s, found && !found.includes(i) ? 'miss' : 'was')).join('')}</div></div></div>`;
