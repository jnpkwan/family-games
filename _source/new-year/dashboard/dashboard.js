// The host's dashboard: every player, every try, and the buttons to fix things.
// Anyone can open the page (the game's data is public), but the database only takes changes from the host's Google account.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { getDatabase, connectDatabaseEmulator, ref, onValue, update, get, set, push, serverTimestamp } from 'firebase/database';
import { CLAN, CLOSE, GENS, NAMES as CALLED, OPENS, SITE, TAG, TITLE } from '../content.js';
import { SLOTS, standings, ranked, proper } from '../score.js';
import { picture } from '../card.js';
import { check, did } from './checks.js';
import { noZoom } from '../../gameshow/nozoom.js';
noZoom();

const $ = (id) => document.getElementById(id), app = $('app'), IDS = Object.keys(SLOTS), NAMES = CALLED;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => Math.round(n).toLocaleString('en-US'), good = (d) => typeof d === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d);
const swatch = (g) => { const G = GENS[g] || { color: '#8E8E98', ink: '#fff' }; return `--c:${G.color};--i:${G.ink}`; }, genName = (g) => (GENS[g] ? GENS[g].name : 'No generation');
const local = location.hostname === '127.0.0.1'; // the test copy, with the emulator

const D = { players: {}, plays: {}, faces: {}, out: {}, settings: {}, log: {} }; let offset = 0, loaded = false, user = null, owner = false;
const now = () => Date.now() + offset, cfg = window.FIREBASE_CONFIG || {};
const fb = initializeApp(local ? { ...cfg, databaseURL: 'http://127.0.0.1:9000?ns=ny-dash' } : cfg), db = getDatabase(fb); let auth = null;
if (local) { const q = new URLSearchParams(location.search).get('as'); connectDatabaseEmulator(db, '127.0.0.1', 9000, q ? { mockUserToken: { sub: 'test', email: q, email_verified: true } } : {}); if (q) user = { email: q }; }

/* ---------- reading ---------- */
let late = 0; const soon = () => { if (!late) late = setTimeout(() => { late = 0; if (!$('ask').open) draw(); }, 60); };
onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
onValue(ref(db, '.info/connected'), (s) => { document.body.classList.toggle('off', loaded && !s.val()); });
Object.keys(D).forEach((k) => onValue(ref(db, `ny/${k}`), (s) => { D[k] = s.val() || {}; if (k === 'players') loaded = true; soon(); }, () => {}));
// Only the host's account may write here, so one small write is the test.
async function whoAmI() { owner = false; if (user) { try { await set(ref(db, 'ny/hostCheck'), serverTimestamp()); owner = true; } catch { /* somebody else */ } } soon(); }
if (local) whoAmI(); else { auth = getAuth(fb); onAuthStateChanged(auth, (u) => { user = u; whoAmI(); }); }

const close = () => +D.settings.close || CLOSE, opened = (g) => now() >= (+D.settings.open || OPENS[g]);
const clock = (t) => new Date(t).toLocaleString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const span = (ms) => { const h = Math.floor(ms / 36e5); return h >= 48 ? `${Math.floor(h / 24)} days` : `${h}h ${Math.floor(ms % 36e5 / 6e4)}m`; };
// Everybody still in the game, counted exactly the way the game does it.
const live = () => Object.fromEntries(Object.entries(D.players).filter(([p, v]) => v && v.name && !D.out[p]).map(([p, v]) => [p, { ...v, name: proper(v.name) }]));
function people() {
  const place = {}; ranked(standings(live(), D.plays, GENS)).forEach((x) => { place[x.pid] = x.place; });
  const L = Object.keys(D.players).map((pid) => {
    const p = D.players[pid], games = {}, look = []; let total = 0;
    IDS.forEach((g) => {
      const T = SLOTS[g].map((s, i) => { const t = (D.plays[pid] || {})[s]; if (!t) return null; const c = check(g, t, now(), i); if (c.kind === 'odd' || c.kind === 'lost') look.push(c); return { t, c, s, n: i + 1 }; });
      const best = Math.max(-1, ...T.map((x) => (x && x.t.p !== undefined ? x.t.p : -1))), top = T.find((x) => x && x.t.p === best); if (top) top.best = true; games[g] = T; total += Math.max(0, best);
    });
    return { pid, name: proper(p.name), gen: p.gen, at: p.at, out: !!D.out[pid], games, look, total, place: place[pid] || '', playing: IDS.some((g) => games[g].some((x) => x && x.c.kind === 'playing')) };
  }).sort((a, b) => a.out - b.out || b.total - a.total || a.name.localeCompare(b.name));
  const seen = {}; L.filter((r) => !r.out).forEach((r) => { const k = r.name.trim().toLowerCase(); (seen[k] = seen[k] || []).push(r); }); Object.values(seen).forEach((S) => { if (S.length > 1) S.forEach((r) => { r.twin = S.filter((x) => x !== r).map((x) => genName(x.gen)); }); });
  return L;
}

