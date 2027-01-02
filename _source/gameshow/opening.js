// What stands behind "How do you want to play?". Each game opens on a whole little world, the way Flight does with its planet: a sky, ground from edge to edge, and somebody busy on it.
// They are the same worlds as on the cards of the home page (worlds.js), drawn bigger. Here the game plays itself on them, small, over and over:
// Carat spells a gem, and the wheel throws stones when it's done. Chorus answers a question on its board. Easel draws a picture and the word fills in.
// Petal's butterfly goes from flower to flower. In Differ something changes on one of two houses, and gets a ring. In Ruse everybody says it wasn't them, and now and then a mask slips. In Simmer the pot goes off with every order. In Seek the glass goes looking for whatever is asked.
// A world has a shadow root of its own, so its styles and the big screen's never touch.
import { tideWorld } from './tide-world.js';
import { simmerWorld } from './simmer-world.js';
import { snatchWorld } from './snatch-world.js';
import { moversWorld } from './movers-world.js';
import { heistWorld } from './heist-world.js';
import { shoveWorld } from './shove-world.js';
import { NAMES, WEDGES, PEOPLE, wheelSVG, esc, DOODLES, PENCIL_MAN, who, person, headOf, palm } from './common.js';
import { masked } from './masked.js';
import { COLORS } from './doodle-rules.js';
import { petals, GRADS } from './quint-flowers.js';
import { sketch } from './sketch.js';
import { worlds } from './worlds.js';
import { seekWorld } from './seek-world.js';
import { GUESTS } from './guests.js';
import { GUEST_WORLDS } from './guest-art.js';
import MOVES from './worlds.css';
import FRAME from './opening.css';
// Tempo's and Shade's scenes are the ones of their own opening pages (spark/ and shade/), which build-home.mjs puts together out of the same files.
import { tempoScene } from '../small/tempo-scene.js';
import { shadeScene } from '../small/shade-scene.js';
import HILLS from '../small/world.css';
import TEMPO_LOOK from '../small/tempo-scene.css';
import SHADE_LOOK from '../small/shade-scene.css';
import SMALL from './small-landing.css';

