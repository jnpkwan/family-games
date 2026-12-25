// Phone screen. Type a name, take a selfie, then the phone follows the projector.
import { net, rehearsal } from './net.js';
import { VERSION, stayFresh, noZoom } from './fresh.js';
import { G, NAMES, WEDGES, VOWELS, FINALE, TEAMS0, esc, fmt, ranking, themeOf, wedgeTag, wheelSVG, uid, keepAwake, watchConnection } from './common.js';
import { av, tag, watchFaces, saveFace, dropFace, hasFace, shrink, initial } from './faces.js';

const $ = (id) => document.getElementById(id);
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const store = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
const me = forced ? 'p' + forced : store.get('gameshow-me') || (() => { const id = 'p' + uid(); store.set('gameshow-me', id); return id; })();

let st = null, info = null, myself = null, loaded = false, players = {}, points = {}, teams = {}, mine = null, mineOff = null, mineKey = '';
let joinName = null, shot = '', camNote = '', noCam = false, pick = '', draft = '', built = '';
// The step on screen, worked out from the projector's key. Phones never learn the puzzles or the answers.
const cur = () => { const k = (st && st.key) || 'lobby', g = /^(w-|b-wheel|i-wheel)/.test(k) ? 'wheel' : /^(f-|b-feud|i-feud|teams)/.test(k) ? 'feud'  : k === 'lobby' ? (st && st.game) || '' : ''; return { key: k, game: g, type: k.startsWith('w-') ? 'wheel' : k.startsWith('f-') ? 'feud' : k.startsWith('i-') ? 'intro' : k.startsWith('b-') || k === 'now' ? 'board' : k }; };
const TEAM = (t) => ((info || {}).teams || TEAMS0)[t] || TEAMS0[t];
const nameOf = (pid) => esc((players[pid] || {}).name || 'Someone');
const drum = () => (st && st.key === 'final' && !st.cut ? Math.max(0, Math.min(FINALE, st.t0 + FINALE - net.now())) : 0);

function follow() {
  const s = cur(), k = s.type === 'wheel' || s.type === 'feud' ? `${st.run}|${s.key}|${st.at}` : '';
  if (k === mineKey) return; mineKey = k; if (mineOff) mineOff(); mineOff = null; mine = null; pick = ''; draft = '';
  if (k) mineOff = net.on(`ans/${s.key}/${me}`, (v) => { mine = v; render(); });
}
const send = (v) => { mine = Object.assign({}, mine, v); net.update(`ans/${cur().key}/${me}`, v); render(); };

