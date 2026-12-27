// The screens: sign up, menu, before a game, playing, the score, the board, and the picture to share.
import { TITLE, CLAN, SITE, GENS, TEMPO, SHADE, HUNT } from './content.js';
import { GOAL, timed } from '../gameshow/shade-rules.js';
import * as net from './net.js';
import { SLOTS, tally, standings, ranked } from './score.js';
import { tempo, shade, hunt, fetchPicture, spriteOf } from './games.js';
import { sfx } from './sound.js';
import { calm, countUp, shell, show as fireworks, endShow, jump } from './fx.js';
import { picture } from './card.js';

const $ = (id) => document.getElementById(id), app = $('app'), root = document.documentElement;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => Math.round(n).toLocaleString('en-US'), plural = (n, w, W = `${w}s`) => `${n} ${n === 1 ? w : W}`;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: it lasts until the page closes */ } } };
const K = net.demo ? 'ny-demo-' : 'ny-', IDS = ['tempo', 'shade', 'hunt'], NAMES = { tempo: 'Tempo', shade: 'Shade', hunt: 'The Coke Hunt' };

let me = store.get(`${K}me`) || '', data = { players: {}, plays: {}, out: {}, open: 0, close: 0 }, screen = '', stop = null, run = null;
try { run = JSON.parse(store.get(`${K}run`)); } catch { /* fine */ }
const keepRun = (r) => { run = r; store.set(`${K}run`, r ? JSON.stringify(r) : ''); };
const mine = () => data.players[me], myGen = () => mine().gen, G = (g) => GENS[g], th = (g) => `the ${G(g).short}`, The = (g) => `The ${G(g).short}`;
const over = () => net.now() >= data.close, early = () => net.now() < data.open;
const finishing = () => over() && net.now() < data.close + 18e5 && Object.keys(data.players).some((p) => Object.values(data.plays[p] || {}).some((t) => t && t.p === undefined && t.s > net.now() - 36e4));
const done = (s) => !!s && typeof s.p === 'number', plays = () => data.plays[me] || {};
const left = (g) => SLOTS[g].filter((s) => !done(plays()[s])), next = (g) => left(g)[0], T = () => tally(plays()), rows = () => standings(data.players, data.plays, GENS);
const ready = () => T().did.tempo && SLOTS.shade.some((s) => done(plays()[s])); // the finale opens after one try of Tempo and one race of Shade

/* ---------- loading ---------- */
async function refresh() {
  const d = await net.load();
  // Scores still on their way out of this phone count already.
  net.waiting().forEach(({ path, v }) => { const [, p, s] = path.split('/'); if (!done((d.plays[p] || {})[s])) (d.plays[p] = d.plays[p] || {})[s] = { ...v, f: net.now() }; });
  data = d; if (me && !mine()) { leave(); say('This phone was signed out. Type your name to play.'); if (screen !== 'play') home(); }
}
const enter = (p) => { me = p; store.set(`${K}me`, p); }, leave = () => { me = ''; store.set(`${K}me`, ''); keepRun(null); };
const say = (t) => { const e = $('toast'); e.textContent = t; e.hidden = !t; clearTimeout(say.t); if (t) say.t = setTimeout(() => say(''), 4800); };
setInterval(async () => {
  if (document.hidden) return; if (net.unsent()) await net.flush();
  if (!['menu', 'board'].includes(screen)) return; const was = screen, wasOver = over();
  try { await refresh(); } catch { return; } if (screen !== was) return; const y = scrollY; if (was === 'menu') menu(true); else board(true); if (wasOver === over()) scrollTo(0, y);
}, 30000);

