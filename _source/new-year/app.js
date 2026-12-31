// The screens: sign up, menu, before a game, playing, the score, the board, and the player's own page.
import { TITLE, TAG, CLAN, SITE, GENS, HUNT, MIDNIGHT, NAMES, PANTRY, STEAL, YEAR } from './content.js';
import { clocked, timed } from '../gameshow/shade-rules.js';
import * as net from './net.js';
import { SLOTS, tally, standings, ranked, proper } from './score.js';
import { hunt, fetchPicture, spriteOf } from './hunt.js';
import { steal } from './steal.js';
import { pantry } from './pantry.js';
import * as people from './people.js';
import { FAKES } from './draw/coke.js';
import { sfx } from './sound.js';
import { calm, countUp, edge, shell, show as fireworks, endShow, jump, launch, sky } from './fx.js';
import { celebrate, goOn, hop, showy } from './finale.js';
import { land, lift, settled } from './glide.js';
import { live, casting, play as act } from './live.js';
import { TOWN, SKY, crew, crewSrc, rocket } from './scenery.js';

const $ = (id) => document.getElementById(id), app = $('app'), root = document.documentElement;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => Math.round(n).toLocaleString('en-US'), plural = (n, w, W = `${w}s`) => `${n} ${n === 1 ? w : W}`;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: it lasts until the page closes */ } } };
const K = net.preview ? 'ny-end-' : net.demo ? 'ny-demo-' : 'ny-', IDS = ['hunt', 'steal', 'pantry']; // the story: find the Coke, steal it, put it away

let me = store.get(`${K}me`) || '', data = { players: {}, plays: {}, here: {}, out: {}, faced: [], opens: {}, close: 0 }, screen = '', stop = null, run = null, drill = null; // run: the try that's being played, kept through a reload. drill: a practice round, which isn't kept anywhere
const cur = () => drill || run;
try { run = JSON.parse(store.get(`${K}run`)); if (run && !IDS.includes(run.g)) run = null; } catch { /* fine */ }
const keepRun = (r) => { run = r; store.set(`${K}run`, r ? JSON.stringify(r) : ''); };
const mine = () => data.players[me], myGen = () => mine().gen, G = (g) => GENS[g], th = (g) => `the ${G(g).tag}`, The = (g) => `The ${G(g).tag}`; // never "the 4th" alone: next to a score that reads like a place
const over = () => net.now() >= data.close, shut = (g) => net.now() < (data.opens[g] || 0), early = () => IDS.every(shut); // shut: this game's day hasn't come yet
const finishing = () => over() && net.now() < data.close + 18e5 && Object.keys(data.players).some((p) => Object.values(data.plays[p] || {}).some((t) => t && t.p === undefined && t.s > net.now() - 36e4));
const done = (s) => !!s && typeof s.p === 'number', plays = () => data.plays[me] || {};
const left = (g) => SLOTS[g].filter((s) => !done(plays()[s])), next = (g) => left(g)[0], T = () => tally(plays()), rows = () => standings(data.players, data.plays, GENS);

/* ---------- loading ---------- */
async function refresh() {
  const d = await net.load(), was = data;
  // Scores still on their way out of this phone count already.
  net.waiting().forEach(({ path, v }) => { const [, p, s] = path.split('/'); if (!done((d.plays[p] || {})[s])) (d.plays[p] = d.plays[p] || {})[s] = { ...v, f: net.now() }; });
  data = d; Object.keys(d.players).forEach((p) => people.know(p, d.players[p].name, d.players[p].gen, faces[p] || '')); getFaces(); tellNews(was); if (me && !mine()) { leave(); say('This phone was signed out. Type your first name to play.'); if (screen !== 'play') home(); }
}
const enter = (p) => { me = p; store.set(`${K}me`, p); }, leave = () => { me = ''; store.set(`${K}me`, ''); keepRun(null); };
const say = (t) => { const e = $('toast'); e.textContent = t; e.hidden = !t; clearTimeout(say.t); if (t) say.t = setTimeout(() => say(''), 4800); };
async function look() {
  if (document.hidden) return; if (net.unsent()) await net.flush();
  if (!['menu', 'board', 'won'].includes(screen)) return; const was = screen, wasOver = over();
  try { await refresh(); } catch { return; } if (screen !== was) return; if (champs().length && !crowned) { victory(); return; } const y = scrollY; if (was === 'menu') menu(true); else if (was === 'won') victory(true); else board(true); if (wasOver === over()) scrollTo(0, y);
}
setInterval(look, 30000);

/* ---------- the page ---------- */
const speaker = document.createElement('button'); speaker.type = 'button'; speaker.className = 'speaker';
const drawSpeaker = () => { speaker.setAttribute('aria-label', sfx.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'); speaker.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="${sfx.muted ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`; };
speaker.onclick = () => { sfx.mute(!sfx.muted); drawSpeaker(); sfx.play('sparkle'); }; drawSpeaker();
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button'); if (b && b !== speaker && screen !== 'play') sfx.play('tap'); });
const wear = (g) => { const c = GENS[g] || { color: '#1D333E', deep: '#13252E', ink: '#FFFAF0' }; ['color', 'deep', 'ink'].forEach((k) => app.style.setProperty(`--${k}`, c[k])); };
// A warm, slow tune on every page (evening.js), and in a game the tune of that game: Eclipse's for stealing, and Haven's for putting away.
sfx.band(() => (screen === 'play' && cur() ? { tune: { hunt: 'seek', steal: 'heist', pantry: 'movers' }[cur().g], level: cur().g === 'hunt' ? 1 : .8 } : screen === 'drum' ? { tune: 'roll', level: 1 } : over() ? { tune: 'win', level: screen === 'won' && !landed ? 0 : 1 } : { tune: 'evening', level: 1 })); // the ending: a drumroll, silence, and then the party starts on "wins!"
let skies = [];
// Screens in FULL have the sky behind them, all the way down.
const FULL = ['gate', 'home', 'gens', 'same', 'load', 'selfie', 'drum'];
// Posters are all in the color of the player's generation (the winner's, at the end), made to look good in a screenshot.
const POSTER = ['hi', 'result', 'warm', 'me', 'won'];
let tapped = null, freeze = () => {};
function show(name, html, { keep, gen } = {}) {
  if (stop) { stop(); stop = null; } freeze(); endShow(); const lives = keep ? [...app.querySelectorAll('.live[data-live]')] : []; const full = FULL.includes(name), poster = POSTER.includes(name), stays = full ? app.querySelector('.sky') : null; // the same sky carries on from one screen to the next
  skies = skies.filter((k) => { if (stays && k.on === stays) return true; k.stop(); return false; });
  const old = keep ? null : lift(app, screen, { sky: stays, bare: document.body.classList.contains('away') || screen === 'load', tapped }); if (old) old.kept = !!stays; tapped = null;
  screen = name; document.body.dataset.screen = app.dataset.screen = name; document.body.classList.remove('away'); wear(gen === undefined ? (mine() ? myGen() : 0) : gen);
  if (stays) { [...app.childNodes].forEach((n) => { if (n !== stays) n.remove(); }); stays.insertAdjacentHTML('afterend', html); } else app.innerHTML = (full ? SKY : poster ? '<div class="flat" aria-hidden="true"></div>' : '') + html;
  app.className = `page${keep || name === 'play' ? '' : ' in'}${poster ? ' poster' : ''}`; edge();
  // Drawing the menu again leaves the scenes in it alone, so nothing blinks.
  app.querySelectorAll('.live[data-live]').forEach((e) => { const o = lives.find((q) => q.dataset.live === e.dataset.live && q.dataset.still === e.dataset.still); if (o) e.parentNode.replaceChild(o, e); });
  freeze = act(app); paintNow();
  const h = app.querySelector('.top'); (h || app).appendChild(speaker); speaker.classList.toggle('solo', !h); room(); if (!keep) scrollTo(0, 0); tickDown();
  app.querySelectorAll('[data-sky]').forEach((e) => { if (e !== stays) skies.push({ on: e, stop: sky(e, { low: e.classList.contains('sky') ? .42 : .5 }) }); });
  const tint = getComputedStyle(app).getPropertyValue('--color').trim(); if (keep) { if (poster) edge(tint); return; } land(app, old, name); if (poster) settled().then(() => { if (screen === name) edge(tint); });
}
const vv = window.visualViewport; let lastW = 0;
// How much screen is really there. Old phones are small, and browser bars take their share. An iPhone can go on reporting the smaller screen it had
// while a keyboard was closing, so the page is never shorter than the window itself, and it's measured again every second.
function room() {
  const W = root.clientWidth, typing = document.activeElement && document.activeElement.tagName === 'INPUT'; if (typing && W === lastW) return; lastW = W;
  const V = Math.floor(Math.max(root.clientHeight, vv ? vv.height * vv.scale : innerHeight)) - (screen === 'play' ? 0 : $('demo').offsetHeight); root.style.setProperty('--H', `${V}px`);
  root.style.fontSize = `${(16 * Math.max(.88, Math.min(1.2, W / 375, V / 600))).toFixed(2)}px`;
}
addEventListener('resize', room); if (vv) vv.addEventListener('resize', room); document.addEventListener('focusout', () => setTimeout(room, 350));
['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => { if (screen === 'play') e.preventDefault(); }, { passive: false }));
// The phone's Back button goes back to the menu, and never leaves a game by accident.
history.replaceState(1, ''); history.pushState(2, '');
addEventListener('popstate', () => { if (screen === 'selfie' && redo) { history.pushState(2, ''); menu(); return; } if (['gate', 'menu', 'home', 'load', 'selfie', 'drum', 'won'].includes(screen)) { history.back(); return; } history.pushState(2, ''); if (screen === 'play') return; if (champs().length) victory(); else if (mine()) menu(); else home(); });
let lock = null; const awake = async () => { try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch { /* fine */ } }, sleep = () => { if (lock) lock.release().catch(() => {}); lock = null; };

const top = (l, t = '') => `<header class="top">${l ? `<button class="back" data-go="${l}">‹ ${l === 'menu' ? 'Games' : l === 'board' ? 'Scores' : l === 'won' ? 'Winner' : 'Home'}</button>` : `<span class="nm">${t}</span>`}</header>`;
const swatch = (g) => `--c:${G(g).color};--d:${G(g).deep};--i:${G(g).ink}`;
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-go]'); if (!b || b.disabled) return; say(''); tapped = b; const [to, x] = b.dataset.go.split(':');
  if (to === 'menu') menu(); else if (to === 'home') home(); else if (to === 'board') { board(); refresh().then(settled).then(() => { if (screen === 'board') board(true); }).catch(() => {}); } else if (to === 'intro') intro(x); else if (to === 'start') start(x, b); else if (to === 'warm') warm(x, b); else if (to === 'redo') selfie(true); else if (to === 'replay') { crowned = false; victory(); } else if (to === 'won') { if (champs().length) victory(); else board(); } else if (to === 'me') mePoster(); else if (to === 'rules') rules(); else if (to === 'gens') pickGen(mine().name, true);
  else if (to === 'switch') { const n = mine() ? mine().name : ''; leave(); home(); say(`${n}’s scores are saved. The same name and generation brings them back.`); }
});

