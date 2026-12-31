// What the three games share while somebody plays: the canvas, the thumb, the bar at the top, and the clock. The clock is a real one: it goes on when the page is closed.
import { makeStage, makeThumb, loadArt } from './stage.js';
import { DT } from './roam.js';
import { sfx } from './sound.js';
import { edge, jump } from './fx.js';
import { clocked } from '../gameshow/shade-rules.js';

// hot = it's nearly over, so the music speeds up, the way it does in Haven and Eclipse.
export const mood = { hot: false };
// S = the game itself (find-sim.js, steal-sim.js, pantry-sim.js). see = { view, draw } of what it looks like. heard(e, A) = what to do when something happens. up = the clock counts up (or down). plus = seconds on top of the clock's own. tick(A) = something to look at in every frame.
export function arena(box, { S, see, wall, seconds, up, run, goal, first = 0, tip, heard, finish, bot, plus = () => 0, tick }) {
  /* global BOT -- only true in a copy made for testing, where the computer plays (build-new-year.mjs) */
  const auto = BOT ? bot(window.NY_BOT || {}) : null;
  box.innerHTML = `<div class="sh"><div class="shtop"><b id="shn"></b><span id="shk"></span><b id="sht"></b></div><div class="bar"><i id="shb"></i></div><div class="field" id="shf"><p class="ping" id="shp" aria-live="polite"></p></div></div>`; box.firstChild.style.backgroundColor = wall; edge(wall);
  const $ = (i) => box.querySelector(`#${i}`), P = $('shf'), stage = makeStage(P, see.view), T = makeThumb(P, stage, S.F), used = () => (Date.now() - run.t0) / 1000 + plus(); mood.hot = false; let over = false, on = true, was = 0, owed = 0, tock = 0, shown = -1, timer = 0;
  const A = { stage, T, say(t, ms = 1500) { const e = $('shp'); e.textContent = t; clearTimeout(timer); if (t) timer = setTimeout(() => { e.textContent = ''; }, ms); }, count(n) { if (n === shown) return; const quiet = shown < 0; shown = n; $('shn').textContent = `${n} of ${goal}`; $('shb').style.width = `${n / goal * 100}%`; if (!quiet) jump($('shn'), 1.25); }, used };
  $('shk').textContent = up ? '' : 'Time left';
  function end(late) { if (over) return; over = true; A.over = true; T.want = null; T.stick = null; sfx.play(late ? 'time' : 'best'); if (late) A.say('Time’s up!', 3000); setTimeout(() => finish(Math.min(seconds, late ? seconds : A.at)), late ? 1300 : 1500); A.at = Math.max(S.t, used()); }
  function frame(now) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden) { was = now; return; } const dt = Math.min(.1, Math.max(0, (now - was) / 1000)); was = now; stage.size();
    if (!over) { owed += dt; while (owed >= DT) { owed -= DT; S.step(auto ? auto() : T.want); } T.look(S.me); S.take().forEach((e) => heard(e, A)); if (tick) tick(A); } else S.idle && S.idle(dt);
    stage.begin(dt, now / 1000); see.draw(stage, S, now / 1000, dt, A);
    if (!over) { const s = used(), left = seconds - s, r = Math.ceil(left), e = $('sht'), n = up ? clocked(Math.floor(s * 10) / 10) : `${Math.max(0, r)}`; if (e._n !== n) { e._n = n; e.textContent = n; if (!up) e.className = r <= 10 ? 'late' : ''; } mood.hot = left <= 20 || goal - shown <= (goal > 5 ? 2 : 0); if (r <= 5 && r > 0 && r !== tock) { tock = r; sfx.play('tick'); } if (S.done()) end(false); else if (left <= 0) end(true); }
  }
  loadArt().then(() => { if (!on) return; was = performance.now(); requestAnimationFrame(frame); }); A.count(first); if (tip && used() < 3) A.say(tip, 4200);
  return () => { on = false; mood.hot = false; T.stop(); clearTimeout(timer); };
}
