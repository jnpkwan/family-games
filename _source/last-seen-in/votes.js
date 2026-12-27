// The team decides together: where to fly, who goes on the warrant and who to arrest. Whoever leads takes the step, but only the one the team picked.
export const WAIT = 20000;      // how long a slow voter can hold up the others, once everybody has been asked
/**
 * Count the votes. votes: {player: choice}, up: who can vote, lead: whose vote breaks a tie, late: whoever has not voted by now is not waited for.
 * by: who voted for what. pick: what the team chose, '' until that is clear. tie: the lead has to settle it. wait: whose votes are still missing.
 */
export function tally(votes, up, lead, late) {
  const by = {}; let n = 0;
  for (const id of up) if (votes[id] != null) { (by[votes[id]] ||= []).push(id); n++; }
  const most = Math.max(0, ...Object.values(by).map(a => a.length)), tops = Object.keys(by).filter(c => by[c].length === most);
  const clear = most * 2 > up.length, done = !!n && (clear || n === up.length || !!late);
  const pick = !done ? '' : tops.length === 1 ? tops[0] : tops.find(c => by[c].includes(lead)) || '';
  return { by, pick, tie: done && !pick, wait: done ? [] : up.filter(id => votes[id] == null) };
}
/** The same in words. v: {none: what to say before the first vote, name(id), place(choice), lead: is this the lead, boss: their name, then: what the lead does next, timed} */
export function inWords(t, v) {
  if (t.pick) return `The team picked ${v.place(t.pick)}.${v.lead ? '' : ` ${v.boss} ${v.then}.`}`;
  if (t.tie) return `It's a tie, so ${v.lead ? 'your' : `${v.boss}'s`} vote decides.`;
  if (!Object.keys(t.by).length) return v.none;
  const names = t.wait.map(v.name);
  return `Waiting for ${names.length > 2 ? `${names.length} more votes` : names.join(' and ')}${v.timed ? `, ${WAIT / 1000} seconds at most` : ''}.`;
}
