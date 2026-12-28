// The mixing desk every game plays through, so they all sit at the same level, in the same kind of room, and the music always steps back for what matters.
//   music ─ steps back for effects and voices ─┐
//   effects ───────────────────────────────────┴─ volume ─ limiter ─ speaker        and a bit of both goes through the room (an echo that fits the game)
import { RATE, playTone, playDrum, isTone } from './instruments.js';
const HZ = (m) => 440 * 2 ** ((m - 69) / 12);
// A room: how long it rings, and how dark it is (0 to 1).
function hall(ctx, secs, dark) {
  const n = Math.ceil(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate); let sum = 0;
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const t = i / n, k = Math.min(.96, dark * (.5 + t * .6)); low = low * k + (Math.random() * 2 - 1) * (1 - k); d[i] = low * Math.min(1, i / (ctx.sampleRate * .008)) * Math.exp(-6.2 * t); sum += d[i] * d[i]; } [.011, .019, .031, .043].forEach((s, i) => { const at = Math.floor((s + c * .003) * ctx.sampleRate); if (at < n) d[at] += (i % 2 ? -.12 : .12); }); }
  const k = .7 / Math.sqrt(sum / 2 || 1); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= k; } return b;
}

/** ctx = the sound of the page, to = where it goes, loud = the volume to start with. */
export function makeDesk(ctx, to, loud) {
  const gain = (v, on) => { const g = ctx.createGain(); g.gain.value = v; if (on) g.connect(on); return g; };
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = .003; lim.release.value = .16;
  // The last word: whatever still pokes out is rounded off instead of cracking.
  const round = ctx.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 1.5, a = Math.abs(x); curve[i] = Math.sign(x) * (a < .75 ? a : .75 + .22 * Math.tanh((a - .75) / .22)); } round.curve = curve; const fit = ctx.createGain(); fit.gain.value = 1 / 1.5; lim.connect(fit); fit.connect(round); round.connect(to);
  const volume = gain(loud, lim), clean = ctx.createBiquadFilter(); clean.type = 'highpass'; clean.frequency.value = 38; clean.Q.value = .5; clean.connect(volume);
  const effects = gain(1, clean), step = gain(1, clean), music = gain(1, step), wet = ctx.createConvolver(), back = gain(1, clean); wet.normalize = false; wet.connect(back);
  const wetFx = gain(.16, wet), wetMusic = gain(1, wet); effects.connect(wetFx); let where = '';
  // Notes are kept once they're made: one for every three half steps, and the ones between are that one a little faster or slower.
  const kept = {}, keep = (id, make) => { if (kept[id]) return kept[id]; const x = make(), b = ctx.createBuffer(1, x.length, RATE); b.getChannelData(0).set(x); return (kept[id] = b); };
  const strips = {}; let ends = []; // when each note that's playing is over
  const D = {
    ctx, volume, effects, music, HZ,
    /** The room of this game. secs = how long it rings, dark = 0 to 1. */
    room(secs, dark = .5) { const id = `${secs}/${dark}`; if (id === where) return; where = id; wet.buffer = hall(ctx, secs, dark); },
    /** A channel for one player in the band: how loud, left or right (-1 to 1), and how much of the room. */
    strip(id, v, pan = 0, echo = .12, on = music) {
      if (strips[id]) return strips[id]; const g = gain(v); let end = g; if (pan && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = pan; g.connect(end); } end.connect(on);
      if (echo && on === music) { const s = gain(echo, wetMusic); end.connect(s); } return (strips[id] = g);
    },
    /** One note or one hit. m = which note, as on a piano (60 is middle C). at = when. o: len, slide (to another note), over (seconds that takes), rate. */
    hit(on, name, m, at, g = 1, o = {}) {
      if (g < .004) return; if (ends.length > 90) { ends = ends.filter((e) => e > at); if (ends.length > 90) return; } const tone = isTone(name), root = tone ? Math.round(m / 3) * 3 : 0, b = keep(tone ? `${name}${root}` : name, () => (tone ? playTone(name, HZ(root)) : playDrum(name))), s = ctx.createBufferSource(), a = ctx.createGain(), t = Math.max(at, ctx.currentTime), rate = tone ? 2 ** ((m - root) / 12) : o.rate || 1;
      s.buffer = b; s.playbackRate.setValueAtTime(rate, t); if (o.slide) s.playbackRate.exponentialRampToValueAtTime(rate * 2 ** (o.slide / 12), t + (o.over || .2)); a.gain.setValueAtTime(g, t); let end = t + b.duration / Math.min(rate, rate * 2 ** ((o.slide || 0) / 12));
      if (o.len) { a.gain.setValueAtTime(g, t + o.len); a.gain.setTargetAtTime(0, t + o.len, o.fade || .045); end = Math.min(end, t + o.len + (o.fade || .045) * 7); }
      s.connect(a); a.connect(on); ends.push(end); s.onended = () => { try { a.disconnect(); } catch { /* gone */ } }; s.start(t); s.stop(end);
    },
    /** The music steps back by this much (0 to 1) for so many seconds. */
    duck(by, secs) { const p = step.gain, t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(1 - by, t, .03); p.setTargetAtTime(1, t + secs, .35); },
    /** Fades whatever the band still has ringing, when it stops. */
    fade(on) { const p = music.gain, t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(on ? 1 : 0, t, on ? .02 : .12); },
  };
  return D;
}
