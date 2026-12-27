// Simmer's world. simmerWorld() is behind its opening screen (opening.js), simmerCard() is the close-up on the home page (build-home.mjs). The world: one long counter, half Mango's and half Ube's, with the pot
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
    ${at(-172, -156, .72, inner('p:ice.,ube,beans,@flan'))}${at(178, -156, .72, inner('p:@rice,@egg,@sausage'))}
    <ellipse cy="-134" rx="66" ry="13" fill="#2B2F3B"/><g class="lick">${at(-34, -134, .5, FLAME(0))}${at(34, -134, .5, FLAME(1))}${at(0, -132, .56, FLAME(0))}</g><g transform="translate(-78 -304) scale(.866)">${STEAM.replace('<svg ', '<svg width="180" height="190" ').replace('class="simmerpot"', 'class="simmerpot" overflow="visible"')}</g>
    ${fly('tomato', -58, -318, .52, 2.6, .4, -16)}${fly('shrimp', 62, -330, .56, 3.1, 1.2, 14)}${fly('egg', 4, -368, .5, 2.4, .8, 8)}</svg></div>` };
}

// The card: the same kitchen from close by, at the moment it all goes up. Fire round the pot, the lid in the air, supper after it, and two cooks who mean to win.
export function simmerCard() {
  const lid = STEAM.match(/<g class="lid">([\s\S]*?)<\/g>/)[1], pot = STEAM.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<g class="puffs"[\s\S]*?<\/g>/, '').replace(/<g class="lid">[\s\S]*?<\/g>/, '');
  const fire = (x, y, s, k, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="blaze" style="--d:-${d}s">${FLAME(k)}</g></g>`;
  // Thrown out of the pot: it hangs at x,y, and when the pot goes off it starts again from the middle.
  const thrown = (art, x, y, s, r, t, d) => `<g transform="translate(${x} ${y})"><g class="burst" style="--x:${-x}px;--y:${-222 - y}px"><g class="spin" style="--t:${t}s;--d:-${d}s"><g transform="rotate(${r}) scale(${s})">${art}</g></g></g></g>`;
  const spoon = '<g transform="translate(-52 -14) rotate(-16)"><rect x="-4" y="-50" width="8" height="56" rx="4" fill="#D79A5B"/><ellipse cy="-60" rx="15" ry="19" fill="#F0BE82"/><ellipse cy="-60" rx="9.500" ry="13" fill="#C98645"/></g>', pan = '<g transform="translate(52 -14) rotate(14)"><rect x="-4.500" y="-32" width="9" height="40" rx="4.500" fill="#20232D"/><ellipse cy="-52" rx="28" ry="24" fill="#2B2F3B"/><ellipse cy="-53" rx="21" ry="17.500" fill="#59617A"/></g>';
  const brow = (d) => `<path d="${d}" fill="none" stroke="#241A22" stroke-width="6" stroke-linecap="round"/>`;
  const rays = Array.from({ length: 14 }, (_, i) => `<path d="M0 0L-62-760H62z" transform="rotate(${i * 360 / 14})"/>`).join('');
  return `<div class="lay"><svg viewBox="-200 -400 400 420" width="100%" height="100%" style="overflow:visible">
    <defs><radialGradient id="smglow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="430"><stop stop-color="#FFD451"/><stop offset=".3" stop-color="#FF9A2B" stop-opacity=".85"/><stop offset=".65" stop-color="#F0641E" stop-opacity=".4"/><stop offset="1" stop-color="#E0501A" stop-opacity="0"/></radialGradient><radialGradient id="smray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="520"><stop stop-color="#FFE48A" stop-opacity=".6"/><stop offset="1" stop-color="#FFB03A" stop-opacity="0"/></radialGradient></defs>
    <g transform="translate(0 -210)"><circle r="430" fill="url(#smglow)"/><g class="turn" fill="url(#smray)">${rays}</g></g>
    <g class="bob6">${at(-208, -134, 1.8, cook(3, 0, arm(-1, 0, spoon)) + brow('M-31-60L-10-50M31-60L10-50'))}</g><g class="bob6 b">${at(208, -134, 1.8, cook(5, 1, arm(1, 1, pan)) + brow('M-25-36L-8-29M25-36L8-29'))}</g>
    <g transform="translate(0 78)">${half(0, -1)}${half(1, 1)}</g><ellipse cy="-56" rx="136" ry="17" fill="#2B2F3B"/>
    ${fire(-92, -56, 2, 0, .1)}${fire(92, -56, 2, 1, .25)}${fire(-48, -56, 2.2, 1, .3)}${fire(48, -56, 2.2, 0, .05)}
    <g class="rumble"><g transform="translate(0 -188) scale(1.72)">${pot}<path d="M-12 32h24c0 11-5 17-12 17s-12-6-12-17z" fill="#3A1408"/><path d="M-7 45c3-5 11-5 14 0-2 3-4 4-7 4s-5-1-7-4z" fill="#FF6B5E"/>
      <g class="gush"><path d="M-50-12C-52-34-66-40-60-52-48-54-40-44-34-34-34-56-28-70-16-80-8-68-10-54-6-44 0-62 8-76 22-86 30-70 22-54 24-40 34-52 46-60 60-58 62-44 50-34 50-12 34 0-34 0-50-12z" fill="#FFC93C"/><path d="M-36-12C-36-26-28-40-20-54-14-40-14-30-4-28 4-40 10-52 18-60 20-44 18-34 26-26 32-32 38-36 44-38 42-28 38-22 38-12 24-4-24-4-36-12z" fill="#FFE88A"/></g></g></g>
    ${fire(-66, -46, .8, 0, .2)}${fire(66, -46, .8, 1, .1)}${fire(-23, -44, .56, 1, .3)}${fire(23, -44, .56, 0, 0)}
    <g class="lidoff">${thrown(lid, 196, -446, 1.6, 24, 1.5, .3)}</g>
    ${thrown(inner('tomato'), -116, -346, .92, -16, 1.7, .4)}${thrown(inner('shrimp'), 116, -352, .95, 14, 1.9, 1.2)}${thrown(inner('egg'), -38, -374, .66, 8, 1.4, .8)}${thrown(inner('corn'), 222, -346, .8, 34, 2.1, .2)}${thrown(inner('chicken'), 318, -386, .9, -20, 1.8, .9)}${thrown(inner('carrot'), -206, -350, .8, -40, 2, 1.1)}
    ${[[-152, -288, 8], [-70, -300, 6], [142, -290, 8], [76, -318, 6], [40, -366, 7], [-276, -318, 6], [282, -326, 7]].map(([x, y, r]) => thrown(`<circle r="${r}" fill="#FFD95A"/>`, x, y, 1, 0, 1.2 + r / 10, r / 9)).join('')}</svg></div>`;
}
