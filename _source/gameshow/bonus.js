// Carat's bonus round and its ending, on the big screen. The top scorer gets six letters free, picks four more, and solves a short puzzle against the clock for what's in the box.
// The phone's side is bonus-phone.js, the puzzles and the rules are in bonus-rules.js, the look is gameshow/carat.css.
import { setTimeout } from './pause.js';
import { ranking } from './common.js';
import { sign } from './turn-sign.js';
import { BONUS } from './packs.js';
import { BONUS_KEY, MEET, gemFor, picksOf, fillPicks, lineUp } from './bonus-rules.js';

// The jeweller's box. The gem comes up from behind the front once it opens.
const BOX = '<svg viewBox="0 0 200 200" aria-hidden="true"><g class="cblid"><path d="M22 104V72q0-26 26-26h104q26 0 26 26v32z" fill="#4A1478"/><path d="M30 104V74q0-20 20-20h100q20 0 20 20v30z" fill="#6A23A0"/><path d="M42 74q0-10 10-10h52" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M22 97h156v8H22z" fill="#FFD15C"/></g></svg><div class="cbgem"></div><svg viewBox="0 0 200 200" aria-hidden="true"><path d="M22 104h156v40q0 22-22 22H44q-22 0-22-22z" fill="#5B1B90"/><path d="M22 104h156v9H22z" fill="#FFE08F"/><path d="M34 126v16q0 12 12 12" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="112" r="11" fill="#FFD15C"/><circle cx="100" cy="112" r="5" fill="#8A5200"/></svg>';

