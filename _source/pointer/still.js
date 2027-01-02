// The pause of the pointer games, for the host: they hold Host on their phone, the round waits, and the phone is the remote until they go on (../remote/screen.js). P on the keyboard does the same.
// A game takes its time from here instead of from performance.now(): const still = makeStill({ … }), sec = still.sec. While it waits, that clock stands still, so nothing in the game moves or runs out.
// What has to go on (who's here, where the phones point) keeps using the browser's own clock.
const CSS = '#still{position:fixed;inset:0;z-index:11;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh;background:rgba(21,19,28,.72);color:#fff;text-align:center;font-family:-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif}#still[hidden]{display:none}#still.soon{background:rgba(21,19,28,.25)}#still h1{margin:0;font-size:max(9vh,5vw);line-height:1;letter-spacing:-.05em;font-weight:700}#still.soon h1{font-size:max(26vh,14vw);text-shadow:0 .04em .2em rgba(21,19,28,.5)}#still button{min-height:0;padding:.62em 1.5em;border:0;border-radius:2em;background:#fff;color:#15131C;font-family:inherit;font-weight:700;font-size:max(3.8vh,2.1vw);line-height:1.1;letter-spacing:-.03em;cursor:pointer}#still.soon button{display:none}';
const COUNT = 3;
/** game = its name for the address of its phone page. room() = its code. playing() = a round is on. */
export function makeStill({ game, room, playing }) {
  let lag = 0, at = 0, t = 0, n = 0; const now = () => performance.now();
  const css = document.createElement('style'), box = document.createElement('div'); css.textContent = CSS; document.head.append(css); box.id = 'still'; box.hidden = true; box.setAttribute('role', 'status'); box.innerHTML = '<h1>Paused</h1><button type="button">Go on</button>'; document.body.append(box);
  const moves = (on) => document.getAnimations && document.getAnimations().forEach((a) => { const e = a.effect && a.effect.target; if (e && e.closest && e.closest('#still,#remote,#spots')) return; try { if (on && a.playState === 'paused') a.play(); else if (!on && a.playState === 'running') a.pause(); } catch { /* it's over */ } });
  const go = () => { clearInterval(t); t = 0; lag += now() - at; at = 0; box.hidden = true; moves(true); };
  // Everybody gets three seconds to look up again and point.
  const count = () => { n--; if (n > 0) box.firstElementChild.textContent = n; else go(); };
  const S = {
    /** The game's own clock, in seconds. */
    sec: () => ((at || now()) - lag) / 1000,
    /** Like setTimeout and clearTimeout, on that clock: what comes after a round waits as well. */
    after(f, ms) { const k = { due: S.sec() + ms / 1000, i: 0 }; k.i = setInterval(() => { if (S.sec() < k.due) return; clearInterval(k.i); f(); }, 60); return k; }, drop: (k) => { if (k) clearInterval(k.i); },
    get on() { return !!at; }, get held() { return !!at && !t; },
    hold() { if (t) { clearInterval(t); t = 0; } else if (at || !playing()) return; if (!at) { at = now(); moves(false); } box.classList.remove('soon'); box.firstElementChild.textContent = 'Paused'; box.hidden = false; },
    go() { if (!at || t) return; n = COUNT; box.classList.add('soon'); box.firstElementChild.textContent = n; t = setInterval(count, 1000); }
  };
  box.querySelector('button').onclick = () => S.go(); addEventListener('keydown', (e) => { if (e.key !== 'p' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; if (S.held) S.go(); else S.hold(); });
  window.SCREEN = { game, room, playing, held: () => S.held, hold: (on) => (on ? S.hold() : S.go()) };
  return S;
}
