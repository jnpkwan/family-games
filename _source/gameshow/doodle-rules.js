// Easel (doodle in the code): what the big screen and the phones both need to know. How a drawing travels, how it's painted, and which guesses are right.
import { requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { norm, lev } from './common.js';
import { WORDS } from './doodle-words.js';
export { WORDS };

/* ---------- the drawing, as text ---------- */
// The paper is 1024 by 1024. Drawn on a phone held sideways it's wide: 256 more on the left and on the right, so what was already there stays where it is. "<" makes it wide
// and ">" square again. A line starts with "!", its color, its thickness and where it begins; after that every two letters are one small step.
// "(" takes the last line away and ")" clears the paper. It goes up in pieces of 80 letters, under ans/ink-<round>, a few times a second.
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', V = Object.fromEntries([...A].map((c, i) => [c, i]));
export const SIDE = 1024, COLORS = ['#1D1D1F', '#E5342B', '#F58A1F', '#F7C61E', '#2FA84F', '#2478D8', '#8A3FC7', '#F27BB0', '#8B5A33', '#FFFFFF'], WIDTHS = [8, 22, 60], RUBBER = 9;
export const WIDE = 1.5, MORE = 256;
// Where something on the paper is, from 0 (left) to 1 (right), and the other way round.
export const across = (x, wide) => (wide ? (x + MORE) / (SIDE * WIDE) : x / SIDE), along = (f, wide) => (wide ? f * SIDE * WIDE - MORE : f * SIDE);
export const isWide = (text) => text.lastIndexOf('<') > text.lastIndexOf('>');
// How a drawing lies on a canvas of w by h: k = the size of one step, x and y = where its corner is. It's always in the middle.
export const lay = (w, h, wide) => { const k = Math.min(h / SIDE, w / (wide ? SIDE * WIDE : SIDE)); return { k, x: (w - SIDE * k) / 2, y: (h - SIDE * k) / 2 }; };
export const inkAt = (key) => `ink-${key}`, PIECE = 80;
// One artist for every three players (each and artists, in gameshow/content.js). From six players up that's several, who draw the same word at the same time: st.crew = who, st.all = they all have a pencil. (In Pass the pencil
// there's a crew too, but only st.turn draws.) Every one of them has a paper of their own, called d-3-0, d-3-1…, and with one artist it's just d-3.
export const artistsFor = (n, D) => Math.max(1, Math.min(D.artists, Math.floor(n / D.each)));
// The rounds that takes: everybody draws the same number of times where it can. 0 = one artist, so the usual count.
export const roundsFor = (n, D) => { const k = artistsFor(n, D), r = Math.ceil(n / k); return k < 2 ? 0 : r < D.fewest && k <= 4 ? r * 2 : Math.max(D.fewest, r); };
// Who draws together. Everybody draws equally often, and the groups change: whoever has drawn together before, or has only just drawn, is kept apart where that's possible.
// up = who's here, k = how many draw, times = how often each has drawn, past = the groups so far, the last one at the end. With the same input it always says the same, so "Drawing next" is right.
export function nextCrew({ up, k, times = {}, past = [], seed = '' }) {
  let s = [...`${seed}${up.length}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = (p) => times[p] || 0, pair = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`), met = {}, last = past[past.length - 1] || [], P = [...up].sort();
  past.forEach((c) => c.forEach((a, i) => c.slice(i + 1).forEach((b) => { met[pair(a, b)] = (met[pair(a, b)] || 0) + 1; })));
  const tiers = [...new Set(P.map(n))].sort((a, b) => a - b).map((x) => P.filter((p) => n(p) === x)), mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let best = null, least = Infinity;
  for (let t = 0; t < 300 && least > 0; t++) { // it looks at the whole turn ahead, or the last ones left over would always be the same
    const L = tiers.flatMap(mix), first = L.slice(0, k); let cost = first.filter((p) => last.includes(p)).length * 6;
    for (let i = 0; i + k <= L.length; i += k) L.slice(i, i + k).forEach((a, x, C) => C.slice(x + 1).forEach((b) => { cost += (met[pair(a, b)] || 0) ** 2; }));
    if (cost < least) { least = cost; best = first; }
  }
  return best || P.slice(0, k);
}
/** times, once the ones in crew have had their turn. Somebody who came in late doesn't have to catch up. */
export function countTurn(times, crew, up) { const rest = up.filter((p) => !crew.includes(p)).map((p) => times[p] || 0), low = rest.length ? Math.min(...rest) - 1 : 0; return Object.assign({}, times, Object.fromEntries(crew.map((p) => [p, Math.max(times[p] || 0, low) + 1]))); }
const NUMBERS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
export const introLine = (n, D) => { const k = artistsFor(n, D); return k > 1 ? D.many.replace('#', NUMBERS[k]) : D.line; };
export const sheets = (st) => (st.all ? Object.values(st.crew || {}).map((p, i) => ({ p, i, key: `${st.key}-${i}` })) : [{ p: st.turn, i: 0, key: st.key }]);
export const draws = (st, me) => (st.all ? Object.values(st.crew || {}).includes(me) : st.turn === me);
// "Every artist" instead of "the artist", in what a twist says.
export const plural = (t) => t.replace('The artist can’t', 'The artists can’t').replace(/The artist(?!s)/g, 'Every artist').replace(/the artist/g, 'an artist').replace('The drawing never stops', 'The drawings never stop');
const at = (n) => A[(n & 4095) >> 6] + A[n & 63], from = (a, b) => { const n = (V[a] << 6) + V[b]; return n > 2047 ? n - 4096 : n; }, cap = (n, more = 0) => Math.max(-more, Math.min(SIDE - 1 + more, Math.round(n)));
// Turns a moving finger into text.
export function makePen() {
  let x = 0, y = 0, more = 0;
  return {
    wide(on) { more = on ? MORE : 0; },
    down(c, w, px, py) { x = cap(px, more); y = cap(py); return `!${A[c]}${A[w]}${at(x)}${at(y)}`; },
    to(px, py) {
      const tx = cap(px, more), ty = cap(py), n = Math.ceil(Math.max(Math.abs(tx - x), Math.abs(ty - y)) / 31); let s = '';
      for (let i = n; i > 0; i--) { const dx = Math.round((tx - x) / i), dy = Math.round((ty - y) / i); x += dx; y += dy; s += A[dx + 32] + A[dy + 32]; }
      return s;
    }
  };
}
export const pieces = (s) => s.match(new RegExp(`[^]{1,${PIECE}}`, 'g')) || [];
// The pieces of this turn, in order. tk = the turn's ticket, so what's left of an earlier drawing never shows.
export const inkText = (v, tk) => Object.keys(v || {}).sort().filter((k) => v[k] && v[k].tk === tk).map((k) => String(v[k].text || '')).join('');

/* ---------- the paper ---------- */
// Paints a drawing on a canvas and keeps it sharp at any size. add() takes text as it comes, and lets it flow out instead of appearing in jumps, unless now is set.
// drawn(what, line, x, y) follows along: 'down' and 'to' as a line grows, 'undo' and 'clear'. turned(wide) hears about it when the paper gets another shape. It stays quiet about what's painted at once.
const FADE = 6000; // Vanishing ink: milliseconds a line lasts
export function makePaper(canvas, { blind, drawn = () => {}, turned = () => {} } = {}) {
  const g = canvas.getContext('2d'), base = document.createElement('canvas'), b = base.getContext('2d');
  let lines = [], wait = '', baked = 0, dirty = true, had = '', raf = 0, fades = false, wide = false, at0 = lay(1, 1); // fades = Vanishing ink
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const shape = (on) => { if (wide === on) return; wide = on; turned(on); size(); baked = -1; dirty = true; };
  const stroke = (c, l) => {
    const { k, x: X, y: Y } = at0, p = l.p.map((v, i) => v + (i % 2 ? Y : X) / k); c.strokeStyle = c.fillStyle = COLORS[l.c] || COLORS[0]; c.lineWidth = (WIDTHS[l.w] || WIDTHS[0]) * k; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    if (p.length < 4) { c.arc(p[0] * k, p[1] * k, c.lineWidth / 2, 0, 7); c.fill(); return; }
    c.moveTo(p[0] * k, p[1] * k); for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i] * k, p[i + 1] * k, (p[i] + p[i + 2]) / 2 * k, (p[i + 1] + p[i + 3]) / 2 * k);
    c.lineTo(p[p.length - 2] * k, p[p.length - 1] * k); c.stroke();
  };
  // One sign off the front, or false when the rest of it hasn't arrived yet.
  const bite = (quiet) => {
    const c = wait[0], n = c === '!' ? 7 : '()<>'.includes(c) ? 1 : 2; if (wait.length < n) return false; const s = wait.slice(0, n); wait = wait.slice(n); dirty = true;
    if (c === '<' || c === '>') { shape(c === '<'); return true; }
    if (c === '!') lines.push({ c: V[s[1]] || 0, w: V[s[2]] || 0, p: [from(s[3], s[4]), from(s[5], s[6])] });
    else if (c === '(') { lines.pop(); baked = -1; } else if (c === ')') { lines = []; baked = -1; }
    else { const l = lines[lines.length - 1]; if (l) { const q = l.p.length; l.p.push(l.p[q - 2] + (V[s[0]] || 0) - 32, l.p[q - 1] + (V[s[1]] || 0) - 32); } }
    if (lines.length) lines[lines.length - 1].z = performance.now();
    if (!quiet) { const l = lines[lines.length - 1]; if (c === '(' || c === ')') drawn(c === '(' ? 'undo' : 'clear'); else if (l) drawn(c === '!' ? 'down' : 'to', l, l.p[l.p.length - 2], l.p[l.p.length - 1]); }
    return true;
  };
  function paint() {
    dirty = false; const { width: w, height: h } = canvas; if (!w) return;
    if (fades) {
      const now = performance.now(); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      lines.forEach((l) => { const a = Math.min(1, (FADE - now + l.z) / 1500); if (a <= 0) return; dirty = true; g.globalAlpha = a; stroke(g, l); g.globalAlpha = 1; }); return;
    }
    if (baked < 0 || base.width !== w || base.height !== h) { base.width = w; base.height = h; b.fillStyle = '#fff'; b.fillRect(0, 0, w, h); baked = 0; }
    while (baked < lines.length - 1) stroke(b, lines[baked++]); // finished lines are painted once
    g.drawImage(base, 0, 0); if (lines.length && !blind) stroke(g, lines[lines.length - 1]); if (blind) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
  }
  const loop = () => { raf = 0; if (!canvas.isConnected) return; if (wait) { const n = calm ? 1e9 : Math.max(2, Math.ceil(wait.length / 2 / 14)); for (let i = 0; i < n && wait; i++) if (!bite()) break; } if (dirty) paint(); if (wait.length > 1 || (fades && dirty)) raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
  function size() {
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w || !h) return; at0 = lay(w, h, wide);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; baked = -1; paint(); }
  }
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  return {
    add(s, now) { wait += s; if (now) { while (wait && bite(true)); } go(); },
    // Everything so far. Only what's new is added; if the start is different it's another drawing, and it begins again.
    all(s, now) { if (s === had) return; if (!s.startsWith(had)) { shape(false); lines = []; wait = ''; baked = -1; dirty = true; had = ''; } const more = s.slice(had.length); had = s; this.add(more, now); },
    // on = every line is gone a few seconds after it was drawn. Off brings them all back.
    fade(on) { if (fades === !!on) return; fades = !!on; baked = -1; dirty = true; go(); },
    // wide(on) changes the shape, wide() asks for it.
    wide(on) { if (on !== undefined) { shape(on); go(); } return wide; },
    count: () => lines.length, stop: () => { ro.disconnect(); cancelAnimationFrame(raf); }
  };
}

