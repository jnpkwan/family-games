// Pause, for every game, at any moment. While it's on, time stands still: on the big screen, on every phone, and in everything that moves.
//
// The game's own clock (net.now) stops, and with it whatever counts down: turns, rounds, stoves, the next screen. It's in the state, so a reload stays paused:
//   st.ps = { at }        paused. at = what the game's clock says until somebody presses Go on
//   st.ps = { …, q: 1 }  paused by itself, because the phone that leads was locked, got a call or went to another app (host.js). It goes on by itself when that phone is back
//   st.ps = { s, at, go } going on. go = the real time it starts again, a moment later so people can look up. From then on the game's clock is s behind the real one
// Presence, rooms and who joined when use the real clock (net.real).
//
// A page has clocks of its own as well: timers, pictures, performance.now, animations. Every file of a game takes those from here instead of from the browser:
//   import { setTimeout, clearTimeout, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
// They work the same, and stand still while it's paused. The build stops when a game forgets (build-gameshow.mjs).
const B = { set: window.setTimeout.bind(window), clear: window.clearTimeout.bind(window), every: window.setInterval.bind(window), frame: window.requestAnimationFrame.bind(window), drop: window.cancelAnimationFrame.bind(window), now: () => window.performance.now() };

/* ---------- the game's clock ---------- */
let ps = null, real = () => Date.now(), still = false, wake = 0, told = 'false|false|false'; const heard = [];
export const gameTime = (t) => (!ps ? t : ps.at !== undefined && !(ps.go <= t) ? ps.at : t - (ps.s || 0));
/** Nothing moves: paused, or in the seconds before it goes on. */
export const frozen = () => !!ps && ps.at !== undefined && !(ps.go <= real());
/** Somebody has to press Go on. */
export const paused = () => frozen() && !ps.go;
/** Paused by itself: the phone that leads is away. */
export const leaderAway = () => paused() && !!ps.q;
/** Seconds until it goes on, 0 = it isn't about to. */
export const comingBack = () => (frozen() && ps.go ? Math.max(1, Math.ceil((ps.go - real()) / 1000)) : 0);
export const stop = () => ({ s: (ps || {}).s || 0, at: gameTime(real()) });
export const goOn = (ms = 0) => { const at = gameTime(real()), go = real() + ms; return ms ? { s: go - at, at, go } : { s: go - at }; };
/** For a new screen: whatever was paused is over, and the clock carries on from where it stood. */
export const carryOn = () => (!ps ? undefined : frozen() ? goOn() : { s: ps.s || 0 });
export const realClock = (f) => { real = f; };
/** Follows the state. Every page calls it with st.ps, each time a state comes in. */
export function follow(p) { ps = p && typeof p === 'object' ? p : null; look(); }
/** f(is it still?) whenever that changes, and every second of the count. */
export const onPause = (f) => { heard.push(f); };
function look() {
  const f = frozen(); B.clear(wake); if (f && ps.go) wake = B.set(look, Math.max(15, (ps.go - real()) % 1000 || 1000));
  if (f && !still) freeze(); else if (!f && still) thaw(); const k = `${f}|${f && comingBack()}|${leaderAway()}`; if (k !== told) { told = k; heard.forEach((h) => h(f)); }
}

/* ---------- this page's own clocks ---------- */
let lag = 0, stood = 0, id = 1e9; const timers = new Map(), frames = new Map(), here = () => (still ? stood : B.now() - lag);
export const performance = { now: here };
const arm = (k, w) => { w.t = B.set(() => { timers.delete(k); w.f(...w.a); }, Math.max(0, w.due - here())); };
export function setTimeout(f, ms = 0, ...a) { const k = ++id, w = { f, a, due: here() + (ms || 0), t: 0 }; timers.set(k, w); if (!still) arm(k, w); return k; }
export function clearTimeout(k) { const w = timers.get(k); if (w) { B.clear(w.t); timers.delete(k); } else if (k) B.clear(k); }
export const setInterval = (f, ms, ...a) => B.every(() => { if (!still) f(...a); }, ms);
const draw = (k, w) => { w.t = B.frame((t) => { if (still || frames.get(k) !== w) return; frames.delete(k); w.f(t - lag); }); };
export function requestAnimationFrame(f) { const k = ++id, w = { f, t: 0 }; frames.set(k, w); if (!still) draw(k, w); return k; }
export function cancelAnimationFrame(k) { const w = frames.get(k); if (w) { B.drop(w.t); frames.delete(k); } else if (k) { B.drop(k); clearTimeout(k); } }

// Animations stop where they are. The controls keep working, so theirs don't.
const LIVE = '#remote,#paused,#desk,.dock,#gate,.sendit,.toast,.offline,.outside', held = new Set();
function hold() { if (!document.getAnimations) return; document.getAnimations().forEach((a) => { const e = a.effect && a.effect.target; if (a.playState !== 'running' || held.has(a) || (e && e.closest && e.closest(LIVE))) return; try { a.pause(); held.add(a); } catch { /* it's gone already */ } }); }
let again = 0;
function freeze() { stood = B.now() - lag; still = true; timers.forEach((w) => B.clear(w.t)); hold(); again = B.every(hold, 250); dispatchEvent(new Event('gamepause')); }
function thaw() {
  still = false; lag = B.now() - stood; clearInterval(again); held.forEach((a) => { try { if (a.playState === 'paused') a.play(); } catch { /* its screen is gone */ } }); held.clear();
  timers.forEach((w, k) => arm(k, w)); frames.forEach((w, k) => { B.drop(w.t); draw(k, w); });
}

/* ---------- what people see ---------- */
// It covers the game, so nobody can study a picture or a question while the clock stands still. In the last seconds a kitchen or a battle shows through, to get ready.
// go = what Go on does; without it (a player's phone) there's no button. through() = may the game be seen while it counts?
export function makeCover({ go, through = () => false, hint = '' }) {
  const e = document.createElement('div'); e.id = 'paused'; e.hidden = true; e.setAttribute('role', 'status'); document.body.append(e);
  e.addEventListener('click', (x) => { if (go && x.target.closest('button')) go(); });
  onPause((f) => {
    const n = comingBack(), h = !f ? '' : n ? `<b class="pz-n">${n}</b>` : `<h1>${leaderAway() && !go ? 'Waiting for the leader’s phone' : 'Paused'}</h1>${hint ? `<p>${leaderAway() ? 'The game goes on when it’s back.' : hint}</p>` : ''}${go ? '<button type="button">Go on</button>' : ''}`;
    if (f && e.hidden && document.activeElement && document.activeElement !== document.body && !document.activeElement.closest('#desk')) document.activeElement.blur();
    e.hidden = !f; e.classList.toggle('through', !!n && through()); document.body.classList.toggle('still', f); if (e._h !== h) { e._h = h; e.innerHTML = h; }
  });
  // A finger that was down already, or a keyboard: nothing of that reaches the game. Letting go does. When the game shows through, thumbs can get back on the stick.
  const deaf = (x) => { if (still && !e.classList.contains('through') && !(x.target.closest && x.target.closest(LIVE))) { x.stopImmediatePropagation(); if (x.cancelable) x.preventDefault(); } };
  ['pointerdown', 'pointermove', 'touchmove', 'beforeinput', 'submit'].concat(go ? [] : ['keydown']).forEach((n) => addEventListener(n, deaf, { capture: true, passive: false }));
}
