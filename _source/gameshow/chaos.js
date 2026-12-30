// The wild boards in Shade: every so often a board spins, goes dark, or gets a cat. Shade's own page gets this from build-home.mjs, the shared room through quick-phone.js.
// Battle of the Generations (new-year) plays the same boards without any of it, because its scores have to compare. So nothing here changes what board() deals.
import { performance } from './pause.js';
import { rng, board, tiles, STUCK } from './shade-rules.js';
export const CHAOS = { spin: 'Round and round', lights: 'Power cut', cat: 'A cat!', disco: 'Disco', zoom: 'In and out', hop: 'It won’t sit still', two: 'Find two', gold: 'Gold! Fast = −3 s' };
export const SENT = { spin: 'a spin', lights: 'a power cut', cat: 'a cat', disco: 'a disco', zoom: 'the wobbles' }; // what players can send each other
export const SENTFOR = 6; // seconds that lasts
export const FREEZE = 2; // seconds nothing happens after a wrong tap. Real time, so nobody gets anywhere by hitting every tile
export const GOLD = 3; // seconds to find a golden one in, and what it takes off the clock
const HOP = 1.6, WILD = [3, 4, 5]; // seconds it sits in one place, and how many of every ten boards are wild. Never the first three
const mixed = (L, r) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// What happens on board n, or ''. It comes from the race's seed, so everybody gets the same.
export function chaosAt(seed, n) {
  const r = rng(seed ^ 0xCA05), all = Object.keys(CHAOS); let bag = [], last = '', got = '';
  for (let t = 0; t <= Math.floor(n / 10); t++) {
    const free = Array.from({ length: 10 }, (_, i) => i).filter((i) => t || i > 2), on = mixed(free, r).slice(0, WILD[t] || 5).sort((a, b) => a - b);
    for (const i of on) { if (!bag.length) { bag = mixed(all, r); if (bag[0] === last) bag.push(bag.shift()); } last = bag.shift(); if (t * 10 + i === n) got = last; }
  }
  return got;
}
const CAT = '<svg viewBox="0 0 200 130" aria-hidden="true"><g class="c-legs" stroke="#E8842B" stroke-width="15" stroke-linecap="round"><path d="M52 82V120"/><path d="M70 82V120"/><path d="M116 82V120"/><path d="M134 82V120"/></g><path class="c-tail" d="M44 66C14 62 10 34 24 14" fill="none" stroke="#E8842B" stroke-width="13" stroke-linecap="round"/><path d="M36 70C36 46 60 42 92 44C126 46 146 48 146 74C146 92 128 96 92 96C56 96 36 94 36 70Z" fill="#F59A3A"/><path d="M66 45L70 66M84 44L88 68M102 45L105 65" stroke="#C9661A" stroke-width="7" stroke-linecap="round"/><path d="M122 44L124 8L142 22H162L180 8L182 44C182 62 170 72 152 72C134 72 122 62 122 44Z" fill="#F59A3A"/><circle cx="141" cy="42" r="7.5" fill="#fff"/><circle cx="165" cy="42" r="7.5" fill="#fff"/><path d="M142 37V47M166 37V47" stroke="#17171B" stroke-width="3.4" stroke-linecap="round"/><path d="M150 54H157L153.5 58Z" fill="#8A2F12"/></svg>';
const CSS = `.w-spin{animation:w-spin 13s linear infinite}@keyframes w-spin{from{rotate:0deg;scale:.7}to{rotate:360deg;scale:.7}}
.w-zoom{animation:w-zoom 1.5s ease-in-out infinite alternate}@keyframes w-zoom{from{scale:1}to{scale:.62}}
.w-spin.w-zoom{animation:w-spin 13s linear infinite,w-zoom2 1.5s ease-in-out infinite alternate}@keyframes w-zoom2{from{scale:.7}to{scale:.55}}
.w-gold{outline:calc(var(--z)*.012) solid #FFD15C;outline-offset:calc(var(--z)*.014);border-radius:calc(var(--z)*.03);scale:.95;animation:w-gold .7s ease-in-out infinite alternate}@keyframes w-gold{to{outline-color:#FFF3C9}}
.w-got{visibility:hidden}
.w-cold>*{opacity:.22!important;transition:opacity .15s!important}
.w-cat{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:3}.w-cat svg{position:absolute;left:0;bottom:12%;width:56%;max-width:340px;max-height:60%;animation:w-walk 5.2s linear infinite;overflow:visible}@keyframes w-walk{from{left:-56%}to{left:100%}}
.c-legs path{animation:w-leg .26s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes w-leg{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}.c-legs path:nth-child(even){animation-direction:alternate-reverse}.c-tail{animation:w-tail .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:100% 100%}@keyframes w-tail{from{transform:rotate(-7deg)}to{transform:rotate(12deg)}}
@media (prefers-reduced-motion:reduce){.w-spin,.w-spin.w-zoom{animation:none;rotate:45deg;scale:.7}.w-zoom{animation:none;scale:.65}.w-gold{animation:none}.w-cat svg{animation:none;left:22%}.c-legs path,.c-tail{animation:none}}`;
/** Deals the boards into `grid`, which lies in `room` (its cats walk there), and says what a tap was. A wrong one freezes the board for `freeze` seconds. */
export function makeBoards(grid, room, tag, still, freeze = FREEZE) {
  let T = null, kind = '', left = [], at = 0, hops = 0, cold = 0, was = -1, hopped = 0, lit = '', cat = null, dark = false;
  if (!document.getElementById('w-css')) { const e = document.createElement('style'); e.id = 'w-css'; e.textContent = CSS; document.head.append(e); }
  const swap = (a, b) => { const x = grid.children[a], y = grid.children[b]; for (const k of ['class', 'style']) { const v = x.getAttribute(k); x.setAttribute(k, y.getAttribute(k)); y.setAttribute(k, v); } };
  // wild = this board's own, sent = what somebody sent. Both can be on at once.
  function dress(on) {
    const k = on.join(); if (k === lit) return; lit = k; ['spin', 'zoom', 'gold'].forEach((x) => grid.classList.toggle(`w-${x}`, on.includes(x)));
    if (!on.includes('disco')) grid.style.filter = ''; if (on.includes('cat') !== !!cat) { if (cat) { cat.remove(); cat = null; } else { cat = document.createElement('div'); cat.className = 'w-cat'; cat.innerHTML = CAT; room.append(cat); } } dark = on.includes('lights'); if (!dark) grid.style.opacity = '';
  }
  return {
    get kind() { return T ? T.kind : ''; }, get wild() { return kind; }, get odd() { return left; },
    deal(seed, n, me = '') {
      T = board(seed, n, me, still); kind = chaosAt(seed, n); if (kind === 'hop' && still) kind = 'two'; at = performance.now(); hops = 0; was = -1; cold = 0; grid.classList.remove('w-cold'); left = [T.odd];
      grid.style.gridTemplateColumns = grid.style.gridTemplateRows = `repeat(${T.side},minmax(0,1fr))`; grid.innerHTML = tiles(T, tag);
      if (kind === 'two') { const n2 = T.side * T.side, b = (T.odd + 1 + Math.floor(rng(seed + n * 31337)() * (n2 - 1))) % n2, from = grid.children[T.odd]; left.push(b); for (const k of ['class', 'style']) grid.children[b].setAttribute(k, from.getAttribute(k)); }
    },
    // 'no', 'one' (one of two), 'yes', or 'gold' for a golden one found in time. '' = that tile is gone already, or the board is frozen.
    tap(i) {
      if (performance.now() < cold) return ''; if (i === was && performance.now() - hopped < 350) i = left[0]; // it jumped away from right under the finger
      if (left.includes(i)) { left = left.filter((x) => x !== i); if (left.length) { grid.children[i].classList.add('w-got'); return 'one'; } return kind === 'gold' && performance.now() - at < GOLD * 1000 ? 'gold' : 'yes'; }
      if (grid.children[i].classList.contains('w-got')) return ''; cold = performance.now() + freeze * 1000; grid.classList.add('w-cold'); return 'no';
    },
    tick(sent = '') {
      if (!T) return; if (cold && performance.now() >= cold) { cold = 0; grid.classList.remove('w-cold'); } const s = (performance.now() - at) / 1000, stuck = s > STUCK; dress([kind, sent].filter(Boolean));
      if (stuck) left.forEach((i) => grid.children[i].classList.add('tell')); // stuck on a board, the odd tile slowly gives itself away
      else if (kind === 'hop' && Math.floor(s / HOP) > hops) { hops = Math.floor(s / HOP); const n = T.side * T.side, to = (left[0] + 1 + Math.floor(Math.random() * (n - 1))) % n; swap(left[0], to); was = left[0]; hopped = performance.now(); left = [to]; }
      if (dark) { const t = (performance.now() / 1000) % 2.6, up = still ? .55 : t < 1.3 ? 0 : t < 1.45 ? (t - 1.3) / .15 : t < 2.35 ? 1 : (2.6 - t) / .25; grid.style.opacity = (1 - up * .97).toFixed(2); }
      if (lit.includes('disco')) grid.style.filter = `hue-rotate(${still ? 150 : Math.round(performance.now() / 5) % 360}deg)`;
    },
    clear() { dress([]); cold = 0; grid.classList.remove('w-cold'); T = null; kind = ''; }
  };
}