/* ---------- screens ---------- */
const big = (em, h, p = '') => `<div class="wait"><div class="em">${em}</div><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
let drumT = 0, round = '', still = ''; // still = redrawing the same screen after a tap, so it shouldn't animate in again
function render() {
  if (!loaded) return;
  const s = cur(), joined = !!(myself && myself.name), th = themeOf(s);
  document.body.dataset.type = joined ? s.type : 'lobby';
  if (document.body.dataset.theme !== th) { document.body.dataset.theme = th; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim(); }
  const v = !joined ? join() : view(s), typing = document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement.id : '';
  if (v.key !== built) { const same = v.still && v.still === still; still = v.still || ''; const held = round === cur().key; round = cur().key; built = v.key; $('app').innerHTML = (joined ? '<header id="head"></header>' : '') + `<main class="${same ? 'same' : held ? 'held' : ''}">${v.html}</main>`; if (v.bind) v.bind(); const e = typing && $(typing); if (e) e.focus(); else scrollTo(0, 0); }
  if (joined) head(); if (v.live) v.live();
  const w = drum(); if (w) { clearTimeout(drumT); drumT = setTimeout(render, w + 50); }
}
function head() {
  if (drum() && $('head').innerHTML) return;
  const r = ranking(players, points).find((q) => q.pid === me), t = cur().game === 'feud' && teams[me] !== undefined ? TEAM(teams[me]).icon : '';
  const h = `<button type="button" id="mename">${av(myself)} ${esc(myself.name)} ${esc(t)}</button><b>${r && r.score ? `#${r.place} · ` : ''}${fmt(r ? r.score : 0)} pts</b>`;
  if ($('head')._h !== h && !leaving) { $('head')._h = h; $('head').innerHTML = h; }
}
let leaving = 0;
document.addEventListener('click', (e) => {
  if (!e.target.closest || !e.target.closest('#mename')) return;
  if (leaving) { clearTimeout(leaving); leaving = 0; net.remove(`players/${me}`); dropFace(net, me); joinName = null; return; }
  $('mename').textContent = 'Tap again to leave the game'; leaving = setTimeout(() => { leaving = 0; if ($('head')) $('head')._h = ''; render(); }, 2500);
});

function view(s) {
  if (s.type === 'wheel') return wheel();
  if (s.type === 'feud') return feud();
  const r = ranking(players, points).find((q) => q.pid === me), t = teams[me], score = r && r.score ? `${fmt(r.score)} points so far` : '';
  if (s.type === 'lobby') return { key: `lobby${hasFace(me)}`, html: big(av(myself), 'You’re in!', 'Watch the big screen. We start soon.') + '<button type="button" class="ghost" data-cam>Change my selfie</button>' };
  if (s.type === 'intro') return { key: s.key, html: big(s.game === 'wheel' ? '🍉' : '📣', NAMES[s.game], esc(G[s.game].line)) };
  if (s.type === 'teams') return { key: `teams${t}`, html: t === undefined ? big('⏳', 'Picking teams…') : `<div class="myteam t${t}">${big(esc(TEAM(t).icon), esc(TEAM(t).name), 'Find your teammates and sit together')}</div>` };
  if (s.type === 'final') {
    if (drum()) return { key: 'drum', html: big('<span class="shake">🥁</span>', 'And the winner is…') };
    return { key: `final${r && r.place}${r && r.score}`, html: r && r.score && r.place <= 3 ? big(['🏆', '🥈', '🥉'][r.place - 1], ['You win the night!', 'Second place!', 'Third place!'][r.place - 1], `${fmt(r.score)} points`) : big('🎉', 'What a night!', r && r.score ? `You finished #${r.place} with ${fmt(r.score)} points` : 'Thanks for playing') };
  }
  if (s.type === 'board') return { key: `board${r && r.place}${r && r.score}`, html: big('📊', r && r.score ? `You’re #${r.place}` : 'Leaderboard', score) };
  return { key: `menu${score}`, html: big('🎲', 'Next game coming up', score) };
}