export function makeBonus({ B, NAMES, esc, fmt, hide, solves, calm, st, ans, meta, players, points, joined, awake, who, nameOf, face, put, pay, setMeta, finished, tk, now, random, remember, sfx, roll, later, boom, shine, rain, talk, toast, countUp, tiles }) {
  const left = (mask) => (mask.match(/_/g) || []).length, NOW = () => (meta().now || {}), text = () => NOW().p.text.toUpperCase();
  const carat = () => ranking(players(), Object.fromEntries(Object.entries(points()).filter(([k]) => k.startsWith('w-')))); // Carat's own table: other games played tonight don't count
  // Everybody who could go, best first. gone = who has been passed over.
  const luck = (p) => [...`${st().run}${p}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const lineup = () => { const by = {}; Object.values(meta().log || {}).forEach((e) => ((e || {}).to || []).forEach((p) => { by[p] = (by[p] || 0) + 1; })); return lineUp(carat(), (p) => by[p] || 0, luck); };
  const heir = () => lineup().find((r) => players()[r.pid] && r.pid !== st().turn && !(st().gone || []).includes(r.pid));
  const said = () => { const a = (ans()[BONUS_KEY] || {})[st().turn] || {}; return a.tk === st().tk ? picksOf(a.text, B) : picksOf('', B); };
  const ready = () => ((ans()[BONUS_KEY] || {})[st().turn] || {}).spin === st().tk;
  const meet = (r, gone) => ({ phase: 'meet', turn: r.pid, had: r.score, tie: r.tie || undefined, gone, limit: 8500, t0: now(), tk: tk(), msg: null });

  /* ---------- the referee ---------- */
  function start(s, base) {
    const L = lineup(); if (!L.length) return false;
    const d = (meta().draw || {}).wheel || {}, p = BONUS[d.bonus] || BONUS[random(BONUS.length)], prize = B.prizes[random(B.prizes.length)]; remember(p);
    setMeta('now', { p, prize });
    put(Object.assign(base, meet(L[0]), { hint: p.hint, mask: hide(p.text, ''), used: '' }), true); return true;
  }
  const letters = () => put({ phase: 'letters', used: B.given, mask: hide(NOW().p.text, B.given), tk: tk(), t0: now(), limit: B.pickSeconds * 1000 });
  function turnOver(p) {
    const T = text(), used = B.given + p.all, mask = hide(T, used), n = [...T].filter((c) => p.all.includes(c)).length;
    put({ phase: 'flip', used, picks: p.all, mask, n, t0: now(), limit: 2200 + n * 320 });
  }
  // pid = who gets the gem: the finalist, or whoever took it when they missed.
  function over(won, pid = st().turn) {
    const { prize, p } = NOW();
    if (won) pay(pid, prize);
    finished(BONUS_KEY, Object.assign({ t: p.hint }, won ? { b: prize, to: [pid] } : {}));
    put({ phase: 'done', was: st().mask, mask: text(), limit: 0, t0: now(), msg: { k: !won ? 'lost' : pid === st().turn ? 'won' : 'stole', pid, pay: prize } });
  }
  // They missed. Everybody else gets one guess, and the first right one takes the gem: so the last round can still change who wins.
  const others = () => joined().filter((p) => p !== st().turn), HOLD = 500; let right = 0; // when the first right answer came in. The board waits a moment for phones that are slower
  function steal(t) {
    const s = st(), T = s.tries || {}, A = ans()[BONUS_KEY] || {}, news = others().filter((p) => !T[p] && (A[p] || {}).solve && A[p].solve.t > s.t0 - 300).map((p) => ({ p, v: A[p].solve })).sort((a, b) => a.v.t - b.v.t), good = news.filter(({ v }) => solves(v.text, text())), bad = news.find(({ v }) => !solves(v.text, text()));
    if (bad) return put({ tries: Object.assign({}, T, { [bad.p]: 1 }), oops: { id: bad.v.id, pid: bad.p, text: String(bad.v.text).slice(0, 60) } });
    if (good.length) { right = right || t; if (t > right + HOLD) { right = 0; over(true, good[0].p); } return; } right = 0;
    if (t > s.t0 + s.limit + 700 || others().every((p) => T[p])) over(false);
  }
  function pass() { // the player left, or the host pressed Skip
    const r = heir(); if (r) return put(Object.assign(meet(r, (st().gone || []).concat(st().turn)), { mask: hide(NOW().p.text, ''), used: '', picks: undefined, oops: undefined }));
    over(false);
  }
  function ref(t) {
    const s = st(), late = s.limit && t > s.t0 + s.limit; if (s.phase === 'done') return; if (s.phase === 'steal') return steal(t);
    if (!players()[s.turn]) return pass();
    if (s.phase === 'meet') { if (late) letters(); return; }
    if (s.phase === 'letters') { const p = said(); if (p.full && ready()) return turnOver(p); if (t > s.t0 + s.limit + 700) turnOver(fillPicks(p.all, B)); return; }
    // From here on they may guess as often as they like.
    const g = ((ans()[BONUS_KEY] || {})[s.turn] || {}).solve;
    if (g && g.id !== s.heard) { if (solves(g.text, text())) return over(true); return put({ heard: g.id, oops: { id: g.id, pid: s.turn, text: String(g.text).slice(0, 60) } }); }
    if (!left(s.mask)) return over(true);
    if (s.phase === 'flip' && late) return put({ phase: 'solve', tk: tk(), t0: t, limit: B.solveSeconds * 1000 });
    if (s.phase === 'solve' && t > s.t0 + s.limit + 700) { if (B.stealSeconds && others().length) put({ phase: 'steal', tk: tk(), t0: t, limit: B.stealSeconds * 1000, tries: {} }); else over(false); } // the last guess needs a moment to arrive
  }
  // A pretend player in the bonus round.
  function bot(p, due) {
    const s = st(); if (s.phase === 'steal' && p !== s.turn) return !(s.tries || {})[p] && due(`${s.tk}${p}`, 3000, 40000) ? { solve: { id: tk(), t: now(), text: Math.random() < .5 ? text() : 'Jingle all the way' } } : null; if (p !== s.turn) return null;
    const wild = [...'CDMPHGBFWY'].sort(() => Math.random() - .5).join('');
    if (s.phase === 'letters' && due(s.tk, 2500, 5000)) return { tk: s.tk, t: now(), text: picksOf(`${wild}AOIU`, B).all, spin: s.tk };
    if (s.phase === 'solve' && due(s.tk, 5000, 12000)) return { solve: { id: tk(), t: now(), text: Math.random() < .6 ? text() : 'Jingle all the way' } };
    return null;
  }

  /* ---------- the screen ---------- */
  let seen = '', picks = '', oops = '';
  const slots = (p) => [...Array(B.consonants).keys()].map((i) => p.con[i] || '').concat([...Array(B.vowels).keys()].map((i) => p.vow[i] || ''));
  function build(el) {
    seen = picks = ''; oops = (st().oops || {}).id || '';
    el.innerHTML = `<div class="wof cbo"><div class="left"><p class="eyebrow"><b>${NAMES.wheel}</b> Bonus round</p><h2 id="hint"></h2><div class="discs" id="discs"></div><p class="talk" id="talk"></p><div class="cbrow" id="cbrow"></div></div>
      <div class="right"><div class="wheelbox cbbox" id="cbbox">${BOX}</div><div class="up" id="up"></div></div></div>`;
  }
  // Who goes: a drumroll first, then the face.
  function intro(first) {
    const s = st(), e = document.getElementById('cbmeet'), want = s.phase === 'meet';
    if (!want) { if (e) { e.classList.add('gone'); setTimeout(() => e.remove(), calm ? 0 : 420); e.removeAttribute('id'); } return false; }
    if (e && e.dataset.pid === s.turn) return true; if (e) e.remove();
    const d = document.createElement('div'); d.id = 'cbmeet'; d.className = 'cbmeet'; d.dataset.pid = s.turn; document.getElementById('stage').append(d);
    const rival = s.tie && lineup().find((r) => r.pid !== s.turn && r.score === s.had), one = joined().length === 1, why = one ? `${fmt(s.had)} points so far` : rival ? `${s.tie === 'solved' ? `Level with ${nameOf(rival.pid)}, and solved more puzzles` : `Level with ${nameOf(rival.pid)}, and won the draw`}` : `${fmt(s.had)} points, the highest in ${NAMES.wheel}`;
    const show = () => { d.innerHTML = `<div class="cbface">${face(s.turn, 'cheer')}</div><h1>${nameOf(s.turn)} goes to the bonus round</h1><p>${why}</p>`; sfx('fanfare5'); shine(d.querySelector('.cbface'), 80); boom('.cbface', 90, 2); };
    if (s.gone || calm || one || (first && now() - s.t0 > 2200)) { show(); return true; }
    d.innerHTML = '<h1>One last puzzle. Who’s playing it?</h1><p>The highest score goes to the bonus round</p>'; roll(MEET - 300); later(Math.max(200, s.t0 + MEET - now()), () => { if (d.isConnected && st().phase === 'meet') show(); }); return true;
  }
  function live() {
    const s = st(), m = s.msg || {}, first = !seen, fresh = `${s.tk}${s.phase}` !== seen; seen = `${s.tk}${s.phase}`; const on = intro(first);
    document.getElementById('hint').textContent = s.hint; document.getElementById('stage').classList.toggle('cbhush', on); tiles();
    const P = `<b>${who(s.turn)}</b>`, p = s.phase === 'letters' ? said() : picksOf(s.picks, B), need = [B.consonants - p.con.length, B.vowels - p.vow.length], next = s.phase === 'letters' && !awake(s.turn) && heir();
    const ask = p.full ? `${P} has four letters` : `${P}, pick ${[need[0] ? `${need[0]} consonant${need[0] > 1 ? 's' : ''}` : '', need[1] ? `${need[1] > 1 ? need[1] : 'a'} vowel${need[1] > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ')}`;
    talk({ letters: next ? `${P}’s phone is asleep. Skip player gives it to ${nameOf(next.pid)}` : ask, flip: s.n ? `<strong>${s.n}</strong> more letter${s.n > 1 ? 's' : ''}!` : 'None of them are in there!', solve: `${P}, what is it? Guess as often as you like`, steal: `${P} missed it. <strong>Anybody can take it!</strong>`, done: m.k === 'won' ? `${P} got it!` : m.k === 'stole' ? `<b>${who(m.pid)}</b> takes the gem!` : 'Nobody got it. That’s the answer' }[s.phase] || '', s.phase === 'done' ? (m.k === 'lost' ? 'bad' : 'good') : '');
    // The six free letters, and the four that are being picked. Everybody sees them land.
    const L = slots(p), h = `<span>${[...B.given].map((l) => `<i>${l}</i>`).join('')}</span><span>${L.map((l) => `<i class="${l ? `on${s.phase !== 'letters' && !text().includes(l) ? ' no' : ''}` : ''}">${l}</i>`).join('')}</span>`, r = document.getElementById('cbrow');
    if (r._h !== h) { r._h = h; r.innerHTML = h; if (p.all.length > picks.length && !first && !calm) { const i = L.findIndex((l) => l && !picks.includes(l)), e = r.lastChild.children[i]; if (e) e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); } if (p.all.length > picks.length && !first && s.phase === 'letters') sfx('pop'); picks = p.all; }
    // The box
    const b = document.getElementById('cbbox'), won = ['won', 'stole'].includes(m.k), G = gemFor(m.pay); b.classList.toggle('hot', ['solve', 'steal'].includes(s.phase)); b.classList.toggle('open', s.phase === 'done'); b.classList.toggle('lost', m.k === 'lost');
    if (s.phase === 'done' && !b.querySelector('.cbgem').innerHTML) b.querySelector('.cbgem').innerHTML = G.f;
    const u = document.getElementById('up'), uh = s.phase === 'done' ? `<p class="cbwas">${won ? '<b>' : 'It was '}${won ? `${G.name[0].toUpperCase()}${G.name.slice(1)}` : G.name}${won ? `</b> <b data-n="${m.pay}">${fmt(m.pay)}</b>` : ` worth ${fmt(m.pay)}`}</p>` : s.phase === 'steal' ? '<div class="cbworth cbgrab"><small>One guess each</small><b>First one wins</b></div>' : sign({ face: face(s.turn), name: nameOf(s.turn), label: 'Up now', next: '' });
    if (u._h !== uh) { u._h = uh; u.innerHTML = uh; if (won && !first) countUp(u.querySelectorAll('[data-n]')); }
    if (fresh && !first) {
      if (s.phase === 'letters') sfx('lead'); if (s.phase === 'flip' && !s.n) sfx('nope'); if (s.phase === 'solve') sfx('go'); if (s.phase === 'steal') { sfx('time'); later(500, () => { sfx('horn'); shine(b, 60); }); }
      if (s.phase === 'done') document.querySelectorAll('.toast').forEach((e) => e.remove());
      if (won) { sfx('toot'); shine(document.getElementById('discs'), 90); boom('#discs', 120, 2.2); later(600, () => { sfx('bells'); boom('#cbbox', 110, 2); shine(b, 60); }); } if (m.k === 'lost') { sfx('time'); later(600, () => sfx('open')); }
    }
    const o = s.oops; if (o && o.id !== oops) { oops = o.id; if (s.phase !== 'done') { toast(`“${esc(o.text)}”? Nope!`); sfx('nope'); } }
  }

  /* ---------- the ending ---------- */
  // Who won Carat. The night goes on on the leaderboard after it.
  const crowned = () => carat().filter((r) => r.score && r.place === 1);
  function ending(el) {
    const L = carat().filter((r) => r.score), w = crowned(), rest = L.filter((r) => r.place > 1).slice(0, 4), e = (meta().log || {})[BONUS_KEY] || {}, gem = (e.to || []).length === 1 && w.length === 1 && e.to[0] === w[0].pid && gemFor(e.b);
    if (!w.length) { el.innerHTML = `<div class="cbend"><h1>That’s ${NAMES.wheel}!</h1></div>`; return; }
    el.innerHTML = `<div class="cbend"><p class="eyebrow"><b>${NAMES.wheel}</b> ${w.length > 1 ? 'Champions' : 'Champion'}</p><div class="cbtop${w.length > 1 ? ' many' : ''}">${w.slice(0, 4).map((r) => `<div class="cbface">${face(r.pid, 'trophy')}</div>`).join('')}${gem ? `<div class="cbwon">${gem.f}</div>` : ''}</div><h1>${w.length > 3 ? `${w.length} people share ${NAMES.wheel}` : `${w.map((r) => nameOf(r.pid)).join(' & ')} ${w.length > 1 ? 'share' : joined().length === 1 ? 'finished' : 'wins'} ${NAMES.wheel}!`}</h1><p class="cbpts"><b data-n="${w[0].score}">0</b> points${gem ? `, with ${gem.name} from the bonus round` : ''}</p>${rest.length ? `<ol class="cbrest">${rest.map((r) => `<li><i>${r.place}</i>${who(r.pid)}<b>${fmt(r.score)}</b></li>`).join('')}</ol>` : ''}</div>`;
    countUp(el.querySelectorAll('[data-n]')); if (now() - st().t0 > 4000) return;
    later(150, () => { sfx('fanfare'); rain(true); shine(document.querySelector('.cbtop'), 95); boom('.cbtop', 110, 2.2); }); [1100, 2000].forEach((t) => later(t, () => boom('.cbtop', 80, 2))); later(11000, () => rain(false));
  }
  return { start, ref, bot, build, live, ending, pass, letters, over, can: () => lineup().length > 0, skips: () => ['meet', 'letters'].includes(st().phase) && !!heir() };
}