/* ---------- time ---------- */
const day = (t) => { const o = { timeZone: 'Asia/Manila' }, d = new Date(t), h = d.toLocaleTimeString('en-US', { ...o, hour: 'numeric', minute: '2-digit' }).replace(':00', ''); return `${d.toLocaleDateString('en-US', { ...o, weekday: 'long', month: 'long', day: 'numeric' })}, ${h}`; };
const togo = () => { const m = Math.ceil((data.close - net.now()) / 60000), h = Math.floor(m / 60); return m <= 0 ? '' : h >= 48 ? `${Math.floor(h / 24)} days left` : h ? `${plural(h, 'hour')} left` : `${plural(m, 'minute')} left`; };
const opens = (g) => { const d = data.opens[g], s = (t) => new Date(t).toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'long', day: 'numeric' }); return s(d) === s(net.now() + 864e5) ? 'Opens at midnight tonight' : `Opens ${s(d)}`; };
const DAILY = '<span>One\u00a0new\u00a0game\u00a0a\u00a0day: December\u00a029,\u00a030\u00a0and\u00a031.</span>', STORY = '<span>Find the Coke. Steal\u00a0it. Put\u00a0it\u00a0away.</span>';
const until = () => (net.demo ? 'This is the practice copy, so nothing here counts.' : data.close === MIDNIGHT ? `${IDS.some(shut) ? `${DAILY} ` : ''}<span>Play until December\u00a031, 11:59\u00a0PM\u00a0PHT.</span> <span>We\u00a0announce\u00a0the\u00a0winner on\u00a0January\u00a01,\u00a0at\u00a012\u00a0midnight.</span> <b>${togo()}</b>` : `Open until ${day(data.close)}\u00a0PHT. <b>${togo()}</b>`);
const ago = (t) => { const m = Math.floor((net.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${plural(Math.floor(m / 60), 'hour')} ago` : `${plural(Math.floor(m / 1440), 'day')} ago`; };

// The countdown everybody's waiting for: to midnight in Manila.
const cdn = (tag = '') => { const s = Math.ceil((MIDNIGHT - net.now()) / 1000), d = Math.floor(s / 86400), two = (n) => String(n).padStart(2, '0'); return s <= 0 ? '<b>Happy New Year!</b>' : `<b>${d ? `${d}d ` : ''}${s >= 3600 ? `${Math.floor(s / 3600) % 24}h ` : ''}${s >= 60 ? `${two(Math.floor(s / 60) % 60)}m ` : ''}${two(s % 60)}s</b> ${tag || `to ${YEAR}`}`; };
let struck = net.now() >= MIDNIGHT; function tickDown() { app.querySelectorAll('.cdn').forEach((e) => { e.innerHTML = cdn(e.dataset.tag); }); if (!struck && net.now() >= MIDNIGHT) { struck = true; setTimeout(look, 4000); if (screen !== 'play') { fireworks(16, () => sfx.play('boom')); sfx.play('fanfare'); } } }
setInterval(() => { tickDown(); if (screen !== 'play') room(); }, 1000);

/* ---------- faces ---------- */
const faces = {}, good = (d) => typeof d === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d);
// Everybody is a bobblehead (people.js): the head alone in a small round spot, or the whole person with a pose in a big one.
const inside = people.inside, whole = (p, pose, cls = '') => `<span class="${cls}whole" data-face="${p}" data-pose="${pose}">${inside(p, pose)}</span>`;
// A player's head on a spot of their generation's color, with their place on it in the ranking.
// What somebody was best at, once it's all over: a place among the three best players, and a ribbon for the best score in a game. Everybody who shares a best gets it.
// A ribbon always means "best at this game" and nothing else, so it's only ever next to the name of the game.
const TOP = ['Best in the family', 'Second in the family', 'Third in the family'], best = (E, g) => { const n = Math.max(0, ...E.map((x) => x[g])); return n ? E.filter((x) => x[g] === n) : []; };
function prizes(pid) {
  if (!over() || finishing()) return null; const E = ranked(rows()), x = E.find((q) => q.pid === pid); if (!x) return null; const games = IDS.filter((g) => best(E, g).includes(x));
  return { ribbon: games.length > 0, words: [...(x.total && x.place <= 3 ? [TOP[x.place - 1]] : []), ...games.map((g) => `Best at ${NAMES[g]}`)] };
}
const ROSE = `M${Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 6.2832, d = i % 2 ? 40 : 47; return `${(50 + Math.sin(t) * d).toFixed(1)} ${(48 - Math.cos(t) * d).toFixed(1)}`; }).join('L')}Z`, RIBBON = `<em class="rib"><svg viewBox="0 0 100 140" aria-hidden="true"><path class="tail" d="M30 74L14 134L34 124L46 138L56 84ZM70 74L86 134L66 124L54 138L44 84Z"/><path class="rose" d="${ROSE}"/><circle cx="50" cy="48" r="30"/><path class="st" d="M50 27l6.2 13.4 14.6 1.7-10.8 10 2.9 14.5L50 59.4 37.1 66.6 40 52.1l-10.8-10 14.6-1.7z"/></svg></em>`;
const face = (p, place) => { const g = data.players[p].gen; return `<i class="face" style="${swatch(g)}"><span data-face="${p}">${inside(p)}</span>${place ? `<b>${place}</b>` : ''}</i>`; };
let fetching = false;
async function getFaces() {
  if (fetching) return; fetching = true; const todo = data.faced.filter((p) => !(p in faces) && data.players[p]);
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const p = todo.shift(); try { faces[p] = await net.face(p); if (good(faces[p])) { people.know(p, data.players[p].name, data.players[p].gen, faces[p]); people.redraw(p); } } catch { /* next time */ } } })); fetching = false;
}
const faced = () => data.faced.includes(me);
// Nobody plays without one. The button opens the front camera, and a photo that's already on the phone works too. Some apps' own browsers can't open a camera, and then it says so.
let shot = '', redo = false, busy = false; const cam = (sel) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (sel) i.setAttribute('capture', 'user'); i.style.display = 'none'; document.body.appendChild(i); i.onchange = async () => { const f = i.files && i.files[0]; i.remove(); if (!f) return; say(''); busy = true; if (screen === 'selfie') selfie(redo); try { shot = (await people.takeHead(f)).d; } catch { shot = ''; say('That photo didn’t work. Try another one.'); } busy = false; if (screen === 'selfie') selfie(redo); }; i.click(); setTimeout(() => { if (screen === 'selfie' && !shot && !busy && !document.hidden && document.hasFocus()) say('Camera didn’t open? Open this page in Chrome or Safari instead.'); }, 2500); };
// again: they have one, and want another. The old one stays until the new one is saved.
function selfie(again = false) {
  redo = again; if (screen !== 'selfie') { shot = ''; people.warmUp(); } const g = myGen(), n = esc(mine().name), old = again && good(faces[me]); if (shot) people.know('new', mine().name, g, shot);
  const pic = shot ? whole('new', 'cheer') : busy ? '<i class="brew"></i>' : old ? whole(me, 'move') : '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 20h9l4-6h14l4 6h9a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4Z"/><circle cx="32" cy="35" r="10"/></svg>';
  show('selfie', `${busy ? top('') : again ? top('menu') : shot ? '' : top('')}<div class="mid"><div class="shutter${shot || (old && !busy) ? ' has' : ''}" style="${swatch(g)}">${pic}</div><h1>${busy ? 'Making your bobblehead…' : shot ? 'That’s you!' : again ? 'Time for a new one?' : `Selfie time, ${n}!`}</h1><p class="lead">${busy ? 'The first time can take a few seconds.' : shot ? 'This is how the whole family sees you, and how you play.' : again ? 'The new one takes the place of this one. Your scores stay.' : 'It turns into your bobblehead, and you need one to play. Everybody with the link can see it.'}</p>${busy ? '' : shot ? '<button class="cta" id="use">Use this one</button><button class="second" id="snap">Take another</button>' : `<button class="cta" id="snap">Take a ${again ? 'new ' : ''}selfie</button><button class="plain" id="pick">Choose a photo instead</button>`}</div>`); if (busy) return;
  $('snap').onclick = () => cam(true); if ($('pick')) $('pick').onclick = () => cam(false);
  if ($('use')) $('use').onclick = async () => {
    const b = $('use'); b.disabled = true; b.textContent = 'Saving…';
    try { await net.saveFace(me, shot); } catch (x) { if (net.refused(x)) await refresh().catch(() => {}); if (again || !data.faced.includes(me)) { say(over() ? 'The games have just closed.' : 'No signal. Check your connection and try again.'); if (b.isConnected) { b.disabled = false; b.textContent = 'Use this one'; } return; } }
    faces[me] = shot; people.know(me, mine().name, g, shot); shot = ''; redo = false; if (again) { menu(); say('Your new selfie is in.'); return; } data.faced.push(me); welcome();
  };
}

/* ---------- who's here right now ---------- */
// Everybody plays when they have time, but it should feel like one room. Every phone says that it's here and what it's doing, and the others show it.
const HERE = 75e3, LONG = { hunt: 17e4, steal: 9e4, pantry: 14e4 }, DOING = { menu: 'is here', warm: 'is practicing', ...Object.fromEntries(IDS.map((g) => [g, `is playing ${NAMES[g]}`])) }, SHORT = { menu: 'here', warm: 'practicing', hunt: 'finding Coke', steal: 'stealing Coke', pantry: 'putting it away' };
let beatAt = 0, beatOn = '', askedAt = 0, seen = null;
function beat() {
  if (document.hidden || !mine() || net.preview || over()) return; const on = screen === 'play' && cur() ? (drill ? 'warm' : run.g) : 'menu', t = Date.now(); if (on === beatOn ? t - beatAt < 4e4 : t - beatAt < 2e3) return;
  beatAt = t; beatOn = on; net.here(me, on).then(() => { if (net.able()) app.querySelectorAll('.redo').forEach((e) => { e.hidden = false; }); });
}
// The others who are here. Somebody halfway through a try is too, even if their phone hasn't said so.
function present() {
  const t = net.now(), L = {}; Object.keys(data.here).forEach((p) => { const h = data.here[p]; if (p !== me && data.players[p] && h && DOING[h.on] && Math.abs(t - h.at) < HERE) L[p] = { pid: p, on: h.on, at: h.at }; });
  Object.keys(data.plays).forEach((p) => { if (p === me || !data.players[p]) return; Object.keys(data.plays[p] || {}).forEach((s) => { const v = data.plays[p][s], g = gameOf(s); if (g && v && v.p === undefined && t - v.s < LONG[g] && !(L[p] && L[p].at > v.s)) L[p] = { pid: p, on: g, at: v.s }; }); });
  return Object.values(L).sort((a, b) => (a.on === 'menu') - (b.on === 'menu') || data.players[a.pid].name.localeCompare(data.players[b.pid].name));
}
const called = (p) => esc(data.players[p].name), who = (L) => (L.length === 1 ? called(L[0].pid) : L.length === 2 ? `${called(L[0].pid)} and ${called(L[1].pid)}` : `${called(L[0].pid)} and ${L.length - 1} more`);
// The last one who was here, for when nobody is.
const lately = () => Object.keys(data.players).filter((p) => p !== me).map((p) => ({ pid: p, at: Math.max(data.players[p].at || 0, (data.here[p] || {}).at || 0, ...Object.values(data.plays[p] || {}).map((v) => (v && (v.f || v.s)) || 0)) })).sort((a, b) => b.at - a.at)[0];
function paintNow() {
  const L = present(), e = $('now'), put = (n, h) => { if (n._h !== h) { n.innerHTML = h; n._h = h; } };
  app.querySelectorAll('[data-with]').forEach((w) => { const M = L.filter((m) => m.on === w.dataset.with); put(w, M.length ? `<span>${M.slice(0, 3).map((m) => face(m.pid)).join('')}</span>${who(M)} ${M.length > 1 ? 'are' : 'is'} playing now` : ''); }); if (!e) return;
  const last = L.length ? null : lately();
  put(e, L.length ? `<h2><i class="dot"></i>${L.length === 1 ? 'Here with you now' : `${L.length} of the family are here now`}</h2><div class="mates-now">${L.slice(0, 12).map((m) => `<span class="${m.on === 'menu' ? '' : 'busy'}"><i class="stand" style="${swatch(data.players[m.pid].gen)}">${whole(m.pid, 'move')}</i><b>${called(m.pid)}</b><small>${SHORT[m.on]}</small></span>`).join('')}${L.length > 12 ? `<span class="rest"><i>+${L.length - 12}</i></span>` : ''}</div>` : last ? `<p>${face(last.pid)}<span>${called(last.pid)} was here ${ago(last.at)}. Right now it’s just you.</span></p>` : '<p><span>You’re the first one here!</span></p>');
}
// Somebody arrives, starts a game, or finishes one: their selfie drops in at the top for a moment.
const waiting = [], TELL = ['menu', 'intro', 'board', 'rules']; let telling = false;
function hey(pid, text) { if (!data.players[pid] || waiting.length > 2) return; waiting.push([pid, text]); if (!telling) nextHey(); }
function nextHey() {
  const n = waiting.shift(); if (!n || !TELL.includes(screen) || !data.players[n[0]]) { telling = false; waiting.length = 0; return; } telling = true;
  const e = document.createElement('div'); e.className = 'hey'; e.setAttribute('role', 'status'); e.innerHTML = `${face(n[0])}<span><b>${called(n[0])}</b> ${n[1]}</span>`; document.body.appendChild(e); sfx.play('sparkle'); setTimeout(() => e.classList.add('bye'), 3000); setTimeout(() => { e.remove(); nextHey(); }, 3500);
}
function tellNews(was) {
  const L = present(); if (seen && TELL.includes(screen)) {
    Object.keys(data.players).flatMap((p) => (p === me ? [] : Object.keys(data.plays[p] || {}).filter((s) => gameOf(s) && done(data.plays[p][s]) && !done((was.plays[p] || {})[s])).map((s) => [p, s]))).slice(0, 2).forEach(([p, s]) => hey(p, `got ${fmt(data.plays[p][s].p)} in ${NAMES[gameOf(s)]}`));
    L.forEach((m) => { if (!(m.pid in seen) || (seen[m.pid] !== m.on && m.on !== 'menu')) hey(m.pid, DOING[m.on]); });
  }
  seen = Object.fromEntries(L.map((m) => [m.pid, m.on]));
}
setInterval(() => {
  beat(); if (document.hidden || !mine() || !['menu', 'intro', 'hi'].includes(screen) || Date.now() - askedAt < 1e4) return; askedAt = Date.now();
  net.others().then((h) => { data.here = h || {}; tellNews(data); paintNow(); }).catch(() => {});
}, 2500);

/* ---------- signing up ---------- */
const NAMEPLATE = `<p class="cdn" data-tag="until ${YEAR}"></p><h1><span>Battle of</span> <span>the Chiew</span> <span>Generations</span></h1><p class="tag">${TAG}</p>`;
const CREWS = `<div class="crews" aria-hidden="true">${TOWN}${Object.keys(GENS).map(crew).join('')}</div>`;
let draft = '';
function home() {
  const closed = over(); show('home', `<div class="home">${NAMEPLATE}
    ${closed ? '<p class="lead">The games are closed.</p><button class="cta" data-go="won">See who won</button>' : `<p class="lead">Find the Coke. Steal it. Put it away. Every point is for your generation.</p><form id="f"><input id="nm" maxlength="24" placeholder="Your first name" aria-label="Your first name" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(draft)}"><button class="cta" id="go">Join the battle</button></form>${net.demo ? '' : `<p class="hint">${data.close === MIDNIGHT ? `${IDS.some(shut) ? DAILY : ''} <span>We\u00a0announce\u00a0the\u00a0winner on\u00a0January\u00a01,\u00a0at\u00a012\u00a0midnight\u00a0PHT.</span>` : until()}</p>`}<p class="two"><button class="plain" data-go="rules">How the points work</button><button class="plain" data-go="board">See the scores</button></p>`}</div>${CREWS}`, { gen: 0 });
  if (closed) return; $('nm').oninput = (e) => { const i = $('nm'), v = proper(i.value); if (v !== i.value && !e.isComposing) { const at = i.selectionStart; i.value = v; i.setSelectionRange(at, at); } draft = i.value; };
  $('f').onsubmit = (e) => { e.preventDefault(); draft = proper($('nm').value.trim().replace(/\s+/g, ' ')).slice(0, 24); if (!draft) { say('Type your first name.'); $('nm').focus(); return; } $('nm').blur(); pickGen(draft); };
}
function pickGen(name, change) {
  show('gens', `${top(change ? 'menu' : 'home')}<h1>${change ? 'Which generation are you?' : `Hi ${esc(name)}! Which generation are you?`}</h1><p class="lead">Tap your rocket.</p><div class="pads">${Object.keys(GENS).map((g) => `<button class="pad" data-g="${g}" style="${swatch(g)}" aria-label="${G(g).name}">${rocket(g, G(g).short)}${crew(g)}</button>`).join('')}</div>`, { gen: 0 });
  let busy = false; app.querySelectorAll('[data-g]').forEach((b) => (b.onclick = async () => {
    if (busy) return; busy = true; const g = +b.dataset.g, up = launch(b, G(g).color).then(() => new Promise((ok) => setTimeout(ok, calm ? 0 : 260))); b.classList.add('picked'); b.parentNode.classList.add('gone'); document.body.classList.add('away'); setTimeout(() => sfx.play('launch'), 260);
    try {
      if (change) { const v = await net.join(me, name, g); await up; data.players[me] = v; if (faced()) welcome(); else selfie(); return; }
      await refresh(); const twin = Object.keys(data.players).find((p) => +data.players[p].gen === g && String(data.players[p].name).toLowerCase() === name.toLowerCase()); if (twin) { await up; same(twin); return; }
      const id = `p${Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('')}`; data.players[id] = await net.join(id, name, g); enter(id); await up; selfie();
    } catch (x) { say(net.refused(x) ? (over() ? 'The games have just closed.' : change ? 'You’ve already played, so your generation stays.' : 'That didn’t go through. Try again.') : 'No signal. Check your connection and try again.'); pickGen(name, change); }
  }));
}
function same(p) {
  const P = data.players[p]; show('same', `${top('home')}<div class="mid">${crew(P.gen)}<h1>Is that you, ${esc(P.name)}?</h1><p class="lead">There’s already ${/^[aeiou]/i.test(P.name) ? 'an' : 'a'} ${esc(P.name)} playing for ${th(P.gen)}.</p><button class="cta" id="yes">Yes, that’s me</button><button class="second" id="no">No, I’ll add an initial</button></div>`, { gen: P.gen });
  $('yes').onclick = () => { enter(p); menu(); }; $('no').onclick = () => { home(); $('nm').focus(); };
}
function welcome() { show('hi', `${sign}${star()}${whom()}${team()}<button class="cta" data-go="menu">Let’s play</button>${crew(myGen())}`); sfx.play('boom'); shell(innerWidth * .3, innerHeight * .25); setTimeout(shell, 350); setTimeout(() => sfx.play('horn'), 420); }

/* ---------- posters ---------- */
// The player is the firework: their selfie in the middle of it, their name and generation, and what they did.
// Nothing on them says to share. They leave out the link too, because anyone who has it can play.
const sign = `<p class="sign">${TITLE}<small>${TAG}, ${YEAR}</small></p>`;
const head = (l) => top(l).replace('</button>', '</button><p class="sign">Battle of the<br>Chiew Generations</p>').replace('class="top"', 'class="top named"');
const RAYS = Array.from({ length: 32 }, (_, i) => { const t = i / 32 * 6.2832, long = i % 2, at = (d) => `${(Math.cos(t) * d).toFixed(1)} ${(Math.sin(t) * d).toFixed(1)}`, [x, y] = at(long ? 97 : 80).split(' '); return `<path d="M${at(long ? 70 : 64)}L${at(long ? 90 : 75)}"/><circle cx="${x}" cy="${y}" r="${long ? 2.3 : 1.7}"/>`; }).join('');
const star = (rib, pose = 'move') => `<div class="star"><svg viewBox="-100 -100 200 200" aria-hidden="true">${RAYS}</svg>${whole(me, pose)}${rib ? RIBBON : ''}</div>`;
const whom = () => { const n = mine().name; return `<h1${[...n].length > 13 ? ' class="long"' : ''}>${esc(n)}</h1><p class="gen">${G(myGen()).name}</p>`; };
function team() {
  const g = myGen(), L = Object.keys(data.players).filter((p) => p !== me && data.players[p].gen === g).sort((a, b) => data.faced.includes(b) - data.faced.includes(a) || data.players[b].at - data.players[a].at), n = L.length, name = (p) => esc(data.players[p].name);
  return n ? `<div class="team"><div class="mates">${L.slice(0, n > 7 ? 6 : 7).map((p) => `<span data-face="${p}">${inside(p)}</span>`).join('')}${n > 7 ? `<span>+${n - 6}</span>` : ''}</div><p>with ${n === 1 ? name(L[0]) : n === 2 ? `${name(L[0])} and ${name(L[1])}` : `${name(L[0])}, ${name(L[1])} and ${n - 2 === 1 ? name(L[2]) : `${n - 2} more`}`}</p></div>` : `<div class="team"><p>First one in for ${th(g)}!</p></div>`;
}
// Everything a player has done so far. It opens from their picture in the menu, and from their own line in the scores.
function mePoster() {
  if (!mine()) { home(); return; } const from = ['board', 'won'].includes(screen) ? screen : 'menu', R = rows(), t = T(), g = myGen(), x = ranked(R).find((q) => q.pid === me), won = over() && !finishing() && R.some((q) => q.place === 1 && q.gen === String(g)), won3 = prizes(me);
  show('me', `${head(from)}${star(won3 && won3.ribbon)}${whom()}${won3 && won3.words.length ? `<p class="prize">${won3.words.map((w, i) => (i ? w[0].toLowerCase() + w.slice(1) : w)).join(', ').replace(/, ([^,]*)$/, ' and $1')}</p>` : ''}${t.any ? `<p class="pts"><b id="pt">${fmt(t.total)}</b><small>${won ? `points, and ${th(g)} won!` : x ? `points, #${x.place} in the family` : 'points'}</small></p><div class="three">${IDS.map((q) => `<p>${NAMES[q]}<b>${t.did[q] || t[q] ? fmt(t[q]) : '–'}</b></p>`).join('')}</div>` : ''}${team()}${crew(g)}`);
  if (t.any) countUp($('pt'), t.total);
}

/* ---------- where the generations stand ---------- */
// One line that says how it's going, the way an uncle would.
function talk(R) {
  const L = R.filter((r) => r.played); if (!L.length) return early() ? `${NAMES.steal} opens ${day(data.opens.steal).split(',').slice(0, 2).join(',')}` : 'Nobody has played yet. Who goes first?'; const [a, b] = L;
  if (!b) return `${The(a.gen)} is all alone up there. Anyone?`; const d = Math.round(a.score - b.score); if (!d) return `${The(a.gen)} and ${th(b.gen)} are tied!`;
  return d < 40 ? `${The(a.gen)} is only ${fmt(d)} ahead of ${th(b.gen)}!` : `${The(a.gen)} leads ${th(b.gen)} by ${fmt(d)}.`;
}
// Three rockets, as high up the sky as their scores. Close scores are pulled apart a little, so you can see who's ahead.
const race = (R) => { const most = Math.max(1, ...R.map((r) => r.score)); return `<span data-sky style="position:absolute;top:0;left:0;right:0;bottom:0">${TOWN}</span>${Object.keys(GENS).map((g, i) => { const r = R.find((q) => q.gen === g), f = r.played ? .12 + .88 * (r.score / most) ** 4 : 0; return `<span class="lane" style="left:${i * 33.33}%;--f:${f.toFixed(3)}">${f ? '<span class="tr"></span>' : ''}<span class="up">${rocket(g)}</span>${crew(g)}</span>`; }).join('')}`; };
const tallies = (R) => `<div class="tally">${Object.keys(GENS).map((g) => { const r = R.find((q) => q.gen === g); return `<i style="${swatch(g)}">${G(g).tag}<b>${r.played ? fmt(r.score) : '–'}</b></i>`; }).join('')}</div>`;
const news = () => Object.keys(data.players).flatMap((p) => Object.keys(data.plays[p] || {}).filter((s) => done(data.plays[p][s]) && data.plays[p][s].f).map((s) => ({ pid: p, slot: s, ...data.plays[p][s] }))).sort((a, b) => b.f - a.f).filter((n, i, L) => L.findIndex((m) => m.pid === n.pid && gameOf(m.slot) === gameOf(n.slot)) === i); // one line for each player and game
const gameOf = (s) => IDS.find((g) => SLOTS[g].includes(s));

/* ---------- menu ---------- */
const COKE = `<span class="art cokes" aria-hidden="true">${spriteOf('can')}${spriteOf('bottle')}</span>`;
const GRAB = `<span class="art grab" aria-hidden="true"><u></u><u></u><u></u>${spriteOf('bottle')}</span>`, SHELF = `<span class="art shelf" aria-hidden="true"><i>${spriteOf('can')}${spriteOf('bottle')}${spriteOf('can')}</i><i>${spriteOf('bottle')}${spriteOf('can')}</i></span>`, ART = { hunt: COKE, steal: GRAB, pantry: SHELF };
const huntMap = () => HUNT.maps[Math.max(0, SLOTS.hunt.indexOf(next('hunt')))].id; // the one that's up next
// Who has the Coke: one of the other generations, and the other one the next time.
const foeOf = (n) => { const L = Object.keys(GENS).filter((g) => +g !== +myGen()); return +L[(Math.max(0, n) + myGen()) % L.length]; }, foe = () => foeOf(SLOTS.steal.indexOf(next('steal')));
// Who walks around in the two walking games: people from the family, the ones with a selfie first. Until there are enough of them, drawn ones fill in.
function cast(n = Math.max(0, SLOTS.steal.indexOf(next('steal')))) {
  const g = myGen(), f = foeOf(n), all = Object.keys(data.players).filter((p) => p !== me).sort((a, b) => good(faces[b]) - good(faces[a]) || (a < b ? -1 : 1)), some = (L, k, h) => Array.from({ length: k }, (_, i) => { const at = (i + n * k) % Math.max(k, L.length), p = L[at]; if (p) return p; const x = `extra${h}${i}`; people.know(x, '', h, ''); return x; }), of = (p) => people.shirt((data.players[p] || {}).gen || +String(p).charAt(5) || g);
  return { me, gen: g, foe: f, shirt: people.shirt(g), of, mates: some(all.filter((p) => +data.players[p].gen === g), 2, g), foes: some(all.filter((p) => +data.players[p].gen === f), 3, f), kids: some(all, 2, 5) };
}
casting(cast);
const LINE = { hunt: () => 'The Coke is missing. Find it in the crowd', steal: () => `${The(foe())} got to it first. Run over and steal it`, pantry: () => 'You got it home! Get it all on the shelves, fast' }, PART = { hunt: 'First, find it', steal: 'Then, steal it', pantry: 'Last, put it away' };
function status(g) {
  const n = left(g).length, all = SLOTS[g].length, t = T(); if (over()) return 'Closed'; if (shut(g)) return opens(g);
  return n === all ? `${all} tries, the best one counts` : n ? `${plural(n, 'try', 'tries')} left` : 'All tries used';
}
function menu(keep) {
  if (!keep && !crowned && champs().length) { victory(); return; }
  if (!mine()) { home(); return; } if (!faced() && !over()) { selfie(); return; } const R = rows(), E = ranked(R), t = T(), i = E.find((x) => x.pid === me), g = myGen(), N = news().slice(0, 4);
  const rank = i ? `You’re #${i.place} of ${E.length} in the family.` : over() ? 'You didn’t play this time.' : early() ? `You’re in for ${th(g)}. One game opens every day.` : `Start with ${NAMES.hunt.replace('?', '')}, and score for ${th(g)}.`;
  show('menu', `<section class="hero">${top('', `${esc(mine().name)}, ${G(g).tag.replace(' ', '\u00a0')}`)}<p class="cdn"${data.close === MIDNIGHT ? ' data-tag="until the winner reveal"' : ''}></p><h2>${over() ? 'It’s over! See who won' : talk(R)}</h2><button class="race" data-go="${over() ? 'won' : 'board'}" aria-label="${over() ? 'See who won' : 'See every score'}">${race(R)}</button></section>${tallies(R)}
    ${over() ? '' : '<section class="now" id="now"></section>'}
    <section class="mine"><p>${rank} <button class="more" data-go="board">See every score</button><br><button class="more" data-go="rules">How the points work</button></p><button class="total" data-go="me" aria-label="${esc(mine().name)}, ${fmt(t.total)} points">${face(me)}<span><b>${fmt(t.total)}</b> points</span></button></section>
    <section class="games">${IDS.map((x) => { const off = over() || shut(x), has = t[x] || t.did[x], used = !left(x).length; return `<button class="game ${x}${off ? ' off' : ''}" data-go="intro:${x}"${off ? ' disabled' : ''}>${live(x, { map: huntMap(), still: off })}<span class="with" data-with="${x}"></span><span class="tx"><small class="fin">${PART[x]}</small><b>${NAMES[x]}</b><span>${LINE[x]()}</span><span class="row"><small>${has && !off && !used ? `Best so far ${fmt(t[x])}. ` : ''}${status(x)}</small>${off || used ? (has ? `<strong>${fmt(t[x])}</strong>` : '') : '<i class="pill">Play</i>'}</span></span></button>`; }).join('')}</section>
    ${N.length ? `<section class="news"><h2>Just now in the family</h2><ul>${N.map((n) => { const P = data.players[n.pid]; return `<li>${face(n.pid)}<span><b>${esc(P.name)}</b> got ${fmt(n.p)} <span class="nb">in ${NAMES[gameOf(n.slot)]}</span></span><small>${ago(n.f)}</small></li>`; }).join('')}</ul></section>` : ''}
    <div class="foot"><p class="hint">${over() ? '' : until()}</p>${!t.any && !Object.keys(plays()).length && !over() ? '<button class="plain" data-go="gens">Change my generation</button>' : ''}<button class="plain redo" data-go="redo"${net.able() && !over() ? '' : ' hidden'}>Change my selfie</button><button class="plain" data-go="switch">Not ${esc(mine().name)}? Switch player</button></div>`, { keep });
  if (!keep && t.total) countUp(app.querySelector('.total b'), t.total, 700);
}

/* ---------- before a game ---------- */
const HOW = {
  steal: () => [`Run over the line, grab a Coke from their table, and bring it to your side. One at a time, ${STEAL.goal} in all.`, 'If they touch you over there, you lose it. They get tired quickly, so keep moving.', 'They come for yours too. Touch them on your side to stop them.', `Tap where to run, or press and drag. You have ${STEAL.seconds} seconds.`],
  pantry: () => ['The Coke is by the door. Walk over it to pick it up, 3 at a time.', 'Cans, bottles and cases each have their own shelf. Walk up to it and they go on by themselves.', 'Careful: bump into a pet or a cousin and you drop one.', 'Tap where to walk, or press and drag.'],
  hunt: () => ['Find 10 Cokes: cans and bottles. One is golden, and worth extra.', `Drag to look around, and pinch to look closer. You have ${HUNT.seconds / 60} minutes.`, 'Stuck? Wait a moment, and one of them starts to sparkle.', `Careful: other cans and red things are hiding too. Each one you fall for costs ${HUNT.wrong} seconds.`]
};
const did = (g, s) => { const v = plays()[s], [a, b, c] = String(v.d || '').split(','); return g === 'steal' ? (+a >= STEAL.goal ? timed(+c) : a ? `${a} of ${STEAL.goal}` : '') : g === 'pantry' ? (+a >= PANTRY.all ? timed(+c) : a ? `${a} of ${PANTRY.all}` : '') : a ? `${+a + +b} of 10` : ''; };
const tryName = (g, i) => (g === 'hunt' ? HUNT.maps[i].name : `Try ${i + 1}`);
// Each rule has a small moving picture next to it, for whoever would rather look than read.
const ARROWS = '<svg viewBox="0 0 40 40"><path d="M20 5v30M5 20h30M15 9l5-5 5 5M15 31l5 5 5-5M9 15l-5 5 5 5M31 15l5 5-5 5"/></svg>', TILE = (cls, inner) => `<i class="st ${cls}" aria-hidden="true">${inner}</i>`, STEPS = {
  steal: [TILE('s-coke', GRAB), TILE('s-no', '<b>!</b>'), TILE('s-line', '<u></u><u></u>'), TILE('s-drag', ARROWS)],
  pantry: [TILE('s-coke', COKE), TILE('s-coke', SHELF), TILE('s-no', '<b>!</b>'), TILE('s-drag', ARROWS)],
  hunt: [TILE('s-coke', COKE), TILE('s-drag', ARROWS), TILE('s-spark', '<u></u><u></u>'), TILE('s-fake', `<svg viewBox="-20 -52 40 58">${FAKES.blue[0]}</svg><s></s>`)]
};
// The three tries, side by side: what they got, which one is next, and in the hunt which map it is.
const tries = (g, n, best) => `<ol class="tries">${SLOTS[g].map((x, i) => { const v = plays()[x], m = g === 'hunt' ? HUNT.maps[i] : null; return `<li class="${done(v) ? (v.p === best ? 'ace' : 'was') : i === n ? 'now' : 'wait'}${m ? ' mapt' : ''}">${m ? `<img src="pics/${m.id}-small.jpg?${PICS}" alt="">` : ''}<span>${tryName(g, i)}</span><b>${done(v) ? fmt(v.p) : m ? `<small>up to</small> ${fmt(m.top)}` : i === n ? 'Next' : '–'}</b>${done(v) && did(g, x) ? `<small>${did(g, x)}</small>` : ''}</li>`; }).join('')}</ol>`;
const ONCE = 'Once you start, the clock doesn’t stop.';
function intro(g) {
  drill = null; if (!mine()) { home(); return; } if (shut(g) || !faced()) { menu(); return; } const s = next(g), n = SLOTS[g].indexOf(s), all = SLOTS[g].length, some = SLOTS[g].filter((x) => done(plays()[x])), map = g === 'hunt' && s ? HUNT.maps[n] : null, what = g === 'hunt' ? 'map' : 'try';
  show('intro', `${top('menu')}<div class="intro"><div class="stage ${g}">${live(g, { big: true, map: huntMap() })}<span class="with" data-with="${g}"></span><div class="tx"><h1>${NAMES[g]}</h1><p>${map ? `<b>${map.name}.</b> ${map.line}` : `${LINE[g]()}.`}</p></div></div>
    ${some.length ? '' : `<ul class="how">${HOW[g]().map((x, i) => `<li>${STEPS[g][i]}<span>${x}</span></li>`).join('')}</ul>`}<h2>${s ? `Only your best ${what} counts` : 'All done. Your best one counts'}</h2>${tries(g, n, T()[g])}<button class="more pts-link" data-go="rules">How the points work</button>
    <div class="go">${over() ? '<p class="hint">The games are closed.</p>' : s ? `<div><button class="second" data-go="warm:${g}">Practice</button><button class="cta" data-go="start:${g}">Start ${what} ${n + 1} of ${all}</button></div><p class="hint">${ONCE}</p>` : `<button class="cta" data-go="menu">Back to the games</button>`}</div></div>`);
}

/* ---------- practice ---------- */
// A short round that isn't saved anywhere, on boards of its own. As often as they like, and a try that's still going stays as it is.
async function warm(g, b) {
  if (starting || !mine() || shut(g) || over()) return; const from = screen; let pics = null;
  if (g === 'hunt') { starting = true; const was = b.textContent; b.disabled = true; b.textContent = 'Loading…'; try { pics = await fetchPicture(HUNT.warm.id); } catch { say('The practice map didn’t load. Check your connection and try again.'); } starting = false; if (b.isConnected) { b.disabled = false; b.textContent = was; } if (!pics || screen !== from) return; }
  drill = { g, warm: true, pics }; countdown();
}
function warmed(g, x) {
  drill = null; const s = next(g), what = g === 'hunt' ? 'map' : 'try', found = g === 'hunt' ? x.red + (x.gold ? 1 : 0) : 0, [n, unit] = g === 'steal' ? [`${x.n} of 3`, 'Cokes brought home'] : g === 'pantry' ? [clocked(x.s), `seconds for ${plural(x.n, 'Coke')}`] : [`${found} of 3`, found > 2 ? `Cokes in ${timed(x.s)}` : 'Cokes'];
  show('warm', `${head('menu')}${star(0, 'wave')}<h1>Nice warm-up!</h1><p class="pts"><b>${n}</b><small>${unit}</small></p><p class="lead">That was practice, so it didn’t count. Ready for the real one?</p>${s ? `<button class="cta" data-go="start:${g}">Start ${what} ${SLOTS[g].indexOf(s) + 1} of ${SLOTS[g].length}</button>` : ''}<button class="second" data-go="warm:${g}">Practice again</button><p class="hint">${ONCE}</p>`); sfx.play('sparkle');
}
let starting = false, pieces = null;
async function start(g, b) {
  const s = next(g); if (starting || !s) return; starting = true; const was = b.textContent, n = SLOTS[g].indexOf(s), old = plays()[s]; b.disabled = true; b.textContent = 'Getting ready…';
  const back = (t) => { starting = false; if (t) say(t); if (b.isConnected) { b.disabled = false; b.textContent = was; } };
  if (run && run.slot === s && run.pid === me && old && old.k === run.k) { starting = false; resume(); return; }
  if (old && net.now() < old.s + 3e5) { back(`This one was started on another phone. If that’s not you, try again in ${plural(Math.ceil((old.s + 3e5 - net.now()) / 6e4), 'minute')}.`); return; }
  // The map has to be here before the clock starts.
  if (g === 'hunt') { try { pieces = await fetchPicture(HUNT.maps[n].id, (x) => { if (b.isConnected) b.textContent = `Loading the map… ${Math.round(x * 100)}%`; }); } catch { back('The map didn’t load. Check your connection and try again. Nothing was used up.'); return; } }
  if (!['intro', 'warm'].includes(screen)) { starting = false; return; }
  let v; try { v = await net.start(me, s); }
  catch (e) {
    try { if (!net.refused(e)) throw e; await refresh(); back(over() ? 'The games have closed.' : done(plays()[s]) ? 'That one was already played.' : shut(g) ? `${opens(g)}.` : 'That one is being played on another phone right now.'); if (mine()) intro(g); }
    catch { back('No signal, so nothing was used up. Check your connection.'); } return;
  }
  (data.plays[me] = data.plays[me] || {})[s] = v; starting = false; keepRun({ pid: me, slot: s, g, n, s: v.s, k: v.k }); countdown();
}
async function resume() {
  const r = run; if (r.g === 'hunt') { show('load', '<div class="mid"><h1>Back to the hunt…</h1><p class="lead" id="pc">Loading the map</p></div>'); try { pieces = await fetchPicture(HUNT.maps[r.n].id, (x) => { if ($('pc')) $('pc').textContent = `Loading the map… ${Math.round(x * 100)}%`; }); } catch { show('load', '<div class="mid"><h1>No signal</h1><p class="lead">The map didn’t load.</p><button class="cta" id="again">Try again</button></div>'); $('again').onclick = resume; return; } }
  play();
}
function countdown() {
  awake(); const r = cur(), M = present(); show('play', `<div class="count">${live(r.g, { big: true, map: r.warm ? HUNT.maps[0].id : huntMap() })}<p>${drill ? 'Practice' : NAMES[r.g]}</p><b id="cd">3</b>${M.length ? `<div class="along"><div>${M.slice(0, 5).map((m) => face(m.pid)).join('')}</div><p>${who(M)} ${M.length > 1 ? 'are' : 'is'} here with you</p></div>` : ''}</div>`); beat(); let k = 3; sfx.play('beep'); jump($('cd'), 1.5);
  const iv = setInterval(() => { sfx.play(--k ? 'beep' : 'go'); if (k) { $('cd').textContent = k; jump($('cd'), 1.5); return; } clearInterval(iv); stop = null; play(); }, 800); stop = () => clearInterval(iv);
}
function play() {
  const r = cur(), game = { hunt, steal, pantry }[r.g], who = cast(r.n || 0); awake(); show('play', `${drill ? `<p class="drill"><span>Practice. Nothing counts.</span><button type="button" data-go="intro:${r.g}">Stop</button></p>` : ''}<div class="box" id="box"></div>`);
  if (drill) { stop = game($('box'), r, () => {}, (p, d, x) => { sleep(); warmed(r.g, x); }, me, r.g === 'hunt' ? r.pics : who); return; }
  stop = game($('box'), r, () => keepRun(r), (p, d, x) => {
    sleep(); const before = { me: T(), R: rows() }, v = { s: r.s, k: r.k }; Object.assign((data.plays[me] = data.plays[me] || {})[r.slot] = { ...v }, { p, d, f: net.now() }); keepRun(null); pieces = null;
    const sent = net.finish(me, r.slot, v, p, d); result(r, p, x, before);
    sent.then((ok) => { if (!ok) say('No signal. Your score is saved on this phone and will send by itself.'); else refresh().catch(() => {}); });
  }, me, r.g === 'hunt' ? pieces : who);
}

/* ---------- how the points work ---------- */
// In plain words, without the math. The numbers themselves are in score.js.
function rules() {
  const from = ['home', 'board'].includes(screen) ? screen : mine() ? 'menu' : 'home', big = (n, what, say) => `<li><b>${n}</b><div><h2>${what}</h2><p>${say}</p></div></li>`, game = (g, say) => `<li class="${g}"><span class="ic">${ART[g]}</span><div><h2>${NAMES[g]}</h2><p>${say}</p></div></li>`;
  show('rules', `${top(from)}<h1>How the points work</h1>
    <ul class="easy">${big(3, 'games', 'Up to 1,000 points in each.')}${big(3, 'tries at each game', 'Only your best one counts.')}${big(1, 'winning generation', 'We use the average, so a small generation can beat a big one.')}</ul>
    <ul class="easy">${game('hunt', 'The more Cokes you find, the more points. The golden one is worth extra, and so are the bigger maps.')}${game('steal', 'The more Cokes you bring home, the more points.')}${game('pantry', 'The faster it’s all on the shelves, the more points.')}</ul>
    <button class="cta" data-go="${from}">${from === 'board' ? 'Back to the scores' : from === 'menu' ? 'Back to the games' : 'Got it'}</button>`, { gen: mine() ? myGen() : 0 });
}

/* ---------- the score ---------- */
function result(r, p, x, before) {
  const { g, n } = r, t = T(), R = rows(), gen = myGen(), mineNow = R.find((q) => q.gen === String(gen)), old = before.R.find((q) => q.gen === String(gen)), s = next(g), had = before.me.did[g], bestT = had && p > before.me[g], just = t.all && !before.me.all, found = x.red + (x.gold ? 1 : 0);
  const line = `${g === 'steal' ? (x.n >= STEAL.goal ? `All ${STEAL.goal} home in ${timed(x.s)}!` : x.n ? `You stole ${x.n} of their ${STEAL.goal} Cokes.` : 'They kept every Coke this time.') : g === 'pantry' ? (x.n >= PANTRY.all ? `All ${PANTRY.all} put away in ${timed(x.s)}.` : `${x.n} of ${PANTRY.all} put away before time ran out.`) : found > 9 ? `All 10 Cokes in ${timed(x.s)}!` : `${found} of 10 Cokes${x.gold ? ', golden one included!' : '. The golden one got away.'}`}${had ? (bestT ? ' Your best yet!' : ` Your best is still ${fmt(t[g])}.`) : ''}`;
  const moved = just ? `Found, stolen, put away: the Coke is safe! ${The(gen)} is now at ${fmt(mineNow.score)}${mineNow.place && old.played && mineNow.place < old.place ? `, up to #${mineNow.place}` : ''}.` : Math.round(mineNow.score) !== Math.round(old.score) ? `That moves ${th(gen)} to ${fmt(mineNow.score)}.` : '';
  const closed = over(), nxt = closed ? 0 : IDS.find((q) => q !== g && !t.did[q] && !shut(q)), more = s && !closed, on = nxt ? `<button class="cta" data-go="intro:${nxt}">Next game: ${NAMES[nxt]}</button>` : '', again = more ? `<button class="${on ? 'second' : 'cta'}" data-go="intro:${g}">${g === 'hunt' ? `Next map, worth up to ${fmt(HUNT.maps[n + 1].top)}` : `Try again (${left(g).length} left)`}</button>` : '';
  show('result', `${head('menu')}${star(0, 'cheer')}${whom()}<p class="pts"><b id="pt">${fmt(p)}</b><small>points in ${NAMES[g]}${g === 'hunt' ? '' : ` <span class="nb">(try ${n + 1})</span>`}</small></p><p class="lead">${line}${moved ? ` <b>${moved}</b>` : ''}</p>${on}${again}<button class="${on || again ? 'plain' : 'cta'}" data-go="board">See the scores</button>`);
  countUp($('pt'), p); if (just) { sfx.play('fanfare'); fireworks(9, () => sfx.play('boom')); } else if (p >= 600 || bestT) { sfx.play('best'); fireworks(3, () => sfx.play('boom')); } else sfx.play('sparkle');
}

/* ---------- the board ---------- */
let open = '', cheered = false;
const parts = (x) => IDS.map((g) => `<span>${NAMES[g]} <b>${x.did[g] || x[g] ? fmt(x[g]) : '–'}</b></span>`).join('');
function board(keep) {
  const R = rows(), E = ranked(R), closed = over(), fin = finishing(), win = R.filter((r) => r.place === 1), won = closed && !fin && win.length > 0;
  const person = (x, pl) => `<li${x.pid === me ? ' class="me" data-go="me" role="button" tabindex="0"' : ''}>${face(x.pid, pl && x.place)}<div><b>${esc(x.name)}</b><p>${parts(x)}</p></div><strong>${fmt(x.total)}</strong></li>`;
  const head = closed ? (fin ? 'The last games are finishing…' : 'Nobody played this time') : talk(R);
  show('board', `<section class="hero">${won ? top('won') : mine() ? top('menu') : top('home')}${won ? `<div class="won"><h1>${win.length > 1 ? 'It’s a tie!' : `The ${G(win[0].gen).name} wins!`}</h1><p class="lead">${fmt(win[0].score)} points. Happy New Year, ${CLAN}!</p></div>` : `<h1>${head}</h1>`}<div class="race">${race(R)}</div></section>
    <div class="bands">${R.map((r) => `<button class="band" data-open="${r.gen}" aria-expanded="${open === r.gen}" style="${swatch(r.gen)}">${crew(r.gen)}<span class="nm">${G(r.gen).tag}</span><span class="sc"><b>${r.played ? fmt(r.score) : '–'}</b><small>${r.all.length ? `${r.played} of ${r.all.length} played` : 'Nobody yet'}</small></span></button><ol class="list" ${open === r.gen ? '' : 'hidden'}>${r.all.length ? [...r.all].sort((a, b) => b.total - a.total).map((x) => person(x)).join('') : `<li class="none">No players yet. Send ${th(r.gen)} the link!</li>`}</ol>`).join('')}</div>
    <p class="hint">Tap a generation to see who’s playing. <button class="more" data-go="rules">How the points work</button></p>
    ${E.length ? `<h2>Everyone</h2><ol class="list all">${E.map((x) => person(x, true)).join('')}</ol>` : ''}`, { keep, gen: won ? +win[0].gen : undefined });
  app.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { open = open === b.dataset.open ? '' : b.dataset.open; app.querySelectorAll('[data-open]').forEach((q) => { const y = q.dataset.open === open; q.setAttribute('aria-expanded', y); q.nextElementSibling.hidden = !y; }); }));
  if (won && !cheered) { cheered = true; sfx.play('fanfare'); fireworks(14, () => sfx.play('boom')); }
}

