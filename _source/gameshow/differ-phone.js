// Differ on a phone: the two pictures, and the finger. Everything is judged here, so a slow connection never costs anybody a find.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, setInterval, requestAnimationFrame, performance } from './pause.js';
import { EIGHT, W, H, changed, hit, pairOf, pieces, rulesOf, seen, there, unpiece, untwist, waitFor, wayOf } from './differ-rules.js';
import { closer, flicker, frame, play, ring } from './differ-look.js';
import { fingers } from './fingers.js';
import { noSwipeBack } from './edge.js';
import { minus, plus, zoomers } from './zoom-buttons.js';
import { SEND, makeMess, sendable, sends, thrown, troubleAt } from './differ-chaos.js';

const NOTES = { mirror: 'The second one is mirrored', upside: 'The second one is upside down', blink: 'What changes when it blinks?', shift: 'They start the same. Catch every change', pieces: 'Every find puts a piece back', search: 'Follow the light', tumble: 'The second one keeps flipping over', fade: 'Every find brings it back', payback: 'Every find is trouble for the others' };

export function makeLook(P) {
  const { G, big, fmt } = P, D = G.differ, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // What this phone found is also kept on the phone: after a reload the picture is up before the room has answered.
  const KEEP = 'differ-now', kept0 = () => { try { const v = JSON.parse(localStorage.getItem(KEEP)); return v && v.tk === P.st().tk && v.me === P.me ? v : null; } catch { return null; } }, keep = (v) => { try { localStorage.setItem(KEEP, JSON.stringify({ ...v, me: P.me })); } catch { /* the room has it too */ } };
  const sent = () => { const v = P.mine(), a = v && v.tk === P.st().tk ? v : null, b = kept0(); return !a || (b && seen(b.text).n > seen(a.text).n) ? b : a; }, buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  // The room's clock says when it starts. From then on this phone counts by itself.
  const zero = () => { const st = P.st(), k = `${st.at}|${st.tk}|${st.t0}`; if (zero.k !== k) { zero.k = k; zero.t = performance.now() + st.t0 + D.leadSeconds * 1000 - P.now(); } return zero.t; };
  const since = () => (performance.now() - zero()) / 1000, left = () => { const st = P.st(); return (st.limit || 0) / 1000 - D.leadSeconds - since(); };
  const up = () => { const st = P.st(), v = sent(); return !!st && st.phase === 'look' && (!(v && seen(v.text).end) || foes().length > 0); };
  // Whoever has all eight can send trouble to the ones still looking: who they are, the furthest first.
  const foes = () => { const st = P.st(), v = sent(); return st && st.phase === 'look' && v && seen(v.text).n === EIGHT ? Object.entries(st.still || {}).filter(([p]) => p !== P.me).sort((a, b) => b[1] - a[1]) : []; };
  // The board shows all eight. Only this page shows which ones got away from this player.
  const label = () => { const st = P.st(), v = sent(); return st && st.phase === 'done' && Object.values(st.res || {}).some((x) => x.pid === P.me) && seen(v && v.text).n < EIGHT ? 'What I missed' : ''; };
  const nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
  let kept = null; // the round's pictures, so they're only drawn once
  const pair = () => { const st = P.st(), k = `${st.r.s}.${st.r.seed}.${st.r.lv}`; if (!kept || kept.k !== k) kept = Object.assign({ k }, pairOf(st.r)); return kept; };

  // A reload can swallow the last find on its way out. Two seconds later this phone tells the room again, if it has to.
  let told = ''; const again = () => { const k = kept0(); if (!k || told === k.tk || P.st().phase !== 'look') return; told = k.tk; setTimeout(() => { const v = P.mine(), k = kept0(); if (k && P.st().phase === 'look' && (!v || v.tk !== k.tk || seen(v.text).n < seen(k.text).n || (seen(k.text).end && !seen(v.text).end))) P.send({ tk: k.tk, t: k.t, text: k.text }); }, 2000); };

  function view(base) {
    const st = P.st(); again();
    if (st.phase === 'done') {
      const L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), some = L.filter((x) => !x.none).length > 1, v = sent(), had = seen(v && v.text).found;
      if (!r) return { key: `${base}|done`, html: big('👀', 'Next round!') };
      const h = r.n === EIGHT ? 'All eight!' : `${r.n || 0} of eight`, p = r.p ? `+${fmt(r.p)} points${some ? `. ${r.place === 1 ? 'The best eye!' : `${nth(r.place)} place`}` : ''}` : 'Next round!';
      return { key: `${base}|done`, html: `<div class="dfo"><h1>${h}</h1><p>${p}</p><div class="dfs">${flicker(pair(), had)}</div>${had.length < EIGHT ? '<p class="dfk">The red ones got away.</p>' : ''}</div>` };
    }
    const v = sent(), had = seen(v && v.text); if (had.end && foes().length) return pest(base); if (had.end) return { key: `${base}|end`, html: had.n === EIGHT ? big('🎉', 'All eight!', 'The others get one last look.') : big('⏰', `${had.n} of eight`, 'Time’s up! Waiting for the others.') };
    return {
      key: `${base}|look${st.tk}`,
      html: `<div class="dfl" id="dfl"><div class="dft"><div class="dfd" id="dfd">${'<i></i>'.repeat(st.need || EIGHT)}</div><div class="dfr">${minus}<p class="dfm" id="dfm"></p>${plus}</div><b id="dfc"></b></div><div class="dfb" id="dfb">${frame(pair(), st.tw)}<div class="dfn" id="dfn"></div></div></div>`,
      bind: () => bind(had, st.tk)
    };
  }

  /* ---------- all eight, and the others are still looking ---------- */
  let aim = '', pestT = 0;
  function pest(base) {
    const st = P.st(), K = sendable(st, D);
    return { key: `${base}|pest${st.tk}`, html: `<div class="dfx2"><h1>All eight!</h1><p id="dfq"></p><div class="dfw2" id="dfw2"></div><div class="dfk2 n${K.length}">${K.map((k) => `<button type="button" data-k="${k}"><i>${SEND[k].e}</i><b>${SEND[k].name}</b></button>`).join('')}</div></div>`, live: pestLive, bind: () => {
      $('dfw2').onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) { aim = b.dataset.p; buzz(10); pestLive(); } };
      document.querySelectorAll('.dfk2 [data-k]').forEach((b) => { b.onclick = () => {
        const v = sent(), r = seen(v && v.text), last = thrown(r.x), F = foes(); if (!F.length || r.n !== EIGHT || busy()) return; const to = F.some(([p]) => p === aim) ? aim : F[0][0];
        const w = { tk: st.tk, t: P.now(), text: `${r.found.join('')},${r.w},${r.at.toFixed(1)},1,${b.dataset.k}:${to}:${(last ? last.n : 0) + 1}` }; buzz([30, 40, 60]); P.sfx('send'); keep(w); P.send(w); pestLive();
      }; });
      clearInterval(pestT); pestT = setInterval(() => { if (!$('dfw2')) return clearInterval(pestT); pestLive(); }, 200);
    } };
  }
  // The last one this phone sent: on its way (it waits until the other can take it), or landed and not ready for the next. null = go ahead.
  const busy = () => { const st = P.st(), last = thrown(seen((sent() || {}).text).x); if (!last) return null; const s = sends(st).filter((x) => x.by === P.me && x.n >= last.n).pop(); if (!s) return st.still && last.to in st.still ? { last } : null; const left = s.t + D.sendSeconds - since(); return left > 0 ? { last, left } : null; };
  function pestLive() {
    const box = $('dfw2'); if (!box) return; const F = foes(), b = busy(); if (!F.length) return; if (!F.some(([p]) => p === aim)) aim = F[0][0];
    const h = F.map(([p, n]) => `<button type="button" data-p="${p}" aria-pressed="${p === aim}">${P.av(p)}<b>${P.esc(P.name(p))}</b><small>${n} of 8</small></button>`).join(''); if (box._h !== h) { box._h = h; box.innerHTML = h; }
    const who = P.name(b ? b.last.to : aim), t = !b ? `What does ${who} get?` : b.left ? `${SEND[b.last.k].e} Got ${who}! Next one in ${Math.ceil(b.left)}` : `${SEND[b.last.k].e} On its way to ${who}`; if ($('dfq').textContent !== t) $('dfq').textContent = t;
    document.querySelectorAll('.dfk2 button').forEach((e) => { e.disabled = !!b; });
  }

  function bind(had, tk) {
    const pics = pair(), { spots } = pics, tw = P.st().tw, lv = rulesOf(D, P.st().lv), box = $('dfl'), found = [...had.found], dots = [...$('dfd').children], sides = [...box.querySelectorAll('.pic')], apart = tw === 'pieces' ? sides.map((e) => closer([e])) : null, one = apart ? null : closer(sides), near = (k) => (apart ? apart[k] : one), mess = makeMess($('dfb'), { calm, buzz, tone: P.tone, touch: true });
    let { w, at } = had, over = false, hold = -99, last = since(), helped = 0, note = '', row = 0, long = false, whoT = null;
    const mark = (i, now) => box.querySelectorAll('.rgs').forEach((e) => e.insertAdjacentHTML('beforeend', ring(spots[i], now ? 'new' : 'was'))), count = () => dots.forEach((e, i) => e.classList.toggle('on', i < found.length));
    found.forEach((i) => mark(i)); count(); if (P.st().r && had.n) last = Math.max(0, since());
    const tell = (end) => { const v = { tk, t: P.now(), text: `${found.join('')},${w},${at.toFixed(1)}${end ? ',1' : ''}` }; keep(v); P.send(v); };
    // Nobody should stare at a picture and give up: after a while a glow passes over one they're missing. If they've zoomed in and it's out of sight, it comes up at the edge nearest to it.
    const help = () => { const L = there(D, pics, tw, since()).filter((i) => !found.includes(i)); if (!L.length) return; const i = L[helped++ % L.length]; box.querySelectorAll('.rgs').forEach((e) => { const [x, y] = apart ? [spots[i].x, spots[i].y] : one.seen(spots[i].x, spots[i].y), g = document.createElement('i'); g.className = 'glow'; g.style.cssText = `left:${x / W * 100}%;top:${y / H * 100}%`; e.append(g); setTimeout(() => g.remove(), 2600); }); };
    const loop = () => {
      if (!box.isConnected) return; requestAnimationFrame(loop); if (over) return; const late = seen((sent() || {}).text).found.filter((i) => !found.includes(i)); if (late.length) { late.forEach((i) => { found.push(i); mark(i); }); at = Math.max(at, seen(sent().text).at); count(); } const t = since(), l = left(), n = Math.ceil(-t);
      const c = t < 0 ? (n <= 3 ? String(n) : '') : ''; if ($('dfn').textContent !== c) { $('dfn').textContent = c; if (c) { buzz(20); P.tone([660]); } } $('dfb').classList.toggle('soon', t < 0);
      const s = P.st().try ? '' : String(Math.max(0, Math.ceil(l + Math.min(0, t)))); if ($('dfc').textContent !== s) { $('dfc').textContent = s; $('dfc').classList.toggle('late', t >= 0 && l <= 10); }
      play($('dfb'), pics, D, tw, t, { n: found.length, last: at, calm }); const T = l > 0 && !P.st().try /* nobody needs trouble while they practice */ ? troubleAt(P.st(), D, t, P.me) : null; mess.set(T); if (tw === 'shift') { const c = changed(D, tw, t); dots.forEach((e, i) => e.classList.toggle('yet', i >= c)); }
      box.classList.toggle('dfno', hold > t); const who = P.st().who !== P.me && P.st().who; if (who && whoT === null) whoT = t;
      // Trouble says what to do about it, so it goes first, but not in the three seconds after somebody has all eight.
      const m = t < hold ? (hold - t > 3 || long ? `Not there. Look first! ${Math.ceil(hold - t)}` : 'Not there. Look again') : T && T.by ? `From ${P.name(T.by)}: ${D.trouble[T.k]}` : who && (!T || t < whoT + 3) ? `${P.name(who)} has all eight. Last look!` : T ? D.trouble[T.k] : note; if ($('dfm').textContent !== m) $('dfm').textContent = m;
      if (t >= 0 && lv.helpSeconds && t - last > lv.helpSeconds) { last = t; help(); }
      if (l <= 0) { over = true; buzz(120); P.tone([523, 392]); tell(true); }
    };
    note = NOTES[tw] || (P.st().need ? 'Tap two things that aren’t the same' : 'Tap what’s different'); loop();
    // One finger moves both pictures, two zoom them. In a turned picture everything goes the way the finger goes.
    let pic = null, k = 0; const way = () => wayOf(D, tw, since());
    noSwipeBack(box); fingers($('dfb'), { calm, can: (e) => !over && since() >= 0 && left() > 0 && !!e.target.closest('.pic'), start: (e) => { pic = e.target.closest('.pic'); k = +pic.dataset.side; }, move: (dx, dy) => near(k).move(apart ? 0 : k, way(), dx, dy), zoom: (n, x, y) => near(k).zoom(apart ? 0 : k, way(), n, x, y), rest: () => { (apart || [one]).forEach((e) => e.rest()); ends(); }, tap });
    // The buttons go in on the middle of what's on the screen. In pieces the two pictures zoom apart from each other, so there they do both.
    const each = () => apart || [one], ends = zoomers(box, (n) => { if (over || since() < 0) return; each().forEach((e) => { e.zoom(0, '', n, ...e.middle()); e.rest(); }); }, () => [each().every((e) => e.cam.z <= 1), each().every((e) => e.most())]);
    function tap(X, Y) {
      const t = since(); if (over || t < hold || left() <= 0 || (k && tw === 'tumble' && t > D.tumbleSeconds && t % D.tumbleSeconds < .6)) return; // while it flips over, nobody can aim
      const q = pic.getBoundingClientRect(), r = pic.querySelector('.in').getBoundingClientRect(), at0 = near(k).inside(...untwist(k ? way() : '', (X - r.left) / r.width * W, (Y - r.top) / r.height * H)), [x, y] = apart && k ? unpiece(pieces(pics.seed, found.length), ...at0) : at0, real = there(D, pics, tw, t), j = hit(real.map((i) => spots[i]), x, y, Math.max(16, 14 * W / r.width / near(k).cam.z)), i = j < 0 ? -1 : real[j];
      if (i >= 0 && found.includes(i)) return; // it has a ring already
      if (i < 0) {
        w++; row = t > hold + lv.waitForget ? 1 : row + 1; const wait = waitFor(lv, row); long = wait > 3; hold = t + wait; buzz([50, 30, 50]); P.tone([196]); const no = document.createElement('i'); no.className = 'nox'; no.style.cssText = `left:${(X - q.left) / q.width * 100}%;top:${(Y - q.top) / q.height * 100}%`; pic.append(no); setTimeout(() => no.remove(), Math.min(wait, 3) * 1000);
        if (!calm) pic.animate([0, -9, 8, -4, 0].map((a) => ({ transform: `translateX(${a}px)` })), 320); return;
      }
      found.push(i); row = 0; at = last = t; mark(i, true); count(); buzz(found.length === EIGHT ? [40, 40, 40, 40, 160] : 18); const f = 523 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][found.length - 1] / 12); P.tone(found.length === EIGHT ? [523, 659, 784, 1047] : [f, f * 1.5]);
      if (found.length < EIGHT) return tell(); over = true; box.classList.add('df8'); setTimeout(() => tell(true), calm ? 300 : 1100); // a moment to enjoy it
    }
  }
  return { up, label, view };
}
