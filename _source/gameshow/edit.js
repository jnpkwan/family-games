// The edit page. Pick a game, and the page turns into that game: Carat's puzzles on its tiles, Chorus's questions on its board.
// A saved party holds both games' content. Changes save by themselves, and nothing is rewritten unless it was edited.
import { net, rehearsal } from './net.js';
import { hostAuth } from './auth.js';
import { goOutside } from './outside.js';
import { G, NAMES, LONGEST, esc, uid, readDeck, readBoard, starters, puzzleIssue, questionIssue, watchConnection, wheelSVG, crew, face, WEDGES, SETTLE, POP } from './common.js';
import { calm as still } from './motion.js';

const $ = (id) => document.getElementById(id), all = (q, el = document) => [...el.querySelectorAll(q)], S = window.SHOW, PTS = S.feud.points, MAX = PTS.length;
const DRAWN = `Each game draws ${S.rounds}: new ones you wrote come first, and the big pool fills the rest.`;
const KEY = 'gameshow-edit', asked = new URLSearchParams(location.search).get('game');
let game = ['wheel', 'feud'].includes(asked) ? asked : 'wheel'; if (!asked) try { game = localStorage.getItem(KEY) === 'feud' ? 'feud' : 'wheel'; } catch { /* private mode */ }
let decks = null, active = null, id = '', d = null, open = '', more = false, rows = null, user = null, timer = 0;
const later = () => { $('saved').textContent = 'Saving…'; clearTimeout(timer); timer = setTimeout(save, 600); };
function save() {
  clearTimeout(timer); timer = 0; if (!d) return Promise.resolve();
  const at = (decks[id] || {}).at || Date.now(); decks[id] = Object.assign({}, d, { at });
  return net.set(`decks/${id}`, decks[id]).then(() => { if (!timer) $('saved').textContent = 'Saved'; }, () => { $('saved').textContent = 'Not saved. Check the connection'; });
}
addEventListener('beforeunload', (e) => { if (timer) { save(); e.preventDefault(); } });
const order = () => Object.entries(decks).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
function pick(k) { if (timer) save(); id = k; d = readDeck(decks[k]); [d.puzzles, d.questions].forEach((A) => A.forEach((x, i) => { if (!x.id) A[i] = Object.assign({}, x, { id: uid() }); })); open = ''; draw(); }