/* ---------- the ending ---------- */
// Once the games are closed and the last ones have come in, this is where everybody lands: a poster in the winner's color,
// with everybody of that generation on it, all equally big, each in a firework of their own. Under it: how it finished, and who was best at what.
let landed = true, drawn = '', crowned = false; // this phone has seen it
const champs = () => (over() && !finishing() ? rows().filter((r) => r.place === 1) : []);
const names = (L) => { const N = L.map((x) => esc(x.name)); return N.length < 3 ? N.join(' and ') : N.length === 3 ? `${N[0]}, ${N[1]} and ${N[2]}` : `${N[0]}, ${N[1]} and ${N.length - 2} more`; };
// As big as they can be with everybody still on the first screen. A very big team goes on below it instead of getting tiny.
function fitWall() {
  const L = [...app.querySelectorAll('.wall')]; if (!L.length) return; const rem = parseFloat(getComputedStyle(root).fontSize), wide = L[0].clientWidth, name = .2 * rem, top = L[0].getBoundingClientRect().top + scrollY - $('demo').offsetHeight, high = (parseFloat(root.style.getPropertyValue('--H')) - top - rem) / L.length - (L.length > 1 ? 3 * rem : 0);
  const sizes = L.map((w) => { const n = w.children.length; let best = 0; for (let c = 1; c <= Math.min(n, 6); c++) best = Math.max(best, Math.min(wide / c, (high / Math.ceil(n / c) - name) / 1.16, 15 * rem)); return Math.max(best, Math.min(wide / Math.min(n, n > 30 ? 6 : n > 16 ? 5 : 4), 6.4 * rem)); }), z = Math.floor(Math.min(...sizes));
  L.forEach((w) => w.style.setProperty('--z', `${z}px`));
}
addEventListener('resize', () => setTimeout(fitWall, 60));
function victory(keep) {
  const R = rows(), W = champs(), came = screen;
  if (!W.length) { // nobody played, or the host opened the games again
    if (over()) { board(); return; } crowned = cheered = false; if (mine()) menu(); else home(); return;
  }
  const E = ranked(R), tie = W.length > 1, i = E.find((x) => x.pid === me), three = E.filter((x) => x.total && x.place <= 3); if (!keep && !crowned && showy) { crowned = true; drumroll(W); return; } crowned = true;
  const step = (r) => (r ? `<li class="p${r.place || 3}">${crew(r.gen)}<div>${r.played ? `<i aria-label="Place ${r.place}">${r.place}</i>` : ''}<b>${r.played ? fmt(r.score) : '–'}</b><span style="${swatch(r.gen)}">${G(r.gen).tag}</span></div></li>` : '');
  const hero = (x) => `<li class="m${x.place}" style="${swatch(x.gen)}"><div class="pic">${whole(x.pid, x.place === 1 ? 'trophy' : 'cheer')}<i aria-label="Place ${x.place}">${x.place}</i></div><b>${esc(x.name)}</b><strong>${fmt(x.total)}</strong><small>${G(x.gen).tag}</small></li>`;
  // One game: whoever scored the most in it, with the ribbon. When it's shared, up to three of them stand together.
  const inGame = (g) => { const L = best(E, g); return L.length ? `<li><h3>${NAMES[g]}</h3><div class="pics n${Math.min(3, L.length)}">${L.slice(0, 3).map((x) => `<div class="pic" style="${swatch(x.gen)}">${whole(x.pid, 'move')}${RIBBON}</div>`).join('')}</div><b>${names(L)}</b><strong>${fmt(L[0][g])}</strong>${L.length === 1 ? `<small style="${swatch(L[0].gen)}">${G(L[0].gen).tag}</small>` : ''}</li>` : ''; };
  const wall = (w) => `${tie ? `<h2>${G(w.gen).name}</h2>` : ''}<ul class="wall">${[...w.all].sort((a, b) => a.name.localeCompare(b.name)).map((x, k) => `<li style="--k:${k % 12}" aria-label="${esc(x.name)}"><div><i class="rays"><svg viewBox="-100 -100 200 200" aria-hidden="true">${RAYS}</svg></i>${whole(x.pid, 'cheer')}</div></li>`).join('')}</ul>`, words = (t) => t.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
  const html = `${sign}<h1>${words(W.length > 2 ? 'It’s a three-way tie!' : tie ? `It’s a tie! The ${G(W[0].gen).short} and ${G(W[1].gen).short} Generations` : `The ${G(W[0].gen).name} wins!`)}</h1><p class="pts"><b id="pt">${fmt(W[0].score)}</b><small>points</small></p>
    ${W.map(wall).join('')}
    ${i ? `<button class="cta" data-go="me">See my poster</button>` : ''}<button class="${i ? 'second' : 'cta'}" data-go="board">See every score</button>
    <h2>How the generations finished</h2><ol class="podium">${[R[1], R[0], R[2]].map(step).join('')}</ol>
    ${three.length ? `<h2>${three.length === 1 ? 'The top player' : `The top ${Math.min(3, three.length)} players`}<small>The highest scores in the whole family</small></h2><ol class="top3${three.length === 3 ? ' trio' : ''}">${three.map(hero).join('')}</ol>
    <h2>Best at each game<small>The highest score in each game gets a ribbon</small></h2><ul class="top3 best">${IDS.map(inGame).join('')}</ul>` : ''}
    <p class="so-long">Happy New Year, ${CLAN}!</p><button class="plain" data-go="replay">Watch it again</button>`;
  if (keep && html === drawn) return; drawn = html; show('won', html, { keep, gen: tie ? 0 : +W[0].gen }); app.classList.toggle('tie', tie); fitWall(); if (keep) { landed = true; goOn(app); return; } cheered = true; landed = came !== 'drum'; // back from another page: the music just goes on
  celebrate(app, W[0].score, () => { landed = true; });
}
// A bit of suspense before the poster.
function drumroll(W) {
  show('drum', `<div class="mid"><p class="lead">All the scores are in.</p><h1>And the winner is…</h1><div class="hops">${Object.keys(GENS).map((g) => `<div class="hop" data-hop="${g}" style="${swatch(g)}"><b>${G(g).short}</b><small>Generation</small>${crew(g)}</div>`).join('')}</div></div>`, { gen: 0 });
  hop(app, W.map((w) => app.querySelector(`[data-hop="${w.gen}"]`)), () => { if (screen === 'drum') victory(); });
}

