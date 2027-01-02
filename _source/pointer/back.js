// A phone that has been pointing beside the big screen for a while gets a button: point at the middle, tap, and the pointer is back there. Nobody has to line up all over again for that.
// It isn't there while somebody plays, so a thumb can't hit it by accident. Up and down it has to be a lot further, because in some games that's where people point.
import { HALF } from './fit.js';
const WAIT = 1500, SIDE = 1.1, DOWN = 1.6; // ms off the screen before it comes, and how far off that is, in halves of the screen's width
const CSS = '.ptback{position:absolute;left:max(20px,env(safe-area-inset-left));right:max(20px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + var(--under,0px));z-index:4;display:block;min-height:76px;padding:12px 18px;border:0;border-radius:24px;background:#FFC93C;color:#15131C;font-family:inherit;text-align:center;box-shadow:0 6px 24px rgba(21,19,28,.35);touch-action:manipulation}.ptback.up{bottom:auto;top:calc(max(18px,env(safe-area-inset-top)) + var(--over,0px))}.ptback[hidden]{display:none}.ptback b{display:block;font-size:20px;line-height:1.2;letter-spacing:-.02em}.ptback span{display:block;margin-top:3px;font-size:16px;line-height:1.3;font-weight:500}';
/** Off the screen by so much that somebody may not find back? x, y as in aim.js. */
export const astray = (x, y) => Math.abs(x) > HALF * SIDE || Math.abs(y) > HALF * DOWN;
/** pad = the page people play on. setup = from makeSetup. on() = they're playing with the sensor right now. up = at the top, for a game in which the thumb stays at the bottom. */
export function makeBack({ pad, setup, on, up = false }) {
  const css = document.createElement('style'), b = document.createElement('button'); css.textContent = CSS; document.head.append(css); b.type = 'button'; b.className = `ptback${up ? ' up' : ''}`; b.hidden = true; b.innerHTML = '<b>Get my pointer back</b><span>Point at the middle, then tap here</span>'; pad.append(b); let since = 0;
  setInterval(() => { const t = performance.now(), a = setup.aim; if (!on() || !a.ready || !astray(a.x, a.y)) { since = 0; b.hidden = true; return; } if (!since) since = t; if (t - since > WAIT) b.hidden = false; }, 150);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (setup.back(e)) { since = 0; b.hidden = true; } }); return b;
}
