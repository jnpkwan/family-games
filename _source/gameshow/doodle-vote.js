// The end of Easel on a phone: every drawing, small, to tap the funniest one. The wall itself is on the big screen (doodle-wall.js).
import { setTimeout } from './pause.js';
import { WALL, hung, countMs, inkAt, inkText } from './doodle-rules.js';
import { makeReplay } from './doodle-replay.js';

export function makeVote(P) {
  const { big, esc } = P, st = () => P.st(), sent = () => { const v = P.mine(); return v && v.tk === st().tk ? v.text : ''; };
  const art = () => { const L = Object.values(st().L || {}); return hung(P.log()).filter((d) => L.includes(d.k)); }, mayVote = () => art().filter((d) => !d.by.includes(P.me));
  const names = (L) => L.map((p) => (p === P.me ? 'you' : P.nameOf(p))).join(', ').replace(/, ([^,]*)$/, ' & $1');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function view(base) {
    const s = st();
    if (s.phase === 'hang') return { key: `${base}|hang`, html: big('🖼️', 'The gallery is open!', 'Every drawing is on the wall.') };
    if (s.phase === 'vote') {
      const L = art(), can = mayVote(); if (!can.length) return { key: `${base}|none`, html: big('🖼️', 'They’re voting…', L.length ? 'You drew all of these yourself.' : '') };
      return {
        key: `${base}|vote${L.length}`,
        html: `<div class="dvote"><h1 id="dvh"></h1><p class="hint" id="dvp"></p><div class="dvs">${L.map((d) => { const own = d.by.includes(P.me); return `<button type="button" data-vote="${d.k}"${own ? ' disabled' : ''}><span class="dvc"><canvas></canvas></span><b>${esc(d.word)}</b><small>${own ? 'Yours' : names(d.by)}</small></button>`; }).join('')}</div></div>`,
        live: () => {
          const v = sent(), h = document.getElementById('dvh'), p = document.getElementById('dvp'); if (!h) return; const t = v ? 'Your vote is in!' : 'Tap the funniest one'; if (h.textContent !== t) h.textContent = t; const q = v ? 'Tap another to change' : L.length > can.length ? 'You can’t pick your own' : ''; if (p.textContent !== q) p.textContent = q;
          document.querySelectorAll('[data-vote]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vote === v));
        },
        bind: () => document.querySelectorAll('[data-vote]').forEach((b, i) => {
          const c = b.querySelector('canvas'), d = L[i]; let off = null, done = false; off = P.on(`ans/${inkAt(d.k)}`, (v) => { if (done || !v) return; done = true; setTimeout(() => off && off()); if (c.isConnected) makeReplay(c, inkText(v, d.tk), { calm, wait: i * 220, ms: [1200, 2600], rest: 6000 + i * 700 }); });
          b.onclick = () => { if (st().phase !== 'vote' || sent() === d.k) return; if (navigator.vibrate) navigator.vibrate([30, 40, 30]); P.sfx.play('send'); P.send({ tk: s.tk, text: d.k, t: P.now() }); };
        })
      };
    }
    const n = Object.keys(s.votes || {}).length, left = s.t0 + countMs(n) - P.now(), W = Object.values(s.win || {}), won = art().filter((d) => W.includes(d.k)); if (!n || !won.length) return { key: `${base}|end`, html: big('🖼️', 'What a collection!') };
    if (left > 0) return { key: `${base}|count`, html: big('<span class="shake">🥁</span>', 'And the funniest is…'), bind: () => setTimeout(P.redraw, left + 60) };
    const my = won.find((d) => d.by.includes(P.me)), votes = Object.values(s.votes).filter((k) => k === W[0]).length;
    if (my) return { key: `${base}|won`, html: big('🏆', my.by.length > 1 ? 'You all drew the funniest!' : 'You drew the funniest!', `${esc(my.word)}, with ${votes} vote${votes > 1 ? 's' : ''}`), bind: () => { if (navigator.vibrate) navigator.vibrate([60, 50, 60, 50, 160]); } };
    return { key: `${base}|won`, html: won.length > 1 ? big('🏆', 'They share it!', won.length > 3 ? `${won.length} drawings` : won.map((d) => esc(d.word)).join(', ')) : big('🏆', esc(won[0].word), `is the funniest, by ${names(won[0].by)}`) };
  }
  // up() = this player hasn't voted yet
  return { view, up: () => st().key === WALL && st().phase === 'vote' && !sent() && mayVote().length > 0 };
}
