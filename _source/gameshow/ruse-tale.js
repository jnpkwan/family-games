// Ruse: what really happened. Once a party is over, the big screen (or everyone's board) plays it back night by night: who the impostors went after, who got protected, who got checked, and who had to leave.
// The host's page writes it down as it goes (ruse.js) and it only goes into the room when every card is face up anyway.
//
// One night in the log: { n: which night, t: who the impostors settled on (-1 = nobody), h: [[impostor, their pick], ...], g: the Guardian's pick, d: the Detective's pick, v: who was voted out (-1 = nobody), q: [[who left the game, 1 = after the vote], ...] }
// g and d: -1 = they never picked, missing = that card was already out. The first night is practice, so it only has d.
import { ROLE } from './ruse-rules.js';

const and = (L) => L.join(' and ');
// The pages: one for each night. Every page is a list of lines, shown one after another:
// { k: what it is, t: the sentence, hot: who the light is on, fly: [[from, to], ...], out: who is out by then, dark: still night }
export function tale(log, roles, out, won, name) {
  const imps = roles.map((r, i) => i).filter((i) => roles[i] === 'imp'), at = (r) => roles.indexOf(r), gone = Object.keys(out).map(Number).filter((i) => !log.some((L) => L.t === i || L.v === i || (L.q || []).some((x) => x[0] === i)));
  const B = (i) => `<b>${name(i)}</b>`, leave = (L) => L.forEach((i) => { if (!gone.includes(i)) gone.push(i); });
  const pages = log.map((L) => {
    const P = [], say = (k, t, hot, x) => P.push(Object.assign({ k, t, hot, fly: [], out: gone.slice(), dark: ['none', 'hit', 'guard', 'save', 'check'].includes(k) }, x)), left = (after) => (L.q || []).filter((x) => !!x[1] === after).forEach(([i]) => { leave([i]); say('left', `${B(i)} left the game.`, [i]); });
    const saved = L.t >= 0 && L.g === L.t, h = L.h || [], who = h.map((x) => x[0]), split = new Set(h.map((x) => x[1])).size > 1;
    if (L.n === 1 && !(L.d >= 0)) say('none', 'The first night was only practice, so nobody had to leave.', []);
    if (L.n > 1) {
      if (L.t < 0) say('none', `The impostor${imps.length > 1 ? 's' : ''} didn’t pick anybody.`, imps.filter((i) => !gone.includes(i)));
      else say('hit', split ? `The impostors couldn’t agree. In the end they went after ${B(L.t)}.` : `${who.length > 2 ? 'The impostors' : and(who.map(B))} went after ${B(L.t)}.`, who.concat(L.t), { fly: h });
      const g = at('gua');
      if (L.g >= 0) say(saved ? 'save' : 'guard', `${B(g)}, the Guardian, ${L.g === g ? 'played it safe and protected themselves' : `protected ${B(L.g)}`}${saved ? ', so nobody had to leave' : ''}.`, [g, L.g], { fly: [[g, L.g]] });
      else if (L.g === -1) say('none', `${B(g)}, the Guardian, slept right through it.`, [g]);
    }
    const d = at('det');
    if (L.d >= 0) say('check', `${B(d)}, the Detective, checked ${B(L.d)}: ${roles[L.d] === 'imp' ? 'an impostor!' : 'not an impostor.'}`, [d, L.d], { fly: [[d, L.d]] });
    else if (L.d === -1 && L.n > 1) say('none', `${B(d)}, the Detective, forgot to check anybody.`, [d]);
    if (L.t >= 0 && !saved) { leave([L.t]); say('taken', `In the morning, ${B(L.t)} had to leave.`, [L.t]); }
    left(false);
    if (L.v >= 0) { leave([L.v]); say(roles[L.v] === 'imp' ? 'caught' : 'wrong', `By day, you voted out ${B(L.v)}, ${ROLE[roles[L.v]].a}${roles[L.v] === 'imp' ? '!' : '.'}`, [L.v]); } else if (L.v === -1) say('day', 'By day, nobody was voted out.', []);
    left(true); return P;
  });
  // The last line says why it was over.
  const last = pages.length && pages[pages.length - 1].slice(-1)[0]; if (last) last.t += won === 'imp' ? ' That left as many impostors as guests.' : last.k === 'caught' ? ' That was the last one.' : ' That was the last impostor.';
  return pages;
}
// How long a line stays, and when the first one comes. A long party is told a little faster.
export const pace = (pages, sec) => ({ first: 900, each: sec * (pages.length > 5 ? .85 : 1) * 1000 });

const badge = (cls, d) => `<svg viewBox="0 0 40 40" class="${cls}" aria-hidden="true"><circle cx="20" cy="20" r="18.500"/><path d="${d}"/></svg>`;
export const MARK = {
  hit: badge('hit', 'M7.500 16c4-2.500 8.500-2.400 12.500.300 4-2.700 8.500-2.800 12.500-.300.300 6.500-2.600 10.500-6.700 10.500-2.900 0-4.500-2.700-5.800-2.700s-2.900 2.700-5.800 2.700C10.100 26.500 7.200 22.500 7.500 16Zm4 3.600c1.500 2.200 4 2.400 5.600.400-1.600-1.600-3.900-1.700-5.600-.400Zm17 0c-1.700-1.300-4-1.200-5.600.400 1.600 2 4.100 1.800 5.600-.400Z'),
  guard: badge('guard', 'M20 8.500c3 2.100 6.300 3.100 10 3.200.400 9-2.800 15.600-10 19.800-7.200-4.200-10.400-10.800-10-19.800 3.700-.100 7-1.100 10-3.200Zm-1.500 16 7-7.600-2-1.900-5 5.500-2.300-2.300-2 2 4.300 4.300Z'),
  check: badge('check', 'M18 9a9 9 0 1 0 5 16.500l5.300 5.300 2.700-2.700-5.300-5.300A9 9 0 0 0 18 9Zm0 3.800a5.200 5.200 0 1 1 0 10.400 5.200 5.200 0 0 1 0-10.400Z')
};
