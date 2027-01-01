// The practice round: before the first round of a game, everybody tries it on their own phone. It counts for nothing, so nobody's first go costs them points.
// Most games are tried by oneself: the phone plays a tiny round of the real game that nobody else sees, on the very same screens. That's this file.
// Tide, Shove and Snatch are tried together, as a short battle (battle-try.js). Ruse and Simmer already teach themselves before they start.
// It never runs into the real game by itself. After a go, a player says "I'm ready" or practices again, and round one starts when everybody who's here is ready, or when the host presses Start.
// The big screen says what to do and who is ready (host.js). What it says is in gameshow/content.js, under practice.
import { setTimeout, clearTimeout } from './pause.js';
import { urge, urgent } from './urge.js';
import { G, ART, DIAMOND, WEDGES, hide, solves, match } from './common.js';
import { PLACE, pairOf, seen } from './differ-rules.js';
import { leastSeen } from './seen.js';
import { WORLDS6, foundIn, freshSeed } from './seek-rules.js';
import { SPOTS } from './seek-spots.js';
import { WORDS } from './doodle-rules.js';
import { KEY, offBy, raced } from './quick-rules.js';
import { GOAL } from './shade-rules.js';
import { SHAPES, FREE, cardsFor, plain, isCall } from './bingo-rules.js';

const id = () => Math.random().toString(36).slice(2, 9), any = (n) => Math.floor(Math.random() * n);
const LONG = 36e5; // nobody has to hurry
export const PRACTICE = { tiles: 3, finds: 2 }; // how much of Shade and Echo there is to it
const PUZZLE = { hint: 'Something people sing', text: 'HAPPY BIRTHDAY' }, SPIN = 1, SHOUT = { hint: 'Something you shout at a party', text: 'LET’S EAT' }; // Carat's puzzle, the gem the wheel stops at, and Glint's puzzle
const FRUIT = { q: 'Name a fruit', slots: [['Mango', 'mangga'], ['Banana', 'saging'], ['Apple', 'mansanas'], ['Orange', 'dalandan', 'ponkan'], ['Grapes', 'ubas'], ['Watermelon', 'pakwan'], ['Pineapple', 'pinya']].map(([text, ...also]) => ({ text, also })) };

/* ---------- the big screen's part ---------- */
export const tries = (game) => !!(G.practice.on && (G.practice.games.includes(game) || G.practice.seconds[game]));
export const tryKey = (game) => (G.practice.seconds[game] ? `${KEY[game]}-try` : `y-${game}`), isTry = (key) => /^y-|^[a-z]-try$/.test(String(key));
// Echo and Seek need a picture. It's one that isn't in this game's own rounds, so the practice gives nothing away, and the one the fewest people here have seen (saw, from seen.js).
export function pictureFor(game, rounds, saw) {
  const used = rounds.map((r) => (r.r || {})[game === 'differ' ? 's' : 'w']);
  if (game === 'differ') { const L = PLACE.filter((_, i) => !used.includes(i)), r = { s: Math.max(0, PLACE.indexOf(leastSeen(L, saw)[0])), seed: any(1e9), lv: 'easy' }; pairOf(r); return r; }
  if (game === 'seek') { const L = WORLDS6.filter((w) => !used.includes(w)), w = leastSeen(L, saw)[0] || WORLDS6[0]; return { w, seed: freshSeed(w, any(SPOTS[w].length), rounds.flatMap((r) => (r.r || {}).q || []), new Map(), '', 'most').seed }; }
  return undefined;
}

