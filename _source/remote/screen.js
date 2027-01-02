// The big screen's end of the host's remote. Every page of a big screen loads it as soon as a phone may run the night (../basics/remote.js): the home page, the lobby and every game.
// It shows where that phone points, lights up what a tap would press, and presses it. During a round it does nothing at all, until the host holds the Host button and the round waits.
// A page that wants to say how it's doing sets window.SCREEN = { game, room(), playing(), held(), hold(on), steer() }. Without it, this looks at <body data-mode>, which the pointer games have.
import './config.js';
import { net, useRoom, rehearsal } from '../gameshow/net.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { makeSpots } from '../pointer/spots.js';
import { HALF } from '../pointer/fit.js';
import { through, spot, read, fresh, tell, greets, proven } from './wire.js';
import { aimed, at, box, named, scroller } from './find.js';

const GOLD = '#FFC93C', INK = '#15131C', SLOT = `gameshow-desk${rehearsal ? '-demo' : ''}`, MARK = Math.random().toString(36).slice(2, 5), HERE = 'gameshow-remote-here';
const AWAY = 1500, SETTLE = 700, GAP = 350, LIT = 90, BACK = 150, AGAIN = 4000; // ms: silence after which the pointer goes, no taps after something changed, between two taps, how long something has to be lit, how long before a tap counts, and for a second tap that says yes
const seats = () => { try { const o = JSON.parse(localStorage.getItem(SLOT) || '{}'); return (rehearsal || o.c === localStorage.getItem('gameshow-room')) && Array.isArray(o.on) ? o : { on: [] }; } catch { return { on: [] }; } };
const T = {}; // the phones: { how, x, y, heard, n, ok }
let link = null, offs = [], room = '', spots = null;

/* ---------- how this page is doing ---------- */
const own = () => window.SCREEN || {}, get = (f, or) => { try { return typeof f === 'function' ? f() : or; } catch { return or; } };
const bare = () => { const m = document.body.dataset.mode; return !!m && !['warm', 'over'].includes(m); };
let lent = false; // a game that can't wait yet still gives the host the remote
function mode() { const S = own(), on = get(S.playing, bare()); if (!on) lent = false; return !on ? 'r' : lent ? 'h' : get(S.held, false) ? 'h' : get(S.steer, false) ? 's' : 'p'; }
const where = () => { const p = location.pathname.split('/').filter(Boolean), d = p[p.length - 1] && /\./.test(p[p.length - 1]) ? p[p.length - 2] : p[p.length - 1]; return ['charm', 'poise', 'fathom', 'dusk'].includes(d) ? d : ''; };
const game = () => own().game || where(), code = () => get(own().room, '') || ((where() && (document.getElementById('letters') || {}).textContent) || '');
// A browser that hasn't been clicked yet has no sound, unless it was told to allow it.
let ears = null; const quiet = () => { try { if (navigator.userActivation && navigator.userActivation.hasBeenActive) return false; if (!ears) ears = new (window.AudioContext || window.webkitAudioContext)(); if (ears.state === 'running') { return false; } return true; } catch { return false; } };

/* ---------- what people see ---------- */
// On top of everything, also of a window that lies over the page. Nothing in here moves by itself: a paused game stops every animation on its page.
const top = document.createElement('div'); top.id = 'remote'; top.setAttribute('aria-hidden', 'true'); if ('popover' in top) top.setAttribute('popover', 'manual');
top.innerHTML = '<style>#remote{all:initial;position:fixed!important;inset:0;width:100vw;height:100vh;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;z-index:2147483000;display:block!important}#remote>div.rm{position:absolute;left:0;top:0;pointer-events:none;box-sizing:border-box;opacity:0}#remote .rm-ring{border:max(4px,.34vw) solid #FFC93C;box-shadow:0 0 0 max(2px,.14vw) rgba(21,19,28,.55),inset 0 0 0 max(1px,.08vw) rgba(21,19,28,.35),0 0 3vw rgba(255,201,60,.5)}#remote .rm-dot{width:3vw;height:3vw;min-width:30px;min-height:30px;border-radius:50%;background:#FFC93C;border:max(3px,.26vw) solid #fff;box-shadow:0 0 0 max(2px,.14vw) rgba(21,19,28,.5),0 .5vw 1.6vw rgba(21,19,28,.45)}#remote .rm-say{padding:.5em .9em;border-radius:1.2em;background:#15131C;color:#fff;font:600 max(18px,1.5vw)/1.2 -apple-system,BlinkMacSystemFont,Roboto,sans-serif;letter-spacing:-.02em;white-space:nowrap}</style><div class="rm rm-ring"></div><div class="rm rm-dot"></div><div class="rm rm-say"></div>';
const [ring, dot, word] = top.querySelectorAll('.rm');
let layers = ''; const raise = () => { if (!top.isConnected) document.documentElement.append(top); if (!top.showPopover) return; const now = [...document.querySelectorAll('dialog[open]')].length + [...document.querySelectorAll('[popover]')].filter((e) => e !== top && e.matches(':popover-open')).length; if (`${now}` === layers && top.matches(':popover-open')) return; layers = `${now}`; try { if (top.matches(':popover-open')) top.hidePopover(); top.showPopover(); } catch { /* it lies under that window then */ } };

