// Ruse on a phone: the secret card, a pick every night, and a vote. Everybody gets the same screens at the same moments, so looking busy gives nothing away.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { mask } from './common.js';
import { ROLE, newKeys, pubOf, share, seal, unseal, upOnce, downOnce, BOX } from './ruse-rules.js';

export function makeParty(P) {
  const { G, esc, big, fmt } = P, R = G.ruse, $ = (id) => document.getElementById(id), buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  /* ---------- this phone's key ---------- */
  // Made once for every party and kept on this phone, so a reload still opens the card.
  let K = null, kept = { n: '', m: null }, sel = null, selTk = '', peeked = false, last = 0;
  function key() {
    const hk = P.st().hk; if (!hk) return null; if (K && K.hk === hk) return K; let sk = ''; try { const o = JSON.parse(P.store.get() || 'null'); if (o && o.hk === hk) sk = o.sk; } catch { /* a new one */ }
    if (!sk) { sk = newKeys().sk; P.store.set(JSON.stringify({ hk, sk })); } K = { hk, sk, pub: pubOf(sk), k: share(hk, sk) }; peeked = false; kept = { n: '', m: null }; return K;
  }
  const hello = () => { const k = key(), v = P.mine(); if (k && P.st().phase !== 'done' && !(v && v.solve && v.solve.text === k.pub)) P.tell({ solve: { id: 'key', text: k.pub, t: P.now() } }); };
  const seat = () => (P.st().seats || []).findIndex((s) => s.p === P.me), name = (i) => esc(((P.st().seats || [])[i] || {}).n || ''), out = () => (P.st().out || {})[seat()], playing = () => seat() >= 0 && !out();
  // What this phone may know. It stays readable while the next sealed text is on its way.
  function own() { const st = P.st(), i = seat(), k = key(), n = `${st.tk}|${st.bx}`; if (i < 0 || !k) return null; if (kept.n !== n && st.box && st.box[i]) { const t = unseal(st.box[i], downOnce(st.tk, P.me, st.bx), k.k); if (t) { try { kept = { n, m: JSON.parse(t) }; } catch { /* keep the last one */ } } } return kept.m; }
  const say = (x, lock) => { const st = P.st(), k = key(), t = Math.max(P.now(), last + 1); last = t; P.send({ tk: st.tk, t, text: seal(`${x},${lock ? 1 : 0}`, upOnce(st.tk, P.me, t), k.k, BOX.up) }); if (lock) { P.store.lock(st.tk); buzz([30, 40, 30]); } };
  const locked = () => { const v = P.mine(); return !!v && v.tk === P.st().tk && (P.store.locked() === P.st().tk || (P.st().acted || []).includes(P.me)); };
  // At night this page stays in front for everybody, picked or not, so nobody can tell who's reading something.
  const up = () => { const st = P.st(); if (st && st.phase === 'night') return !!key(); if (!st || locked()) return false; return st.phase === 'cards' ? playing() : st.phase === 'vote' && !!key(); };
  const label = () => { const p = (P.st() || {}).phase; if (p === 'night') return 'My pick'; if (p === 'vote') return locked() ? '' : 'My vote'; if (['keys', 'done'].includes(p)) return ''; return !playing() ? 'What I do now' : p === 'talk' ? (locked() ? 'My card' : 'Vote or card') : p === 'cards' ? 'My card' : ''; };

  /* ---------- the card ---------- */
  const names = (L) => L.map((i) => `<b>${name(i)}</b>`).join(' and ');
  const JOB = {
    imp: (m) => [`${m.m.length ? `You’re in this with ${names(m.m)}. ` : ''}Each night you ${m.m.length ? 'agree on' : 'pick'} a guest who has to leave. By day, act innocent.`, 'You win when there are as many impostors as guests.'],
    det: () => ['Each night you check one person, and your phone tells you if they’re an impostor.', 'Say what you know too early, and you’re the next to leave.'],
    gua: () => ['Each night you protect one person. If the impostors pick them, nobody leaves.', 'You can protect yourself, but nobody twice in a row.'],
    guest: () => ['You have no special job. Watch, listen, and work out who’s lying.', 'You win when every impostor is voted out.']
  };
  const found = (m) => (m.s && m.s.length ? `<ul class="rnotes">${m.s.map(([x, b]) => `<li>${name(x)} is ${b ? '<b>an impostor</b>' : 'not an impostor'}</li>`).join('')}</ul>` : '');
  // Hold to see it. Let go and it turns back, so nobody reads it over your shoulder. Everyone's card looks the same from a distance.
  const card = (m) => `<div class="rcard" id="rcard" role="button" tabindex="0" aria-label="Hold to see your card"><div class="rback">${mask(seat())}<b>Hold to see your card</b></div><div class="rfront">${m ? `<h2>${ROLE[m.r].name}</h2>${JOB[m.r](m).map((x) => `<p>${x}</p>`).join('')}${found(m)}` : '<h2>…</h2>'}</div></div>`;
  function bindCard(then) {
    const c = $('rcard'); if (!c) return; const show = (e) => { if (e) e.preventDefault(); c.classList.add('show'); if (!peeked) { peeked = true; } if (then) then(); }, hide = () => c.classList.remove('show');
    c.onpointerdown = (e) => { show(e); try { c.setPointerCapture(e.pointerId); } catch { /* fine */ } }; c.onpointerup = c.onpointercancel = c.onlostpointercapture = hide; c.oncontextmenu = (e) => e.preventDefault(); c.onkeydown = (e) => { if ([' ', 'Enter'].includes(e.key)) show(e); }; c.onkeyup = c.onblur = hide;
  }

  /* ---------- picking somebody ---------- */
  // At night everybody has the same heading, the same list and a text of two lines, so a look at somebody's phone doesn't give their card away. What it's really about is in the small text.
  const PICK = 'Pick a name', list = (L) => L.join(', ').replace(/, ([^,]*)$/, ' and $1');
  function task(m, pals) {
    const st = P.st(), one = st.no === 1, vote = st.phase === 'vote', any = 'Nobody leaves tonight, so pick any name.';
    if (vote) return ['Who’s an impostor?', playing() ? 'Whoever gets the most votes has to leave.' : 'Everyone who’s out votes together. It counts as one vote.'];
    if (!playing() || !m || m.r === 'guest') return [PICK, `Who do you suspect? ${one && playing() ? 'Just guess. ' : ''}The top name is shown in the morning.`];
    if (m.r === 'imp') return [PICK, one ? `${m.m.length ? `You’re in this with ${names(m.m)}.` : 'You’re the impostor.'} ${any}` : `Who has to leave? ${pals.length ? `${list(pals.map(([k, x]) => `${name(k)} picked <b>${name(x)}</b>`))}.` : m.m.length ? 'If you can’t agree, the last pick decides.' : 'They’re out in the morning.'}`];
    if (m.r === 'det') return [PICK, 'Who do you check? Lock it in, and you’ll see if they’re an impostor.'];
    return [PICK, one ? `You’re the Guardian. ${any}` : 'Who do you protect? If the impostors pick them, nobody leaves.'];
  }
  function choose(base) {
    const st = P.st(), m = own(), me = seat(), vote = st.phase === 'vote', night = !vote; if (selTk !== st.tk) { selTk = st.tk; sel = null; }
    const L = st.seats.map((s, i) => i).filter((i) => !st.out[i]), r = playing() && m ? m.r : '', pals = r === 'imp' && night && st.no > 1 ? (m.k || []).filter(([k, x]) => L.includes(k) && L.includes(x)) : [], [h, p] = task(m, pals);
    // Why this name can't be picked. At night it only says so after a tap: a name that looks different gives a card away.
    const no = (i) => (i === me && !(night && r === 'gua') ? 'You can’t pick yourself.' : r === 'imp' && night && st.no > 1 && m.m.includes(i) ? `${name(i)} is with you. Pick a guest.` : r === 'gua' && night && st.no > 1 && m.g === i ? `You protected ${i === me ? 'yourself' : name(i)} last night. Pick somebody else.` : '');
    return {
      still: `pick${st.tk}`, key: `${base}|pick${st.tk}|${sel}|${JSON.stringify(pals)}|${m ? m.r + (m.g === undefined ? '' : m.g) : ''}|${L.length}`,
      html: `<div class="rpick"><h1>${h}</h1><p class="hint">${p}</p><div class="rnames${L.length > 12 ? ' many' : ''}">${L.map((i) => `<button type="button" data-x="${i}" class="${sel === i ? 'on' : ''}" ${vote && no(i) ? 'disabled' : ''}>${P.av(st.seats[i].p)}<span>${i === me ? 'You' : name(i)}</span></button>`).join('')}</div><div class="racts">${vote ? `<button type="button" data-x="-1" class="ghost rnone${sel === -1 ? ' on' : ''}">Nobody</button>` : ''}<button type="button" class="go" id="rlock" ${sel === null ? 'disabled' : ''}>${sel === null ? 'Pick somebody' : 'Lock it in'}</button></div></div>`,
      bind: () => { document.querySelectorAll('[data-x]').forEach((b) => { b.onclick = () => { const why = no(+b.dataset.x); if (why) { document.querySelector('.rpick .hint').innerHTML = why; return; } sel = +b.dataset.x; buzz(10); say(sel, false); }; }); $('rlock').onclick = () => { if (sel !== null) say(sel, true); }; }
    };
  }

  /* ---------- the screens ---------- */
  function view(base) {
    const st = P.st(), m = own(), me = seat(), o = out(), look = '', M = st.msg || {}; hello(); document.body.classList.toggle('dark', st.phase === 'night');
    if (st.phase === 'done') {
      const p = (st.pts || {})[P.me] || 0, r = me >= 0 && st.roles[me], win = r && (r === 'imp') === (st.won === 'imp');
      return { key: `${base}|done${p}`, html: big(`<span class="ruseart">${mask(Math.max(0, me))}</span>`, !r ? (st.won === 'imp' ? 'The impostors take over' : 'Every impostor is caught') : win ? 'Your side wins!' : 'Your side loses', p ? `+${fmt(p)} points` : look) };
    }
    if (st.phase === 'keys') return { key: `${base}|keys`, html: big(`<span class="ruseart">${mask(1)}</span>`, 'Dealing the cards…', 'Sit where nobody can see your phone.') };
    if (me < 0 && !['night', 'vote'].includes(st.phase)) return { key: `${base}|late`, html: big(`<span class="ruseart">${mask(4)}</span>`, st.last ? 'You can still vote' : 'You’re in the next one', st.last ? 'This party has started, and it’s the last one. Vote with everyone who’s out, and get points when you’re right.' : 'Until then you can vote with everyone who’s out. You get points when you’re right.') };
    if (st.phase === 'cards') {
      if (locked()) return { key: `${base}|kept${!!m}`, html: `<div class="rday"><h1>Keep it secret</h1><p class="hint">Waiting for the others. You can look again.</p>${card(m)}</div>`, bind: () => bindCard() };
      return { key: `${base}|card${!!m}`, html: `<div class="rday"><h1>Your secret card</h1><p class="hint">Hide your screen first.</p>${card(m)}<button type="button" class="go" id="rok" ${peeked ? '' : 'disabled'}>I know who I am</button></div>`, bind: () => { bindCard(() => { $('rok').disabled = false; }); $('rok').onclick = () => say(0, true); } };
    }
    if (st.phase === 'night' || st.phase === 'vote') {
      if (!key() || !locked()) return choose(base); if (st.phase === 'vote') return { key: `${base}|voted`, html: big('🤞', 'Your vote is in', look) };
      const s = m && m.r === 'det' && playing() && m.s.length ? m.s[m.s.length - 1] : null, p = `${s ? `<b>${name(s[0])} is ${s[1] ? 'an impostor' : 'not an impostor'}.</b><br>` : ''}Keep looking down until the lights come on.`;
      return { still: `in${st.tk}`, key: `${base}|in${st.tk}${p}`, html: `<div class="wait rin"><h1>Locked in</h1><p>${p}</p></div>` };
    }
    if (o) return { key: `${base}|out`, html: big(`<span class="ruseart fallen">${mask(me)}</span>`, 'You’re out, but not done', `Keep what you know to yourself. Everyone who’s out votes together, and you get ${R.right} points each time you pick an impostor.`) };
    if (st.phase === 'talk') { const ok = locked(); return { key: `${base}|talk${st.tk}${ok}${!!m}`, html: `<div class="rday"><h1>Talk it over</h1><p class="hint">${ok ? 'Waiting for the others.' : 'Who’s lying?'}</p>${card(m)}<button type="button" class="go" id="rok" ${ok ? 'disabled' : ''}>${ok ? 'Ready' : 'Ready to vote'}</button></div>`, bind: () => { bindCard(); $('rok').onclick = () => say(0, true); } }; }
    return { key: `${base}|up${st.phase}${M.k}`, html: big(`<span class="ruseart">${mask(me)}</span>`, st.phase === 'dawn' ? 'The lights are on' : 'The votes are in', look) };
  }
  return { up, view, label, idle: () => !playing(), sent: () => locked() };
}
