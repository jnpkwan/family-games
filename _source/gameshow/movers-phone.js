// Movers on a phone. Two ways, with the same thumbs: the whole screen is a trackpad that walks the mover, and one button on the right always says what it will do.
// With a big screen the phone is only the controls. With no big screen your own house is above them.
// phone.js follows the room and draws the page. It passes in what this needs as P. It works the same way as Simmer's (simmer-phone.js), and wears the same clothes (simmer.css, then movers.css).
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { TEAMS, HOUSES, packPad, sizeFor } from './movers-rules.js';
import { callScreen } from './tide-link.js';
import { makeMirror } from './movers-mirror.js';
import { makeView } from './movers-view.js';
import { readMine } from './movers-wire.js';
import { who as mover } from './movers-people.js';
import { showTwist } from './movers-demo.js';
import { pic, basics, tells, callout, button as says, how, alarm, LOUD, FEW, few } from './movers-brief.js';
import { TURN } from './tide-phone.js';
import { shout as shoutIn } from './simmer-say.js';
import { TWIST } from './movers-signs.js';
import { makeLost, QUIET } from './gone.js';
import { oneThumb } from './thumb.js';
import { urge, urgent, lastOne } from './urge.js';

export function makeHands(P) {
  const { G, fmt, big } = P, T = G.movers, $ = (id) => document.getElementById(id), pad = { a: Math.PI / 2, m: 0, on: false, n: 0 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let link = null, ref = '', mine = { verb: 0, held: '', say: '' }, got = '', sent = 0, wait = 0, was = {}, K = null; const lost = makeLost(); // “Waiting for the leader’s phone…”, for as long as it's away
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, team = () => ((P.st() || {}).teams || {})[P.me], since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const crew = () => Object.values((P.st() || {}).who || {}).some((w) => w[0] === P.me); // ten a house: everybody else watches this round
  const up = () => { const st = P.st(); return !!st && st.phase === 'move'; };
  const reading = () => { const st = P.st(); return up() && !st.go && since() < -3.2; }; let greeting = 0, greeted = ''; // the page about this house is open
  // The leader's phone has both houses on the page behind this one, so nothing has to travel.
  const boss = () => { try { return P.seat && window.parent.MOVERS && window.parent.MOVERS.kits ? window.parent.MOVERS : null; } catch { return null; } };
  const send = () => { sent = performance.now(); const b = boss(), t = packPad(pad); if (b) b.pad(P.me, t); else if (link) link.send(t); };
  // The line to the big screen (or the leader's phone) opens as soon as this game does. A reloaded one needs a new line.
  setInterval(() => { const st = P.st(), on = !!st && st.game === 'movers' && P.joined() && !P.seat; if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); } }, 400);
  setInterval(() => { if (!up() || !$('smbtn')) return; if (got) { pad.on = got === `${P.st().at}` && reading(); if (!pad.on) got = ''; } if (performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pad.m = 0; pad.on = false; } });
  // Sound: the leader's comes from the page behind, everybody else's from here.
  const play = (n) => { const b = boss(); if (b) b.sfx(n); else if (P.sfx) P.sfx.play(n); };
  function hear(t) { if (typeof t !== 'string') return; if (t[0] === 'V' && !P.alone()) { mine = readMine(t); button(); } else if (K && K.mirror) K.mirror.hear(t); }

  function view(base) {
    const st = P.st(), t = team(), on = st.phase === 'move' ? crew() : !!(K && K.on), here = `${base}|hands${st.tk}${on ? '' : 'w'}`;
    if (P.alone()) { if (st.phase === 'move' ? t !== undefined : K && K.at === `${st.at}` && $('smk')) return { key: here, bind, live, html: house(st, t || 0, on) }; } else if (st.phase !== 'done' && t !== undefined && on) return { key: `${here}${t}`, bind, live, html: controls(t) };
    if (st.phase === 'done') return done(base); return { key: `${base}|wait`, html: big(P.art, 'You carry in the next round', P.alone() ? '' : t === undefined ? 'Watch the big screen' : `Cheer for ${TEAMS[t].name} on the big screen`) };
  }
  const thumbs = () => `<div class="smzone" id="smzone"><i class="smdot" id="smdot"></i><span class="smswipe" id="smswipe"${swiped ? ' hidden' : ''}><svg viewBox="0 0 64 28" aria-hidden="true"><path d="M20 5L10 14l10 9M44 5l10 9-10 9M12 14h40"/></svg>Slide to walk</span></div><div class="smcoach" id="smcoach"></div><button type="button" class="smbtn" id="smbtn"><b id="smverb">Grab</b><small id="smsub"></small></button>`;
  const controls = (t) => `<div class="stove mv only t${t}" id="stove"><div class="smpad" aria-hidden="true"></div><div class="smgrip" id="smgrip"></div><div class="smme" id="smme"></div>${thumbs()}<div class="smout" id="smout"></div><div id="smbrief"></div></div>`;
  function done(base) {
    const st = P.st(), left = P.alone() ? 0 : st.t0 + 1900 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, st.secs ? 'Packed!' : 'Time!', 'Look up. Who’s done?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next round!') };
    return { still: 'done', key: `${base}|done${P.side()}${P.wish(1 - P.side())}`, html: `<div class="myteam movers t${r.team}">${big(P.art, headline(st, r.team), `${r.p ? `+${fmt(r.p)} points. ` : ''}${tally(r)}`)}${swap(st)}</div>` };
  }
  // Between two rounds you can go and carry for the others (data-team: phone.js sends it).
  const swap = (st) => { const t = P.side(), n = st.teams && st.teams[P.me], wish = P.wish(1 - t); if (over(st) || last(st) || t === undefined || Object.keys(st.teams || {}).length < 2) return ''; return `<button type="button" class="smside" data-team="${wish ? t : 1 - t}">${wish ? `${TEAMS[1 - t].name} is full. You’ll switch when somebody wants to come over. Cancel` : t === n ? `Switch to ${TEAMS[1 - t].name}` : `You’re ${TEAMS[t].name} next round. Undo`}</button>`; };
  const over = (st) => Math.max(...st.won) >= T.wins, headline = (st, t) => (st.win < 0 ? 'Dead even!' : st.win === t ? (over(st) ? `${TEAMS[t].name} wins it all!` : `${TEAMS[t].name} takes it!`) : over(st) ? 'They won this time' : 'They got this one');
  const some = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : ''), tally = (r) => { const L = [some(r.b, 'big thing', 'big things'), some(r.s, 'small one', 'small ones')].filter(Boolean); return L.length ? `You moved ${L.join(' and ')}.${r.g ? ` And broke ${some(r.g, 'window', 'windows')}.` : ''}` : ''; };

  /* ---------- the thumbs ---------- */
  function bind() {
    pad.m = 0; pad.on = false; was = {}; halt(); mine = { verb: 0, held: '', say: '' }; const Z = $('smzone'), D = $('smdot'), B = $('smbtn'), box = $('stove'); let x0 = 0, y0 = 0;
    // iPhones would zoom, scroll, or swipe back to the last page.
    const still = (e) => { if (!e.target.closest('.smbrief,[data-team]')) e.preventDefault(); }; box.addEventListener('touchstart', still, { passive: false }); box.addEventListener('touchmove', still, { passive: false }); box.oncontextmenu = (e) => e.preventDefault();
    const grab = (e, x) => { try { x.setPointerCapture(e.pointerId); } catch { /* fine */ } };
    if (Z) {
    // The whole screen is a trackpad. The mover walks while the finger moves, as far as the finger went, and stops when it stops. Lift and slide again to go on, from anywhere.
    const dot = (e) => { const r = Z.getBoundingClientRect(); D.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; };
    oneThumb(Z, { down: (e) => { x0 = e.clientX; y0 = e.clientY; hold = [x0, y0]; halt(); dot(e); D.classList.add('on'); }, move: (e) => { const dx = e.clientX - x0, dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY; dot(e); if (mine.big && !mine.down) lean(e.clientX, e.clientY); else { hold = null; drag(dx, dy); } }, up: () => { hold = null; D.classList.remove('on'); if (!down.size) { halt(); if (pad.m) { pad.m = 0; send(); } } } });
    B.onpointerdown = (e) => { grab(e, B); tap(true); }; B.onpointerup = B.onpointercancel = B.onlostpointercapture = () => tap(false);
    // On the gamepad (a phone held sideways, with a big screen) everything on the right is the button. Your eyes are on the big screen, so a thumb that's a little off still counts.
    const R = $('smgrip'); if (R) { R.onpointerdown = (e) => { grab(e, R); tap(true); }; R.onpointerup = R.onpointercancel = R.onlostpointercapture = () => tap(false); }
    }
    const tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200); if ($('smk')) enter(); button();
  }
  // Something big is slow, so there the thumb leans on it instead: slide the way it should go and hold. It stops when you lift. The middle comes along when the thumb goes further than ROOM, so turning around is always close by.
  const ROOM = 46; let hold = null;
  function lean(x, y) { if (!hold) hold = [x, y]; const dx = x - hold[0], dy = y - hold[1], d = Math.hypot(dx, dy); if (d > ROOM) { hold[0] += dx * (1 - ROOM / d); hold[1] += dy * (1 - ROOM / d); } if (d < 9) return; pad.a = Math.atan2(dy, dx); pad.m = 1; halt(); if (!swiped) { swiped = true; const h = $('smswipe'); if (h) h.hidden = true; } if (performance.now() - sent > 24) send(); }
  // The mover walks only while the finger moves. One comfortable swipe (REACH, in pixels) is the whole width of the house; a slow finger counts for less, to line up exactly.
  // owed = how far the finger is ahead of the mover, in tiles. It never gets further ahead than AHEAD, and it's gone when the finger rests, so a mover who can't keep up with a quick finger stops with it instead of walking on. way = where the finger is going, taken over its last few millimeters.
  const AHEAD = Math.max(.1, T.speed * .025), SLOP = 5, REACH = 150; let owed = 0, felt = 0, pace = 0, way = [0, 0], slop = 0, swiped = false, moved = 0, walked = 0;
  const halt = () => { owed = 0; way = [0, 0]; slop = 0; }, tile = () => { const st = P.st(), Z = $('smzone'), across = st && st.r ? HOUSES[st.r.h].maps[sizeFor(st.z || 3)].rows[0].length : 10; return Math.max(14, Math.min(REACH, (Z ? Z.clientWidth : 300) * .6) / across) * Math.max(1, Math.min(1.6, 1.75 - pace / 200)); };
  function drag(dx, dy) {
    const px = Math.hypot(dx, dy), ms = performance.now(); if (!px) return; const took = Math.max(4, ms - felt); pace = took > 120 ? px * 8 : pace + (px / took * 1000 - pace) * Math.min(1, took / 40); felt = ms; if (slop < SLOP) { slop += px; if (slop < SLOP) return; } // a tap that wobbles isn't a step
    if (way[0] * dx + way[1] * dy < 0) { way = [0, 0]; owed = 0; } const f = Math.exp(-px / 12); way = [way[0] * f + dx, way[1] * f + dy]; const d = Math.hypot(...way); if (d) owed = Math.min(AHEAD, owed + Math.max(0, (dx * way[0] + dy * way[1]) / d) / tile());
    moved += px; if (!swiped && moved > 90) { swiped = true; const h = $('smswipe'); if (h) h.hidden = true; } if (!walked && owed) { walked = performance.now(); requestAnimationFrame(stroll); }
  }
  function stroll(ms) {
    if (down.size) { halt(); walked = 0; return; } if (!$('smbtn') || !up() || document.hidden) { halt(); walked = 0; pad.m = 0; return; } if (mine.big && hold) { halt(); walked = 0; return; } const dt = Math.min(.05, Math.max(.004, (ms - walked) / 1000)), m0 = pad.m, a0 = pad.a; walked = ms; if (ms - felt > 40) owed = 0;
    if (owed < .012) { owed = 0; pad.m = 0; walked = 0; if (m0) send(); return; } pad.a = Math.atan2(way[1], way[0]); pad.m = Math.max(.13, Math.min(1, owed / (T.speed * dt * 1.4))); owed = Math.max(0, owed - pad.m * T.speed * dt); if (!m0 || Math.abs(pad.a - a0) > .1 || Math.abs(pad.m - m0) > .2 || ms - sent > 24) send(); requestAnimationFrame(stroll);
  }
  function tap(on) { pad.on = on; const B = $('smbtn'); if (B) B.classList.toggle('on', on); if (on) { pad.n = (pad.n + 1) % 256; pad.m = 0; halt(); buzz(15); } send(); }
  // What the button says. It's quiet when there's nothing in reach.
  function button() {
    const B = $('smbtn'); if (!B) return; if (was.big && !mine.big && pad.m === 1 && !down.size) { pad.m = 0; hold = null; send(); } was.big = mine.big; const [t, sub] = says(mine), e = $('smverb'), f = $('smsub'); if (e.textContent !== t) e.textContent = t; if (f.textContent !== sub) f.textContent = sub; B.classList.toggle('idle', !mine.verb && !mine.toss); B.classList.toggle('hot', !!mine.toss);
    const h = $('smme'); if (h) { const k = `${mine.held}|${mine.down}`; if (h._s !== k || !h._t || performance.now() - h._t > 3000) { h._t = performance.now(); const s = `${mover(P.me, team() || 0, mine.down ? 'sulk' : mine.held ? 'cheer' : 'stand')}<div>${pic(mine.held)}</div>`; if (h._h !== s) { h._h = s; h.innerHTML = s; } h._s = k; } }
    const c = $('smcoach'), say = up() && since() > 0 && !greeting ? mine.say || '' : ''; if (c && c._s !== say) { c._s = say; if (say) c.textContent = say; c.classList.toggle('on', !!say); }
    if (mine.down && !was.down) buzz([90, 40, 160]); was.down = mine.down;
  }
  // A keyboard, for whoever plays on a computer.
  const down = new Set(), KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'go', KeyE: 'go', Enter: 'go' };
  const key = (on) => (e) => { const k = KEYS[e.code]; if (!k || !$('stove') || !up() || e.metaKey || e.ctrlKey || (e.target && /INPUT|SELECT/.test(e.target.tagName))) return; e.preventDefault(); if (e.repeat) return; document.documentElement.classList.add('keys'); if (k === 'go') return reading() ? on && ready() : tap(on); if (on) down.add(k); else down.delete(k); const x = down.has('r') - down.has('l'), y = down.has('d') - down.has('u'); pad.m = x || y ? 1 : 0; if (pad.m) pad.a = Math.atan2(y, x); send(); };
  [window, P.seat ? window.parent : null].filter(Boolean).forEach((w) => { w.addEventListener('keydown', key(true)); w.addEventListener('keyup', key(false)); w.addEventListener('blur', () => { if (down.size) { down.clear(); pad.m = 0; } }); });

  /* ---------- your house, on this phone ---------- */
  const look = (pid) => ({ name: pid.startsWith('cpu-') ? '' : P.plain(pid) });
  const pips = (k, won) => Array.from({ length: T.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join(''), won = () => { const st = P.st(); return st.won || P.won() || [0, 0]; };
  // My own team is always on the left.
  const load = (k, i) => `<div class="smv t${k}"><small>${TEAMS[k].name}</small><strong id="smp${i}"></strong><span class="pips" id="smw${i}">${pips(k, won())}</span></div>`;
  const last = (st) => +String(st.key).split('-')[1] >= T.rounds;
  const house = (st, t, on) => `<div class="stove mv full t${t}" id="stove"><canvas id="smk"></canvas><div class="smtop" id="smtop"><div class="smbar">${load(t, 0)}<strong class="smx" id="smx"></strong>${load(1 - t, 1)}</div></div>${on ? thumbs() : `<div class="smwatch" id="smwatch"><b>${last(st) ? 'You’re watching this one' : 'You carry next round'}</b>Ten movers a side. Point, shout, take the credit.</div>`}<div class="smhint" id="smhint"></div><div class="mvx" id="mvx"></div><div class="smout" id="smout"></div><div class="sms" id="sms"></div><div class="smz" id="smz"></div><div id="smbrief"></div></div>`;
  function enter() {
    const st = P.st(), t = team() || 0; if (K && K.off) K.off(); const lv = Object.assign({}, T, (T.levels || {})[st.lv]);
    K = { at: `${st.at}`, dim: lv.dim, t, on: crew(), view: null, mirror: P.seat ? null : makeMirror({ r: st.r, z: st.z || 3, at: st.at, me: P.me, T: lv }), last: 0, off: null, from: 0, seen: 0, snap: null }; requestAnimationFrame(loop);
  }
  function loop(ms) {
    const k = K, st = P.st(), c = $('smk'); if (!k || !c || !st || k.at !== `${st.at}`) return leave(); requestAnimationFrame(loop); const dt = k.last ? Math.min(.1, (ms - k.last) / 1000) : 0; k.last = ms; const g = since(), move = st.phase === 'move', b = boss(), M = k.mirror, away = lost(!!M && move && g > 1 && g < T.seconds && M.quiet > QUIET); // everything keeps still until it's back
    let n = null, E = []; if (!P.seat) document.documentElement.classList.add('moving');
    if (M) {
      if (link && link.up()) { if (k.off) { k.off(); k.off = null; } k.from = ms; } else if (!k.off && ms - (k.from || (k.from = ms)) > 2500) k.off = P.net.on(`ans/rtx-${k.t}`, (v) => { if (!(link && link.up())) M.pieces(v); });
      n = M.step(dt, pad, move && g > 0 && g < T.seconds && !away, link ? link.rtt : 0); E = M.take(); k.kinds = M.kinds; if (n) { count(n.total - n.packed, M.theirs); if (move && g > 0) lastFew(n.total, n.total - n.packed, M.theirs); }
    } else if (b && b.at === k.at) { const kit = b.kits[k.t]; n = kit.snap(); E = b.events(k.t).filter((e) => e.no > k.seen); if (E.length) k.seen = E[E.length - 1].no; count(kit.left, b.kits[1 - k.t].left); if (move && g > 0) lastFew(kit.total, kit.left, b.kits[1 - k.t].left); k.kinds = kit.kinds; if (!k.M) k.M = kit.M; }
    if (!k.view && (M ? M.M : k.M)) k.view = makeView({ canvas: c, M: M ? M.M : k.M, kinds: k.kinds, team: k.t, look, calm, zoom: k.on ? 8.8 : 0, me: k.on ? P.me : '', dim: k.dim, more: (st.r || {}).x });
    if (k.view) { const top = $('smtop'), B = $('smbtn') || $('smwatch'), wide = innerWidth > innerHeight, tall = innerHeight > 500; k.view.size(c.clientWidth, c.clientHeight, [top.offsetTop + top.offsetHeight + 6, wide && !tall ? innerWidth - B.offsetLeft + 8 : 4, wide && !(tall && $('smwatch')) ? 10 : innerHeight - B.offsetTop + 14, 4]); }
    if (n) { k.snap = n; const p = n.P.find((q) => q.id === P.me); if (p) { mine = { verb: p.verb, big: p.big, down: p.down, strain: p.strain, toss: p.toss, held: p.held < 0 ? '' : k.kinds[p.held], say: callout(n, p, k5()) }; button(); } E.forEach((e) => happened(e, p)); }
    if (k.snap && k.view) { if (!move && !k.ended && st.win >= 0) { k.ended = 1; k.view.end(st.win === k.t ? 1 : -1); } k.view.frame(k.snap, Math.min(dt, .05), move ? Math.max(0, Math.min(1, (-g - 2.3) / .9)) : 0); } if (move) { if (!away) clock(g); } else if (!k.res) { k.res = 1; result(st); }
  }
  function leave() { lost(false); document.documentElement.classList.remove('moving'); if (!K) return; if (K.off) K.off(); K = null; if (P.seat) { try { window.parent.MOVERS.band(0); } catch { /* closing */ } } }
  // The leader's phone plays the whole house. The others only play what happens right by their own mover, or a room full of phones would say everything ten times.
  const k5 = () => ((P.st() || {}).r || {}).h; // which house this is
  function happened(e, p) {
    if (K.view) K.view.react(e); const near = P.seat || (p && Math.hypot(p.x - e.x, p.y - e.y) < 2.2 || ['load', 'smash', 'honk', 'horn', 'done', 'warn', 'rain', 'quake', 'snack', 'gift', 'turn', 'stare', 'fly', 'gong', 'swell', 'shade'].includes(e.k)); if (LOUD[e.k] && near) play(LOUD[e.k]);
    if (e.k === 'bump' && e.id === P.me) { hint('The jeepney got you', 0); buzz([90, 40, 160]); } else if (e.k === 'steal' && e.id === P.me) { hint('The ghost took it! Walk into it', 0); buzz(60); } else if (e.k === 'load' && e.id === P.me) buzz([25, 25, 40]); else if (e.k === 'warn') { const x = $('mvx'); x.innerHTML = alarm(e.n); x.classList.remove('on'); void x.offsetWidth; x.classList.add('on'); setTimeout(() => x.classList.remove('on'), 4200); buzz([40, 40, 40]); } else if (e.k === 'bark' && e.id === P.me) { hint('Bantay got you. Stay out of his circle!', 0); buzz([90, 40, 160]); } else if (e.k === 'growl') hint('Bantay is waking up', 0); else if (e.k === 'yum') hint('Turon! Your whole team is fast now', 1); else if (e.k === 'hand' && e.id === P.me) hint('Tita: “Fine. You take it.”'); else if (e.k === 'mine') hint('Tita has something. Walk into her!', 0); else if (e.k === 'zap' && mine.big) hint('Tiny! Now you can throw it', 1); else if (e.k === 'honk') hint('The truck is moving to the other side', 0); else if (e.k === 'gong') hint(k5() === 'castle' ? 'The drawbridge is going up!' : 'The front doors are about to swap', 0); else if (e.k === 'gulp' && e.id === P.me) { hint('You’re a giant! Grab something heavy', 1); buzz([30, 30, 90]); } else if (e.k === 'caught' && e.id === P.me) { hint('She saw you! Stand still when she looks', 0); buzz([90, 40, 160]); } else if (e.k === 'turn') { hint('Careful, the teacher is turning around', 0); buzz(40); } else if (e.k === 'fly') hint('Ho ho ho! Off to your truck', 1); else if (e.k === 'swell') hint('Free ride! Leave things on the sand and let go', 1); else if (e.k === 'shade') hint('Whatever’s in the shadow gets a free lift', 1); else if (e.k === 'glow') hint('Lava soon! Get off the part that glows', 0); else if (e.k === 'burn' && e.id === P.me) { hint('Hot! Stay off the lava', 0); buzz([90, 40, 160]); } else if (e.k === 'bubble' && e.id === P.me) hint('You float! Go over the walls', 1); else if (e.k === 'sneak') hint('Something’s walking home. Grab it!', 0); else if (e.k === 'horn') hint('Jeepney! Stay off the street', 0); else if (e.k === 'ready' && mine.big) buzz(30);
  }
  const shout = (t, k = -1, ms = 1100) => shoutIn($('sms'), t, k, ms, calm);
  let hinted = 0; function hint(t, good, ms = 2600) { const e = $('smhint'); if (!e) return; clearTimeout(hinted); e.textContent = t; e.classList.toggle('good', good === 1); e.classList.toggle('bad', good === 0); e.classList.add('on'); hinted = setTimeout(() => e.classList.remove('on'), ms); } // gold helps, red is trouble
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, count = (a, b) => [a, b].forEach((v, i) => { const e = $(`smp${i}`), t = v ? `${v} left` : 'Packed!'; if (e && e.textContent !== t) { e.textContent = t; if (!calm) e.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } });
  function clock(g) {
    const left = Math.max(0, Math.ceil(T.seconds - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('smx'), t = mmss(g < 0 ? T.seconds : left); if (c.textContent !== t) c.textContent = t; c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); play('beep'); } was.n = n; } else if (!was.go) { was.go = 1; if (g < 2) { shout('Move it!', -1, 900); play('horn'); const w = TWIST[k5()]; if (w && !P.alone()) hint(w[1], w[0], 6000); } }
    const b = boss(); if (b) b.band(g < 0 ? 0 : left <= 20 || was.few || was.few2 ? 2 : 1, 'movers'); if (left <= 20 && g > 0 && !was.end) { was.end = 1; shout('Last 20 seconds!', -1, 1300); play('go'); }
  }
  // One of the houses is nearly empty. Both teams hear it once.
  function lastFew(total, us, them) {
    const near = (left) => left > 0 && few({ total, packed: total - left }); if (!was.few && near(us)) { was.few = 1; shout(`Last ${FEW}!`, -1, 1300); play('go'); buzz([25, 25, 40]); } if (!was.few2 && near(them)) { was.few2 = 1; hint(`${TEAMS[1 - K.t].name}: only ${them} left!`); if (!was.few) play('go'); }
  }
  function result(st) {
    const k = K, t = k.t, a = st.left || [0, 0], old = P.now() - st.t0 > 5000, L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), b = boss(); if (b) b.band(0); pad.m = 0; pad.on = false; $('stove').classList.add('over'); $('smx').textContent = ''; $('smout').innerHTML = ''; count(a[t], a[1 - t]); if (!old) { shout(st.secs ? 'Packed!' : 'Time!', -1, 1300); play('horn'); }
    const show = () => {
      if (K !== k || !$('smz')) return; [t, 1 - t].forEach((q, i) => { $(`smw${i}`).innerHTML = pips(q, st.won); }); const row = (h, f, u = '') => { const q = Math.max(0, ...L.map(f)), x = q && L.find((y) => f(y) === q); return x ? `<p><small>${h}</small><span>${P.who(x.pid)}</span><b>${q}${u}</b></p>` : ''; };
      $('smz').innerHTML = `<div class="smq ${st.win < 0 ? '' : `t${st.win}`}"><h1>${headline(st, t)}</h1><p>${how(st)} ${over(st) ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}.` : `First to ${T.wins} rounds.`}</p>${r && r.p ? `<p class="yours"><b>+${fmt(r.p)}</b>${tally(r)}</p>` : ''}${L.length > 1 ? `<div class="smb3">${row('Moved the most', (x) => x.b + x.s)}${row('Longest throw', (x) => (x.f > 2 ? x.f : 0), ' m')}</div>` : ''}<div id="smswap"></div></div>`; if (!old) { buzz(st.win === t ? [40, 60, 40, 60, 120] : 60); play(st.win === t || P.seat ? (over(st) ? 'fanfare' : 'toot') : 'time'); }
    }; if (old || calm) show(); else setTimeout(show, 1500);
  }

  /* ---------- before a round: this house ---------- */
  const ready = () => { got = `${P.st().at}`; pad.on = true; send(); play('pop'); buzz(15); brief(); };
  function brief() {
    const e = $('smbrief'), st = P.st(), on = reading(), t = team(), carry = crew(); if (!e) return; if (!on || t === undefined) { if (e.firstChild) { e.innerHTML = ''; e.className = ''; } return; }
    if (!e.firstChild) {
      const n = +String(st.key).split('-')[1], keys = document.documentElement.classList.contains('keys') || matchMedia('(hover:hover) and (pointer:fine)').matches, who = P.alone() ? '' : `<div class="smyou">${mover(P.me, t, 'cheer')}<p><b>${TEAMS[t].name}</b>${carry ? `This is you, on the ${t ? 'right' : 'left'} of the big screen.` : 'Your team’s side. You’re watching this one.'}</p></div>`;
      e.className = 'smbrief'; e.innerHTML = `<div class="smpage${n > 1 ? '' : ' first'}"><div><small>Round ${n}</small><h1>${HOUSES[st.r.h].name}</h1>${who}${P.alone() && tells(st.r) ? '<div class="mvdemo"><canvas id="mvdemo"></canvas></div>' : ''}</div><div>${tells(st.r)}${n > 1 ? '' : basics(keys)}</div></div>${carry && !P.alone() ? TURN : ''}${carry ? `<button type="button" class="smgot">${urgent()}</button>` : '<p class="smgot off">Ten movers a side. You’re watching this one.</p>'}`; showTwist(e, { r: st.r, T, team: t, calm }); const b = e.querySelector('button'); if (b) { b.onclick = ready; urge(b, { only: () => lastOne(P.st(), P.me), sound: () => P.sfx && P.sfx.play('turn') }); }
    }
    const b = e.querySelector('button'); if (!b || got !== `${st.at}`) return; const ok = Object.values(st.ok || {}), L = Object.values(st.who || {}).map((w) => w[0]).filter((p) => p !== P.me && !/^(cpu|bot)-/.test(p) && !ok.includes(p)), text = L.length ? `Waiting for ${L.length > 2 ? `${L.length} more movers` : L.map(P.plain).join(' and ')}` : 'Here we go'; if (b.textContent !== text) b.textContent = text; b.classList.add('off');
  }
  function live() {
    const st = P.st(), e = $('smout'), w = $('smswap'); if (w) { const h = swap(st); if (w._h !== h) { w._h = h; w.innerHTML = h; } } if (!e || !st || !up()) return; brief(); if (!P.alone()) button(); const g = since(), t = team(); if (t === undefined) return;
    // Whoever comes in when it's already going gets one line instead of the page they missed. A phone that was reloaded gets it too.
    if (g < 0) { greeted = `${st.at}`; greeting = 0; } else if (crew() && greeted !== `${st.at}`) { greeted = `${st.at}`; greeting = performance.now() + 6000; } if (greeting && (performance.now() > greeting || moved > 260)) { greeting = 0; button(); }
    const h = greeting ? `<h1>You’re ${TEAMS[t].name}</h1><p>${P.alone() ? '' : `You’re on the ${t ? 'right' : 'left'}. `}Grab things and fill your truck!</p>` : P.alone() || g >= 0 || reading() ? '' : `<h1>You’re ${TEAMS[t].name}</h1><p>You’re on the ${t ? 'right' : 'left'}. Look for your face!</p><h2>${Math.ceil(-g)}</h2>`; if (e._h !== h) { e._h = h; e.innerHTML = h; }
  }
  return { up, view };
}
