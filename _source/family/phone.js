// The phone in a game with pages of its own (../gameshow/guests.js). Whoever is here has registered on the family's page already, so nobody types a name or takes a selfie again.
//   const me = familyPhone({ game: 'fathom', paint: '…', known: (player) => {…}, joined: () => true once they can play })   known gets { name, av } now and with every change
// It runs in a frame on the family's page (visit in ../gameshow/phone.js), under that page's own top line with the name, the points and inviting. Pause, and the end of the round, are that page's business too. So the words in here keep clear of the top and the bottom: var(--over) and var(--under).
//   me.tell({ practice, skipped, guide })   practice = the line on top says that nothing counts yet, with Skip, as in every practice round. guide = the line at the bottom, like ['look', 'Look at the big screen'] (kinds in ../gameshow/guide.js). Nothing = no line
//   skip: () => {…}                         somebody tapped Skip
//   me.full()                               this page by itself, without a frame: some phones don't tell a page in a frame how they move. True when that's what happens now. From there it goes back to the family's page by itself
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { onward } from '../gameshow/soft.js';
import { follow, makeCover } from '../gameshow/pause.js';
import { guestOf } from '../gameshow/guests.js';

const get = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const device = () => { const ua = navigator.userAgent; return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'PC' : ''; }; // as in ../gameshow/common.js, which would bring every game along
// As in ../gameshow/theme.css, which these pages don't have.
const COVER = (paint) => `#paused{position:fixed;inset:0;z-index:35;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;text-align:center;padding:24px;background:${paint};color:#fff;font-size:max(18px,min(3.4vw,5vh));touch-action:none;-webkit-user-select:none;user-select:none}#paused[hidden]{display:none}#paused h1{font-size:3.2em;line-height:1.05;letter-spacing:-.03em;margin:0}#paused p{margin:0;color:rgba(255,255,255,.8)}#paused .pz-n{font-size:min(11em,60vh);line-height:1;font-weight:700;font-variant-numeric:tabular-nums}#paused.through{background:none;pointer-events:none}#paused.through .pz-n{text-shadow:0 .03em .16em rgba(0,0,0,.55)}`;
const home = (() => { try { return window.parent !== window && typeof window.parent.GUEST_FULL === 'function' ? window.parent : null; } catch { return null; } })();
export function familyPhone({ game, paint, known = () => {}, joined = () => false, skip = () => {} }) {
  const q = new URLSearchParams(location.search), as = rehearsal && /^[a-z0-9]{1,12}$/.test(q.get('as') || '') ? q.get('as') : '', code = String(q.get('c') || '').toUpperCase(); // as = several players in one browser, for tests
  const me = as ? `p${as}` : get('gameshow-me'); let player = null, gone = false;
  const back = () => { if (gone || home) return; gone = true; const u = new URL('../gameshow/', location.href); u.search = rehearsal ? `?demo${as ? `&as=${as}` : ''}` : isCode(code) ? `?c=${code}` : ''; onward(paint, () => location.replace(u.href)); };
  const here = () => { if (player && !home && !document.hidden && !gone) net.set(`here/${me}`, { d: device(), t: net.real() }).catch(() => {}); };
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  window.PLAYER = { me, joined: () => !!player && joined(), up: () => true, typing: () => false, arms: () => false, label: () => '', solve: () => false, skip };
  const tell = (x) => { if (home) home.GUEST_SAYS(x); }, full = () => { if (!home) return false; home.GUEST_FULL(); return true; };
  document.documentElement.classList.toggle('framed', !!home); // what the host's own phone asks the page in its frame, as in ../gameshow/phone.js
  if (!me || (!rehearsal && !isCode(code))) { back(); return { me, back, tell, full, framed: !!home, get name() { return ''; } }; }
  useRoom(rehearsal ? 'DEMO' : code);
  if (!rehearsal) net.on('host', (v) => { if (!v) back(); });
  const css = document.createElement('style'); css.textContent = COVER(paint); document.head.append(css); if (!home) makeCover({ hint: 'The game goes on in a moment.', through: () => true });
  net.on('state', (v) => { follow(v && v.ps); if (guestOf(v) !== game) back(); });
  // A moment later, never during this call: the page still has to take in what it gives back.
  net.on(`players/${me}`, async (v) => { await null; const dev = get('gameshow-dev'); if (!v || !v.name || (!as && dev && v.team && v.team !== dev)) return back(); const first = !player; player = v; if (first) here(); known({ name: String(v.name).slice(0, 24), av: v.av || '' }); });
  setInterval(here, 8000); document.addEventListener('visibilitychange', here);
  return { me, back, tell, full, framed: !!home, get name() { return player ? player.name : ''; } };
}
