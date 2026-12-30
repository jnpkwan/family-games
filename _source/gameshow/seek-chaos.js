// The mess in Seek. It lies over the picture on a phone: balloons, cream pies, a parade of penguins, an earthquake.
// Trouble comes once a clue, to everybody at the same moment, while they're all still searching. The big screen says when (fuss in seek.js). The Balloon storm twist is a mess from beginning to end.
// The pies and balloons come in the same places on every phone. Whoever has asked for less motion gets the same trouble, holding still (seek.css).
import { setTimeout, clearTimeout, setInterval } from './pause.js';
import { rng, penguin } from './seek-kit.js';
import { toned } from './seek-tones.js';
import { FINDS } from './seek-finds.js';

const DYE = [['#D4493F', '#A9352D'], ['#F0C25A', '#CF9C35'], ['#3F74A6', '#2C5680'], ['#EFA9A0', '#D58479'], ['#3E8C78', '#2A6B5B'], ['#85599A', '#663F7B']];
const balloon = ([a, b]) => `<svg viewBox="-42 -56 84 170"><path d="M0 50Q10 76-3 110" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><path d="M0 46C-58 14-42-52 0-52S58 14 0 46Z" fill="${a}"/><path d="M16-49C44-34 42 14 0 46C22 20 34-16 16-49Z" fill="${b}"/><path d="M-8 53H8L0 43Z" fill="${b}"/><ellipse cx="-17" cy="-25" rx="7" ry="12" fill="#fff" opacity=".55" transform="rotate(24 -17 -25)"/></svg>`;
// A cream pie that just landed: cream thrown out behind, a crimped golden crust, a swirl and a cherry.
const pie = (r) => { const at = (a, d) => [(Math.cos(a) * d).toFixed(0), (Math.sin(a) * d).toFixed(0)], C = (a, d, k) => { const [x, y] = at(a, d); return `<circle cx="${x}" cy="${y}" r="${k.toFixed(0)}"/>`; }, D = Array.from({ length: 9 }, (_, i) => { const a = (i + r() * .6) / 9 * 6.283, d = 72 + r() * 26, k = 9 + r() * 7, [x, y] = at(a, d); return `<path d="M0 0L${x} ${y}" stroke-width="${(k * 2).toFixed(0)}"/>` + C(a, d, k * 1.1); }).join(''), crimp = Array.from({ length: 20 }, (_, i) => C(i / 20 * 6.283, 62, 11)).join(''), puff = Array.from({ length: 9 }, (_, i) => C(i / 9 * 6.283 + .2, 36, 15)).join(''); return `<svg viewBox="-112 -112 224 224" stroke-linecap="round"><g fill="#FFF8EA" stroke="#FFF8EA">${D}</g><g fill="#D9A25C">${crimp}<circle r="64"/></g><circle r="56" fill="#C48A45"/><g fill="#FFF8EA">${puff}<circle r="40"/></g><g fill="none" stroke="#EBDCC2" stroke-width="5"><path d="M-30 6A30 30 0 0 1 22 -20"/><path d="M28 -4A30 30 0 0 1 -18 24"/></g><circle r="14" fill="#D4493F"/><circle cx="-4" cy="-5" r="4" fill="#fff" opacity=".8"/></svg>`; };

