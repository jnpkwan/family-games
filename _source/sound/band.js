// Plays a score (scores.js) on the desk, one small step at a time.
import { SCORES } from './scores.js';
const LOW = { D: -10, E: -8, F: -7, G: -5, A: -3, B: -1 }, STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, KINDS = { '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14], h: [0, 3, 6, 10], o: [0, 3, 6, 9], s: [0, 5, 7, 10] };
const chordOf = (t) => { const m = /^([A-G])(#|b)?(.*)$/.exec(t), r = STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return { r: (r + 12) % 12, tones: KINDS[m[3]] }; };
// A letter for how hard: X is loud, x is normal, o is soft.
const HARD = { X: 1, x: .7, o: .4 };

/** How a score is laid out, bar by bar. Worked out once. */
function lay(S) {
  if (S.bars) return S; S.per = S.beats * S.grid; S.bars = []; const sections = {};
  Object.entries(S.chords).forEach(([k, t]) => { sections[k] = t.trim().split(/\s+/).map((b) => b.split(',').map(chordOf)); });
  [...S.form].forEach((k, i) => sections[k].forEach((c, n) => S.bars.push({ k, n, c, first: i, last: n === sections[k].length - 1 })));
  S.parts.forEach((p, i) => { p.id = `${S.id}${i}`; ['bass', 'comp', 'arp', 'hit'].forEach((w) => { if (p[w]) { p.way = w; p.pat = p[w].replace(/ /g, ''); } }); }); return S;
}
const pitchOf = (c) => (c in LOW ? LOW[c] : parseInt(c, 36));

/** One step of score id: step n, at time t. level: .5 light, 1 the whole band, 2 the last stretch, 3 a party. flavor = another lead, for the place somebody is in. */
export function playStep(D, id, n, t, level, flavor) {
  const S = lay(SCORES[id]), s = n % S.per, at = Math.floor(n / S.per), bar = S.bars[at % S.bars.length], next = S.bars[(at + 1) % S.bars.length], lap = Math.floor(at / S.bars.length), len = stepOf(S, level);
  if (s === 0 && D.room) D.room(...S.room); const u = S.sw || 1, k = s % (2 * u), warp = !S.swing ? 0 : k < u ? k * S.swing : (2 * u - k) * S.swing; // swing: the second of every two comes late
  const chord = (i) => bar.c[Math.min(bar.c.length - 1, Math.floor(i / S.per * bar.c.length))], C = chord(s), when = t + warp * len, band = level < 1 ? 's' : level >= 3 ? '3' : level > 1 ? '2' : '1';
  for (const p of S.parts) {
    if (!(p.lv || '123').includes(band) || (p.on && !p.on.includes(bar.k)) || (p.off && p.off.includes(bar.k)) || (p.lap && !p.lap.includes(lap % 2))) continue;
    const v = (p.v || .3) * ((S.loud || {})[band] || 1) * (.92 + Math.random() * .16), on = () => D.strip(p.id, 1, p.pan || 0, p.echo === undefined ? .12 : p.echo), late = when + (p.lazy || 0) + Math.random() * .006, name = Array.isArray(p.i) ? p.i[lap % p.i.length] : p.i;
    if (p.line) {
      const L = p.line[bar.k]; if (!L) continue; const row = L[bar.n % L.length], c = row[s]; if (c === '.' || c === '-' || c === undefined) continue;
      let hold = 1; while (s + hold < S.per && row[s + hold] === '-') hold++; if (s + hold === S.per) { const R = p.line[next.k], q = R && !bar.last && R[(bar.n + 1) % L.length]; if (q) for (let i = 0; q[i] === '-'; i++) hold++; } if (hold === 1 && p.let) while (hold < p.let && s + hold < S.per && row[s + hold] === '.') hold++;
      const who = (p.flavor && flavor && S.flavors && S.flavors[flavor]) || name, m = 72 + pitchOf(c) + S.key + 12 * ((p.oct || 0) + ((S.octs || {})[who] || 0)), g = v * ((S.gains || {})[who] || 1);
      D.hit(on(), who, m, late, g, { len: hold * len * (p.gate || .92) }); if (p.third) D.hit(on(), who, under(m, C, S.key, p.third), late, g * .6, { len: hold * len * .92 });
      if (p.echoes) p.echoes.forEach(([d, q, pan], i) => D.hit(D.strip(`${p.id}e${i}`, 1, pan, .3), who, m, late + d * len, g * q, { len: hold * len })); continue;
    }
    const c = p.pat[n % p.pat.length]; if (c === '.' || c === '-' || c === undefined) continue; let hold = 1; while (hold < 32 && p.pat[(n + hold) % p.pat.length] === '-') hold++; const o = p.let === 0 ? {} : { len: hold * len * (p.gate || .9) };
    if (p.way === 'hit') { if (p.odds && Math.random() > p.odds) continue; D.hit(on(), name, 0, late, v * HARD[c], { rate: p.rate }); } else if (p.way === 'bass') {
      const to = next.c[0].r, later = bar.c.length > 1 && s < S.per / 2 ? bar.c[1].r : to, [, b, f, sev] = C.tones, k = { R: 0, 3: b, 5: f, 8: 12, 7: sev === undefined ? 12 : sev, 6: 9, a: null }[c]; let m = 36 + C.r + S.key; while (m > 36 + (p.top || 9)) m -= 12; while (m < 36 + (p.top || 9) - 11) m += 12;
      if (k === null) { let g = 36 + later + S.key; while (g > m + 6) g -= 12; while (g < m - 6) g += 12; m = g + (g > m ? -1 : 1); } else m += k; D.hit(on(), name, m + 12 * (p.oct || 0), late, v, o);
    } else {
      const mid = p.mid || 62, set = C.tones.filter((q, i) => C.tones.length < 5 || i !== 2).map((q) => { let m = 60 + ((C.r + q + S.key) % 12 + 12) % 12; while (m > mid + 6) m -= 12; while (m <= mid - 6) m += 12; return m; }).sort((x, y) => x - y);
      if (p.way === 'arp') { const i = parseInt(c, 36), m = set[i % set.length] + 12 * Math.floor(i / set.length); D.hit(on(), name, m, late, v, o); } else {
        const up = c === 'u', g = v * (HARD[c] || (up ? .55 : .8)), L = up ? set.slice().reverse() : set; L.forEach((m, i) => D.hit(on(), name, m, late + i * (p.strum === undefined ? .006 : p.strum), g * (up ? 1 - i * .12 : 1), o)); }
    }
  }
}
// The second voice of a horn section: the nearest note of the chord below.
function under(m, C, key, far) { for (let d = far; d < 12; d++) if (C.tones.some((q) => (C.r + q + key - (m - d)) % 12 === 0)) return m - d; return m - 12; }
const stepOf = (S, level) => 60 / (S.bpm * (level === 2 ? S.fast || 1.16 : 1)) / S.grid;
export const stepLength = (id, level) => stepOf(SCORES[id], level);
/** How many steps a score takes, once through. */
export const songSteps = (id) => { const S = lay(SCORES[id]); return S.bars.length * S.per; };
export const keyOf = (id) => SCORES[id].key;