/* ---------- the wheel game ---------- */
const maskHTML = () => st.mask.split(' ').map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : ''}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('');
const solveBox = '<form id="solve" class="solve"><input id="guess" maxlength="60" placeholder="Know it? Type the whole answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button>Solve</button><p id="note"></p></form>';
function wheel() {
  const my = st.turn === me, ph = st.phase, base = `${st.run}|${st.key}|${st.at}`, w = WEDGES[st.wedge];
  if (ph === 'done') { const p = (points[st.key] || {})[me] || 0, won = st.msg && st.msg.pid === me; return { key: `${base}|done${p}`, html: big(won ? '🎉' : '🍉', won ? 'You solved it!' : p > 0 ? `+${fmt(p)}` : 'On to the next one', p > 0 ? `${fmt(p)} points from this puzzle` : 'Watch the big screen') }; }
  const top = `<p class="hint">${esc(st.hint)}</p><div class="mask" id="mask"></div>`;
  const live = () => {
    const m = maskHTML(), e = $('mask'); if (e._h !== m) { e._h = m; e.innerHTML = m; }
    const t = ((st.tries || {})[me] || {}), out = t.until > st.no, sent = mine && mine.solve && mine.solve.id !== t.id;
    const b = $('solve'); if (!b) return; $('guess').disabled = b.querySelector('button').disabled = !!(out || sent);
    $('note').textContent = sent ? 'Checking…' : out ? `Not quite. You can try again in ${t.until - st.no} turn${t.until - st.no > 1 ? 's' : ''}` : '';
    const n = $('now'); if (n) { const h = st.turn ? `${av(players[st.turn])} ${nameOf(st.turn)} ${{ spin: 'is up', turning: 'spun the wheel', letter: 'is picking a letter' }[ph] || 'just played'}` : 'Waiting for players'; if (n._h !== h) { n._h = h; n.innerHTML = h; } }
  };
  const bindSolve = () => { $('guess').value = draft; $('guess').oninput = (e) => { draft = e.target.value; }; $('solve').onsubmit = (e) => { e.preventDefault(); const t = draft.trim(); if (!t) return; draft = ''; $('guess').value = ''; $('guess').blur(); send({ solve: { id: uid(), text: t, t: net.now() } }); }; };
  if (my && ph === 'spin') return { key: `${base}|spin${st.tk}${mine && mine.spin === st.tk ? 1 : 0}`, html: `${top}<div class="flick" id="flick"><i class="pin"></i><div class="wheel" id="mini">${wheelSVG()}</div></div><button type="button" class="go" id="spin">Your turn. Spin!</button>`, live, bind: bindFlick };
  if (my && ph === 'turning') return { key: `${base}|turn${st.tk}`, html: `${top}${big('<span class="shake">🤞</span>', 'Round it goes…')}`, live };
  if (my && ph === 'letter') return {
    still: `letter${st.tk}`, key: `${base}|letter${st.tk}|${mine && mine.letter && mine.letter.tk === st.tk ? 1 : 0}|${pick}`,
    html: `${top}<p class="won">${w.f} <b>${wedgeTag(w)}</b> for each letter. Vowels pay ${G.wheel.vowel}.</p><div class="keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `<button type="button" data-l="${l}" class="${VOWELS.includes(l) ? 'v ' : ''}${pick === l ? 'on' : ''}" ${st.used.includes(l) ? 'disabled' : ''}>${l}</button>`).join('')}</div><button type="button" class="go" id="take" ${pick && !(mine && mine.letter && mine.letter.tk === st.tk) ? '' : 'disabled'}>${pick ? `Pick ${pick}` : 'Pick a letter'}</button>`,
    live, bind: () => { document.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { pick = b.dataset.l; render(); }; }); $('take').onclick = () => { const l = pick; pick = ''; send({ letter: { tk: st.tk, l } }); }; }
  };
  return { key: `${base}|watch`, html: `${top}<p class="now" id="now"></p>${solveBox}`, live, bind: bindSolve };
}
// Flick the wheel (a harder flick spins further), or press the button. Where it lands is decided on the big screen.
function bindFlick() {
  const box = $('flick'), w = $('mini'); let from = null, turn = 0, speed = 0, last = 0, sent = !!(mine && mine.spin === st.tk);
  const ang = (e) => { const r = box.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  const go = () => { if (sent) return; const way = speed < 0 ? -1 : 1, far = way * Math.min(1800, Math.max(720, Math.abs(speed) * 900)); sent = true; $('spin').disabled = true; if (w.animate) w.animate([{ transform: `rotate(${turn}deg)` }, { transform: `rotate(${turn + far}deg)` }], { duration: 2500, easing: 'cubic-bezier(.13,.62,.12,1)' }); if (navigator.vibrate) navigator.vibrate(30); const tk = st.tk; setTimeout(() => { if (st.tk === tk) send({ spin: tk }); }, 250); };
  if (sent) $('spin').disabled = true;
  box.onpointerdown = (e) => { e.preventDefault(); from = ang(e); try { box.setPointerCapture(e.pointerId); } catch { /* fine */ } };
  box.onpointermove = (e) => { if (from === null || sent) return; let d = ang(e) - from; if (d > 180) d -= 360; if (d < -180) d += 360; from = ang(e); turn += d; const now = performance.now(); speed = speed * .6 + (d / Math.max(4, now - last)) * .4; last = now; w.style.transform = `rotate(${turn}deg)`; };
  box.onpointerup = box.onpointercancel = () => { if (from !== null && Math.abs(turn) > 12) go(); from = null; };
  $('spin').onclick = go;
}

/* ---------- the answers game ---------- */
function feud() {
  const ph = st.phase, t = teams[me], base = `${st.run}|${st.key}|${st.at}`, steal = 1 - st.team, m = st.msg || {};
  const up = (ph === 'face' && (st.face || []).includes(me)) || (ph === 'play' && st.turn === me) || (ph === 'steal' && t === steal);
  if (ph === 'done') { const p = (points[st.key] || {})[me] || 0, won = st.won === t; return { key: `${base}|done${p}`, html: `<div class="myteam t${t}">${big(won ? '🎉' : esc(TEAM(t || 0).icon), won ? 'Your team takes it!' : 'Not this round', p ? `+${fmt(p)} points` : 'Watch the big screen')}</div>` }; }
  if (up) {
    const sent = mine && mine.tk === st.tk, title = ph === 'face' ? 'Face-off! Go for the top answer' : ph === 'steal' ? 'Steal it! One answer' : m.k === 'dup' ? 'Already up. Try another' : 'You’re up!';
    if (sent) return { key: `${base}|sent${st.tk}`, html: big('🤞', `“${esc(mine.text)}”`, ph === 'steal' ? 'Your team’s most common answer counts' : 'Watch the big screen') };
    return {
      key: `${base}|up${st.tk}`, html: `<p class="hint">${title}</p><h1 class="q">${esc(st.q)}</h1><form id="say"><input id="answer" maxlength="50" placeholder="Your answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go">Send</button></form>`,
      bind: () => { if (navigator.vibrate) navigator.vibrate([40, 60, 40]); $('say').onsubmit = (e) => { e.preventDefault(); const x = $('answer').value.trim(); if (!x) return; $('answer').blur(); mine = { tk: st.tk, text: x, t: net.now() }; net.set(`ans/${st.key}/${me}`, mine); render(); }; }
    };
  }
  const line = ph === 'face' ? `${(st.face || []).filter(Boolean).map(nameOf).join(' vs ')}` : ph === 'steal' ? `${esc(TEAM(steal).name)} can steal` : ph === 'play' ? `${av(players[st.turn])} ${nameOf(st.turn)} is answering` : 'Watch the big screen';
  return { key: `${base}|see${t}`, html: `<div class="myteam t${t}"><p class="hint">${t === undefined ? '' : `${esc(TEAM(t).icon)} ${esc(TEAM(t).name)}`}</p><h1 class="q">${esc(st.q)}</h1><p class="now" id="now"></p></div>`, live: () => { const n = $('now'); if (n._h !== line) { n._h = line; n.innerHTML = line; } } };
}

/* ---------- joining ---------- */
// The phone's own camera, through a plain photo picker: that works in old Androids and inside Messenger too.
const picker = (camera) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.className = 'away'; i.tabIndex = -1; i.setAttribute('aria-hidden', 'true'); if (camera) i.setAttribute('capture', 'user'); document.body.appendChild(i); return i; };
const cam = picker(true), album = picker(false); let camT = 0;
cam.onchange = album.onchange = async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return; clearTimeout(camT); camNote = 'Getting your photo ready…'; render();
  try { shot = await shrink(f); camNote = ''; } catch { shot = ''; noCam = true; camNote = 'That photo didn’t work. Try another.'; }
  cam.value = album.value = ''; if (shot && myself && myself.name) { saveFace(net, me, shot); shot = ''; } render();
};
const stuck = () => { if (!noCam) { noCam = true; render(); } };
cam.addEventListener('cancel', stuck);
document.addEventListener('click', (e) => {
  const q = (x) => e.target.closest && e.target.closest(x);
  if (q('[data-cam]')) { cam.click(); clearTimeout(camT); camT = setTimeout(stuck, 5000); }
  if (q('[data-album]')) album.click();
  if (q('[data-back]')) { joinName = null; shot = ''; camNote = ''; render(); }
  if (q('[data-in]')) { const d = shot; if (holder(joinName)) { joinName = null; render(); return; } net.set(`players/${me}`, { name: joinName, team: 'solo', av: initial(joinName), at: net.now(), v: VERSION }); if (d) saveFace(net, me, d); joinName = null; shot = ''; beat(); }
});
// Names are unique. Someone who comes back on another phone picks up their old player and points.
const holder = (name) => Object.keys(players).find((p) => p !== me && players[p] && String(players[p].name).toLowerCase() === String(name).toLowerCase());
function join() {
  if (joinName) {
    const face = shot;
    return { key: `face|${joinName}|${face.length}|${camNote}|${noCam}`, html: `<div class="join"><h1>Hi ${esc(joinName)}!</h1>${face ? `<img class="shot" src="${esc(face)}" alt="Your selfie"><button type="button" class="go" data-in>Join the game</button><button type="button" class="ghost" data-cam>Take a new one</button>` : `<p>Your face goes up on the big screen. Smile!</p><button type="button" class="go" data-cam>Take a selfie</button>`}${camNote ? `<p>${esc(camNote)}</p>` : ''}${noCam && !face ? '<button type="button" class="ghost" data-album>Pick a photo instead</button><button type="button" class="ghost" data-in>Join without a photo</button>' : ''}<button type="button" class="ghost" data-back>Change my name</button></div>` };
  }
  return {
    key: `name|${(info || {}).title || ''}`, html: `<form class="join" id="nameForm"><p class="hint">${esc((info || {}).title || 'Game Night')}</p><h1>What’s your name?</h1><input id="nameIn" maxlength="24" placeholder="Your name" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(store.get('gameshow-name') || store.get('gamenight-name'))}"><button class="go" id="nameGo">Next</button><p id="nameMsg"></p></form>`,
    bind: () => {
      let armed = ''; $('nameIn').oninput = () => { armed = ''; $('nameGo').textContent = 'Next'; $('nameMsg').textContent = ''; };
      $('nameForm').onsubmit = (e) => {
        e.preventDefault(); const name = $('nameIn').value.trim().replace(/\s+/g, ' '); if (!name) { $('nameMsg').textContent = 'Type your name first.'; return; }
        const p = holder(name);
        if (p && armed === name && !forced && store.set('gameshow-me', p)) { location.reload(); return; }
        if (p) { armed = name; $('nameGo').textContent = `Yes, I’m ${name}`; $('nameMsg').textContent = `${name} is already playing. If that’s you, tap the button to keep your points. If not, add an initial.`; return; }
        store.set('gameshow-name', name); $('nameIn').blur(); joinName = name; render();
      };
    }
  };
}

/* ---------- data (subscribed last, so everything above is ready) ---------- */
keepAwake(); watchConnection(net); noZoom(); stayFresh(() => !!st && ['wheel', 'feud'].includes(cur().type) && st.phase !== 'done');
const beat = () => { if (myself && myself.name && !document.hidden) net.set(`draw/here/${me}`, { d: '', t: net.now() }); };
setInterval(beat, 8000); document.addEventListener('visibilitychange', beat);
net.on('info', (v) => { info = v; built = built.startsWith('name') ? built : ''; render(); });
net.on('state', (v) => { st = v; follow(); render(); });
net.on('players', (v) => { players = tag(v || {}); const was = myself; myself = players[me] || null; loaded = true; if (myself && !was) beat(); if (myself && myself.v !== VERSION) net.set(`players/${me}/v`, VERSION); render(); });
net.on('points', (v) => { points = v || {}; render(); });
net.on('meta/teams', (v) => { teams = v || {}; render(); });
watchFaces(net, render);
