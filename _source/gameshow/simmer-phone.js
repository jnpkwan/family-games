// Simmer on a phone. Two ways, with the same thumbs: the whole screen is a trackpad that walks the cook, and one button on the right always says what it will do.
// With a big screen the phone is only the controls. With no big screen your own kitchen is above them.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { FOOD, CALLED, TEAMS, KITCHENS, MENUS, TROUBLE, VERBS, packPad, sizeFor } from './simmer-rules.js';
import { callScreen } from './tide-link.js';
import { makeMirror } from './simmer-mirror.js';
import { makeLost, QUIET } from './gone.js';
import { makeView, tickets } from './simmer-view.js';
import { readMine } from './simmer-wire.js';
import { pic, who as animal } from './simmer-art.js';
import { recipes, news, nextStep } from './simmer-brief.js';
import { TURN } from './tide-phone.js';
import { shout as shoutIn } from './simmer-say.js';
import { makeEars } from './simmer-sounds.js';

export function makeStove(P) {
  const { G, fmt, big } = P, T = G.simmer, $ = (id) => document.getElementById(id), pad = { a: Math.PI / 2, m: 0, on: false, n: 0 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let link = null, ref = '', mine = { verb: 0, held: '' }, got = '', sent = 0, wait = 0, was = {}, K = null;
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, team = () => ((P.st() || {}).teams || {})[P.me], since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const slot = () => Object.values((P.st() || {}).who || {}).filter((w) => w[1] === team()).findIndex((w) => w[0] === P.me) % 5; // which neckerchief, the same as on the big screen
  const cooks = () => Object.values((P.st() || {}).who || {}).some((w) => w[0] === P.me); // five a kitchen: everybody else watches this round
  const up = () => { const st = P.st(); return !!st && st.phase === 'cook'; };
  const reading = () => { const st = P.st(); return up() && !st.go && since() < -3.2; }; // the page with the recipes is open
  // The leader's phone has both kitchens on the page behind this one, so nothing has to travel.
  const boss = () => { try { return P.seat && window.parent.SIMMER && window.parent.SIMMER.kits ? window.parent.SIMMER : null; } catch { return null; } };
  const send = () => { sent = performance.now(); const b = boss(), t = packPad(pad); if (b) b.pad(P.me, t); else if (link) link.send(t); };
  // The line to the big screen (or the leader's phone) opens as soon as this game does. A reloaded one needs a new line.
  setInterval(() => { const st = P.st(), on = !!st && st.game === 'simmer' && P.joined() && !P.seat; if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); } }, 400);
  setInterval(() => { if (!up() || !$('smbtn')) return; if (got) { pad.on = got === `${P.st().at}` && reading(); if (!pad.on) got = ''; } if (performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pad.m = 0; pad.on = false; } });
  // Sound: the leader's comes from the page behind, everybody else's from here.
  const play = (n) => { const b = boss(); if (b) b.sfx(n); else if (P.sfx) P.sfx.play(n); };
  function hear(t) { if (typeof t !== 'string') return; if (t[0] === 'V' && !P.alone()) { mine = readMine(t); button(); } else if (K && K.mirror) K.mirror.hear(t); }

  function view(base) {
    const st = P.st(), t = team(), on = st.phase === 'cook' ? cooks() : !!(K && K.on), here = `${base}|stove${st.tk}${on ? '' : 'w'}`;
    if (P.alone()) { if (st.phase === 'cook' ? t !== undefined : K && K.at === `${st.at}` && $('smk')) return { key: here, bind, live, html: kitchen(st, t || 0, on) }; } else if (st.phase !== 'done' && t !== undefined && on) return { key: `${here}${t}`, bind, live, html: controls(t) };
    if (st.phase === 'done') return done(base); return { key: `${base}|wait`, html: big(P.art, 'You cook in the next round', P.alone() ? '' : t === undefined ? 'Watch the big screen' : `Cheer for ${TEAMS[t].name} on the big screen`) };
  }
  const HAND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 27V10a3.5 3.5 0 017 0v12-3a3.5 3.5 0 017 0v4a3.5 3.5 0 017 1v8c0 8-5 12-12 12-6 0-9-3-12-8l-5-8a3.4 3.4 0 015-4z"/></svg>'; // nothing in reach
  const thumbs = () => `<div class="smzone" id="smzone"><i class="smdot" id="smdot"></i><span class="smswipe" id="smswipe"${swiped ? ' hidden' : ''}><svg viewBox="0 0 64 28" aria-hidden="true"><path d="M20 5L10 14l10 9M44 5l10 9-10 9M12 14h40"/></svg>Slide to walk</span></div><div class="smcoach" id="smcoach"></div><button type="button" class="smbtn idle none" id="smbtn">${HAND}<b id="smverb"></b></button>`;
  const controls = (t) => `<div class="stove only t${t}" id="stove"><div class="smpad" aria-hidden="true"></div><div class="smgrip" id="smgrip"></div><div class="smme" id="smme"></div>${thumbs()}<div class="smout" id="smout"></div><div id="smbrief"></div></div>`;
  function done(base) {
    const st = P.st(), left = P.alone() ? 0 : st.t0 + 1900 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, 'Time!', 'Look up. Who made more?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next round!') };
    return { still: 'done', key: `${base}|done${P.side()}`, html: `<div class="myteam simmer t${r.team}">${big(P.art, headline(st, r.team), `${r.p ? `+${fmt(r.p)} points. ` : ''}${tally(r)}`)}${swap(st)}</div>` };
  }
  // Between two rounds you can go and cook for the others (data-team: phone.js sends it).
  const swap = (st) => { const t = P.side(), n = st.teams && st.teams[P.me]; if (over(st) || last(st) || t === undefined || Object.keys(st.teams || {}).length < 2) return ''; return `<button type="button" class="smside" data-team="${1 - t}">${t === n ? `Switch to ${TEAMS[1 - t].name}` : `You’re ${TEAMS[t].name} next round. Undo`}</button>`; };
  const over = (st) => Math.max(...st.won) >= T.wins, headline = (st, t) => (st.win < 0 ? 'Dead even!' : st.win === t ? (over(st) ? `${TEAMS[t].name} wins it all!` : `${TEAMS[t].name} takes it!`) : over(st) ? 'They won this time' : 'They got this one');
  const some = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : ''), tally = (r) => { const L = [some(r.s, 'dish served', 'dishes served'), some(r.c, 'thing chopped', 'things chopped'), some(r.f, 'fire put out', 'fires put out')].filter(Boolean); return L.length ? `${L.join(', ')}.` : ''; };

  /* ---------- the thumbs ---------- */
  function bind() {
    pad.m = 0; pad.on = false; was = {}; halt(); mine = { verb: 0, held: '' }; const Z = $('smzone'), D = $('smdot'), B = $('smbtn'), box = $('stove'); let id = null, x0 = 0, y0 = 0;
    // iPhones would zoom, scroll, or swipe back to the last page.
    const still = (e) => { if (!e.target.closest('.smbrief,[data-team]')) e.preventDefault(); }; box.addEventListener('touchstart', still, { passive: false }); box.addEventListener('touchmove', still, { passive: false }); box.oncontextmenu = (e) => e.preventDefault();
    const grab = (e, x) => { try { x.setPointerCapture(e.pointerId); } catch { /* fine */ } };
    if (Z) {
    // The whole screen is a trackpad. The cook walks while the finger moves, as far as the finger went, and stops when it stops. Lift and slide again to go on, from anywhere.
    const dot = (e) => { const r = Z.getBoundingClientRect(); D.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; };
    Z.onpointerdown = (e) => { if (id !== null) return; id = e.pointerId; grab(e, Z); x0 = e.clientX; y0 = e.clientY; halt(); dot(e); D.classList.add('on'); };
    Z.onpointermove = (e) => { if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY; dot(e); drag(dx, dy); };
    Z.onpointerup = Z.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; D.classList.remove('on'); if (!down.size) { halt(); if (pad.m) { pad.m = 0; send(); } } };
    B.onpointerdown = (e) => { grab(e, B); tap(true); }; B.onpointerup = B.onpointercancel = () => tap(false);
    // On the gamepad (a phone held sideways, with a big screen) everything on the right is the button. Your eyes are on the big screen, so a thumb that's a little off still counts.
    const R = $('smgrip'); if (R) { R.onpointerdown = (e) => { grab(e, R); tap(true); }; R.onpointerup = R.onpointercancel = R.onlostpointercapture = () => tap(false); }
    }
    const tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200); if ($('smk')) enter(); button();
  }
  // The cook moves only while the finger does. One comfortable swipe (REACH, in pixels) is the whole width of this kitchen's floor; a slow finger counts for less, to line up exactly.
  // owed = how far the finger is ahead of the cook, in tiles. It never gets further ahead than AHEAD, and it's gone when the finger rests, so a cook who can't keep up with a quick finger stops with it instead of walking on. way = where the finger is going, taken over its last few millimeters.
  const AHEAD = Math.max(.1, T.speed * .025), SLOP = 5, REACH = 150; let owed = 0, felt = 0, pace = 0, way = [0, 0], slop = 0, swiped = false, moved = 0, walked = 0;
  const halt = () => { owed = 0; way = [0, 0]; slop = 0; }, tile = () => { const st = P.st(), Z = $('smzone'), across = st && st.r ? KITCHENS[st.r.k].maps[sizeFor(st.z || 2)][0].length - 2 : 7; return Math.max(14, Math.min(REACH, (Z ? Z.clientWidth : 300) * .6) / across) * Math.max(1, Math.min(1.6, 1.75 - pace / 200)); };
  function drag(dx, dy) {
    const px = Math.hypot(dx, dy), ms = performance.now(); if (!px) return; const took = Math.max(4, ms - felt); pace = took > 120 ? px * 8 : pace + (px / took * 1000 - pace) * Math.min(1, took / 40); felt = ms; if (slop < SLOP) { slop += px; if (slop < SLOP) return; } // a tap that wobbles isn't a step
    if (way[0] * dx + way[1] * dy < 0) { way = [0, 0]; owed = 0; } const f = Math.exp(-px / 12); way = [way[0] * f + dx, way[1] * f + dy]; const d = Math.hypot(...way); if (d) owed = Math.min(AHEAD, owed + Math.max(0, (dx * way[0] + dy * way[1]) / d) / tile());
    moved += px; if (!swiped && moved > 90) { swiped = true; const h = $('smswipe'); if (h) h.hidden = true; } if (!walked && owed) { walked = performance.now(); requestAnimationFrame(stroll); }
  }
  function stroll(ms) {
    if (down.size) { halt(); walked = 0; return; } if (!$('smbtn') || !up() || document.hidden) { halt(); walked = 0; pad.m = 0; return; } const dt = Math.min(.05, Math.max(.004, (ms - walked) / 1000)), m0 = pad.m, a0 = pad.a; walked = ms; if (ms - felt > 40) owed = 0;
    if (owed < .012) { owed = 0; pad.m = 0; walked = 0; if (m0) send(); return; } pad.a = Math.atan2(way[1], way[0]); pad.m = Math.max(.13, Math.min(1, owed / (T.speed * dt * 1.4))); owed = Math.max(0, owed - pad.m * T.speed * dt); if (!m0 || Math.abs(pad.a - a0) > .1 || Math.abs(pad.m - m0) > .2 || ms - sent > 24) send(); requestAnimationFrame(stroll);
  }
  function tap(on) { pad.on = on; const B = $('smbtn'); if (B) B.classList.toggle('on', on); if (on) { pad.n = (pad.n + 1) % 256; pad.m = 0; halt(); buzz(15); } send(); }
  // The picture of whatever the next step is about, so nobody has to know what kangkong looks like.
  const NAMED = Object.keys(FOOD).map((f) => [FOOD[f].name.toLowerCase(), f]).concat(Object.keys(CALLED).map((c) => [CALLED[c], c])).sort((a, b) => b[0].length - a[0].length), shown = (say) => { const s = say.toLowerCase(), f = NAMED.find((x) => s.includes(` ${x[0]}`)); return f ? pic(f[1]) : / plate/.test(s) ? pic('p:') : ''; };
  // What the button says. It's quiet when there's nothing in reach.
  const BUSY = { Chop: 'Chopping', Wash: 'Washing', Scrape: 'Scraping' };
  function button() {
    const B = $('smbtn'); if (!B) return; const v = VERBS[mine.verb] || '', t = mine.work ? BUSY[v] || v : v === 'Throw' ? 'Hold to throw' : v, e = $('smverb'); if (e.textContent !== t) e.textContent = t; B.classList.toggle('none', !t); B.setAttribute('aria-label', t || 'Nothing to do here'); B.classList.toggle('idle', !v || v === 'Throw' || v === 'Cooking'); B.classList.toggle('busy', !!mine.work); B.classList.toggle('hot', v === 'Serve' || v === 'Spray');
    const h = $('smme'); if (h) { const s = `${mug(team())}<div>${mine.held ? pic(mine.held) : ''}</div>`; if (h._s !== mine.held) { h._s = mine.held; h.innerHTML = s; } }
    const c = $('smcoach'), say = up() && since() > 0 ? mine.say || '' : ''; if (c && c._s !== say) { c._s = say; if (say) c.innerHTML = `${shown(say)}<span>${say}</span>`; c.classList.toggle('on', !!say); }
    if (mine.down && !was.down) buzz([90, 40, 160]); was.down = mine.down;
  }
  // A keyboard, for whoever plays on a computer.
  const down = new Set(), KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'go', KeyE: 'go', Enter: 'go' };
  const key = (on) => (e) => { const k = KEYS[e.code]; if (!k || !$('stove') || !up() || e.metaKey || e.ctrlKey || (e.target && /INPUT|SELECT/.test(e.target.tagName))) return; e.preventDefault(); if (e.repeat) return; document.documentElement.classList.add('keys'); if (k === 'go') return reading() ? on && ready() : tap(on); if (on) down.add(k); else down.delete(k); const x = down.has('r') - down.has('l'), y = down.has('d') - down.has('u'); pad.m = x || y ? 1 : 0; if (pad.m) pad.a = Math.atan2(y, x); send(); };
  [window, P.seat ? window.parent : null].filter(Boolean).forEach((w) => { w.addEventListener('keydown', key(true)); w.addEventListener('keyup', key(false)); w.addEventListener('blur', () => { if (down.size) { down.clear(); pad.m = 0; } }); });

  /* ---------- your kitchen, on this phone ---------- */
  const mug = (t) => (P.cutOut(P.me) ? P.av(P.me) : animal(P.me, t, slot())); // me, the way the kitchen shows me
  const look = (pid) => ({ name: pid.startsWith('cpu-') ? '' : P.plain(pid), head: P.cutOut(pid) });
  const pips = (k, won) => Array.from({ length: T.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join(''), won = () => { const st = P.st(); return st.won || P.won() || [0, 0]; };
  // My own team is always on the left.
  const cash = (k, i) => `<div class="smv t${k}"><small>${TEAMS[k].name}</small><strong id="smp${i}">₱0</strong><span class="pips" id="smw${i}">${pips(k, won())}</span></div>`;
  const last = (st) => +String(st.key).split('-')[1] >= T.rounds;
  const kitchen = (st, t, on) => `<div class="stove full t${t}" id="stove"><canvas id="smk"></canvas><div class="smtop" id="smtop"><div class="smbar">${cash(t, 0)}<strong class="smx" id="smx"></strong>${cash(1 - t, 1)}</div><div class="smo" id="smo"></div></div>${on ? thumbs() : `<div class="smwatch" id="smwatch"><b>${last(st) ? 'You’re watching this one' : 'You cook next round'}</b>Five cooks to a kitchen. Point, shout, take the credit.</div>`}<div class="smhint" id="smhint"></div><div class="smout" id="smout"></div><div class="sms" id="sms"></div><div class="smz" id="smz"></div><div id="smbrief"></div></div>`;
  function enter() {
    const st = P.st(), t = team() || 0; if (K && K.off) K.off(); const lv = Object.assign({}, T, (T.levels || {})[st.lv]);
    K = { at: `${st.at}`, dim: lv.dim, t, on: cooks(), view: null, slips: tickets($('smo'), calm, () => (innerWidth > innerHeight && innerWidth < 700 ? 2 : 3)), mirror: P.seat ? null : makeMirror({ r: st.r, z: st.z || 2, at: st.at, me: P.me, speed: lv.speed }), last: 0, off: null, from: 0, seen: 0, snap: null }; requestAnimationFrame(loop);
  }
  function loop(ms) {
    const k = K, st = P.st(), c = $('smk'); if (!k || !c || !st || k.at !== `${st.at}`) return leave(); requestAnimationFrame(loop); const dt = k.last ? Math.min(.1, (ms - k.last) / 1000) : 0; k.last = ms; const g = since(), cook = st.phase === 'cook', b = boss(), M = k.mirror;
    const away = lost(!!M && cook && g > 1 && g < T.seconds && M.quiet > QUIET); // the leader's phone is locked, or its page reloads: everything keeps still until it's back
    let n = null, E = []; if (!P.seat) document.documentElement.classList.add('cooking');
    if (M) {
      if (link && link.up()) { if (k.off) { k.off(); k.off = null; } k.from = ms; } else if (!k.off && ms - (k.from || (k.from = ms)) > 2500) k.off = P.net.on(`ans/rtx-${k.t}`, (v) => { if (!(link && link.up())) M.pieces(v); });
      n = M.step(dt, pad, cook && g > 0 && g < T.seconds && !away, link ? link.rtt : 0); E = M.take(); k.lay = M.M.S; if (n) money(n.tips, M.theirs);
    } else if (b && b.at === k.at) { const kit = b.kits[k.t]; n = kit.snap(); const p = n.P.find((q) => q.id === P.me); if (p) n.ring = p.aim; E = b.events(k.t).filter((e) => e.no > k.seen); if (E.length) k.seen = E[E.length - 1].no; money(kit.tips, b.kits[1 - k.t].tips); k.lay = kit.S; if (!k.M) k.M = kit.M; }
    if (!k.view && (M ? M.M : k.M)) k.view = makeView({ canvas: c, M: M ? M.M : k.M, team: k.t, look, calm, zoom: 11.2, me: P.me, dim: k.dim });
    if (k.view) { const top = $('smtop'), B = $('smbtn') || $('smwatch'), wide = innerWidth > innerHeight, tall = innerHeight > 500; k.view.size(c.clientWidth, c.clientHeight, [top.offsetTop + top.offsetHeight + 6, wide && !tall ? innerWidth - B.offsetLeft + 8 : 4, wide && !(tall && $('smwatch')) ? 10 : innerHeight - B.offsetTop + 14, 4]); }
    if (n) { k.snap = n; const p = n.P.find((q) => q.id === P.me); if (p) { mine = { verb: p.verb, work: p.work, down: p.down, held: p.held, say: k.lay ? nextStep(k.lay, n, p) : '' }; button(); } E.forEach((e) => happened(e, p)); k.slips.set(n.orders); }
    if (k.snap && k.view) k.view.frame(k.snap, Math.min(dt, .05)); if (cook) { if (!away) clock(g); } else if (!k.res) { k.res = 1; result(st); }
  }
  const lost = makeLost();
  function leave() { lost(false); document.documentElement.classList.remove('cooking'); if (!K) return; if (K.off) K.off(); K = null; if (P.seat) { try { window.parent.SIMMER.band(0); } catch { /* closing */ } } }
  // The leader's phone plays the whole kitchen. The others only play what happens right by their own cook, or a room full of phones would say everything ten times.
  const ears = makeEars();
  function happened(e, p) {
    if (K.view) K.view.react(e); const near = P.seat || (p && Math.hypot(p.x - e.x, p.y - e.y) < 1.7); if (near && (e.k !== 'order' || P.seat)) { const heard = ears(e.k, K.t); if (heard) play(heard); }
    if (e.k === 'trouble') { shout(`${TROUBLE[e.t][0]}!`, 1 - K.t, 1600); play('climb'); buzz([60, 40, 60]); hint(`${TEAMS[1 - K.t].name} sent you this. ${TROUBLE[e.t][1]}`); } else if (e.k === 'send') { shout(`${T.streak} in a row!`, K.t, 1300); hint(`You sent ${TEAMS[1 - K.t].name} some trouble`); }
    else if (e.k === 'fire') { hint('Fire! Grab the extinguisher'); buzz(60); } else if (e.k === 'lost') hint('A customer left'); else if (e.k === 'mad') hint('Somebody is angry. They’ll wait, but there’s no tip'); else if (e.k === 'bump' && e.id === P.me) buzz([90, 40, 160]); else if (e.k === 'serve' && e.id === P.me) buzz([25, 25, 40]);
  }
  const shout = (t, k = -1, ms = 1100) => shoutIn($('sms'), t, k, ms, calm);
  let hinted = 0; function hint(t) { const e = $('smhint'); if (!e) return; clearTimeout(hinted); e.textContent = t; e.classList.add('on'); hinted = setTimeout(() => e.classList.remove('on'), 2600); }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, money = (a, b) => [a, b].forEach((v, i) => { const e = $(`smp${i}`), t = `₱${fmt(v)}`; if (e && e.textContent !== t) { e.textContent = t; if (!calm && v) e.animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } });
  function clock(g) {
    const left = Math.max(0, Math.ceil(T.seconds - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('smx'), t = mmss(g < 0 ? T.seconds : left); if (c.textContent !== t) c.textContent = t; c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); play('beep'); } was.n = n; } else if (!was.go) { was.go = 1; if (g < 2) { shout('Cook!', -1, 900); play('horn'); } }
    const b = boss(); if (b) b.band(g < 0 ? 0 : left <= 20 ? 2 : 1, 'simmer'); if (left <= 20 && g > 0 && !was.end) { was.end = 1; shout('Last 20 seconds!', -1, 1300); play('go'); }
  }
  function result(st) {
    const k = K, t = k.t, a = st.tips || [0, 0], old = P.now() - st.t0 > 5000, L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), b = boss(); if (b) b.band(0); pad.m = 0; pad.on = false; $('stove').classList.add('over'); $('smx').textContent = ''; $('smout').innerHTML = ''; money(a[t], a[1 - t]); if (!old) { shout('Time!', -1, 1300); play('horn'); }
    const show = () => {
      if (K !== k || !$('smz')) return; [t, 1 - t].forEach((q, i) => { $(`smw${i}`).innerHTML = pips(q, st.won); }); const row = (h, f) => { const q = Math.max(0, ...L.map((x) => x[f])), x = q && L.find((y) => y[f] === q); return x ? `<p><small>${h}</small><span>${P.who(x.pid)}</span><b>${q}</b></p>` : ''; };
      $('smz').innerHTML = `<div class="smq ${st.win < 0 ? '' : `t${st.win}`}"><h1>${headline(st, t)}</h1><p>₱${fmt(a[t])} to ₱${fmt(a[1 - t])}. ${over(st) ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${T.wins} rounds`}</p>${r && r.p ? `<p class="yours"><b>+${fmt(r.p)}</b>${tally(r)}</p>` : ''}${L.length > 1 ? `<div class="smb3">${row('Most served', 's')}${row('Most chopped', 'c')}</div>` : ''}<div id="smswap"></div></div>`; if (!old) { buzz(st.win === t ? [40, 60, 40, 60, 120] : 60); play(st.win === t || P.seat ? (over(st) ? 'fanfare' : 'toot') : 'time'); }
    }; if (old || calm) show(); else setTimeout(show, 1500);
  }

  /* ---------- before a round: the recipes ---------- */
  const ready = () => { got = `${P.st().at}`; pad.on = true; send(); play('pop'); buzz(15); brief(); };
  function brief() {
    const e = $('smbrief'), st = P.st(), on = reading(), t = team(), cook = cooks(); if (!e) return; if (!on || t === undefined) { if (e.firstChild) { e.innerHTML = ''; e.className = ''; } return; }
    if (!e.firstChild) {
      const n = +String(st.key).split('-')[1], keys = document.documentElement.classList.contains('keys') || matchMedia('(hover:hover) and (pointer:fine)').matches, who = P.alone() ? '' : `<div class="smyou">${mug(t)}<p><b>${TEAMS[t].name}</b> ${cook ? `on the ${t ? 'right' : 'left'} of the big screen` : 'You’re watching this one'}</p></div>`;
      const walk = n > 1 || !cook ? '' : `<p>${keys ? 'Arrow keys to walk, <b>Space</b> for everything else.' : '<b>Slide your thumb</b> to walk. Your cook stops when you stop. The big button does everything else.'}</p>`;
      e.className = 'smbrief'; e.innerHTML = `<div class="smpage"><div><small>Round ${n}: ${MENUS[st.r.m].name}</small><h1>${KITCHENS[st.r.k].name}</h1>${who}</div><ul class="smrec n${MENUS[st.r.m].dishes.length}" aria-label="Recipes">${recipes(st.r.m)}</ul><div class="smnews">${walk}${news(n, st.r)}</div></div>${cook && !P.alone() ? TURN : ''}${cook ? '<button type="button" class="smgot">Got it</button>' : '<p class="smgot off">Five cooks to a kitchen. You’re watching this one.</p>'}`; const b = e.querySelector('button'); if (b) b.onclick = ready;
    }
    const b = e.querySelector('button'); if (!b || got !== `${st.at}`) return; const ok = Object.values(st.ok || {}), L = Object.values(st.who || {}).map((w) => w[0]).filter((p) => p !== P.me && !/^(cpu|bot)-/.test(p) && !ok.includes(p)), text = L.length ? `Waiting for ${L.length > 2 ? `${L.length} more cooks` : L.map(P.plain).join(' and ')}` : 'Here we go'; if (b.textContent !== text) b.textContent = text; b.classList.add('off');
  }
  function live() {
    const st = P.st(), e = $('smout'), w = $('smswap'); if (w) { const h = swap(st); if (w._h !== h) { w._h = h; w.innerHTML = h; } } if (!e || !st || !up()) return; brief(); if (!P.alone()) button(); const g = since(), t = team(); if (t === undefined) return;
    const h = P.alone() || g >= 0 || reading() ? '' : `<h1>You’re ${TEAMS[t].name}</h1><p>Your kitchen is on the ${t ? 'right' : 'left'}. Look for your name.</p><h2>${Math.ceil(-g)}</h2>`; if (e._h !== h) { e._h = h; e.innerHTML = h; }
  }
  return { up, view };
}
