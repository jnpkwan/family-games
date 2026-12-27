// How Differ's pictures are put on a page. Used by the big screen (differ.js) and the phones (differ-phone.js).
import { EIGHT, W, H, LIES, changed } from './differ-rules.js';
// The ring round a difference, as wide or as tall as the thing itself. mine = this player found it; otherwise it's the answer.
export const ring = (s, cls = '') => { const a = Math.max(28, s.a + 7), b = Math.max(28, s.b + 7); return `<i class="rg ${cls}" style="left:${(s.x / W * 100).toFixed(2)}%;top:${(s.y / H * 100).toFixed(2)}%;width:${(a * 2 / W * 100).toFixed(2)}%;height:${(b * 2 / H * 100).toFixed(2)}%"><svg viewBox="${-a - 5} ${-b - 5} ${a * 2 + 10} ${b * 2 + 10}" preserveAspectRatio="none">${['b', 'a'].map((k) => `<rect class="${k}" x="${-a}" y="${-b}" width="${a * 2}" height="${b * 2}" rx="${Math.min(a, b)}" pathLength="1"/>`).join('')}</svg></i>`; };
// Both pictures. In two of the twists the second one is turned. In Blink there's one frame, and they take turns in it behind a pair of eyelids. In Shapeshifter they start out the same.
export const frame = (P, tw) => (tw === 'blink' ? `<div class="pic lone" data-side="0"><div class="in"><div class="zm">${P.art[0]}<div class="over">${P.art[1]}</div><div class="rgs"></div></div></div><i class="lid"></i><i class="lid"></i></div>` : (tw === 'shift' ? [P.part(0, 0), P.part(1, 0)] : P.art).map((g, i) => `<div class="pic" data-side="${i}"><div class="in"${i && LIES[tw] ? ` style="transform:${LIES[tw]}"` : ''}><div class="zm">${tw === 'shift' ? `<div class="now">${g}</div>` : g}<div class="rgs"></div></div></div></div>`).join(''));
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

/* ---------- looking closer, on a phone ---------- */
// Both pictures show the same part, as big as each other. x, y = the middle of what you see, in the picture's own units. z = how many times bigger.
// While fingers move it, the pictures are only stretched, which is quick. At rest() they're drawn again at their new size, so they're sharp.
const MOST = 4;
export function closer(sides) {
  const cam = { x: W / 2, y: H / 2, z: 1 }, drawn = { l: 0, t: 0, z: 1 }, L = sides.map((e) => e.querySelector('.zm')); let moving = false;
  const clamp = () => { cam.z = Math.max(1, Math.min(MOST, cam.z)); const a = W / 2 / cam.z, b = H / 2 / cam.z; cam.x = Math.max(a, Math.min(W - a, cam.x)); cam.y = Math.max(b, Math.min(H - b, cam.y)); };
  const where = () => ({ l: .5 - cam.x / W * cam.z, t: .5 - cam.y / H * cam.z, z: cam.z });
  const turned = (k, tw) => (k && tw === 'mirror' ? [-1, 1] : k && tw === 'upside' ? [-1, -1] : [1, 1]);
  const show = () => { clamp(); const q = where(), s = q.z / drawn.z, r = sides[0].getBoundingClientRect(); moving = true; L.forEach((e) => { e.style.willChange = 'transform'; e.style.setProperty('--s', s); e.style.setProperty('--z', cam.z); e.style.transform = `translate(${(q.l - drawn.l) * r.width}px,${(q.t - drawn.t) * r.height}px) scale(${s})`; }); };
  return {
    cam,
    move(k, tw, dx, dy) { if (cam.z <= 1) return; const r = sides[k].getBoundingClientRect(), [a, b] = turned(k, tw); cam.x -= a * dx / r.width * W / cam.z; cam.y -= b * dy / r.height * H / cam.z; show(); },
    // What's under the fingers stays under them.
    zoom(k, tw, times, X, Y) { const r = sides[k].getBoundingClientRect(), [a, b] = turned(k, tw), fx = a * ((X - r.left) / r.width - .5) * W, fy = b * ((Y - r.top) / r.height - .5) * H, z = Math.max(1, Math.min(MOST, cam.z * times)); cam.x += fx / cam.z - fx / z; cam.y += fy / cam.z - fy / z; cam.z = z; show(); },
    rest() { if (!moving) return; moving = false; Object.assign(drawn, where()); L.forEach((e) => { e.style.cssText = drawn.z === 1 ? '' : `left:${drawn.l * 100}%;top:${drawn.t * 100}%;width:${drawn.z * 100}%;height:${drawn.z * 100}%;--z:${drawn.z}`; }); },
    // From a place in the frame (0 to 1, already turned the right way round) to the picture's own units, and back.
    inside: (x, y) => [cam.x + (x / W - .5) * W / cam.z, cam.y + (y / H - .5) * H / cam.z],
    // The nearest point that can be seen, a bit inside the edge.
    seen: (x, y) => { const a = (W / 2 - 14) / cam.z, b = (H / 2 - 14) / cam.z; return [Math.max(cam.x - a, Math.min(cam.x + a, x)), Math.max(cam.y - b, Math.min(cam.y + b, y))]; }
  };
}