/* ---------- the phone's part ---------- */
// P.show() = the state here has changed, draw it. P.tell(how) = what the room should know: '1' = this player has had a go, 'ready' or 'skip' = they're ready, '' = they're practicing again. P.waiting() = who we're waiting for.
const WORDS24 = 'Apple Bread Chair Cloud Dance Eagle Fish Guitar Honey Island Jacket Kite Lamp Moon Nurse Onion Piano Queen Rain Spoon Tiger Uncle Whale'.split(' ');
export function makePractice(P) {
  let T = null, room = null, at = 0, wait = 0, end = null;
  const on = (raw) => !!raw && /^y-/.test(String(raw.key));
  // What this phone plays right now: a state like the room's own, but made up here. null = there's no practice on.
  function follow(raw) {
    if (!on(raw)) { if (T) { clearTimeout(wait); T = room = null; } return null; }
    if (!T || room.at !== raw.at) { room = raw; begin(); } room = raw; return T;
  }
  function begin() {
    clearTimeout(wait); end = null; at = Math.max(at + 1, P.now()); const g = room.game;
    const make = {
      wheel: () => ({ key: 'w-try', phase: 'spin', turn: P.me, sp: 1, no: 1, used: '', tries: {}, wedge: -1, hint: PUZZLE.hint, mask: hide(PUZZLE.text) }),
      feud: () => ({ key: 'f-try', phase: 'play', turn: P.me, team: P.team() || 0, q: FRUIT.q, slots: FRUIT.slots.length, open: {}, x: 0, bank: 0 }),
      tempo: () => ({ key: 't-try', phase: 'clock', r: { s: 5 } }),
      shade: () => ({ key: 'h-try', phase: 'race', r: { seed: any(1e9) }, goal: PRACTICE.tiles }),
      doodle: () => ({ key: 'd-try', phase: 'draw', turn: P.me, w: Math.max(0, WORDS.findIndex((w) => w.text === 'Sun')) }),
      bingo: flowers,
      toss: () => ({ key: 'o-try', phase: 'toss', hint: SHOUT.hint, mask: hide(SHOUT.text), no: 1, tries: {} }),
      differ: () => ({ key: 'x-try', phase: 'look', r: room.r, lv: 'easy', need: PRACTICE.finds }),
      seek: () => ({ key: 'k-try', phase: 'look', r: room.r, lv: 'easy', n: 0 })
    }[g];
    const calm = ['tempo', 'shade', 'differ'].includes(g) ? 2500 : 0; // they have just read on the big screen what to do, so three, two, one comes a bit later
    T = Object.assign({ try: 1, game: g, run: room.run, at, t0: P.now() + calm, tk: id(), limit: LONG, alone: room.alone }, make()); if (g === 'toss') drip();
    if (g === 'tempo') soon(calm + (G.tempo.leadSeconds + T.r.s + G.tempo.lateSeconds) * 1000 + 300, () => T.phase === 'clock' && over('⏱️', 'You didn’t tap', `Count to ${T.r.s} in your head, then tap.`));
  }
  // The letters come by themselves, all but the last two.
  function drip() { soon(1900, () => { const at = [...T.mask].map((c, i) => (c === '_' ? i : -1)).filter((i) => i >= 0); if (T.phase !== 'toss' || at.length < 3) return; const i = at[any(at.length)]; put({ mask: T.mask.slice(0, i) + SHOUT.text[i] + T.mask.slice(i + 1), no: T.no + 1 }); drip(); }); }
  // A card of Petal where the middle row is there for the taking: three numbers to tap and the butterfly in the middle. Then three flowers come up. Two of them are on the card, and one of those fills the row.
  function flowers() {
    const st = { key: 'n-try', phase: 'drum', r: { k: 'line', seed: any(1e9) }, cards: [P.me], picks: { [P.me]: 0 }, wins: [], balls: [], open: 0 }, card = cardsFor(st, P.me)[0], row = SHAPES.line.ways[2].filter((i) => i !== FREE).map((i) => card[i]);
    const free = [row[0], row[1], row[3]], up = [card[1 + any(3)], row[2]];
    if (room.pk) { // with a pack there are words on the flowers, and one clue instead of three numbers
      const a = Array(75).fill(''), L = WORDS24.slice().sort(() => Math.random() - .5); card.forEach((n) => { if (n) a[n - 1] = n === row[2] ? 'Green' : L.pop(); });
      return Object.assign(st, { a, q: [['Clue', 'The color of grass']], balls: [...free, row[2]], open: 3, limit: 0 });
    }
    const other = plain.filter((n) => !card.includes(n)); return Object.assign(st, { balls: [...free, up[0], other[any(other.length)], up[1]], open: 3, limit: 0 });
  }
  const put = (x) => { T = Object.assign({}, T, x); P.show(); }, soon = (ms, f) => { clearTimeout(wait); wait = setTimeout(() => { if (T) f(); }, ms); };
  // That's it. e = the picture, h = how it went, p = what it means in the real game.
  function over(e, h, p, ms = 0) { const go = () => { end = { e, h, p }; put({ phase: 'over' }); P.tell('1'); }; if (ms) soon(ms, go); else go(); }

  // Somebody who knows the game. The room doesn't wait for them, and nobody else loses their practice.
  function skip() { if (!T || T.phase === 'over') return; clearTimeout(wait); end = { set: 1 }; put({ phase: 'over' }); P.tell('skip'); }

  // What this player did, the same thing the room would have been sent.
  function took(v) {
    if (!T || T.phase === 'over') return; const W = G.wheel, off = T.game === 'tempo' ? offBy(v.text, T) : 0;
    const F = {
      wheel: () => {
        if (v.solve) return solves(v.solve.text, PUZZLE.text) ? over(P.meUp('dance'), 'You solved it!', 'Anybody can do that, at any time.') : over(DIAMOND, 'Not quite', `In the game, a wrong answer means you can’t try again for ${W.lockTurns} turns.`);
        if (T.phase === 'spin' && v.spin === T.tk) { T = Object.assign({}, T, { phase: 'turning', t0: P.now() }); return soon(1700, () => put({ phase: 'letter', wedge: SPIN, tk: id(), t0: P.now() })); }
        const l = T.phase === 'letter' && v.letter && v.letter.tk === T.tk ? v.letter.l : ''; if (!l) return undefined; const n = PUZZLE.text.split(l).length - 1, pay = n * WEDGES[SPIN].v;
        T = Object.assign({}, T, { phase: 'said', used: l, mask: hide(PUZZLE.text, l), msg: { k: n ? 'hit' : 'miss', pid: P.me, l, n, pay } });
        return n ? over(DIAMOND, `${n} ${l}${n > 1 ? '’s' : ''}!`, 'That pays points, and you go again. Know the whole answer? Type it any time.', 2200) : over('🙈', `There’s no ${l}`, 'In the game, the next player is up now. Know the whole answer? Type it any time.', 2200);
      },
      feud: () => { const i = match(v.text, FRUIT.slots), x = `“${P.esc(FRUIT.slots[i] ? FRUIT.slots[i].text : v.text)}”`; return i < 0 ? over('🙈', `${x} isn’t on the board`, 'Go for what most people would say.', 1300) : over('🎉', `${x} is on the board!`, 'The top answer pays the most.', 1300); },
      tempo: () => over(Math.abs(off) <= .3 ? '🎯' : '⏱️', off ? `${off.toFixed(2)} too ${+v.text > T.r.s ? 'late' : 'early'}` : 'Dead on!', 'Whoever is closest to the time gets the most.'),
      shade: () => { if (raced(v.text).n >= PRACTICE.tiles) over('👀', `All ${PRACTICE.tiles}!`, `In the game there are ${GOAL}, and they get harder to see. A wrong tap freezes your board for ${G.shade.wrong} seconds.`); },
      doodle: () => over('☀️', 'Nice sun!', 'In the game, the others guess what you’re drawing while you draw it.'),
      bingo: () => isCall(v.text) && over('💐', `${P.NAMES.bingo}!`, 'In the game, whoever calls it first gets the most.'),
      toss: () => { if (solves(v.text, SHOUT.text)) over(P.meUp('dance'), 'You got it!', 'There’s nothing to send: it counts the moment it’s right. In the game, the first one gets the most.'); },
      differ: () => { const n = seen(v.text).n; if (n >= PRACTICE.finds) over('👀', `You found ${n}!`, 'In the game there are eight.', 900); else if (seen(v.text).end) over('👀', 'That’s how it goes', 'Every one you find is worth points.'); },
      seek: () => { const s = foundIn(v.text)[0]; if (typeof s === 'number') over(ART.seek, 'You found it!', 'In the game, the faster you are, the more it pays.', 1800); }
    }[T.game]; F();
  }
  function view() {
    return ask({ key: `try|${at}`, end, set: end.set, ready: () => { end = Object.assign({}, end, { set: 1 }); P.show(); P.tell('ready'); }, again: () => { if (!T) return; P.tell(''); begin(); P.show(); } });
  }
  // How it went, and then: ready, or once more? Whoever is ready sees who we're still waiting for. A practice battle asks the same thing when it's over (phone.js).
  function ask(o) {
    const ready = `<button type="button" class="go" data-ready>${urgent()}</button>`, again = '<button type="button" class="ghost" data-again>Practice again</button>';
    return { key: `${o.key}|${o.set ? 'set' : 'ask'}`, html: o.set ? `${P.big('👍', 'You’re ready!')}<p class="hint" id="trywait"></p>${again}` : `${P.big(o.end.e, o.end.h, o.end.p)}${ready}${again}`,
      live: () => { const e = document.getElementById('trywait'), w = P.waiting(); if (e && e.textContent !== w) e.textContent = w; },
      bind: () => { const r = document.querySelector('[data-ready]'); if (r) { r.onclick = o.ready; urge(r, { only: P.only, sound: P.call }); } document.querySelector('[data-again]').onclick = o.again; } };
  }
  return { on, follow, took, skip, view, ask, quiet: (f) => { const t = setTimeout(() => f(null)); return () => clearTimeout(t); } };
}
