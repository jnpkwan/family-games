// The host's dashboard: who is playing and on what, what was played, and the buttons that change something. The same panel opens on the big screen (host.js) and on the host's own phone (desk.js).
// Nothing here changes the game itself. It calls act(op, [args]), and host.js does the work:
//   again|packs|level|Tide's maps · board · next · name|player|new name · out|player · free|player (somebody else has their device) · sweep (everybody who went quiet) · same|from|to · side|player · drop|play · undrop · unscore · unfresh · close
import { gameAt, G, esc, fmt, NAMES, SIDES, ranking, nightOf, liveGame, isRound, nth, medal, TEAMS0 } from './common.js';
import { gone, plays } from './ledger.js';
import { av } from './faces.js';
import { PACKS, NUMBERS, GAMES_WITH, packsOf } from './packs.js';
import { MAPS } from './tide-rules.js';

const AWAKE = 30000, QUIET = 120000; // phones say "still here" every eight seconds
// Whoever hasn't been heard of for two minutes: a phone in a pocket, or somebody who went home.
export const quietOnes = ({ players, here, now }, me = '') => Object.keys(players).filter((p) => players[p] && players[p].name && p !== me && !p.startsWith('bot-') && now() - Math.max((here[p] || {}).t || 0, players[p].at || 0) > QUIET);
const ago = (ms) => { const m = Math.round(ms / 60000); return m < 1 ? 'less than a minute' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h`; };
const midway = (st) => !!st && isRound(st.key) && !/-try$/.test(st.key) && st.phase !== 'done';

// remote = this is the phone. me = the player who sits on this device. extra() = more sections at the bottom. last() = what clears or closes something, at the very end.
export function makeDesk({ root, data, act, remote, me = () => '', extra = () => '', last, join, lobby, shut = () => {} }) {
  let open = '', inviting = false, naming = '', merging = '', sure = '', sureAt = 0, sureT = 0, note = '', noteT = 0, again = null, openedAt = 0;
  // A button that takes something away asks first. The second tap has to be a tap of its own, not half of a double one.
  const btn = (op, text, ask, cls = '') => { const on = sure === op; return `<button type="button" class="${cls}${on ? ' ask' : ''}" data-dk="${esc(op)}"${ask ? ' data-ask' : ''}>${on ? ask : text}</button>`; };
  const small = (t) => `<small>${t}</small>`;

  function now(d) {
    const { st, meta, points } = d, g = st && NAMES[st.game] ? st.game : '', mid = midway(st), any = g && Object.keys(points).some((k) => points[k] && isRound(k) && plays({ [k]: 1 })[0].game === g), on = st && st.key !== 'menu' && st.key !== 'trail';
    const n = Object.keys(meta.done || {}).filter((k) => meta.done[k] && isRound(k) && plays({ [k]: 1 })[0].game === g).length;
    if (lobby) return g && on && st.key !== 'lobby' ? `<section class="dk-now"><p>${NAMES[g]} was left open. Open it again from Games to carry on where it was.</p></section>` : '';
    const what = !st || st.key === 'menu' ? 'Choosing the next game' : st.key === 'trail' ? NAMES.trail : NAMES[g] || 'Lobby', line = !on ? (st && st.key === 'trail' ? 'Flight has its own controls on the big screen.' : 'Pick the next game on the big screen.') : mid ? 'A round is on.' : st.key === 'lobby' ? 'In the lobby.' : n ? `${n} round${n > 1 ? 's' : ''} played.` : 'About to start.';
    return `<section class="dk-now"><h3>${what}</h3><p>${line}</p>${on ? `<div class="dk-do">${remote ? btn('next', 'Next ›', mid && 'End this round?', 'main') : ''}${any || mid || st.key !== 'lobby' ? btn('replay', `Play ${NAMES[g]} again${small(`${choices(g)}. Everybody keeps their points`)}`, '', remote ? '' : 'main') : ''}${mid ? '' : btn('board', 'Show the scores')}</div>` : ''}</section>`;
  }

  /* The same game once more: what it's about, how hard, and where. The points stay. Nothing changes until Start. */
  const levelsOf = (g) => (G[g] || {}).levels, choices = (g) => (GAMES_WITH.includes(g) ? 'New questions or another pack' : g === 'tide' ? 'Pick the maps' : levelsOf(g) ? 'New rounds, another level' : 'New rounds');
  const scored = (d) => Object.values(d.points).some((r) => r && Object.values(r).some(Boolean));
  function ready2(d) { const g = d.st.game, D = (d.meta.draw || {})[g] || {}; return { g, pk: packsOf(D.pk), lv: levelsOf(g) ? D.lv || 'medium' : '', maps: [] }; }
  function replay(d) {
    const { g, pk, lv, maps } = again, L = levelsOf(g), most = G.tide.rounds, D = (d.meta.draw || {})[g] || {}, mid = midway(d.st), any = scored(d), last = g === 'tide' ? (D.rounds || []).filter((r, i) => Object.keys(d.meta.done || {}).some((k) => d.meta.done[k] && isRound(k) && gameAt(k) === g && +k.split('-')[1] === i + 1)).map((r) => r.m) : [];
    const pick = (op, on, name, note, off) => `<button type="button" class="dk-pick" data-dk="${op}" aria-pressed="${on}"${off ? ' disabled' : ''}><b>${name}</b>${note ? small(note) : ''}</button>`, group = (h, line, L, cls = '') => `<section><h3>${h}</h3>${line ? `<p>${line}</p>` : ''}<div class="dk-picks${cls}" role="group" aria-label="${h}">${L.join('')}</div></section>`;
    return `<section class="dk-now"><h3>Play ${NAMES[g]} again</h3>${any ? '<p>Everybody keeps their points, and this game counts on top.</p>' : ''}${mid ? '<p>A round is still on. If you start, that one round won’t count.</p>' : ''}</section>${
      GAMES_WITH.includes(g) ? group('What’s it about?', `Pick one, or mix a few. ${g === 'bingo' ? 'The ones you haven’t seen come first.' : 'Nothing comes up twice tonight.'}`, Object.entries(PACKS).map(([id, p]) => { const x = !id && g === 'bingo' ? NUMBERS : p; return pick(`pk|${id}`, id ? pk.includes(id) : !pk.length, x.name, (d.few || {})[id] || x.note); })) : ''}${
      g === 'tide' ? group('Which maps?', maps.length ? `${maps.length} of ${most} picked.${maps.length < most ? ' We fill up the rest.' : ''}` : again.all ? `Pick up to ${most}.` : `There are ${Object.keys(MAPS).length}. Leave it to us, and you get ones you haven’t played.`, again.all || maps.length ? Object.entries(MAPS).map(([id, m]) => pick(`map|${id}`, maps.includes(id), m.name, last.includes(id) ? 'Just played' : '', maps.length >= most && !maps.includes(id))) : [btn('maps', 'Pick them myself')]) : ''}${
      L ? group('How hard?', '', ['easy', 'medium', 'hard'].map((id) => pick(`lv|${id}`, lv === id, L[id].name, pk.length ? L[id].note.split(',')[0] : L[id].note)), ' dk-one') : ''}
      <div class="dk-start">${btn('start', 'Start', '', 'main')}${btn('never', 'Never mind')}</div>`;
  }
  function choose(what, x) {
    if (what === 'pk') again.pk = x ? (again.pk.includes(x) ? again.pk.filter((p) => p !== x) : packsOf(again.pk.concat(x).join('-'))) : [];
    if (what === 'lv') again.lv = x; if (what === 'map') again.maps = again.maps.includes(x) ? again.maps.filter((m) => m !== x) : again.maps.concat(x);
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
    const way = join ? `${btn('invite|', inviting ? 'Put the code away' : 'Let somebody in')}${inviting ? `<div class="dk-qr">${join().qr}<p>Scan to join, ${join().typed}</p></div>` : ''}` : '';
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
    if (typing && naming) return; // nobody loses what they're typing because somebody else joined
    if (again && d && (!d.st || d.st.game !== again.g)) again = null; // the big screen went on to something else
    const h = d ? again ? replay(d) : `${note ? `<p class="dk-note" role="status">${note}</p>` : ''}${d.wiped ? `<div class="dk-undo"><span>The scores were cleared.</span>${btn('unfresh', 'Bring them back')}</div>` : ''}${now(d)}${people(d)}${games(d)}${extra(d, btn)}${last ? `<section class="dk-last"><div class="dk-do">${last(d, btn)}</div></section>` : ''}` : `<p class="dk-note">${remote ? 'Looking for the big screen…' : ''}</p>`;
    if (box._h === h) return; const y = box.scrollTop, f = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.dk : ''; box._h = h; box.innerHTML = h; box.scrollTop = y;
    const i = box.querySelector('.dk-form input'); if (i) { i.focus(); i.select(); } else if (f) { const e = [...box.querySelectorAll('[data-dk]')].find((b) => b.dataset.dk === f); if (e) e.focus({ preventScroll: true }); }
  }
  const say = (t, ms = 6000) => { note = t; clearTimeout(noteT); if (t && ms) noteT = setTimeout(() => { note = ''; render(); }, ms); render(); };
  const top = () => { const b = root.querySelector('.dk-body'); b.scrollTop = 0; if (remote) scrollTo(0, 0); };
  // direct = it was opened for this, so Never mind closes it all.
  const offer = (direct) => { const d = data(); if (!d || !d.st || !NAMES[d.st.game]) return; again = Object.assign(ready2(d), { direct }); openedAt = performance.now(); calmDown(); render(); top(); const b = root.querySelector('[data-dk=start]'); if (b && !remote) b.focus({ preventScroll: true }); };
  const calmDown = () => { sure = ''; clearTimeout(sureT); };
  root.addEventListener('click', (e) => {
    if (again && performance.now() - openedAt < 450) return; // the second half of a double tap, wherever it lands
    if (e.target === root) return shut(); const b = e.target.closest('[data-dk]'); if (!b) return; e.stopPropagation(); const op = b.dataset.dk, [what, ...a] = op.split('|');
    if (b.dataset.ask !== undefined) { if (sure !== op) { sure = op; sureAt = performance.now(); clearTimeout(sureT); sureT = setTimeout(() => { sure = ''; render(); }, 4500); return render(); } if (performance.now() - sureAt < 500) return; }
    calmDown(); if (what === 'shut') return shut();
    if (what === 'replay') return offer(false); if (what === 'never') { const x = again.direct; again = null; if (x) return shut(); render(); return top(); }
    if (what === 'maps') { again.all = true; return render(); }
    if (['pk', 'lv', 'map'].includes(what)) { choose(what, a[0]); return render(); }
    if (what === 'start') { const x = again; again = null; b.disabled = true; act('again', [x.pk.join('-'), x.lv, x.maps.join('-')]); render(); return top(); }
    if (what === 'invite') { inviting = !inviting; return render(); }
    if (what === 'open') { open = open === a[0] ? '' : a[0]; naming = merging = ''; } else if (what === 'rename') naming = a[0]; else if (what === 'merge') merging = a[0]; else { if (['same', 'out', 'free'].includes(what)) open = merging = ''; b.disabled = true; setTimeout(() => { b.disabled = false; }, 1200); act(what, a); }
    render();
  });
  root.addEventListener('submit', (e) => { const f = e.target.closest('[data-rename]'); if (!f) return; e.preventDefault(); const n = f.querySelector('input').value.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim(), pid = f.dataset.rename, d = data(), was = (d.players[pid] || {}).name; f.querySelector('input').blur(); naming = '';
    if (n && n !== was) { if (Object.entries(d.players).some(([p, x]) => p !== pid && x && String(x.name).toLowerCase() === n.toLowerCase())) say(`Somebody else is called ${esc(n)} already.`); else act('name', [pid, n]); } render(); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (naming) { naming = ''; e.target.blur(); render(); } else shut(); } });
  setInterval(render, 5000); // "Away for 3 min" keeps up
  return { render, say, offer, reset: () => { again = null; inviting = false; open = naming = merging = ''; calmDown(); } };
}
