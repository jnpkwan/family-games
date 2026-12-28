// The background music of the games that run on one phone: Tempo and Shade played alone, and Battle of the Generations. The tunes are the big screen's (gameshow/music.js).
import { makeTunes } from '../gameshow/music.js';

/** Plays along until the page closes. tune() and level() are asked all the time, so the music follows the game: which tune, and 0 off, .25 no beat, .5 light, 1 the whole band, 2 fast. */
export function playAlong(ctx, out, tune, level) {
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const shape = (from, t, len, g, soft) => { const a = ctx.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + soft); a.gain.exponentialRampToValueAtTime(.0001, t + len); from.connect(a); a.connect(out); };
  const note = (f, at, len, g = .3, type = 'sine', to = 0, cut = 0) => {
    const o = ctx.createOscillator(), t = ctx.currentTime + at; let end = o; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    if (cut) { end = ctx.createBiquadFilter(); end.type = 'lowpass'; end.frequency.value = cut; o.connect(end); }
    shape(end, t, len, g, .008); o.start(t); o.stop(t + len + .05);
  };
  const puff = (at, len, g, type, f, to = 0, q = 1, soft = .005) => {
    const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), t = ctx.currentTime + at; s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
    s.connect(l); shape(l, t, len, g, soft); s.start(t, Math.random()); s.stop(t + len + .05);
  };
  const swell = (f, at, len, g) => {
    const o = ctx.createOscillator(), h = ctx.createOscillator(), q = ctx.createGain(), a = ctx.createGain(), t = ctx.currentTime + at; o.frequency.value = f; h.frequency.value = f * 2; q.gain.value = .22;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + len * .35); a.gain.linearRampToValueAtTime(g * .8, t + len * .6); a.gain.linearRampToValueAtTime(0, t + len); o.connect(a); h.connect(q); q.connect(a); a.connect(out); [o, h].forEach((x) => { x.start(t); x.stop(t + len + .05); });
  };
  const T = makeTunes(note, puff, swell); let was = '', n = 0, next = 0;
  return setInterval(() => {
    const l = document.hidden || ctx.state !== 'running' ? 0 : level(), name = tune(), now = ctx.currentTime; if (!l) { was = ''; return; }
    if (name !== was) { was = name; n = 0; next = now + .1; } if (next < now) next = now + .05;
    while (next < now + .25) { T[name].play(n++, next - now, l); next += l > 1 ? T[name].fast : T[name].step; }
  }, 60);
}

/** The sound of a page without any of its own: it wakes at the first tap, and the button with the speaker (#mu) turns it off for this visit. It's always on when the page opens. */
export function sound(name, level) {
  const S = { ctx: null, out: null, muted: false }, b = document.getElementById('mu');
  S.wake = () => { try { if (!S.ctx) { S.ctx = new (window.AudioContext || window.webkitAudioContext)(); S.out = S.ctx.createGain(); S.out.gain.value = S.muted ? 0 : 1; S.out.connect(S.ctx.destination); const m = S.ctx.createGain(); m.gain.value = .9; m.connect(S.out); playAlong(S.ctx, m, () => name, level); } if (S.ctx.state !== 'running') S.ctx.resume().catch(() => {}); } catch (e) { console.warn('No music', e); /* a game never stops because of sound */ } };
  const draw = () => { b.setAttribute('aria-label', S.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'); b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="${S.muted ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11'}"/></svg>`; };
  b.onclick = () => { S.muted = !S.muted; if (S.out) S.out.gain.value = S.muted ? 0 : 1; draw(); b.blur(); }; draw();
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((e) => document.addEventListener(e, S.wake, true));
  document.addEventListener('visibilitychange', () => { if (S.ctx) document.hidden ? S.ctx.suspend() : S.ctx.resume().catch(() => {}); });
  return S;
}
