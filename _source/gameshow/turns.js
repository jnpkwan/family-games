import { PLAYED } from './quick-rules.js';
// With no big screen, every phone has two pages: the board, when there's something to see, and the player page, when there's something to do.
// The phone that hosts (seat.js) and everyone else's (phone.js) take turns between them by the same rules.
// p is the player page's own word (window.PLAYER in phone.js): up() = this player has to act, typing() = they're writing an answer.
export function front(st, type, p, crowd) {
  if (p.typing()) return 'phone';
  if (type === 'simmer' && ['cook', 'done'].includes(st.phase)) return 'phone'; // so is your kitchen
  if (type === 'tide' && ['fight', 'done'].includes(st.phase)) return 'phone'; // the whole battle is on there, the result too
  if (['intro', 'teams', 'board', 'final'].includes(type) || ['twist', 'done', 'won'].includes(st.phase)) return 'board';
  if (type === 'lobby') return crowd ? 'board' : 'phone';
  return PLAYED.includes(type) && !p.up() ? 'board' : 'phone';
}
// Switching by hand lasts until the game moves on: another screen, the end of the round, or somebody else's turn to be in front.
export const spell = (st, want) => `${want}|${st.key}|${st.phase === 'done'}`;
// What the button that switches by hand says. In Carat anyone can solve at any moment, so there it says so.
// In Ruse the phone holds the secret card.
export const other = (type, now, p) => (now === 'phone' ? (type === 'lobby' ? 'Invite' : type === 'bingo' ? 'Numbers' : 'Board') : p.solve && p.solve(true) ? 'Solve' : (p.label && p.label()) || (type === 'bingo' ? 'My card' : 'Phone'));
