// Heist on a phone. Two ways, with the same thumbs: a trackpad on the left to run, one big button on the right.
// A thief always sees the house on their own phone, because on the big screen they're hidden. A guard looks up, and the phone is only the controls. With no big screen a guard's phone shows what the torches show.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { TEAMS, LOOT, robs, peso, spanOf, turnsOf } from './heist-rules.js';
import { mapOf } from './heist-maps.js';
import { route, cutAt, fireSoon, covered, flameAt, inLane, bedAt, onSale } from './heist-sim.js';
import { callScreen } from './tide-link.js';
import { makeMirror } from './heist-mirror.js';
import { makeView } from './heist-view.js';
import { packPad, readMine } from './heist-wire.js';
import { loot as lootSVG } from './heist-art.js';
import { rules, twist, face, portrait, named, shout as shoutIn } from './heist-say.js';
import { LOUD } from './heist-sounds.js';
import { TURN } from './tide-phone.js';
import { makeLost, QUIET } from './gone.js';
import { bobs } from './faces.js';
import { oneThumb } from './thumb.js';
import { urge, urgent, lastOne } from './urge.js';

export function makeLoft(P) {
  const { G, fmt, big } = P, T = G.heist, $ = (id) => document.getElementById(id), pad = { a: 0, m: 0, on: false, n: 0, ok: false }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let link = null, ref = '', mine = { batt: 1, flat: 0, feel: 0, caught: 0, out: 0 }, got = '', sent = 0, wait = 0, was = {}, K = null, stick = 0;
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const list = () => Object.values((P.st() || {}).who || {}), team = () => { const w = list().find((x) => x[0] === P.me); return w ? w[1] : ((P.st() || {}).teams || {})[P.me]; }, role = () => (team() === robs(P.st()) ? 't' : 'g'), plays = () => list().some((w) => w[0] === P.me);
  const up = () => { const st = P.st(); return !!st && st.phase === 'sneak'; };
  const reading = () => { const st = P.st(); return up() && !st.go && since() < -3.2; }; // the page that says what you are is open
  // The leader's phone has the mansion on the page behind this one, so nothing has to travel.
  const boss = () => { try { return P.seat && window.parent.HEIST && window.parent.HEIST.sim ? window.parent.HEIST : null; } catch { return null; } };
  const send = () => { sent = performance.now(); const b = boss(), t = packPad(pad); if (b) b.pad(P.me, t); else if (link) link.send(t); };
  // The line to the big screen (or the leader's phone) opens as soon as this game does. A reloaded one needs a new line.
  setInterval(() => { const st = P.st(), on = !!st && st.game === 'heist' && P.joined() && !P.seat; if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); } }, 400);
  setInterval(() => { if (!up() || !$('hsbtn')) return; pad.ok = got === `${P.st().at}` && since() < 0; if (performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pad.m = 0; pad.on = false; } });
  // Sound: the leader's comes from the page behind, everybody else's from here.
  const play = (n) => { const b = boss(); if (b) b.sfx(n); else if (P.sfx) P.sfx.play(n); };
  function hear(t) { if (typeof t !== 'string') return; if (t[0] === 'V') { const old = mine; mine = readMine(t); if (mine.caught > old.caught) { buzz([40, 40, 90]); play('caught'); note('Got one!', 1300, true); } else if (mine.feel > 1 && old.feel < 2) buzz(50); } else if (K && K.mirror) K.mirror.hear(t); }

  function view(base) {
    const st = P.st(), t = team(), here = `${base}|loft`; if (st.phase === 'done' && !(P.alone() && K && K.at === `${st.at}` && $('hsk'))) return done(base);
    if (!plays() && st.phase !== 'done') return { key: `${base}|wait`, html: big(P.art, 'You’re in', 'One moment. A place in your team is opening up.') };
    if (P.alone()) { if (up() || (K && K.at === `${st.at}` && $('hsk'))) return { key: here, bind, live, html: house(st, t) }; }
    else if (up()) return { key: `${here}${role()}`, bind, live, html: role() === 't' ? house(st, t) : buttons(t) };
    if (st.phase === 'swap') return { key: `${base}|swap`, html: `<div class="myteam heist t${t}">${big(P.art, st.reel ? 'Look up!' : 'Time!', `${st.reel ? 'It’s the best getaway. ' : ''}Next you ${robs(st, (st.h || 0) + 1) === t ? 'steal' : 'guard'}.`)}</div>` };
    return done(base);
  }
  const thumbs = (r) => `<div class="hszone" id="hszone"><i class="hsdot" id="hsdot"><u></u></i><span class="hsswipe" id="hsswipe"${slid ? ' hidden' : ''}><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6v52M6 32h52M24 13l8-8 8 8M24 51l8 8 8-8M13 24l-8 8 8 8M51 24l8 8-8 8"/></svg>Hold and slide to run</span></div><button type="button" class="hsbtn ${r}" id="hsbtn"><b id="hsverb">${r === 't' ? 'Dash' : 'Shine'}</b></button>`;
  const buttons = (t) => `<div class="loft only t${t}" id="loft"><div class="hspad" aria-hidden="true"></div><div class="hsgrip" id="hsgrip"></div><div class="hsme" id="hsme">${bobs.svg(P.me, { shirt: TEAMS[t][1] })}<b id="hsfeel"></b></div>${thumbs('g')}<div class="hscoach" id="hscoach"></div><div class="hsout" id="hsout"></div>${TURN}<div id="hsbrief"></div></div>`;
  function done(base) {
    const st = P.st(), left = P.alone() ? 0 : st.t0 + 1900 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, 'Time!', 'Look up. Who stole more?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next mansion!') };
    return { still: 'done', key: `${base}|done${P.side()}`, html: `<div class="myteam heist t${r.team}">${big(P.art, headline(st, r.team), `${r.p ? `+${fmt(r.p)} points. ` : ''}${tally(r)}`)}${swap(st)}</div>` };
  }
  // Between two mansions you can go over to the others (data-team: phone.js sends it).
  const last = (st) => +String(st.key).split('-')[1] >= T.rounds, over = (st) => Math.max(...Object.values(st.won)) >= T.wins;
  const swap = (st) => { const t = P.side(), n = st.teams && st.teams[P.me]; if (over(st) || last(st) || t === undefined || Object.keys(st.teams || {}).length < 2) return ''; return `<button type="button" class="hsside" data-team="${1 - t}">${t === n ? `Switch to the ${named(1 - t)}` : `You’re with the ${named(t)} next. Undo`}</button>`; };
  const headline = (st, t) => (st.win < 0 ? 'Dead even!' : st.win === t ? (over(st) ? `The ${named(t)} win it all!` : `The ${named(t)} take it!`) : over(st) ? 'They won this time' : 'They got this one');
  const some = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : ''), tally = (r) => { const L = [r.s ? `${peso(r.s)} stolen` : '', some(r.c, 'thief caught', 'thieves caught'), some(r.f, 'teammate set free', 'teammates set free')].filter(Boolean); return L.length ? `${L.join(', ')}.` : ''; };

  /* ---------- the thumbs ---------- */
  const LEASH = 20; let slid = false;
  function bind() {
    pad.m = 0; pad.on = false; was = {}; mine = { batt: 1, flat: 0, feel: 0, caught: 0, out: 0 }; const Z = $('hszone'), D = $('hsdot'), B = $('hsbtn'), box = $('loft'); let x0 = 0, y0 = 0;
    // iPhones would zoom, scroll, or swipe back to the last page.
    const still = (e) => { if (!e.target.closest('.hsbrief,[data-team]')) e.preventDefault(); }; box.addEventListener('touchstart', still, { passive: false }); box.addEventListener('touchmove', still, { passive: false }); box.oncontextmenu = (e) => e.preventDefault();
    // It doesn't matter where the thumb lands, only which way it slides: you run that way until it slides another way, and stop when it lifts. The point it slides away from follows close behind, so turning around takes a flick.
    const grab = (e, x) => { try { x.setPointerCapture(e.pointerId); } catch { /* fine */ } }, put = (e) => { const r = Z.getBoundingClientRect(); D.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; };
    oneThumb(Z, { down: (e) => { x0 = e.clientX; y0 = e.clientY; D.classList.add('on'); D.classList.remove('run'); put(e); }, move: (e) => {
      put(e); (e.getCoalescedEvents ? [...e.getCoalescedEvents(), e] : [e]).forEach((q) => { const dx = q.clientX - x0, dy = q.clientY - y0, d = Math.hypot(dx, dy); if (d >= 5) { stick = pad.a = Math.atan2(dy, dx); pad.m = Math.min(1, .55 + d / 36); } if (d > LEASH) { x0 += dx * (1 - LEASH / d); y0 += dy * (1 - LEASH / d); } });
      if (pad.m) { D.firstChild.style.transform = `rotate(${stick}rad)`; D.classList.add('run'); if (!slid) { slid = true; $('hsswipe').hidden = true; } } if (performance.now() - sent > 15) send();
    }, up: () => { D.classList.remove('on', 'run'); if (!down.size) pad.m = 0; send(); } });
    B.onpointerdown = (e) => { grab(e, B); tap(true); }; B.onpointerup = B.onpointercancel = B.onlostpointercapture = () => tap(false);
    // On the gamepad everything on the right is the button. Your eyes are on the big screen, so a thumb that's a little off still counts.
    const R = $('hsgrip'); if (R) { R.onpointerdown = (e) => { grab(e, R); tap(true); }; R.onpointerup = R.onpointercancel = R.onlostpointercapture = () => tap(false); }
    const tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200); if ($('hsk')) enter(); button(null); live();
  }
  function tap(on) { if (pad.on === on) return; pad.on = on; const B = $('hsbtn'); if (B) B.classList.toggle('on', on); if (on) { pad.n = (pad.n + 1) % 256; buzz(15); if (K && K.mirror) K.mirror.hit(); } send(); }
  // A keyboard, for whoever plays on a computer.
  const down = new Set(), KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'go', KeyE: 'go', Enter: 'go' };
  const key = (on) => (e) => { const k = KEYS[e.code]; if (!k || !$('loft') || !up() || e.metaKey || e.ctrlKey || (e.target && /INPUT|SELECT/.test(e.target.tagName))) return; e.preventDefault(); if (e.repeat) return; document.documentElement.classList.add('keys'); if (k === 'go') return reading() ? on && ready() : tap(on); if (on) down.add(k); else down.delete(k); const x = down.has('r') - down.has('l'), y = down.has('d') - down.has('u'); pad.m = x || y ? 1 : 0; if (pad.m) pad.a = Math.atan2(y, x); send(); };
  [window, P.seat ? window.parent : null].filter(Boolean).forEach((w) => { w.addEventListener('keydown', key(true)); w.addEventListener('keyup', key(false)); w.addEventListener('blur', () => { if (down.size) { down.clear(); pad.m = 0; } }); });

  // What the button says, and how much is left in it. p = me, as the mansion knows me. A guard with a big screen only has the word from there (mine).
  function button(p) {
    const B = $('hsbtn'); if (!B) return; const r = role(), jail = p && p.jail > 0, door = p && p.safe, batt = p ? p.batt : mine.batt, flat = p ? p.flat : mine.flat, dark = r === 'g' && (p ? p.out : mine.out), t = r === 'g' ? (dark ? 'No light' : flat ? 'Charging' : 'Shine') : jail ? 'Tap tap tap!' : door ? 'Other door' : 'Dash', e = $('hsverb'), f = r === 'g' ? batt : p ? 1 - Math.min(1, p.cool / 3.6) : 1;
    if (e.textContent !== t) e.textContent = t; B.style.setProperty('--f', Math.max(0, Math.min(1, f)).toFixed(3)); B.classList.toggle('low', !!flat || !!dark || (r === 't' && !jail && !!p && p.cool > .15)); B.classList.toggle('hot', !!jail); B.classList.toggle('door', !!door && !jail);
  }
  // Everything the game says while you play is said here, one thing at a time, next to the little map: never over the house. What just happened (note) goes before what to do next.
  let word = null; const note = (t, ms = 1600, loud = false) => { word = { t, loud, until: performance.now() + ms }; if ($('hscoach')) coach(''); };
  function coach(t, pic = '', loud = false) { const c = $('hscoach'); if (!c) return; if (word) { if (performance.now() < word.until) { t = word.t; loud = word.loud; pic = ''; } else word = null; } if (c._s !== t) { c._s = t; if (t) c.innerHTML = `${pic}<span>${t}</span>`; } c.classList.toggle('on', !!t); c.classList.toggle('loud', loud); }

  /* ---------- the house, on this phone ---------- */
  const look = (pid) => ({ name: pid.startsWith('cpu-') ? '' : P.plain(pid) });
  const won = () => { const st = P.st(); return Object.values(st.won || P.won() || [0, 0]); }, pips = (k, w) => Array.from({ length: T.wins }, (_, i) => `<i class="${i < w[k] ? 'on' : ''}"></i>`).join('');
  // My own team is always on the left.
  const cash = (k, i) => `<div class="hsv t${k}"><small>${named(k)}</small><strong id="hsp${i}">₱0</strong><span class="pips" id="hsn${i}">${pips(k, won())}</span></div>`;
  const house = (st, t = 0) => `<div class="loft full t${t} ${role()}" id="loft"><canvas id="hsk"></canvas><div class="hsbar" id="hsbar">${cash(t, 0)}<strong class="hsx" id="hsx"></strong>${cash(1 - t, 1)}</div><i class="hsmap" id="hsmap"></i><div class="hscoach" id="hscoach"></div>${thumbs(role())}<div class="hsout" id="hsout"></div><div class="sms hsw" id="hsw"></div><div class="hsz" id="hsz"></div><div id="hsbrief"></div></div>`;
  let lost = null; // the leader's phone, or the big screen, went quiet: it's locked, somebody called, or its page reloads. Everything keeps still until it's back (gone.js).
  function enter() {
    const st = P.st(), t = team() || 0; if (!lost) lost = makeLost(P.alone() ? undefined : 'Waiting for the big screen…'); if (K && K.off) K.off(); const mirror = P.seat ? null : makeMirror({ map: st.r.m, chaos: st.tw, at: st.at, me: P.me });
    K = { at: `${st.at}`, t, role: role(), view: null, mirror, last: 0, off: null, from: 0, seen: 0, n: null, path: 0, born: performance.now(), banked: 0, still: 0, x: 0, y: 0 }; requestAnimationFrame(loop);
  }
  function loop(ms) {
    const k = K, st = P.st(), c = $('hsk'); if (!k || !c || !st || k.at !== `${st.at}`) return leave(); requestAnimationFrame(loop); const dt = k.last ? Math.min(.1, (ms - k.last) / 1000) : 0; k.last = ms; const g = since(), on = up(), b = boss(), M = k.mirror; let n = null, E = [];
    if (!P.seat) document.documentElement.classList.add('sneaking');
    const quiet = lost(!!M && on && g > 1 && g < spanOf(st, T) && M.quiet > QUIET && (M.heard || ms - k.born > 7000));
    if (M) {
      if (link && link.up()) { if (k.off) { k.off(); k.off = null; } k.from = ms; } else if (!k.off && ms - (k.from || (k.from = ms)) > 2500) k.off = P.net.on(`ans/rtj-${k.role === 't' ? 0 : 1}`, (v) => { if (!(link && link.up())) M.pieces(v); });
      n = M.step(quiet ? 0 : dt, pad, on && !quiet && g > 0 && g < spanOf(st, T), link ? link.rtt : 0); E = M.take();
    } else if (b && b.at === k.at) { n = b.sim.snap(); if (k.role === 'g' && !n.over) n.P = n.P.filter((p) => p.role === 'g' || p.jail > 0 || p.lit > 0 || p.wax || p.mask); E = b.events.filter((e) => e.no > k.seen); if (E.length) k.seen = E[E.length - 1].no; } // a guard who leads sees no more than any other guard
    const B = M ? M.B : b && b.at === k.at ? b.sim.B : null; if (!k.view && B) { k.B = B; k.view = makeView({ canvas: c, B, look, calm, me: P.me, side: k.role, zoom: 8.6, guards: list().filter((w) => w[1] !== robs(st)).length }); }
    const bar = $('hsbar'), m = $('hsmap'), wide = innerWidth > innerHeight; if (k.view) k.view.size(c.clientWidth, c.clientHeight, wide ? [bar.offsetTop + bar.offsetHeight, 6, 6, 6] : [m.offsetTop + m.offsetHeight + 12, 4, innerHeight - $('hsbtn').offsetTop + 6, 4]);
    if (n) { k.n = n; const p = n.P.find((q) => q.id === P.me); if (p) { button(p); guide(p, n, ms, g); } E.forEach((e) => happened(e, p)); const a = [...Object.values(st.cash || [0, 0])]; if (on) a[robs(st)] += n.cash; money(a[k.t], a[1 - k.t]); }
    if (k.n && k.view) k.view.frame(k.n, Math.min(dt, .05), { map: on ? [m.offsetLeft + 4, m.offsetTop + 4, m.offsetWidth - 8] : null, to: k.to }); if (on) { if (!quiet) clock(g); } else if (k.res !== st.phase) { k.res = st.phase; word = null; result(st); }
  }
  function leave() { document.documentElement.classList.remove('sneaking'); if (lost) lost(false); if (!K) return; if (K.off) K.off(); K = null; if (P.seat) { try { window.parent.HEIST.band(0); } catch { /* closing */ } } }
  // The next step, in a few words, and dots on the floor that lead there. The words go away once you've got the hang of it, and come back when you stand still or something's wrong.
  function guide(p, n, ms, g) {
    const k = K; if (!up() || g < 0) return coach(''); if (Math.hypot(p.x - k.x, p.y - k.y) > .6) { k.x = p.x; k.y = p.y; k.still = ms; } const new_ = k.banked < 2 || ms - k.still > 4000, pals = n.P.filter((q) => q.role === 't' && q.jail > 0).length, all = n.P.filter((q) => q.role === 't').length;
    if (p.role === 'g' && (p.hug || p.sugar)) return coach(p.hug ? 'Panda hug! It lets go in a moment' : 'Sugar rush! Run!', '', true);
    if (p.role === 'g') { const lost = n.loot.some((o) => o.st === 2), seen = n.P.some((q) => q.role === 't' && !(q.jail > 0) && q.lit > 0); if (p.out && !seen) return coach(cutAt(k.B, n.t) ? 'Power cut! Listen for them' : 'A ghost blew your light out', '', true); return coach(seen ? 'There! Touch them' : p.feel > 1 ? 'Somebody’s right here' : p.feel ? 'Somebody’s close' : lost && new_ ? 'Touch dropped treasure to send it back' : new_ ? 'Look around. They hide in the dark' : '', '', seen || p.feel > 1); }
    if (p.jail > 0) { k.view && (k.view.path = null); return coach('Caught! Tap fast to pick the lock', '', true); }
    if (ms - k.path > 200) { k.path = ms; const goals = p.kind ? k.B.ways.map((w) => [w.x, w.y]) : pals * 2 >= all && pals ? k.B.m.rows.flatMap((r, y) => [...r].map((c, x) => (c === 'C' ? [x + .5, y + .5] : 0)).filter(Boolean)) : (() => { const L = n.loot.filter((o) => o.st === 0 || o.st === 2), two = L.filter((o) => !o.st && onSale(k.B, o.x, o.y, n.t + 2)); return (two.length ? two : L).map((o) => [o.x, o.y]); })(); k.to = p.kind ? 'w' : 'l'; if (k.view) k.view.path = route(k.B, n.t, p.x, p.y, goals); }
    if (p.hug) return coach('Panda hug! Nobody can catch you', '', true); const fl = flameAt(k.B, n.t); if (fl && inLane(fl.lane, p.x, p.y) && !p.safe) return coach('Fire! Get out of this hall', '', true); if (p.sugar) return coach('Sugar rush! Run!', '', true);
    if (k.B.beds.length && !(p.lit > 0) && bedAt(k.B, p.x, p.y, n.t)) return coach('You’re under the sheet. Let go to ride along', '', true);
    if (p.mask && !(p.lit > 0)) return coach('You look like a guard. Walk, don’t dash', '', true); if (p.wax && !(p.lit > 0)) return coach('They think you’re a statue. Don’t move', '', true);
    if (k.B.fire && fireSoon(n.t) && !p.safe && !covered(k.B, p.x, p.y)) return coach('Rocket! Get under a roof', '', true); if (cutAt(k.B, n.t) && !(p.lit > 0)) return coach('Power cut! Now’s your chance', '', true);
    // Here for a teammate who has only just been caught: say that it's a matter of seconds, or it looks broken.
    const c = k.B.cell, L = pals && !p.kind && Math.abs(p.x - c.x) < c.w / 2 + 1.6 && Math.abs(p.y - c.y) < c.h / 2 + 1.6 ? n.P.filter((q) => q.role === 't' && q.jail > 0) : []; if (L.length && L.every((q) => q.locked)) return coach('Stay close. The lock opens in a moment', '', true);
    coach(p.lit > 0 && !p.safe ? 'They can see you. Run!' : p.kind ? 'Take it to a green door' : pals * 2 >= all && pals ? 'Go to the cell and let them out' : new_ ? (p.safe ? 'You’re safe here. Go get some treasure' : 'Follow the dots to treasure') : '', p.kind && !(p.lit > 0) ? lootSVG(p.kind) : '', p.lit > 0 && !p.safe);
  }
  // The leader's phone plays the whole house when there's no big screen. The others only play what happens to them, or a room full of phones would say everything ten times.
  function happened(e, p) {
    const k = K, my = e.id === P.me, by = e.by === P.me; if (k.view) k.view.react(e); if (LOUD[e.k] && (my || by || P.seat || (P.alone() && p && Math.hypot(p.x - e.x, p.y - e.y) < 2)) && !(e.k === 'return' && !e.n)) play(LOUD[e.k]);
    if (e.k === 'bank' && my) { k.banked++; note(`+${peso(e.n)}. Go again!`, 1300); buzz([25, 25, 40]); } else if (e.k === 'caught') { if (my) { word = null; buzz([90, 40, 160]); } else if (by) { note('Got one!', 1300, true); buzz([40, 40, 90]); } }
    else if (e.k === 'free') { if (my) note('You freed them!', 1600); else if (k.role === 't' && p && !p.kind && !(p.lit > 0)) note('Jailbreak! Everybody’s out', 1400); } else if (e.k === 'vault') note(`${LOOT.star[0]} is out: ${peso(LOOT.star[2] * (P.st().tw === 'double' ? 2 : 1))}`, 2600); else if (e.k === 'spring') note('The lock broke. Everybody’s out!', 2200); else if (e.k === 'boo' && my) buzz([30, 30, 30]); else if (e.k === 'take' && my) buzz(20); else if (e.k === 'near' && my) buzz(50);
  }
  const shout = (t, k = -1, ms = 1100) => shoutIn($('hsw'), t, k, ms, calm);
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, money = (a, b) => [a, b].forEach((v, i) => { const e = $(`hsp${i}`), t = peso(v); if (e && e.textContent !== t) { e.textContent = t; if (!calm && v) e.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } });
  function clock(g) {
    const all = spanOf(P.st(), T), left = Math.max(0, Math.ceil(all - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('hsx'), t = mmss(g < 0 ? all : left); if (c.textContent !== t) c.textContent = t; c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); if (P.alone()) play('beep'); } was.n = n; } else if (!was.go) { was.go = 1; if (g < 2) { shout('Lights out!', -1, 900); if (P.alone()) play('horn'); } }
    const b = boss(); if (b) b.band(g < 0 ? 0 : left <= 20 ? 2 : 1, 'heist'); if (left <= 20 && g > 0 && !was.end) { was.end = 1; note('Last 20 seconds!', 1800, true); if (P.alone()) play('go'); }
  }
  // Only without a big screen: half time, and how it ended.
  function result(st) {
    const k = K, t = k.t, a = Object.values(st.cash || [0, 0]), old = P.now() - st.t0 > 5000, L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), b = boss(); if (b) b.band(0); pad.m = 0; pad.on = false; $('loft').classList.add('over'); $('hsx').textContent = ''; $('hsout').innerHTML = ''; coach(''); money(a[t], a[1 - t]); if (!old) { shout('Time!', -1, 1000); play('horn'); }
    const half = () => { const q = robs(st), s = q === t, last = (st.h || 0) + 2 === turnsOf(st); $('hsz').innerHTML = `<div class="hsq t${q}"><h1>${peso(a[q])}</h1><p>The ${named(q)} got away with that${st.h > 1 ? ' so far' : ''}.</p><p class="yours"><b>${s ? 'Now you guard' : 'Now you steal'}</b>${!last ? (s ? 'Keep it all in the house.' : 'Take what you can.') : s ? 'Don’t let them take more.' : 'Take more than they did.'}</p></div>`; };
    const show = () => {
      if (K !== k || !$('hsz')) return; if (st.phase === 'swap') return half(); const w = won(); [t, 1 - t].forEach((q, i) => { $(`hsn${i}`).innerHTML = pips(q, w); }); const row = (h, f, say) => { const q = Math.max(0, ...L.map((x) => x[f])), x = q && L.find((y) => y[f] === q); return x ? `<p><small>${h}</small><span>${P.who(x.pid)}</span><b>${say(q)}</b></p>` : ''; };
      $('hsz').innerHTML = `<div class="hsq ${st.win < 0 ? '' : `t${st.win}`}"><h1>${headline(st, t)}</h1><p>${peso(a[t])} to ${peso(a[1 - t])}. ${over(st) ? `${Math.max(...w)} mansions to ${Math.min(...w)}` : `First to ${T.wins} mansions`}</p>${r && r.p ? `<p class="yours"><b>+${fmt(r.p)}</b>${tally(r)}</p>` : ''}${L.length > 1 ? `<div class="hsb3">${row('Best thief', 's', peso)}${row('Best guard', 'c', (q) => some(q, 'catch', 'catches'))}</div>` : ''}<div id="hsswap"></div></div>`; if (!old) { buzz(st.win === t ? [40, 60, 40, 60, 120] : 60); play(st.win === t || P.seat ? (over(st) ? 'fanfare' : 'toot') : 'time'); }
    }; if (old || calm) show(); else setTimeout(show, 1000);
  }

  /* ---------- before each half: what you are ---------- */
  const ready = () => { got = `${P.st().at}`; pad.ok = true; send(); play('pop'); buzz(15); brief(); };
  function brief() {
    const e = $('hsbrief'), st = P.st(), on = reading(), t = team(), r = role(); if (!e) return; if (!on || t === undefined) { if (e.firstChild) { e.innerHTML = ''; e.className = ''; } return; }
    if (!e.firstChild) {
      const keys = document.documentElement.classList.contains('keys') || matchMedia('(hover:hover) and (pointer:fine)').matches, a = Object.values(st.cash || [0, 0]), goal = st.h && a[r === 't' ? 1 - t : t] ? (r === 't' ? `Beat ${peso(a[1 - t])}` : `You stole ${peso(a[t])}. Don’t let them beat it`) : r === 't' ? 'Steal as much as you can' : 'Don’t let them steal';
      e.className = 'hsbrief'; e.innerHTML = `<div class="hspage${st.tw ? ' last' : ''}"><div class="hsyou">${portrait(t, r)}<div><small>${mapOf(st.r.m).name}</small><h1>You’re a ${r === 't' ? 'thief' : 'guard'}</h1><p>${goal}.${r === 't' && !P.alone() ? ' Watch <b>this phone</b>: only you can see yourself.' : r === 'g' && !P.alone() ? ' Watch <b>the big screen</b>.' : ''}</p></div></div><div class="hshow">${rules(r, P.alone(), st.tw)}<p class="hskeys">${keys ? 'Arrow keys to run, <b>Space</b> for' : '<b>Left thumb</b> to run, <b>right thumb</b> for'} ${r === 't' ? 'a quick dash' : 'a brighter light. Hold it'}.</p></div><div class="hstricks">${twist(st.r.m, st.tw, r)}</div></div>${r === 'g' && !P.alone() ? TURN : ''}<button type="button" class="hsgot">${urgent()}</button>`; e.querySelector('button').onclick = ready; urge(e.querySelector('button'), { only: () => lastOne(P.st(), P.me), sound: () => P.sfx && P.sfx.play('turn') }); fit();
    }
    const b = e.querySelector('button'); if (!b || got !== `${st.at}`) return; const ok = Object.values(st.ok || {}), L = list().map((w) => w[0]).filter((p) => p !== P.me && !/^(cpu|bot)-/.test(p) && !ok.includes(p)), text = L.length ? `Waiting for ${L.length > 2 ? `${L.length} more` : L.map(P.plain).join(' and ')}` : 'Here we go'; if (b.textContent !== text) b.textContent = text; b.classList.add('off');
  }
  // Whatever phone it is, and whichever way it's held, the whole page is there without scrolling: first smaller, then with fewer rules. The mansion's own trick always stays.
  function fit() { const p = document.querySelector('.hspage'); if (!p) return; const T = ['t1', 't2', 't3', 't4', 't5']; p.classList.remove(...T); for (const c of T) if (p.scrollHeight > p.clientHeight + 1) p.classList.add(c); }
  addEventListener('resize', () => { fit(); setTimeout(fit, 250); });
  function live() {
    const st = P.st(), e = $('hsout'), w = $('hsswap'); if (w) { const h = swap(st); if (w._h !== h) { w._h = h; w.innerHTML = h; } } if (!e || !st || !up()) return; brief(); const g = since(), t = team(), r = role(); if (t === undefined) return;
    const h = g >= 0 || reading() ? '' : P.alone() || r === 't' ? '' : `<h1>Eyes on the big screen</h1><p>Look for your name.</p><h2>${Math.ceil(-g)}</h2>`; if (e._h !== h) { e._h = h; e.innerHTML = h; }
    if ($('hsk')) return; button(null); const f = $('hsfeel'), n = g > 0 ? mine.feel : 0; if (f) { const s = n > 1 ? '!' : n ? '?' : ''; if (f.textContent !== s) f.textContent = s; f.className = n > 1 ? 'near' : ''; } coach(g < 0 ? '' : n > 1 ? 'Somebody’s right here' : n ? 'Somebody’s close' : mine.out ? (mine.out > 1 ? 'Power cut! Listen for them' : 'A ghost blew your light out') : mine.flat ? 'Let the light rest' : g < 25 && !mine.caught ? 'Look around. They hide in the dark' : '', '', n > 1 || !!mine.out);
  }
  return { up, view };
}