/* ---------- guesses ---------- */
const flat = (t) => norm(t).replace(/ /g, '');
// Puts what somebody typed on the blanks. mask = the word as everybody sees it, with "_" for every letter nobody knows yet. A letter that's already there can be typed or
// left out, and a space goes on to the next word. at[i] = what stands in place i, more = letters there's no room for, next = the blank that's up (-1 = none left),
// text = the whole guess, with the letters that were already there.
export function onBlanks(mask, typed) {
  const M = [...mask], at = M.map((c) => (c === '_' ? '' : c)); let i = 0, more = '';
  for (const c of String(typed).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()) {
    if (c === ' ') { const n = M.indexOf(' ', i); if (i && M[i - 1] !== ' ' && n >= 0) i = n + 1; continue; }
    if (!/[A-Z0-9]/.test(c)) continue;
    let j = i; while (j < M.length && M[j] !== '_' && M[j] !== c) j++;
    if (j === M.length || more) { more += c; continue; } at[j] = c; i = j + 1;
  }
  const full = at.every(Boolean), next = M.findIndex((c, j) => j >= i && c === '_');
  return { at, more, full, next: more ? -1 : next, text: ((full ? at : at.slice(0, i)).join('').trim() + more).toLowerCase() };
}
// Letter for letter one of the answers.
export const spotOn = (text, word) => !!flat(text) && [word.text, ...word.also].some((a) => flat(a) === flat(text));
// The same word in another form: "swim" for Swimming, "raining" for Rain, "babies" for Baby.
const VOWEL = /[aeiouy]/, forms = (w) => {
  const F = [w]; if (w.length > 4 && /ies?$/.test(w)) F.push(w.replace(/ies?$/, 'y')); /* norm has taken the s off already */ const b = w.slice(0, -3); if (w.length > 5 && w !== 'ghosting' && w.endsWith('ing') && VOWEL.test(b)) F.push(b, `${b}e`, ...(b[b.length - 1] === b[b.length - 2] ? [b.slice(0, -1)] : [])); return F;
};
const sameWord = (a, b) => { const A = a.split(' '), B = b.split(' '); return A.length === B.length && A.every((x, i) => { const F = forms(x); return forms(B[i]).some((y) => F.includes(y)); }); };
// 2 = that's it, 1 = close, 0 = no. Small typos in long words are fine, but a house is not a horse.
export function judgeGuess(text, word) {
  const g = norm(text), gf = flat(text), said = g.split(' '); if (!gf) return 0; let close = 0;
  for (const a of [word.text, ...word.also]) {
    const w = norm(a), f = flat(a), d = lev(gf, f), ws = w.split(' '); if (d <= (f.length >= 10 ? 2 : f.length >= 7 ? 1 : 0) || sameWord(g, w)) return 2;
    if (said.length <= ws.length + 2 && ws.every((x) => said.includes(x))) return 2; // "a big cat"
    if ((f.length >= 4 && d === 1) || (f.length >= 7 && d === 2) || (ws.length > 1 && ws.some((x) => x.length > 3 && said.includes(x)))) close = 1;
  }
  return close;
}
// What a right guess pays: the most at once, less as the clock runs. gone and limit in milliseconds.
export const guessPays = (gone, limit, D) => Math.round((D.best - (D.best - D.least) * Math.max(0, Math.min(1, gone / limit))) / 10) * 10;
export const artistPays = (n, of, D) => (n && of ? Math.round(D.artist * n / of / 10) * 10 : 0);