// Which trouble a clue brings. It's the same for everybody in the room, and a round never has the same one twice in a row.
// asked = what the clue is. The color never goes when it's the color that gives it away.
export function troubleFor(st, T, asked) {
  const K = Object.keys(T.trouble || {}).filter((k) => !(k === 'grey' && asked && FINDS[asked].tint) && !({ flip: ['turn'], grey: ['grey'], storm: ['storm'], rush: ['quake'] }[st.tw] || []).includes(k)); if (!K.length || st.tw === 'dark') return '';
  const r = rng(st.r.seed * 5 + 1), L = K.map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); return L[st.n % L.length];
}
// box = what the picture is in. o = { calm, tone, buzz, view, place }
export function makeMess(box, o) {
  const lay = document.createElement('div'), cv = box.querySelector('canvas'); lay.className = 'mess'; box.append(lay); let ends = 0, kind = '', more = 0, no = 0;
  // Whatever can be tapped away goes with a pop. A finger that comes down on it isn't a tap on the picture.
  lay.addEventListener('pointerdown', (e) => { const b = e.target.closest('.pop'); if (!b || b.classList.contains('gone')) return; e.preventDefault(); e.stopPropagation(); b.classList.add('gone'); o.buzz(20); o.tone(b.dataset.t.split(',').map(Number)); setTimeout(() => b.remove(), 260); });
  const add = (cls, html, css, t = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = css; if (t) e.dataset.t = t; lay.append(e); return e; };
  let R = Math.random; const up = (wait = 0, quick = 0) => { const s = 74 + R() * 46, e = add('pop bal', balloon(DYE[Math.floor(R() * DYE.length)]), `${o.calm ? `top:${(12 + R() * 70).toFixed(1)}%;` : ''}left:${(R() * 100).toFixed(1)}%;width:${s.toFixed(0)}px;margin-left:${(-s / 2).toFixed(0)}px;--t:${(quick ? 3.4 + R() * 1.6 : 5 + R() * 3).toFixed(1)}s;--d:${wait.toFixed(2)}s;--w:${(R() * 60 - 30).toFixed(0)}px`, '880,1320'); e.addEventListener('animationend', (v) => { if (v.animationName === 'rise') e.remove(); }); };
  const many = () => Math.max(1, Math.min(2.4, box.offsetWidth / 420));
  function clear() { clearTimeout(ends); clearInterval(more); lay.innerHTML = ''; box.classList.remove('quake', 'drain'); if (kind === 'turn') o.view().turn(false); kind = ''; }
  return {
    get kind() { return kind; }, clear,
    storm(on) { clearInterval(no); if (on) { for (let i = 0; i < 5 * many(); i++) up(i * .3); no = setInterval(() => { if (!document.hidden && lay.children.length < 10 * many()) up(); }, 760 / many()); } },
    // seed = the same number on every phone, so they all get the same mess
    start(k, seconds, seed) {
      clear(); kind = k; R = rng(seed); o.buzz([60, 40, 60]); o.tone([330, 262, 196]);
      if (k === 'storm') for (let i = 0; i < (o.calm ? 9 : 20) * many(); i++) up(R() * (seconds - 4), 1); // balloons that don't fly off are in the way for longer, so fewer of those
      if (k === 'splat') { const n = Math.round(5 * many()), s = Math.min(230, Math.max(150, box.offsetWidth * .46)); for (let i = 0; i < n; i++) add('pop pie', pie(R), `left:${((i + .5) / n * 100 + R() * 14 - 7).toFixed(1)}%;top:${(30 + (i * 37 % 60) + R() * 6).toFixed(1)}%;width:${(s * (.85 + R() * .3)).toFixed(0)}px;--d:${(i * .16).toFixed(2)}s;--s:${seconds}s`, '196,147'); }
      if (k === 'parade') [[26, 1], [52, -1], [78, 1]].forEach(([y, f], j) => add('march', Array.from({ length: Math.round(6 * many()) }, (_, i) => `<svg viewBox="-34 -70 68 76" style="--i:${i % 4}"><g>${toned(o.place(), penguin(['red', 'orange', 'blue', ''][(i + j) % 4]), true)}</g></svg>`).join(''), `top:${y}%;--f:${f};--s:${seconds}s;--d:${j * .5}s`));
      if (k === 'quake') box.classList.add('quake'); if (k === 'grey') box.classList.add('drain'); if (k === 'turn') o.view().turn(true);
      R = Math.random; ends = setTimeout(clear, seconds * 1000); return true;
    },
    stop() { clearInterval(no); clear(); cv.style.animationDelay = ''; }
  };
}
