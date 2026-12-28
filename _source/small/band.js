// The sound of the pages that play by themselves on one device: Tempo and Shade played alone, and the home page. The music and the instruments are in ../sound/, the same as everywhere.
import { makePlayer } from '../sound/player.js';

/**
 * Wakes at the first tap (or right away, where the browser allows it), and the button with the speaker (#mu) turns it off for this visit. It's always on when the page opens.
 * name = whose music and effects. level() is asked all the time, so the music follows the game: 0 off, .25 nothing with a beat, .5 light, 1 the whole band, 2 the last stretch.
 */
export function sound(name, level) {
  const S = { ctx: null, P: null, muted: false }, b = document.getElementById('mu'), LOUD = 1.57, awake = () => S.ctx && S.ctx.state === 'running' && !S.muted; let owed = null;
  try { S.muted = sessionStorage.getItem('sound-off') === name; } catch { /* private mode */ }
  S.wake = () => {
    try {
      if (!S.ctx) {
        S.ctx = new (window.AudioContext || window.webkitAudioContext)(); S.P = makePlayer(S.ctx, S.ctx.destination, S.muted ? 0 : LOUD, name); S.P.desk.room(1, .5); S.ctx.onstatechange = () => { draw(); if (owed && awake()) { const f = owed; owed = null; f(); } };
        setInterval(() => { try { if (!awake() || document.hidden) { S.P.band(0); return; } S.P.band(level(), name); S.P.tick(); } catch (e) { if (!S.sad) { S.sad = true; console.warn('No music', e); } /* a game never stops because of sound */ } }, 80);
      }
      if (S.ctx.state !== 'running') S.ctx.resume().catch(() => {});
    } catch (e) { console.warn('No sound', e); }
  };
  // The first tap also wakes the sound, which takes a moment: what it should have played comes right after.
  const run = (f) => { try { if (awake()) f(); else if (S.ctx && !S.muted) { owed = f; setTimeout(() => { if (owed === f) owed = null; }, 700); } } catch { /* never stop the game */ } };
  S.play = (n, x) => run(() => S.P.kit.play(n, x)); S.tones = (L, gap) => run(() => S.P.kit.tones(L, gap));
  /** One effect as another game would play it. */
  S.as = (id, n) => run(() => { S.P.kit.use(id); S.P.kit.play(n); S.P.kit.use(name); });
  const draw = () => { b.classList.toggle('asleep', !S.muted && !awake()); b.setAttribute('aria-label', S.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'); b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="${S.muted ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11'}"/></svg>`; };
  let slept = false; // a click on the speaker while the browser still keeps the sound off means: play, please
  b.onclick = () => { if (slept) { slept = false; b.blur(); return; } S.muted = !S.muted; try { sessionStorage.setItem('sound-off', S.muted ? name : ''); } catch { /* private mode */ } if (S.P) S.P.volume(S.muted ? 0 : LOUD); draw(); b.blur(); }; draw();
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((e) => document.addEventListener(e, (ev) => { if (e === 'pointerdown' || e === 'keydown') slept = !S.muted && !awake() && !!ev.target.closest && !!ev.target.closest('#mu'); S.wake(); }, true));
  document.addEventListener('visibilitychange', () => { if (S.ctx) document.hidden ? S.ctx.suspend() : S.ctx.resume().catch(() => {}); });
  return S;
}
