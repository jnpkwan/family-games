// The game moves on by itself. A screen that only has something to read (how it works, the teams, how a round went) counts down and then does what Next does.
// The seconds are in gameshow/content.js, under auto. The lobby and the leaderboard at the end always wait for the host.
//
// Only the screen that referees counts for real; everybody else's just shows it. The moment a screen came up is in the state already (t0), so nothing extra is sent,
// unless the count is stopped or gets a new end: st.au = { k: which screen, till: when it's over } or { k, rest: what was left when it was paused }.
export function makeAuto({ A, st, put, now, type, typeAt, crowd, page, stay, busy, idle, moved, go }) {
  const key = (s) => `${s.at}|${s.phase}|${s.pg || 0}`, mark = () => { const s = st(); return s.au && s.au.k === key(s) ? s.au : null; };
  // How long this screen stays up. 0 = it waits for the host.
  function span() {
    const s = st(); if (!s || !A || !A.on || s.wait) return 0; const t = type(); if (t === 'rule') return A.rule * 1000;
    if (t === 'intro') return (page() ? A.page : A.intro) * 1000;
    if (t === 'try') return s.limit || 0; // the practice round (practice.js)
    if (t === 'teams') return A.teams * 1000; if (t === 'ending') return (['hang', 'vote'].includes(s.phase) ? 0 : s.key === 'e-doodle' ? A.wall : A.ending) * 1000; // Easel's gallery has a clock of its own until the winner's up
    const own = stay && stay(); if (own) return own * 1000; // a page of Ruse's replay
    return s.phase === 'done' ? ((A.done[typeAt()] || A.done.any) + (crowd() > A.many ? A.manyMore : 0)) * 1000 : 0;
  }
  const paused = () => { const m = mark(); return !!span() && !!m && m.rest !== undefined; };
  const end = () => { const m = mark(); return m && m.till ? m.till : st().t0 + span(); };
  // Seconds to go, or null when nothing is counting.
  const left = () => (span() && !paused() ? Math.max(0, Math.ceil((end() - now()) / 1000)) : null);
  const till = (ms, more) => put({ au: Object.assign({ k: key(st()), till: now() + ms }, more) }), stop = (rest) => put({ au: { k: key(st()), rest } });
  // Pause, and go on with at least five seconds to look up again. ok = the host is here, so don't stop again because the room was quiet.
  function pause() { if (!span()) return false; if (paused()) till(Math.max(5000, mark().rest), { ok: 1 }); else stop(Math.max(0, end() - now())); return true; }

  let last = 0, seen = '', was = '', dull = 0, counted = '';
  function ref() {
    const t = now(), gap = t - last > 4000; last = t; if (!span()) { seen = ''; return; }
    const s = st(), k = key(s), m = moved();
    if (s.phase === 'done' && !s.pg && counted !== k) { counted = k; dull = idle() ? dull + 1 : 0; }
    if (paused()) { seen = k; was = m; return; }
    // This page was reloaded, or the device slept: everybody gets the whole time again, instead of a screen that's gone at once.
    if (gap) { seen = k; was = m; return till(span()); }
    // Somebody changed sides or came in while the teams are up.
    if (seen === k && was !== m && end() - t < A.moved * 1000) till(A.moved * 1000);
    seen = k; was = m;
    // The host has something open, like the menu or a team's name.
    if (end() - t < 4000 && busy()) return till(8000);
    if (t < end()) return;
    // Two rounds in a row without anybody doing anything: they've gone to eat. The game waits here instead of playing itself to the end.
    if (dull > 1 && !(mark() || {}).ok) return stop(0);
    dull = dull > 1 ? 0 : dull; go(); if (st() && key(st()) === k && !paused()) stop(0); // it couldn't go on: too few players, for one
  }
  // The practice round is over a moment after everybody has had a go. Somebody who takes another one gets a bit longer, but the room never waits more than this much past the end.
  function early(all, ms, more = 15000) {
    const s = st(), m = mark(), q = !!m && !!m.q, t = now(); if (!span() || paused() || all === q) return;
    if (all) till(Math.min(ms, Math.max(0, end() - t)), { q: 1 }); else till(Math.max(0, Math.min(Math.max(s.t0 + span() - t, 9000), s.t0 + span() + more - t)));
  }
  return { ref, left, paused, pause, early, on: () => !!span() };
}
