// A button that everybody has to press before the game can start, like "I'm ready" on the page with the recipes. People read the page and wait, because they don't see that the game is waiting for them.
// So it looks the same in every game (.urge in gameshow/practice.css), says what it's for, and shakes every few seconds until it's pressed. An Android phone buzzes along. An iPhone can't: Safari has no way for a page to do that.
// Once everybody else is ready it says so, shakes harder, and the phone makes the sound of "it's your turn".
// only() = is this the last one we're waiting for? sound() = that sound. It stops by itself when the button is gone or has .off.
import { setTimeout } from './pause.js';
import { calm } from './motion.js';
const FIRST = 4000, AGAIN = 5000, LAST = 3000, MOST = 10; // ms before the first shake, between two, between two when it's only you, and how often the phone buzzes at the most
export const urgent = (words = 'I’m ready', why = 'Tap so we can start') => `<b>${words}</b><small>${why}</small>`;
export function urge(b, { only = () => false, sound = () => {} } = {}) {
  if (!b) return; b.classList.add('urge'); let next = 0, n = 0, alone = false;
  const shake = () => {
    if (!calm) { const k = alone ? 1.5 : 1; b.animate([0, -9, 9, -8, 8, -5, 5, -2, 0].map((x) => ({ transform: `translateX(${x * k}px) rotate(${x * k * .14}deg)` })), { duration: 620, easing: 'ease-in-out' }); }
    if (n++ < MOST) try { if (navigator.vibrate) navigator.vibrate(alone ? [90, 50, 90, 50, 160] : [60, 50, 60]); } catch { /* not on this phone */ }
  };
  const look = (ms) => {
    if (!b.isConnected || b.classList.contains('off')) return; next -= ms;
    if (!alone && only()) { alone = true; n = 0; b.classList.add('last'); const s = b.querySelector('small'); if (s) s.textContent = 'Everybody’s waiting for you'; shake(); sound(); next = LAST; } else if (next <= 0) { shake(); next = alone ? LAST : AGAIN; }
    setTimeout(look, 250, 250);
  };
  next = FIRST; setTimeout(look, 250, 250);
}
// For a page that every player of a round has to say yes to (st.who = who plays, st.ok = who has): is everybody else ready? Somebody who plays with the computer only is never the last.
export function lastOne(st, me) { const ok = Object.values((st || {}).ok || {}), L = Object.values((st || {}).who || {}).map((w) => w[0]).filter((p) => p !== me && !/^(cpu|bot)-/.test(p)); return L.length > 0 && L.every((p) => ok.includes(p)); }