const GEMS = ['RUBY', 'OPAL', 'TOPAZ', 'PEARL', 'EMERALD', 'DIAMOND'];
// None of these are in the question bank, so nothing is given away.
const ASKED = [['Name a party food', ['Lechon!', 'Cake!', 'Pancit!']], ['Name an excuse for being late', ['Traffic!', 'Traffic!', 'I’m here na!']], ['Name a thing titas say', ['Kain na!', 'Ang laki mo na!', 'Sino ’yan?']]];
const LIES = [['Who did it?', ['Not me!', 'Not me!', 'I was asleep!']], ['Who’s lying?', ['They are!', 'You are!', 'Why me?']], ['Who can you trust?', ['Me!', 'Me!', 'Nobody!']]];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const W = worlds({ PEOPLE, who, person, headOf, palm, WEDGES, masked, K: Object.fromEntries([...'QUINT'].map((l, i) => [l, () => petals(i)])), DEFS: `<svg width="0" height="0" style="position:absolute"><defs>${GRADS}</defs></svg>` });
const game = new URLSearchParams(location.search).get('game'); // the crowd on Seek's hill is only drawn where it's needed
const art = {
  ...GUEST_WORLDS,
  wheel: [W.CARAT, (w) => `${w.far}<div class="wheelbox"><div class="wheel">${wheelSVG()}</div><b class="pin"></b></div>${w.stars}${w.near}<div class="ride">${w.cart}</div>`],
  feud: [W.CHORUS, (w) => `${w.beams}${w.bits}${w.stage}${w.frame}<div class="screen"><div class="board">${[1, 2, 3].map((n) => `<div class="slot"><b>${n}</b><span></span></div>`).join('')}</div></div>${w.cup}${w.team0}${w.team1}<span class="says s0"></span><span class="says s1"></span>`],
  doodle: [W.EASEL, (w) => `${w.far}${w.hill}${w.stand}<div class="page"><svg viewBox="0 0 100 100"><g class="ink"></g><g class="pen"><g transform="scale(.5)">${PENCIL_MAN}</g></g></svg></div>${w.crayons}<span class="says c0">?</span>`],
  bingo: [W.QUINT, (w) => `${w.far}${w.petals}${w.back}<div class="row">${w.row}</div>${w.hill}${w.butterfly}`],
  differ: [W.DIFFER, (w) => `${w.far}${w.birds}${w.hill}<div class="guests">${w.twins}</div>${w.front}`],
  ruse: [W.RUSE, (w) => `${w.far}${w.bats}<div class="guests">${w.guests}</div>${w.hedge}<span class="says s0"></span><span class="says s1"></span>`],
  seek: [game === 'seek' ? seekWorld() : {}, (w) => `${w.far}${w.hill}${w.back}${w.mid}${w.front}${w.spy}`],
  tide: [tideWorld(), (w) => w.far],
  snatch: [snatchWorld(), (w) => w.far],
  simmer: [simmerWorld(), (w) => w.far],
  movers: [moversWorld(), (w) => w.far],
  shove: [shoveWorld(), (w) => w.far],
  heist: [heistWorld(), (w) => w.far]
};
export const opening = (game, name = NAMES[game], line = SHOW[game].line) => `<div class="view" aria-hidden="true"></div><section class="hello"><h1>${esc(name)}</h1><p class="play" aria-hidden="true"></p><p class="lede">${esc(line)}</p></section>`;
// The same world behind a game's landing page on the big screen (how to play, host.js), with the words next to it.
const small = {
  tempo: [TEMPO_LOOK, `${W.TEMPO.sky}${W.TEMPO.town}`, W.TEMPO.top, tempoScene],
  shade: [SHADE_LOOK, `${W.SHADE.town}${W.SHADE.beams}`, W.SHADE.top, shadeScene]
};
export const hasWorld = (game) => !!(art[game] || small[game]);
export function landing(el, game) {
  const a = el.querySelector('.art'), t = el.lastElementChild; a.outerHTML = '<div class="view told" aria-hidden="true"></div>'; el.classList.add('scenic'); t.classList.add('tells');
  if (!t.querySelector('ul') && game !== 'bingo') t.querySelector('.lede').insertAdjacentHTML('beforebegin', '<p class="play" aria-hidden="true"></p>'); (small[game] ? playSmall : play)(el, game);
}
function playSmall(el, game) {
  const [look, far, top, scene] = small[game], tells = el.querySelector('.tells'), line = el.querySelector('.play'), root = el.querySelector('.view').attachShadow({ mode: 'open' }), box = (e) => e.getBoundingClientRect();
  root.innerHTML = `<style>${HILLS}${look}${SMALL}</style><div class="small ${game}"><div class="world">${far}</div><div class="hang">${top}</div><div class="hang m">${top}</div><div class="moon"></div></div>`;
  const stand = () => { if (el.isConnected) el.style.setProperty('--sheet', `${tells.offsetTop}px`); else removeEventListener('resize', stand); }; addEventListener('resize', stand); stand();
  // Shade's odd tile is one that can be seen whole: beside the words, or above them on a screen held upright, and clear of the dock.
  scene(root.querySelector('.moon'), line, (b) => { const v = box(el), t = box(tells), up = innerHeight >= innerWidth, k = b.width * .12; return b.left > v.left + k && b.right < (up ? v.right : t.left) - k && b.bottom < (up ? t.top : v.bottom - 70); }).start();
}