const W = () => game === 'wheel', L = () => (W() ? d.puzzles : d.questions), issue = (x) => (W() ? puzzleIssue : questionIssue)(x);
const ready = (x, w = W()) => (w ? x.puzzles.filter((p) => !puzzleIssue(p)) : x.questions.filter((q) => !questionIssue(q))).length;
const some = (n, w = W()) => `${n} ${w ? 'puzzle' : 'question'}${n === 1 ? '' : 's'}`;
const ICON = { up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="M6 9.500l6 6 6-6"/>' };
const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- drawing ---------- */
// A puzzle on Carat's round tiles. A word that can't fit on the big screen shows up red.
function tiles(text) {
  const words = String(text || '').toUpperCase().trim().split(/\s+/).filter(Boolean); if (!words.length) return '<span class="ghost">Your answer shows up here</span>';
  return words.map((w) => `<span${w.length > LONGEST ? ' class="long"' : ''}>${[...w].map((c) => (/[A-Z0-9]/.test(c) ? `<i>${c}</i>` : `<em>${esc(c)}</em>`)).join('')}</span>`).join('');
}
const longest = (t) => Math.max(1, ...String(t || '').trim().split(/\s+/).map((w) => w.length));
const pills = (q) => { const B = readBoard(q.answers).slice(0, MAX); return B.map((a) => `<span>${esc(a.text)}</span>`).join('') || '<em class="ghost">No answers yet</em>'; };

function draw() {
  document.body.dataset.theme = game; const list = order();
  all('[data-game]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.game === game)); const n = ready(d, b.dataset.game === 'wheel'); b.querySelector('small').textContent = some(n, b.dataset.game === 'wheel'); });
  $('parties').innerHTML = list.map(([k, x]) => { const r = readDeck(x); return `<button type="button" class="party" data-party="${esc(k)}" aria-pressed="${k === id}"><b>${esc(r.name)}</b><small>${some(ready(r))}</small>${k === active ? '<u>Default</u>' : ''}</button>`; }).join('') + `<button type="button" class="party new" id="fresh">${ico('plus')}<b>New party</b></button>`;
  why();
  $('use').hidden = id === active; $('del').hidden = list.length < 2 || id === active;
  $('more').setAttribute('aria-expanded', String(more)); $('details').hidden = !more;
  $('name').value = d.name; $('title').value = d.title;
  $('teams').hidden = W(); $('teams').innerHTML = W() ? '' : d.teams.map((t, i) => `<label class="team t${i}">${crew(i)}<span><small>Team ${i + 1}</small><input data-team="${i}" value="${esc(t.name)}" maxlength="22" aria-label="Name of team ${i + 1}"></span></label>`).join('');
  $('what').textContent = W() ? `${NAMES.wheel} puzzles` : `${NAMES.feud} questions`; $('how').textContent = W() ? `Players see the clue, then uncover the answer letter by letter. ${DRAWN}` : `Best answer first. It’s worth the most. ${DRAWN}`;
  $('add').innerHTML = `${ico('plus')}${W() ? 'Add a puzzle' : 'Add a question'}`;
  items();
}
function why() {
  $('why').innerHTML = id === active ? `<b>${esc(d.name)}</b> is the default. Both games open with it, and a host can switch parties in the ••• menu.` : `Both games open with <b>${esc(readDeck(decks[active]).name)}</b>, the default. A host can switch to <b>${esc(d.name)}</b> in the ••• menu.`;
}
function items() {
  const n = L().length; if (!L().some((x) => x.id === open)) open = '';
  $('list').innerHTML = L().map((x, i) => `<li class="item" data-id="${esc(x.id)}">${x.id === open ? editor(x, i, n) : row(x, i)}</li>`).join('');
  grow(); marks();
}
const row = (x, i) => `<button type="button" class="sum" data-open="${esc(x.id)}" aria-expanded="false"><i class="num">${i + 1}</i><span class="gist">${W() ? `<small>${esc(x.hint || 'No clue yet')}</small><span class="tiles mini">${tiles(x.text)}</span>` : `<b>${esc(x.q || 'New question')}</b><span class="pills">${pills(x)}</span>`}<span class="issue"></span></span>${ico('chev')}</button>`;
const editor = (x, i, n) => `<div class="edit"><button type="button" class="sum top" data-open="" aria-expanded="true"><i class="num">${i + 1}</i><span class="gist">${W() ? 'Puzzle' : 'Question'} ${i + 1} of ${n}</span>${ico('chev')}</button>
  ${W() ? `<div class="stage"><p class="clue">${esc(x.hint || 'Your clue')}</p><div class="tiles" style="--n:${longest(x.text)}">${tiles(x.text)}</div></div><div class="pair"><label>Clue<input data-k="hint" value="${esc(x.hint)}" maxlength="40" autocomplete="off"></label><label>Answer<input data-k="text" value="${esc(x.text)}" maxlength="80" autocomplete="off"></label></div>`
    : `<label class="ask">Question<textarea data-k="q" rows="1" maxlength="110">${esc(x.q)}</textarea></label><div class="board">${board()}</div><button type="button" class="glass" id="addAnswer">${ico('plus')}Add an answer</button>`}
  <p class="issue"></p><div class="tools"><button type="button" class="glass" data-move="-1" ${i ? '' : 'disabled'}>${ico('up')}<span><s>Move </s>up</span></button><button type="button" class="glass" data-move="1" ${i < n - 1 ? '' : 'disabled'}>${ico('down')}<span><s>Move </s>down</span></button><button type="button" class="glass" id="cut">Delete</button></div></div>`;
// Chorus's board, as it looks in the game, with the other accepted wordings under each answer.
const board = () => rows.map((r, i) => `<div class="ans${i >= MAX ? ' spare' : ''}" data-r="${r.id}"><div class="slot"><i>${i + 1}</i><input data-a="${i}" value="${esc(r.text)}" maxlength="60" placeholder="Answer" aria-label="Answer ${i + 1}" autocomplete="off" enterkeyhint="next"><b>${i < MAX ? PTS[i] : 'Not used'}</b></div>
  <div class="nudge"><button type="button" data-up="${i}" ${i ? '' : 'disabled'} aria-label="Move answer ${i + 1} up">${ico('up')}</button><button type="button" data-rid="${i}" aria-label="Delete answer ${i + 1}">${ico('x')}</button></div>
  <div class="also"><span>Also right:</span>${r.also.map((t, n) => `<button type="button" class="tag" data-untag="${i},${n}" aria-label="Remove ${esc(t)}">${esc(t)}${ico('x')}</button>`).join('')}<input class="tag" data-tag="${i}" maxlength="60" placeholder="Add a wording" aria-label="Another way to say answer ${i + 1}" autocomplete="off" enterkeyhint="done"></div></div>`).join('');
const now = () => L().find((x) => x.id === open);
const cards = (x) => readBoard(x.answers).map((a) => ({ id: uid(), text: a.text, also: a.also }));
function boardAgain(focus) { moved('.ans', 'r', () => { document.querySelector('.board').innerHTML = board(); }); marks(); const f = focus && document.querySelector(focus); if (f) f.focus({ preventScroll: false }); }
function keep() { now().answers = rows.map((r) => [r.text, ...r.also].map((t) => t.trim()).filter(Boolean).join(', ')).filter(Boolean).join('\n'); marks(); later(); }
// What still needs doing, and the counts.
function marks() {
  all('.item').forEach((li) => { const x = L().find((y) => y.id === li.dataset.id), bad = issue(x), e = li.querySelector('.issue'); e.textContent = bad ? `${bad}. The game skips this one until then.` : ''; li.classList.toggle('bad', !!bad); });
  const n = some(ready(d)); $('count').textContent = ready(d); const g = document.querySelector(`[data-game=${game}] small`); if (g) g.textContent = n; const p = document.querySelector('.party[aria-pressed=true] small'); if (p) p.textContent = n;
  const a = $('addAnswer'); if (a) a.hidden = rows.length >= MAX;
}
const grow = () => all('textarea').forEach((t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; });
addEventListener('resize', grow);

/* ---------- motion ---------- */
const play = (el, frames, o) => { if (el && !still) el.animate(frames, Object.assign({ duration: 560, easing: SETTLE, fill: 'backwards' }, o)); };
// Redraw, and let everything glide from where it was.
function moved(q, key, redraw) {
  const was = new Map(all(q).map((e) => [e.dataset[key], e.getBoundingClientRect()])); redraw(); if (still) return;
  all(q).forEach((e) => { const a = was.get(e.dataset[key]), b = e.getBoundingClientRect(); if (!a) play(e, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }]); else if (Math.abs(a.top - b.top) > 1) play(e, [{ transform: `translateY(${a.top - b.top}px)` }, { transform: 'none' }]); });
}
const pop = (els, step = 22) => els.slice(0, 60).forEach((e, i) => play(e, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { easing: POP, delay: i * step }));
const enter = () => all('.item').forEach((e, i) => play(e, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { delay: Math.min(i, 8) * 40 }));
let turn = 0;
function flourish(g) {
  if (still) return;
  if (g === 'wheel') { const w = document.querySelector('#pickWheel .wheel'); turn += 150; w.style.transform = `rotate(${turn}deg)`; }
  else pop(all('#pickFeud .face'), 90);
}
function toggle(k) {
  open = k; const x = now(); rows = x && !W() ? cards(x) : null; moved('.item', 'id', items);
  const li = x && document.querySelector('.item .edit'); if (!li) return;
  pop(all(W() ? '.tiles i' : '.slot', li), W() ? 16 : 45);
  const r = li.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) scrollTo({ top: scrollY + r.top - 20, behavior: still ? 'auto' : 'smooth' });
}

