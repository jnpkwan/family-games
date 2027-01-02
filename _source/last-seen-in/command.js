// The menu bar at the bottom and the command center, the same as in the other games (gameshow/host.html, gameshow/desk-view.js). How they look isn't here either: build-last-seen-in.mjs takes that out of the other games' own style sheets.
import { mark } from '../gameshow/marks.js';
const CCGAMES = ALLNAMES;      // the names and the colors of all the games, put in by the build
const SLIDERS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/></svg>';
/** v: {back, leaving, hold, lineup, next: [act, label, closed]}. Whatever is missing isn't there. ‹ Games is always there. */
export const dockView = v => `${v.back ? `<button id="back" type="button" data-act="${v.back}" title="One page back">‹ Back</button>` : ''}<button id="games" type="button" class="${v.leaving ? 'ask' : ''}" data-act="togames" data-leaves title="Back to all the games">${v.leaving ? 'Leave this case?' : v.back ? 'Games' : '‹ Games'}</button>
  <button id="desk0" type="button" data-act="cc" aria-label="Command center" title="Command center (d)">${SLIDERS}<span>Command center</span></button>
  <button type="button" data-full data-remote="off" aria-label="Full screen" title="Full screen (f)"></button>
  ${v.hold ? '<button id="hold" type="button" data-act="hold" title="Pause (p)">Pause</button>' : ''}${v.lineup ? `<button id="lineup0" type="button" data-act="lineup">${v.lineup}</button>` : ''}
  ${v.next ? `<button id="next" type="button" data-act="${v.next[0]}">${v.next[1]} ›</button>` : ''}`;
const ICONS = { hold: '<path d="M8 5v14M16 5v14"/>', team: '<circle cx="9" cy="8" r="3.500"/><path d="M3 19c0-4 2.500-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 13.500c2 .8 3 2.500 3 5.500"/>', globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5 5 11 0 16M12 4c-5 5-5 11 0 16"/>', replay: '<path d="M20 11a8 8 0 1 0-2.300 6.700M20 5v6h-6"/>', games: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>' };
const tile = (act, icon, text, off) => `<button type="button" class="dk-tile" data-act="${act}"${off ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg>${text}</button>`;
/** v: {name, code, shelf, pips: [played, all], now, next, go: [act, label], hold, team, again, sure, sound, ways, open}. sure = the button that has to be tapped once more. */
export function commandView(v) {
  const b = (act, text, ask, cls = '') => `<button type="button" class="${cls}${v.sure === act ? ' ask' : ''}" data-act="${act}">${v.sure === act ? ask : text}</button>`;
  const shelf = `<section class="dk-now"><h3>Another game</h3><p>${v.open ? 'The case stays open, so you can pick up the trail later.' : 'Everybody comes along, and the points stay.'}</p><div class="dk-games">${Object.entries(CCGAMES).map(([g, [name, card]]) => `<button type="button" class="dk-game" style="--card:${card}" data-theme="${g}" data-act="pickgame" data-leaves data-id="${g}">${mark(g)}<b>${name}</b>${g === 'trail' ? '<small>On now</small>' : ''}</button>`).join('')}</div></section><div class="dk-start">${b('unshelf', 'Never mind')}${b('gohome', 'Back to all the games')}</div>`;
  const main = `<section class="dk-now"><h3>${v.name}</h3>${v.pips ? `<div class="dk-pips" role="img" aria-label="Stop ${v.pips[0] + 1} of ${v.pips[1]}">${Array.from({ length: v.pips[1] }, (_, i) => `<i class="dk-p${i < v.pips[0] ? '1' : i === v.pips[0] ? 'c' : '0'}"></i>`).join('')}</div>` : ''}
      <dl><div><dt>Now</dt><dd>${v.now}</dd></div>${v.next ? `<div><dt>Next</dt><dd>${v.next}</dd></div>` : ''}</dl>
      ${v.go ? `<div class="dk-do">${b('ccgo', v.go[1], '', 'main')}</div>` : ''}
      <div class="dk-tiles">${tile('cchold', 'hold', 'Pause', !v.hold)}${v.team ? tile('ccteam', 'team', 'Team') : tile('ccplaces', 'globe', 'Countries', v.open)}${tile('ccagain', 'replay', v.sure === 'ccagain' ? 'Drop this case?' : v.open ? 'New case' : 'Play again', !v.again)}${tile('shelf', 'games', 'Another game')}</div></section>
    <section class="dk-screen"><h3>This screen</h3><div class="dk-set">${b('ccsound', v.sound)}<button type="button" data-full="text" data-remote="off"></button>${v.ways ? b('ccways', 'Change how we play', 'Close this game for everyone?') : ''}</div></section>
    ${v.open ? `<section class="dk-last"><div class="dk-do">${b('ccleave', 'Leave this case', 'Tap again to leave. You can pick it up later.', 'red')}</div></section>` : ''}`;
  return `<div class="dk-panel"><header><h2>Command center</h2><span class="dk-code">${v.code || ''}</span><button type="button" class="dk-x" data-act="ccshut">Close</button></header><div class="dk-body">${v.shelf ? shelf : main}</div></div>`;
}