// Draws the world and sets the small game going, until the box is gone.
export function play(box, game) {
  const line = box.querySelector('.play') || document.createElement('p'), pick = box.querySelector('.pick,.tells'), [w, draw] = art[game], waits = []; let n = 0;
  const root = box.querySelector('.view').attachShadow({ mode: 'open' }), $ = (q) => root.querySelector(q), all = (q) => [...root.querySelectorAll(q)];
  root.innerHTML = `<style>${MOVES}${FRAME}</style><div class="scene w-${game}"><i class="earth"></i>${draw(w)}</div><div class="sky">${w.top}</div><div class="sky m">${w.top.replace(/^<svg width="0".*?<\/svg>/, '')}</div>`;
  // The world stands on the sheet when the sheet lies along the bottom.
  const stand = () => { if (box.isConnected) box.style.setProperty('--sheet', `${pick.offsetTop}px`); else removeEventListener('resize', stand); };
  addEventListener('resize', stand); stand();
  const later = (ms, f) => waits.push(setTimeout(() => { if (box.isConnected) f(); else waits.forEach(clearTimeout); }, ms));
  const tiles = (word) => { line.innerHTML = [...word].map((c) => (c === ' ' ? '<s></s>' : `<i><b>${c}</b></i>`)).join(''); return [...line.querySelectorAll('i')].map((e) => [Math.random(), e]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); };
  const spin = game === 'wheel' && !calm && $('.wheel').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 48000, iterations: Infinity });
  const shine = () => {
    const l = document.createElement('i'); l.className = 'light'; $('.scene').append(l); spin.updatePlaybackRate(9); later(1100, () => spin.updatePlaybackRate(1));
    l.animate([{ transform: 'scale(.15)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'scale(1) rotate(45deg)', opacity: 0 }], { duration: 1700, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => l.remove();
    for (let i = 0; i < 7; i++) {
      const b = document.createElement('b'), x = (i - 3) * 105 + Math.random() * 40 - 20, up = -40 - Math.random() * 70; b.className = 'toss'; b.innerHTML = WEDGES[[0, 1, 4, 5, 7, 9, 10][i]].f; $('.scene').append(b);
      b.animate([{ transform: 'scale(.2)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${x * .55}%,${up}%) rotate(${x * .7}deg)`, offset: .38, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x * 1.5}%,760%) rotate(${x * 2.8}deg)` }], { duration: 1500 + Math.random() * 400 }).onfinish = () => b.remove();
    }
  };
  const spell = () => {
    const L = tiles(GEMS[n++ % GEMS.length]); if (calm) return L.forEach((e) => e.classList.add('on'));
    L.forEach((e, i) => later(700 + i * 420, () => e.classList.add('on'))); later(700 + L.length * 420, shine); later(700 + L.length * 420 + 2600, spell);
  };
  const say = (t, text) => { const e = all('.says')[t]; if (text) e.textContent = text; e.classList.toggle('on', !!text); };
  // A second helping of the same answer isn't on the board.
  const ask = () => {
    const [q, L] = ASKED[n++ % ASKED.length], slots = all('.slot'), board = $('.board'), teams = [all('.t0 .p:not(.far)'), all('.t1 .p:not(.far)')], got = []; line.innerHTML = `<span>${esc(q)}</span>`;
    slots.forEach((e) => e.classList.remove('up', 't1'));
    L.forEach((a, i) => {
      const t = i % 2, who = teams[t][i % 3 ? 0 : 1], new_ = !got.includes(a), slot = slots[[1, 0, 2][i]]; got.push(a);
      const flip = () => { if (!new_) return; slot.lastChild.textContent = a.replace(/!$/, ''); slot.classList.toggle('t1', t === 1); slot.classList.add('up'); };
      if (calm) return flip();
      later(1100 + i * 1500, () => { say(t, a); who.classList.add('hop'); }); later(1700 + i * 1500, () => { if (new_) flip(); else board.classList.add('no'); });
      later(2350 + i * 1500, () => { say(t, ''); who.classList.remove('hop'); board.classList.remove('no'); });
    });
    if (!calm) later(1100 + L.length * 1500 + 1900, ask);
  };
  const doodle = () => {
    const D = DOODLES[n++ % DOODLES.length], L = tiles(D.n), ms = calm ? 1 : 3600, scene = $('.scene'); scene.classList.remove('got'); $('.ink').style.opacity = ''; say(0, '?');
    L.forEach((e, i) => later(calm ? 0 : ms * (.4 + .6 * (i + 1) / L.length), () => e.classList.add('on')));
    sketch($('.page svg'), D.d, COLORS[D.c], ms, () => { say(0, '!'); scene.classList.add('got'); if (calm) $('.pen').setAttribute('transform', 'translate(96 70) rotate(24)'); else { later(2200, () => { $('.ink').style.opacity = 0; }); later(2700, doodle); } });
  };
  // The butterfly picks another flower, and all five open up for it.
  const REST = [[-26, 272], [84, 192], [200, 140], [318, 196], [428, 276]], sit = (i) => `translate(calc(var(--k)*${REST[i][0] - 200}),calc(var(--k)*${REST[i][1] - 26})) rotate(${i < 2 ? -14 : 12}deg)`; let perch = 2;
  const visit = () => {
    const b = $('.butterfly'), from = perch; if (!n++) { b.style.transform = sit(perch); return calm || later(1800, visit); }
    while (perch === from) perch = Math.floor(Math.random() * 5);
    const mid = (REST[from][0] + REST[perch][0]) / 2 - 200, high = Math.max(20, Math.min(REST[from][1], REST[perch][1]) - 110); $('.scene').classList.add('five'); b.classList.add('fly'); b.style.transform = sit(perch);
    b.animate([{ transform: sit(from), easing: 'ease-out' }, { transform: `translate(calc(var(--k)*${mid}),calc(var(--k)*${high})) rotate(${REST[perch][0] > REST[from][0] ? 26 : -26}deg)`, easing: 'ease-in' }, { transform: sit(perch) }], { duration: 1500 }).onfinish = () => b.classList.remove('fly');
    later(2100, () => $('.scene').classList.remove('five')); later(3600, visit);
  };
  const deny = () => {
    const [q, L] = LIES[n++ % LIES.length], masks = all('.slip'), wins = all('.win'); line.innerHTML = `<span>${esc(q)}</span>`; if (calm) return say(0, L[0]);
    L.slice(0, 2).forEach((a, i) => { later(1000 + i * 900, () => say(i, a)); later(3700, () => say(i, '')); }); later(4000, () => say(0, L[2])); later(6000, () => say(0, ''));
    const m = masks[n % masks.length], d = wins[Math.floor(Math.random() * wins.length)]; later(3000, () => d.classList.add('dark')); later(4600, () => m.classList.add('off')); later(6400, () => { m.classList.remove('off'); d.classList.remove('dark'); }); later(7200, deny);
  };
  // Something changes on one of the two houses. It gets a ring, and changes back.
  const WHAT = [['What changed?', 'The hat!'], ['What changed?', 'The door!'], ['What changed?', 'The window!'], ['What changed?', 'The flowers!'], ['What changed?', 'A visitor!'], ['What changed?', 'The scarf!']]; let bag = [];
  const change = () => {
    if (!bag.length) bag = WHAT.map((_, i) => i).sort(() => Math.random() - .5); const i = n++ ? bag.pop() : (bag = bag.filter((x) => x), 0), e = root.querySelector(`.h${Math.random() < .5 ? 0 : 1} .e${i}`), tell = (t) => { line.innerHTML = `<span>${t}</span>`; };
    if (calm) { e.classList.add('on', 'got'); return tell(WHAT[i][1]); }
    tell(WHAT[i][0]); later(500, () => e.classList.add('on')); later(2000, () => { e.classList.add('got'); tell(WHAT[i][1]); }); later(4100, () => e.classList.remove('got')); later(4500, () => e.classList.remove('on')); later(5000, change);
  };
  // The glass looks for what it's asked, and whoever it finds jumps for joy.
  const seek = () => {
    const L = all('.find'), e = L[n++ % L.length], d = e.dataset, g = $('.spyer'), look = () => { $('.under').innerHTML = `<g transform="translate(0 ${-124 + d.h * d.s / 2}) scale(${d.s})">${e.innerHTML}</g>`; };
    line.innerHTML = `<span>I spy ${d.n}</span>`; const go = () => { g.style.transform = `translate(calc(var(--k)*${d.x - 200}),calc(var(--k)*${d.y - 294}))`; }; if (calm || n === 1) { go(); look(); return calm || later(2600, seek); }
    later(700, () => { g.classList.add('on-way'); go(); }); later(1750, () => { look(); g.classList.remove('on-way'); }); later(1950, () => e.classList.add('yes')); later(3500, () => e.classList.remove('yes')); later(4300, seek);
  };
  // The score goes back and forth.
  const push = () => { const a = [38, 52, 61, 47, 55][n++ % 5]; line.innerHTML = `<span>Coral ${a}%, Marine ${100 - a - 3}%</span>`; if (!calm) later(1900, push); };
  // Orders come in, one after the other, and with each one the pot goes off.
  const cookUp = () => { const [d, k, p] = [['Tapsilog', 'Mango', 48], ['Halo-halo', 'Ube', 45], ['Sinigang', 'Mango', 52], ['Siopao', 'Ube', 41], ['Lumpia', 'Mango', 36]][n++ % 5]; line.innerHTML = `<span>${d}! ₱${p} for ${k}</span>`; if (calm) return; const e = $('.scene'); e.classList.add('boil'); later(1100, () => e.classList.remove('boil')); later(2200, cookUp); };
  // One mission after the other.
  const bash = () => { const t = ['Keep singing!', 'Pack the box!', 'Keep the crown!', 'Pass the bomb!', 'Mind the panda!'][n++ % 5]; line.innerHTML = `<span>${t}</span>`; if (calm) return; const e = $('.scene'); e.classList.add('bash'); later(900, () => e.classList.remove('bash')); later(2200, bash); };
  // One getaway after the other, and with each one the light sweeps over the lawn.
  const sneak = () => { const [w, p] = [['The lechon', 600], ['Lolo’s watch', 150], ['The rice cooker', 250], ['The karaoke machine', 600], ['The last ube', 300]][n++ % 5]; line.innerHTML = `<span>${w} is gone! ₱${p}</span>`; if (calm) return; const e = $('.scene'); e.classList.add('found'); later(1600, () => e.classList.remove('found')); later(3400, sneak); };
  // The sofa goes up, and the two under it say so.
  const heave = () => { const t = ['Sofa. It takes two.', 'Piano. It takes three.', 'Chicken. Good luck.', 'Lamp. Out the window.', 'Fridge. Mind the door.'][n++ % 5]; line.innerHTML = `<span>${t}</span>`; if (calm) return; const e = $('.scene'); e.classList.add('heave'); later(950, () => e.classList.remove('heave')); later(2800, heave); };
  // Somebody makes off with a flag, somebody goes after them, and it can go either way.
  const raid = () => { const t = ['Moon has your flag!', 'Get them!', 'Tagged! Sun gets it back', 'Now you go!', 'Sun has their flag!', 'Run home!', 'Sun 1, Moon 0'][n++ % 7]; line.innerHTML = `<span>${t}</span>`; if (calm) return; const e = $('.scene'); if (/!$/.test(t)) { e.classList.add('raid'); later(1000, () => e.classList.remove('raid')); } later(1900, raid); };
  // A game with pages of its own says its lines one after the other (guests.js). acts = with which of them its picture does what it does on the home page (.zap in worlds.css).
  const guest = () => { const { says: L, acts = [] } = GUESTS[game], i = n++ % L.length; line.innerHTML = `<span>${esc(L[i])}</span>`; if (calm) return; if (acts.includes(i)) { const e = $('.scene'); e.classList.add('zap'); later(1750, () => e.classList.remove('zap')); } later(2400, guest); };
  ({ snatch: raid, heist: sneak, tide: push, simmer: cookUp, movers: heave, shove: bash, differ: change, wheel: spell, feud: ask, doodle, bingo: visit, ruse: deny, seek }[game] || guest)();
}
