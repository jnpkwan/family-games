// Ruse on the big screen: a masked party where some of the guests are impostors. This page deals the cards, runs the nights and the votes, and hands out the points.
// It's the only place that knows every card, and it never shows one before its owner has left. host.js owns the room; it passes in what this needs as H.
import { setInterval } from './pause.js';
import { fadeFrom } from './soft.js';
import { QUICK, isQuick, mask } from './common.js';
import { tale, pace, MARK } from './ruse-tale.js';
import { STEPS, LAST, ASK, page, front, told as tells, dots } from './ruse-how.js';
import { landing } from './opening.js';
import { ROLE, dealCards, impostors, inside, winner, nightEnds, voteEnds, newKeys, isPub, share, seal, unseal, upOnce, downOnce, BOX } from './ruse-rules.js';

export function makeRuse(H) {
  const { G, esc, fmt } = H, R = G.ruse, $ = (id) => document.getElementById(id), KEEP = `gameshow-ruse-host${H.demo ? '-demo' : ''}`;

  /* ---------- the secrets ---------- */
  // S = the cards and everything that follows from them. It lives on this device only, so reloading the page doesn't end the party.
  let S = null, heard = {}, picks = {}, picksOf = '', allIn = 0, keys = {};
  const save = () => { try { localStorage.setItem(KEEP, JSON.stringify(S)); } catch { /* private mode: a reload deals again */ } };
  const mine = () => { const st = H.st(); if (S && S.hk === st.hk) return true; try { S = JSON.parse(localStorage.getItem(KEEP) || 'null'); } catch { S = null; } heard = {}; picks = {}; keys = {}; if (S && S.hk !== st.hk) S = null; return !!S; };
  const keyOf = (pub) => (keys[pub] = keys[pub] || share(pub, S.sk));
  const rec = (pid) => (H.ans()[H.st().key] || {})[pid] || {}, pubOf = (pid) => { const s = rec(pid).solve; return s && isPub(s.text) ? s.text : ''; };
  const seats = () => H.st().seats || [], seatOf = (pid) => seats().findIndex((s) => s.p === pid), living = () => inside(S.roles, H.st().out);
  const bad = (i) => S.roles[i] === 'imp';
  // What one phone may know: its card, the other impostors and what they're picking, what the Detective found, whom the Guardian can't pick again.
  function letter(i, st) {
    const r = S.roles[i], m = { r };
    if (r === 'imp') { m.m = S.roles.map((x, k) => k).filter((k) => k !== i && bad(k)); if (st.phase === 'night') m.k = m.m.filter((k) => picks[seats()[k].p]).map((k) => [k, picks[seats()[k].p].x]); }
    if (r === 'det') m.s = S.seen; if (r === 'gua') m.g = S.last; return JSON.stringify(m);
  }
  // Every change goes out with a fresh sealed text for every seat, all the same length.
  function go(patch) {
    const st = Object.assign({}, H.st(), patch), bx = (H.st().bx || 0) + 1, box = {};
    if (S && S.roles) st.seats.forEach((s, i) => { if (S.pubs[i]) box[i] = seal(letter(i, st), downOnce(st.tk, s.p, bx), keyOf(S.pubs[i]), BOX.down); });
    H.put(Object.assign({}, patch, { bx, box }));
  }
  const look = (x) => { const no = H.st().no; if (S.asked === no) return; S.asked = no; S.seen = S.seen.concat([[x, bad(x) ? 1 : 0]]).slice(-12); save(); };
  // What the phones sent since the last question. Anybody can change their mind until they lock it in.
  function hear() {
    const st = H.st(); if (picksOf !== st.tk) { picksOf = st.tk; picks = {}; heard = {}; allIn = 0; } let news = false;
    Object.entries(H.ans()[st.key] || {}).forEach(([pid, v]) => {
      const pub = pubOf(pid); if (!v || v.tk !== st.tk || !v.text || !pub || heard[pid] === v.text || (picks[pid] || {}).lock || (st.limit && v.t > st.t0 + st.limit + 500)) return; heard[pid] = v.text;
      const m = /^(-?\d+),([01])$/.exec(unseal(v.text, upOnce(st.tk, pid, v.t), keyOf(pub)) || ''); if (!m) return;
      const x = +m[1], lock = m[2] === '1', i = seatOf(pid), L = living(), inn = L.includes(i), r = inn ? S.roles[i] : '';
      if (st.phase === 'night' && (!L.includes(x) || (x === i && r !== 'gua') || (st.no > 1 && ((r === 'imp' && bad(x)) || (r === 'gua' && x === S.last))))) return;
      if (st.phase === 'vote' && ((x >= 0 && !L.includes(x)) || x === i)) return;
      picks[pid] = { x, lock, t: v.t }; news = true;
      if (st.phase === 'night' && r === 'det' && lock) look(x);
    });
    if (news) go({ acted: Object.keys(picks).filter((p) => picks[p].lock) });
    return news;
  }

  /* ---------- the referee ---------- */
  function start(s, base) {
    const k = newKeys(); S = { hk: k.pub, sk: k.sk, roles: null, pubs: [], seen: [], last: -1, right: {}, missed: {}, saves: 0, log: [] }; keys = {}; picks = {}; save(); if (s.r.tw) { base.tw = s.r.tw; H.remember('ruse', { text: s.r.tw }, s.r.tw); } base.last = s.n === s.of; // the phones tell a latecomer whether there's another party
    H.put(H.announce(Object.assign(base, { phase: 'keys', hk: k.pub, tk: H.tk(), limit: 9000, no: 0, out: {}, seats: [] })), true);
  }
  // Every phone that's here sends its key first. One that's locked or gone doesn't hold up the others, and neither does the host's Next (hurry).
  function gather(now, hurry) {
    const st = H.st(), L = H.joined().filter(pubOf), up = H.joined().filter(H.awake); if (L.length < R.least || now < st.t0 + 1200) return;
    if (hurry || up.every(pubOf) || now > st.t0 + st.limit) {
      S.roles = dealCards(L.length); S.pubs = L.map(pubOf); save(); picks = {};
      go({ phase: 'cards', seats: L.map((p) => ({ p, n: H.name(p) })), tk: H.tk(), t0: now, limit: R.cardSeconds * 1000, acted: [] });
    }
  }
  const night = () => { picks = {}; go({ phase: 'night', no: H.st().no + 1, tk: H.tk(), t0: H.now(), limit: R.nightSeconds * 1000, acted: [], msg: null }); };
  const leaves = (i, how) => ({ how, n: H.st().no, r: H.st().tw === 'closed' ? undefined : S.roles[i] });
  function dawn() {
    const st = H.st(), by = {}; seats().forEach((s, i) => { if (picks[s.p]) by[i] = picks[s.p]; });
    living().filter((i) => S.roles[i] === 'det' && by[i]).forEach((i) => look(by[i].x)); // picked, but time ran out before it was locked in
    const e = nightEnds(S.roles, st.out, by, st.no === 1); if (e.guard >= 0 && st.no > 1) S.last = e.guard; if (e.saved) S.saves++;
    // What the replay at the end tells about this night (ruse-tale.js). It stays on this device until then.
    const by1 = (r) => { const i = living().find((k) => S.roles[k] === r); return i === undefined ? undefined : by[i] ? by[i].x : -1; }, L = { n: st.no, t: e.taken >= 0 ? e.taken : e.saved ? e.guard : -1, d: by1('det') };
    if (st.no > 1) { L.h = living().filter((i) => bad(i) && by[i] && !bad(by[i].x)).map((i) => [i, by[i].x]); L.g = by1('gua'); } S.log = (S.log || []).concat(L);
    // Whispers: the name most guests suspect. It never says who, or how many, picked it. Whoever has left whispers along.
    const n = {}; Object.entries(picks).forEach(([p, v]) => { const i = seatOf(p); if (v.x >= 0 && (i < 0 || st.out[i] || S.roles[i] === 'guest')) n[v.x] = (n[v.x] || 0) + 1; }); delete n[e.taken];
    const most = Math.max(0, ...Object.values(n)), hush = Object.keys(n).filter((k) => n[k] === most).map(Number); save();
    go({ phase: 'dawn', out: e.taken >= 0 ? Object.assign({}, st.out, { [e.taken]: leaves(e.taken, 'night') }) : st.out, tk: H.tk(), t0: H.now(), limit: R.dawnSeconds * 1000, acted: [], msg: { k: st.no === 1 ? 'first' : e.taken >= 0 ? 'taken' : e.saved ? 'saved' : 'quiet', i: e.taken, hush: most && hush.length <= 2 ? hush : [] } });
  }
  const talk = () => { picks = {}; const st = H.st(), long = seats().length >= R.bigGroup && st.no > 1 ? Math.min(R.bigTalk, R.talkSeconds) : R.talkSeconds; go({ phase: 'talk', tk: H.tk(), t0: H.now(), limit: (st.tw === 'short' ? R.shortSeconds : long) * 1000, acted: [], msg: null }); }; // no msg: whoever just left is out like the others now
  const vote = () => { picks = {}; go({ phase: 'vote', tk: H.tk(), t0: H.now(), limit: R.voteSeconds * 1000, acted: [], msg: null }); };
  function verdict() {
    const st = H.st(), L = living(), v = {}, extra = []; L.forEach((i) => { v[i] = picks[seats()[i].p] ? picks[seats()[i].p].x : -1; });
    Object.entries(picks).forEach(([p, q]) => { const i = seatOf(p); if (!L.includes(i) && q.x >= 0) extra.push(q.x); if (q.x >= 0 && bad(q.x) && !(i >= 0 && bad(i))) S.right[p] = (S.right[p] || 0) + 1; });
    const e = voteEnds(L.map((i) => v[i]), extra), out = e.out >= 0 ? Object.assign({}, st.out, { [e.out]: leaves(e.out, 'vote') }) : st.out;
    inside(S.roles, out).filter(bad).forEach((i) => { S.missed[i] = (S.missed[i] || 0) + 1; }); const now = (S.log || []).slice(-1)[0]; if (now) now.v = e.out; save();
    // In a secret ballot only the totals leave this page.
    go({ phase: 'verdict', out, tk: H.tk(), t0: H.now(), limit: (R.verdictSeconds + L.length * .25) * 1000, acted: [], msg: { k: 'verdict', i: e.out, tie: e.tie || undefined, n: e.n, g: e.gallery === null ? undefined : e.gallery, v: st.tw === 'secret' ? undefined : v } });
  }
  function done(won) {
    const st = H.st(), pts = {}, add = (p, n) => { if (n) pts[p] = (pts[p] || 0) + n; }, to = [], b = won === 'imp' ? R.impWin : R.townWin;
    seats().forEach((s, i) => { if (!H.joined().includes(s.p)) return; if (bad(i) === (won === 'imp')) { add(s.p, b); to.push(s.p); } add(s.p, bad(i) ? (S.missed[i] || 0) * R.missed : S.roles[i] === 'gua' ? S.saves * R.save : S.roles[i] === 'det' ? new Set(S.seen.filter((x) => x[1]).map((x) => x[0])).size * R.found : 0); });
    Object.entries(S.right).forEach(([p, n]) => { if (H.joined().includes(p)) add(p, n * R.right); });
    H.setPts(st.key, pts); H.finished(st.key, { t: won === 'imp' ? 'The impostors took over' : 'Every impostor was caught', b, to });
    H.put({ phase: 'done', won, roles: S.roles, log: S.log || [], pg: 0, pts, limit: 0, t0: H.now(), box: undefined, acted: undefined, msg: { k: 'done' } });
  }
  // After a night or a vote: has somebody won?
  const on = (f) => { const w = winner(S.roles, H.st().out); if (w) done(w); else f(); };
  const step = () => { const p = H.st().phase; if (!mine()) return; if (p === 'keys') return gather(H.now(), true); hear(); if (p === 'cards') night(); if (p === 'night') dawn(); if (p === 'dawn') on(talk); if (p === 'talk') vote(); if (p === 'vote') verdict(); if (p === 'verdict') on(night); };
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; } if (st.phase === 'done') return;
    // This device has lost the cards (its storage was cleared): deal again, nobody gets points.
    if (!mine() || (st.phase !== 'keys' && !S.roles)) return H.again();
    if (st.phase === 'keys') return gather(now);
    const gone = living().filter((i) => !H.joined().includes(seats()[i].p)); // left the game, or taken out by the host
    if (gone.length) { const out = Object.assign({}, st.out); const day = (S.log || []).slice(-1)[0]; gone.forEach((i) => { out[i] = leaves(i, 'left'); if (day) day.q = (day.q || []).concat([[i, day.v === undefined ? 0 : 1]]); }); save(); const w = winner(S.roles, out); go({ out }); if (w && !['dawn', 'verdict'].includes(st.phase)) done(w); return; }
    // The same player on another phone: that phone needs the card, and everybody hears about it, because it could be somebody peeking.
    const moved = seats().findIndex((s, i) => pubOf(s.p) && pubOf(s.p) !== S.pubs[i]); if (moved >= 0) { S.pubs[moved] = pubOf(seats()[moved].p); save(); go({ moved: { i: moved, t: now } }); return; }
    if (['dawn', 'verdict'].includes(st.phase)) { if (over) step(); return; }
    if (hear()) return;
    const L = living().map((i) => seats()[i].p), others = H.joined().filter((p) => !L.includes(p) && pubOf(p) && H.awake(p)), wait = L.filter(H.awake).concat(st.phase === 'vote' ? others : []), all = wait.length > 0 && wait.every((p) => (picks[p] || {}).lock);
    if (now > st.t0 + st.limit + 900) return step();
    if (!all) { allIn = 0; return; } allIn = allIn || now;
    // A night always takes a while, and a moment longer after the last pick, so the Detective can read the answer and nobody can tell who was slow.
    if (now > allIn + (st.phase === 'night' ? 3500 : 900) && (st.phase !== 'night' || now > st.t0 + R.nightLeast * 1000)) step();
  }

  /* ---------- the screen ---------- */
  let was = {}, watchSize = null;
  const name = (i) => esc((seats()[i] || {}).n || 'Somebody'), set = (e, h) => { if (!e || e._h === h) return false; e._h = h; e.innerHTML = h; return true; };
  // Before the first party, how it works, one step at a time. The pages turn by themselves (auto.js); the host can turn them sooner, or pause to read them out loud. st.pg = the step, so every phone's board shows the same one.
  const intro = () => { paged = -1; return '<div class="rhow"><div class="rhbox" id="rhbox"></div><nav class="rhdots" id="rhdots" aria-label="How to play"></nav></div>'; };
  let paged = -1; const at = () => Math.min(LAST, H.st().pg || 0), turn = (k) => { if (k >= 0 && k <= LAST) H.put({ pg: k, t0: H.now() }); };
  function pages() {
    const e = $('rhbox'), k = at(), n = H.joined().length, sig = `${k}|${n}`; if (!e || e._s === sig) return; const first = paged < 0, same = paged === k; e._s = sig; paged = k;
    if (same) { e.querySelector('.lede').innerHTML = tells(k, n); return; } // somebody came in: only the number changes
    if (!first) { fadeFrom(e, { ms: 320 }); H.sfx('whoosh'); } e.innerHTML = k ? page(k, n) : front(H.NAMES.ruse, n); if (!k) landing(e.querySelector('.intro'), 'ruse'); $('rhdots').innerHTML = dots(k);
    $('rhdots').onclick = (x) => { const b = x.target.closest('[data-step]'); if (b) { b.blur(); turn(+b.dataset.step); } };
  }
  function build(el, s) {
    was = {}; document.body.classList.remove('dark'); el.innerHTML = `<div class="rs"><p class="eyebrow"><b>${H.NAMES.ruse}</b> Party ${s.n} of ${s.of}${H.badge()}</p><p class="rloop" id="rloop" aria-hidden="true"><span>Night</span><span>Talk</span><span>Vote</span></p><div class="rtop" id="rtop"></div><p class="rask" id="rask"></p><div class="rgrid" id="rgrid"></div></div>`;
    clearInterval(asking); asking = setInterval(() => { if (!$('rask')) clearInterval(asking); else if (H.st().phase === 'talk') where(H.st()); }, 1000);
    if (watchSize) watchSize.disconnect(); watchSize = new ResizeObserver(fit); watchSize.observe($('rgrid'));
    if (slips) slips.disconnect(); slips = new MutationObserver((L) => new Set(L.map((x) => x.target.closest && x.target.closest('.rwho') && x.target.closest('.rp')).filter(Boolean)).forEach(settle)); slips.observe($('rgrid'), { childList: true, subtree: true });
  }
  // Up to ten people are here from head to toe, when there's room for that. In a bigger group it's their heads, so everybody stays easy to recognize.
  const WHOLE = 10, HEAD = 1.55, BODY = 1.72; /* how tall one person is, as in ruse.css */ let whole = false, slips = null;
  function dress(e, i, pose) { const w = e.querySelector('.rwho'), p = (seats()[i] || {}).p, k = `${p}|${pose}`; if (!w || w._k === k) return; w._k = k; w.innerHTML = H.face(p, pose); settle(e); }
  // The mask sits where the head is. That's a little different for everybody, and it changes when somebody's photo comes in.
  function settle(e) {
    const f = e.querySelector('.rface'), im = whole && f.querySelector('.rwho image.bobf-h'); if (!im) { if (!whole) f.style.removeProperty('--mw'); return; }
    const n = (a) => +im.getAttribute(a) || 0, [x, y] = (/translate\(([-\d.]+)[ ,]+([-\d.]+)/.exec(im.parentNode.getAttribute('transform')) || [0, 0, 0]).slice(1).map(Number), z = n('width');
    f.style.setProperty('--mw', `${z * .967 / 2}%`); f.style.setProperty('--mx', `${(x + n('x') + z * .0165 + 100) / 2}%`); f.style.setProperty('--my', `${(y + n('y') + z * .107 + 212) / 2.22}%`);
  }
  // As big as the space allows, with everybody on the screen.
  function fit() {
    const e = $('rgrid'); if (!e) return; const n = e.children.length || 1, W = e.clientWidth, Ht = e.clientHeight, was1 = whole;
    const size = (k) => { let best = 0, cols = 1; for (let c = 1; c <= n; c++) { const z = Math.min(W / c, Ht / Math.ceil(n / c) / k); if (z > best) { best = z; cols = c; } } return [Math.floor(Math.min(best, 260)), cols]; };
    let [z, cols] = size(BODY); whole = n <= WHOLE && z >= (whole ? 76 : 100); /* they don't change back and forth when the words above need more room */ if (!whole) [z, cols] = size(HEAD); e.classList.toggle('whole', whole); if (was1 !== whole) live();
     e.style.setProperty('--z', `${z}px`); e.toggleAttribute('data-tiny', z < 84); // no room for the points next to the card: they're in the scores right after
    e.style.setProperty('--cols', cols);
  }
  const head = (h, p, cls = '') => { const e = $('rtop'), sig = `${cls}|${h}|${p}`; if (e._s === sig) return; const same = e._t === h; e._s = sig; e._t = h; e.className = `rtop ${cls}`; if (!same) { if (e.firstChild) fadeFrom(e, { ms: 320 }); e.innerHTML = `<h1>${h}</h1><p></p>`; if (!H.calm) e.firstChild.animate([{ transform: 'translateY(.35em) scale(.96)', opacity: 0, filter: 'blur(10px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 800, easing: H.SETTLE }); } e.lastChild.innerHTML = p || ''; };
  // Everybody at the party, each behind a mask. The mask comes off when they leave.
  function faces(st, open) {
    const box = $('rgrid'), L = st.seats || []; if (box.children.length !== L.length) { box.innerHTML = L.map((s, i) => `<div class="rp" data-i="${i}" style="--i:${i}"><div class="rface"><div class="rbod"><div class="rwho"></div><div class="rmask">${mask(i)}</div></div></div><b>${esc(s.n)}</b><em></em><div class="rv"></div></div>`).join(''); fit(); }
    [...box.children].forEach((e, i) => {
      const o = (st.out || {})[i], hidden = o && !open && st.msg && st.msg.i === i && ['taken', 'verdict'].includes(st.msg.k), out = !!o && !hidden, r = st.phase === 'done' ? st.roles[i] : out && o.r;
      const inn = !out && (st.acted || []).includes((L[i] || {}).p) && ['cards', 'night', 'talk', 'vote'].includes(st.phase);
      const veil = st.phase === 'verdict' && out && !was.told && st.msg && st.msg.i === i; // the headline tells it first
      e.className = `rp${out ? ' out' : ''}${out && o.how !== 'left' || r ? ' bare' : ''}${r === 'imp' && !veil ? ' imp' : ''}${inn ? ' in' : ''}${out && st.msg && st.msg.i === i && st.phase !== 'done' ? ' now' : ''}`;
      dress(e, i, whole && st.phase === 'done' && !st.pg ? ((st.roles[i] === 'imp') === (st.won === 'imp') ? 'cheer' : 'sulk') : whole ? 'stand' : '');
      const p = st.phase === 'done' && (st.pts || {})[(L[i] || {}).p]; set(e.querySelector('em'), veil ? '' : r ? `${ROLE[r].name}${p ? ` <i>+${fmt(p)}</i>` : ''}` : out ? (o.how === 'left' ? 'Left the game' : 'Left') : '');
    });
  }
  const count = (st) => { const L = Object.keys(st.seats).filter((i) => !(st.out || {})[i]), n = L.filter((i) => (st.acted || []).includes(st.seats[i].p)).length; return `<span class="rcount">${n} of ${L.length}</span>`; };
  function live() {
    const st = H.st(); if (!$('rtop')) return; const sig = `${st.phase}|${st.no}|${st.phase === 'keys' ? '' : st.t0}`, fresh = was.sig !== sig, first = !was.sig, gone = H.now() - st.t0; if (fresh) { was = { sig, moved: was.moved, open: false }; }
    document.body.classList.toggle('dark', st.phase === 'night'); $('rgrid').className = `rgrid ${st.phase}${whole ? ' whole' : ''}`; where(st);
    const m = st.msg || {}, live = Object.keys(st.seats || {}).filter((i) => !(st.out || {})[i]).length, k = impostors((st.seats || []).length), still = (open) => { faces(st, open); };
    if (st.moved && was.moved !== st.moved.t) { if (!first && was.moved !== undefined || gone < 1500) H.toast(`<b>${name(st.moved.i)}</b> just opened the game on another phone`); was.moved = st.moved.t; } else if (!st.moved) was.moved = 0;
    if (st.phase === 'keys') { const n = H.joined().length; head(n < R.least ? `${H.NAMES.ruse} needs ${R.least} players` : 'Dealing the cards…', n < R.least ? `${n} here so far. We start when there are ${R.least}.` : 'Wake up your phone if it’s asleep.'); return; }
    if (st.phase === 'cards') { still(); head('Look at your card. Tell nobody.', `${k === 1 ? 'One of you is an impostor' : `${k} of you are impostors`}. ${count(st)} ready`); if (fresh) deal(first); }
    if (st.phase === 'night') { still(); head('Lights out', `${st.no === 1 ? 'Nobody has to leave tonight. ' : ''}Look down and pick somebody on your phone. ${count(st)} done`); if (fresh && !first) H.sfx('night'); }
    if (st.phase === 'talk') { still(true); head('Talk it over', `Who’s lying? Tap “${document.body.classList.contains('seated') ? 'Vote or card' : 'Ready to vote'}” when you’ve heard enough. ${count(st)} ready`); if (fresh && !first) H.sfx('lead'); }
    if (st.phase === 'vote') { still(true); head('Who’s an impostor?', `Vote on your phone. Whoever gets the most has to leave. ${count(st)} voted`); if (fresh && !first) H.sfx('go'); }
    if (st.phase === 'dawn') {
      const hush = (m.hush || []).length ? `Most suspected last night: <b>${m.hush.map(name).join('</b> and <b>')}</b>.` : '', show = () => {
        if (was.sig !== sig || was.open) return; was.open = true; const o = (st.out || {})[m.i] || {}; still(true);
        if (m.k === 'taken') { head(`${name(m.i)} has to leave`, `${o.r ? `${name(m.i)} was ${ROLE[o.r].a}. ` : ''}${hush}`); if (!first) { H.sfx('gasp'); drop(m.i); } } else head({ first: 'Everyone’s still here', saved: 'Everyone’s still here!', quiet: 'A quiet night' }[m.k], `${{ first: 'The first night is practice. ', saved: 'The impostors picked somebody, but the Guardian was there first. ', quiet: 'Nobody had to leave. ' }[m.k]}${hush}`);
        if (!first && m.k === 'saved') { H.sfx('toot'); H.boom('#rtop h1', 70, 1.6); }
      };
      if (fresh) { still(); if (first && gone > 2500) show(); else { head('The lights come on…', ''); H.sfx('start'); H.later(H.calm ? 0 : Math.max(0, 2300 - gone), show); } } else if (was.open) still(true);
    }
    if (st.phase === 'verdict') {
      const o = (st.out || {})[m.i] || {}, show = () => {
        if (was.sig !== sig || was.open) return; was.open = true;
        if (m.i < 0) { still(true); head(m.tie ? 'It’s a tie' : 'Nobody leaves', m.tie ? 'So nobody leaves.' : '“Nobody” got the most votes.'); if (!first) H.sfx('time'); return; }
        still(true); if (!first) drop(m.i); if (!o.r) { was.told = true; head(`${name(m.i)} has to leave`, 'No goodbye, and no card. Were you right?'); if (!first) H.sfx('gasp'); return; }
        head(`${name(m.i)} was…`, ''); H.later(H.calm || first ? 0 : 1700, () => { if (was.sig !== sig) return; was.told = true; still(true); const left = k - Object.values(st.out).filter((x) => x.r === 'imp').length; head(`${name(m.i)} was ${ROLE[o.r].a}${o.r === 'imp' ? '!' : ''}`, o.r === 'imp' ? (left ? `${left} still hiding.` : 'That was the last one.') : `${left} impostor${left > 1 ? 's' : ''} still at the party.`, o.r === 'imp' ? 'good' : ''); if (!first) { H.sfx(o.r === 'imp' ? 'toot' : 'nope'); if (o.r === 'imp') H.boom(`.rp[data-i="${m.i}"] .rface`, 110, 2.1); } });
      };
      if (fresh) { still(); ballots(st, m, first || H.calm); if (first && gone > 3000) show(); else { head('The votes are in', st.tw === 'secret' ? 'A secret ballot: only the totals show.' : ''); H.later(H.calm ? 1500 : 1100 + live * 250, show); } } else if (was.open) still(true);
    } else if (fresh) document.querySelectorAll('.rv').forEach((e) => { e.innerHTML = ''; });
    if (st.phase === 'done' && st.pg) return replay(st, fresh, sig); [...$('rgrid').querySelectorAll('.rk')].forEach((e) => e.remove());
    if (st.phase === 'done') { still(true); if (fresh) { const imp = st.won === 'imp'; head(imp ? 'The impostors take over!' : 'Every impostor is caught!', `${Object.keys(st.seats).filter((i) => st.roles[i] === 'imp').map(name).map((x) => `<b>${x}</b>`).join(', ').replace(/, (?=[^,]*$)/, ' and ')} fooled ${imp ? 'you all' : 'you for a while'}.`, 'good'); if (gone < 3000) { H.sfx(imp ? 'caught' : 'toot'); H.later(250, () => H.boom(imp ? '.rp.imp .rface' : '#rtop h1', 120, 2.2)); } } }
  }
  /* ---------- what really happened ---------- */
  // After the result, the whole party again, a page for every night (st.pg) and one line after another. The count under it (auto.js) turns the pages, and Next and ← do too.
  let told = [], toldOf = '';
  const pagesOf = (st) => { const k = `${st.key}|${st.at}`; if (toldOf !== k) { toldOf = k; told = st.log && st.roles ? tale(st.log, st.roles, st.out || {}, st.won, name) : []; } return told; };
  const nights = () => (H.st().phase === 'done' ? pagesOf(H.st()).length : 0), pg = () => H.st().pg || 0, leaf = (k) => H.put({ pg: k, t0: H.now(), au: undefined });
  // Seconds this page stays up. 0 = the result itself, which has its own time in content.js.
  const stay = (st) => { const L = st.phase === 'done' && st.pg ? pagesOf(st) : [], P = L[st.pg - 1]; if (!P) return 0; const { first, each } = pace(L, R.taleSeconds); return (first + each * P.length + 700) / 1000; };
  function replay(st, fresh, sig) {
    const L = pagesOf(st), P = L[st.pg - 1]; if (!P) return; const { first, each } = pace(L, R.taleSeconds), T = (k) => first + each * k, gone = H.now() - st.t0;
    const paint = () => { const b = P[was.line] || { hot: [], out: P[0].out, dark: P[0].dark }, box = $('rgrid'), out = {}; b.out.forEach((i) => { out[i] = { how: 'night' }; }); faces(Object.assign({}, st, { out, pts: null }), true); box.className = `rgrid done tale${whole ? ' whole' : ''}${b.hot.length ? ' spot' : ''}`; b.hot.forEach((i) => box.children[i] && box.children[i].classList.add('hot')); document.body.classList.toggle('dark', b.dark); };
    if (!fresh) return paint(); was.line = -1; [...$('rgrid').querySelectorAll('.rk')].forEach((e) => e.remove());
    const line = (k, quick) => {
      if (was.sig !== sig || !$('rtop')) return; const b = P[k]; was.line = k; paint(); const e = $('rtop').lastChild; e.innerHTML = b.t; if (!H.calm && !quick) e.animate([{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: H.SETTLE });
      const kind = b.k === 'save' ? 'guard' : b.k; if (MARK[kind]) b.fly.forEach(([from, to], n) => mark(kind, from, to, n, quick || H.calm, kind === 'hit' && to !== b.hot[b.hot.length - 1]));
      if (b.k === 'save') { const hit = $('rgrid').querySelector('.rk.hit'); if (hit) { if (quick || H.calm) hit.remove(); else hit.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-60%,-90%) rotate(-30deg)', opacity: 1, offset: .35 }, { transform: 'translate(-190%,260%) rotate(-200deg)', opacity: 0 }], { duration: 1100, delay: 900, easing: 'ease-in', fill: 'forwards' }).onfinish = () => hit.remove(); } }
      if (!quick) { const s = { hit: 'whoosh', guard: 'whoosh', save: 'whoosh', check: 'whoosh', taken: 'bye', left: 'bye', wrong: 'nope', caught: 'ding' }[b.k]; if (s) H.sfx(s); if (b.fly.length) H.later(H.calm ? 0 : 750, () => { if (was.sig === sig) H.sfx({ hit: 'hit', save: 'sparkle' }[b.k] || 'pop'); }); }
    };
    head(`Night ${st.log[st.pg - 1].n}`, '', 'tale'); paint();
    P.forEach((_, k) => { if (gone > T(k) + 400) line(k, true); else H.later(Math.max(0, T(k) - gone), () => line(k)); });
  }
  // What somebody did flies from their face to whoever they picked, and stays there. off = an impostor's pick that didn't count: it fades once it has landed.
  function mark(kind, from, to, n, quick, off) {
    const at = (i) => document.querySelector(`.rp[data-i="${i}"] .rface`), a = at(from), b = at(to); if (!a || !b) return; const old = b.querySelector(`.rk.${kind}`); if (quick) { if (old || off) return; }
    const c = document.createElement('i'); c.className = `rk ${kind}`; c.innerHTML = MARK[kind]; b.append(c); if (quick) return;
    const f = a.getBoundingClientRect(), t = c.getBoundingClientRect(), z = b.getBoundingClientRect().width / (b.offsetWidth || 1), x = (f.left + f.width / 2 - t.left - t.width / 2) / z, y = (f.top + f.height / 2 - t.top - t.height / 2) / z, up = Math.min(-20, -Math.hypot(x, y) * .22);
    c.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) scale(1.5)`, opacity: 1, offset: .22 }, { transform: `translate(${x / 2}px,${y / 2 + up}px) scale(1.7)`, opacity: 1, offset: .6 }, { transform: 'scale(.85)', opacity: 1, offset: .9 }, { transform: 'none', opacity: 1 }], { duration: 950, delay: n * 130, easing: 'ease-in-out', fill: 'backwards' }).onfinish = () => { if (off) c.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.4)' }], { duration: 500, fill: 'forwards' }).onfinish = () => c.remove(); else if (old && old.isConnected) c.remove(); };
  }
  // Where in the evening this is: night, talk, vote, and round again. While they talk, something to ask, a new one every now and then.
  function where(st) {
    const k = { night: 0, dawn: 0, talk: 1, vote: 2, verdict: 2 }[st.phase]; $('rloop').classList.toggle('on', k !== undefined); [...$('rloop').children].forEach((e, i) => e.classList.toggle('on', i === k));
    const e = $('rask'), t = st.phase === 'talk' ? `Try asking: <b>“${ASK[(st.no - 1 + Math.floor(Math.max(0, H.now() - st.t0) / 15000)) % ASK.length]}”</b>` : ''; if (e._h === t) return; if (e._h) fadeFrom(e, { ms: 320 }); e._h = t; e.innerHTML = t;
    if (t && !H.calm) e.animate([{ opacity: 0, transform: 'translateY(.4em)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: H.SETTLE });
  }
  let asking = 0;
  const deal = (first) => { if (first && H.now() - H.st().t0 > 2000 || H.calm) return; H.sfx('climb'); [...$('rgrid').children].forEach((e, i) => e.animate([{ transform: 'translateY(60%) rotate(-6deg) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: i * 60, easing: H.SETTLE, fill: 'backwards' })); };
  // The mask slips off and falls.
  function drop(i) {
    const e = document.querySelector(`.rp[data-i="${i}"] .rface`); if (!e || H.calm) return; const g = document.createElement('div'); g.className = 'rmask falling'; g.innerHTML = mask(i); e.append(g);
    g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-4%,-16%) rotate(-9deg)', opacity: 1, offset: .28, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: 'translate(26%,170%) rotate(64deg)', opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove();
  }
  // Every vote travels from the voter to the person they picked. In a secret ballot only the counts show.
  function ballots(st, m, quick) {
    const L = Object.entries(m.v || {}).filter(([, x]) => x >= 0), at = (i) => document.querySelector(`.rp[data-i="${i}"]`); document.querySelectorAll('.rv').forEach((e) => { e.innerHTML = ''; });
    const all = {}; L.forEach(([, x]) => { all[x] = (all[x] || 0) + 1; });
    const chip = (i, h, n, from) => { const box = at(i) && at(i).querySelector('.rv'); if (!box) return; box.style.setProperty('--v', all[i] || 1); const c = document.createElement('span'); c.innerHTML = h; box.append(c); if (quick) return; const a = from && from.getBoundingClientRect(), b = c.getBoundingClientRect(); c.animate([a ? { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(2)`, opacity: 0 } : { transform: 'scale(0)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 500 + n * 250, easing: H.SETTLE, fill: 'backwards' }); H.later(900 + n * 250, () => H.sfx('pop')); };
    if (m.v) { L.forEach(([i, x], n) => chip(x, H.face(st.seats[i].p), n, at(i).querySelector('.rface'))); if (m.g !== undefined) chip(m.g, '<u class="all">All who left</u>', L.length); } else Object.entries(m.n || {}).filter(([x]) => x >= 0).forEach(([x, c], n) => chip(x, `<u>${c}</u>`, n));
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  const botKeys = {}, any = (L) => L[Math.floor(Math.random() * L.length)];
  function bot(p, now, due) {
    const st = H.st(), k = botKeys[p] = botKeys[p] || newKeys(), v = rec(p), key = { id: 'key', text: k.pub, t: st.at }; if (st.phase === 'twist') return null; if (!v.solve || v.solve.text !== k.pub) return { solve: key };
    if (!['cards', 'night', 'talk', 'vote'].includes(st.phase) || !S || !S.roles || v.tk === st.tk || !due(st.tk + p, st.phase === 'talk' ? 4000 : 1500, st.phase === 'talk' ? 12000 : 7000)) return null;
    const i = seatOf(p), L = living(), r = L.includes(i) ? S.roles[i] : ''; let o = L.filter((x) => x !== i); if (r === 'imp') o = o.filter((x) => !bad(x)); if (r === 'gua' && st.phase === 'night') o = L.filter((x) => x !== S.last);
    const know = r === 'det' && st.phase === 'vote' ? S.seen.map((x) => x[1] && x[0]).filter((x) => L.includes(x)) : [], hunch = st.phase === 'vote' && r !== 'imp' && Math.random() < .3 ? L.filter(bad) : [];
    const x = ['cards', 'talk'].includes(st.phase) ? 0 : know.length ? any(know) : hunch.length ? any(hunch) : any(o); return { solve: key, tk: st.tk, t: now, text: seal(`${x === undefined ? -1 : x},1`, upOnce(st.tk, p, now), share(st.hk, k.sk), BOX.up) };
  }
  // While the cards are being dealt, Next can't end the party. Only when the phones stay silent for a while, so nobody is stuck.
  const dealing = (st) => st.phase === 'keys' && H.joined().length >= R.least && H.now() < st.t0 + 15000;
  const NEXT = { dawn: 'Next ›', talk: 'Vote now ›', verdict: 'Next ›' };
  return { is: isQuick, all: QUICK, start, finish: step, step, ref, build, live, bot, intro, pages, // The pages of how it works, and after a party the pages of what really happened.
    page: () => (H.st().phase === 'done' ? pg() < nights() && (leaf(pg() + 1), true) : at() < LAST && (turn(at() + 1), true)), pageBack: () => (H.st().phase === 'done' ? pg() > 0 && (leaf(pg() - 1), true) : at() > 0 && (turn(at() - 1), true)), skipPages: () => (H.st().phase === 'done' ? pg() < nights() : at() < LAST),
    stay, soon: (st) => (st.phase === 'done' && pg() < nights() ? (pg() ? 'Next night' : 'Replay') : ''),
     racing: (st) => ['cards', 'night', 'talk', 'vote'].includes(st.phase), more: (st) => ['cards', 'night', 'talk', 'vote'].includes(st.phase), nextIs: (st) => NEXT[st.phase] || (dealing(st) ? 'Next ›' : '') || (st.phase === 'show' && String(st.key).startsWith('i-') && at() === LAST ? 'Deal the cards ›' : ''), asks: (st) => (['night', 'vote', 'cards'].includes(st.phase) ? 'Don’t wait for the others?' : '') };
}
