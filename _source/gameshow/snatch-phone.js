// Snatch on a phone. Two ways, with the same thumbs: a trackpad on the left, one button on the right.
// The button is Dash. Next to somebody you can tag it says Tag, and with the flag in your hands it says Throw.
// With a big screen, the phone is only the controls. With no big screen it's the whole match, and it follows you.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { turnNote } from './turn-note.js';
import { SHIRT, crowd } from './snatch-people.js';
import { bobs } from './faces.js';
import { W, H, TEAMS, GOALS, AIM, RULE, mapOf, packPad, readMe, tally } from './snatch-rules.js';
import { callScreen } from './tide-link.js';
import { makeMirror } from './snatch-mirror.js';
import { makeView } from './snatch-view.js';
import { makeWild, wildLine, wildSound } from './snatch-chaos.js';
import { slots } from './snatch-art.js';
import { makeLost, QUIET } from './gone.js';

export function makeSnatchPad(P) {
  const { G, fmt, big } = P, T = G.snatch, $ = (id) => document.getElementById(id), pad = { a: 0, m: 0, n: 0 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let link = null, ref = '', me = {}, was = {}, sent = 0, wait = 0, stick = 0, tagAt = 0;
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, team = () => ((P.st() || {}).teams || {})[P.me], since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const up = () => { const st = P.st(); return !!st && st.phase === 'run'; }, long = () => { const st = P.st(); return (st.secs || T.seconds) + (st.ot ? T.extraSeconds : 0); }, esc = (s) => String(s).replace(/[^\p{L}\p{N} .’'-]/gu, '');
  // The leader's phone has the match on the page behind this one, so nothing has to travel.
  const boss = () => { try { return P.seat && window.parent.SNATCH && window.parent.SNATCH.sim ? window.parent.SNATCH : null; } catch { return null; } };
  const send = () => { sent = performance.now(); const text = packPad(pad, link ? link.rtt : 0), b = boss(); if (b) b.pad(P.me, text); else if (link) link.send(text); };
  // The line to the big screen (or the leader's phone) opens as soon as this game does, so it's there when the match starts. A reloaded one needs a new line.
  setInterval(() => {
    const st = P.st(), on = !!st && st.game === 'snatch' && P.joined() && !P.seat; if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); }
  }, 400);
  setInterval(() => { if (up() && $('pad') && performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pad.m = 0; });

  // Sound: the leader's comes from the page behind, everybody else hears only what happens to them.
  const play = (n) => { const b = boss(); if (b) b.sfx(n); else if (P.sfx) P.sfx.play(n); };
  function hear(data) { if (typeof data !== 'string' || data[0] === 'E') { if (arena && arena.mirror) arena.mirror.hear(data); return; } if (!P.alone() && data[0] === 'M') mine(Object.assign(readMe(data), { prey: +data.slice(data.lastIndexOf(',') + 1) })); }
  // How my own player is doing.
  function mine(now) {
    const old = me; me = now; if (!$('pad')) return; const quiet = !!arena;
    if ((me.dead && !old.dead) || (me.held && !old.held)) { buzz([90, 40, 160]); hit(); if (!quiet) P.tone([233, 175, 131]); } if ((!me.dead && old.dead) || (!me.held && old.held)) { buzz(30); if (!quiet) P.tone([392, 523]); }
    if (me.stun && !old.stun) { buzz(60); hit(); } if (me.flag && !old.flag) { buzz([30, 30, 30, 30, 80]); if (!quiet) P.tone([523, 659, 784, 1047]); } if (me.tags > (old.tags || 0)) { buzz([25, 25, 60]); if (!quiet) P.tone([784, 1047]); } if (me.wins > (old.wins || 0)) { buzz([60, 40, 60, 40, 160]); if (!quiet) P.tone([523, 659, 784, 1047, 1319]); }
    if (me.prey && !old.prey && performance.now() - tagAt > 500) { tagAt = performance.now(); buzz(15); } live();
  }
  const hit = () => { const e = $('pad'); e.classList.remove('ouch'); void e.offsetWidth; e.classList.add('ouch'); };
  function view(base) {
    const st = P.st(), t = team(), here = `${base}|cf${st.tk}`; if (P.alone()) { if (st.phase === 'run' ? t !== undefined : arena && arena.at === `${st.at}` && $('tfield')) return { key: here, bind, live, html: field(st, t || 0) }; } else if (st.phase !== 'done' && t !== undefined) return { key: `${here}${t}`, bind, live, html: buttons(t) };
    if (st.phase === 'done') return done(base); return { key: `${base}|wait`, html: big(P.art, 'You’re in the next round', P.alone() ? '' : 'Watch the big screen') };
  }
  const RUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', SLIDE = '<svg viewBox="0 0 64 28" aria-hidden="true"><path d="M20 5L10 14l10 9M44 5l10 9-10 9M12 14h40"/></svg>';
  const ICON = { dash: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 12l12 12L8 36M24 12l12 12-12 12"/></svg>', tag: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4v9M24 35v9M4 24h9M35 24h9M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6"/><circle cx="24" cy="24" r="5"/></svg>', throw: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 38C12 20 22 12 38 12M28 6l11 6-6 11"/></svg>' }, WORD = { dash: 'Dash', tag: 'Tag!', throw: 'Throw' };
  const thumbs = () => `<div class="pzone" id="pzone"><div class="pstick" id="pstick"><i>${RUN}</i></div><span class="pslide" id="pslide"${slid ? ' hidden' : ''}>${SLIDE}Slide to run</span></div><div class="pbtn"><button type="button" class="cfgo" id="cfgo" aria-label="Dash, tag or throw"><i></i><b id="cfgw">${ICON.dash}Dash</b></button></div>`;
  // Skipping the practice (phone.js). On a phone held upright with a big screen, the button is in the bar at the top.
  const skipper = () => (!P.st().secs ? '' : P.passed() ? '<b class="tw">Waiting for the others</b>' : '<button type="button" class="tw tskip" data-skip>Skip practice</button>');
  // (Asking for my head now has the photo ready by the time the result shows it.)
  const buttons = (t) => `<div class="pad cfpad only t${t}" id="pad" data-me="${bobs.head(P.me) ? 1 : 0}"><div class="pdish" aria-hidden="true">${RUN}${RUN}${RUN}${RUN}</div><div class="pgrip" id="pgrip"></div><div class="pside" id="pside"></div>${thumbs()}<div class="pout" id="pout"></div><span class="oskip" id="tsk">${skipper()}</span>${turnNote()}</div>`;
  // The result on a phone that only had the controls. It waits until the big screen has told it.
  function done(base) {
    const st = P.st(), left = P.alone() ? 0 : st.t0 + 2500 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, 'That’s it!', 'Look up. Who took the round?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next round!') };
    return { still: 'done', key: `${base}|done${P.side()}`, html: `<div class="myteam cfmine t${r.team}">${big(`<span class="cfme">${bobs.svg(P.me, { pose: st.win < 0 ? 'stand' : st.win === r.team ? 'cheer' : 'sulk', shirt: SHIRT[r.team] })}</span>`, headline(st, r.team), `${r.p ? `+${fmt(r.p)} points. ` : ''}${did(r)}`)}${swap(st)}</div>` };
  }
  // Between two rounds everybody can go to the other side (phone.js sends it). Not when I'm the only one here.
  const last = (st) => +String(st.key).split('-')[1] >= T.rounds;
  const swap = (st) => { const t = P.side(), n = (st.teams || {})[P.me]; if (over(st) || last(st) || t === undefined || Object.keys(st.teams || {}).length < 2) return ''; return `<button type="button" class="tdside" data-team="${1 - t}">${t === n ? `Switch to ${TEAMS[1 - t].name}` : `You’re ${TEAMS[t].name} next round. Undo`}</button>`; };
  const over = (st) => Math.max(...st.won) >= T.wins, headline = (st, t) => (st.win < 0 ? 'Dead even!' : st.win === t ? (over(st) ? `${TEAMS[t].name} wins the game!` : `${TEAMS[t].name} takes it!`) : over(st) ? 'They won this time' : 'They got this one');
  const n_ = (n, a, b) => (n === 1 ? a : b.replace('#', n)), did = (r) => { const L = [r.w && n_(r.w, 'brought a flag home', 'brought # flags home'), r.k && n_(r.k, 'tagged somebody', 'made # tags'), r.s && n_(r.s, 'saved your flag', 'saved your flag # times'), !r.w && r.g && n_(r.g, 'took a flag', 'took # flags')].filter(Boolean).slice(0, 2); return L.length ? `You ${L.join(' and ')}.` : ''; };

  /* ---------- the thumbs ---------- */
  const LEASH = 20; let slid = false;
  function bind() {
    pad.m = 0; was = {}; me = {}; const Z = $('pzone'), S = $('pstick'), K = S.firstChild, B = $('cfgo'); let id = null, x0 = 0, y0 = 0;
    // iPhones would zoom, scroll, or swipe back to the last page.
    $('pad').addEventListener('touchstart', (e) => { if (!e.target.closest('a,[data-ok],[data-team],[data-skip]')) e.preventDefault(); }, { passive: false }); $('pad').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false }); $('pad').oncontextmenu = (e) => e.preventDefault();
    // The left side is a trackpad. It doesn't matter where the thumb lands, only which way it slides: the player runs that way until the thumb slides another way, and stops when it lifts.
    // The point it slides away from follows close behind, so turning around takes a flick, not a trip back across a circle.
    const grab = (e, x) => { try { x.setPointerCapture(e.pointerId); } catch { /* fine */ } }, put = (e) => { const r = Z.getBoundingClientRect(); S.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; };
    Z.onpointerdown = (e) => { if (id !== null) return; id = e.pointerId; grab(e, Z); x0 = e.clientX; y0 = e.clientY; S.classList.add('on'); S.classList.remove('dash'); put(e); };
    Z.onpointermove = (e) => {
      if (e.pointerId !== id) return; put(e); (e.getCoalescedEvents ? [...e.getCoalescedEvents(), e] : [e]).forEach((q) => { const dx = q.clientX - x0, dy = q.clientY - y0, d = Math.hypot(dx, dy); if (d >= 5) { steer(Math.atan2(dy, dx)); pad.m = Math.min(1, .5 + d / 32); } if (d > LEASH) { x0 += dx * (1 - LEASH / d); y0 += dy * (1 - LEASH / d); } });
      if (pad.m) { K.style.transform = `rotate(${stick}rad)`; S.classList.add('dash'); if (!slid) { slid = true; $('pslide').hidden = true; } } if (performance.now() - sent > 15) send();
    };
    Z.onpointerup = Z.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; pad.m = 0; S.classList.remove('on', 'dash'); send(); };
    B.onpointerdown = go; const R = $('pgrip'); if (R) R.onpointerdown = go; // sideways, everything on the right is the button: your eyes are on the big screen
    const box = $('pad'), tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200); if ($('tfield')) enter();
  }
  // Up on the phone is up in the picture, whichever way the field lies.
  const steer = (a) => { stick = a; pad.a = a + (arena && arena.view ? arena.view.turn() : 0); };
  const go = () => { if (since() < 0 || me.dead || me.held) return; pad.n = (pad.n + 1) % 256; const B = $('cfgo'); buzz(me.flag || me.dash >= 100 ? 25 : 8); if (B) { B.classList.add('on'); setTimeout(() => B.classList.remove('on'), 160); } send(); };
  // A keyboard, for whoever plays on a computer.
  const down = new Set(), KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'go', ShiftLeft: 'go', ShiftRight: 'go', KeyE: 'go' };
  const key = (on) => (e) => { const k = KEYS[e.code]; if (!k || !$('pad') || !up() || e.metaKey || e.ctrlKey || (e.target && /INPUT|SELECT/.test(e.target.tagName))) return; e.preventDefault(); if (e.repeat) return; document.documentElement.classList.add('keys'); if (k === 'go') { if (on) go(); return; } if (on) down.add(k); else down.delete(k); const x = down.has('r') - down.has('l'), y = down.has('d') - down.has('u'); pad.m = x || y ? 1 : 0; if (pad.m) steer(Math.atan2(y, x)); send(); };
  [window, P.seat ? window.parent : null].filter(Boolean).forEach((w) => { w.addEventListener('keydown', key(true)); w.addEventListener('keyup', key(false)); w.addEventListener('blur', () => { if (down.size) { down.clear(); pad.m = 0; } }); });

  /* ---------- the match, on this phone ---------- */
  let arena = null; const lost = makeLost();
  const look = (pid) => ({ name: pid.startsWith('cpu-') ? 'Computer' : P.plain(pid) });
  const pips = (k, won_) => Array.from({ length: T.wins }, (_, i) => `<i class="${i < won_[k] ? 'on' : ''}"></i>`).join('');
  // My own team is always on the left, and my own half of the field at the bottom.
  const field = (st, t) => { const side = (k, i) => `<div class="cft t${k}"><div><b>${TEAMS[k].name}</b><span class="pips" id="ap${i}">${pips(k, won())}</span></div><span class="cfn" id="afl${i}">${slots(k, 0, T.first)}</span></div>`; return `<div class="pad cfpad cfarena t${t}" id="pad"><div id="tfield"><canvas id="cfa"></canvas></div>
    <div class="cfh cfhud">${side(t, 0)}<strong id="aclock"></strong>${side(1 - t, 1)}</div><div class="cfset"><div class="ahint" id="ahint"></div><span id="tsk">${skipper()}</span>${P.badge()}</div>
    <canvas id="cfmap" width="80" height="160" aria-hidden="true"></canvas>${thumbs()}<div class="pout" id="pout"></div><div class="cfs" id="cfs"></div><div class="cfo" id="cfo"></div></div>`; };
  const won = () => { const st = P.st(); return st.won || P.won() || [0, 0]; };
  function enter() {
    const st = P.st(); if (arena && arena.view) arena.view.stop(); const t = team() || 0, b = P.seat, mirror = b ? null : makeMirror({ who: st.who || Object.entries(st.teams || {}), crew: st.crew || 0, map: st.r.m, goal: st.r.g, tw: st.tw, wild: st.r.w, T, me: P.me, at: st.at });
    arena = { at: `${st.at}`, t, mirror, view: null, sim: mirror && mirror.sim, last: 0, tags: 0, wins: 0, by: '', map: 0, res: false, off: null, score: '' }; if (mirror) show(mirror.sim); if (window.__peek) window.__mine = arena; requestAnimationFrame(loop);
  }
  function show(sim) { arena.sim = sim; arena.view = makeView({ canvas: $('cfa'), sim, look, calm, me: P.me }); }
  function loop(ms) {
    const A = arena, box = $('tfield'), st = P.st(); if (!A || !box || !st || A.at !== `${st.at}`) { leave(); return; } requestAnimationFrame(loop); const dt = A.last ? Math.min(.1, (ms - A.last) / 1000) : 0; A.last = ms; const g = since(), run = st.phase === 'run', b = boss();
    if (!A.view) { if (!b || b.at !== A.at) return; show(b.sim); } if (b && b.at === A.at && b.sim !== A.sim) { A.view.stop(); $('cfa').replaceWith(Object.assign(document.createElement('canvas'), { id: 'cfa' })); show(b.sim); }
    if (!P.seat) document.documentElement.classList.toggle('tiding', true);
    const M = A.mirror, quiet = lost(!!M && run && g > 1 && g < long() && M.quiet > QUIET) /* the leader's phone is locked, or its page reloads: everything keeps still until it's back */, on = run && g > 0 && g < long() && !quiet; let E = [];
    if (M) {
      if (st.who) M.crew(st.who, st.crew || 0); const straight = link && link.up();
      if (straight) { if (A.off) { A.off(); A.off = null; } } else if (!A.off && ms - (A.since || (A.since = ms)) > 2500) A.off = P.net.on('ans/rtc-all', (v) => { if (!(link && link.up())) M.pieces(v); });
      M.step(dt, pad, on, link ? link.rtt : 0); E = M.sim.take();
    } else if (b) E = b.take();
    E.forEach(happened); const p = A.sim.get(P.me); if (p) { const q = p.flag < 0 && !(p.dead > 0) && !p.held && p.dash >= .98 ? A.sim.prey(p) : null; mine({ dash: Math.round(p.dash * 100), dead: p.dead > 0 ? Math.max(1, Math.ceil(p.dead)) : 0, by: M ? A.by : p.by, flag: p.flag >= 0 ? 1 : 0, held: p.held ? 1 : 0, big: p.big ? 1 : 0, stun: p.stun > 0 ? 1 : 0, away: A.sim.deep(p) > 0 ? 1 : 0, tags: M ? A.tags : p.tags, wins: M ? A.wins : p.wins, prey: q && A.sim.can(p, q) ? 1 : 0 }); }
    const near = run && g > -2.2; A.view.wide(!near); const hud = document.querySelector('.cfhud'), tall = innerHeight > innerWidth; // Before the start and after the end the whole field shows, above the thumbs, so nothing lies over anybody. The card with your team sits in the middle of it.
    const B = $('cfgo').getBoundingClientRect(), start = run && !near, skip = start && tall && st.secs ? 54 : 0 /* the button to skip the practice */, beside = start && !tall && innerHeight < 500, top = hud.offsetTop + hud.offsetHeight + (near ? 0 : 8) + skip, low = near ? (tall ? innerHeight * .2 : 0) : run && tall ? innerHeight - B.top + 8 : P.seat ? 84 : 20, side = beside ? [172, innerWidth - B.left + 6] : [0, 0], under = beside && st.secs ? 30 : 0; A.view.size(box.clientWidth, box.clientHeight, [top, side[0], low, side[1]]); const at = [top + under, low, ...side]; if (!near && A.low !== at.join()) { A.low = at.join(); ['--a0', '--a1', '--al', '--ar'].forEach((k, i) => $('pad').style.setProperty(k, `${at[i]}px`)); }
    // The stick keeps pointing the same way on the screen when the phone is turned.
    if (pad.m && $('pstick').classList.contains('on')) pad.a = stick + A.view.turn(); A.view.frame(Math.min(dt, .05), run && g < 0);
    if (run && !quiet) clock(g); if (ms - A.map > 120) { A.map = ms; map(); } if (st.phase === 'done' && !A.res) { A.res = true; result(st); }
  }
  function leave() { lost(false); document.documentElement.classList.remove('tiding'); if (!arena) return; if (arena.view) arena.view.stop(); if (arena.off) arena.off(); arena = null; if (P.seat) { try { window.parent.SNATCH.band(0); } catch { /* closing */ } } }
  function happened(e) {
    const A = arena, my = e.id === P.me, by = e.by === P.me; A.view.react(e); const ours = e.team === A.t, name = (id) => (!id || id.startsWith('cpu-') ? 'The computer' : esc(P.plain(id)));
    if (e.k === 'tag') { if (my) A.by = e.by; if (by) A.tags++; if (my || by) play('bonk'); } else if (e.k === 'grab') { play(ours ? 'climb' : 'gasp'); if (my) hint('You have the flag! Run home!'); else if (ours) hint(`${name(e.id)} has the flag. Help them!`); else hint('They have your flag. Tag them!'); }
    else if (e.k === 'win') { if (my) A.wins++; play(ours ? 'cheer' : 'time'); const two = A.sim.chaos.on('gold', A.sim.clock()); hint(ours ? `${my ? 'You' : name(e.id)} brought ${two ? 'it home. That counts twice!' : 'it home!'}` : two ? 'They got two' : 'They got one'); } else if (e.k === 'save') { play('closed'); if (e.team === A.t) hint('Your flag is safe'); } else if (e.k === 'free') { if (my || by) play('ding'); } else if (e.k === 'throw' || e.k === 'catch') { if (my) play(e.k === 'throw' ? 'undo' : 'pop'); }
    else if ((e.k === 'bump' || e.k === 'clash') && (my || by)) play('hit'); else if (e.k === 'dash' && my) play('squirt'); else if (e.k === 'jump' && my) play('boing'); else if (e.k === 'big') { if (my) { buzz([60, 40, 160]); hint('You’re a giant! Bump them over'); } } else if (e.k === 'cue') { play('surge'); hint(e.say); }
  }
  function shout(t, k = -1, ms = 1100) { const b = $('cfs'); if (!b) return; b.innerHTML = `<b class="${k < 0 ? '' : `t${k}`}">${t}</b>`; const e = b.firstChild; e.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }] : [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1, offset: .26 }, { transform: 'scale(1.03)', opacity: 1, offset: .84 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { if (e.isConnected) e.remove(); }; }
  // One line below the score, always in the same place: what just happened, else the surprise that's going on, else what to do. A surprise that's about to start goes before everything.
  let said = null; const hint = (t) => { said = { t, at: performance.now() }; };
  function line(g) {
    const e = $('ahint'), S = arena.sim, w = g > 0 ? S.chaos.now(S.clock()) : null, p = S.get(P.me), just = said && performance.now() - said.at < 2400 ? said.t : '', soon = w && w.wait > 0, theirs = S.flags.some((f) => f.at === 'held' && f.team === arena.t); if (!e) return;
    const h = g < 0 ? '' : soon ? wildLine(w) : just || (p && p.big ? 'You’re a giant! Bump them over' : w ? wildLine(w) : p && p.flag >= 0 ? 'You have the flag! Run home!' : theirs ? 'They have your flag. Tag them!' : AIM);
    if (e._h !== h) { e._h = h; e.innerHTML = h; } e.classList.toggle('on', !!h); e.classList.toggle('ev', !!w && (soon || !just)); if (w) e.style.setProperty('--l', w.left);
    $('tfield').classList.toggle('wild', !!w && !soon); const k = w ? `${w.i}${soon ? 'a' : 'b'}` : ''; if (k !== was.wild) { was.wild = k; if (k) { play(wildSound(w)); buzz(soon ? 30 : [40, 40, 40]); } }
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function clock(g) {
    const A = arena, st = P.st(), left = Math.max(0, Math.ceil(long() - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('aclock'), text = mmss(g < 0 ? long() : left), S = A.sim.score; if (c.textContent !== text) c.textContent = text; c.classList.toggle('hurry', left <= 10 && g > 0 && !st.secs);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); play('beep'); } was.n = n; } else if (!was.go) { was.go = 1; if (g < 2) { shout('Go!', -1, 900); play('horn'); } }
    if (st.ot && !was.ot) { was.ot = 1; shout('Next flag wins!', -1, 1600); play('go'); } const b = boss(); if (b) b.band(g < 0 ? 0 : st.secs ? 1 : left <= 25 || st.ot || Math.max(...S) >= T.first - 1 ? 2 : 1);
    if (A.score !== S.join()) { const old = A.score.split(',').map(Number); [A.t, 1 - A.t].forEach((k, i) => { $(`afl${i}`).innerHTML = slots(k, S[k], T.first, A.score && S[k] > old[k] && !calm); }); A.score = S.join(); }
    line(g);
  }
  // The whole field, small: day and night, my team, and the flags.
  function map() {
    const A = arena, c = $('cfmap'); if (!c) return; const tall = innerHeight > innerWidth, w = tall ? 80 : 160, h = tall ? 160 : 80; if (c.width !== w) { c.width = w; c.height = h; }
    const y = c.getContext('2d'), S = A.sim, l = S.line(); y.setTransform(1, 0, 0, 1, 0, 0); y.translate(w / 2, h / 2); y.rotate(-A.view.turn()); y.translate(-W / 2, -H / 2); y.fillStyle = '#FFE08A'; y.fillRect(0, 0, l, H); y.fillStyle = '#4A4DB8'; y.fillRect(l, 0, W - l, H); y.fillStyle = 'rgba(26,17,64,.28)'; S.walls.forEach((r) => y.fillRect(...r)); y.fillStyle = '#38B6E8'; S.pools.forEach((r) => y.fillRect(...r)); if (P.st().phase !== 'run') return;
    const dot = (x, z, r, f, s, b = 2) => { y.beginPath(); y.arc(x, z, r, 0, 7); y.fillStyle = f; y.fill(); y.lineWidth = b; y.strokeStyle = s; y.stroke(); }; if (S.goal === 'one') S.circles.forEach(([a, b], k) => dot(a, b, 8, 'rgba(255,255,255,.35)', TEAMS[k].c)); S.P.forEach((p) => { if (p.team === A.t && !(p.dead > 0) && p.id !== P.me) dot(p.x, p.y, 3.6, TEAMS[p.team].c, TEAMS[p.team].dark); }); const p = S.get(P.me); if (p && !(p.dead > 0)) dot(p.x, p.y, 5.5, '#fff', TEAMS[p.team].dark, 3);
    S.flags.forEach((f) => { const q = f.at === 'home' ? 1 : 1.15 + Math.sin(performance.now() / 120) * .2, k = f.team < 0 ? '#FF3D8B' : TEAMS[f.team].c, a = A.view.turn(); y.save(); y.translate(f.x, f.y); y.rotate(a); y.scale(q, q); y.beginPath(); y.moveTo(-1.6, 6); y.lineTo(-1.6, -9); y.lineTo(9, -5); y.lineTo(-1.6, -.5); y.lineJoin = 'round'; y.lineWidth = 5; y.strokeStyle = '#fff'; y.stroke(); y.fillStyle = k; y.fill(); y.lineWidth = 2; y.strokeStyle = '#1A1140'; y.stroke(); y.restore(); });
  }
  // The whole field comes into view, and then it says who took it.
  function result(st) {
    const A = arena, t = A.t, S = st.score || [0, 0], old = P.now() - st.t0 > 5000, L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), later = (ms, f) => (old || calm ? f() : setTimeout(() => { if (arena === A) f(); }, ms)), e = $('pad'), b = boss(), all = Math.max(...S) >= T.first; if (b) b.band(0); if (A.view) A.view.cheer(st.win); pad.m = 0;
    e.classList.add('over'); $('tfield').classList.remove('wild'); $('ahint').classList.remove('on'); $('aclock').textContent = ''; $('pout').innerHTML = ''; [t, 1 - t].forEach((k, i) => { $(`afl${i}`).innerHTML = slots(k, S[k], T.first); }); if (!old) { shout(all ? `${TEAMS[st.win].name} has all ${T.first}!` : 'Time!', all ? st.win : -1, 1600); play('horn'); }
    later(1900, () => {
      if (!$('cfo')) return; $('ap0').innerHTML = pips(t, st.won); $('ap1').innerHTML = pips(1 - t, st.won); const best = (k) => { const q = Math.max(0, ...L.map((x) => x[k])); return q ? L.filter((x) => x[k] === q)[0] : null; }, row = (h, k) => { const x = best(k); return x ? `<p><small>${h}</small><span>${P.who(x.pid)}</span><b>${x[k]}</b></p>` : ''; };
      $('cfo').innerHTML = `<div class="cfw ${st.win < 0 ? '' : `t${st.win}`}">${crowd(st, 4)}<h1>${headline(st, t)}</h1><p>${tally(st)}. ${over(st) ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${T.wins} rounds`}</p>${r && (r.p || did(r)) ? `<p class="yours"><b>+${fmt(r.p)}</b>${did(r)}</p>` : ''}${L.length > 1 ? `<div class="cfa">${row('Flags home', 'w')}${row('Most tags', 'k')}</div>` : ''}<div id="cfswap"></div></div>`; live(); if (!old) { buzz(st.win === t ? [40, 60, 40, 60, 120] : 60); play(st.win === t || P.seat ? (over(st) ? 'fanfare' : 'toot') : 'time'); }
    });
  }

  const set = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  let wild = {}; // the surprises of this round, on a phone that's only the controls
  function live() {
    const st = P.st(), e = $('pad'); if (st && st.phase === 'done' && $('cfswap')) set('cfswap', swap(st)); if (!e || !st || !up()) return; const g = since(), t = team(), n = Math.ceil(-g), it = mapOf(st.r.m), goal = GOALS.two, B = $('cfgo'); if (t === undefined) return;
    const who = me.by ? (me.by.startsWith('cpu-') ? ' by the computer' : ` by ${P.nameOf(me.by)}`) : '', verb = me.flag ? 'throw' : me.prey ? 'tag' : 'dash';
    e.classList.toggle('dead', me.dead > 0 || !!me.held); e.classList.toggle('loot', !!me.flag); B.style.setProperty('--ink', `${me.flag || me.dash === undefined ? 100 : me.dash}%`); B.classList.toggle('full', !!me.flag || me.dash === undefined || me.dash >= 98); B.classList.toggle('hot', verb !== 'dash'); set('cfgw', ICON[verb] + WORD[verb]);
    set('tsk', skipper()); if (!arena) e.classList.toggle('far', g < -1.2); const out = me.held ? (st.tw === 'jail' ? ['Locked up!', 'A teammate can free you'] : ['Frozen!', 'A teammate’s touch frees you']) : me.dead ? [`Tagged${who}!`, me.by ? 'You were on their half' : 'Back to base'] : null;
    if (arena) { const first = !!st.secs || +String(st.key).split('-')[1] === 1, keys = document.documentElement.classList.contains('keys') || matchMedia('(hover:hover) and (pointer:fine)').matches; return set('pout', g < -2.6 ? `<div class="aside"><p>${st.secs ? 'Practice. Nothing counts yet' : `Round ${esc(String(st.key).split('-')[1])}, ${it.name}`}</p><h1>You’re ${TEAMS[t].name}</h1><p>${first ? (keys ? 'Arrow keys to run. Space to dash, tag and throw.' : 'Run into their flag, then bring it home. Dash to tag.') : `<b>${goal[0]}.</b> ${goal[1]}`}</p>${first ? `<p><b>${RULE}</b></p>` : `<p>${it.say}</p>`}${P.badge()}</div>` : g > 0 && out ? `<h1>${out[0]}</h1><p>${out[1]}</p>${me.dead ? `<h2>${me.dead}</h2>` : ''}` : ''); }
    if (wild.at !== st.at) wild = { at: st.at, of: makeWild(st.r.w, st.r.m) }; const w = g > 0 ? wild.of.now(g) : null;
    set('pside', `<b>${TEAMS[t].name}</b>${st.secs ? '<span class="ptry">Practice. Nothing counts yet</span>' : me.flag ? 'You have the flag! Run!' : (w ? `<span class="pwild">${wildLine(w)}</span>` : P.badge() || it.name)}`);
    set('pout', g < 0 ? `<h1>You’re ${TEAMS[t].name}</h1><p>You start on the ${t ? 'right' : 'left'}. Find your face!</p><h2>${n}</h2>` : out ? `<h1>${out[0]}</h1><p>${out[1]}</p>${me.dead ? `<h2>${me.dead}</h2>` : ''}` : me.flag ? '<h1>Run home!</h1><p>Throw it if they’re close</p>' : me.big ? '<h1>You’re a giant!</h1><p>Bump them over</p>' : '');
  }
  return { up, view };
}
