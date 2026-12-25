// The edit page: every saved party with its puzzles, questions and teams. Changes save by themselves.
import { net } from './net.js';
import { hostAuth } from './auth.js';
import { G, NAMES, esc, uid, readDeck, readBoard, starters, puzzleIssue, questionIssue, watchConnection } from './common.js';

const $ = (id) => document.getElementById(id), S = window.SHOW;
let decks = null, active = null, id = '', d = null, tab = 'questions', user = null, timer = 0;
const later = () => { $('saved').textContent = 'Saving…'; clearTimeout(timer); timer = setTimeout(save, 600); };
function save() {
  clearTimeout(timer); timer = 0; if (!d) return Promise.resolve();
  const at = (decks[id] || {}).at || Date.now(); decks[id] = Object.assign({}, d, { at });
  return net.set(`decks/${id}`, decks[id]).then(() => { if (!timer) $('saved').textContent = 'Saved'; }, () => { $('saved').textContent = 'Not saved. Check the connection'; });
}
addEventListener('beforeunload', (e) => { if (timer) { save(); e.preventDefault(); } });
const order = () => Object.entries(decks).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
function pick(k) { if (timer) save(); id = k; d = readDeck(decks[k]); draw(); }

function draw() {
  const good = (L, f) => L.filter((x) => !f(x)).length;
  $('parties').innerHTML = order().map(([k, x]) => `<option value="${esc(k)}"${k === id ? ' selected' : ''}>${esc(x.name)}${k === active ? ' (default)' : ''}</option>`).join('');
  $('use').textContent = id === active ? 'This is the default' : 'Make it the default'; $('use').disabled = id === active; $('del').disabled = order().length < 2 || id === active;
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  $('nq').textContent = good(d.questions, questionIssue); $('np').textContent = good(d.puzzles, puzzleIssue);
  const tools = (i, n) => `<div class="tools"><span class="note"></span><button type="button" data-up="${i}" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button type="button" data-down="${i}" ${i < n - 1 ? '' : 'disabled'} aria-label="Move down">↓</button><button type="button" data-cut="${i}">Delete</button></div>`;
  $('list').innerHTML = tab === 'party' ? `<div class="card"><label>Party name<input data-k="name" value="${esc(d.name)}" maxlength="40"></label><label>Title on the big screen<input data-k="title" value="${esc(d.title)}" maxlength="40"></label><div class="pair">${d.teams.map((t, i) => `<label>Team ${i + 1} name<input data-t="${i}" data-k="name" value="${esc(t.name)}" maxlength="22"></label>`).join('')}</div></div>`
    : tab === 'questions' ? `<p class="help">One answer per line, best answer first, up to ${S.feud.points.length}. After a comma, add other ways people might say it. Only the first words on the line show on the board.</p>${d.questions.map((q, i) => `<div class="card" data-i="${i}"><label>Question ${i + 1}<input data-k="q" value="${esc(q.q)}" maxlength="110"></label><label>Answers<textarea data-k="answers" rows="${Math.max(4, String(q.answers || '').split('\n').length)}" spellcheck="false">${esc(q.answers)}</textarea></label>${tools(i, d.questions.length)}</div>`).join('')}<button type="button" class="add" id="add">Add a question</button>`
      : `<p class="help">The clue shows from the start. Players uncover the answer letter by letter.</p>${d.puzzles.map((p, i) => `<div class="card" data-i="${i}"><label>Clue<input data-k="hint" value="${esc(p.hint)}" maxlength="40"></label><label>Answer<input data-k="text" value="${esc(p.text)}" maxlength="80"></label>${tools(i, d.puzzles.length)}</div>`).join('')}<button type="button" class="add" id="add">Add a puzzle</button>`;
  notes();
}
const L = () => d[tab];
function notes() {
  document.querySelectorAll('.card[data-i]').forEach((c) => {
    const x = L()[+c.dataset.i], bad = tab === 'questions' ? questionIssue(x) : puzzleIssue(x), n = tab === 'questions' ? readBoard(x.answers).length : 0, more = n > S.feud.points.length ? `Only the first ${S.feud.points.length} answers are used` : '';
    c.querySelector('.note').textContent = bad ? `${bad}. Skipped until then` : more || (n ? `${n} answers` : ''); c.classList.toggle('bad', !!bad);
  });
  $('nq').textContent = d.questions.filter((q) => !questionIssue(q)).length; $('np').textContent = d.puzzles.filter((p) => !puzzleIssue(p)).length;
}
document.addEventListener('input', (e) => {
  const k = e.target.dataset.k; if (!k) return; const c = e.target.closest('[data-i]');
  if (c) L()[+c.dataset.i][k] = e.target.value; else if (e.target.dataset.t) d.teams[+e.target.dataset.t][k] = e.target.value; else d[k] = e.target.value;
  notes(); later();
});
let sure = '';
const twice = (b, key, f) => { if (sure === key) { sure = ''; f(); return; } sure = key; const was = b.textContent; b.textContent = 'Click again'; setTimeout(() => { if (sure === key) sure = ''; if (b.isConnected) b.textContent = was; }, 3000); };
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button'); if (!b || !d) return; const v = b.dataset;
  if (v.tab) { tab = v.tab; draw(); }
  const swap = (i, j) => { [L()[i], L()[j]] = [L()[j], L()[i]]; draw(); later(); };
  if (v.up) swap(+v.up, +v.up - 1); if (v.down) swap(+v.down, +v.down + 1);
  if (v.cut) twice(b, `cut${v.cut}`, () => { L().splice(+v.cut, 1); draw(); later(); });
  if (b.id === 'add') { L().push(tab === 'questions' ? { id: uid(), q: '', answers: '' } : { id: uid(), hint: '', text: '' }); draw(); later(); const c = [...document.querySelectorAll('.card')].pop(); c.querySelector('input').focus(); }
  if (b.id === 'use') { save(); net.set('active', id); }
  if (b.id === 'copy' || b.id === 'fresh') {
    save(); const k = `p${uid()}`, src = readDeck(d), copy = b.id === 'copy';
    // New ids, so the copy keeps its own scores.
    decks[k] = { name: copy ? `${src.name} copy` : 'New party', title: copy ? src.title : 'Game Night', teams: src.teams, at: Date.now(), puzzles: copy ? src.puzzles.map((p) => Object.assign({}, p, { id: uid() })) : [], questions: copy ? src.questions.map((q) => Object.assign({}, q, { id: uid() })) : [] };
    id = k; d = readDeck(decks[k]); tab = 'party'; draw(); save(); document.querySelector('[data-k=name]').select();
  }
  if (b.id === 'del') twice(b, 'del', () => { clearTimeout(timer); timer = 0; net.remove(`decks/${id}`); delete decks[id]; pick(active in decks ? active : order()[0][0]); $('saved').textContent = 'Deleted'; });
});
$('parties').onchange = (e) => pick(e.target.value);

