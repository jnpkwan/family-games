// How a pointer game is doing on the big screen: how many pictures a second, and how each phone is connected. Two things come of it.
// A computer that can't keep up draws a little less sharp, and then a pointer follows the hand again. It never goes back up by itself, so a round doesn't flicker.
// And the letter i on the keyboard shows the numbers, for when something feels slow on a real night. Again, and they're gone.
const SLOW = 24, LOOK = 90, LEAST = .5, STEP = .8, REST = 2500; // ms between two pictures that's too slow (under about 42 a second), over how many pictures, how far down the sharpness goes, in which steps, and how long it then waits
/** blunt(k) = draw at k times the sharpness from now on (1 = all of it). name(pid) = what somebody is called. */
export function makeHealth({ blunt = () => {}, name = (p) => p } = {}) {
  let last = 0, k = 1, wait = 0, box = null, drawn = 0; const T = [], F = {}; const mid = (L) => L.slice().sort((a, b) => a - b)[L.length >> 1] || 0;
  const H = {
    get k() { return k; }, get phones() { return F; }, get every() { return mid(T); },
    /** Once for every picture, with the time requestAnimationFrame gives. */
    frame(t) {
      const d = t - last; last = t; if (d > 0 && d < 400) { T.push(d); if (T.length > LOOK) T.shift(); } if (!wait) wait = t + REST;
      if (T.length === LOOK && t > wait && !document.hidden && k > LEAST && mid(T) > SLOW) { k = Math.max(LEAST, k * STEP); wait = t + REST; T.length = 0; blunt(k); }
      if (box && t - drawn > 500) { drawn = t; H.show(t); }
    },
    /** Once for every message of a phone: straight = not through the database, rtt = there and back in ms, no = the number of its last reading. */
    heard(pid, { straight, rtt, no }, t) { const f = F[pid] || (F[pid] = { L: [] }); f.straight = straight; f.rtt = rtt; f.at = t; f.L.push([t, no]); while (f.L.length > 2 && t - f.L[0][0] > 2000) f.L.shift(); },
    show(t) { const m = mid(T), slow = T.filter((d) => d > 34).length / Math.max(1, T.length); box.textContent = [`Big screen: ${m ? Math.round(1000 / m) : 0} pictures a second, ${Math.round(slow * 100)}% late, ${Math.round(k * 100)}% sharp`, ...Object.entries(F).filter(([, f]) => t - f.at < 5000).map(([p, f]) => { const a = f.L[0], b = f.L[f.L.length - 1], s = Math.max(.1, (b[0] - a[0]) / 1000); return `${name(p)}: ${f.straight ? `straight line, ${Math.round(f.rtt)} ms there and back` : 'through the internet, so slower'}, ${Math.round((f.L.length - 1) / s)} messages and ${Math.round((b[1] - a[1]) / s)} readings a second`; })].join('\n'); }
  };
  const key = (e) => { if (e.key !== 'i' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest('input,textarea'))) return; if (box) { box.remove(); box = null; return; } box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:2vh;bottom:2vh;z-index:99;margin:0;padding:1.2vh 1.8vh;border-radius:1.6vh;background:rgba(21,19,28,.86);color:#fff;font:600 max(14px,1.9vh)/1.5 -apple-system,BlinkMacSystemFont,Roboto,sans-serif;white-space:pre-wrap;pointer-events:none'; document.body.append(box); drawn = 0; };
  addEventListener('keydown', key); try { if (window.parent !== window) { window.parent.addEventListener('keydown', key); addEventListener('pagehide', () => window.parent.removeEventListener('keydown', key)); } } catch { /* a page of somebody else's */ }
  return H;
}