/* ---------- pointing ---------- */
let P = null, X = innerWidth / 2, Y = innerHeight / 2, shown = 0, hit = 0, lit = null, litAt = 0, trail = [], R = null, lookAt = 0, was = 0, changed = performance.now(), last = '', tapAt = 0, sure = null, note = '', noteTill = 0, edgeAt = 0, been = false, slid = -1e9, spot0 = null, runs = -1e9;
const now = () => performance.now(), live = (p) => p.ok && p.how === 'p' && now() - p.heard < AWAY;
const feel = (t, x, y) => { if (!t) return; const V = t.e.ownerDocument.defaultView, o = { clientX: x - t.x0, clientY: y - t.y0, bubbles: true, cancelable: true, view: V }; try { t.e.dispatchEvent(new V.PointerEvent('pointermove', Object.assign({ pointerType: 'mouse' }, o))); t.e.dispatchEvent(new V.MouseEvent('mousemove', o)); } catch { /* an old browser */ } };
const over = (t, on) => { if (!t || !t.e.isConnected) return; const V = t.e.ownerDocument.defaultView; try { t.e.dispatchEvent(new V.MouseEvent(on ? 'mouseover' : 'mouseout', { bubbles: true, view: V })); } catch { /* the same */ } };
const leave = () => { document.querySelectorAll('main').forEach((m) => m.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))); };
function light(t) { if ((t && t.e) === (lit && lit.e)) { if (t) lit = t; return; } over(lit, false); lit = t; litAt = now(); over(lit, true); if (sure && (!t || t.e !== sure.e)) sure = null; }
// Cards fly in when a page opens. What's still on its way isn't what somebody aims at, so a tap waits until it's there.
function flies(t) { const b = lit && box(lit), x = b && b.x + b.w / 2, y = b && b.y + b.h / 2, o = spot0; if (b && o && o.e === lit.e && t - o.t < 400 && Math.hypot(x - o.x, y - o.y) / (t - o.t) > .15) runs = t; spot0 = b ? { e: lit.e, x, y, t } : null; }
function look() {
  const t = now(); if (t - lookAt < 45) return; lookAt = t; let n = aimed(X, Y);
  // It doesn't jump to a neighbor because of a shaky hand: what's lit stays lit until something else is really under the pointer.
  if (lit && lit.e.isConnected && n && n.e !== lit.e && n.far > 0) { const b = box(lit), d = Math.hypot(Math.max(b.x - X, 0, X - b.x - b.w), Math.max(b.y - Y, 0, Y - b.y - b.h)); if (d < (n.far + .012) * innerWidth) { const p = at(b.x + Math.min(b.w - 2, Math.max(2, X - b.x)), b.y + Math.min(b.h - 2, Math.max(2, Y - b.y))); if (p && (p.e === lit.e || lit.e.contains(p.e)) && !lit.e.disabled) n = lit; } }
  light(n); flies(t); trail.push({ t, l: lit }); while (trail.length > 2 && trail[1].t < t - 400) trail.shift(); const u = lit || at(X, Y); if (u) feel(u, X, Y);
}
function tap() {
  const t = now(); if (t - tapAt < GAP || t - changed < SETTLE || t - runs < 200 || mode() === 'p' || document.hidden) return; tapAt = t;
  // A thumb tips the phone, so it counts for what was lit just before.
  const old = trail.filter((k) => k.t <= t - BACK).pop(), a = old && old.l && old.l.e.isConnected && !old.l.e.disabled ? old.l : lit; hit = 1; if (t - slid < 350 && a && (!lit || lit.e !== a.e)) return; // the page is moving: only what stayed under the pointer counts
  if (!a || (a === lit && t - litAt < LIT)) return;
  // Leaving a round for another page takes a second tap. The games ask for everything else themselves.
  if (mode() === 'h' && a.e.closest('a[href]') && !(sure && sure.e === a.e && t - sure.at < AGAIN)) { sure = { e: a.e, at: t }; say('This round won’t count. Tap again to leave'); return; }
  sure = null; if (rehearsal) sessionStorage.setItem('remote-did', JSON.stringify([named(a.e), lit && named(lit.e), trail.map((k) => [Math.round(t - k.t), k.l && named(k.l.e)])])); a.e.click();
}
const say = (s) => { note = s; noteTill = now() + AGAIN; };
function slide(y, smooth) { const s = scroller(X, Y); if (s) slid = now(); if (s) s.e.scrollBy({ top: y, behavior: smooth ? 'smooth' : 'instant' }); return !!s; }
function act(p, c) {
  if (!mine()) return; const S = own(), m = mode(); if (c === 't') { if (live(p)) tap(); return; }
  if (c === 'h') { if (m === 'p' || m === 's') { if (S.hold) get(() => S.hold(true)); else lent = true; } return; } if (c === 'g') { if (m === 'h') { if (lent) lent = false; else get(() => S.hold(false)); } return; }
  if (live(p) && m !== 'p') slide((c === 'd' ? .7 : -.7) * innerHeight, true);
}

