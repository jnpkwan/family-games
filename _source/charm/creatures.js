// The creatures in the night sky. Each is a few shapes, drawn by a list of points that a soft line goes through. That line is what people trace, and the filled shape is the creature once it's awake.
// Everything looks to the right, in a box about 1 high with 0,0 in its middle. Each shape: pts = its points, and a 1 behind a point makes it a sharp corner. open = it doesn't close. fill = which color of TONES (art.js). swing = [the point it turns around, how far it swings]. trace: false = nobody traces it, it only comes with the creature.
// clue = what the card says about it before anybody knows who it is. eyes, cheeks and nose = [x, y, how big], smile = a line, mouth = where its breath comes out.
export const CREATURES = {
  dragon: {
    name: 'The dragon', clue: 'It sleeps on a pile of gold, and it has a hot temper.', mouth: [.64, -.16], eyes: [[.43, -.31, .05]], cheeks: [[.39, -.215, .034]], nose: [[.61, -.262, .012]], smile: [[.64, -.185], [.55, -.165], [.47, -.18]],
    parts: [
      { id: 'farwing', fill: 'dark', trace: false, swing: [.02, -.1, .16], pts: [[.1, -.08], [.17, -.3], [.12, -.54, 1], [.03, -.4], [-.05, -.46, 1], [-.08, -.3], [-.12, -.08]] },
      { id: 'farleg', fill: 'dark', trace: false, pts: [[.16, .24], [.27, .26], [.3, .38], [.35, .45], [.24, .47], [.13, .45], [.1, .3]] },
      { id: 'tail', fill: 'main', pts: [[-.2, .14], [-.36, .25], [-.52, .23], [-.61, .08], [-.585, -.05], [-.69, -.05, 1], [-.56, -.25, 1], [-.43, -.05, 1], [-.52, -.05], [-.51, .04], [-.44, .1], [-.34, .04], [-.24, -.08]], open: true },
      { id: 'spikes', fill: 'gold', trace: false, pts: [[.24, -.38, 1], [.13, -.42, 1], [.17, -.3, 1], [.05, -.29, 1], [.1, -.17, 1], [-.03, -.13, 1], [.1, .0, 1], [.26, -.2, 1]] },
      { id: 'body', fill: 'main', pts: [[.1, -.13], [.21, -.04], [.28, .1], [.25, .29], [.1, .4], [-.1, .4], [-.25, .28], [-.29, .06], [-.2, -.1], [-.04, -.18]] },
      { id: 'neck', fill: 'main', pts: [[.05, -.1], [.14, -.22], [.22, -.32], [.38, -.24], [.35, -.08], [.27, .06], [.12, .08]] },
      { id: 'belly', fill: 'pale', pts: [[.3, -.1], [.27, .02], [.285, .12], [.25, .29], [.14, .385], [.06, .24], [.1, .06], [.2, -.06]] },
      { id: 'leg', fill: 'main', pts: [[-.14, .13], [.0, .18], [.03, .32], [.1, .39], [.07, .47], [-.06, .48], [-.2, .47], [-.26, .34], [-.24, .2]] },
      { id: 'arm', fill: 'main', pts: [[.16, .05], [.25, .06], [.33, .13], [.36, .2], [.28, .22], [.18, .17]] },
      { id: 'horns', fill: 'gold', pts: [[.31, -.41], [.2, -.46], [.1, -.57, 1], [.28, -.56], [.4, -.44]] },
      { id: 'head', fill: 'main', pts: [[.23, -.24], [.25, -.38], [.37, -.46], [.49, -.42], [.55, -.33], [.63, -.31], [.7, -.24], [.68, -.15], [.57, -.1], [.4, -.1], [.28, -.14]] },
      { id: 'wing', fill: 'wing', swing: [-.04, -.04, .22], pts: [[.03, -.0], [-.02, -.2], [-.1, -.38], [-.3, -.54, 1], [-.31, -.35], [-.45, -.36, 1], [-.38, -.19], [-.47, -.13, 1], [-.3, -.03], [-.1, .07]] }
    ]
  },
  owl: {
    name: 'The owl', clue: 'It’s up all night, and it can see behind its own back.', mouth: [.1, -.1], eyes: [[-.15, -.27, .088], [.15, -.27, .088]], cheeks: [], nose: [],
    parts: [
      { id: 'tail', fill: 'dark', trace: false, pts: [[-.12, .34], [-.15, .54], [-.05, .5, 1], [0, .56], [.05, .5, 1], [.15, .54], [.12, .34]] },
      { id: 'left', fill: 'wing', swing: [-.26, -.04, .3], pts: [[-.24, -.12], [-.4, -.14], [-.6, -.3, 1], [-.64, -.1], [-.58, .0, 1], [-.58, .12], [-.49, .14, 1], [-.44, .24], [-.37, .22, 1], [-.25, .28]] },
      { id: 'right', fill: 'wing', swing: [.26, -.04, -.3], pts: [[.24, -.12], [.4, -.14], [.6, -.3, 1], [.64, -.1], [.58, .0, 1], [.58, .12], [.49, .14, 1], [.44, .24], [.37, .22, 1], [.25, .28]] },
      { id: 'body', fill: 'main', pts: [[-.24, -.47], [-.36, -.58, 1], [-.37, -.4], [-.36, -.24], [-.34, .1], [-.27, .34], [0, .45], [.27, .34], [.34, .1], [.36, -.24], [.37, -.4], [.36, -.58, 1], [.24, -.47], [0, -.42]] },
      { id: 'belly', fill: 'pale', pts: [[0, -.02], [.18, .02], [.22, .18], [.14, .34], [0, .39], [-.14, .34], [-.22, .18], [-.18, .02]] },
      { id: 'feet', fill: 'gold', trace: false, pts: [[-.2, .43], [-.14, .37], [-.06, .43], [-.13, .47]] }, { id: 'feet2', fill: 'gold', trace: false, pts: [[.2, .43], [.14, .37], [.06, .43], [.13, .47]] },
      { id: 'mask', fill: 'pale', pts: [[0, -.36], [.12, -.42], [.29, -.36], [.31, -.2], [.18, -.11], [0, -.16], [-.18, -.11], [-.31, -.2], [-.29, -.36], [-.12, -.42]] },
      { id: 'beak', fill: 'gold', pts: [[-.06, -.23, 1], [0, -.27], [.06, -.23, 1], [0, -.09, 1]] }
    ]
  },
  kraken: {
    name: 'The kraken', clue: 'It could hold eight ice creams at once.', mouth: [.18, -.02], eyes: [[-.1, -.14, .062], [.16, -.14, .062]], cheeks: [[-.2, -.04, .035], [.26, -.04, .035]], nose: [], smile: [[-.05, -.03], [.03, .01], [.11, -.03]],
    parts: [
      { id: 'a1', fill: 'dark', swing: [-.2, .05, .12], pts: [[-.18, .0], [-.34, .08], [-.46, .0], [-.43, -.14], [-.52, -.16], [-.6, -.04], [-.55, .12], [-.38, .2], [-.18, .16]] },
      { id: 'a6', fill: 'dark', swing: [.2, .05, -.12], pts: [[.18, .0], [.34, .08], [.46, .0], [.43, -.14], [.52, -.16], [.6, -.04], [.55, .12], [.38, .2], [.18, .16]] },
      { id: 'a2', fill: 'main', swing: [-.16, .1, -.1], pts: [[-.2, .08], [-.3, .24], [-.44, .26], [-.54, .22], [-.6, .3], [-.5, .4], [-.32, .38], [-.14, .26], [-.06, .14]] },
      { id: 'a5', fill: 'main', swing: [.16, .1, .1], pts: [[.2, .08], [.3, .24], [.44, .26], [.54, .22], [.6, .3], [.5, .4], [.32, .38], [.14, .26], [.06, .14]] },
      { id: 'a3', fill: 'wing', swing: [-.08, .14, .1], pts: [[-.16, .1], [-.16, .28], [-.24, .4], [-.3, .46], [-.24, .53], [-.1, .48], [-.02, .32], [.0, .14]] },
      { id: 'a4', fill: 'wing', swing: [.08, .14, -.1], pts: [[.16, .1], [.16, .28], [.24, .4], [.3, .46], [.24, .53], [.1, .48], [.02, .32], [.0, .14]] },
      { id: 'head', fill: 'main', pts: [[0, -.56], [.22, -.5], [.35, -.32], [.33, -.12], [.27, .02], [.27, .14], [.12, .2], [0, .17], [-.12, .2], [-.27, .14], [-.27, .02], [-.33, -.12], [-.35, -.32], [-.22, -.5]] },
      { id: 'spot', fill: 'pale', trace: false, pts: [[-.14, -.42], [-.07, -.45], [-.04, -.39], [-.1, -.35], [-.16, -.37]] }, { id: 'spot2', fill: 'pale', trace: false, pts: [[.06, -.49], [.12, -.47], [.12, -.42], [.06, -.42]] }
    ]
  }
};
/** A soft line through the points: [[x, y], …] close together. Corners stay sharp. */
export function curve(pts, open, n = 14) {
  const L = [], N = pts.length, at = (i) => (open ? pts[Math.max(0, Math.min(N - 1, i))] : pts[(i + N) % N]);
  for (let i = 0; i < N - (open ? 1 : 0); i++) { const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; L.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  L.push(open ? at(N - 1).slice(0, 2) : L[0].slice()); return L;
}
const inside = (P, x, y) => { let v = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) v = !v; } return v; }, long = (L) => L.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0), 0);
/** Every shape of a creature as a line, once. */
const made = {}; export const shapes = (id) => made[id] || (made[id] = CREATURES[id].parts.map((p) => ({ ...p, line: curve(p.pts, p.open) })));
/** What people trace: only what shows, not what's behind another shape. Cut into pieces about as long as size. Each piece is a list of points the same way apart. */
export function pieces(id, size) {
  const S = shapes(id), out = [], STEP = .006; S.forEach((s, i) => {
    if (s.trace === false) return; const over = S.slice(i + 1).filter((o) => o.trace !== false), runs = [[]]; for (const p of s.line) if (over.some((o) => inside(o.line, p[0], p[1]))) { if (runs[runs.length - 1].length) runs.push([]); } else runs[runs.length - 1].push(p);
    if (runs.length > 1 && !s.open && runs[0].length && runs[runs.length - 1].length && runs[0][0] === s.line[0]) runs[0] = [...runs.pop(), ...runs[0].slice(1)];
    for (const r of runs) { const L = long(r); if (L < .07) continue; const n = Math.max(1, Math.round(L / size)), N = Math.max(4, Math.round(L / STEP / n)) * n, E = []; let k = 0, d = 0; for (let q = 0; q <= N; q++) { const want = L * q / N; while (k < r.length - 2 && d + Math.hypot(r[k + 1][0] - r[k][0], r[k + 1][1] - r[k][1]) < want) { d += Math.hypot(r[k + 1][0] - r[k][0], r[k + 1][1] - r[k][1]); k++; } const a = r[k], b = r[k + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = Math.min(1, (want - d) / w); E.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } for (let q = 0; q < n; q++) out.push({ part: s.id, L: E.slice(q * N / n, (q + 1) * N / n + 1), len: L / n }); }
  }); return out;
}
