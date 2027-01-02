// Simmer's world, behind its opening screen (opening.js) and on its card on the home page (build-home.mjs): one long counter, half Mango's and half Ube's, at the moment it all goes up.
// Fire round the pot, the lid in the air, supper after it, and two cooks who mean to win. It's drawn on the same 400 by 420 stage as the others, with the ground at 0. With .boil round it, it all goes up again.
import { inner, cook, STEAM, STYLE, FLAME } from './simmer-art.js';
import { palm } from './cast.js';
const at = (x, y, s, h, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${h}</g>`;
// One half of the counter, from the middle to far past the edge: the top you look down on, the front with its doors.
const half = (team, s) => {
  const { top, edge, front, low, line } = STYLE[team], doors = Array.from({ length: 9 }, (_, i) => `<rect x="${s * (14 + i * 128) - (s < 0 ? 112 : 0)}" y="-104" width="112" height="86" rx="12" fill="${line}" opacity=".45"/><rect x="${s * (52 + i * 128) - (s < 0 ? 36 : 0)}" y="-92" width="36" height="8" rx="4" fill="${top}"/>`).join('');
  return `<rect x="${s < 0 ? -2600 : 0}" y="-122" width="2600" height="170" fill="${front}"/><rect x="${s < 0 ? -2600 : 0}" y="-18" width="2600" height="70" fill="${low}"/>${doors}<rect x="${s < 0 ? -2600 : 0}" y="-152" width="2600" height="32" fill="${top}"/><rect x="${s < 0 ? -2600 : 0}" y="-126" width="2600" height="10" fill="${edge}"/>`;
};
// What a cook holds up, with the white edge everybody in the family has (cast.js). The hand is at 0,0.
const edged = (h) => `<g stroke="#fff" stroke-width="15" stroke-linejoin="round">${h}</g>${h}`;
export function simmerWorld() {
  const lid = STEAM.match(/<g class="lid">([\s\S]*?)<\/g>/)[1], pot = STEAM.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<g class="puffs"[\s\S]*?<\/g>/, '').replace(/<g class="lid">[\s\S]*?<\/g>/, '');
  const fire = (x, y, s, k, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="blaze" style="--d:-${d}s">${FLAME(k)}</g></g>`;
  // Thrown out of the pot: it hangs at x,y, and when the pot goes off it starts again from the middle.
  const thrown = (art, x, y, s, r, t, d) => `<g transform="translate(${x} ${y})"><g class="burst" style="--x:${-x}px;--y:${-222 - y}px"><g class="spin" style="--t:${t}s;--d:-${d}s"><g transform="rotate(${r}) scale(${s})">${art}</g></g></g></g>`;
  const spoon = edged('<path d="M-5 4V-44H5V4z" fill="#D79A5B"/><ellipse cy="-62" rx="18" ry="23" fill="#F0BE82"/>') + '<ellipse cy="-62" rx="11" ry="15.500" fill="#C98645"/>', pan = edged('<path d="M-5.500 4V-30H5.500V4z" fill="#20232D"/><ellipse cy="-54" rx="32" ry="28" fill="#2B2F3B"/>') + '<ellipse cy="-55" rx="24" ry="20" fill="#59617A"/>';
  // Two cooks who mean to win: they glare at each other over the fire. s = which way is the middle.
  const rival = (n, team, s, tool, r, skin) => { const [x, y] = [-s * 88, -122]; return `${cook(n, team, -1, { hand: s > 0 ? [[x, y], [34, -44]] : [[-34, -44], [x, y]], look: s * 6, tilt: s * 4, shut: 0, mood: team ? 3 : 1, brow: '<path d="M-36 0L-12 9M36 0L12 9" fill="none" stroke="#241A1C" stroke-width="6.500" stroke-linecap="round"/>' })}<g transform="translate(${x} ${y}) rotate(${r}) scale(1.2)">${tool}</g>${palm(x, y, skin)}`; };
  const rays = Array.from({ length: 14 }, (_, i) => `<path d="M0 0L-62-760H62z" transform="rotate(${i * 360 / 14})"/>`).join('');
  return { top: '', far: `<div class="lay"><svg viewBox="-200 -400 400 420" width="100%" height="100%" style="overflow:visible">
    <defs><radialGradient id="smglow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="430"><stop stop-color="#FFD451"/><stop offset=".3" stop-color="#FF9A2B" stop-opacity=".85"/><stop offset=".65" stop-color="#F0641E" stop-opacity=".4"/><stop offset="1" stop-color="#E0501A" stop-opacity="0"/></radialGradient><radialGradient id="smray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="520"><stop stop-color="#FFE48A" stop-opacity=".6"/><stop offset="1" stop-color="#FFB03A" stop-opacity="0"/></radialGradient></defs>
    <g transform="translate(0 -210)"><circle r="430" fill="url(#smglow)"/><g class="turn" fill="url(#smray)">${rays}</g></g>
    <g class="bob6">${at(-206, -32, 1.1, rival(3, 0, 1, spoon, -12, '#C98A5B'))}</g><g class="bob6 b">${at(206, -32, 1.1, rival(4, 1, -1, pan, 12, '#F0C39C'))}</g>
    <g transform="translate(0 78)">${half(0, -1)}${half(1, 1)}</g><ellipse cy="-56" rx="136" ry="17" fill="#2B2F3B"/>
    ${fire(-92, -56, 2, 0, .1)}${fire(92, -56, 2, 1, .25)}${fire(-48, -56, 2.2, 1, .3)}${fire(48, -56, 2.2, 0, .05)}
    <g class="rumble"><g transform="translate(0 -188) scale(1.72)">${pot}<path d="M-12 32h24c0 11-5 17-12 17s-12-6-12-17z" fill="#3A1408"/><path d="M-7 45c3-5 11-5 14 0-2 3-4 4-7 4s-5-1-7-4z" fill="#FF6B5E"/>
      <g class="gush"><path d="M-50-12C-52-34-66-40-60-52-48-54-40-44-34-34-34-56-28-70-16-80-8-68-10-54-6-44 0-62 8-76 22-86 30-70 22-54 24-40 34-52 46-60 60-58 62-44 50-34 50-12 34 0-34 0-50-12z" fill="#FFC93C"/><path d="M-36-12C-36-26-28-40-20-54-14-40-14-30-4-28 4-40 10-52 18-60 20-44 18-34 26-26 32-32 38-36 44-38 42-28 38-22 38-12 24-4-24-4-36-12z" fill="#FFE88A"/></g></g></g>
    ${fire(-66, -46, .8, 0, .2)}${fire(66, -46, .8, 1, .1)}${fire(-23, -44, .56, 1, .3)}${fire(23, -44, .56, 0, 0)}
    <g class="lidoff">${thrown(lid, 262, -446, 1.6, 24, 1.5, .3)}</g>
    ${thrown(inner('tomato'), -116, -346, .92, -16, 1.7, .4)}${thrown(inner('shrimp'), 116, -352, .95, 14, 1.9, 1.2)}${thrown(inner('egg'), -38, -374, .66, 8, 1.4, .8)}${thrown(inner('corn'), 222, -346, .8, 34, 2.1, .2)}${thrown(inner('chicken'), 318, -386, .9, -20, 1.8, .9)}${thrown(inner('carrot'), -206, -350, .8, -40, 2, 1.1)}
    ${[[-152, -288, 8], [-70, -300, 6], [142, -290, 8], [76, -318, 6], [40, -366, 7], [-276, -318, 6], [282, -326, 7]].map(([x, y, r]) => thrown(`<circle r="${r}" fill="#FFD95A"/>`, x, y, 1, 0, 1.2 + r / 10, r / 9)).join('')}</svg></div>` };
}
