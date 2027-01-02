// The phone finds out how somebody aims, so nobody has to say how far away they sit. They point at 1 and 2, in two corners of the big screen, and tap. Then at 3, the middle, without seeing anything yet:
// if it lands where the corners say, they see their pointer on the big screen and the game goes on. If it doesn't, once more. After a second miss it takes what it has, so nobody is ever stuck here.
// The phone keeps the answer for the night, and every pointer game reads the same one. From then on one tap on the middle is enough: in the next game, and after a phone was locked.
// The whole page is the button, so eyes stay on the big screen. The spots on the big screen are in spots.js, the sums in fit.js.
import { makeAim } from './aim.js';
import { SPOTS, WIDE, corners, check } from './fit.js';
import { sayWide } from './wire.js';
import { BEFORE } from './tap.js';
// On the host's phone the game is a page inside another one, which knows already how this phone is lined up (../gameshow/desk-remote.js). Then there's nothing to ask.
const boss = () => { try { return (window.parent !== window && window.parent.HOST_AIM) || null; } catch { return null; } };
export const NIGHT = 12 * 3600e3; // milliseconds: how long a phone remembers
const LOOK = 200, STEEP = 58, CALM = 350, LANDED = 1200, SAME = .6, CLOSE = 5.5, SOON = 30e3; // ms before a tap that count, degrees of a phone that's held upright instead of like a remote, ms between two taps, how long the landing shows, and how much somebody's own up and down may have changed (in halves of the screen's width, as they see it), how close to the number of a countdown counts (HALF is the way to the side of the screen), and in how many ms a second try is one
const WORDS = [
  ['Point at the middle', 'Aim at <b>Point here</b> on the big screen, then tap.'],
  ['Point at 1', 'Top left on the big screen. Hold your phone like a remote, then tap.'],
  ['Now point at 2', 'Bottom right on the big screen, then tap.'],
  ['Now the middle', 'Point at 3, then tap. Let’s see if it lands.'],
  ['Right on it!', 'That’s your pointer on the big screen.']];
const CSS = `#line.set{cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}/* The picture is the one thing that gives way, so the words and the button fit every phone. */#line.set .how{display:block;overflow:visible;flex:0 1 auto;min-height:0}#line.set>:not(.how){flex:none}#line .s{transition:opacity .25s}#line .s text{font:800 19px -apple-system,BlinkMacSystemFont,Roboto,sans-serif;text-anchor:middle}#line .s:not(.on){opacity:.4}#line .s.on circle:first-child{transform-box:fill-box;transform-origin:center;animation:spotting 1.3s ease-out infinite}@keyframes spotting{from{opacity:.55;transform:scale(1)}to{opacity:0;transform:scale(2)}}#line .hand{transform-origin:130px 204px;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}#line .lead{min-height:3.1em}#line .say{color:#FFC93C;font-weight:700}#line .moved{min-height:44px;padding:0 18px;font-size:18px;font-weight:600;text-decoration:underline;text-underline-offset:4px;color:inherit;background:none}@media (max-height:700px) and (orientation:portrait){#line.set{gap:10px}#line.set .lead{min-height:2.6em}#line.set .main.huge{min-height:104px}}@media (max-height:600px) and (orientation:portrait){#line.set h1{font-size:30px}#line.set .lead{font-size:18px}#line.set .main.huge{min-height:84px;font-size:24px}}#line.hit .main{transform:scale(.97)}@media (orientation:landscape) and (max-height:500px){#line.set{gap:8px}#line.set .how{display:none}#line.set .lead{min-height:0;font-size:19px}#line.set .main.huge{min-height:84px}}@media (prefers-reduced-motion:reduce){#line .s.on circle:first-child{animation:none;opacity:0}#line .hand{transition:none}}`;
const q = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search), KEY = `pointer-aim${q.has('demo') && q.get('me') ? `-${q.get('me')}` : ''}`; // two phones in one browser only happen in the tests
const recall = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && v.w >= 1 && Math.abs(Date.now() - v.at) < NIGHT ? v.w : 0; } catch { return 0; } }, store = (w) => { try { localStorage.setItem(KEY, JSON.stringify({ w: Math.round(w * 10) / 10, at: Date.now() })); } catch { /* private mode: it asks again in the next game */ } };

/**
 * root = the section for it, empty. ink = the game's dark color, for the phone in the picture. aim = what makeAim takes. sound(name) = 'step' or 'good'.
 * done() = they can play. silent() = the phone has no sensor after all. fresh() = a new line-up begins, so forget where it pointed.
 */
