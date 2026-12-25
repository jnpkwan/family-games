// Shared by the projector, the phones and the edit page: the run of show, scoring, and how answers are matched.
export const G = window.SHOW;
/* global GAME_NAMES */
export const NAMES = typeof GAME_NAMES === 'undefined' ? {} : GAME_NAMES; // from _source/names.json, put in by the build
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fmt = (n) => (+n || 0).toLocaleString('en-US');

/* ---------- parties ---------- */
// A party is { name, title, teams, puzzles: [{ id, hint, text }], questions: [{ id, q, answers }] }. answers is plain text, one line per answer.
export const uid = () => Math.random().toString(36).slice(2, 9);
const list = (v) => (Array.isArray(v) ? v : Object.values(v || {})).filter(Boolean); // the database hands lists back as objects when there's a gap
export const LONGEST = 14; // letters in one word that still fit the big screen
export function readBoard(answers) {
  return String(answers || '').split('\n').map((l) => l.split(',').map((t) => t.trim()).filter(Boolean)).filter((l) => l.length).map(([text, ...also]) => ({ text, also }));
}
// What's wrong with a puzzle or a question, in words, or '' when it's ready to play.
export const puzzleIssue = (p) => { const t = String(p.text || '').trim(); return !/[a-z]/i.test(t) ? 'Add the answer' : t.split(/\s+/).some((w) => w.length > LONGEST) ? `One word is over ${LONGEST} letters` : t.length > 60 ? 'Too long: keep it under 60 letters' : ''; };
export const questionIssue = (q) => { const n = readBoard(q.answers).length; return !String(q.q || '').trim() ? 'Add the question' : n < 3 ? 'Add at least 3 answers' : ''; };
export const TEAMS0 = [{ name: 'Team 1', icon: '🥭' }, { name: 'Team 2', icon: '🍉' }];
export function readDeck(d) {
  const x = d || {}, t = list(x.teams);
  return { name: x.name || 'Party', title: x.title || x.name || 'Game Night', teams: [0, 1].map((i) => ({ name: (t[i] || {}).name || TEAMS0[i].name, icon: (t[i] || {}).icon || TEAMS0[i].icon })), puzzles: list(x.puzzles), questions: list(x.questions) };
}
export const starters = () => Object.fromEntries((window.STARTERS || []).map((s, i) => [`start${i + 1}`, { name: s.name, title: s.title, teams: s.teams, at: i + 1, puzzles: s.puzzles.map(([hint, text]) => ({ id: uid(), hint, text })), questions: s.questions.map(([q, answers]) => ({ id: uid(), q, answers })) }]));

// The whole night as a list of steps, from the party that's switched on. Each round is known by its own id, so editing never mixes up scores.
// With a game, only that game's steps: each game has its own card on the home page, and opens on its own.
export function buildSteps(deck, game) {
  const s = [{ type: 'lobby', key: 'lobby', game }, { type: 'board', key: 'now' }];
  const P = deck.puzzles.filter((p) => !puzzleIssue(p)), Q = deck.questions.filter((q) => !questionIssue(q));
  s.push({ type: 'intro', key: 'i-wheel', game: 'wheel' });
  P.forEach((p, i) => s.push({ type: 'wheel', key: `w-${p.id}`, n: i + 1, of: P.length, game: 'wheel', p }));
  s.push({ type: 'board', key: 'b-wheel', game: 'wheel' });
  s.push({ type: 'intro', key: 'i-feud', game: 'feud' }, { type: 'teams', key: 'teams', game: 'feud' });
  Q.forEach((q, i) => s.push({ type: 'feud', key: `f-${q.id}`, n: i + 1, of: Q.length, game: 'feud', q }));
  s.push({ type: 'board', key: 'b-feud', game: 'feud' }, { type: 'final', key: 'final' });
  return game ? s.filter((x) => !x.game || x.game === game) : s;
}
export const themeOf = (s) => (s.type !== 'board' && s.game) || 'home';
export const FINALE = 7600; // how long the finale holds the winner back. Phones wait too

/* ---------- scores ---------- */
export function ranking(players, points) {
  const tot = {};
  Object.values(points || {}).forEach((by) => Object.entries(by || {}).forEach(([pid, v]) => { tot[pid] = (tot[pid] || 0) + (+v || 0); }));
  const rows = Object.entries(players || {}).filter(([, p]) => p && p.name).map(([pid, p]) => ({ pid, p, score: tot[pid] || 0 })).sort((a, b) => b.score - a.score || (a.p.at || 0) - (b.p.at || 0));
  rows.forEach((r, i) => { r.place = i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1; });
  return rows;
}

/* ---------- the wheel game ---------- */
// The twelve round fruits. A spin lands on one of them.
export const WEDGES = [
  { f: '🍎', v: 300, c: '#E5484D' }, { f: '🍊', v: 200, c: '#FFB24D', ink: '#1D1D1F' }, { f: '🥥', bonk: true, c: '#2A2430' }, { f: '🍇', v: 250, c: '#7C5CDB' },
  { f: '🍈', v: 400, c: '#A9DDA0', ink: '#1D1D1F' }, { f: '🍒', v: 300, twice: true, c: '#C2275F' }, { f: '🍐', v: 150, c: '#D8E27A', ink: '#1D1D1F' }, { f: '🍑', v: 350, c: '#FF9C84', ink: '#1D1D1F' },
  { f: '🍋', sour: true, c: '#FFDF6B', ink: '#1D1D1F' }, { f: '🍉', v: 500, c: '#1E8F62' }, { f: '🥝', v: 250, c: '#C9A679', ink: '#1D1D1F' }, { f: '🍏', v: 800, c: '#46B85A', ink: '#1D1D1F' }];
