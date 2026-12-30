// Tide on a phone. Two ways, with the same thumbs: a trackpad on the left, Splat and Wave on the right.
// With a big screen, the phone is only the controls, one big patch of your team's color. With no big screen it's the whole battle, seen from right behind you.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { turnNote } from './turn-note.js';
import { TEAMS, GOALS, amount, ended, filled, RING, KITS, mapOf, packPad, readMe } from './tide-rules.js';
import { callScreen } from './tide-link.js';
import { makeMirror } from './tide-mirror.js';
import { makeView } from './tide-view.js';
import { makeLost, QUIET } from './gone.js';
import { makeEars, cueOf, OUT } from './tide-ears.js';

// With a big screen the phone is a gamepad, and that's best sideways. A web page can't turn an iPhone, so it asks (tide.css shows this only on a phone held upright). Upright works too.
export const TURN = turnNote();

export function makePad(P) {
  const { G, big } = P, T = G.tide, $ = (id) => document.getElementById(id), pad = { a: 0, m: 0, fire: false, waves: 0 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let link = null, ref = '', me = {}, was = {}, sent = 0, wait = 0, stick = 0;
  // The weapon I want next. It stays the same until I pick another.
  let pick = 0; try { pick = Math.min(T.kits.length - 1, Math.max(0, +localStorage.getItem('tide-kit') || 0)); } catch { /* private window */ }
  const holding = () => (me.kit === undefined ? pick : me.kit), buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, team = () => ((P.st() || {}).teams || {})[P.me], since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const up = () => { const st = P.st(); return !!st && st.phase === 'fight'; }, long = () => P.st().secs || T.seconds; // the practice battle is a short one
  // The leader's phone has the battle on the page behind this one, so nothing has to travel.
  const boss = () => { try { return P.seat && window.parent.TIDE && window.parent.TIDE.sim ? window.parent.TIDE : null; } catch { return null; } };
  const send = () => { sent = performance.now(); const text = `${packPad(pad)},${link ? Math.round(link.rtt) : 0},${pick}`, b = boss(); if (b) b.pad(P.me, text); else if (link) link.send(text); };
  // The line to the big screen (or the leader's phone) opens as soon as this game does, so it's there when the battle starts. A reloaded one needs a new line.
  setInterval(() => {
    const st = P.st(), on = !!st && st.game === 'tide' && P.joined() && !P.seat; if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); }
  }, 400);
  setInterval(() => { if (up() && $('pad') && performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pad.m = 0; pad.fire = false; } });

  // Sound: the leader's comes from the page behind, everybody else hears only what happens to them.
  const play = (n) => { const b = boss(); if (b) b.sfx(n); else if (P.sfx) P.sfx.play(n); };
  function hear(data) { if (typeof data !== 'string' || data[0] === 'E') { if (arena && arena.mirror) arena.mirror.hear(data); return; } if (!P.alone()) mine(readMe(data)); }
  // How my own player is doing.
  function mine(now) {
    const old = me; me = now; if (!$('pad')) return; const quiet = !!arena;
    if (me.hits > (old.hits || 0) && !me.dead) { buzz(35); const e = $('pad'); e.classList.remove('ouch'); void e.offsetWidth; e.classList.add('ouch'); }
    if (me.dead && !old.dead) { buzz([90, 40, 160]); if (!quiet) P.tone([233, 175, 131]); } if (!me.dead && old.dead) { buzz(30); P.tone([392, 523]); }
    if (me.kills > (old.kills || 0)) { buzz([25, 25, 25]); P.tone([784, 1047]); } if (me.wave >= 100 && !(old.wave >= 100)) { buzz([20, 30, 20]); P.tone([523, 659, 784]); }
    live();
  }
  function view(base) {
    const st = P.st(), t = team(), here = `${base}|pad${st.tk}`; if (P.alone()) { if (st.phase === 'fight' ? t !== undefined : arena && arena.at === `${st.at}` && $('tfield')) return { key: here, bind, live, html: field(st, t || 0) }; } else if (st.phase !== 'done' && t !== undefined) return { key: `${here}${t}`, bind, live, html: buttons(t) };
    if (st.phase === 'done') return done(base); return { key: `${base}|wait`, html: big(P.art, 'You’re in the next battle', P.alone() ? '' : 'Watch the big screen') };
  }
  // Pick a weapon along the top: while everybody waits for the start, and while I'm out. On the gamepad (a phone held sideways, with a big screen) they're always there, between the thumbs.
  function choose(k) { if (k === pick || !T.kits[k]) return; pick = k; try { localStorage.setItem('tide-kit', k); } catch { /* private window */ } buzz(20); P.tone([523 + k * 88]); send(); live(); }
  const shelf = (later) => `<div class="pshelf"><div role="group" aria-label="Your weapon">${T.kits.map((k, i) => `<button type="button" data-kit="${i}" aria-pressed="${i === pick}">${KITS[i]}<b>${k.name}</b></button>`).join('')}</div><p>${later ? 'Yours after the next time you’re out' : T.kits[pick].note}</p></div>`;
  const RUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', SLIDE = '<svg viewBox="0 0 64 28" aria-hidden="true"><path d="M20 5L10 14l10 9M44 5l10 9-10 9M12 14h40"/></svg>', SURF = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 25C6 12 13 5 21 5c6 0 9 4 9 8 0 3-2 5-4.5 5-2 0-3.5-1.3-3.5-3-3 1-4 5 0 10z"/></svg>';
  const thumbs = () => `<div class="pzone" id="pzone"><div class="pstick" id="pstick"><i>${RUN}</i></div><span class="pslide" id="pslide"${slid ? ' hidden' : ''}>${SLIDE}Slide to run</span></div><div class="pbtn"><button type="button" class="pwave" id="pwave" aria-label="Wave"><i></i><b>${SURF}Wave</b></button><button type="button" class="pfire" id="pfire" aria-label="Splat"><i></i><b><span id="pnow">${KITS[pick]}</span>Splat</b></button></div><div class="pkit" id="pkit"></div>`;
  // Skipping the practice battle (phone.js). On a phone held upright with a big screen, the button is in the bar at the top.
  const skipper = () => (!P.st().secs ? '' : P.passed() ? '<b class="tw">Waiting for the others</b>' : '<button type="button" class="tw tskip" data-skip>Skip practice</button>');
  const buttons = (t) => `<div class="pad only t${t}" id="pad"><div class="pdish" aria-hidden="true">${RUN}${RUN}${RUN}${RUN}</div><div class="pgrip" id="pgrip"></div><div class="pside" id="pside"></div>${thumbs()}<div class="pout" id="pout"></div><span class="oskip" id="tsk">${skipper()}</span>${TURN}</div>`;
  // The result on a phone that only had the controls. It waits until the big screen has told it.
  function done(base) {
    const st = P.st(), left = P.alone() ? 0 : st.t0 + 3400 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, 'Time!', 'Look up. Who has more?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next battle!') };
    return { still: 'done', key: `${base}|done${P.side()}`, html: `<div class="myteam tide t${r.team}">${big(P.art, headline(st, r.team), tally(r))}${swap(st)}</div>` };
  }
  // Between two rounds everybody can go to the other side (phone.js sends it). Not when I'm the only one here.
  const last = (st) => +String(st.key).split('-')[1] >= T.rounds;
  const swap = (st) => { const t = P.side(), n = (st.teams || {})[P.me]; if (over(st) || last(st) || t === undefined || Object.keys(st.teams || {}).length < 2) return ''; return `<button type="button" class="tdside" data-team="${1 - t}">${t === n ? `Switch to ${TEAMS[1 - t].name}` : `You’re ${TEAMS[t].name} next round. Undo`}</button>`; };
  const over = (st) => Math.max(...st.won) >= T.wins, headline = (st, t) => (st.win < 0 ? 'Dead even!' : st.win === t ? (over(st) ? `${TEAMS[t].name} wins the battle!` : `${TEAMS[t].name} takes it!`) : over(st) ? 'They won this time' : 'They got this one');
  const deeds = (r) => `You ${r.k ? `splatted ${r.k}` : 'splatted nobody'}${r.d ? ` and got splatted ${r.d === 1 ? 'once' : r.d === 2 ? 'twice' : `${r.d} times`}` : ''}.`, tally = (r) => `You painted ${r.a}% of the floor. ${deeds(r)}`;

  /* ---------- the thumbs ---------- */
  const LEASH = 20; let slid = false;
  function bind() {
    pad.m = 0; pad.fire = false; was = {}; me = {}; const Z = $('pzone'), S = $('pstick'), K = S.firstChild; let id = null, x0 = 0, y0 = 0;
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
    const F = $('pfire'), V = $('pwave'); F.onpointerdown = (e) => { grab(e, F); shoot(true); }; F.onpointerup = F.onpointercancel = () => shoot(false); V.onpointerdown = surf;
    // Sideways, everything on the right is Splat, and close to Wave it's Wave. Your eyes are on the big screen, so a thumb that's a little off still counts.
    const R = $('pgrip'); if (R) { R.onpointerdown = (e) => { const far = (b) => { const r = b.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width; }; if (far(V) < .8 && far(V) < far(F)) surf(); else { grab(e, R); shoot(true); } }; R.onpointerup = R.onpointercancel = () => shoot(false); }
    $('pkit').onpointerdown = (e) => { const b = e.target.closest('[data-kit]'); if (b) choose(+b.dataset.kit); };
    const box = $('pad'), tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200); if ($('tfield')) enter();
  }
  // Up on the phone is up in the picture, whichever way the floor lies.
  const steer = (a) => { stick = a; pad.a = a + (arena && arena.view ? arena.view.turn() : 0); };
  const shoot = (on) => { pad.fire = on; const F = $('pfire'); if (F) F.classList.toggle('on', on); send(); };
  const surf = () => { const V = $('pwave'); if (!V || me.wave < 100 || me.dead || since() < 0) return; pad.waves++; buzz(60); V.classList.add('on'); setTimeout(() => V.classList.remove('on'), 250); send(); };
  // A keyboard, for whoever plays on a computer.
  const down = new Set(), KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'fire', ShiftLeft: 'wave', ShiftRight: 'wave', KeyE: 'wave', Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 4 };
  const key = (on) => (e) => { const k = KEYS[e.code]; if (!k || !$('pad') || !up() || e.metaKey || e.ctrlKey || (e.target && /INPUT|SELECT/.test(e.target.tagName))) return; e.preventDefault(); if (e.repeat) return; document.documentElement.classList.add('keys'); if (k > 0) { if (on) choose(k - 1); return; } if (k === 'fire') return shoot(on); if (k === 'wave') { if (on) surf(); return; } if (on) down.add(k); else down.delete(k); const x = down.has('r') - down.has('l'), y = down.has('d') - down.has('u'); pad.m = x || y ? 1 : 0; if (pad.m) steer(Math.atan2(y, x)); send(); };
  [window, P.seat ? window.parent : null].filter(Boolean).forEach((w) => { w.addEventListener('keydown', key(true)); w.addEventListener('keyup', key(false)); w.addEventListener('blur', () => { if (down.size) { down.clear(); pad.m = 0; } }); });

  /* ---------- the battle, on this phone ---------- */
  let arena = null; const lost = makeLost();
  function face(pid, team) { const name = pid.startsWith('cpu-') ? 'Computer' : P.plain(pid); return { name, head: P.bob(pid, team === undefined ? '' : TEAMS[team].c), av: (name[0] || '?').toUpperCase() }; }
  const pips = (k, won) => Array.from({ length: T.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join('');
  // My own team is always on the left, and my own side of the floor at the bottom.
  const field = (st, t) => `<div class="pad tarena t${t}" id="pad"><div id="tfield"><canvas id="aa"></canvas><canvas id="ab"></canvas></div>
    <div class="ahud"><div class="tdr m${t}" id="abar"><i></i><i></i><b id="an0"></b><b id="an1"></b><strong id="aclock"></strong></div><div class="aset"><span class="pips" id="ap0">${pips(t, won())}</span><span id="atw"><span id="tsk">${skipper()}</span>${P.badge()}${st.r.g === 'hold' ? `<b class="tw">${GOALS.hold[0]}</b>` : ''}</span><span class="pips" id="ap1">${pips(1 - t, won())}</span></div></div>
    <canvas id="amap" width="80" height="160" aria-hidden="true"></canvas>${thumbs()}<div class="ahint" id="ahint"></div><div class="pout" id="pout"></div><div class="tds" id="tds"></div><div class="tdo" id="tdo"></div></div>`;
  const won = () => { const st = P.st(); return st.won || P.won() || [0, 0]; };
  function enter() {
    const st = P.st(); if (arena && arena.view) arena.view.stop(); const t = team() || 0, b = P.seat, mirror = b ? null : makeMirror({ who: st.who || Object.entries(st.teams || {}), crew: st.crew || 0, map: st.r.m, goal: st.r.g, tw: st.tw, T, me: P.me, at: st.at });
    arena = { at: `${st.at}`, t, mirror, view: null, sim: mirror && mirror.sim, last: 0, line: -1, asked: 0, kills: 0, hits: 0, shot: 0, map: 0, res: false, off: null }; if (mirror) show(mirror.sim); requestAnimationFrame(loop);
  }
  function show(sim) { arena.sim = sim; arena.view = makeView({ floor: $('aa'), top: $('ab'), sim, look: face, calm, me: P.me }); arena.ears = makeEars(sim, play, P.me); }
  function loop(ms) {
    const A = arena, box = $('tfield'), st = P.st(); if (!A || !box || !st || A.at !== `${st.at}`) { leave(); return; } requestAnimationFrame(loop); const dt = A.last ? Math.min(.1, (ms - A.last) / 1000) : 0; A.last = ms; const g = since(), fight = st.phase === 'fight', b = boss();
    if (!A.view) { if (!b || b.at !== A.at) return; show(b.sim); } if (b && b.at === A.at && b.sim !== A.sim) { A.view.stop(); $('aa').replaceWith(Object.assign(document.createElement('canvas'), { id: 'aa' })); show(b.sim); }
    if (!P.seat) document.documentElement.classList.toggle('tiding', true);
    const M = A.mirror, quiet = lost(!!M && fight && g > 1 && g < long() && M.quiet > QUIET) /* the leader's phone is locked, or its page reloads: everything keeps still until it's back */, on = fight && g > 0 && g < long() && !quiet; let E = [];
    if (M) {
      if (st.who) M.crew(st.who, st.crew || 0); const straight = link && link.up();
      if (straight) { if (A.off) { A.off(); A.off = null; } if (link.lines !== A.line) { A.line = link.lines; M.again(); } if (!M.full && ms - A.asked > 450) { A.asked = ms; link.ask(`?${M.stamp}`); } } else if (!A.off && ms - (A.since || (A.since = ms)) > 2500) A.off = P.net.on('ans/rtc-all', (v) => { if (!(link && link.up())) M.pieces(v); });
      M.step(dt, pad, on, link ? link.rtt : 0); E = M.sim.take();
    } else if (b) E = b.take();
    E.forEach(happened); if (on) A.ears(); const p = A.sim.get(P.me); if (p) mine({ ink: p.ink, wave: p.wave, dead: p.dead > 0 ? Math.max(1, Math.ceil(p.dead)) : 0, by: M ? A.by : p.by, hits: M ? A.hits : p.hits, kills: M ? A.kills : p.kills, big: p.big > 0 ? 1 : 0, kit: p.kit });
    const near = fight && g > -2.4; A.view.wide(!near); $('pad').classList.toggle('far', fight && !near); const hud = document.querySelector('.ahud'), low = near ? 0 : dock(); A.view.size(box.clientWidth, box.clientHeight, [near ? hud.offsetTop + hud.offsetHeight : roof(hud.offsetTop + hud.offsetHeight), near ? 0 : 6, near ? (innerHeight > innerWidth ? innerHeight * .24 : 0) : low, near ? 0 : 6]);
    // The stick keeps pointing the same way on the screen when the phone is turned.
    if (pad.m && $('pstick').classList.contains('on')) pad.a = stick + A.view.turn(); A.view.frame(Math.min(dt, .05), fight && g < 0);
    if (fight && !quiet) clock(g); if (ms - A.map > 120) { A.map = ms; map(); } if (!fight && !A.res) { A.res = true; result(st); }
  }
  // Before the start the whole floor fits between the weapons and Splat. After the end only the buttons of the leader's page are in the way.
  const shelfUp = () => $('pkit').classList.contains('on'), tall = () => innerHeight > innerWidth;
  const roof = (h) => (shelfUp() ? $('pkit').offsetTop + $('pkit').offsetHeight + 4 : h), dock = () => (shelfUp() && tall() ? $('pad').clientHeight - $('pfire').getBoundingClientRect().top + $('pad').getBoundingClientRect().top + 6 : P.seat ? 84 : 20);
  function leave() { lost(false); document.documentElement.classList.remove('tiding'); if (!arena) return; if (arena.view) arena.view.stop(); if (arena.off) arena.off(); arena = null; if (P.seat) { try { window.parent.TIDE.band(0); } catch { /* closing */ } } }
  function happened(e) {
    const A = arena, my = e.id === P.me, by = e.by === P.me, now = performance.now(); A.view.react(e);
    if (e.k === 'shot') { if (my && now - A.shot > 95) { A.shot = now; play('squirt'); } } else if (e.k === 'hit') { if (my) A.hits++; }
    else if (e.k === 'splat') { if (my) A.by = e.by; if (by) A.kills++; if (my || by || P.seat) { play('splat'); if (OUT[e.how]) play(OUT[e.how]); } }
    else if (e.k === 'wave') { if (my || P.seat) play('surge'); } else if (e.k === 'big') { if (my || P.seat) play('climb'); if (my) shout('Giant brush!', A.t); } else if (e.k === 'drop') { play('lead'); hint('A giant brush is landing!'); }
    else if (e.k === 'spout') play('splash'); else if (e.k === 'tide') { play(cueOf(mapOf(P.st().r.m))); hint(e.say); } else if (e.k === 'hold') { if (e.team >= 0) { play('closed'); hint(e.team === A.t ? 'You have the ring!' : 'They have the ring!'); } }
    else if (e.k === 'flip') { if (e.team === A.t) play('closed'); } else if (e.k === 'wipe') { if (e.team === A.t) shout('You wiped them out!', e.team, 1500); else hint('They wiped you out!'); play('hit'); }
  }
  function shout(t, k = -1, ms = 1100) { const b = $('tds'); if (!b) return; b.innerHTML = `<b class="${k < 0 ? '' : `t${k}`}">${t}</b>`; const e = b.firstChild; e.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }] : [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1, offset: .26 }, { transform: 'scale(1.03)', opacity: 1, offset: .84 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { if (e.isConnected) e.remove(); }; }
  let hinted = 0; function hint(t) { const e = $('ahint'); if (!e) return; clearTimeout(hinted); e.textContent = t; e.classList.add('on'); hinted = setTimeout(() => e.classList.remove('on'), 2600); }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function clock(g) {
    const A = arena, left = Math.max(0, Math.ceil(long() - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('aclock'), hide = !P.st().secs && left <= T.hideSeconds && g > 0, text = mmss(g < 0 ? long() : left); if (c.textContent !== text) c.textContent = text; c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); play('beep'); } was.n = n; } else if (!was.go) { was.go = 1; if (g < 2) { shout('Paint!', -1, 900); play('horn'); } }
    const b = boss(); if (b) b.band(g < 0 ? 0 : left <= 20 ? 2 : 1); if (hide && !was.hide) { was.hide = 1; shout(`Last ${T.hideSeconds} seconds!`, -1, 1300); play('go'); }
    const s = A.sim.share(); $('abar').classList.toggle('hide', hide); if (!hide) bar(s[A.t], s[1 - A.t]);
  }
  // In a round about the ring it's seconds, not percent.
  const ringy = () => (P.st().r || {}).g === 'hold', secs = () => (ringy() ? T.holdSeconds : 0);
  const bar = (a, b) => { const e = $('abar'); e.style.setProperty('--a', filled(a, secs())); e.style.setProperty('--b', filled(b, secs())); [a, b].forEach((v, k) => { const t = amount(v, secs()), n = $(`an${k}`); if (n.textContent !== t) n.textContent = t; }); };
  // The whole floor, small, with my team on it.
  let small = null; function map() {
    const A = arena, c = $('amap'), st = P.st(); if (!c) return; const tall = innerHeight > innerWidth, w = tall ? 80 : 160, h = tall ? 160 : 80; if (c.width !== w) { c.width = w; c.height = h; } if (!small) { small = document.createElement('canvas'); small.width = 160; small.height = 80; }
    const x = small.getContext('2d'), im = x.createImageData(160, 80), X = A.sim.tex, C = [[255, 83, 64], [47, 91, 255], [240, 232, 216], [58, 70, 130], [70, 170, 210]]; for (let y = 0, o = 0; y < 80; y++) for (let k = 0; k < 160; k++, o += 4) { const j = (y * 2 * 320 + k * 2) * 4, q = C[X[j + 3] ? (X[j + 3] > 200 ? 3 : 4) : X[j] > 127 ? 0 : X[j + 1] > 127 ? 1 : 2]; im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255; } x.putImageData(im, 0, 0);
    const y = c.getContext('2d'), a = A.view.turn(); y.setTransform(1, 0, 0, 1, 0, 0); y.translate(w / 2, h / 2); y.rotate(-a); y.translate(-80, -40); y.drawImage(small, 0, 0); if (ringy()) { y.beginPath(); y.arc(...RING, 0, 7); y.lineWidth = 3.5; y.strokeStyle = '#fff'; y.stroke(); } if (st.phase === 'fight') A.sim.P.forEach((p) => { if (p.team !== A.t || p.dead > 0) return; y.beginPath(); y.arc(p.x, p.y, p.id === P.me ? 6 : 3.6, 0, 7); y.fillStyle = p.id === P.me ? '#fff' : TEAMS[p.team].dark; y.fill(); y.lineWidth = 1.6; y.strokeStyle = p.id === P.me ? TEAMS[p.team].dark : '#fff'; y.stroke(); });
  }
  // The whole floor comes into view, the bar counts up, and then it says who took it.
  function result(st) {
    const A = arena, t = A.t, a = st.share || [0, 0], old = P.now() - st.t0 > 5000, L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), later = (ms, f) => (old || calm ? f() : setTimeout(() => { if (arena === A) f(); }, ms)), e = $('pad'), b = boss(); if (b) b.band(0); pad.m = 0; pad.fire = false;
    e.classList.add('over'); $('abar').classList.remove('hide'); $('aclock').textContent = ''; $('pout').innerHTML = ''; if (!old) { bar(0, 0); shout('Time!', -1, 1300); play('horn'); }
    later(1300, () => { if (b && !old) b.roll(1500); const t0 = performance.now(), go = () => { if (!$('abar')) return; const k = old || calm ? 1 : Math.min(1, (performance.now() - t0) / 1500), q = 1 - (1 - k) ** 2; bar(a[t] * q, a[1 - t] * q); if (k < 1) requestAnimationFrame(go); }; go(); });
    later(3000, () => {
      if (!$('tdo')) return; $('ap0').innerHTML = pips(t, st.won); $('ap1').innerHTML = pips(1 - t, st.won); const best = (k) => { const q = Math.max(0, ...L.map((x) => x[k])); return q ? L.filter((x) => x[k] === q)[0] : null; }, row = (h, k, unit) => { const x = best(k); return x ? `<p><small>${h}</small><span>${P.who(x.pid)}</span><b>${x[k]}${unit}</b></p>` : ''; };
      $('tdo').innerHTML = `<div class="tdw ${st.win < 0 ? '' : `t${st.win}`}"><h1>${headline(st, t)}</h1><p>${ringy() ? 'Held the ring ' : ''}${ended(a, secs())}. ${over(st) ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${T.wins} rounds`}</p>${r ? `<p class="yours"><b>${r.a}%</b>of the floor, painted by you. ${deeds(r)}</p>` : ''}${L.length > 1 ? `<div class="tda">${row('Most paint', 'a', '%')}${row('Most splats', 'k', '')}</div>` : ''}<div id="tdswap"></div></div>`; live(); if (!old) { buzz(st.win === t ? [40, 60, 40, 60, 120] : 60); play(st.win === t || P.seat ? (over(st) ? 'fanfare' : 'toot') : 'time'); }
    });
  }

  const set = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  function live() {
    const st = P.st(), e = $('pad'); if (st && st.phase === 'done' && $('tdswap')) set('tdswap', swap(st)); if (!e || !st || !up()) return; const g = since(), t = team(), n = Math.ceil(-g), who = me.by && !me.by.startsWith('cpu-') ? P.nameOf(me.by) : 'the computer', it = mapOf(st.r.m).name, goal = GOALS[st.r.g || 'cover']; if (t === undefined) return;
    e.classList.toggle('dead', me.dead > 0); e.classList.toggle('big', !!me.big); $('pfire').style.setProperty('--ink', `${me.ink === undefined ? 100 : me.ink}%`); $('pfire').classList.toggle('dry', me.ink < (T.kits[holding()].shotInk || T.shotInk));
    // The shelf is up until just before the start, and while I'm out.
    set('tsk', skipper()); const early = g < (arena ? -2.4 : -1.2), K = $('pkit'); set('pnow', KITS[early ? pick : holding()]); set('pkit', shelf(g > 0 && !me.dead && holding() !== pick)); K.classList.toggle('on', early || (g > 0 && me.dead > 0)); K.classList.toggle('mid', !early); if (!arena) e.classList.toggle('far', early); $('pwave').style.setProperty('--ink', `${me.wave || 0}%`); $('pwave').classList.toggle('full', me.wave >= 100);
    if (arena) { const how = document.documentElement.classList.contains('keys') || matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Arrow keys to run and paint. Space to splat, Shift for a wave.' : 'Slide your thumb to run and paint. Hold Splat to shoot. Tap Wave when it glows.'; return set('pout', g < -3 ? `<div class="aside"><p>${st.secs ? 'Practice. Nothing counts yet' : `Round ${esc(String(st.key).split('-')[1])}, ${it}`}</p><h1>You’re ${TEAMS[t].name}</h1><p>${st.secs ? how : `<b>${goal[0]}.</b> ${goal[1]}`}</p>${st.secs ? '' : `<p>${mapOf(st.r.m).say}</p>`}${P.badge()}</div>` : g > 0 && me.dead ? `<h1>Splatted${me.by ? ` by ${who}` : ''}!</h1><h2>${me.dead}</h2>` : ''); }
    set('pside', `<b>${TEAMS[t].name}</b>${st.secs ? '<span class="ptry">Practice. Nothing counts yet</span>' : me.big ? 'You have the giant brush!' : P.badge() || (ringy() ? GOALS.hold[0] : it)}`);
    set('pout', g < 0 ? `<h1>You’re ${TEAMS[t].name}</h1><p>You start on the ${t ? 'right' : 'left'}. Find your face!</p><h2>${n}</h2>` : me.dead ? `<h1>Splatted${me.by ? ` by ${who}` : ''}!</h1><h2>${me.dead}</h2>` : '');
  }
  const esc = (s) => s.replace(/[^\w ]/g, '');
  return { up, view };
}