/* ---------- the page ---------- */
let find = '', only = 'all', open = '', card = '', cardOf = '';
const face = (r) => `<span class="face" style="${swatch(r.gen)}">${good(D.faces[r.pid]) ? `<img src="${D.faces[r.pid]}" alt="">` : esc((r.name.match(/[\p{L}\p{N}]/u) || ['•'])[0].toUpperCase())}</span>`;
const chip = (x) => (!x ? '<i class="t none">–</i>' : `<i class="t ${x.c.kind}${x.best ? ' best' : ''}">${x.t.p === undefined ? (x.c.kind === 'playing' ? 'now' : 'none') : fmt(x.t.p)}</i>`);
const FILTER = { all: ['Everyone', (r) => !r.out], look: ['Needs a look', (r) => !r.out && r.look.length], not: ['No score yet', (r) => !r.out && !IDS.some((g) => r.games[g].some((x) => x && x.t.p !== undefined))], out: ['Taken out', (r) => r.out] };
function detail(r) {
  const b = (act, text, cls = '') => (owner ? `<button class="${cls}" data-act="${act}" data-pid="${esc(r.pid)}">${text}</button>` : ''), has = good(D.faces[r.pid]);
  const rows = IDS.map((g) => r.games[g].map((x) => (x ? `<tr class="${x.c.kind}"><th>${NAMES[g]}<small>Try ${x.n}</small></th><td>${clock(x.t.s)}</td><td>${x.t.p === undefined ? '<b>No score</b>' : `<b>${fmt(x.t.p)}</b> points<small>${did(g, x.t)}${x.best ? ', counts' : ''}</small>`}</td><td>${esc(x.c.say) || 'Adds up'}</td><td class="do">${b(`try:${x.s}`, 'Give this try back')}</td></tr>` : '')).join('')).join('');
  return `<div class="more">${has ? `<div class="big"><img src="${D.faces[r.pid]}" alt="${esc(r.name)}"></div>` : ''}<div>${r.out ? '<p class="note">Taken out of the game. Nobody sees them, and their scores don’t count.</p>' : ''}${r.twin ? `<p class="note">Another player has the same name (${r.twin.join(', ')}). It may be the same person signed up twice.</p>` : ''}${r.look.some((c) => c.kind === 'lost') ? '<p class="note">A try with no score means they left the game halfway. They can start it again themselves, so there’s nothing to fix.</p>' : ''}
    ${rows ? `<div class="wide"><table><thead><tr><th>Try</th><th>Started</th><th>Score</th><th>Check</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="note">Signed up, but hasn’t played yet.</p>'}
    <p class="facts">${r.at ? `Joined ${clock(r.at)}.` : ''}${has ? '' : ' No selfie yet, so they can’t play.'}</p>
    ${owner ? `<div class="acts">${b('edit', 'Change name or generation')}${has ? b('face', 'Ask for a new selfie') : ''}${rows ? b('scores', 'Clear all their scores', 'red') : ''}${r.out ? b('back', 'Put them back') + b('gone', 'Delete for good', 'red') : b('out', 'Take out of the game', 'red')}</div>` : ''}</div></div>`;
}
function draw() {
  const P = people(), F = document.activeElement && document.activeElement.id === 'find', at = F ? $('find').selectionStart : -1, was = $('cap'), typed = was && was.value !== was.defaultValue ? was.value : null, R = standings(live(), D.plays, GENS), by = (g) => R.find((r) => r.gen === g), left = close() - now(), next = IDS.find((g) => !opened(g));
  const L = P.filter((r) => FILTER[only][1](r) && (!find || `${r.name} ${genName(r.gen)}`.toLowerCase().includes(find.toLowerCase()))), inn = P.filter((r) => !r.out), all = inn.flatMap((r) => IDS.flatMap((g) => r.games[g].filter(Boolean)));
  const stat = (n, t) => `<div><b>${n}</b><span>${t}</span></div>`, log = Object.entries(D.log).sort((a, b) => b[1].at - a[1].at).slice(0, 30);
  app.innerHTML = `<header><h1>${TITLE}</h1><div class="who">${user ? `<span>${esc(user.email)}${owner ? '' : ' can’t make changes'}</span><button data-act="bye">Sign out</button>` : '<button class="main" data-act="hi">Sign in to make changes</button>'}</div></header>
    <section class="gens">${Object.keys(GENS).map((g) => { const r = by(g); return `<div class="gen" style="${swatch(g)}"><span>${GENS[g].tag}${r.place === 1 && r.score ? ', leading' : ''}</span><b>${r.played ? fmt(r.score) : '–'}</b><small>${r.played} of ${r.all.length} played</small></div>`; }).join('')}</section>
    <section class="stats">${stat(inn.length, 'players')}${stat(inn.filter((r) => r.playing).length, 'playing now')}${stat(all.filter((x) => x.t.p !== undefined).length, 'scores saved')}${stat(inn.reduce((n, r) => n + r.look.length, 0), 'tries to look at')}${next ? stat(span(OPENS[next] - now()), `until ${NAMES[next]} opens`) : ''}${stat(left > 0 ? span(left) : 'Closed', left > 0 ? 'until closing' : clock(close()))}</section>
    ${loaded ? `<p class="doors"><span>${left > 0 ? `<b>The games close ${close() === CLOSE ? 'at midnight on New Year’s Eve' : clock(close())}.</b> Then every phone shows the winner by itself.` : '<b>The games are closed.</b> Every phone shows the winner now.'} <a href="../" target="_blank" rel="noopener">${left > 0 ? 'Open the game' : 'See the victory page'}</a></span>${owner ? `<button data-act="end">${left > 0 ? 'Close them now' : now() < CLOSE ? 'Open them again' : 'Give one more hour'}</button>` : ''}</p>` : ''}
    ${left > 0 && (D.settings.open || next) ? `<p class="doors"><span>${D.settings.open ? '<b>All three games are open for testing.</b>' : 'One game opens a day.'}</span>${owner ? `<button data-act="doors">${D.settings.open ? 'Back to one game a day' : 'Open all three now'}</button>` : ''}</p>` : ''}
    <div class="tools"><input id="find" type="search" placeholder="Find a name" aria-label="Find a name" value="${esc(find)}">${Object.entries(FILTER).map(([k, [t, f]]) => `<button data-only="${k}" aria-pressed="${k === only}">${t} ${P.filter(f).length}</button>`).join('')}</div>
    <p class="key"><i class="t done best">900</i> counts <i class="t done">640</i> saved <i class="t playing">now</i> playing <i class="t lost">none</i> no score came in <i class="t odd">999</i> worth a look</p>
    <section class="list"><div class="row head"><span></span><span>Player</span>${IDS.map((g) => `<span>${NAMES[g]}</span>`).join('')}<span>Total</span></div>
    ${!loaded ? '<p class="empty">Loading…</p>' : L.map((r) => `<article class="${r.pid === open ? 'open' : ''}"><button class="row" data-open="${esc(r.pid)}" aria-expanded="${r.pid === open}"><span class="pl">${r.out ? '' : r.place}</span><span class="nm">${face(r)}<span><b>${esc(r.name)}</b><small>${genName(r.gen)}${r.look.length ? `, <em>${r.look.length} to look at</em>` : ''}</small></span></span>${IDS.map((g) => `<span class="g"><small>${NAMES[g].replace('Coke ', '')}</small>${r.games[g].map(chip).join('')}</span>`).join('')}<strong>${fmt(r.total)}</strong></button>${r.pid === open ? detail(r) : ''}</article>`).join('') || '<p class="empty">Nobody here.</p>'}</section>
    ${post(R, left)}
    ${owner ? `<section class="log"><h2>Your changes</h2>${log.length ? `<ol>${log.map(([k, e]) => `<li><span>${esc(e.what)}<small>${clock(e.at)}</small></span>${e.undone ? '<em>Undone</em>' : e.was ? `<button data-undo="${esc(k)}">Undo</button>` : ''}</li>`).join('')}</ol>` : '<p class="empty">Nothing yet. Anything you change shows here, with an Undo.</p>'}</section>` : ''}`;
  if (at >= 0) { $('find').focus(); $('find').setSelectionRange(at, at); } if (typed !== null && $('cap')) $('cap').value = typed; paintCard(R, left);
}
setInterval(soon, 15000);

/* ---------- the post for the group chat ---------- */
const winners = (R) => R.filter((r) => r.place === 1 && r.score > 0);
function words(R, left) {
  const E = ranked(R), W = winners(R), medal = ['🥇', '🥈', '🥉'], order = R.filter((r) => r.played);
  return `${W.length > 1 ? `It’s a tie between the ${W.map((r) => GENS[r.gen].tag).join(' and the ')}` : `The ${GENS[W[0].gen].name} ${left > 0 ? 'is leading' : 'wins'}`}${left > 0 ? '' : '! Happy New Year'}, ${CLAN}!\n\n${order.map((r) => `${GENS[r.gen].name}: ${fmt(r.score)}`).join('\n')}\n\nTop players\n${E.slice(0, 3).map((x, i) => `${medal[Math.min(2, (x.place || i + 1) - 1)]} ${x.name} (${GENS[x.gen].short}): ${fmt(x.total)}`).join('\n')}\n\n${left > 0 ? 'Still time to change it' : 'Every score is here'}: ${SITE}`;
}
const post = (R, left) => (winners(R).length ? `<section class="post"><h2>Post for the group chat</h2><p>${left > 0 ? 'This is how it stands now. It becomes the final one when the games close.' : 'These are the final scores.'}</p><div class="postin"><img id="card" alt="The picture to post"${card ? ` src="${card}"` : ''}><div><textarea id="cap" aria-label="Message for the group chat">${esc(words(R, left))}</textarea><button class="main" data-act="save">Save the picture</button> <button data-act="copy">Copy the message</button></div></div></section>` : '');
async function paintCard(R, left) {
  const W = winners(R); if (!W.length) return; const r = W[0], key = JSON.stringify([r.gen, Math.round(r.score), left > 0, W.length]); if (key === cardOf) return; cardOf = key;
  const G = GENS[r.gen], avg = (g) => { const L = r.all.filter((x) => x.did[g]); return L.length ? fmt(L.reduce((n, x) => n + x[g], 0) / L.length) : '–'; };
  try { card = await picture({ G, name: `The ${G.name}`, total: fmt(r.score), line: W.length > 1 ? 'It’s a tie!' : left > 0 ? 'In the lead!' : 'We won!', games: IDS.map((g) => [NAMES[g], avg(g)]), tag: TAG, title: TITLE, crew: `../pics-crew/${r.gen}.webp`, site: SITE.replace('https://', '').replace(/\/$/, '') }); if ($('card')) $('card').src = card; } catch (e) { console.error(e); }
}
const say = (t) => { const e = $('toast'); e.textContent = t; e.hidden = !t; clearTimeout(say.t); if (t) say.t = setTimeout(() => say(''), 5000); };

/* ---------- changing things ---------- */
// Everything goes in one write: all of it happens, or none of it. What was there is kept in the log for Undo.
// The log can be read by anybody who knows where to look, like the rest of the game, so a photo never goes in it.
async function change(what, changes, undoable = true) {
  const was = {}; if (undoable) for (const p of Object.keys(changes)) { const s = await get(ref(db, p)); was[p] = s.exists() ? s.val() : null; }
  const e = { what, at: serverTimestamp() }; if (undoable) e.was = JSON.stringify(was);
  await update(ref(db), { ...changes, [`ny/log/${push(ref(db, 'ny/log')).key}`]: e });
}
async function undo(k) {
  const e = D.log[k]; if (!e || e.undone) return; const was = JSON.parse(e.was || '{}'), back = {}; let kept = 0;
  // Put each piece back, unless they've played something new there since.
  for (const [p, v] of Object.entries(was)) { if (/^ny\/plays\//.test(p)) { const s = await get(ref(db, p)); if (s.exists()) { kept++; continue; } } back[p] = v; }
  await update(ref(db), { ...back, [`ny/log/${k}/undone`]: true }); say(kept ? `Undone, except ${kept} they’ve played again since.` : 'Undone.');
}
function ask(title, text, yes, go, red = true) {
  const d = $('ask'); d.innerHTML = `<h2>${title}</h2><p>${text}</p><div><button id="no">Cancel</button><button id="yes" class="${red ? 'red solid' : 'main'}">${yes}</button></div>`; d.showModal(); $('no').focus(); $('no').onclick = () => d.close(); d.onclose = soon;
  $('yes').onclick = async () => { $('yes').disabled = true; try { if (await go() === false) { $('yes').disabled = false; return; } d.close(); say('Done.'); } catch (x) { d.close(); say(/permission/i.test(String(x)) ? 'The database refused that. Sign in with your own Google account.' : 'That didn’t go through. Check your connection and try again.'); } };
}
// All three games open at once is for testing. Without it, each one waits for its own day.
const doors = () => (D.settings.open ? ask('Go back to one game a day?', 'Each game locks again until its own day. Scores that are already in stay in, so clear the test ones too.', 'Lock them', () => change('Went back to one game a day', { 'ny/settings/open': null }), false)
  : ask('Open all three games now?', 'Anybody with the link can play all three right away, and their scores count.', 'Open them', () => change('Opened all three games', { 'ny/settings/open': 1 }), false));
// The games close by themselves (CLOSE). This does it sooner, takes that back, or gives a bit more time afterward.
const end = () => (close() > now() ? ask('Close the games now?', 'Nobody can start another game, and every phone shows the winner. Whoever is halfway through a game can still finish it, so the winner can take a few minutes to appear. You can open the games again.', 'Close and show the winner', () => change('Closed the games', { 'ny/settings/close': Math.round(now()) }), true)
  : now() < CLOSE ? ask('Open the games again?', `Everybody can play again until ${clock(CLOSE)}, and the winner goes away until then.`, 'Open them', () => change('Opened the games again', { 'ny/settings/close': null }), false)
    : ask('Give everybody one more hour?', 'The games open again for an hour, and the winner goes away until then.', 'Give an hour', () => change('Gave one more hour', { 'ny/settings/close': Math.round(now() + 36e5) }), false));
const ACTS = {
  edit: (r, N) => ask(`Change ${N}`, `Their scores move with them.</p><label>Name<input id="nn" maxlength="24" value="${N}"></label><label>Generation<select id="ng">${Object.keys(GENS).map((g) => `<option value="${g}"${+g === +r.gen ? ' selected' : ''}>${GENS[g].name}</option>`).join('')}</select></label><p>`, 'Save', () => { const n = proper($('nn').value.trim().replace(/\s+/g, ' ')), g = +$('ng').value; if (!n) { $('nn').focus(); return false; } if (n === r.name && g === +r.gen) return null; return change(`Changed ${r.name}, ${genName(r.gen)}, to ${n}, ${genName(g)}`, { [`ny/players/${r.pid}/name`]: n, [`ny/players/${r.pid}/gen`]: g }); }, false),
  face: (r, N) => ask(`Remove ${N}’s selfie?`, 'The photo is deleted, and the game asks them for a new one before they can play again. This can’t be undone.', 'Remove selfie', () => change(`Removed ${r.name}’s selfie`, { [`ny/faces/${r.pid}`]: null }, false)),
  scores: (r, N) => ask(`Clear all of ${N}’s scores?`, 'This removes every score and gives back all their tries. You can undo it below.', 'Clear scores', () => change(`Cleared all of ${r.name}’s scores`, Object.fromEntries(Object.keys(D.plays[r.pid] || {}).map((s) => [`ny/plays/${r.pid}/${s}`, null])))),
  out: (r, N) => ask(`Take ${N} out of the game?`, 'They disappear from the game, and their scores stop counting. Nothing is deleted, so you can put them back.', 'Take out', () => change(`Took out ${r.name}`, { [`ny/out/${r.pid}`]: serverTimestamp() })),
  back: (r, N) => ask(`Put ${N} back?`, 'Their scores count again. On their phone, they type the same name and pick the same generation.', 'Put back', () => change(`Put ${r.name} back`, { [`ny/out/${r.pid}`]: null }), false),
  gone: (r, N) => ask(`Delete ${N} for good?`, 'This deletes the player with their scores and selfie. It can’t be undone.', 'Delete', () => change(`Deleted ${r.name}`, { [`ny/players/${r.pid}`]: null, [`ny/plays/${r.pid}`]: null, [`ny/faces/${r.pid}`]: null, [`ny/out/${r.pid}`]: null }, false)),
  try: (r, N, s) => { const g = IDS.find((x) => SLOTS[x].includes(s)), x = r.games[g].find((q) => q && q.s === s); ask(`Give ${N} back try ${x.n} of ${NAMES[g]}?`, `${x.t.p === undefined ? 'It has no score' : `Its ${fmt(x.t.p)} points go away`}, and they can play it again${close() > now() ? '' : ' (the games are closed, so only the score is removed)'}. You can undo it below.`, 'Give it back', () => change(`Gave ${r.name} back try ${x.n} of ${NAMES[g]}${x.t.p === undefined ? '' : ` (${fmt(x.t.p)} points)`}`, { [`ny/plays/${r.pid}/${s}`]: null })); }
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || b.closest('dialog')) return; const d = b.dataset;
  if (d.only) { only = d.only; draw(); } else if (d.open) { open = open === d.open ? '' : d.open; draw(); }
  else if (d.undo) { b.disabled = true; try { await undo(d.undo); } catch { say('That didn’t go through. Check your connection and try again.'); draw(); } }
  else if (d.act === 'hi') { if (auth) signInWithPopup(auth, new GoogleAuthProvider()).catch((x) => { if (!/closed|cancelled/.test(x.code || '')) say(/blocked/.test(x.code || '') ? 'The sign-in window was blocked. Allow pop-ups for this page and try again.' : `Sign-in didn’t work (${x.code || 'no connection'}).`); }); }
  else if (d.act === 'doors') doors(); else if (d.act === 'end') end();
  else if (d.act === 'bye') { if (auth) signOut(auth); }
  else if (d.act === 'save') { if (!card) { say('Still drawing it. Try again in a moment.'); return; } const a = document.createElement('a'); a.href = card; a.download = 'battle-of-the-generations.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
  else if (d.act === 'copy') { try { await navigator.clipboard.writeText($('cap').value); say('Copied. Paste it in the group chat.'); } catch { $('cap').select(); say('Press ⌘C to copy.'); } }
  else if (d.act) { const [act, s] = d.act.split(':'), r = people().find((q) => q.pid === d.pid); if (r) ACTS[act](r, esc(r.name), s); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'find') { find = e.target.value; draw(); } });
draw();
