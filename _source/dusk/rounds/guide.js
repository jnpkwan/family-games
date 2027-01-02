// What a phone's guide bar says while a round is on (the words are in words.js): which line of its kind is the right one for this player at this moment. 0 is the usual one.
// It only looks at the round and changes nothing. 9 = a teammate nearby needs help, in every kind of round.
const at = (S, p, t) => S.things.find((f) => f.id === p.at && t - p.atT < 1.6), grabs = (S, p) => (p.holds && S.things.find((f) => f.id === p.grab)) || null;
const ALONE = (G, f, p, t) => G.team(p.team).length > 1 && G.mates(f, p.team, t).length < 2;
const LOOK = {
  valley: (S, G, p, t) => { const f = at(S, p, t), up = (o) => t - o.t0 > .5; if (f && f.big) return ALONE(G, f, p, t) ? 1 : 2; if (S.things.some((o) => o.big && up(o))) return 2; return S.things.some((o) => o.team === 1 - p.team && o.power > 4) ? 3 : 0; },
  pandas: (S, G, p, t) => { const f = at(S, p, t); return f && f.big && ALONE(G, f, p, t) ? 1 : S.things.some((o) => o.big && o.lit) ? 2 : f && f.lit && f.y > .5 ? 3 : 0; },
  river: (S, G, p, t) => { const f = at(S, p, t); return f && f.team === p.team && f.n > 1 && ALONE(G, f, p, t) ? 1 : f && f.team !== p.team ? 2 : 0; },
  rain: (S, G, p) => { const f = grabs(S, p), mine = S.things.filter((o) => o.team === p.team); if (f) return f.team === p.team ? 1 : 4; if (mine.length && mine.every((o) => o.water < .12)) return 3; return mine.some((o) => S.holders(o).some((q) => q.team === p.team)) ? 2 : 0; },
  stars: (S, G, p, t) => { const g = grabs(S, p); if (g) return 2; const f = at(S, p, t); return f && f.big && ALONE(G, f, p, t) ? 1 : f && G.mates(f, 1 - p.team, t).length ? 3 : 0; },
  storm: (S, G, p) => { const f = grabs(S, p); if (f) return S.tense(f) > .55 ? 2 : 1; return S.things.some((o) => S.holders(o).some((q) => q.team !== p.team)) ? 3 : 0; },
  forest: (S, G, p, t) => { if (!S.things.some((o) => o.state === 'sleep')) return 2; const f = at(S, p, t); return f && f.drum[p.team] > f.need * .5 ? 1 : 0; }
};
// How long a line stays at the least, so there's time to read it. Lines that can't wait: let go of the cloud.
const STAY = 1.4, NOW = { storm: [2] };
/** G = the game, p = the player in it, h = what this player's bar says now { n, t }, which this changes. */
export function guide(G, p, t, h) {
  const S = G.round; if (!S || !LOOK[S.id]) return 0; const wet = !p.holds && G.team(p.team).some((o) => o !== p && o.wet), n = wet ? 9 : LOOK[S.id](S, G, p, t);
  if (n !== h.n && (t - h.t > STAY || t < h.t || (NOW[S.id] || []).includes(n))) { h.n = n; h.t = t; } return h.n;
}
