// The sound of the game shows: when it's on, how loud, and who may play. What it sounds like is in ../sound/ (the instruments, the scores and the effects), all made in code: no files, no songs.
// Browsers keep sound off until somebody taps, clicks or presses a key. Nothing here may ever stop the game: if sound isn't available, every call does nothing.
import { makePlayer } from '../sound/player.js';
const KEY = 'gameshow-sound', PAGE = new URLSearchParams(location.search).get('game') || '';
// The host's own player page lies over the big screen (seat.js). It plays through that page, so there's one volume and one mute button.
const boss = (() => { try { return window.parent !== window && new URLSearchParams(location.search).has('seat') && window.parent.SOUND || null; } catch { return null; } })();
let vol = .7, muted = false, ctx = null, P = null, onChange = () => {}, whose = PAGE === 'toss' ? 'wheel' : PAGE || 'wheel';
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.vol >= .1 && s.vol <= 1) vol = s.vol; } catch { /* private mode */ }
// Sound is always on when a game opens. Muting lasts for that one game in this tab, also when the page is reloaded, and a volume turned all the way down isn't kept either.
try { muted = sessionStorage.getItem(KEY) === `muted ${PAGE}`; } catch { /* private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ vol })); sessionStorage.setItem(KEY, muted ? `muted ${PAGE}` : 'on'); } catch { /* private mode */ } };
const level = () => (muted ? 0 : vol * vol * 3.2);

function unlock() {
  if (boss) return boss.unlock();
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); P = makePlayer(ctx, ctx.destination, level(), whose); P.desk.room(1, .5);
      ctx.onstatechange = () => { late(); onChange(); };
      setInterval(() => { try { if (ok() && !document.hidden) P.tick(); } catch (e) { grumble(e); } }, 80);
    }
    wakeUp();
  } catch (e) { grumble(e); ctx = null; }
}
// A mistake in the sound never stops a game, but it's said once in the console, so it can be found.
let iced = false; // the game is paused (pause.js)
let grumbled = false; const grumble = (e) => { if (!grumbled) { grumbled = true; console.warn('Sound trouble', e); } };
const wakeUp = () => { if (ctx && !iced && ctx.state !== 'running') { const p = ctx.resume(); if (p && p.then) p.then(late, () => {}); } };
// The first tap switches the sound on, and that takes a moment. What it should have played comes right after. The same goes for a phone that comes back from its camera.
let owed = null; const late = () => { if (!owed || !ctx || ctx.state !== 'running') return; const [f, t] = owed; owed = null; if (performance.now() - t < 700) f(); };
const listen = (doc) => ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => doc.addEventListener(n, unlock, true));
listen(document);
// The host's page asks right away, because some browsers still count the click that opened it. The others wait for a tap here.
if (!boss && document.getElementById('stage')) unlock();
const ok = () => P && ctx && ctx.state === 'running' && !muted && vol > 0;

