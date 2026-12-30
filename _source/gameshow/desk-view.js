// The host's dashboard: who is playing and on what, what was played, and the buttons that change something. The same panel opens on the big screen (host.js) and on the host's own phone (desk.js).
// Nothing here changes the game itself. It calls act(op, [args]), and host.js does the work:
//   again · board · next · name|player|new name · out|player · same|from|to · side|player · drop|play · undrop · fresh · unfresh · close
import { esc, fmt, NAMES, SIDES, ranking, nightOf, liveGame, isRound, nth, medal, TEAMS0 } from './common.js';
import { gone, plays } from './ledger.js';
import { av } from './faces.js';

const AWAKE = 30000; // phones say "still here" every eight seconds
const ago = (ms) => { const m = Math.round(ms / 60000); return m < 1 ? 'less than a minute' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h`; };
const midway = (st) => !!st && isRound(st.key) && !/-try$/.test(st.key) && st.phase !== 'done';

// remote = this is the phone. me = the player who sits on this device. extra() = more sections at the bottom.
export function makeDesk({ root, data, act, remote, me = () => '', extra = () => '', shut = () => {} }) {
  let open = '', naming = '', merging = '', sure = '', sureAt = 0, sureT = 0, note = '', noteT = 0;
  // A button that takes something away asks first. The second tap has to be a tap of its own, not half of a double one.
  const btn = (op, text, ask, cls = '') => { const on = sure === op; return `<button type="button" class="${cls}${on ? ' ask' : ''}" data-dk="${esc(op)}"${ask ? ' data-ask' : ''}>${on ? ask : text}</button>`; };
  const small = (t) => `<small>${t}</small>`;

  function now(d) {
    const { st, meta, points } = d, g = st && NAMES[st.game] ? st.game : '', mid = midway(st), any = g && Object.keys(points).some((k) => points[k] && isRound(k) && plays({ [k]: 1 })[0].game === g), on = st && st.key !== 'menu' && st.key !== 'trail';
    const n = Object.keys(meta.done || {}).filter((k) => meta.done[k] && isRound(k) && plays({ [k]: 1 })[0].game === g).length;
    const what = !st || st.key === 'menu' ? 'Choosing the next game' : st.key === 'trail' ? NAMES.trail : NAMES[g] || 'Lobby', line = !on ? (st && st.key === 'trail' ? 'Flight has its own controls on the big screen.' : 'Pick the next game on the big screen.') : mid ? 'A round is on.' : st.key === 'lobby' ? 'In the lobby.' : n ? `${n} round${n > 1 ? 's' : ''} played.` : 'About to start.';
    return `<section class="dk-now"><h3>${what}</h3><p>${line}</p>${on ? `<div class="dk-do">${remote ? btn('next', 'Next ›', mid && 'End this round?', 'main') : ''}${any || mid ? btn('again', `Play ${NAMES[g]} again${small('Everybody keeps their points')}`, mid && `Start over?${small('Only this round won’t count')}`, remote ? '' : 'main') : ''}${mid ? '' : btn('board', 'Show the scores')}</div>` : ''}</section>`;
  }

  function people(d) {
    const { players, meta, here, st } = d, t = d.now(), N = nightOf({ players, points: d.points, win: meta.win, live: liveGame(st), N: d.N }), rk = ranking(players, N.points), two = st && (st.game === 'feud' || SIDES[st.game]) && meta.teams, team = (n) => (SIDES[st.game] ? SIDES[st.game].team(n).name : esc((meta.names || {})[`t${n}`] || d.teams[n] || TEAMS0[n]));
    const away = gone(d, players), pay = {}; Object.values(N.games).forEach((x) => { if (!x.live) x.rows.forEach((r) => { pay[r.pid] = (pay[r.pid] || 0) + (N.on ? r.pay : r.raw); }); });
    const row = ({ pid, p, score, place }) => {
      const h = here[pid] || {}, bot = pid.startsWith('bot-'), up = bot || t - (h.t || 0) < AWAKE, side = two ? meta.teams[pid] : undefined;
      const where = bot ? 'Pretend player' : `${up ? 'Here now' : h.t ? `Away for ${ago(t - h.t)}` : 'Not here'}${h.d ? ` · ${esc(h.d)}` : ''}${pid === me() ? ' · this device' : ''}`;
      const others = rk.filter((r) => r.pid !== pid), canSide = side !== undefined && !midway(st) && (SIDES[st.game] || rk.filter((r) => meta.teams[r.pid] === side).length > 1);
      const tools = naming === pid ? `<form class="dk-form" data-rename="${esc(pid)}"><input maxlength="24" value="${esc(p.name)}" aria-label="New name" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="main">Save</button></form>`
        : merging === pid ? `<div class="dk-tools"><p>Who is ${esc(p.name)} really? The points go there, and this one goes away.</p>${others.map((r) => btn(`same|${pid}|${r.pid}`, `${av(r.p)} ${esc(r.p.name)}`, `Yes, it’s ${esc(r.p.name)}`)).join('')}${btn('merge|', 'Never mind')}</div>`
        : `<div class="dk-tools">${btn(`rename|${pid}`, 'Change name')}${canSide ? btn(`side|${pid}`, `Move to ${team(1 - side)}`) : ''}${others.length ? btn(`merge|${pid}`, 'Same person as…') : ''}${btn(`out|${pid}`, 'Take out', `Take ${esc(p.name)} out?`, 'bad')}</div>`;
      return `<li class="${open === pid ? 'open' : ''}"><button type="button" class="dk-row" data-dk="open|${esc(pid)}" aria-expanded="${open === pid}"><i class="${up ? 'dk-on' : ''}"></i><span class="dk-face">${av(p)}</span><span class="dk-name"><b>${esc(p.name)}</b><small>${where}${side !== undefined ? ` · ${team(side)}` : ''}</small></span><span class="dk-pts">${score ? `<small>#${place}</small> ` : ''}${fmt(score)}</span></button>${open === pid ? tools : ''}</li>`;
    };
    return `<section><h3>Players <em>${rk.length}</em></h3>${rk.length ? `<ul>${rk.map(row).join('')}</ul>` : '<p>Nobody is in yet.</p>'}</section>${away.length ? `<section><h3>Left, with points</h3><p>If they come back with the same name, they get these back by themselves.</p><ul>${away.map(({ pid, name }) => `<li class="${merging === pid ? 'open' : ''}"><div class="dk-row"><span class="dk-name"><b>${esc(name)}</b></span><span class="dk-pts">${fmt(pay[pid] || 0)}</span>${rk.length ? btn(`merge|${merging === pid ? '' : pid}`, merging === pid ? 'Never mind' : 'Give to…') : ''}</div>${merging === pid ? `<div class="dk-tools">${rk.map((r) => btn(`same|${pid}|${r.pid}`, `${av(r.p)} ${esc(r.p.name)}`, `Give them to ${esc(r.p.name)}?`)).join('')}</div>` : ''}</li>`).join('')}</ul></section>` : ''}`;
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
    const h = d ? `${note ? `<p class="dk-note" role="status">${note}</p>` : ''}${now(d)}${people(d)}${games(d)}${extra(d, btn)}` : `<p class="dk-note">${remote ? 'Looking for the big screen…' : ''}</p>`;
    if (box._h === h) return; const y = box.scrollTop, f = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.dk : ''; box._h = h; box.innerHTML = h; box.scrollTop = y;
    const i = box.querySelector('.dk-form input'); if (i) { i.focus(); i.select(); } else if (f) { const e = [...box.querySelectorAll('[data-dk]')].find((b) => b.dataset.dk === f); if (e) e.focus({ preventScroll: true }); }
  }
  const say = (t, ms = 6000) => { note = t; clearTimeout(noteT); if (t && ms) noteT = setTimeout(() => { note = ''; render(); }, ms); render(); };
  const calmDown = () => { sure = ''; clearTimeout(sureT); };
  root.addEventListener('click', (e) => {
    if (e.target === root) return shut(); const b = e.target.closest('[data-dk]'); if (!b) return; e.stopPropagation(); const op = b.dataset.dk, [what, ...a] = op.split('|');
    if (b.dataset.ask !== undefined) { if (sure !== op) { sure = op; sureAt = performance.now(); clearTimeout(sureT); sureT = setTimeout(() => { sure = ''; render(); }, 4500); return render(); } if (performance.now() - sureAt < 500) return; }
    calmDown(); if (what === 'shut') return shut();
    if (what === 'open') { open = open === a[0] ? '' : a[0]; naming = merging = ''; } else if (what === 'rename') naming = a[0]; else if (what === 'merge') merging = a[0]; else { if (['same', 'out'].includes(what)) open = merging = ''; b.disabled = true; setTimeout(() => { b.disabled = false; }, 1200); act(what, a); }
    render();
  });
  root.addEventListener('submit', (e) => { const f = e.target.closest('[data-rename]'); if (!f) return; e.preventDefault(); const n = f.querySelector('input').value.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim(), pid = f.dataset.rename, d = data(), was = (d.players[pid] || {}).name; f.querySelector('input').blur(); naming = '';
    if (n && n !== was) { if (Object.entries(d.players).some(([p, x]) => p !== pid && x && String(x.name).toLowerCase() === n.toLowerCase())) say(`Somebody else is called ${esc(n)} already.`); else act('name', [pid, n]); } render(); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (naming) { naming = ''; e.target.blur(); render(); } else shut(); } });
  setInterval(render, 5000); // "Away for 3 min" keeps up
  return { render, say, reset: () => { open = naming = merging = ''; calmDown(); } };
}
