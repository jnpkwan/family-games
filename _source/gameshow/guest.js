// The round of a game with pages of its own (guests.js). Its big screen runs in a frame on this page, so the dock, the command center, the host's phone, pause, the sound and the leaderboard are the same ones as in every other game.
// The other end is ../family/big.js. Between the two:
//   window.GUEST, for the game: sound, step(what Next does now), begin() the round counts from here on, over(teams), wake(), ready
//   NIGHT on the game's own page, for this one: next(), time(st.ps)
// phase: line = phones line up, and nothing counts yet. play = the round is on. done = it's over and the points are saved; the winners stay up until Next. shut = 1: this page was reloaded after that, so the winners are gone and the phones go home.
import { QUICK, isQuick } from './quick-rules.js';
import { sfx } from './sound.js';
const NONE = { go: '', now: '', why: '' };
export function makeGuest({ game, NAMES, esc, put, st, key, mine, setPts, finished, setWin, demo, code, now, wake, redraw, toast, side = () => undefined, fill = () => {}, kept = () => null }) {
  let frame = null, step = NONE, heard = '', back = null; // back = the round as it was before this page was reloaded, until the game has taken it
  const there = () => { try { return (frame && frame.contentWindow.NIGHT) || null; } catch { return null; } };
  const close = () => { const f = frame; if (!f) return; frame = null; step = NONE; f.classList.add('gone'); setTimeout(() => f.remove(), 500); };
  function open() {
    if (frame) frame.remove(); step = NONE; heard = ''; frame = document.createElement('iframe'); frame.id = 'guest'; frame.title = NAMES[game]; frame.allow = 'autoplay; fullscreen';
    frame.src = `../${game}/?${demo ? 'demo' : `c=${code()}`}&t=${Date.now()}`; frame.addEventListener('load', () => { try { sfx.listen(frame.contentDocument); } catch { /* it's gone already */ } }); document.body.append(frame);
  }
  window.GUEST = {
    get ready() { return mine() && !!frame; }, sound: sfx, wake,
    /** Which team somebody picked on the family's page (sides.js): 0 or 1. Whoever came later gets one here. */
    side(p) { const t = side(p); if (t === undefined && mine()) fill(); return t; },
    level: () => ((window.SHOW[game] || {}).levels || {})[(st() || {}).lv || 'medium'] || {},
    /** go = what Next does now, in words, or nothing while it can't. why = what it's waiting for. now = what's going on, for the command center. */
    step(x) { const n = Object.assign({}, NONE, x), k = JSON.stringify(n); if (k === heard) return; heard = k; step = n; redraw(); },
    /** The round as the game wrote it down, once, after a reload. again() = it couldn't read it, so the phones line up and it starts over. */
    kept(no) { const k = back; back = null; if (k && k.no === no) return k; if (k) this.again(); return null; },
    again() { if (mine() && st().phase === 'play') put({ phase: 'line', ps: undefined }); },
    begin() { if (mine() && st().phase === 'line') put({ phase: 'play', t0: now() }); },
    /** teams = [{ name, score, people: [pid] }], the computer's too. Everybody on a team gets its score, and the leaderboard pays for the place the team came in (night.js). */
    over(teams) {
      if (!mine() || st().phase !== 'play') return; const k = key(), T = teams.map((t) => ({ name: t.name, score: Math.max(0, Math.round(t.score)), people: t.people })), place = (t) => 1 + T.filter((o) => o.score > t.score).length, best = T.filter((t) => place(t) === 1);
      setWin({ p: T.map(place), s: T.map((t) => t.people.join()), n: T.map((t) => t.name) }); setPts(k, Object.fromEntries(T.flatMap((t) => t.people.map((p) => [p, t.score])))); finished(k, { w: best.length === 1 ? T.indexOf(best[0]) : -1, t: best.length === 1 ? `${best[0].name} won` : 'A tie' }); put({ phase: 'done', t0: now() });
    }
  };
  return {
    is: isQuick, all: QUICK, close, racing: () => false, bot: () => null, finish: () => {}, start: (s, base) => put(Object.assign(base, { phase: 'line' }), true),
    build(el) {
      el.innerHTML = `<div class="intro"><div><h1>${NAMES[game]}</h1><p class="lede">${mine() ? '' : 'It’s on the big screen.'}</p></div></div>`; close(); if (!mine()) return;
      if (st().phase === 'done') { el.querySelector('.lede').textContent = 'On to the leaderboard!'; if (!st().shut) setTimeout(() => { if (mine() && st().phase === 'done') put({ shut: 1 }); }); return; }
      // This page was reloaded in the middle of it: it goes on from what was written down (host.js, comeBack), or the game starts again when there's nothing.
      back = st().phase === 'line' ? null : kept(); open(); if (st().phase !== 'line' && !back) setTimeout(() => { if (mine() && st().phase === 'play') put({ phase: 'line' }); });
    },
    live() { if (!mine()) return close(); const n = there(); if (n) n.time(st().ps); },
    ref() { if (!frame && st().phase !== 'done') open(); },
    nextIs: (s) => (s.phase === 'line' ? `${step.go || 'Start'} ›` : s.phase === 'play' && step.go ? `${step.go} ›` : ''),
    step() { const n = there(); if (n && step.go) n.next(); else toast(esc(step.why || 'One moment')); },
    says: () => step.now,
    /** What's going on in the game, for a reload. */
    save() { if (back) return back; const n = mine() && st().phase === 'play' && there(); return n && n.save ? n.save() : null; }
  };
}