/* ---------- editing ---------- */
document.addEventListener('input', (e) => {
  const t = e.target, v = t.dataset, x = now();
  if (v.k && x) {
    if (t.tagName === 'TEXTAREA') { if (/\n/.test(t.value)) t.value = t.value.replace(/\s*\n\s*/g, ' '); grow(); }
    x[v.k] = t.value;
    if (v.k === 'text') { const b = document.querySelector('.stage .tiles'), n = all('i', b).length; b.innerHTML = tiles(t.value); b.style.setProperty('--n', longest(t.value)); const now2 = all('i', b); if (now2.length > n) pop(now2.slice(n)); }
    if (v.k === 'hint') document.querySelector('.clue').textContent = t.value || 'Your clue';
  } else if (v.a) {
    // A comma moves on to the other wordings, because the saved list is split at commas.
    const r = rows[+v.a], [first, ...rest] = t.value.split(','); if (rest.length) { t.value = first.trim(); r.text = first.trim(); const extra = rest.map((s) => s.trim()).filter(Boolean); r.also.push(...extra); keep(); return boardAgain(`[data-tag="${v.a}"]`); }
    r.text = t.value; return keep();
  } else if (v.tag) { if (/,/.test(t.value)) tag(t); return; }
  else if (v.team) d.teams[+v.team].name = t.value;
  else if (t.id === 'name') { d.name = t.value; const b = document.querySelector('.party[aria-pressed=true] b'); b.textContent = t.value; why(); }
  else if (t.id === 'title') d.title = t.value; else return;
  marks(); later();
});
function tag(t, stay = true) {
  const i = +t.dataset.tag, r = rows[i], add = t.value.split(',').map((s) => s.trim()).filter(Boolean); t.value = ''; if (!add.length) return;
  r.also.push(...add); keep(); boardAgain(stay ? `[data-tag="${i}"]` : ''); pop(all(`[data-untag^="${i},"]`).slice(-add.length));
}
// Leaving the box counts too, so a half-added wording is never lost.
document.addEventListener('focusout', (e) => { const t = e.target; if (t.dataset && t.dataset.tag && t.value.trim() && t.isConnected) { const to = e.relatedTarget; if (!to) tag(t, false); else { const i = +t.dataset.tag; rows[i].also.push(...t.value.split(',').map((s) => s.trim()).filter(Boolean)); t.value = ''; keep(); setTimeout(() => { const f = document.activeElement, q = f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"]` : f && f.dataset && f.dataset.tag ? `[data-tag="${f.dataset.tag}"]` : ''; if (document.querySelector('.board')) boardAgain(q); }, 160); } } });
document.addEventListener('keydown', (e) => {
  const t = e.target, v = t.dataset || {}; if (e.isComposing) return;
  if (e.key === 'Enter' && v.tag) { e.preventDefault(); tag(t); }
  else if (e.key === 'Backspace' && v.tag && !t.value && rows[+v.tag].also.length) { e.preventDefault(); rows[+v.tag].also.pop(); keep(); boardAgain(`[data-tag="${v.tag}"]`); }
  else if (e.key === 'Enter' && v.a) { e.preventDefault(); const nx = document.querySelector(`[data-a="${+v.a + 1}"]`); if (nx) nx.focus(); else if (rows.length < MAX && t.value.trim()) newAnswer(); }
  else if (e.key === 'Enter' && (v.k || v.team || t.id === 'name' || t.id === 'title')) { e.preventDefault(); t.blur(); }
});
function newAnswer() { rows.push({ id: uid(), text: '', also: [] }); boardAgain(`[data-a="${rows.length - 1}"]`); }

let sure = '';
const twice = (b, key, f) => { if (sure === key) { sure = ''; f(); return; } sure = key; const was = b.innerHTML; b.textContent = 'Really delete?'; b.classList.add('sure'); setTimeout(() => { if (sure === key) sure = ''; if (b.isConnected) { b.innerHTML = was; b.classList.remove('sure'); } }, 3000); };
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button'); if (!b || !d) return; const v = b.dataset;
  if (v.game) { if (v.game !== game) { game = v.game; open = ''; try { localStorage.setItem(KEY, game); } catch { /* private mode */ } draw(); enter(); } flourish(game); }
  if (v.party && v.party !== id) { moved('.party', 'party', () => pick(v.party)); enter(); }
  if (v.open !== undefined) toggle(v.open);
  if (v.move) { const i = L().indexOf(now()), j = i + +v.move; [L()[i], L()[j]] = [L()[j], L()[i]]; moved('.item', 'id', items); later(); const f = document.querySelector(`[data-move="${v.move}"]`); if (f) f.focus({ preventScroll: true }); document.querySelector('.edit').scrollIntoView({ block: 'nearest' }); }
  if (v.up) { const i = +v.up; [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]]; keep(); boardAgain(); }
  if (v.rid) { rows.splice(+v.rid, 1); keep(); boardAgain(); }
  if (v.untag) { const [i, n] = v.untag.split(',').map(Number); rows[i].also.splice(n, 1); keep(); boardAgain(); }
  if (b.id === 'addAnswer') newAnswer();
  if (b.id === 'cut') twice(b, `cut${open}`, () => { L().splice(L().indexOf(now()), 1); open = ''; moved('.item', 'id', items); later(); });
  if (b.id === 'add') { const x = W() ? { id: uid(), hint: '', text: '' } : { id: uid(), q: '', answers: '' }; L().push(x); toggle(x.id); if (rows) { rows = [1, 2, 3].map(() => ({ id: uid(), text: '', also: [] })); boardAgain(); } later(); document.querySelector('.edit [data-k]').focus(); }
  if (b.id === 'more') { more = !more; b.setAttribute('aria-expanded', String(more)); $('details').hidden = !more; if (more) play($('details'), [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }]); }
  if (b.id === 'use') { save(); net.set('active', id); }
  if (b.id === 'copy' || b.id === 'fresh') {
    save(); const k = `p${uid()}`, src = readDeck(d), copy = b.id === 'copy';
    // New ids, so the copy keeps its own scores.
    decks[k] = { name: copy ? `${src.name} copy` : 'New party', title: copy ? src.title : 'Game Night', teams: src.teams, at: Date.now(), puzzles: copy ? src.puzzles.map((p) => Object.assign({}, p, { id: uid() })) : [], questions: copy ? src.questions.map((q) => Object.assign({}, q, { id: uid() })) : [] };
    id = k; d = readDeck(decks[k]); open = ''; more = true; moved('.party', 'party', draw); save(); $('name').select();
  }
  if (b.id === 'del') twice(b, 'del', () => { clearTimeout(timer); timer = 0; net.remove(`decks/${id}`); delete decks[id]; more = false; pick(active in decks ? active : order()[0][0]); $('saved').textContent = 'Deleted'; });
});

/* ---------- the two games to pick from ---------- */
$('pickWheel').insertAdjacentHTML('beforeend', `<div class="art"><div class="wheel">${wheelSVG()}</div></div>`);
$('pickFeud').insertAdjacentHTML('beforeend', `<div class="art">${[[0, 0], [1, 1], [0, 3], [1, 2]].map(([t, n]) => `<span class="t${t}">${face(t, n)}</span>`).join('')}</div>`);
$('pickWheel').querySelector('b').textContent = NAMES.wheel; $('pickFeud').querySelector('b').textContent = NAMES.feud;
all('.both').forEach((e) => { e.innerHTML = `${WEDGES[0].f}<span class="t0">${face(0, 1)}</span>Shared by ${NAMES.wheel} and ${NAMES.feud}`; });
document.body.dataset.theme = game; if (rehearsal) $('saved').textContent = 'Rehearsal';

goOutside(`${NAMES.wheel} and ${NAMES.feud}`); watchConnection(net);
function start() {
  if (!user || decks === null || active === null) return; const first = $('page').hidden; $('page').hidden = false;
  if (!Object.keys(decks).length) { decks = starters(); active = 'start1'; net.set('decks', decks); net.set('active', active); }
  if (!d) pick(active in decks ? active : order()[0][0]); else if (!decks[id]) decks[id] = d;
  if (first) { enter(); flourish(game); }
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
