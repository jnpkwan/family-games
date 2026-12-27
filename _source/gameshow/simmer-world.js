// Simmer's world, behind its opening screen (opening.js) and on its card on the home page (build-home.mjs): one long counter, half Mango's and half Ube's, with the pot
// boiling over in the middle and a cook on each side. It's drawn on the same 400 by 420 stage as the others, with the ground at 0.
import { inner, cook, STEAM, STYLE, FLAME } from './simmer-art.js';
const at = (x, y, s, h, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${h}</g>`;
// One half of the counter, from the middle to far past the edge: the top you look down on, the front with its doors.
const half = (team, s) => {
  const { top, edge, front, low, line } = STYLE[team], doors = Array.from({ length: 9 }, (_, i) => `<rect x="${s * (14 + i * 128) - (s < 0 ? 112 : 0)}" y="-104" width="112" height="86" rx="12" fill="${line}" opacity=".45"/><rect x="${s * (52 + i * 128) - (s < 0 ? 36 : 0)}" y="-92" width="36" height="8" rx="4" fill="${top}"/>`).join('');
  return `<rect x="${s < 0 ? -2600 : 0}" y="-122" width="2600" height="170" fill="${front}"/><rect x="${s < 0 ? -2600 : 0}" y="-18" width="2600" height="70" fill="${low}"/>${doors}<rect x="${s < 0 ? -2600 : 0}" y="-152" width="2600" height="32" fill="${top}"/><rect x="${s < 0 ? -2600 : 0}" y="-126" width="2600" height="10" fill="${edge}"/>`;
};
const fly = (code, x, y, s, t, d, r) => `<g class="fly" style="--t:${t}s;--d:-${d}s">${at(x, y, s, inner(code), r)}</g>`;
const arm = (s, team, tool) => `<g class="stir${s < 0 ? ' b' : ''}"><path d="M${s * 22} 20C${s * 38} 16 ${s * 46} 4 ${s * 52}-10" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="${s * 52}" cy="-12" r="8" fill="#FFE1C4"/>${tool}</g>`;
export function simmerWorld() {
  const spoon = '<g transform="translate(52 -14) rotate(28)"><rect x="-3.5" y="-46" width="7" height="52" rx="3.5" fill="#B9783F"/><ellipse cy="-54" rx="13" ry="17" fill="#D79A5B"/><ellipse cy="-54" rx="8" ry="11" fill="#B9783F"/></g>', pan = '<g transform="translate(-52 -14) rotate(-24)"><rect x="-4" y="-30" width="8" height="36" rx="4" fill="#3A2A26"/><ellipse cy="-46" rx="25" ry="21" fill="#2B2F3B"/><ellipse cy="-47" rx="19" ry="15.5" fill="#454B5C"/></g>';
  return { top: '', far: `<div class="lay"><svg viewBox="-200 -400 400 420" width="100%" height="100%" style="overflow:visible">
    <g class="bob6">${at(-120, -214, 1.18, cook(3, 0, arm(1, 0, spoon)))}</g><g class="bob6 b">${at(122, -214, 1.18, cook(5, 1, arm(-1, 1, pan)))}</g>${half(0, -1)}${half(1, 1)}
    ${at(-172, -156, .72, inner('p:bun,@patty,lettuce.,tomato.'))}${at(178, -156, .72, inner('p:@rice,@egg,@sausage'))}
    <ellipse cy="-134" rx="66" ry="13" fill="#2B2F3B"/><g class="lick">${at(-34, -134, .5, FLAME(0))}${at(34, -134, .5, FLAME(1))}${at(0, -132, .56, FLAME(0))}</g><g transform="translate(-78 -304) scale(.866)">${STEAM.replace('<svg ', '<svg width="180" height="190" ').replace('class="simmerpot"', 'class="simmerpot" overflow="visible"')}</g>
    ${fly('tomato', -58, -318, .52, 2.6, .4, -16)}${fly('shrimp', 62, -330, .56, 3.1, 1.2, 14)}${fly('egg', 4, -368, .5, 2.4, .8, 8)}</svg></div>` };
}