export function makeSetup({ root, ink, aim: how = {}, sound = () => {}, done, silent = () => {}, fresh = () => {} }) {
  const aim = makeAim(how), trail = []; let step = -1, got = [], tries = [], tapAt = 0, miss = 0, timer = 0, mute = 0, known = false, due = false, odd = 0, triedAt = -SOON, askedAt = -SOON, own = false;
  const css = document.createElement('style'); css.textContent = CSS; document.head.append(css); root.classList.add('set');
  const spot = (i) => { const x = 130 + SPOTS[i].x * 5, y = 64 + SPOTS[i].y * 5; return `<g class="s" data-i="${i + 1}"><circle cx="${x}" cy="${y}" r="16" fill="#FFC93C"/><circle cx="${x}" cy="${y}" r="16" fill="#FFC93C"/><text x="${x}" y="${y + 7}" fill="${ink}">${i + 1}</text></g>`; };
  root.innerHTML = `<svg class="how" viewBox="0 0 260 210" aria-hidden="true"><rect x="30" y="8" width="200" height="112" rx="12" fill="#fff"/><g class="all">${SPOTS.map((_, i) => spot(i)).join('')}</g><g class="one s on"><circle cx="130" cy="64" r="20" fill="#FFC93C"/><circle cx="130" cy="64" r="26" fill="#FFC93C"/><circle cx="130" cy="64" r="9" fill="${ink}"/></g><g class="hand"><path d="M130 130V112" stroke="#FFC93C" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12"/><path d="M113 138H147Q153 138 154 144L163 198Q164 206 156 206H104Q96 206 97 198L106 144Q107 138 113 138Z" fill="#fff"/><path d="M115 146H145L154 198H106Z" fill="${ink}"/><rect x="123" y="148" width="14" height="4" rx="2" fill="#fff"/></g></svg><h1 id="lineTitle" aria-live="polite"></h1><p class="lead"></p><button id="lock" type="button" class="main huge">Tap when you’re on it</button><button type="button" class="moved">I’ve moved since last time</button>`;
  const $ = (s) => root.querySelector(s), TURN = [0, -27, 27, 0, 0];
  function show(say) {
    const [title, text] = WORDS[step]; $('#lineTitle').textContent = title; $('.lead').innerHTML = say ? `<span class="say">${say}</span>` : text; $('.all').style.display = step ? '' : 'none'; $('.one').style.display = step ? 'none' : ''; root.querySelectorAll('.all .s').forEach((e) => e.classList.toggle('on', +e.dataset.i === step || (step === 4 && e.dataset.i === '3')));
    $('.hand').style.transform = `rotate(${TURN[step]}deg)`; $('#lock').style.visibility = step === 4 ? 'hidden' : ''; $('.moved').style.display = step === 0 ? '' : 'none';
  }
  function to(n, say) { step = n; show(say); }
  const taken = () => { const b = boss(), s = b && b.state(); if (!s || !aim.adopt(s)) return false; clearTimeout(timer); due = false; known = true; got = []; store(aim.wide); step = 5; done(); return true; };
  function begin(full, self = false) { own = self; odd = 0; due = !full && !self && !!(boss() && boss().state()); clearTimeout(timer); fresh(); got = []; tries = []; miss = 0; tapAt = performance.now(); const w = full ? 0 : recall(); known = !!w; if (w) aim.wide = w; to(w || self && !full ? 0 : 1); if (due) taken(); }
  const clock = (e) => { const n = performance.now(); return e && Math.abs(n - e.timeStamp) < 1000 ? e.timeStamp : n; };
  // A thumb that lands tips the phone, so what counts is where it pointed just before.
  function pointed(t) {
    let L = trail.filter((p) => p.t <= t - BEFORE && p.t >= t - LOOK); if (!L.length) L = [trail.filter((p) => p.t <= t - BEFORE).pop() || trail[0]]; const a = L[L.length - 1], turn = (v) => ((v + 540) % 360 + 360) % 360 - 180; if (L.some((p) => Math.hypot(turn(p.yaw - a.yaw), p.pitch - a.pitch) > 3)) return a; // still on its way there
    return { yaw: turn(a.yaw + L.reduce((s, p) => s + turn(p.yaw - a.yaw), 0) / L.length), pitch: L.reduce((s, p) => s + p.pitch, 0) / L.length };
  }
  // Up and down stay true by themselves. So when somebody suddenly points a lot higher or lower than before, they were looking at their phone while they tapped, and only left and right count.
  // But if they do it again soon, they mean it, and it was wrong before. So nobody is ever left with a pointer that doesn't come back.
  function middle(p) { const s = aim.state, n = performance.now(), again = n - triedAt < SOON; if (s) triedAt = n; return s && !again && Math.abs(p.pitch - s.pitch) > Math.max(8, s.wide * SAME) ? { yaw: p.yaw, pitch: s.pitch } : p; }
  const buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); };
  function finish(wide, mid, landed) { aim.wide = wide; aim.center(mid); store(aim.wide); if (boss()) boss().take(aim.state); sound('good'); buzz(30); got = []; if (!landed) { step = 5; done(); return; } to(4); timer = setTimeout(() => { step = 5; done(); }, LANDED); }
  // One tap may come before the sensor is back, after a phone was locked.
  function tap(e) {
    const n = performance.now(), t = clock(e); if (step < 0 || step > 3 || n - tapAt < CALM) return; if (!trail.length || n - trail[trail.length - 1].at > 1000) { if (++mute > 1 || !trail.length) silent(); else { buzz([40, 40, 40]); show('Your phone said nothing. Wait a moment, then tap again.'); } return; } mute = 0; tapAt = n; root.classList.add('hit'); setTimeout(() => root.classList.remove('hit'), 120);
    const p = pointed(t); if (Math.abs(p.pitch) > STEEP) { buzz([40, 40, 40]); show('Hold it flatter, like a remote: the top edge points at the big screen.'); return; }
    if (step === 0) { finish(aim.wide, own ? p : middle(p)); return; }
    if (step === 1) { got = [p]; sound('step'); buzz(15); to(2); return; }
    if (step === 2) { const no = corners(got[0], p); if (no && ++odd > 1) { aim.wide = no === 'same' ? WIDE.least : recall() || WIDE.usual; got = []; own = true; sound('step'); buzz(15); to(0, 'Let’s keep it simple. Point at the middle, then tap.'); return; } // never stuck in here
      if (no === 'swap') { got = []; to(1, '1 is top left, and 2 is bottom right. Once more, from 1.'); buzz([40, 40, 40]); return; } if (no) { buzz([40, 40, 40]); show('That was nearly the same spot as 1. Point at 2, bottom right.'); return; } got = [got[0], p]; sound('step'); buzz(15); to(3); return; }
    const c = check(got[0], got[1], p); miss = c.miss; tries.push(c.wide); if (c.ok) { finish(c.wide, c.mid, true); return; }
    if (tries.length > 1) { finish(Math.sqrt(tries[0] * tries[1]), p, true); return; } got = []; sound('step'); buzz([40, 40, 40]); to(1, 'Almost. Let’s do that once more, from 1.');
  }
  // It counts from the touch, not from letting go. A click without one comes from a keyboard.
  let touched = 0; root.addEventListener('pointerdown', (e) => { if (e.target.closest('.moved')) return; touched = performance.now(); tap(e); }); $('#lock').addEventListener('click', (e) => { if (performance.now() - touched > 900) tap(e); }); $('.moved').onclick = () => begin(true); root.addEventListener('contextmenu', (e) => e.preventDefault());
  if (boss()) { window.AIM_NOW = () => (step === 5 ? aim.state : null); addEventListener('hostaim', () => { const s = boss() && boss().state(); if (!s || step < 0) return; if (step === 5) aim.adopt(s); else taken(); }); }
  return {
    aim,
    /** Every reading of the sensor goes through here. Says 'lost' like aim.feed. */
    feed(a, b, c, t) { const w = aim.feed(a, b, c, t), p = aim.now; if (p && Number.isFinite(a) && Number.isFinite(b)) { trail.push({ ...p, t, at: performance.now() }); if (trail.length > 60) trail.shift(); } if (due) taken(); return w; },
    /** They just joined: one tap when this phone knows how they aim, three when it doesn't. */
    start() { begin(false); },
    /** They ask for it themselves, so something feels off: the middle, and that's what counts from then on. If they ask again soon, all three. */
    again() { const n = performance.now(), twice = n - askedAt < SOON * 2; askedAt = n; begin(twice, true); },
    /** The countdown before a round: whoever points at the number, and holds still, is lined up again by that. Somebody who looks at their own side already stays as they were, or everything would move over by that much. */
    number() { if (!aim.ready || aim.speed > 45 || Math.hypot(aim.x, aim.y) > CLOSE) return false; aim.center(); return true; },
    /** They've lost their pointer, point at the middle of the big screen and tap (back.js). true, or why it didn't work: 'steep' or 'mute'. */
    back(e) {
      if (!aim.ready || !trail.length || performance.now() - trail[trail.length - 1].at > 1000) { if (++mute > 1) { mute = 0; silent(); } return 'mute'; } mute = 0; const p = pointed(clock(e)); if (Math.abs(p.pitch) > STEEP) { buzz([40, 40, 40]); return 'steep'; }
      const m = middle(p); fresh(); aim.center(m); if (boss()) boss().take(aim.state); sound('good'); buzz(30); return true;
    },
    /** The phone was locked: only the middle can be wrong. */
    lost() { begin(false); },
    /** What goes in front of a message (wire.js) while they're at it, and while they play. */
    get how() { return step >= 0 && step < 5 ? `${'abcde'[step]}${step === 4 ? sayWide(aim.wide, miss) : ''}` : `p${sayWide(aim.wide, miss)}`; },
    /** Where it points may go to the big screen: they play, or see where they landed. */
    get live() { return step >= 4; }, get step() { return step; }, get known() { return known; }, get miss() { return miss; },
    /** How long the sensor has said nothing, in milliseconds. */
    get quiet() { return trail.length ? performance.now() - trail[trail.length - 1].at : 0; }
  };
}
