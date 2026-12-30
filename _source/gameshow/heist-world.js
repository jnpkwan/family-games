// Heist's world, behind its opening screen (opening.js) and on its card on the home page (build-home.mjs): a big house at midnight, two foxes on the way out with the best things in it, and an owl whose light is about to find them.
// It's drawn on the same 400 by 420 stage as the others, with the ground at 0. With .found round it the light sweeps over and the foxes jump.
import { body, loot, TORCH } from './heist-art.js';
const at = (x, y, s, h, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${h}</g>`, bare = (k) => loot(k).replace(/^<svg[^>]*>|<\/svg>$/g, '');
const pane = (x, y, w, h, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${on ? '#FFD968' : '#171B4E'}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * .45}h${w}" stroke="${on ? '#C98A1E' : '#2C327A'}" stroke-width="4"/>`;
// A bahay na bato: a stone ground floor, a wide wooden floor with capiz windows over it, and a roof like a hat.
const house = `<g><path d="M-262-292L-196-392H196L262-292z" fill="#1A1E57"/><path d="M-262-292h524v16h-524z" fill="#2A3080"/><rect x="-60" y="-428" width="34" height="60" fill="#1A1E57"/><rect x="-236" y="-276" width="472" height="128" fill="#262C78"/><rect x="-246" y="-152" width="492" height="16" fill="#343B96"/><rect x="-222" y="-136" width="444" height="156" fill="#20256A"/>
  ${[-218, -146, 80, 152].map((x, i) => pane(x, -254, 60, 78, i === 2)).join('')}${pane(-68, -254, 60, 78)}${pane(6, -254, 60, 78)}<g stroke="#343B96" stroke-width="5">${Array.from({ length: 24 }, (_, i) => `<path d="M${-230 + i * 20}-172v24"/>`).join('')}</g>
  ${pane(-196, -108, 54, 64)}${pane(142, -108, 54, 64)}<path d="M-52 20v-94a52 52 0 0 1 104 0v94z" fill="#0F6B3C"/><path d="M-38 20v-92a38 38 0 0 1 76 0v92z" fill="#4BE38C"/><path d="M-38 20v-92a38 38 0 0 1 76 0v92z" fill="url(#hsdoor)"/></g>`;
const palm = (x, s) => at(x, 0, s, '<path d="M-6 20C-2-60 4-120 22-176" fill="none" stroke="#12154A" stroke-width="13" stroke-linecap="round"/><g fill="#161A55"><path d="M22-176c-40-34-84-26-104 6 38-12 70-10 104-6zM22-176c-14-46-54-62-90-50 38 8 64 24 90 50zM22-176c6-46 46-70 84-60-38 10-62 30-84 60zM22-176c42-28 82-16 100 18-34-16-66-20-100-18zM22-176c30 0 58 26 62 60-20-28-40-46-62-60z"/></g>');
export function heistWorld() {
  const stars = [[-330, -470, 3], [-270, -400, 2], [-300, -330, 2], [-170, -500, 3], [-60, -520, 2], [90, -500, 3], [310, -330, 2], [350, -420, 3], [-380, -390, 2.4], [420, -500, 2.4], [-440, -480, 3], [480, -400, 3], [-520, -420, 2.4], [560, -470, 2.4]].map(([x, y, r], i) => `<circle class="twk" style="--d:-${i * .37 % 2}s" cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return { top: '', far: `<div class="lay"><svg viewBox="-200 -400 400 420" width="100%" height="100%" style="overflow:visible">
    <defs><radialGradient id="hsmoon" gradientUnits="userSpaceOnUse" cx="196" cy="-372" r="300"><stop stop-color="#FFF1C4" stop-opacity=".55"/><stop offset="1" stop-color="#FFF1C4" stop-opacity="0"/></radialGradient><linearGradient id="hsdoor" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#C9FFE0"/><stop offset="1" stop-color="#4BE38C" stop-opacity="0"/></linearGradient><linearGradient id="hsray" gradientUnits="userSpaceOnUse" x1="0" x2="-420" y1="0" y2="0"><stop stop-color="#FFF3C0" stop-opacity=".95"/><stop offset=".7" stop-color="#FFE28A" stop-opacity=".5"/><stop offset="1" stop-color="#FFE28A" stop-opacity="0"/></linearGradient></defs>
    <circle cx="196" cy="-372" r="300" fill="url(#hsmoon)"/><circle cx="196" cy="-372" r="66" fill="#FFF1C4"/><g fill="#F0DC9C"><circle cx="176" cy="-392" r="12"/><circle cx="214" cy="-356" r="16"/><circle cx="222" cy="-400" r="7"/></g><g fill="#fff">${stars}</g>
    ${palm(-292, 1.5)}${palm(300, 1.25)}${house}
    <path d="M-2600 12h5200v160h-5200z" fill="#0B0D33"/><path d="M-60 12h120l70 60h-260z" fill="#4BE38C" opacity=".28"/>
    <g class="sway6" style="transform-origin:126px -34px"><path d="M126-42L-300-150V40L126-26z" fill="url(#hsray)"/></g>
    <g class="tip">${at(-150, -52, 1.28, body(0, 't', at(0, -104, 1.35, bare('lechon'))), -5)}</g><g class="tip b">${at(-24, -44, 1.12, body(0, 't', at(0, -100, 1.2, bare('karaoke'))), -4)}</g>
    <g class="guard6">${at(150, -56, 1.36, body(1, 'g', at(-28, 32, 1.05, TORCH, 180)))}</g>
    ${at(-262, -6, .8, bare('vase'), -24)}${at(36, 22, .55, bare('ring'))}</svg></div>` };
}
