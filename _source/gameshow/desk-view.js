// The command center: what's on and what's next, the few buttons that run the night, who is playing and on what, what was played, and the buttons that change something. The same panel opens on the big screen (host.js) and on the host's own phone (desk.js).
// Nothing here changes the game itself. It calls act(op, [args]), and host.js does the work:
//   asked · count|refused answer|what it means, or #the number on the board · again|packs|level|Tide's maps · go|game|packs|level|maps (another game, from the phone) · home · hold · board · next · name|player|new name · out|player · free|player (somebody else has their device) · sweep (everybody who went quiet) · same|from|to · side|player · drop|play · undrop · unscore · unfresh · close · phone (put the code for the host's phone up or away) · kick|phone
import { mark } from './marks.js';
import { gameAt, lookOf, INSIDE, G, esc, fmt, NAMES, SIDES, ranking, nightOf, liveGame, isRound, nth, medal, TEAMS0 } from './common.js';
import { gone, plays } from './ledger.js';
import { av } from './faces.js';
import { PACKS, NUMBERS, GAMES_WITH, packsOf } from './packs.js';
import { MAPS } from './tide-rules.js';
import { refused, leftOver, over, short } from './accept.js';
import { MOST } from './desk-wire.js';

const AWAKE = 30000, QUIET = 120000; // phones say "still here" every eight seconds
// Whoever hasn't been heard of for two minutes: a phone in a pocket, or somebody who went home.
export const quietOnes = ({ players, here, now }, me = '') => Object.keys(players).filter((p) => players[p] && players[p].name && p !== me && !p.startsWith('bot-') && now() - Math.max((here[p] || {}).t || 0, players[p].at || 0) > QUIET);
const ago = (ms) => { const m = Math.round(ms / 60000); return m < 1 ? 'less than a minute' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h`; };
const midway = (st) => !!st && isRound(st.key) && !/-try$/.test(st.key) && st.phase !== 'done';

// The phones that run the night (desk-wire.js), as a list. me = this phone, which can't take itself off.
export const phoneList = (L, btn, me = '') => (L.length ? `<ul>${L.map((p) => `<li><div class="dk-row"><span class="dk-name"><b>${esc(p.n)}</b>${p.i === me ? '<small>This phone</small>' : ''}</span>${p.i === me ? '' : btn(`kick|${p.i}`, 'Take off', 'Take it off?', 'bad')}</div></li>`).join('')}</ul>` : '');
// The same on the big screen, with the code to link one. up = the code is showing.
export function phoneCard({ seats, up, qrOf, btn, line }) {
  const L = seats.phones(), url = up && seats.url();
  return `<section><h3>Use your phone${L.length ? ` <em>${L.length} of ${MOST}</em>` : ''}</h3>${L.length ? '' : up ? '' : `<p>${line}</p>`}${phoneList(L, btn)}${up ? (url ? `<div class="dk-qr">${qrOf(url)}<p>Scan it with your own phone. Whoever scans it can run the game, ${MOST === 2 ? 'two' : MOST} phones at most. It stops working a minute after it’s put away.</p></div>${btn('phone', 'Put it away')}` : '<p>This browser doesn’t keep anything (private mode), so the phone can’t be linked.</p>') : L.length >= MOST ? `<p>${MOST === 2 ? 'Two' : MOST} phones is the most. Take one off to link another.</p>` : `<div class="dk-way">${btn('phone', L.length ? 'Link one more phone' : 'Use my phone for this')}</div>`}</section>`;
}

// remote = this is the phone. me = the player who sits on this device. extra() = more sections at the bottom. last() = what clears or closes something, at the very end.
// d.run = what the big screen is doing (brief in host.js). set = the settings of this screen, an element that stays the same one so a slider can be dragged.
export function makeDesk({ root, data, act, remote, me = () => '', extra = () => '', first = () => '', last, join, lobby, set, shut = () => {} }) {
  let open = '', saying = 0, inviting = false, inAt = [], naming = '', merging = '', choosing = false, held = false, sure = '', sureAt = 0, sureT = 0, note = '', noteT = 0, again = null, openedAt = 0;
  // A button that takes something away asks first. The second tap has to be a tap of its own, not half of a double one.
  const btn = (op, text, ask, cls = '') => { const on = sure === op; return `<button type="button" class="${cls}${on ? ' ask' : ''}" data-dk="${esc(op)}"${ask ? ' data-ask' : ''}>${on ? ask : text}</button>`; };
  const small = (t) => `<small>${t}</small>`;

  const played = (d, g) => plays(d.points).some((x) => x.game === g);
  const ICON = { hold: '<path d="M8 5v14M16 5v14"/>', on: '<path d="M8 5l11 7-11 7z"/>', board: '<path d="M5 20v-7M12 20V5M19 20v-11"/>', replay: '<path d="M20 11a8 8 0 1 0-2.300 6.700M20 5v6h-6"/>', games: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>' };
  const tile = (op, icon, text, off) => `<button type="button" class="dk-tile" data-dk="${op}"${off ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>${text}</button>`;

  // What's on, what's next, and what a host does about it. The tiles never move; one that can't be used right now is dim. On the big screen Another game also has the way back to all the games, because Games is only in the dock on a game's landing page.
  function now(d) {
    const { st } = d, g = st && NAMES[st.game] ? st.game : '', on = st && !['menu', 'trail'].includes(st.key), R = on && d.run;
    if (lobby) return `<section class="dk-now">${g && on && st.key !== 'lobby' ? `<p>${NAMES[g]} was left open. Open it again from Games within 15 minutes and it carries on.</p>` : ''}</section>`.replace('<section class="dk-now"></section>', '');
    if (!on) return `<section class="dk-now"><h3>${st && st.key === 'trail' ? NAMES.trail : 'Between games'}</h3><p>${st && st.key === 'trail' ? 'Flight has its own controls on the big screen.' : 'Pick the next game on the big screen.'}</p></section>`;
    if (!R) return `<section class="dk-now"><h3>${NAMES[g] || 'Lobby'}</h3></section>`;
    const skips = R.mid && /^End round/.test(R.go), ends = skips || (R.mid && /^Don’t wait/.test(R.go)); // these ask first
    const again2 = R.pips.includes('1') || R.mid;
    return `<section class="dk-now"><h3>${NAMES[g]}</h3>${R.pips.length > 1 ? `<div class="dk-pips" role="img" aria-label="${[...R.pips].filter((x) => x === '1').length} of ${R.pips.length} rounds played">${[...R.pips].map((x) => `<i class="dk-p${x}"></i>`).join('')}</div>` : ''}
      <dl><div><dt>Now</dt><dd>${esc(R.now)}</dd></div>${R.next ? `<div><dt>Next</dt><dd>${esc(R.next)}</dd></div>` : ''}</dl>
      <div class="dk-do">${R.go === '' ? `<button type="button" class="main" disabled>Waiting for players</button>` : btn(R.go === 'Another game' ? (remote ? 'games' : 'home') : R.go === 'Play again' ? 'replay' : 'next', R.go === 'Another game' && !remote ? 'Back to all the games' : esc(R.go), ends && `${esc(R.go)}?${skips ? small('This round won’t count. The points from before stay.') : ''}`, ends ? '' : 'main')}</div>
      <div class="dk-tiles">${tile('hold', R.hold === 'G' && R.go !== 'Go on' ? 'on' : 'hold', R.go === 'Go on' ? 'Paused' : R.hold === 'G' ? 'Go on' : 'Pause', !R.hold)}${tile('board', 'board', 'Scores', R.mid)}${tile('replay', 'replay', again2 || played(d, g) ? 'Play again' : GAMES_WITH.includes(g) ? 'Change pack' : g === 'tide' ? 'Pick maps' : levelsOf(g) ? 'Change level' : 'Play again', !again2 && !played(d, g) && !GAMES_WITH.includes(g) && !levelsOf(g))}${tile('games', 'games', 'Another game')}</div></section>`;
  }
  // Every game, in its own color. Flight has its own page, so it opens straight away.
  function shelf(d) {
    const cur = d.st && lookOf(d.st.game), mid = midway(d.st);
    return `<section class="dk-now"><h3>Another game</h3><p>${mid ? 'A round is still on. If you go, that one round won’t count. All the other points stay.' : 'Everybody comes along, and the points stay.'}</p><div class="dk-games">${Object.keys(NAMES).filter((g) => lookOf(g) === g).map((g) => `<button type="button" class="dk-game" data-theme="${g}" data-dk="pick|${g}">${mark(g)}<b>${NAMES[g]}</b>${g === cur ? small('On now') : ''}</button>`).join('')}</div></section><div class="dk-start">${btn('never', 'Never mind')}${remote ? '' : btn('home', 'Back to all the games')}</div>`;
  }

  // Chorus: an answer the board refused, that means the same as one that's on it (accept.js). On the big screen that's a button of its own.
  function answers(d) {
    const { st } = d, L = remote && st && st.game === 'feud' ? refused(st) : [], T = st && st.game === 'feud' && st.tried; if (saying && !L.some((m) => m.n === saying)) saying = 0; if (!remote || (!L.length && !(T && T.ok))) return '';
    const name = (p) => esc((d.players[p] || {}).name || ''), said = T ? T.ok ? `“${esc(short(T.t))}” counts as ${esc(T.ok)}.` : T.up ? `“${esc(T.w)}” is already up.` : `“${esc(T.w)}” isn’t on the board either.` : '';
    const form = (m) => (over(st) ? `<div class="dk-tools"><p>Which one is it?</p>${leftOver(st).map((o) => btn(`count|${m.n}|#${o.i}`, `${esc(o.text)}${small(`${o.pts} points`)}`)).join('')}</div>` : `<div class="dk-tools"><p>What does it mean? If that’s on the board, it counts.</p></div><form class="dk-form" data-mean="${m.n}"><input maxlength="40" aria-label="What it means" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="main">Check</button></form>`);
    return `<section><h3>Not on the board</h3>${said ? `<p role="status">${said}</p>` : L.length ? '<p>Accept one if it means the same as an answer that’s up there.</p>' : ''}${L.length ? `<ul>${L.map((m) => `<li class="${saying === m.n ? 'open' : ''}"><div class="dk-row"><span class="dk-name"><b>${esc(m.t)}</b><small>${name(m.p)}</small></span>${btn(`say|${m.n}`, saying === m.n ? 'Never mind' : 'Accept it?')}</div>${saying === m.n ? form(m) : ''}</li>`).join('')}</ul>` : ''}</section>`;
  }

  /* The same game once more: what it's about, how hard, and where. The points stay. Nothing changes until Start. */
  const levelsOf = (g) => (G[g] || {}).levels, choices = (g) => (GAMES_WITH.includes(g) ? 'New questions or another pack' : g === 'tide' ? 'Pick the maps' : levelsOf(g) ? 'New rounds, another level' : 'New rounds');
  const scored = (d) => Object.values(d.points).some((r) => r && Object.values(r).some(Boolean));
  function ready2(d, g = d.st.game) { const D = (d.meta.draw || {})[g] || {}; return { g, pk: packsOf(D.pk), lv: levelsOf(g) ? D.lv || 'medium' : '', maps: [], from: d.st.game }; }
  function replay(d) {
    const { g, pk, lv, maps } = again, L = levelsOf(g), most = G.tide.rounds, D = (d.meta.draw || {})[g] || {}, mid = midway(d.st), any = scored(d), last = g === 'tide' ? (D.rounds || []).filter((r, i) => Object.keys(d.meta.done || {}).some((k) => d.meta.done[k] && isRound(k) && gameAt(k) === g && +k.split('-')[1] === i + 1)).map((r) => r.m) : [];
    const pick = (op, on, name, note, off) => `<button type="button" class="dk-pick" data-dk="${op}" aria-pressed="${on}"${off ? ' disabled' : ''}><b>${name}</b>${note ? small(note) : ''}</button>`, group = (h, line, L, cls = '') => `<section><h3>${h}</h3>${line ? `<p>${line}</p>` : ''}<div class="dk-picks${cls}" role="group" aria-label="${h}">${L.join('')}</div></section>`;
    return `<section class="dk-now"><h3>Play ${NAMES[g]}${g === d.st.game && (mid || played(d, g)) ? ' again' : ''}</h3>${any ? '<p>Everybody keeps their points, and this game counts on top.</p>' : ''}${mid ? '<p>A round is still on. If you start, that one round won’t count.</p>' : ''}</section>${
      INSIDE[lookOf(g)] ? group('Which one?', '', INSIDE[lookOf(g)].map(([id, name, note]) => pick(`one|${id}`, g === id, name, note)), ' dk-one') : ''}${
      GAMES_WITH.includes(g) ? group('What’s it about?', `Pick one, or mix a few. ${g === 'bingo' ? 'The ones you haven’t seen come first.' : 'Nothing comes up twice tonight.'}`, Object.entries(PACKS).map(([id, p]) => { const x = !id && g === 'bingo' ? NUMBERS : p; return pick(`pk|${id}`, id ? pk.includes(id) : !pk.length, x.name, (d.few || {})[id] || x.note); })) : ''}${
      g === 'tide' ? group('Which maps?', maps.length ? `${maps.length} of ${most} picked.${maps.length < most ? ' We fill up the rest.' : ''}` : again.all ? `Pick up to ${most}.` : `There are ${Object.keys(MAPS).length}. Leave it to us, and you get ones you haven’t played.`, again.all || maps.length ? Object.entries(MAPS).map(([id, m]) => pick(`map|${id}`, maps.includes(id), m.name, last.includes(id) ? 'Just played' : '', maps.length >= most && !maps.includes(id))) : [btn('maps', 'Pick them myself')]) : ''}${
      L ? group('How hard?', '', ['easy', 'medium', 'hard'].map((id) => pick(`lv|${id}`, lv === id, L[id].name, pk.length ? L[id].note.split(',')[0] : L[id].note)), ' dk-one') : ''}
      <div class="dk-start">${btn('never', 'Never mind')}${btn('start', 'Start', '', 'main')}</div>`;
  }
  function choose(what, x) {
    if (what === 'pk') again.pk = x ? (again.pk.includes(x) ? again.pk.filter((p) => p !== x) : packsOf(again.pk.concat(x).join('-'))) : [];
    if (what === 'one') again.g = x; if (what === 'lv') again.lv = x; if (what === 'map') again.maps = again.maps.includes(x) ? again.maps.filter((m) => m !== x) : again.maps.concat(x);
  }

  function people(d) {
    const { players, meta, here, st } = d, t = d.now(), N = nightOf({ players, points: d.points, win: meta.win, live: liveGame(st), N: d.N }), rk = ranking(players, N.points), two = st && (st.game === 'feud' || SIDES[st.game]) && meta.teams, team = (n) => (SIDES[st.game] ? SIDES[st.game].team(n).name : esc((meta.names || {})[`t${n}`] || d.teams[n] || TEAMS0[n]));
    const away = gone(d, players), pay = {}; Object.values(N.games).forEach((x) => { if (!x.live) x.rows.forEach((r) => { pay[r.pid] = (pay[r.pid] || 0) + (N.on ? r.pay : r.raw); }); });
    const row = ({ pid, p, score, place }) => {
      const h = here[pid] || {}, bot = pid.startsWith('bot-'), up = bot || t - (h.t || 0) < AWAKE, side = two ? meta.teams[pid] : undefined;
      const where = bot ? 'Pretend player' : p.team === 'free' ? 'No device yet. They type their name on any phone' : `${up ? 'Here now' : h.t ? `Away for ${ago(t - h.t)}` : 'Not here'}${h.d ? ` · ${esc(h.d)}` : ''}${pid === me() ? ' · this device' : ''}`;
      const others = rk.filter((r) => r.pid !== pid), canSide = side !== undefined && !midway(st) && (SIDES[st.game] || rk.filter((r) => meta.teams[r.pid] === side).length > 1);
      const tools = naming === pid ? `<form class="dk-form" data-rename="${esc(pid)}"><input maxlength="24" value="${esc(p.name)}" aria-label="New name" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="main">Save</button></form>`
        : merging === pid ? `<div class="dk-tools"><p>Who is ${esc(p.name)} really? The points go there, and this one goes away.</p>${others.map((r) => btn(`same|${pid}|${r.pid}`, `${av(r.p)} ${esc(r.p.name)}`, `Yes, it’s ${esc(r.p.name)}`)).join('')}${btn('merge|', 'Never mind')}</div>`
        : `<div class="dk-tools">${btn(`rename|${pid}`, 'Change name')}${canSide ? btn(`side|${pid}`, `Move to ${team(1 - side)}`) : ''}${others.length ? btn(`merge|${pid}`, 'Same person as…') : ''}${bot || p.team === 'free' ? '' : btn(`free|${pid}`, 'Somebody else has their device', `Ask that device for a new name?${small(`${esc(p.name)} keeps the points`)}`)}${btn(`out|${pid}`, 'Take out', `Take ${esc(p.name)} out?${small('The points are kept')}`, 'bad')}</div>`;
      return `<li class="${open === pid ? 'open' : ''}"><button type="button" class="dk-row" data-dk="open|${esc(pid)}" aria-expanded="${open === pid}"><i class="${up ? 'dk-on' : ''}"></i><span class="dk-face">${av(p)}</span><span class="dk-name"><b>${esc(p.name)}</b><small>${where}${side !== undefined ? ` · ${team(side)}` : ''}</small></span><span class="dk-pts">${score ? `<small>#${place}</small> ` : ''}${fmt(score)}</span></button>${open === pid ? tools : ''}</li>`;
    };
    const quiet = quietOnes(d, me()), names = quiet.slice(0, 2).map((p) => esc(players[p].name)).join(quiet.length === 2 ? ' and ' : ', ') + (quiet.length > 2 ? ` and ${quiet.length - 2} more` : '');
    const came = inviting && rk.map((r) => r.pid).filter((p) => !inAt.includes(p)).pop(); // who came in since the code went up
    const way = join ? `${btn('invite|', inviting ? 'Put the code away' : 'Let somebody in')}${inviting ? `<div class="dk-qr">${join().qr}<p>${came ? `<b>${esc(players[came].name)} is in!</b>` : `Scan to join, ${join().typed}`}</p></div>${btn('send', 'Send the link')}` : ''}` : '';
    return `<section><h3>Players <em>${rk.length}</em></h3>${way ? `<div class="dk-way">${way}</div>` : ''}${quiet.length ? `<div class="dk-undo"><span>${names} went quiet.</span>${btn('sweep|', quiet.length > 1 ? 'Take them out' : 'Take out', `Take ${quiet.length > 1 ? `all ${quiet.length}` : names} out?${small('The points are kept')}`)}</div>` : ''}${rk.length ? `<ul>${rk.map(row).join('')}</ul>` : `<p>${lobby ? 'Nobody is in yet. Whoever scans the code shows up here, and stays in for every game.' : 'Nobody is in yet.'}</p>`}</section>${away.length ? `<section><h3>Left, with points</h3><p>If they come back with the same name, they get these back by themselves.</p><ul>${away.map(({ pid, name }) => `<li class="${merging === pid ? 'open' : ''}"><div class="dk-row"><span class="dk-name"><b>${esc(name)}</b></span><span class="dk-pts">${fmt(pay[pid] || 0)}</span>${rk.length ? btn(`merge|${merging === pid ? '' : pid}`, merging === pid ? 'Never mind' : 'Give to…') : ''}</div>${merging === pid ? `<div class="dk-tools">${rk.map((r) => btn(`same|${pid}|${r.pid}`, `${av(r.p)} ${esc(r.p.name)}`, `Give them to ${esc(r.p.name)}?`)).join('')}</div>` : ''}</li>`).join('')}</ul></section>` : ''}`;
  }

  function games(d) {
    const { players, meta, st } = d, live = liveGame(st), N = nightOf({ players, points: d.points, win: meta.win, live, N: d.N }), L = plays(d.points), name = (p) => esc((players[p] || {}).name || (meta.who || {})[p] || 'Someone who left'); if (!L.length && !d.back) return '';
    const row = (x) => { const G = N.games[x.key]; if (!G) return ''; const W = G.rows.filter((r) => r.place === 1).map((r) => name(r.pid)), won = G.live ? 'Still going' : G.none ? 'Nobody scored, so it doesn’t count' : G.alone ? 'Played alone' : `${medal(1)} ${W.length > 3 ? `${W.slice(0, 2).join(', ')} and ${W.length - 2} more` : W.join(', ')}`;
      return `<li><div class="dk-row"><span class="dk-name"><b>${NAMES[x.game]}${x.of > 1 ? `, ${nth(x.no)} time` : ''}</b><small>${won}</small></span>${G.live ? '' : btn(`drop|${x.key}`, 'Take off', 'Take its points off?', 'bad')}</div></li>`; };
    return `<section><h3>Played tonight</h3>${L.length > 1 ? '<p>Every line counts on the leaderboard, a second time too.</p>' : ''}<ul>${L.map(row).join('')}</ul>${d.back ? `<div class="dk-undo"><span>${NAMES[d.back]} is off the leaderboard.</span>${btn('undrop', 'Put it back')}</div>` : ''}</section>`;
  }

  function render() {
    if (root.hidden) return; const d = data(), box = root.querySelector('.dk-body'), typing = document.activeElement && document.activeElement.tagName === 'INPUT' && root.contains(document.activeElement);
    if (typing && (naming || (saying && document.activeElement.value))) return; // nobody loses what they're typing because somebody else joined
    if (again && d && (!d.st || d.st.game !== again.from)) again = null; if (choosing && !(d && d.st && NAMES[d.st.game])) choosing = false; // the big screen went on to something else
    const h = d ? again ? replay(d) : choosing ? shelf(d) : `${note ? `<p class="dk-note" role="status">${note}</p>` : ''}${d.wiped ? `<div class="dk-undo"><span>The scores were cleared.</span>${btn('unfresh', 'Bring them back')}</div>` : ''}${first(d, btn)}${now(d)}${answers(d)}${people(d)}${games(d)}${extra(d, btn)}${set ? '<section class="dk-screen"><h3>This screen</h3></section>' : ''}${last ? `<section class="dk-last"><div class="dk-do">${last(d, btn)}</div></section>` : ''}` : `<p class="dk-note">${remote ? 'Looking for the big screen…' : ''}</p>`;
    if (box._h === h || held) return; const y = box.scrollTop, f = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.dk : ''; box._h = h; if (set) root.append(set); box.innerHTML = h; if (set && box.querySelector('.dk-screen')) box.querySelector('.dk-screen').append(set); box.scrollTop = y;
    const i = box.querySelector('.dk-form input'); if (i) { i.focus(); i.select(); } else if (f) { const e = [...box.querySelectorAll('[data-dk]')].find((b) => b.dataset.dk === f); if (e) e.focus({ preventScroll: true }); }
  }
  const say = (t, ms = 6000) => { note = t; clearTimeout(noteT); if (t && ms) noteT = setTimeout(() => { note = ''; render(); }, ms); render(); };
  const top = () => { const b = root.querySelector('.dk-body'); b.scrollTop = 0; if (remote) scrollTo(0, 0); };
  // direct = it was opened for this, so Never mind closes it all.
  const offer = (direct, g) => { const d = data(); if (!d || !d.st || !NAMES[d.st.game]) return; again = Object.assign(ready2(d, g), { direct }); openedAt = performance.now(); calmDown(); render(); top(); const b = root.querySelector('[data-dk=start]'); if (b && !remote) b.focus({ preventScroll: true }); };
  // The code for somebody who comes late, all of it in sight.
  const letIn = () => { const d = data(); if (!d) return; again = null; choosing = false; inviting = true; inAt = Object.keys(d.players); render(); ['.dk-way', '.dk-way .dk-qr'].forEach((x) => { const q = root.querySelector(x); if (q) q.scrollIntoView({ block: 'nearest' }); }); };
  const calmDown = () => { sure = ''; clearTimeout(sureT); };
  root.addEventListener('click', (e) => {
    if ((again || choosing) && performance.now() - openedAt < 450) return; // the second half of a double tap, wherever it lands
    if (e.target === root) return shut(); const b = e.target.closest('[data-dk]'); if (!b) return; e.stopPropagation(); const op = b.dataset.dk, [what, ...a] = op.split('|');
    if (b.dataset.ask !== undefined) { if (sure !== op) { sure = op; sureAt = performance.now(); clearTimeout(sureT); sureT = setTimeout(() => { sure = ''; render(); }, 4500); return render(); } if (performance.now() - sureAt < 500) return; }
    calmDown(); if (what === 'shut') return shut();
    if (what === 'replay') return offer(false); if (what === 'never') { const x = again && again.direct; if (again) again = null; else choosing = false; if (x) return shut(); render(); return top(); }
    if (what === 'games') { choosing = true; openedAt = performance.now(); render(); return top(); }
    // Another game: what there is to pick first, if anything.
    if (what === 'pick') { const g = a[0]; if (g !== 'trail' && (g === data().st.game || GAMES_WITH.includes(g) || levelsOf(g) || g === 'tide')) return offer(false, g); choosing = false; b.disabled = true; act('go', [g]); render(); return; }
    if (what === 'maps') { again.all = true; return render(); }
    if (['one', 'pk', 'lv', 'map'].includes(what)) { choose(what, a[0]); return render(); }
    if (what === 'start') { const x = again, picks = [x.pk.join('-'), x.lv, x.maps.join('-')]; again = null; choosing = false; b.disabled = true; if (x.g === x.from) act('again', picks); else act('go', [x.g, ...picks]); render(); return top(); }
    if (what === 'say') { saying = saying === +a[0] ? 0 : +a[0]; if (saying) act('asked', []); render(); return; }
    if (what === 'invite') return inviting ? (inviting = false, render()) : letIn();
    if (what === 'send') return join().send();
    if (what === 'open') { open = open === a[0] ? '' : a[0]; naming = merging = ''; } else if (what === 'rename') naming = a[0]; else if (what === 'merge') merging = a[0]; else { if (['same', 'out', 'free'].includes(what)) open = merging = ''; b.disabled = true; setTimeout(() => { b.disabled = false; }, 1200); act(what, a); }
    render();
  });
  root.addEventListener('submit', (e) => { const f = e.target.closest('[data-mean]'); if (!f) return; e.preventDefault(); const i = f.querySelector('input'), w = i.value.replace(/[|#]/g, ' ').replace(/\s+/g, ' ').trim(); if (!w) return; i.blur(); act('count', [f.dataset.mean, w]); root.querySelector('.dk-body')._h = ''; render(); });
  root.addEventListener('submit', (e) => { const f = e.target.closest('[data-rename]'); if (!f) return; e.preventDefault(); const n = f.querySelector('input').value.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim(), pid = f.dataset.rename, d = data(), was = (d.players[pid] || {}).name; f.querySelector('input').blur(); naming = '';
    if (n && n !== was) { if (Object.entries(d.players).some(([p, x]) => p !== pid && x && String(x.name).toLowerCase() === n.toLowerCase())) say(`Somebody else is called ${esc(n)} already.`); else act('name', [pid, n]); } render(); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (naming) { naming = ''; e.target.blur(); render(); } else shut(); } });
  // Nothing is redrawn under a finger on the volume, or under an open list.
  if (set) { set.addEventListener('pointerdown', () => { held = true; }); set.addEventListener('focusin', (e) => { held = e.target.tagName === 'SELECT'; }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { held = !!document.activeElement && document.activeElement.tagName === 'SELECT' && set.contains(document.activeElement); })); set.addEventListener('focusout', () => { held = false; }); }
  setInterval(render, 5000); // "Away for 3 min" keeps up
  return { render, say, offer, letIn, reset: () => { again = null; choosing = held = false; inviting = false; saying = 0; open = naming = merging = ''; calmDown(); } };
}