/* ---------- the page ---------- */
const speaker = document.createElement('button'); speaker.type = 'button'; speaker.className = 'speaker';
const drawSpeaker = () => { speaker.setAttribute('aria-label', sfx.muted ? 'Sound is off. Turn it on' : 'Sound is on. Turn it off'); speaker.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="${sfx.muted ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`; };
speaker.onclick = () => { sfx.mute(!sfx.muted); drawSpeaker(); sfx.play('sparkle'); }; drawSpeaker();
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button'); if (b && b !== speaker && screen !== 'play') sfx.play('tap'); });
const wear = (g) => { const c = GENS[g] || { color: '#2B2450', deep: '#201A3E', ink: '#FFFFFF' }; ['color', 'deep', 'ink'].forEach((k) => document.body.style.setProperty(`--${k}`, c[k])); };
function show(name, html, { keep, gen } = {}) {
  if (stop) { stop(); stop = null; } endShow(); screen = name; document.body.dataset.screen = name; wear(gen === undefined ? (mine() ? myGen() : 0) : gen); app.innerHTML = html; app.className = keep || name === 'play' ? '' : 'in';
  const h = app.querySelector('.top'); (h || app).appendChild(speaker); speaker.classList.toggle('solo', !h); room(); if (!keep) scrollTo(0, 0);
}
const vv = window.visualViewport; let lastW = 0;
// How much screen is really there. Old phones are small, and browser bars take their share.
function room() {
  const W = root.clientWidth, typing = document.activeElement && document.activeElement.tagName === 'INPUT'; if (typing && W === lastW) return; lastW = W;
  const V = Math.floor(vv ? vv.height * vv.scale : innerHeight); root.style.setProperty('--H', `${V}px`);
  root.style.fontSize = `${(16 * Math.max(.88, Math.min(1.2, W / 375, V / 600))).toFixed(2)}px`;
}
addEventListener('resize', room); if (vv) vv.addEventListener('resize', room); document.addEventListener('focusout', () => setTimeout(room, 350));
['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => { if (screen === 'play') e.preventDefault(); }, { passive: false }));
// The phone's Back button goes back to the menu, and never leaves a game by accident.
history.replaceState(1, ''); history.pushState(2, '');
addEventListener('popstate', () => { if (['menu', 'home', 'load'].includes(screen)) { history.back(); return; } history.pushState(2, ''); if (screen === 'play') return; if (screen === 'card') board(true); else if (mine()) menu(); else home(); });
let lock = null; const awake = async () => { try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch { /* fine */ } }, sleep = () => { if (lock) lock.release().catch(() => {}); lock = null; };

const top = (l, t = '') => `<header class="top">${l ? `<button class="back" data-go="${l}">‹ ${l === 'menu' ? 'Games' : l === 'board' ? 'Scores' : 'Home'}</button>` : `<span class="nm">${t}</span>`}</header>`;
const numeral = (g, cls = '') => `<span class="num ${cls}" aria-hidden="true">${g}<sup>${G(g).short.slice(1)}</sup></span>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-go]'); if (!b || b.disabled) return; say(''); const [to, x] = b.dataset.go.split(':');
  if (to === 'menu') menu(); else if (to === 'home') home(); else if (to === 'board') { board(); refresh().then(() => { if (screen === 'board') board(true); }).catch(() => {}); } else if (to === 'intro') intro(x); else if (to === 'start') start(x, b); else if (to === 'card') card(); else if (to === 'gens') pickGen(mine().name, true);
  else if (to === 'switch') { const n = mine() ? mine().name : ''; leave(); home(); say(`${n}’s scores are saved. The same name and generation brings them back.`); }
});

/* ---------- time ---------- */
const day = (t) => { const o = { timeZone: 'Asia/Manila' }, d = new Date(t), h = d.toLocaleTimeString('en-US', { ...o, hour: 'numeric', minute: '2-digit' }).replace(':00', ''); return `${d.toLocaleDateString('en-US', { ...o, weekday: 'long', month: 'long', day: 'numeric' })}, ${/^11:59.PM$/.test(h) ? 'midnight' : h}`; };
const togo = () => { const m = Math.ceil((data.close - net.now()) / 60000), h = Math.floor(m / 60); return m <= 0 ? '' : h >= 48 ? `${Math.floor(h / 24)} days left` : h ? `${plural(h, 'hour')} left` : `${plural(m, 'minute')} left`; };
const until = () => (early() ? `Opens ${day(data.open)}, Philippine time.` : net.demo ? 'This is the practice copy, so nothing here counts.' : `Open until ${day(data.close)}, Philippine time. <b>${togo()}</b>`);
const ago = (t) => { const m = Math.floor((net.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${plural(Math.floor(m / 60), 'hour')} ago` : `${plural(Math.floor(m / 1440), 'day')} ago`; };

/* ---------- signing up ---------- */
const POSTER = `<div class="poster" aria-hidden="true">${Object.keys(GENS).map((g) => `<i style="color:${G(g).color}">${g}</i>`).join('')}</div>`;
let draft = '';
function home() {
  const shut = over(); show('home', `<div class="home">${POSTER}<p class="clan">${CLAN}, New Year 2027</p><h1>${TITLE}</h1>
    ${shut ? '<p class="lead">The games are closed. Happy New Year!</p><button class="cta" data-go="board">See who won</button>' : `<p class="lead">Three games. Play for your generation, whenever you have a few minutes.</p><form id="f"><input id="nm" maxlength="24" placeholder="Your name" aria-label="Your name" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(draft)}"><button class="cta" id="go">Next</button></form><p class="hint">${until()}</p><button class="plain" data-go="board">See the scores</button>`}</div>`, { gen: 0 });
  if (shut) return; $('nm').oninput = () => { draft = $('nm').value; };
  $('f').onsubmit = (e) => { e.preventDefault(); draft = $('nm').value.trim().replace(/\s+/g, ' ').slice(0, 24); if (!draft) { say('Type your name first.'); $('nm').focus(); return; } $('nm').blur(); pickGen(draft); };
}
function pickGen(name, change) {
  show('gens', `${top(change ? 'menu' : 'home')}<h1>${change ? 'Which generation are you?' : `Hi ${esc(name)}! Which generation are you?`}</h1><div class="bands">${Object.keys(GENS).map((g) => `<button class="band" data-g="${g}" style="background:${G(g).color};color:${G(g).ink}">${numeral(g)}<span>Generation</span></button>`).join('')}</div>`, { gen: 0 });
  let busy = false; app.querySelectorAll('[data-g]').forEach((b) => (b.onclick = async () => {
    if (busy) return; busy = true; const g = +b.dataset.g; b.classList.add('picked');
    try {
      if (change) { const v = await net.join(me, name, g); data.players[me] = v; welcome(); return; }
      await refresh(); const twin = Object.keys(data.players).find((p) => +data.players[p].gen === g && String(data.players[p].name).toLowerCase() === name.toLowerCase()); if (twin) { same(twin); return; }
      const id = `p${Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('')}`; data.players[id] = await net.join(id, name, g); enter(id); welcome();
    } catch (x) { say(net.refused(x) ? (over() ? 'The games have just closed.' : change ? 'You’ve already played, so your generation stays.' : early() ? 'It isn’t open yet.' : 'That didn’t go through. Try again.') : 'No signal. Check your connection and try again.'); b.classList.remove('picked'); busy = false; }
  }));
}
function same(p) {
  const P = data.players[p]; show('same', `${top('home')}<div class="mid">${numeral(P.gen, 'huge')}<h1>Is that you, ${esc(P.name)}?</h1><p class="lead">There’s already ${/^[aeiou]/i.test(P.name) ? 'an' : 'a'} ${esc(P.name)} playing for ${th(P.gen)}.</p><button class="cta" id="yes">Yes, that’s me</button><button class="second" id="no">No, I’ll add an initial</button></div>`, { gen: P.gen });
  $('yes').onclick = () => { enter(p); menu(); }; $('no').onclick = () => { home(); $('nm').focus(); };
}
function welcome() { const g = myGen(); show('hi', `<div class="mid">${numeral(g, 'huge')}<h1>You’re in, ${esc(mine().name)}!</h1><p class="lead">Every point you make is for the ${G(g).name}.</p><button class="cta" data-go="menu">Let’s play</button></div>`); sfx.play('best'); shell(innerWidth * .3, innerHeight * .3); setTimeout(shell, 350); }

/* ---------- where the generations stand ---------- */
// One line that says how it's going, the way an uncle would.
function talk(R) {
  const L = R.filter((r) => r.full); if (!L.length) return 'Nobody has finished yet. Who goes first?'; const [a, b] = L;
  if (!b) return `${The(a.gen)} is all alone up there. Anyone?`; const d = Math.round(a.score - b.score); if (!d) return `${The(a.gen)} and ${th(b.gen)} are tied!`;
  return d < 40 ? `${The(a.gen)} is only ${fmt(d)} ahead of ${th(b.gen)}!` : `${The(a.gen)} leads ${th(b.gen)} by ${fmt(d)}.`;
}
const lanes = (R) => { const most = Math.max(1, ...R.map((r) => r.score)); return R.map((r) => `<div class="lane"><i class="fill" style="width:calc((100% - 5.4rem)*${r.full ? (.36 + .64 * r.score / most).toFixed(3) : .36});background:${G(r.gen).color};color:${G(r.gen).ink}">${numeral(r.gen)}</i><b>${r.full ? fmt(r.score) : '–'}</b></div>`).join(''); };
const news = () => Object.keys(data.players).flatMap((p) => Object.keys(data.plays[p] || {}).filter((s) => done(data.plays[p][s]) && data.plays[p][s].f).map((s) => ({ pid: p, slot: s, ...data.plays[p][s] }))).sort((a, b) => b.f - a.f).filter((n, i, L) => L.findIndex((m) => m.pid === n.pid && gameOf(m.slot) === gameOf(n.slot)) === i); // one line for each player and game
const gameOf = (s) => IDS.find((g) => SLOTS[g].includes(s));

/* ---------- menu ---------- */
const DIAL = '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="10"/><path d="M60 10a50 50 0 1 1-47.55 34.55" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M60 60V30" stroke="#FFD266" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="60" r="7" fill="#FFD266"/></svg>';
const TILES = `<svg class="art" viewBox="0 0 120 120" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<rect x="${6 + (i % 3) * 37}" y="${6 + Math.floor(i / 3) * 37}" width="33" height="33" rx="8" fill="${i === 5 ? '#7FE0D2' : '#22A594'}"/>`).join('')}</svg>`;
const COKE = `<span class="art cokes" aria-hidden="true">${spriteOf('can')}${spriteOf('bottle')}</span>`, ART = { tempo: DIAL, shade: TILES, hunt: COKE };
const LINE = { tempo: 'Stop the clock in your head', shade: `Find the odd tile, ${GOAL} times, fast`, hunt: '20 Cokes hiding in a busy picture' };
function status(g) {
  const n = left(g).length, all = SLOTS[g].length, t = T(); if (over()) return 'Closed'; if (g === 'hunt' && !ready()) return 'Play Tempo and Shade once to open it';
  if (g === 'tempo') return n === all ? `${TEMPO.tries} tries, the best one counts` : n ? `${plural(n, 'try', 'tries')} left` : 'All tries used'; const w = g === 'shade' ? ['race', 'races'] : ['picture', 'pictures']; return n === all ? `${all} ${w[1]}, all count` : n ? `${plural(n, ...w)} to go` : 'Done';
}
function menu(keep) {
  if (!mine()) { home(); return; } const R = rows(), E = ranked(R), t = T(), i = E.find((x) => x.pid === me), g = myGen(), N = news().slice(0, 4), todo = IDS.filter((x) => !t.did[x]);
  show('menu', `<section class="hero">${top('', '')}${numeral(g, 'huge')}<p class="who">${esc(mine().name)}</p><p class="total"><b>${fmt(t.total)}</b> points</p><p class="sub">${i && i.place ? `#${i.place} of ${E.filter((x) => x.all).length} in the family` : over() ? 'You didn’t finish all three games this time.' : todo.length === 3 ? `Finish all three games to score for ${th(g)}.` : `${plural(todo.length, 'game')} to go before it counts for ${th(g)}.`}</p></section>
    <button class="stand" data-go="board"><h2>${over() ? 'It’s over!' : talk(R)}</h2>${lanes(R)}<span class="more">${over() ? 'See who won' : 'See every score'} ›</span></button>
    <section class="games">${IDS.map((x, k) => { const off = x === 'hunt' && !ready() || over() || early(); return `<button class="game ${x}${off ? ' off' : ''}" data-go="intro:${x}"${off ? ' disabled' : ''}>${ART[x]}<span class="tx">${k === 2 ? '<small class="fin">The finale</small>' : ''}<b>${NAMES[x]}</b><span>${LINE[x]}</span><small>${status(x)}</small></span>${t[x] || t.did[x] ? `<strong>${fmt(t[x])}</strong>` : ''}</button>`; }).join('')}</section>
    ${N.length ? `<section class="news"><h2>Just now in the family</h2><ul>${N.map((n) => { const P = data.players[n.pid]; return `<li><i style="background:${G(P.gen).color};color:${G(P.gen).ink}">${P.gen}</i><span><b>${esc(P.name)}</b> got ${fmt(n.p)} in ${NAMES[gameOf(n.slot)].replace('The', 'the')}</span><small>${ago(n.f)}</small></li>`; }).join('')}</ul></section>` : ''}
    <div class="foot">${t.any ? '<button class="second" data-go="card">Dare the family</button>' : ''}<p class="hint">${over() ? '' : until()}</p>${!t.any && !Object.keys(plays()).length && !over() ? '<button class="plain" data-go="gens">Change my generation</button>' : ''}<button class="plain" data-go="switch">Not ${esc(mine().name)}? Switch player</button></div>`, { keep });
  if (!keep && t.total) countUp(app.querySelector('.total b'), t.total, 700);
}

/* ---------- before a game ---------- */
const HOW = {
  tempo: () => ['You get a time, like 9 seconds. Start the clock, and stop it as close to that as you can.', 'The clock hides after 2 seconds, so you have to count in your head.', '5 rounds. One of them is odd.'],
  shade: () => [`One tile is different. Tap it, and the next one comes. Find ${GOAL} to stop the clock.`, 'A wrong tap adds 3 seconds.', 'Stuck? After 10 seconds the odd one starts to glow.'],
  hunt: () => ['Find 20 Cokes: cans and bottles. One is golden, and worth extra.', `Drag to look around. Pinch, or use + and −, to look closer. ${HUNT.seconds / 60} minutes.`, `Careful: other red things are hiding too, and each one you fall for costs ${HUNT.wrong} seconds.`]
};
const did = (g, s) => { const v = plays()[s], [a, b, c] = String(v.d || '').split(','); return g === 'tempo' ? '' : g === 'shade' ? (+a >= GOAL ? timed(+c) : a ? `${a} of ${GOAL}` : '') : a ? `${+a + +b} of 20` : ''; };
function intro(g) {
  if (!mine()) { home(); return; } const s = next(g), n = SLOTS[g].indexOf(s), some = SLOTS[g].filter((x) => done(plays()[x])), pic = g === 'hunt' && s ? HUNT.pictures[n] : null;
  const word = { tempo: 'Try', shade: 'Race', hunt: 'Picture' }[g];
  show('intro', `${top('menu')}<div class="intro ${g}"><div class="stage">${pic ? `<img src="pics/${pic.id}-small.jpg" alt="">` : ''}${ART[g]}</div><h1>${NAMES[g]}</h1>${pic ? `<p class="lead"><b>${pic.name}.</b> ${pic.line}</p>` : ''}
    ${s && (g !== 'hunt' || !n) && !(g !== 'hunt' && n) ? `<ul class="how">${HOW[g]().map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${some.length ? `<ol class="past">${SLOTS[g].map((x, i) => { const v = plays()[x]; return `<li class="${done(v) ? '' : i === n ? 'now' : 'later'}"><span>${g === 'hunt' ? HUNT.pictures[i].name : `${word} ${i + 1}`}</span><small>${done(v) ? did(g, x) : ''}</small><b>${done(v) ? fmt(v.p) : i === n ? 'Next' : '–'}</b></li>`; }).join('')}</ol>` : ''}
    ${over() ? '<p class="hint">The games are closed.</p>' : s ? `<button class="cta" data-go="start:${g}">${g === 'hunt' ? `Hunt at ${pic.name === 'Christmas Eve' ? 'Christmas' : pic.name}` : `Start ${word.toLowerCase()} ${n + 1} of ${SLOTS[g].length}`}</button><p class="hint">${g === 'tempo' ? 'Once you start, the try counts.' : `You get one go at each ${word.toLowerCase()}. Once you start, the clock doesn’t stop, even if you close this.`}</p>` : `<p class="hint">${g === 'tempo' ? 'All tries used. Your best one counts.' : 'All done. Your score is the average of the three.'}</p><button class="cta" data-go="menu">Back to the games</button>`}</div>`);
}
let starting = false, pieces = null;
async function start(g, b) {
  const s = next(g); if (starting || !s) return; starting = true; const was = b.textContent, n = SLOTS[g].indexOf(s), old = plays()[s]; b.disabled = true; b.textContent = 'Getting ready…';
  const back = (t) => { starting = false; if (t) say(t); if (b.isConnected) { b.disabled = false; b.textContent = was; } };
  if (run && run.slot === s && run.pid === me && old && old.k === run.k) { starting = false; resume(); return; }
  if (old && net.now() < old.s + 3e5) { back(`This one was started on another phone. If that’s not you, try again in ${plural(Math.ceil((old.s + 3e5 - net.now()) / 6e4), 'minute')}.`); return; }
  // The picture has to be here before the clock starts.
  if (g === 'hunt') { try { pieces = await fetchPicture(HUNT.pictures[n].id, (x) => { if (b.isConnected) b.textContent = `Loading the picture… ${Math.round(x * 100)}%`; }); } catch { back('The picture didn’t load. Check your connection and try again. Nothing was used up.'); return; } }
  if (screen !== 'intro') { starting = false; return; }
  let v; try { v = await net.start(me, s); }
  catch (e) {
    try { if (!net.refused(e)) throw e; await refresh(); back(over() ? 'The games have closed.' : done(plays()[s]) ? 'That one was already played.' : 'That one is being played on another phone right now.'); if (mine()) intro(g); }
    catch { back('No signal, so nothing was used up. Check your connection.'); } return;
  }
  (data.plays[me] = data.plays[me] || {})[s] = v; starting = false; keepRun({ pid: me, slot: s, g, n, s: v.s, k: v.k }); countdown();
}
async function resume() {
  const r = run; if (r.g === 'hunt') { show('load', '<div class="mid"><h1>Back to the hunt…</h1><p class="lead" id="pc">Loading the picture</p></div>'); try { pieces = await fetchPicture(HUNT.pictures[r.n].id, (x) => { if ($('pc')) $('pc').textContent = `Loading the picture… ${Math.round(x * 100)}%`; }); } catch { show('load', '<div class="mid"><h1>No signal</h1><p class="lead">The picture didn’t load.</p><button class="cta" id="again">Try again</button></div>'); $('again').onclick = resume; return; } }
  play();
}
function countdown() {
  awake(); show('play', '<div class="count"><b id="cd">3</b></div>'); let k = 3; sfx.play('beep'); jump($('cd'), 1.5);
  const iv = setInterval(() => { sfx.play(--k ? 'beep' : 'go'); if (k) { $('cd').textContent = k; jump($('cd'), 1.5); return; } clearInterval(iv); stop = null; play(); }, 800); stop = () => clearInterval(iv);
}
function play() {
  const r = run, game = { tempo, shade, hunt }[r.g]; awake(); show('play', '<div class="box" id="box"></div>');
  stop = game($('box'), r, () => keepRun(r), (p, d, x) => {
    sleep(); const before = { me: T(), R: rows(), ready: ready() }, v = { s: r.s, k: r.k }; Object.assign((data.plays[me] = data.plays[me] || {})[r.slot] = { ...v }, { p, d, f: net.now() }); keepRun(null); pieces = null;
    const sent = net.finish(me, r.slot, v, p, d); result(r, p, x, before);
    sent.then((ok) => { if (!ok) say('No signal. Your score is saved on this phone and will send by itself.'); else refresh().catch(() => {}); });
  }, me, pieces);
}

