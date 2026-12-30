// Carat's bonus round and its ending, on the phones. The rules are in bonus-rules.js, the big screen's side is bonus.js.
import { setTimeout, clearTimeout } from './pause.js';
import { VOWELS } from './common.js';
import { BONUS_KEY, MEET, gemFor, picksOf } from './bonus-rules.js';
import { DIAMOND } from './art.js';

export function makeFinale({ B, NAMES, me, esc, fmt, big, st, mine, now, send, alone, nameOf, face, uid, mask, carat, sfx, redraw }) {
  const $ = (id) => document.getElementById(id), my = () => st().turn === me;
  const drum = () => (st() && st().key === BONUS_KEY && st().phase === 'meet' && !st().gone ? Math.max(0, Math.min(MEET, st().t0 + MEET - now())) : 0);
  let T = 0, draft = '', at = '', picks = '';
  const got = () => { const m = mine(); return m && m.tk === st().tk ? m : {}; };
  const top = () => `<p class="hint"><span id="clue">${esc(st().hint)}</span></p><div class="mask" id="mask"></div>`;
  const live = () => { const h = mask(), e = $('mask'); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  function view() {
    const s = st(), base = `${s.run}|${s.key}|${s.at}|${s.turn}`, name = nameOf(s.turn), ph = s.phase, m = s.msg || {}; if (at !== base) { at = base; draft = ''; }
    if (ph === 'meet') {
      const w = drum(); clearTimeout(T); if (w) { T = setTimeout(redraw, w + 40); return { key: `${base}|drum`, html: big('<span class="shake">🥁</span>', 'Who goes to the bonus round?') }; }
      return { key: `${base}|meet`, html: my() ? big(DIAMOND, 'You’re in the bonus round!', `You get ${[...B.given].join(' ')}. Pick ${B.consonants} more consonants and ${B.vowels > 1 ? `${B.vowels} vowels` : 'a vowel'}, then solve it in ${B.solveSeconds} seconds.`) : big(face(s.turn), `${name} goes to the bonus round`, B.stealSeconds ? 'Watch closely. If they miss it, you get one guess.' : ''), bind: () => { if (my() && navigator.vibrate) navigator.vibrate([60, 60, 60, 60, 120]); } };
    }
    if (ph === 'done') {
      if (m.k === 'stole') { const g = gemFor(m.pay), ans = alone() ? `<b class="ans">${esc(s.mask)}</b><br>` : ''; return { key: `${base}|done`, html: m.pid === me ? big(face(me, 'dance'), 'You took it!', `${g.name[0].toUpperCase()}${g.name.slice(1)}, worth ${fmt(m.pay)} points`) : big(g.f, `${nameOf(m.pid)} took it!`, `${ans}${fmt(m.pay)} points for ${nameOf(m.pid)}`) }; }
      const won = m.k === 'won', g = gemFor(m.pay), ans = alone() ? `<b class="ans">${esc(s.mask)}</b><br>` : '';
      return { key: `${base}|done`, html: my() ? big(won ? g.f : '⏰', won ? 'You got it!' : 'So close!', `${won ? `You win ${g.name}, worth ${fmt(m.pay)} points` : `It was <b class="ans">${esc(s.mask)}</b>`}`) : big(won ? g.f : '⏰', won ? `${name} got it!` : 'Out of time', `${ans}${won ? `${fmt(m.pay)} points for ${name}` : `${name} didn’t get it`}`) };
    }
    if (ph === 'steal') return steal(base, name);
    if (!my()) return { key: `${base}|see|${ph === 'letters'}`, html: `${top()}<p class="now">${face(s.turn)} ${name} ${ph === 'letters' ? 'is picking letters' : 'is solving it'}${alone() ? '<br><b>Shhh. Don’t say it!</b>' : ''}</p>`, live };
    if (ph === 'letters') {
      const p = picksOf(got().text || '', B), sent = got().spin === s.tk, c = B.consonants - p.con.length, v = B.vowels - p.vow.length;
      const off = (l) => B.given.includes(l) || sent || (!p.all.includes(l) && (VOWELS.includes(l) ? !v && B.vowels > 1 : !c)); picks = p.all;
      return {
        still: `letters${s.tk}`, key: `${base}|letters${s.tk}|${p.all}|${sent}`,
        html: `${top()}<p class="won"><b>${sent || p.full ? 'Four letters picked' : `Pick ${[c ? `${c} consonant${c > 1 ? 's' : ''}` : '', v ? `${v > 1 ? v : 'a'} vowel${v > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ')}`}</b></p><div class="keys cbk">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `<button type="button" data-l="${l}" aria-pressed="${p.all.includes(l)}" class="${VOWELS.includes(l) ? 'v ' : ''}${p.all.includes(l) ? 'on' : ''}"${off(l) ? ' disabled' : ''}>${l}</button>`).join('')}</div><button type="button" class="go" id="take"${p.full && !sent ? '' : ' disabled'}>${sent ? 'Here they come…' : p.full ? 'Turn them over' : `${p.all.length} of ${B.consonants + B.vowels} picked`}</button>`,
        live, bind: () => {
          // Tap a letter to pick it, and again to put it back. With one vowel to pick, another vowel takes its place.
          document.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const l = b.dataset.l; let t = picks.includes(l) ? picks.replace(l, '') : picks; if (t === picks) { if (B.vowels === 1 && VOWELS.includes(l)) t = [...t].filter((x) => !VOWELS.includes(x)).join(''); t += l; } send({ tk: st().tk, t: now(), text: t }); }; });
          $('take').onclick = () => send({ spin: st().tk });
        }
      };
    }
    return {
      key: `${base}|solve`, html: `${top()}<p class="won" id="cbsay"></p><form id="solve" class="solve"><input id="guess" maxlength="60" placeholder="Type the answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button>Solve</button><p id="note" role="status"></p></form>`,
      live: () => {
        live(); const x = st(), g = (mine() || {}).solve, say = x.phase === 'flip' ? (x.n ? `<b>${x.n} more letter${x.n > 1 ? 's' : ''}!</b> Get ready` : '<b>None of them!</b> Get ready') : '<b>What is it?</b> Guess as often as you like'; if ($('cbsay')._h !== say) { $('cbsay')._h = say; $('cbsay').innerHTML = say; }
        $('note').textContent = g && g.id !== x.heard ? 'Checking…' : x.oops && x.oops.pid === me ? `Not “${x.oops.text}”. Try again` : '';
      },
      bind: () => { const i = $('guess'); i.value = draft; i.oninput = () => { draft = i.value; }; $('solve').onsubmit = (e) => { e.preventDefault(); const t = i.value.trim(); if (!t) return; draft = i.value = ''; sfx.play('send'); send({ solve: { id: uid(), text: t, t: now() } }); }; } // the keyboard stays up for the next guess
    };
  }
  // They missed it. Everybody else gets one guess, and the first right one takes the gem.
  const guessed = () => { const g = (mine() || {}).solve; return !!((st().tries || {})[me] || (g && g.t > st().t0 - 300)); };
  function steal(base, name) {
    if (my()) return { key: `${base}|missed`, html: `${top()}${big('⏰', 'Time’s up!', 'Now everybody else gets one guess')}`, live };
    if (guessed()) return { key: `${base}|shot${(st().tries || {})[me] ? 1 : 0}`, html: `${top()}${(st().tries || {})[me] ? big('🙈', 'Not it', 'Maybe somebody else knows') : big('<span class="shake">🤞</span>', 'Checking…')}`, live };
    return { key: `${base}|steal`, html: `${top()}<p class="won"><b>${name} missed it!</b> You get one guess</p><form id="solve" class="solve"><input id="guess" maxlength="60" placeholder="Type the answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button>Take the gem</button></form>`, live,
      bind: () => { if (navigator.vibrate) navigator.vibrate([60, 60, 120]); const i = $('guess'); i.value = draft; i.oninput = () => { draft = i.value; }; $('solve').onsubmit = (e) => { e.preventDefault(); const t = i.value.trim(); if (!t || guessed()) return; draft = i.value = ''; i.blur(); sfx.play('send'); send({ solve: { id: uid(), text: t, t: now() } }); }; } };
  }
  function ending() {
    const L = carat(), r = L.find((q) => q.pid === me), w = L.filter((q) => q.score && q.place === 1), k = `${st().at}|end${r && r.place}${r && r.score}`, pts = r && r.score ? `${fmt(r.score)} points` : '', names = w.map((q) => nameOf(q.pid)).join(' & ');
    if (r && r.score && r.place === 1) return { key: k, html: big(face(me, 'trophy'), w.length > 1 ? `You share ${NAMES.wheel}!` : L.length === 1 ? `You finished ${NAMES.wheel}!` : `You win ${NAMES.wheel}!`, pts) };
    return { key: k, html: big(r && r.score && r.place <= 3 ? ['🥈', '🥉'][r.place - 2] : '🎉', !w.length ? `That’s ${NAMES.wheel}!` : w.length > 3 ? `${w.length} people share it` : `${names} ${w.length > 1 ? 'share' : 'wins'} ${NAMES.wheel}!`, r && r.score ? `You finished #${r.place} with ${pts}` : 'Thanks for playing') };
  }
  // up() = this player has something to do. The clock only runs while they pick and while they solve.
  return { view, ending, place: () => { const r = carat().find((q) => q.pid === me); return r && r.score ? r.place : 0; }, up: () => (st().phase === 'steal' ? !my() && !guessed() : my() && ['letters', 'flip', 'solve'].includes(st().phase)) };
}