/* ---------- every picture ---------- */
const RUN = window.requestAnimationFrame.bind(window); let on = false;
function frame(time) {
  if (!on) return; RUN(frame); const t = now(), dt = Math.min(.4, (time - was) / 1000 || 0), m = mode(); was = time; const key = `${m}|${game()}`; if (key !== last) { last = key; changed = t; trail = []; been = false; edgeAt = 0; }
  const L = Object.values(T).filter((p) => live(p)).sort((a, b) => b.moved - a.moved), p = m === 'p' || document.hidden ? null : L[0] || null;
  if (spots) spots.show(Object.keys(T).filter((i) => T[i].ok && T[i].step >= 0 && t - T[i].heard < AWAY).map((i) => ({ id: i, step: T[i].step, x: T[i].x, y: T[i].y, name: 'Host', color: GOLD })));
  if (p) {
    const k = p !== P ? 1 : 1 - Math.exp(-dt * (p.straight ? 26 : 9)), x = (.5 + p.x / HALF / 2) * innerWidth, y = innerHeight / 2 + p.y / HALF / 2 * innerWidth; P = p; X += (Math.max(4, Math.min(innerWidth - 4, x)) - X) * k; Y += (Math.max(4, Math.min(innerHeight - 4, y)) - Y) * k; look();
    // Near the top or the bottom edge the page goes along, so what's further down can be reached by pointing.
    const e = Y / innerHeight, v = e > .93 ? (e - .93) / .07 : e < .07 ? (e - .07) / .07 : 0;
    // Not right away: somebody who just pressed a button down there finds the next page still, and not sliding off under their hand.
    if (!v) { edgeAt = 0; if (e > .15 && e < .85) been = true; } else if (!edgeAt) edgeAt = t; else if (t - edgeAt > (been ? 350 : 1500)) slide(v * 900 * Math.min(.05, dt));
  } else if (P) { P = null; light(null); leave(); R = null; }
  shown += ((p ? 1 : 0) - shown) * Math.min(1, dt * 12); hit = Math.max(0, hit - dt * 4); if (shown < .01) { if (top.style.visibility !== 'hidden') top.style.setProperty('visibility', spots ? 'visible' : 'hidden'); dot.style.opacity = ring.style.opacity = word.style.opacity = 0; return; } top.style.setProperty('visibility', 'visible');
  const w = dot.offsetWidth; dot.style.opacity = shown; dot.style.transform = `translate(${Math.max(4, Math.min(innerWidth - w - 4, X - w / 2))}px,${Math.max(4, Math.min(innerHeight - w - 4, Y - w / 2))}px) scale(${(1 - hit * .35) * (lit ? .8 : 1)})`;
  if (lit && lit.e.isConnected) { const b = box(lit), g = 5 - hit * 8, q = { x: b.x - g, y: b.y - g, w: b.w + g * 2, h: b.h + g * 2 }, f = R ? Math.min(1, dt * 20) : 1; R = R || q; for (const n in q) R[n] += (q[n] - R[n]) * f; ring.style.opacity = shown; ring.style.transform = `translate(${R.x}px,${R.y}px)`; ring.style.width = `${R.w}px`; ring.style.height = `${R.h}px`; const c = parseFloat(getComputedStyle(lit.e).borderTopLeftRadius) || 10; ring.style.borderRadius = `${Math.min(c, b.h / 2, b.w / 2) + g}px`; } else { ring.style.opacity = 0; R = null; }
  const s = t < noteTill && (!sure || mode() === 'h') ? note : ''; if (word.textContent !== s) word.textContent = s; word.style.opacity = s ? 1 : 0; if (s) word.style.transform = `translate(${Math.max(8, Math.min(innerWidth - word.offsetWidth - 8, X - word.offsetWidth / 2))}px,${Y + w * .9 > innerHeight - 70 ? Y - w - word.offsetHeight : Y + w * .9}px)`;
}