/* ---------- the score ---------- */
function result(r, p, x, before) {
  const { g, n } = r, t = T(), R = rows(), gen = myGen(), mineNow = R.find((q) => q.gen === String(gen)), old = before.R.find((q) => q.gen === String(gen)), s = next(g), bestT = g === 'tempo' && before.me.did.tempo && p > before.me.tempo, just = t.all && !before.me.all;
  const line = g === 'tempo' ? `${x.off.toFixed(2)} seconds off over five rounds.${before.me.did.tempo ? (bestT ? ` Your best yet!` : ` Your best is still ${fmt(t.tempo)}.`) : ''}` : g === 'shade' ? (x.n >= GOAL ? `All ${GOAL} in ${timed(x.s)}.` : `${x.n} of ${GOAL} before time ran out.`) : (x.red > 18 && x.gold ? `All 20 Cokes in ${timed(x.s)}!` : `${x.red + (x.gold ? 1 : 0)} of 20 Cokes${x.gold ? ', golden one included!' : '. The golden one got away.'}`);
  const team = just ? `You finished! ${The(gen)} is now at ${fmt(mineNow.score)}${mineNow.place && old.full && mineNow.place < old.place ? `, up to #${mineNow.place}` : ''}.` : t.all && Math.round(mineNow.score) !== Math.round(old.score) ? `That moves ${th(gen)} to ${fmt(mineNow.score)}.` : t.all ? '' : ready() && !before.ready ? 'The finale is open!' : '';
  const L = left(g).length, word = { tempo: 'try', shade: 'race', hunt: 'picture' }[g], nxt = IDS.find((q) => q !== g && !t.did[q] && (q !== 'hunt' || ready()));
  const again = s && !over() ? `<button class="${g === 'tempo' && nxt ? 'second' : 'cta'}" data-go="intro:${g}">${g === 'tempo' ? `Try again (${L} left)` : g === 'shade' ? `Race ${n + 2} of ${SHADE.races}` : `Next: ${HUNT.pictures[n + 1].name}`}</button>` : '', on = nxt && !(g !== 'tempo' && s) ? `<button class="cta" data-go="intro:${nxt}">Next: ${NAMES[nxt]}</button>` : '';
  show('result', `${top('menu')}<div class="mid"><p class="what">${NAMES[g]}, ${word} ${n + 1}</p><p class="pts"><b id="pt">${fmt(p)}</b><small>of 1,000 points</small></p><p class="lead">${line}</p>${team ? `<p class="team">${team}</p>` : ''}${g === 'tempo' ? on + again : again + on}${g === 'shade' && s && ready() && !t.did.hunt && !over() ? '<button class="second" data-go="intro:hunt">Play the finale</button>' : ''}${t.all && !on && (!s || g === 'tempo') ? '<button class="cta" data-go="card">Dare the family</button>' : ''}<button class="plain" data-go="board">See the scores</button></div>`);
  countUp($('pt'), p); if (just) { sfx.play('auld'); fireworks(9, () => sfx.play('boom')); } else if (p >= 600 || bestT) { sfx.play('best'); fireworks(3, () => sfx.play('boom')); } else sfx.play('sparkle');
}