let rolling = null, inked = 0;
// The caller's voice, for Petal: the device's own, as loud as the rest. iPhones only let it talk once it has spoken during a tap.
const talker = window.speechSynthesis; let woken = false;
const wakeVoice = () => { if (woken || boss || !talker || !document.getElementById('stage')) return; woken = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; talker.speak(u); } catch { /* no voice */ } };
document.addEventListener('click', wakeVoice, true);
// Runs f if there's sound. If it's only just waking up, f waits for it.
let heard = -1e9;
const sound = (f) => { try { if (ok()) { heard = performance.now(); f(); } else if (ctx && !muted && vol > 0 && !document.hidden) { owed = [() => sound(f), performance.now()]; wakeUp(); } } catch (e) { grumble(e); } };
const own = {
  unlock, listen,
  /** For a game with pages of its own, which plays through this page (guest.js). */
  get ctx() { return ctx; }, get loud() { return level(); },
  /** Whose instruments the effects are played on. A phone changes them when the room moves on to another game. */
  game(id) { if (!id || id === whose) return; whose = id; if (P) P.kit.use(id); },
  play(name) { sound(() => { if (P.kit.has(name)) P.kit.play(name); }); },
  // A few notes in a row, for a phone's own taps.
  tones(L) { sound(() => P.kit.tones(L)); },
  // A letter in Glint. x = how full the board is, 0 to 1.
  rising(x) { sound(() => P.kit.rising(x)); },
  // Somebody joined. Every new face plays the next note of the family call.
  joins(n) { sound(() => P.kit.joins(n)); },
  // A plain tap, unless that same tap already made a sound of its own.
  touch() { if (performance.now() - heard > 80 && !owed) own.play('touch'); },
  // The music steps back while the caller talks.
  say(text) { try { if (!talker || muted || !vol || document.hidden) return; if (talker.speaking || talker.pending) talker.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .92; u.pitch = 1.05; u.volume = Math.min(1, vol * 1.3); talker.speak(u); if (P) P.desk.duck(.55, 1.6); } catch { /* never stop the game */ } },
  // A drumroll that gets louder for this many milliseconds.
  // The music makes room for it.
  roll(ms) {
    try {
      this.stop(true); if (!ok() || ms < 250) return;
      const g = ctx.createGain(), t = ctx.currentTime, len = ms / 1000, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), trem = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      s.buffer = P.tools.hiss; s.loop = true; l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(1300, t + len);
      trem.gain.value = .5; lfo.type = 'sawtooth'; lfo.frequency.value = 23; depth.gain.value = -.5; lfo.connect(depth); depth.connect(trem.gain);
      g.gain.setValueAtTime(.12, t); g.gain.linearRampToValueAtTime(.75, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .05);
      s.connect(l); l.connect(trem); trem.connect(g); g.connect(P.desk.effects); s.start(t); lfo.start(t); s.stop(t + len + .1); lfo.stop(t + len + .1); rolling = { s, lfo }; P.wait(len);
    } catch { /* never stop the game */ }
  },
  // on = 0 quiet, .25 nothing with a beat, .5 light, 1 the whole band, 2 the last stretch, 3 a party. tune = whose: a game's id. flavor = the place in Seek, which picks who plays the tune.
  band(on, tune = 'tide', flavor) { if (P) P.band(on, tune, flavor); },
  // One stroke of a drawing, in Easel: a note on the music's own beat. y = how far down the paper (0 to 1024), so higher up is a higher note. Every color is another instrument.
  ink(c, y, g = 1) {
    sound(() => {
      const t = ctx.currentTime, b = P.beat; if (t < inked) return; const S = b ? b.step : .125; let at = 0; if (b && b.next > t) { at = (b.next - t) % S; } inked = t + at + S * .55;
      const k = Math.max(0, Math.min(11, Math.round((1 - y / 1024) * 11))); P.kit.pen(c, 60 + 12 * (k / 5 | 0) + [0, 2, 4, 7, 9][k % 5], at, g);
    });
  },
  // Paused: the music and every sound stop where they are, and go on from there.
  freeze(on) { if (on === iced) return; iced = on; try { if (talker && on) talker.cancel(); if (!ctx) return; if (on) ctx.suspend(); else wakeUp(); } catch { /* never stop the game */ } },
  // keep = only what's over with this screen, and let the music go on.
  stop(keep) { if (!keep) this.band(0); if (P) P.wait(0); if (rolling) { try { rolling.s.stop(); rolling.lfo.stop(); } catch { /* already over */ } rolling = null; } },
  get muted() { return muted; }, get vol() { return vol; }, get waiting() { return !iced && (!ctx || ctx.state !== 'running'); },
  set(v, m) { vol = Math.max(0, Math.min(1, v)); muted = m; save(); try { if (P) P.volume(level()); } catch { /* fine */ } if (m) this.stop(); onChange(); },
  onChange(f) { onChange = f; }
};
export const sfx = boss || own;
