// The practice round of a game that everybody plays at the same time (Tide, Shove): one short battle, which nobody wins.
// When it's over, nobody is pushed into round one. Each phone asks: I'm ready, or practice again? (practice.js, ask). If anybody wants another one, everybody gets another battle.
// host.js counts who is ready and starts round one. A new game like this needs: its length in gameshow/content.js (practice, seconds), its first round in common.js (TRY), and the four calls below.
export function makeBattleTry(H, bot, start) {
  const said = (p, st) => { const a = (H.ans()[st.key] || {})[p]; return a && a.tk === st.tk ? a.text : String(st.rdy || '').split(',').includes(p) ? 'ready' : ''; };
  return {
    // Everybody pressed Skip, or was ready already: no need to finish the battle.
    needless: (st) => { const L = H.around(H.joined().filter((p) => !bot(p))); return L.length > 0 && L.every((p) => ['skip', 'ready'].includes(said(p, st))); },
    // The battle is over. t0 = when.
    finish() { const st = H.st(); if (this.needless(st)) return H.onward(); H.band(0); H.erase('ans/rtc-all'); H.put({ phase: 'over', limit: 0, t0: H.now(), who: undefined }); },
    // Somebody wants another one. rdy = who was ready: they can play along, and nobody asks them again.
    again(s, rdy) { const st = H.st(), now = H.now(); H.wipe(st.key); start(s, { key: st.key, game: st.game, run: st.run, lv: st.lv, t0: now, at: now, rdy: rdy || undefined }); },
    // The card on the big screen, once the battle is over.
    card(e) { H.sfx('horn'); e.innerHTML = '<p>Practice round</p><h1>Ready to play?</h1><div class="tryers" id="tryers"></div><p class="trysay" id="trysay"></p><button type="button" data-pass id="trygo">Start</button>'; e.classList.remove('off', 'low'); e.classList.add('tryout'); },
  };
}
