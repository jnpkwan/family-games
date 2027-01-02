// The phone's motion sensors: asking for them, and every reading with the time it was made.
// On the host's phone a game is a page inside another one, which has asked already and hands its readings on (../gameshow/desk-remote.js).
const boss = () => { try { return (window.parent !== window && window.parent.HOST_SENSE) || null; } catch { return null; } };
/** Ask during a tap, as the very first thing it does, or Safari won't show its question. 'granted', 'denied', 'tap' (it wants a tap of its own, for instance after the keyboard's Go) or 'none'. */
export async function allow() {
  if (boss()) return 'granted';
  if (typeof DeviceOrientationEvent === 'undefined') return 'none'; const ask = DeviceOrientationEvent.requestPermission; if (typeof ask !== 'function') return 'granted';
  try { return await ask.call(DeviceOrientationEvent); } catch (e) { console.warn(e); return 'tap'; }
}
/** f(alpha, beta, gamma, t). t comes from the reading itself: a phone that stutters hands over several at once, and they'd all seem to be from the same moment. */
export function listen(f) { if (boss()) return boss()((a, b, c, late) => f(a, b, c, performance.now() - late)); const go = (e) => { const n = performance.now(); f(e.alpha, e.beta, e.gamma, Math.abs(n - e.timeStamp) < 1000 ? e.timeStamp : n); }; addEventListener('deviceorientation', go); return () => removeEventListener('deviceorientation', go); }