/* ---------- the phones ---------- */
function heard(i, text, straight) {
  const p = T[i], u = read(text); if (!p || !p.ok || !u) return; const a = u.list[u.list.length - 1]; Object.assign(p, { how: u.how, step: u.step, straight, heard: now() }); if (a) { if (Math.hypot(a.x - p.x, a.y - p.y) > .3) p.moved = now(); p.x = a.x; p.y = a.y; }
  const L = fresh(u, p.n); p.n = u.n; L.forEach((c) => act(p, c));
}
const key = (i) => { const s = seats().on.find((p) => p.i === i); return s ? s.k : ''; }, mine = () => { try { return document.hidden ? false : localStorage.getItem(HERE) === MARK; } catch { return !document.hidden; } };
const claim = () => { try { if (!document.hidden) localStorage.setItem(HERE, MARK); } catch { /* one tab, then */ } };
function start() {
  const S = seats(); if (on || !S.on.length || (!rehearsal && !S.c)) return; on = true; room = rehearsal ? 'DEMO' : S.c; useRoom(room); raise(); claim();
  if (!spots) { spots = makeSpots({ ink: INK }); top.append([...document.querySelectorAll('#spots')].pop()); }
  const N = through(net), clock = () => net.real();
  link = answerPhones(N, (i, text, straight) => { const p = T[i]; if (!p) return; if (!p.ok || /^hi\./.test(text)) { if (!/^hi\./.test(text)) return; const line = p.line; greets(text, key(i), room, i, clock()).then((yes) => { if (yes && T[i] === p && p.line === line) p.ok = true; }); return; } heard(i, text, straight); });
  sit(); RUN(frame);
}
// Whoever may run the night right now. Somebody who's taken off is gone here within a second.
function sit() {
  const L = seats().on.map((p) => p.i); Object.keys(T).forEach((i) => { if (!L.includes(i)) { if (T[i].off) T[i].off(); delete T[i]; } });
  L.forEach((i) => { if (T[i]) return; const p = T[i] = { how: 'z', step: -1, x: 0, y: 0, heard: -1e9, moved: 0, n: null, ok: false, line: '', t: 0 };
    p.off = net.on(spot(i), (v) => { if (!v || T[i] !== p || !mine()) return; const o = String((v.o0 || {}).tk || '').split('.')[0]; if (o && o !== p.line) { p.line = o; p.ok = false; } // a new line proves itself again
      const { j, ...rest } = v; link.read({ [`rtc-${i}`]: rest }); if (j && j.t > p.t && !link.up(i)) proven(j, key(i), room, i, net.real()).then((yes) => { if (!yes || j.t <= p.t || link.up(i)) return; p.t = j.t; p.ok = true; heard(i, j.text, false); }); }); });
}
function stop() { if (!on) return; on = false; if (link) link.close(); link = null; Object.keys(T).forEach((i) => { if (T[i].off) T[i].off(); delete T[i]; }); light(null); P = null; shown = 0; top.style.setProperty('visibility', 'hidden'); }
let toldAt = {}; setInterval(() => {
  if (!on) return; if (!seats().on.length) return stop(); sit(); raise(); if (!mine()) return; const text = tell({ mark: MARK, mode: mode(), game: game(), room: code(), quiet: quiet(), lit: P && lit ? named(lit.e) : '' });
  Object.keys(T).forEach((i) => { const o = toldAt[i] || {}; if (o.text === text && now() - o.t < 400) return; toldAt[i] = { text, t: now() }; link.tell(i, text); });
}, 120);
document.addEventListener('visibilitychange', claim); addEventListener('focus', claim);
addEventListener('pagehide', stop); addEventListener('pageshow', (e) => { if (e.persisted) start(); });
addEventListener('seats', start); addEventListener('storage', (e) => { if (e.key === SLOT) start(); });
if (rehearsal) window.REMOTE = { T, get lit() { return lit && named(lit.e); }, get el() { return lit && lit.e; }, get at() { return [X, Y]; }, mode, get shown() { return shown; } };
start();