/* ---------- go ---------- */
// The opening page. Phones keep the sound off until somebody taps, so everybody taps here first, and the rockets go up.
const fetchAll = async () => { await net.flush(); await refresh(); };
let opened = false;
function gate() {
  const first = fetchAll(); first.then(() => { if (screen === 'gate' && over()) $('in').textContent = 'See who won'; }).catch(() => {}); // so there's nothing left to wait for after the tap
  show('gate', `<div class="home">${NAMEPLATE}<button class="cta" id="in">Tap to start</button>${net.now() < MIDNIGHT ? `<p class="hint">${STORY}</p>` : ''}<p class="hint">Turn your sound up!</p></div><div class="pads" aria-hidden="true">${Object.keys(GENS).map((g) => `<span class="pad">${rocket(g)}${crew(g)}</span>`).join('')}</div>`, { gen: 0 });
  app.onclick = (e) => { if (e.target.closest('.speaker')) return; app.onclick = null; opened = true; document.body.classList.add('away'); setTimeout(() => sfx.play('launch'), 260); Promise.all([...app.querySelectorAll('.pad')].map((p, i) => { p.classList.add('picked'); return launch(p, G([3, 4, 5][i]).color, [0, 170, 300][i]); })).then(() => setTimeout(() => begin(first), calm ? 0 : 260)); };
}
async function begin(first = fetchAll()) {
  if (screen !== 'gate') show('load', CREWS, { gen: 0 }); const slow = setTimeout(() => show('load', CREWS, { gen: 0 }), 300);
  try { await first; clearTimeout(slow); } catch { clearTimeout(slow); show('load', '<div class="mid"><h1>No signal</h1><p class="lead">The game can’t be reached right now.</p><button class="cta" id="again">Try again</button></div>', { gen: 0 }); $('again').onclick = () => begin(); return; }
  // Closed halfway through a game? Straight back in, because its clock is still going.
  const o = run && run.pid === me && mine() ? plays()[run.slot] : null; if (o && !done(o) && o.k === run.k && net.now() < data.close + 18e5) { resume(); return; } if (run) keepRun(null);
  if (!opened) { gate(); return; }
  if (over()) victory(); else if (mine()) menu(); else home();
}
if (net.demo) $('demo').hidden = false; if (net.preview) $('demo').textContent = 'A preview with made-up players.'; if (calm) document.body.classList.add('calm');
if (run && run.pid === me) begin(); else gate();
