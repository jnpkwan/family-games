// What stands behind "How do you want to play?". Each game shows what it is, small and moving, the way Passage does with its globe:
// Carat has the wheel with loose gems riding on it, and spells a gem. Chorus has everybody singing out answers to a question.
// Ruse has the same people in masks, and everybody says it wasn't them. Now and then a mask slips.
// Easel draws one small picture after another, and the word fills in as you'd guess it. Quint has its garden, with a butterfly going from flower to flower.
import { NAMES, WEDGES, PEOPLE, wheelSVG, esc, DOODLES, PENCIL_MAN, masked } from './common.js';
import { COLORS } from './doodle-rules.js';
import { garden } from './quint-flowers.js';
import { sketch } from './sketch.js';

const GEMS = ['RUBY', 'OPAL', 'TOPAZ', 'PEARL', 'EMERALD', 'DIAMOND'];
// None of these are in the question bank, so nothing is given away.
const ASKED = [['Name a party food', ['Lechon!', 'Cake!', 'Pancit!']], ['Name an excuse for being late', ['Traffic!', 'Traffic!', 'I’m here na!']], ['Name a thing titas say', ['Kain na!', 'Ang laki mo na!', 'Sino ’yan?']]];
const LIES = [['Who did it?', ['Not me!', 'Not me!', 'I was asleep!']], ['Who’s lying?', ['They are!', 'You are!', 'Why me?']], ['Who can you trust?', ['Me!', 'Me!', 'Nobody!']]];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const art = {
  bingo: garden,
  wheel: () => `<div class="moon"><div class="round"><div class="wheel">${wheelSVG()}</div>${[[0, 12], [5, 9], [1, 10], [7, 13], [9, 9], [3, 11], [4, 10], [10, 12], [11, 14]].map(([n, s], i) => `<i style="--a:${i * 40 + 14}deg;--z:${s}">${WEDGES[n].f}</i>`).join('')}</div></div>${[[12, 30], [84, 16], [70, 44], [30, 58], [93, 62]].map(([x, y], i) => `<i class="star" style="--x:${x}%;--y:${y}%;--t:${4 + i % 3}s;--d:${-i * 1.4}s"></i>`).join('')}`,
  feud: () => { const who = [[0, 1], [1, 0], [0, 3], [1, 2], [0, 2], [1, 3], [0, 0], [1, 1]]; return `<div class="choir">${who.map(([t, n], i) => `<div class="${i < 4 ? 'rear' : 'front'}" style="--i:${i % 4}"><svg viewBox="-42 -46 84 98" aria-hidden="true"><g class="bob" style="animation-delay:${-i * .37}s;animation-duration:${1.3 + i % 3 * .25}s">${PEOPLE[t][n]}</g></svg></div>`).join('')}<b class="call c0"></b><b class="call c1"></b><b class="call c2"></b></div>`; },
  doodle: () => `<div class="sheet"><svg viewBox="0 0 100 100"><g class="ink"></g><g class="pen"><g transform="scale(.42)">${PENCIL_MAN}</g></g></svg></div>`,
  ruse: () => { const who = [[0, 2], [1, 0], [0, 3], [1, 2], [0, 0], [1, 1], [0, 1], [1, 3]]; return `${[[9, 26, 3], [22, 44, 2], [48, 30, 2.6], [57, 50, 1.8], [36, 20, 1.6]].map(([x, y, s], i) => `<i class="glow" style="--x:${x}%;--y:${y}%;--s:${s};--t:${3 + i % 3}s;--d:${-i * .8}s"></i>`).join('')}<div class="choir masks">${who.map(([t, n], i) => `<div class="${i < 4 ? 'rear' : 'front'}" style="--i:${i % 4}"><svg viewBox="-42 -46 84 98" aria-hidden="true">${masked(t, n, i)}</svg></div>`).join('')}<b class="call c0"></b><b class="call c1"></b><b class="call c2"></b></div>`; }
};
export const opening = (game) => `<div class="view" aria-hidden="true">${art[game]()}</div><section class="hello"><h1>${esc(NAMES[game])}</h1><p class="play" aria-hidden="true"></p><p class="lede">${esc(SHOW[game].line)}</p></section>`;

// Sets the small game going, until the box is gone.
export function play(box, game) {
  const line = box.querySelector('.play'), waits = []; let n = 0;
  const later = (ms, f) => waits.push(setTimeout(() => { if (box.isConnected) f(); else waits.forEach(clearTimeout); }, ms));
  const spell = () => {
    const w = GEMS[n++ % GEMS.length]; line.innerHTML = [...w].map((c) => `<i><b>${c}</b></i>`).join(''); const L = [...line.children];
    if (calm) return L.forEach((e) => e.classList.add('on'));
    L.map((e) => [Math.random(), e]).sort((a, b) => a[0] - b[0]).forEach(([, e], i) => later(700 + i * 420, () => e.classList.add('on')));
    later(700 + L.length * 420 + 2200, spell);
  };
  const ask = () => {
    const [q, L] = ASKED[n++ % ASKED.length], calls = [...box.querySelectorAll('.call')]; line.innerHTML = `<span>${esc(q)}</span>`;
    calls.forEach((e, i) => { e.classList.remove('on'); later(calm ? 0 : 1100 + i * 750, () => { e.textContent = L[i]; e.classList.add('on'); }); });
    if (!calm) { later(6000, () => calls.forEach((e) => e.classList.remove('on'))); later(6500, ask); }
  };
  const draw = () => {
    const D = DOODLES[n++ % DOODLES.length], svg = box.querySelector('.sheet svg'), ink = svg.querySelector('.ink'), ms = calm ? 1 : 3600; ink.style.opacity = '';
    line.innerHTML = [...D.n].map((c) => (c === ' ' ? '<s></s>' : `<i><b>${c}</b></i>`)).join(''); const L = [...line.querySelectorAll('i')].map((e) => [Math.random(), e]).sort((a, b) => a[0] - b[0]);
    L.forEach(([, e], i) => later(calm ? 0 : ms * (.4 + .6 * (i + 1) / L.length), () => e.classList.add('on')));
    sketch(svg, D.d, COLORS[D.c], ms, () => { if (!calm) { later(2000, () => { ink.style.opacity = 0; }); later(2500, draw); } });
  };
  const deny = () => {
    const [q, L] = LIES[n++ % LIES.length], calls = [...box.querySelectorAll('.call')], who = [...box.querySelectorAll('.slip')]; line.innerHTML = `<span>${esc(q)}</span>`;
    calls.forEach((e, i) => { e.classList.remove('on'); later(calm ? 0 : 1100 + i * 850, () => { e.textContent = L[i]; e.classList.add('on'); }); });
    if (calm) return; const w = who[Math.floor(Math.random() * who.length)]; later(4300, () => w.classList.add('off')); later(6300, () => { w.classList.remove('off'); calls.forEach((e) => e.classList.remove('on')); }); later(7000, deny);
  };
  const go = { wheel: spell, feud: ask, doodle: draw, ruse: deny }[game]; if (go) go();
}