export const wedgeTag = (w) => (w.bonk ? 'BONK' : w.sour ? 'SOUR' : w.twice ? '2×300' : String(w.v));
export const VOWELS = 'AEIOU';
export const hide = (text, used = '') => text.toUpperCase().replace(/[A-Z]/g, (c) => (used.includes(c) ? c : '_'));
// The wheel, drawn once. Wedge 0 starts at the top, under the pointer.
export function wheelSVG() {
  const P = (r, d) => [Math.sin(d * Math.PI / 180) * r, -Math.cos(d * Math.PI / 180) * r].map((v) => v.toFixed(2)).join(' ');
  const id = `w${uid()}`;
  return `<svg viewBox="-101 -101 202 202" aria-hidden="true"><defs><radialGradient id="${id}" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient></defs>${WEDGES.map((w, i) => `<path d="M0 0L${P(100, i * 30 - 15)}A100 100 0 0 1 ${P(100, i * 30 + 15)}Z" fill="${w.c}" stroke="#fff" stroke-opacity=".34" stroke-width=".7"/>`).join('')}<circle r="100" fill="url(#${id})"/>${WEDGES.map((w, i) => `<g transform="rotate(${i * 30})"><text y="-72" font-size="20" text-anchor="middle">${w.f}</text><text y="-53" font-size="${wedgeTag(w).length > 3 ? 9.5 : 12}" class="wv" text-anchor="middle" fill="${w.ink || '#fff'}">${wedgeTag(w)}</text></g>`).join('')}<circle r="99.2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/><circle r="22" fill="#fff"/><text y="8" font-size="22" text-anchor="middle">🍃</text></svg>`;
}
const bare = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/&/g, 'AND').replace(/[^A-Z0-9]/g, '');
// A typo or two in a long answer is forgiven.
export const solves = (guess, text) => { const a = bare(guess), b = bare(text); return !!a && lev(a, b) <= (b.length >= 16 ? 2 : b.length >= 8 ? 1 : 0); };

/* ---------- the answers game: which answers count as the same ---------- */
export function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return p[b.length];
}
const SMALL = new Set('a an the to of in on at for and or my your our their his her some is are it its i we you they be ang ng sa mga na ay si ni yung ung'.split(' '));
export function norm(t) {
  const w = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const k = w.filter((x) => !SMALL.has(x)), one = (x) => (x.length > 3 && /[^s]s$/.test(x) ? x.slice(0, -1) : x);
  return (k.length ? k : w).map(one).join(' ').slice(0, 60);
}
const near = (a, b) => a === b || (Math.min(a.length, b.length) >= 5 && lev(a, b) <= (Math.min(a.length, b.length) >= 9 ? 2 : 1));
// The slot a typed answer belongs to, or -1. An exact match beats a close one, and a close one beats a shared word.
export function match(text, slots) {
  const g = norm(text); if (!g) return -1;
  const gw = g.split(' '); let best = -1, top = 0;
  slots.forEach((s, i) => (s.also || []).concat(s.text).map(norm).filter(Boolean).forEach((a) => {
    const aw = a.split(' '), has = (small, big) => small.every((x) => big.some((y) => near(x, y)));
    const v = a === g ? 4 : near(a, g) ? 3 : has(aw, gw) ? 2 : has(gw, aw) && gw.some((x) => x.length >= 4) ? 1 : 0;
    if (v > top) { top = v; best = i; }
  }));
  return best;
}
// The board for one question, best answer first.
export const boardFor = (q) => readBoard(q.answers).slice(0, G.feud.points.length).map((a, i) => Object.assign(a, { pts: G.feud.points[i] }));

// Springs, for animations started from code. Older browsers can't read linear() and would throw, so they get a plain curve.
const can = (v, or) => (window.CSS && CSS.supports && CSS.supports('transition-timing-function', v) ? v : or);
export const SETTLE = can('linear(0,.034,.114,.22,.334,.446,.55,.642,.722,.789,.843,.887,.921,.947,.967,.981,.991,.998,1.002,1.004,1.006,1.006,1.006,1.006,1.005,1.004,1.004,1.003,1)', 'cubic-bezier(.22,1,.36,1)');
export const POP = can('linear(0,.049,.167,.319,.479,.629,.76,.867,.947,1.004,1.041,1.06,1.068,1.066,1.059,1.049,1.039,1.028,1.019,1.011,1.005,1.001,.998,.996,.995,.995,.996,.996,1)', 'cubic-bezier(.3,1.4,.5,1)');

/* ---------- little helpers for every page ---------- */
// Keep the screen on during the game (browsers want a tap first, and drop it when the tab is hidden).
export function keepAwake() {
  let lock = null, busy = false;
  const ask = async () => {
    if (busy || !navigator.wakeLock || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
    busy = true; try { lock = await navigator.wakeLock.request('screen'); } catch { /* low battery or unsupported */ } busy = false;
  };
  document.addEventListener('click', ask); document.addEventListener('visibilitychange', ask);
}
export function watchConnection(net) {
  const el = document.createElement('div'); el.className = 'offline'; el.hidden = true; el.setAttribute('role', 'status'); el.textContent = 'No connection. Check the Wi-Fi…'; document.body.appendChild(el);
  let t = 0; net.onConn((ok) => { clearTimeout(t); if (ok) el.hidden = true; else t = setTimeout(() => { el.hidden = false; }, 4000); });
}
