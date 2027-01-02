// The dragon: a few shapes, each drawn by a list of points that a soft line goes through. art.js gives them their colors and moves them.
// It looks to the right, in a box about 1 high with 0,0 in its middle. Each shape: pts = its points, and a 1 behind a point makes it a sharp corner. open = it doesn't close. fill = which color of TONE (art.js). swing = [the point it turns around, how far it swings].
// eyes, cheeks and nose = [x, y, how big], smile = a line, mouth = where its breath comes out.
export const DRAGON = {
  mouth: [.64, -.16], eyes: [[.43, -.31, .05]], cheeks: [[.39, -.215, .034]], nose: [[.61, -.262, .012]], smile: [[.64, -.185], [.55, -.165], [.47, -.18]],
  parts: [
    { id: 'farwing', fill: 'dark', swing: [.02, -.1, .16], pts: [[.1, -.08], [.17, -.3], [.12, -.54, 1], [.03, -.4], [-.05, -.46, 1], [-.08, -.3], [-.12, -.08]] },
    { id: 'farleg', fill: 'dark', pts: [[.16, .24], [.27, .26], [.3, .38], [.35, .45], [.24, .47], [.13, .45], [.1, .3]] },
    { id: 'tail', fill: 'main', pts: [[-.2, .14], [-.36, .25], [-.52, .23], [-.61, .08], [-.585, -.05], [-.69, -.05, 1], [-.56, -.25, 1], [-.43, -.05, 1], [-.52, -.05], [-.51, .04], [-.44, .1], [-.34, .04], [-.24, -.08]], open: true },
    { id: 'spikes', fill: 'gold', pts: [[.24, -.38, 1], [.13, -.42, 1], [.17, -.3, 1], [.05, -.29, 1], [.1, -.17, 1], [-.03, -.13, 1], [.1, .0, 1], [.26, -.2, 1]] },
    { id: 'body', fill: 'main', pts: [[.1, -.13], [.21, -.04], [.28, .1], [.25, .29], [.1, .4], [-.1, .4], [-.25, .28], [-.29, .06], [-.2, -.1], [-.04, -.18]] },
    { id: 'neck', fill: 'main', pts: [[.05, -.1], [.14, -.22], [.22, -.32], [.38, -.24], [.35, -.08], [.27, .06], [.12, .08]] },
    { id: 'belly', fill: 'pale', pts: [[.3, -.1], [.27, .02], [.285, .12], [.25, .29], [.14, .385], [.06, .24], [.1, .06], [.2, -.06]] },
    { id: 'leg', fill: 'main', pts: [[-.14, .13], [.0, .18], [.03, .32], [.1, .39], [.07, .47], [-.06, .48], [-.2, .47], [-.26, .34], [-.24, .2]] },
    { id: 'arm', fill: 'main', pts: [[.16, .05], [.25, .06], [.33, .13], [.36, .2], [.28, .22], [.18, .17]] },
    { id: 'horns', fill: 'gold', pts: [[.31, -.41], [.2, -.46], [.1, -.57, 1], [.28, -.56], [.4, -.44]] },
    { id: 'head', fill: 'main', pts: [[.23, -.24], [.25, -.38], [.37, -.46], [.49, -.42], [.55, -.33], [.63, -.31], [.7, -.24], [.68, -.15], [.57, -.1], [.4, -.1], [.28, -.14]] },
    { id: 'wing', fill: 'wing', swing: [-.04, -.04, .22], pts: [[.03, -.0], [-.02, -.2], [-.1, -.38], [-.3, -.54, 1], [-.31, -.35], [-.45, -.36, 1], [-.38, -.19], [-.47, -.13, 1], [-.3, -.03], [-.1, .07]] }
  ]
};
/** A soft line through the points: [[x, y], …] close together. Corners stay sharp. */
export function curve(pts, open, n = 14) {
  const L = [], N = pts.length, at = (i) => (open ? pts[Math.max(0, Math.min(N - 1, i))] : pts[(i + N) % N]);
  for (let i = 0; i < N - (open ? 1 : 0); i++) { const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; L.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  L.push(open ? at(N - 1).slice(0, 2) : L[0].slice()); return L;
}
/** Every shape of it as a line. */
export const SHAPES = DRAGON.parts.map((p) => ({ ...p, line: curve(p.pts, p.open) }));