/* ---------- the board ---------- */
let open = '', cheered = false;
const parts = (x) => IDS.map((g) => `<span>${NAMES[g].replace('The ', '')} <b>${x.did[g] || x[g] ? fmt(x[g]) : '–'}</b></span>`).join('');
function board(keep) {
  const R = rows(), E = ranked(R), shut = over(), fin = finishing(), win = R.filter((r) => r.place === 1), won = shut && !fin && win.length > 0, most = Math.max(1, ...R.map((r) => r.score));
  const person = (x, pl) => `<li class="${x.pid === me ? 'me' : ''}"><i style="background:${G(x.gen).color};color:${G(x.gen).ink}">${pl ? x.place || '–' : x.gen}</i><div><b>${esc(x.name)}</b><p>${parts(x)}</p></div><strong>${fmt(x.total)}</strong></li>`;
  show('board', `${mine() ? top('menu') : top('home')}${won ? `<section class="won">${win.map((w) => numeral(w.gen, 'huge')).join('')}<h1>${win.length > 1 ? 'It’s a tie!' : `The ${G(win[0].gen).name} wins!`}</h1><p class="lead">${fmt(win[0].score)} points on average. Happy New Year, ${CLAN}!</p></section>` : `<h1>${shut ? (fin ? 'The last games are finishing…' : 'Nobody finished this time') : talk(R)}</h1>`}
    <div class="bands">${R.map((r) => `<button class="band" data-open="${r.gen}" aria-expanded="${open === r.gen}" style="--w:${r.full ? Math.round(40 + 60 * r.score / most) : 40}%;--c:${G(r.gen).color};--d:${G(r.gen).deep};color:${G(r.gen).ink}">${numeral(r.gen)}<span class="sc"><b>${r.full ? fmt(r.score) : '–'}</b><small>${r.all.length ? `${r.full} of ${r.all.length} finished` : 'Nobody yet'}</small></span></button><ol class="list" ${open === r.gen ? '' : 'hidden'}>${r.all.length ? [...r.all].sort((a, b) => b.all - a.all || b.total - a.total).map((x) => person(x)).join('') : `<li class="none">No players yet. Send ${th(r.gen)} the link!</li>`}</ol>`).join('')}</div>
    <p class="hint">A generation’s score is the average of everyone in it who finished all three games. Tap one to see who’s playing.</p>
    ${mine() && T().any ? `<button class="cta" data-go="card">${won ? 'Get your picture to post' : 'Dare the family'}</button>` : ''}
    ${E.length ? `<h2>Everyone</h2><ol class="list all">${E.map((x) => person(x, true)).join('')}</ol>` : ''}`, { keep, gen: won ? +win[0].gen : undefined });
  app.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { open = open === b.dataset.open ? '' : b.dataset.open; app.querySelectorAll('[data-open]').forEach((q) => { const y = q.dataset.open === open; q.setAttribute('aria-expanded', y); q.nextElementSibling.hidden = !y; }); }));
  if (won && !cheered) { cheered = true; sfx.play('auld'); fireworks(14, () => sfx.play('boom')); }
}

