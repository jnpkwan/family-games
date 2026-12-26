// Quint's garden: five kinds of flower, one for each column, with their leaves, the butterfly on the free square, and the bouquet you win.
// Everything is drawn here and nowhere else. A flower is a picture made once and stamped wherever it's needed, so a bed of 75 stays light.
// Quint's card on the home page uses petals() and GRADS from here too (build-home.mjs), so this file imports nothing.
const R = (n) => Array.from({ length: n }, (_, i) => i), ring = (n, d, o = 0, s = 1, f = '') => R(n).map((i) => `<path d="${d}" transform="rotate(${+(i * 360 / n + o).toFixed(1)}) scale(${s})" ${f}/>`).join('');
export const GRADS = `<radialGradient id="gQ" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".2" stop-color="#FFC21F"/><stop offset=".46" stop-color="#FFE9A8"/><stop offset=".66" stop-color="#fff"/><stop offset="1" stop-color="#FFF3F0"/></radialGradient><radialGradient id="gU" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".25" stop-color="#C7281E"/><stop offset=".6" stop-color="#FF5B45"/><stop offset="1" stop-color="#FF8B70"/></radialGradient><radialGradient id="gI" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".25" stop-color="#FFA800"/><stop offset=".7" stop-color="#FFD02E"/><stop offset="1" stop-color="#FFE678"/></radialGradient><radialGradient id="gN" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".22" stop-color="#4A2FC4"/><stop offset=".62" stop-color="#7C5CF5"/><stop offset="1" stop-color="#B9A4FF"/></radialGradient><radialGradient id="gT" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".2" stop-color="#C21D6B"/><stop offset=".65" stop-color="#F5539A"/><stop offset="1" stop-color="#FFA3C7"/></radialGradient><radialGradient id="gC" cx=".4" cy=".32"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#FFF4DC"/></radialGradient><linearGradient id="gL" x1="0" x2="1"><stop offset="0" stop-color="#0E7C6B"/><stop offset=".5" stop-color="#2BB391"/><stop offset=".5" stop-color="#189A7E"/><stop offset="1" stop-color="#0C6E60"/></linearGradient><linearGradient id="gL2" x1="0" x2="1"><stop offset="0" stop-color="#075A5C"/><stop offset=".5" stop-color="#108078"/><stop offset=".5" stop-color="#0B6D69"/><stop offset="1" stop-color="#064E52"/></linearGradient><radialGradient id="gS"><stop offset=".72" stop-color="#00303C" stop-opacity=".3"/><stop offset="1" stop-color="#00303C" stop-opacity="0"/></radialGradient>`;
const SHADE = 'stroke="rgba(60,10,40,.13)" stroke-width=".8"';
// Frangipani, poppy, gerbera, cosmos, dahlia. Each is about 100 wide around 0,0.
const KINDS = [
  /* Q */ () => ring(5,'M0 0C-20 -6 -33 -28 -21 -43C-10 -54 14 -51 20 -36C25 -22 14 -8 0 0Z',0,1,`fill="url(#gQ)" stroke="rgba(190,120,90,.3)" stroke-width=".8"`)+ring(5,'M0 -4C-3 -16 -4 -26 -1 -37',8,1,'fill="none" stroke="rgba(225,150,60,.35)" stroke-width="1"'),
  /* U */ () => ring(3,'M0 2C-36 -2 -44 -34 -26 -46C-16 -51 -8 -45 0 -48C9 -51 20 -51 28 -44C44 -30 34 -2 0 2Z',30,1.02,`fill="url(#gU)" ${SHADE}`)+ring(3,'M0 2C-30 -4 -36 -30 -21 -40C-13 -45 -6 -40 0 -43C8 -45 17 -45 23 -38C36 -26 28 -4 0 2Z',90,.95,`fill="url(#gU)" ${SHADE}`)+R(18).map(i=>`<g transform="rotate(${i*20})"><path d="M0 -16V-25" stroke="#3A0F16" stroke-width="1"/><circle cy="-26" r="1.9" fill="#3A0F16"/></g>`).join(''),
  /* I */ () => ring(16,'M0 0C-8 -14 -8 -40 0 -50C8 -40 8 -14 0 0Z',11,1,`fill="url(#gI)" stroke="rgba(190,100,0,.28)" stroke-width=".7"`)+ring(16,'M0 0C-7 -12 -7 -34 0 -42C7 -34 7 -12 0 0Z',0,1,`fill="url(#gI)" stroke="rgba(190,100,0,.3)" stroke-width=".7"`)+R(24).map(i=>`<circle cy="-20" r="2.1" fill="#C8590A" transform="rotate(${i*15})"/>`).join(''),
  /* N */ () => ring(8,'M0 0C-15 -10 -19 -38 -11 -47C-8 -50 -4 -46 0 -49C4 -46 8 -50 11 -47C19 -38 15 -10 0 0Z',0,1,`fill="url(#gN)" stroke="rgba(40,10,120,.25)" stroke-width=".8"`)+ring(8,'M0 -14V-38M-4 -16L-7 -36M4 -16L7 -36',0,1,'fill="none" stroke="rgba(50,20,150,.22)" stroke-width="1"')+R(20).map(i=>`<circle cy="${i%2?-20:-23}" r="1.9" fill="#FFD75A" transform="rotate(${i*18})"/>`).join(''),
  /* T */ () => [[14,0,1],[14,13,.86],[12,4,.7],[12,18,.55]].map(([n,o,s])=>ring(n,'M0 0C-12 -14 -12 -36 0 -50C12 -36 12 -14 0 0Z',o,s,`fill="url(#gT)" stroke="rgba(130,0,70,.28)" stroke-width=".8"`)).join('')
];
export const petals = (k) => KINDS[k]();
export const leaf = (x, y, l, r, f = 'gL') => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${l / 100})" d="M0 0C-26 -26 -26 -72 0 -100C26 -72 26 -26 0 0Z" fill="url(#${f})"/>`;
const WINGS = '<path d="M0 -6C-14 -40 -50 -40 -46 -12C-44 4 -20 6 0 0Z" fill="#FFC93C"/><path d="M0 0C-20 0 -36 14 -28 30C-18 42 -4 24 0 4Z" fill="#FF9A2E"/><path d="M-12 -14C-20 -28 -36 -30 -36 -16C-34 -8 -20 -8 -12 -14Z" fill="#FFF0B0" opacity=".75"/>';
export const BUTTERFLY = `<svg class="fly" viewBox="-54 -54 108 108" aria-hidden="true"><g class="wing">${WINGS}</g><g transform="scale(-1 1)"><g class="wing">${WINGS}</g></g><path d="M0 -14V22" stroke="#0B3B44" stroke-width="5" stroke-linecap="round"/><path d="M0 -14C-4 -26 -10 -30 -14 -32M0 -14C4 -26 10 -30 14 -32" fill="none" stroke="#0B3B44" stroke-width="2.4" stroke-linecap="round"/></svg>`;

const url = (body, box) => `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box}'>${body}</svg>`.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
const only = (...ids) => `<defs>${GRADS.match(/<(radial|linear)Gradient.*?<\/\1Gradient>/g).filter((g) => ids.some((id) => g.includes(`id="${id}"`))).join('')}</defs>`;
const ID = ['gQ', 'gU', 'gI', 'gN', 'gT'], TWO = 'M0 0C-30 -14 -52 -4 -58 18C-34 22 -12 16 0 0Z';
// The pictures, as classes: .f0 to .f4 for the flowers, .lf for two leaves behind one.
if (typeof document !== 'undefined') {
  const s = document.createElement('style');
  s.textContent = `${ID.map((id, k) => `.f${k}::before{background-image:${url(`${only(id, 'gS')}<circle cy='4' r='56' fill='url(#gS)'/>${petals(k)}`, '-60 -60 120 120')}}`).join('')}.lf::after{background-image:${url(`${only('gL')}<path d='${TWO}' fill='url(#gL)' transform='rotate(12)'/><path d='${TWO}' fill='url(#gL)' transform='rotate(172)'/>`, '-60 -60 120 120')}}`;
  document.head.append(s);
}
export const PETALS = ['#FFFFFF', '#FF8B70', '#FFD94F', '#B9A4FF', '#FFA3C7'];
// One flower, as wide as its font. What's in the middle is a number, a letter, or nothing.
export const flower = (k, mid = '', cls = '', style = '') => `<i class="fl f${k} ${cls}" style="${style}"><b>${mid}</b></i>`;
// Petals drifting down behind everything. edge = only along the sides, where nobody's reading.
export const drift = (n = 9, edge = false) => `<div class="drifts" aria-hidden="true">${R(n).map((i) => `<i style="left:${edge ? (i % 2 ? 91 + i * 5 % 8 : i * 5 % 7 - 4) : (i * 37 + 9) % 100}%;--c:${PETALS[i % 5]};--t:${11 + i * 5 % 7}s;--d:${-i * 3.1}s;--z:${1 + i * 7 % 5 / 5}"></i>`).join('')}</div>`;

/* ---------- the bouquet ---------- */
// Where the flowers go, from the back to the front, in flower widths from the middle. 24 of them (a full house) are the whole garden in one bunch.
const both = (L) => L.flatMap(([x, y, r]) => [[-x, y, -r], [x, y, r]]);
const [A4, A5, A8] = [both([[1.16, .1, 24], [.45, -.72, 8]]), both([[1.27, .16, 26], [.74, -.52, 14]]), both([[1.38, .02, 26], [.77, -.68, 14]])];
const DOME = { 4: A4, 5: [...A5, [0, -1.06, 0]], 8: [...A8, [0, -1.14, 0], ...both([[.72, .44, 12]]), [0, -.08, 0]] };
const BALL = [4, 5, 6, 5, 4].flatMap((n, r) => R(n).map((i) => { const x = (i - (n - 1) / 2) * .69; return [x, -1.78 + r * .59 + x * x * .09, x * 14]; }));
const dome = (n) => (DOME[n] || BALL).slice(0, n);
const RIBBON = '<path d="M-6 6C-30 40 -34 62 -46 84L-26 80L-20 96C-8 66 2 40 4 8Z" fill="#E33A86"/><path d="M6 6C30 40 34 62 46 84L26 80L20 96C8 66 -2 40 -4 8Z" fill="#F5539A"/><path d="M0 0C-26 -34 -64 -30 -60 -4C-58 20 -24 20 0 0Z" fill="#FF7FB2"/><path d="M0 0C26 -34 64 -30 60 -4C58 20 24 20 0 0Z" fill="#FF7FB2"/><path d="M-8 -2C-26 -18 -44 -16 -44 -4C-42 8 -22 8 -8 -2Z" fill="#D92E7C"/><path d="M8 -2C26 -18 44 -16 44 -4C42 8 22 8 8 -2Z" fill="#D92E7C"/><rect x="-13" y="-13" width="26" height="24" rx="9" fill="#FFA3C7"/>';
// L = [[kind, what's in the middle], …]. free = the butterfly had a square in it, so it comes along. Sized by its font: 1em = one flower, 4em wide and 5em tall.
let bq = 0;
export function bouquet(L, free) {
  const P = dome(L.length), many = L.length > 8, z = many ? .8 : L.length > 5 ? 1.02 : 1.24, id = `b${bq++}`;
  const G = only('gL', 'gL2').replace(/id="/g, `id="${id}`), lf = (l, r, f) => leaf(0, 118, l, r, id + f);
  const back = [[175, -62, 'gL2'], [175, 62, 'gL2'], [210, -44, 'gL2'], [210, 44, 'gL2'], [250, -22, 'gL2'], [250, 22, 'gL2'], [262, 0, 'gL2'], [140, -72, 'gL'], [140, 72, 'gL'], [190, -34, 'gL'], [190, 34, 'gL']].map((a) => lf(...a)).join('');
  const stems = [[-1.27, .1], [-.7, -.5], [0, -.9], [.7, -.5], [1.27, .1]].map(([x, y]) => `<path d="M${x * 95} ${y * 100}Q${x * 20} 110 ${-x * 5} 175T${-x * 42} 258" fill="none" stroke="#0C6E60" stroke-width="7" stroke-linecap="round"/>`).join('');
  // The row reads from left to right, whatever order they're drawn in. The big bunch is mixed.
  const across = P.map((p, i) => i).sort((a, b) => P[a][0] - P[b][0]), turn = P.map((p, i) => (many ? i * 7 % P.length : across.indexOf(i)));
  const at = (x, y) => `left:${(2 + x * .95 - z / 2).toFixed(3)}em;top:${(2 + y * .95 - z / 2).toFixed(3)}em`, end = many ? L.length * .05 : L.length * .12;
  return `<div class="bouq${many ? ' many' : ''}" aria-hidden="true"><svg class="grow" viewBox="-200 -200 400 500">${G}${back}${stems}</svg>${turn.map((j) => L[j]).map(([k, mid], i) => `<div style="${at(P[i][0], P[i][1])};width:${z}em;height:${z}em;--i:${many ? i * .42 : i}"><span style="font-size:${z}em">${flower(k, mid, '', `--r:${(P[i][2] * 2.5 + i * 11).toFixed(0)}deg`)}</span></div>`).join('')}${free ? `<div class="perch" style="--e:${end.toFixed(2)}s">${BUTTERFLY}</div>` : ''}<svg class="tie" style="--e:${end.toFixed(2)}s" viewBox="-200 -200 400 500"><g transform="translate(0 175)">${RIBBON}</g></svg></div>`;
}

/* ---------- the garden on the first screen ---------- */
// [kind, x, y, size, turn, far away]. One planting for wide screens and one for tall ones, both 900 wide.
const WIDE = { h: 420, leaves: [[75, 440, 360, -24, 'gL2'], [225, 450, 392, -8, 'gL2'], [392, 450, 400, 8, 'gL2'], [566, 450, 375, 20, 'gL2'], [150, 450, 300, -16], [316, 450, 325, 3], [490, 450, 308, 15], [666, 450, 300, 26], [16, 450, 283, -12]], F: [[2, 60, 230, 208, 0, 1], [3, 640, 178, 200, 0, 1], [4, 392, 190, 242, 0], [0, 208, 262, 275, 12], [1, 585, 300, 290, 8], [2, 400, 378, 250, 0], [4, 60, 398, 225, 0], [3, 770, 385, 235, 10]] };
const TALL = { h: 560, leaves: [[92, 520, 440, -32, 'gL2'], [760, 520, 460, 28, 'gL2'], [460, 540, 485, 4, 'gL2'], [276, 520, 345, -14], [622, 520, 368, 18], [23, 540, 345, -8], [876, 540, 345, 8]], F: [[3, 60, 265, 276, 10, 1], [2, 822, 222, 272, 0, 1], [4, 445, 235, 345, 0], [0, 196, 395, 345, 12], [1, 752, 405, 368, 8], [2, 447, 505, 305, 0]] };
export const garden = () => [['wide', WIDE], ['tall', TALL]].map(([c, G]) => `<div class="gdn ${c}"><svg viewBox="0 0 900 ${G.h}"><defs>${GRADS.match(/<linear.*?<\/linearGradient>/g).join('').replace(/id="/g, `id="${c}`)}</defs>${G.leaves.map(([x, y, l, r, f = 'gL'], i) => `<g class="sway" style="--i:${i}">${leaf(x, y, l, r, c + f)}</g>`).join('')}</svg>${G.F.map(([k, x, y, w, r, far], i) => `<div class="${far ? 'far' : ''}" style="left:${(x / 9).toFixed(2)}%;top:${(y / G.h * 100).toFixed(2)}%;font-size:calc(var(--k)*${w});--i:${i}">${flower(k, '', '', `--r:${r}deg`)}</div>`).join('')}<div class="visit">${BUTTERFLY}</div></div>`).join('') + drift(9);