watchConnection(net);
function start() {
  if (!user || decks === null || active === null) return; $('page').hidden = false;
  if (!Object.keys(decks).length) { decks = starters(); active = 'start1'; net.set('decks', decks); net.set('active', active); }
  if (!d) pick(active in decks ? active : order()[0][0]); else if (!decks[id]) decks[id] = d;
}
hostAuth((u) => { user = u; start(); if (u && net.live) count(); });
// How many games are open right now, in all three games. Idle ones get deleted by the next game anybody opens; these buttons do it at once.
// A big screen marks its room every ten minutes, so "in use" looks back a little further than that.
const IDLE = 6 * 3600e3, RECENT = 15 * 60e3, games = (n) => `${n} ${n === 1 ? 'game' : 'games'}`;
let found = [], armed = 0;
async function count() {
  // Each room's last mark. 0: a leftover from before games were marked, so nobody is in it.
  const look = async (index, rooms) => { try { const at = await net.all(index), codes = Object.keys(Object.assign({}, at, index === 'seen' ? await net.all(rooms) : {})); return codes.map((c) => ({ paths: [`${rooms}/${c}`, `${index}/${c}`], ago: net.now() - (at[c] || 0) })); } catch { return null; } };
  const [shows, trail] = await Promise.all([look('g/when', 'g/rooms'), look('seen', 'rooms')]), n = (L) => (L ? L.length : 'unknown');
  found = [...(shows || []), ...(trail || [])]; const idle = found.filter((r) => r.ago > IDLE).length, busy = found.filter((r) => r.ago < RECENT).length;
  $('roomsNote').textContent = shows && trail && !found.length ? 'Nobody is playing right now, and nothing is left over.'
    : `${shows && trail ? `${found.length} open: ` : 'Couldn’t count them all. '}${n(shows)} of ${NAMES.wheel} and ${NAMES.feud}, ${n(trail)} of ${NAMES.trail}. ${busy || 'None'} used in the last 15 minutes, ${idle || 'none'} idle.`;
  $('sweep').disabled = !idle; $('all').disabled = !found.length; $('rooms').hidden = false;
  return busy;
}
function calm() { clearTimeout(armed); armed = 0; $('all').textContent = 'Clear all'; $('all').classList.remove('sure'); $('allNote').textContent = ''; }
async function wipe(L) {
  $('sweep').disabled = $('all').disabled = true;
  try { await net.raw(Object.fromEntries(L.flatMap((r) => r.paths.map((p) => [p, null])))); await count(); $('allNote').textContent = `Cleared ${games(L.length)}.`; }
  catch { await count().catch(() => {}); $('allNote').textContent = 'Not cleared. Check the connection and try again.'; }
}
$('sweep').onclick = () => { calm(); wipe(found.filter((r) => r.ago > IDLE)); };
$('all').onclick = async () => {
  if (armed) { const L = found; calm(); return wipe(L); }
  $('all').disabled = true; const busy = await count(); if (!found.length) return; // a fresh count, so the warning is true right now
  $('all').textContent = `Yes, clear ${games(found.length)}`; $('all').classList.add('sure');
  $('allNote').textContent = `${busy ? `${busy} of them ${busy === 1 ? 'was' : 'were'} used in the last 15 minutes. If people are still playing, their game ends.` : 'None were used in the last 15 minutes.'} Names, scores and photos go too. Your saved parties stay.`;
  armed = setTimeout(calm, 15e3);
};
// The copy being edited here is never replaced by an update, so typing can't be lost.
net.on('decks', (v) => { const had = decks; decks = v || {}; if (had && d && id && timer) decks[id] = had[id] || decks[id]; start(); });
net.on('active', (v) => { active = v || ''; start(); if (d) draw(); });
