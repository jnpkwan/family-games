// Shove on a phone. The same thumbs both ways: a trackpad on the left, one big button on the right. On your feet it shoves, on the edge it climbs, on a saucer it throws.
// With a big screen, the phone is only the controls, one big patch of your team's color. With no big screen it's the whole fight, with the controls under it.
// phone.js follows the room and draws the page. It passes in what this needs as P, the same as for Tide (tide-phone.js). The patch, the stick and the cards are styled in tide.css; shove.css has the rest.
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { turnNote } from './turn-note.js';
import { ROLES, noteOf, isFinal, ITEMS, TEAMS, HAND, TSINELAS, placeOf, goalOf, sayGoal, packPad, readMe, preyOf } from './shove-rules.js';
import { callScreen } from './tide-link.js';
import { makeMirror } from './shove-mirror.js';
import { makeView, crowd } from './shove-view.js';
import { noise, chips } from './shove.js';
import { pic } from './shove-extras-art.js';
import { makeLost, QUIET } from './gone.js';
import { bobs } from './faces.js';
import { oneThumb } from './thumb.js';
const TURN = turnNote();

export function makeGloves(P) {
  const { G, fmt, big } = P, T = G.shove, $ = (id) => document.getElementById(id), pad = { a: 0, m: 0, fire: false, taps: 0 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let link = null, ref = '', me = {}, was = {}, sent = 0, wait = 0, touched = 0, stick = 0, since0 = 0, arena = null; const lost = makeLost(); const mineToo = { hits: 0, kos: 0, saves: 0, lands: 0 };
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, team = () => ((P.st() || {}).teams || {})[P.me], since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const up = () => { const st = P.st(); return !!st && st.phase === 'fight'; }, here = () => (P.st() || {}).game === 'shove';
  // The leader's phone has the fight on the page behind this one, so nothing has to travel.
  const boss = () => { try { return P.seat && window.parent.SHOVE && window.parent.SHOVE.sim ? window.parent.SHOVE : null; } catch { return null; } };
  const send = () => { sent = performance.now(); const text = `${packPad(pad)},${link ? Math.round(link.rtt) : 0}`, b = boss(); if (b) b.pad(P.me, text); else if (link) link.send(text); };
  // The line to the big screen (or the leader's phone) opens as soon as this game does, so it's there when the fight starts. A reloaded one needs a new line.
  setInterval(() => {
    const st = P.st(), on = !!st && st.game === 'shove' && P.joined() && !P.seat; if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); }
  }, 400);
  setInterval(() => { if (here() && up() && $('pad') && performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pad.m = 0; pad.fire = false; } });

  // Sound: the leader's comes from the page behind, everybody else hears only what happens to them.
  const play = (n) => { const b = boss(); if (b) b.sfx(n); else if (P.sfx) P.sfx.play(n); };
  function hear(data) { if (typeof data !== 'string' || data[0] === 'E') { if (arena && arena.mirror) arena.mirror.hear(data); return; } if (!P.alone()) mine(readMe(data)); }
  // How my own toy is doing. The phone shakes with it.
  function mine(now) {
    if (!now) return; const old = me; me = now; if (!$('pad')) return; const loud = !arena;
    if (me.lands !== old.lands && me.lands && old.lands !== undefined) { buzz(35); if (loud) play('jolt'); const f = $('pfire'); if (f && f.animate) f.animate([{ transform: 'scale(1.16)', filter: 'brightness(1.7)' }, { transform: 'scale(1)', filter: 'none' }], { duration: 260, easing: 'ease-out' }); } if (me.hits > (old.hits || 0) && old.hits !== undefined) { buzz(45); const e = $('pad'); e.classList.remove('ouch'); void e.offsetWidth; e.classList.add('ouch'); } if (me.how !== old.how && old.how) { if (me.how === 'h') buzz([30, 30, 30, 30, 30]); else if (me.how === 'f') { buzz([160]); if (loud) play('drop'); } else if (me.how === 'u' && old.how === 'h') { buzz(30); if (loud) play('sparkle'); } else if (me.how === 'u' && old.how === 'o') { buzz([30, 40, 30, 40, 80]); if (loud) play('good'); } }
    ring(); if (me.kos > (old.kos || 0) && old.kos !== undefined) { buzz([25, 25, 60]); if (loud) play('ding'); note('Off you go!'); } if (me.saves > (old.saves || 0) && old.saves !== undefined) { buzz([25, 25, 25]); if (loud) play('sparkle'); note('You pulled them up!'); } if (me.item !== old.item && me.item && old.how) { buzz([25, 30, 40]); if (loud) play('sparkle'); const o = ITEMS[me.item]; note(o.got); if (arena) hint(o.got); } if (me.role === 'V' && old.role === 'v') buzz([20, 20, 20]); else if ((me.role || '').toLowerCase() !== (old.role || '').toLowerCase() && me.role && old.how) { buzz(me.role === 'b' ? [80, 50, 80, 50, 80] : [30, 30, 90]); if (loud) play(me.role === 'b' ? 'beep' : 'sparkle'); } live();
  }
  // The button lights up when there's somebody to hit, and beats fast when they'd go over the edge.
  let pushed = 0; function ring() {
    const F = $('pfire'), k = me.how === 'u' && since() > 0 ? me.prey || 0 : 0; if (!F || F._k === k) return; F._k = k; F.classList.toggle('lit', k > 0); F.classList.toggle('off', k > 1); if (k === 3 && !was.finish && pushed < 3) { was.finish = 1; pushed++; if (arena) hint('They’re hanging on. Shove them off!'); else note('Shove them off!'); }
  }
  let said = '', saidAt = 0; const note = (t) => { said = t; saidAt = performance.now(); };
  function view(base) {
    const st = P.st(), t = team(), id = `${base}|glove${st.tk}`; bobs.src(P.me); /* my own head is cut out by the time it's needed */ if (P.alone()) { if (st.phase === 'fight' ? t !== undefined : arena && arena.at === `${st.at}` && $('tfield')) return { key: id, bind, live, html: field(st, t || 0) }; } else if (st.phase !== 'done' && t !== undefined) return { key: `${id}${t}`, bind, live, html: buttons(t) };
    if (st.phase === 'done') return done(base); return { key: `${base}|wait`, html: big(P.art, 'You’re in the next round', P.alone() ? '' : 'Watch the big screen') };
  }
  const RUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>', SLIDE = '<svg viewBox="0 0 64 28" aria-hidden="true"><path d="M20 5L10 14l10 9M44 5l10 9-10 9M12 14h40"/></svg>';
  const FACES = { u: [HAND, 'Shove'], h: [HAND, 'Climb!'], f: [TSINELAS, 'Throw'], o: [TSINELAS, 'Throw'] };
  // What the button does right now: with a present in your arms it throws, and with something you grabbed it does that.
  const face1 = (how) => (how !== 'u' ? FACES[how] : me.role === 'p' ? [`<img src="${pic('gift0')}" alt="">`, 'Throw'] : ROLES[me.role] ? [`<img src="${pic(ROLES[me.role][0])}" alt="">`, ROLES[me.role][1]] : ITEMS[me.item] && ITEMS[me.item].tap ? [`<img src="${pic(me.item)}" alt="">`, ITEMS[me.item].tap] : FACES.u);
  const thumbs = () => `<div class="pzone" id="pzone"><div class="pstick" id="pstick"><i>${RUN}</i></div><span class="pslide" id="pslide"${slid ? ' hidden' : ''}>${SLIDE}Slide to run</span></div><div class="pbtn one"><button type="button" class="pfire" id="pfire" aria-label="Shove"><i></i><b id="pwhat">${FACES.u.join('')}</b></button></div>`;
  const skipper = () => (!P.st().secs ? '' : P.passed() ? '<b class="tw">Waiting for the others</b>' : '<button type="button" class="tw tskip" data-skip>Skip practice</button>');
  const buttons = (t) => `<div class="pad only shove t${t}" id="pad"><div class="pdish" aria-hidden="true">${RUN}${RUN}${RUN}${RUN}</div><div class="pgrip" id="pgrip"></div><div class="pside" id="pside"></div>${thumbs()}<div class="pout" id="pout"></div><span class="oskip" id="tsk">${skipper()}</span>${TURN}</div>`;
  // The result on a phone that only had the controls. It waits until the big screen has told it.
  function done(base) {
    const st = P.st(), left = P.alone() ? 0 : st.t0 + 1100 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, 'That’s it!', 'Look up. Who’s still standing?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next round!') };
    return { still: 'done', key: `${base}|done${P.side()}${st.gift ? st.gift.tk : ''}`, html: `<div class="myteam tide shove t${r.team}">${big(`<div class="svme">${crowd([P.me], r.team, mood(st, r.team))}</div>`, headline(st, r.team), `${r.p ? `+${fmt(r.p)} points. ` : ''}${tally(r)}`)}${gifts(st)}${swap(st)}</div>` };
  }
  // Between two rounds everybody can go to the other side (phone.js sends it). Not when I'm the only one here.
  const last = (st) => +String(st.key).split('-')[1] >= T.rounds, over = (st) => Math.max(...st.won) >= T.wins;
  // The team that lost picks what all of them start with. The most taps win (shove.js counts them).
  let vote = { tk: '', k: '' }; const gifts = (st) => { const g = st.gift, t = (st.teams || {})[P.me]; if (!g || t !== g.t || P.side() !== t) return ''; const L = Object.values(g.L); return `<div class="svgift"><p>Your team picks what you all start with</p>${L.map((k) => `<button type="button" data-gift="${k}" aria-pressed="${vote.tk === g.tk && vote.k === k}"><img src="${pic(k)}" alt=""><b>${ITEMS[k].name}</b></button>`).join('')}</div>`; };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-gift]'), st = b && P.st(); if (!st || !st.gift) return; vote = { tk: st.gift.tk, k: b.dataset.gift }; P.net.update(`ans/gift/${P.me}`, { tk: st.gift.tk, t: P.now(), text: vote.k }); if (P.sfx) P.sfx.play('send'); document.querySelectorAll('[data-gift]').forEach((o) => o.setAttribute('aria-pressed', o.dataset.gift === vote.k)); });
  const swap = (st) => { const t = P.side(), n = (st.teams || {})[P.me]; if (over(st) || last(st) || t === undefined || Object.keys(st.teams || {}).length < 2) return ''; return `<button type="button" class="tdside" data-team="${1 - t}">${t === n ? `Switch to ${TEAMS[1 - t].name}` : `You’re ${TEAMS[t].name} next round. Undo`}</button>`; };
  const mood = (st, t) => (st.win !== t ? 'sulk' : over(st) ? 'trophy' : 'cheer');
  const headline = (st, t) => (st.win < 0 ? 'Everybody fell!' : st.win === t ? (over(st) ? `${TEAMS[t].name} wins it all!` : `${TEAMS[t].name} takes it!`) : over(st) ? 'They won this time' : 'They got this one');
  const tally = (r, st = P.st()) => { const G0 = goalOf((st.r || {}).g), L = [r.g && G0.did ? G0.did(r.g) : '', r.k ? `knocked ${r.k} off` : '', r.s ? `pulled ${r.s} up` : ''].filter(Boolean); return L.length ? `You ${L.slice(0, 2).join(' and ')}.` : r.u ? 'You were still standing.' : r.team === st.win ? 'Your team held on.' : 'Get them next time.'; };

  /* ---------- the thumbs ---------- */
  const LEASH = 20; let slid = false;
  function bind() {
    pad.m = 0; pad.fire = false; was = {}; me = {}; const Z = $('pzone'), S = $('pstick'), K = S.firstChild; let x0 = 0, y0 = 0; Object.assign(mineToo, { hits: 0, kos: 0, saves: 0, lands: 0 });
    // iPhones would zoom, scroll, or swipe back to the last page.
    $('pad').addEventListener('touchstart', (e) => { if (!e.target.closest('a,[data-ok],[data-team],[data-skip]')) e.preventDefault(); }, { passive: false }); $('pad').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false }); $('pad').oncontextmenu = (e) => e.preventDefault();
    // The left side is a trackpad. It doesn't matter where the thumb lands, only which way it slides: the toy runs that way until the thumb slides another way, and stops when it lifts.
    // The point it slides away from follows close behind, so turning around takes a flick, not a trip back across a circle.
    const grab = (e, x) => { try { x.setPointerCapture(e.pointerId); } catch { /* fine */ } }, put = (e) => { const r = Z.getBoundingClientRect(); S.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; };
    oneThumb(Z, { down: (e) => { x0 = e.clientX; y0 = e.clientY; S.classList.add('on'); S.classList.remove('dash'); put(e); }, move: (e) => {
      put(e); (e.getCoalescedEvents ? [...e.getCoalescedEvents(), e] : [e]).forEach((q) => { const dx = q.clientX - x0, dy = q.clientY - y0, d = Math.hypot(dx, dy); if (d >= 5) { steer(Math.atan2(dy, dx)); pad.m = Math.min(1, .5 + d / 32); } if (d > LEASH) { x0 += dx * (1 - LEASH / d); y0 += dy * (1 - LEASH / d); } });
      if (pad.m) { K.style.transform = `rotate(${stick}rad)`; S.classList.add('dash'); if (!slid) { slid = true; $('pslide').hidden = true; } } if (performance.now() - sent > 15) send();
    }, up: () => { pad.m = 0; S.classList.remove('on', 'dash'); send(); } });
    const F = $('pfire'); F.onpointerdown = (e) => { grab(e, F); shove(true); }; F.onpointerup = F.onpointercancel = () => shove(false);
    // Sideways, the whole right side is the button. Your eyes are on the big screen, so a thumb that's a little off still counts.
    const R = $('pgrip'); if (R) { R.onpointerdown = (e) => { grab(e, R); shove(true); }; R.onpointerup = R.onpointercancel = () => shove(false); }
    const box = $('pad'), tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200), fill = () => { if (!box.isConnected) return; requestAnimationFrame(fill); const v = me.how === 'o' || me.how === 'h' ? me.n : pad.fire ? Math.min(1, (performance.now() - since0) / 1000 / T.charge) : 0, q = `${Math.round((v || 0) * 100)}%`; if (F._q !== q) { F._q = q; F.style.setProperty('--ink', q); F.classList.toggle('half', v >= .62); F.classList.toggle('full', v >= 1); } }; fill(); if ($('tfield')) enter();
  }
  const touch = () => { touched = performance.now(); };
  // The same as the leader's rule (shove.js): put down for a while, so the computer plays for me.
  const down = () => { const g = since(), st = P.st(); return !st.secs && g > T.idleSeconds && !pad.m && !pad.fire && performance.now() - touched > T.idleSeconds * 1000 + 300; }, HELP = '<div class="idle"><h1>The computer has your spot</h1><p>Slide or tap to take over.</p></div>';
  const steer = (a) => { touch(); stick = a; pad.a = a; };
  const shove = (on) => { if (on === pad.fire) return; touch(); pad.fire = on; if (on) { pad.taps = (pad.taps + 1) % 256; since0 = performance.now(); buzz(12); } const F = $('pfire'); if (F) F.classList.toggle('on', on); send(); };
  // A keyboard, for whoever plays on a computer.
  const held = new Set(), KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'fire', ShiftLeft: 'fire', ShiftRight: 'fire' };
  const key = (on) => (e) => { const k = KEYS[e.code]; if (!k || !here() || !$('pad') || !up() || e.metaKey || e.ctrlKey || (e.target && /INPUT|SELECT/.test(e.target.tagName))) return; e.preventDefault(); if (e.repeat) return; document.documentElement.classList.add('keys'); if (k === 'fire') return shove(on); if (on) held.add(k); else held.delete(k); const x = held.has('r') - held.has('l'), y = held.has('d') - held.has('u'); pad.m = x || y ? 1 : 0; if (pad.m) steer(Math.atan2(y, x)); send(); };
  [window, P.seat ? window.parent : null].filter(Boolean).forEach((w) => { w.addEventListener('keydown', key(true)); w.addEventListener('keyup', key(false)); w.addEventListener('blur', () => { if (held.size) { held.clear(); pad.m = 0; } }); });

  /* ---------- the fight, on this phone ---------- */
  const nameOf = (id) => (id.startsWith('cpu-') ? 'them' : esc(P.plain(id)));
  const face = (pid) => ({ name: pid.startsWith('cpu-') ? 'Computer' : P.plain(pid) });
  const pips = (k, won) => Array.from({ length: T.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join(''), won = () => { const st = P.st(); return st.won || P.won() || [0, 0]; };
  // My own team is always on the left of the count.
  const field = (st, t) => `<div class="pad tarena shove t${t}" id="pad"><div id="tfield"><canvas id="aa"></canvas><canvas id="ab"></canvas></div>
    <div class="ahud"><div class="acount"><span class="pips" id="ap0">${pips(t, won())}</span><b class="t${t}" id="an0"></b><b class="t${1 - t}" id="an1"></b><span class="pips" id="ap1">${pips(1 - t, won())}</span><small id="anl"></small></div><div class="aset"><span id="atw"><span id="tsk">${skipper()}</span>${P.badge()}</span></div></div>
    ${thumbs()}<div class="ahint" id="ahint"></div><div class="pout" id="pout"></div><div class="tds" id="tds"></div><div class="tdo" id="tdo"></div></div>`;
  function enter() {
    const st = P.st(); if (arena && arena.view) arena.view.stop(); const t = team() || 0, who = st.who || Object.entries(st.teams || {}), mirror = P.seat ? null : makeMirror({ who, crew: st.crew || 0, map: st.r.m, seed: st.r.s, n: st.size || who.length, T, skill: T.levels[st.lv] || T.levels.medium, trial: !!st.secs, goal: st.r.g, extra: st.r.x, me: P.me, at: st.at });
    if ($('tdo')) $('tdo').parentNode.classList.remove('clean'); arena = { at: `${st.at}`, t, mirror, view: null, sim: mirror && mirror.sim, last: 0, line: -1, res: false, off: null }; if (mirror) show(mirror.sim); requestAnimationFrame(loop);
  }
  function show(sim) { arena.sim = sim; if (arena.view) { arena.view.stop(); ['aa', 'ab'].forEach((id) => $(id).replaceWith(Object.assign(document.createElement('canvas'), { id }))); } arena.view = makeView({ floor: $('aa'), top: $('ab'), sim, look: face, calm, me: P.me }); }
  function loop(ms) {
    const A = arena, box = $('tfield'), st = P.st(); if (!A || !box || !st || A.at !== `${st.at}`) { leave(); return; } requestAnimationFrame(loop); if (A.clean && ms - A.clean > 700) return; const dt = A.last ? Math.min(.1, (ms - A.last) / 1000) : 0; A.last = ms; const g = since(), fight = st.phase === 'fight', b = boss();
    if (!A.view) { if (!b || b.at !== A.at) return; show(b.sim); } if (b && b.at === A.at && b.sim !== A.sim) show(b.sim);
    if (!P.seat) document.documentElement.classList.toggle('tiding', true);
    const M = A.mirror, quiet = lost(!!M && fight && g > 1 && M.quiet > QUIET); let E = []; // the leader's phone is locked, or its page reloads: everything keeps still until it's back
    if (M) {
      if (st.who) M.crew(st.who, st.crew || 0); if (link && link.up()) { if (A.off) { A.off(); A.off = null; } } else if (!A.off && ms - (A.since || (A.since = ms)) > 2500) A.off = P.net.on('ans/rtc-all', (v) => { if (!(link && link.up())) M.pieces(v); });
      if (!quiet) { M.step(dt, pad, fight && g > 0, link ? link.rtt : 0); E = M.sim.take(); }
    } else if (b) E = b.take();
    if (!A.clean) E.forEach(happened); const p = A.sim.get(P.me); if (p) mine({ how: p.how, n: p.n, hits: mineToo.hits, lands: mineToo.lands, kos: mineToo.kos, saves: mineToo.saves, prey: fight && g > 0 ? preyOf(A.sim.prey(p)) : 0, back: p.back, by: A.by, role: A.sim.goal.role(p), item: p.item || '', uses: p.uses || 0 });
    const near = fight && g > -2.4, hud = document.querySelector('.ahud'), tall = innerHeight > innerWidth; A.view.wide(!near); $('pad').classList.toggle('far', fight && !near);
    // Upright, the thumbs have the bottom and the fight the rest. Sideways it's in between.
    A.view.size(box.clientWidth, box.clientHeight, tall ? [hud.offsetTop + hud.offsetHeight + 6, 0, near || !fight ? Math.min(innerHeight * .27, 230) : 90, 0] : [hud.offsetTop + 14, near ? innerWidth * .1 : 0, 6, near ? innerWidth * .15 : 0, hud.offsetTop + hud.offsetHeight]); A.view.frame(Math.min(dt, .05), fight && g < 0);
    if (fight && !quiet) clock(g); if (!fight && !A.res) { A.res = true; result(st); }
  }
  function leave() { lost(false); document.documentElement.classList.remove('tiding'); if (!arena) return; if (arena.view) arena.view.stop(); if (arena.off) arena.off(); arena = null; if (P.seat) { try { window.parent.SHOVE.band(0); } catch { /* closing */ } } }
  function happened(e) {
    const A = arena, my = e.id === P.me, by = e.by === P.me; A.view.react(e); if (e.k === 'second') e.sung = ['videoke', 'chairs'].includes(A.sim.goal.kind); if (e.k === 'hit' && my) mineToo.hits++; if (e.k === 'hit' && by) mineToo.lands++; if (e.k === 'save' && by) mineToo.saves++; if (e.k === 'out') { if (by && !my) mineToo.kos++; if (my) A.by = e.by; } noise(e, play, (x) => my || by || !x.id || x.k === 'out' || x.sung || x.k === 'birit'); if (e.k === 'out' && by && !my) hint(`You shoved ${nameOf(e.id)} off!`);
    if (e.k === 'duo') { if (by) shout('Double shove!', A.t, 1000); } else if (e.k === 'wipe') { shout(e.team === A.t ? 'You did it!' : `${TEAMS[e.team].name}!`, e.team, 1700); if (e.team === A.t) buzz([40, 60, 40, 60, 120]); } else if (e.k === 'point' && A.sim.goal.kind !== 'pack' && (!aimOf(A).mission || aimOf(A).yay)) shout(aimOf(A).yay || (A.sim.goal.kind === 'bomb' ? 'Boom!' : 'Goal!'), e.team, 1200); else if (e.k === 'stop') { shout('Sit!', -1, 900); buzz([60, 40, 60]); } else if (e.k === 'wide') shout(A.sim.goal.kind === 'jaws' ? 'Missed!' : 'Out!', -1, 800); else if (e.k === 'take' && my && A.sim.goal.kind !== 'pack') { if (A.sim.goal.kind === 'chairs') shout('Stay there!', A.t, 900); else if (A.sim.goal.kind === 'potluck' && !e.q) shout('Not that one!', -1, 900); else shout('You’ve got it!', A.t, 900); } else if (e.k === 'pass' && my) shout('You’ve got the bomb!', 1 - A.t, 900); else if (e.k === 'back' && my && !A.sim.goal.back) shout('You’re back in!', A.t, 1000);
  }
  // Whoever is out steers the guest with the same stick.
  const steers = (st) => { const x = st.secs || !st.r ? '' : String(st.r.x || ''); return /panda/.test(x) ? 'You steer the panda!' : /whale/.test(x) ? 'You aim the whale!' : ''; };
  const aimOf = (A) => goalOf(A.sim.goal.kind);
  function shout(t, k = -1, ms = 1100) { const b = $('tds'); if (!b) return; b.innerHTML = `<b class="${k < 0 ? '' : `t${k}`}" style="--l:${String(t).length}">${t}</b>`; const e = b.firstChild; e.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }] : [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1, offset: .26 }, { transform: 'scale(1.03)', opacity: 1, offset: .84 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { if (e.isConnected) e.remove(); }; }
  let hinted = 0; function hint(t) { const e = $('ahint'); if (!e) return; e.style.marginTop = arena && arena.sim && arena.sim.goal.kind === 'potluck' ? '46px' : ''; /* the name of the dish is there */ clearTimeout(hinted); e.textContent = t; e.classList.add('on'); hinted = setTimeout(() => e.classList.remove('on'), 2600); }
  function clock(g) {
    const A = arena, n = g < 0 ? Math.ceil(-g) : 0; if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); play('beep'); } was.n = n; } else if (!was.go) { was.go = 1; if (g < 2) { shout(A.sim.goal.kind === 'stand' ? 'Shove!' : 'Go!', -1, 900); play('horn'); } }
    const c = A.sim.points(), b = boss(), end = A.sim.over(); if (b) b.band(g < 0 || end ? 0 : g > A.sim.T.coreSeconds - 8 || A.sim.hot() ? 2 : 1, 'shove'); if (g > A.sim.T.lastSeconds - 8 && !was.last && !end && !P.st().secs) { was.last = 1; shout('Last piece!', -1, 1300); play('go'); } count(c); set('anl', A.sim.goal.label());
  }
  const count = (c) => [c[arena.t], c[1 - arena.t]].forEach((v, k) => { const n = $(`an${k}`); if (n && n.textContent !== String(v)) { n.textContent = v; if (was[`c${k}`] !== undefined && !calm) n.animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }); was[`c${k}`] = v; } });
  // It says who took it, and what I did.
  function result(st) {
    const A = arena, t = A.t, old = P.now() - st.t0 > 5000, L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), later = (ms, f) => (old || calm ? f() : setTimeout(() => { if (arena === A) f(); }, ms)), b = boss(); if (b) b.band(0); pad.m = 0; pad.fire = false; $('pad').classList.add('over'); $('pout').innerHTML = ''; if ($('ahint')) $('ahint').classList.remove('on');
    later(700, () => {
      if (!$('tdo')) return; A.clean = performance.now(); $('tdo').parentNode.classList.add('clean'); $('ap0').innerHTML = pips(t, st.won); $('ap1').innerHTML = pips(1 - t, st.won); const kind = (st.r || {}).g, best = (k) => { const q = Math.max(0, ...L.map((x) => x[k])); return q ? L.filter((x) => x[k] === q)[0] : null; }, row = (h, k) => { const x = best(k); return x ? `<p><small>${h}</small><span>${P.who(x.pid)}</span><b>${k === 'g' && kind === 'giant' ? '' : x[k]}${k === 'g' ? (kind === 'crown' ? ' s' : goalOf(kind).unit || '') : ''}</b></p>` : ''; };
      $('tdo').innerHTML = `<div class="tdw ${st.win < 0 ? '' : `t${st.win}`}"><div class="svwin n0">${crowd([P.me], t, mood(st, t))}</div><h1>${headline(st, t)}</h1><p>${st.win < 0 ? 'Nobody gets this one' : over(st) ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${T.wins} rounds`}</p>${r ? `<p class="yours"><b>+${fmt(r.p)}</b>${tally(r)}</p>` : ''}${L.length > 1 ? `<div class="tda">${goalOf(kind).most ? row(goalOf(kind).most, 'g') : row('Most pulled up', 's')}${row('Most knocked off', 'k')}</div>` : ''}<div id="tdswap"></div></div>`; live(); if (!old) { play(st.win === t || (P.seat && st.win >= 0) ? (over(st) ? 'fanfare' : 'toot') : 'time'); }
    });
  }

  const set = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }, esc = (s) => String(s).replace(/[^\p{L}\p{N} .,’'-]/gu, '');
  function live() {
    const st = P.st(), e = $('pad'); if (st && st.phase === 'done' && $('tdswap')) set('tdswap', gifts(st) + swap(st)); if (!e || !st || !up()) return; const g = since(), t = team(), n = Math.ceil(-g), it = placeOf(st.r.m), how = me.how || 'u', no = String(st.key).split('-')[1], aim = goalOf(st.secs ? 'stand' : st.r.g), goal = st.secs ? {} : (T.goals || {})[st.r.g] || {}, mine0 = g > 0 && how === 'u' && me.role ? aim.me : null; if (t === undefined) return; e.classList.toggle('has', !!mine0 && me.role === 'b');
    e.classList.toggle('dead', g > 0 && (how === 'o' || how === 'f')); e.classList.toggle('hang', g > 0 && how === 'h'); const mitts = face1(g > 0 ? how : 'u'); set('pwhat', mitts.join('')); $('pfire').setAttribute('aria-label', mitts[1]); ring(); set('tsk', skipper()); if (!arena) e.classList.toggle('far', g < -1.2);
    const by = me.by ? (me.by.startsWith('cpu-') ? 'the computer' : P.plain(me.by)) : '', out = `<h1>${by ? `${esc(by)} got you` : 'You’re off!'}</h1><p>${goal.back ? `${steers(st) || 'You’re back in a moment.'} Throw slippers till then.` : me.back && !st.secs ? 'Throw slippers. Knock one off and you’re back in.' : st.secs ? 'You’re back in a moment.' : 'Keep throwing. Your team needs it.'}</p>`, quick = performance.now() - saidAt < 1300 ? `<h1>${said}</h1>` : '';
    if (arena) { const first = !!st.secs || +no === 1, keys = document.documentElement.classList.contains('keys') || matchMedia('(hover:hover) and (pointer:fine)').matches; if (g > 0 && how === 'o' && !was.told) { was.told = 1; hint(`${by ? `${esc(by[0].toUpperCase() + by.slice(1))} got you. ` : ''}${goal.back ? `${steers(st) ? `${steers(st)} ` : ''}Throw slippers. You’re back in a moment.` : me.back && !st.secs ? 'Throw slippers. Knock one off and you’re back in!' : 'Throw slippers from up here!'}`); } if (how === 'u') was.told = 0; if (mine0 && (was.role || '').toLowerCase() !== me.role.toLowerCase() && (!'pvlim'.includes(me.role.toLowerCase()) || (was.gifts = (was.gifts || 0) + 1) < 3)) hint(me.role === 'g' ? `${mine0[0]} ${mine0[1]}` : mine0[1]); was.role = mine0 ? me.role : ''; return set('pout', g < -2.4 ? `<div class="aside"><p>${st.secs ? 'Practice. Nothing counts yet' : isFinal(st.r.x) ? 'Final showdown' : `Round ${esc(no)}`}</p><h1>${st.secs ? `You’re ${TEAMS[t].name}` : aim.name}</h1><p>${first && (st.secs || !(st.r.g === 'pack' || aim.mission)) ? (keys ? 'Arrow keys to run. A ring shows who you’ll hit: press Space. Red arrows? They’ll go over the edge.' : 'Slide your thumb to run. A ring shows who you’ll hit: tap Shove. Red arrows? They’ll go over the edge.') + (st.secs && st.r.x ? ' Something drops down? Run over it, and your button does that.' : '') : `<b>${sayGoal(T, st.r.g, st.size)}</b>`}</p>${st.secs ? '' : `<p>${it.name}. ${noteOf(T, st.r)}</p>${chips(st.r.x)}`}${P.badge()}</div>` : down() ? HELP : ''); }
    set('pside', g < 0 ? '' : `<b>${TEAMS[t].name}</b>${st.secs ? '<span class="ptry">Practice. Nothing counts yet</span>' : P.badge() || aim.name}`);
    set('pout', g < 0 ? `<h1>You’re ${TEAMS[t].name}</h1><p>${st.secs || +no === 1 ? `You start on the ${t ? 'right' : 'left'}. Find your face!` : sayGoal(T, st.r.g, st.size)}</p><h2>${n}</h2>` : down() ? HELP : how === 'o' || how === 'f' ? out : how === 'h' ? '<h1>Hang on!</h1><p>Tap, tap, tap to climb.</p>' : mine0 ? `<h1>${mine0[0]}</h1><p>${mine0[1]}</p>` : quick);
  }
  return { up, view };
}