/* ---------- the gallery ---------- */
// After the last drawing they all hang on one wall (doodle-wall.js), and everybody votes for the funniest on their phone (doodle-vote.js).
// What hangs there is in meta.log, one note per round: t = the word, a = who drew it, tk = its ticket, all = everybody in a had a paper of their own. The lines are still where they were, under ans/ink-<round>.
export const WALL = 'e-doodle';
export const hung = (log) => Object.keys(log || {}).filter((k) => k.startsWith('d-') && log[k] && log[k].tk && log[k].t).sort((a, b) => a.slice(2) - b.slice(2)).flatMap((k) => { const d = log[k], a = Object.values(d.a || {}); return d.all ? a.map((p, i) => ({ k: `${k}-${i}`, word: d.t, tk: d.tk, by: [p] })) : [{ k, word: d.t, tk: d.tk, by: a }]; });
// d-3-1 comes after d-3-0 and before d-10.
export const inOrder = (a, b) => { const [x, y] = [a, b].map((k) => k.split('-').slice(1).map(Number)); return x[0] - y[0] || (x[1] || 0) - (y[1] || 0); };
// The votes land on the pictures one by one, and then the winner comes off the wall. countGap = the time between two votes, countMs = until the winner.
export const countGap = (n) => Math.min(520, 5200 / n), countMs = (n) => (n ? 1500 + n * countGap(n) + 900 : 0);
// The lines that are left once everything was undone, erased and cleared: { c: color, w: thickness, p: [x, y, x, y…] }.
export function linesOf(text) {
  let L = [], i = 0; const n = (a) => V[a] || 0;
  while (i < text.length) {
    const c = text[i]; if (c === '<' || c === '>') { i++; continue; } if (c === '(') { L.pop(); i++; continue; } if (c === ')') { L = []; i++; continue; }
    if (c === '!') { if (i + 7 > text.length) break; L.push({ c: n(text[i + 1]), w: n(text[i + 2]), p: [from(text[i + 3], text[i + 4]), from(text[i + 5], text[i + 6])] }); i += 7; continue; }
    if (i + 2 > text.length) break; const l = L[L.length - 1]; if (l) { const q = l.p.length; l.p.push(l.p[q - 2] + n(text[i]) - 32, l.p[q - 1] + n(text[i + 1]) - 32); } i += 2;
  }
  return L;
}