/* ---------- a picture for the group chat ---------- */
async function card() {
  if (!mine()) { home(); return; } const t = T(), R = rows(), E = ranked(R), x = E.find((q) => q.pid === me), g = myGen(), won = over() && !finishing() && R.some((r) => r.place === 1 && r.gen === String(g)), text = `I made ${fmt(t.total)} points for the ${G(g).name}. Beat that!`;
  show('card', `${top('menu')}<h1>Dare the family</h1><div class="shot" id="shot"><p>Drawing it…</p></div><button class="cta" id="send" disabled>Share it</button><button class="plain" id="copy">Copy the link</button><p class="hint">Or press and hold the picture to save it.</p>`);
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(`${text} ${SITE}`); say('Copied. Paste it in the group chat.'); } catch { say(SITE.replace('https://', '')); } };
  try {
    const url = await picture({ gen: g, G: G(g), name: mine().name, total: fmt(t.total), line: won ? `The ${G(g).name} won!` : x && x.place === 1 ? 'Top of the whole family. Beat that!' : t.all ? 'Beat that!' : 'And I’m not done yet.', games: IDS.map((q) => [NAMES[q].replace('The ', ''), t.did[q] || t[q] ? fmt(t[q]) : '–']), clan: CLAN, title: TITLE, site: SITE.replace('https://', '').replace(/\/$/, '') }); if (screen !== 'card') return;
    $('shot').innerHTML = `<img src="${url}" alt="Your score: ${fmt(t.total)}">`; const b = $('send'), bin = atob(url.split(',')[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    let file = null; try { file = new File([u], 'battle-of-the-generations.jpg', { type: 'image/jpeg' }); } catch { /* very old phones */ } const can = file && navigator.canShare && navigator.canShare({ files: [file] }); b.disabled = false;
    b.onclick = () => { if (can) navigator.share({ files: [file], text: `${text} ${SITE}` }).catch(() => {}); else if (navigator.share) navigator.share({ text, url: SITE }).catch(() => {}); else location.href = `viber://forward?text=${encodeURIComponent(`${text} ${SITE}`)}`; };
  } catch { if (screen === 'card') { $('shot').innerHTML = '<p>The picture didn’t work on this phone. You can still copy the link.</p>'; } }
}

/* ---------- go ---------- */
async function begin() {
  show('load', `<div class="mid">${POSTER}</div>`, { gen: 0 });
  try { await net.flush(); await refresh(); } catch { show('load', '<div class="mid"><h1>No signal</h1><p class="lead">The game can’t be reached right now.</p><button class="cta" id="again">Try again</button></div>', { gen: 0 }); $('again').onclick = begin; return; }
  // Closed halfway through a game? Straight back in, because its clock is still going.
  const o = run && run.pid === me && mine() ? plays()[run.slot] : null; if (o && !done(o) && o.k === run.k && net.now() < data.close + 18e5) { resume(); return; } if (run) keepRun(null);
  if (over()) board(); else if (mine()) menu(); else home();
}
if (net.demo) $('demo').hidden = false; if (calm) document.body.classList.add('calm');
begin();
