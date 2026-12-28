// Carat's good guess: while somebody else is up, everybody secretly picks the letter that player will call. If it's called and it's in the puzzle, whoever picked it gets a little extra.
// It only ever gives points: nobody pays for it, and a wrong guess costs nothing. What it pays and how long it stays open is in gameshow/content.js (guessPays, guessSeconds).
// A guess travels in the player's own `letter` field, like a real pick, but with the number of the turn as its ticket. So it counts for that whole turn, and a new turn needs a new guess.
import { G, fmt, costOf } from './common.js';

export const ticket = (st) => `g${st.no}`;
const on = (st) => G.wheel.guessPays > 0 && !!st.turn && String(st.key).startsWith('w-') && st.key !== 'w-bonus' && st.tw !== 'toss';
// Until a moment after the wheel stops. Later than that, half the room has heard the letter.
export const open = (st, now) => on(st) && (['spin', 'turning'].includes(st.phase) || (st.phase === 'letter' && now < st.t0 + G.wheel.guessSeconds * 1000));
export const during = (st) => on(st) && ['spin', 'turning', 'letter', 'said'].includes(st.phase);
export const worth = (st) => G.wheel.guessPays * (st.x || 1);
// What this player has picked for the turn that's going on, if that letter can still be called.
export const picked = (st, mine) => { const v = (mine || {}).letter; return v && v.tk === ticket(st) && (!st.used.includes(v.l) || (st.phase === 'said' && (st.msg || {}).l === v.l)) ? v.l : ''; };
// Who had it right. A = everybody's answers, l = the letter that was called.
export const right = (st, A, l, players) => (on(st) ? Object.keys(A || {}).filter((p) => p !== st.turn && players[p] && A[p] && A[p].letter && A[p].letter.tk === ticket(st) && A[p].letter.l === l) : []);

// The phone's page. name = who's up, coins = what they have to spend on a vowel, face = their picture, know = the button for typing the whole answer.
export function page({ st, now, l, me, name, face, coins, said, know }) {
  const can = open(st, now), m = st.msg || {}, yes = st.phase === 'said' && (m.hu || []).includes(me), pays = `+${fmt(worth(st))}`;
  const say = yes ? [`You guessed it! ${pays}`, said] : st.phase === 'said' ? [`${name}`, said] : l ? [`You guessed ${l}`, can ? `${pays} if ${name} calls it` : `${name} is picking a letter`] : can ? [`Which letter will ${name} call?`, `Guess right for ${pays}`] : [name, 'is picking a letter'];
  return `<div class="hkq${yes ? ' yes' : ''}">${face}<p><b>${say[0]}</b><span>${say[1] || ''}</span></p></div><div class="keys hk${can ? '' : ' shut'}">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => `<button type="button" data-h="${c}" class="${'AEIOU'.includes(c) ? 'v ' : ''}${l === c ? 'on' : ''}" ${!can || st.used.includes(c) || costOf(c, st) > coins ? 'disabled' : ''}>${c}</button>`).join('')}</div>${know}`;
}
