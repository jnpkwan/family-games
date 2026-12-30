// What a cook has to know. Before a round: how every dish is made and what's new in this kitchen (brief). While cooking: the next step, in words (nextStep).
// Both the big screen (simmer.js) and the phones (simmer-phone.js) use it. Which station comes next is worked out by the same brain the computer's cooks use (simmer-cooks.js).
import { FOOD, COOKED, CALLED, KITCHENS, MENUS, ON_FLOOR, whole, raw } from './simmer-rules.js';
import { pic, POT, PAN } from './simmer-art.js';
export const svg = (h, box = '-50 -50 100 100') => `<svg viewBox="${box}" aria-hidden="true">${h}</svg>`;
export const KNIFE = svg('<circle r="48" fill="#2A0A18"/><g transform="rotate(38) scale(.86)"><path d="M-9 6V-42c17 6 22 26 18 48z" fill="#fff"/><rect x="-9" y="10" width="18" height="32" rx="6" fill="#FFB21E"/></g>');

// One block for every part of a dish: what goes in, which of it gets chopped (with a knife on it), and what happens to it.
function part(code) {
  const C = COOKED[code], L = C ? C.of : [code], chops = L.some((f) => f.includes('.')), heat = C && (C.in === 'pot' ? 'boil' : 'fry');
  const word = !C ? (chops ? 'Chop' : 'As it is') : chops ? `Chop, then ${heat}` : heat[0].toUpperCase() + heat.slice(1), seen = [...new Set(L)];
  return `<span class="${C ? 'hot' : ''}"><i>${seen.map((f) => { const n = L.filter((x) => x === f).length; return `<u>${pic(whole(f))}${f.includes('.') ? KNIFE : ''}${n > 1 ? `<b>×${n}</b>` : ''}</u>`; }).join('')}${C ? `<u class="on">${svg(C.in === 'pot' ? POT : PAN)}</u>` : ''}</i><small>${word}</small></span>`;
}
export const recipes = (menu) => MENUS[menu].dishes.map((d) => `<li><div>${pic(`p:${d.parts.join()}`)}</div><section><b>${d.name}</b><p>${d.parts.map(part).join('<em>+</em>')}</p></section></li>`).join('');
// n = which round. The first one teaches the basics. The stove and the sink are explained in the first round that has them (hot and wet, from drawSimmer).
export function news(n, r) {
  const K = KITCHENS[r.k], L = [];
  if (n === 1) L.push('Take food from a crate and <b>chop</b> it on a board. Stay there until the bar is full.', 'Put everything on <b>one plate</b>, then <b>serve</b> it at the arrows.');
  if (r.hot) L.push('<b>New: the stove.</b> Put the food in, wait for the green tick, then take it out and put it on a plate. Leave it too long and it burns.');
  if (r.wet) L.push('<b>New: the sink.</b> Plates come back dirty. Wash them when you run out.');
  if (K.how) L.push(`<b>${K.name}.</b> ${K.how}`); return L.map((t) => `<p>${t}</p>`).join('');
}

const the = (code) => CALLED[code] || FOOD[whole(code)].name.toLowerCase(), pan = (s) => (s.in === 'pot' ? 'pot' : 'pan');
// The next step in words. s = the station, v = what's on it now, held = what the cook is holding: '' or food, 'x' the extinguisher, 'p:…' a plate.
function step(s, v, held, work) {
  if (work) return 'Stay here until the bar is full'; if (!s || !v) return ''; const it = v.item || '';
  if (!held) {
    if (s.t === 'i') return `Get the ${the(s.ing)}`; if (s.t === 'r') return 'Get a clean plate'; if (s.t === 'k') return 'Wash the dirty plates'; if (s.t === 's') return v.burnt ? `Scrape the burnt ${pan(s)}` : `Nobody wants this. Empty the ${pan(s)}`;
    if (it === 'x') return 'Get the extinguisher'; if (it[0] === 'p' && it[1] === ':') return 'Pick up the plate'; if (it) return raw(it) ? (s.t === 'b' ? `Chop the ${the(it)}` : `Get the ${the(it)}`) : `Pick up the ${the(it)}`; return '';
  }
  if (held === 'x') return v.fire > 0 ? 'Hold the button to put out the fire' : 'Put the extinguisher back'; if (s.t === 't') return 'Throw it in the bin';
  if (held.startsWith('p:')) { if (s.t === 'p') return 'Serve it at the arrows'; if (s.t === 's') return v.cook >= 1 ? `Bring the plate to this ${pan(s)}` : 'Wait here for the green tick'; if (it && it !== 'x') return it.startsWith('p:') ? 'Put them on one plate' : `Add the ${the(it)} to your plate`; return s.t === 'r' ? 'Put the plate back' : 'Put the plate down here'; }
  if (raw(held)) return s.t === 'b' ? `Put the ${the(held)} on a board` : `Put the ${the(held)} down here`; if (s.t === 's') return `Put the ${the(held)} in this ${pan(s)}`; return s.t === 'r' ? `Put the ${the(held)} on a clean plate` : it.startsWith('p:') ? `Put the ${the(held)} on the plate` : `Put the ${the(held)} down here`;
}
// S = the stations as the kitchen was laid out, now = a snapshot of the kitchen, p = one cook in it.
export function nextStep(S, now, p) {
  if (p.work) return step(null, null, '', 1); if (!(p.tip >= 0) || p.down) return ''; const f = now.floor[p.tip - ON_FLOOR]; if (p.tip >= ON_FLOOR) return f ? `Pick up the ${the(f[0])} from the floor` : '';
  return step(S[p.tip], now.S[p.tip], p.held, 0);
}
