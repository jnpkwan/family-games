// Carat's surprises: between two turns something happens to everybody's points or to the board. The names are in gameshow/content.js (wheel.shakes),
// how many a puzzle gets is in its line of wheel.climb, the look is gameshow/carat.css (everything starts with cz).
// A surprise has two steps. Phase 'shake' is the card that says what's coming (nothing has changed yet), then it lands: phase 'said', with msg.k = 'shook'.
import { G, fmt, ranking, xText, WEDGES } from './common.js';

const BOLT = '<svg class="czbolt" viewBox="0 0 120 160" aria-hidden="true"><path d="M74 4 16 90h38L42 156l64-92H66z" fill="#FFD15C"/><path d="M74 4 16 90h14L74 24z" fill="#fff" opacity=".7"/></svg>';
const bird = (l) => `<svg class="czbird" viewBox="-8 0 252 160" aria-hidden="true"><path d="M146 84 240 52 236 76 152 108Z" fill="#1E2A5A"/><path d="M148 92 236 76 226 92 150 110Z" fill="#101632"/><ellipse cx="116" cy="92" rx="48" ry="31" fill="#15122B"/><path d="M74 100Q92 126 128 122Q152 118 158 98Q118 112 74 100Z" fill="#fff"/><circle cx="66" cy="68" r="26" fill="#15122B"/><path d="M46 58 14 72 47 80Z" fill="#FFB23F"/><path d="M14 72 47 80 47 72Z" fill="#D9861A"/><circle cx="60" cy="62" r="7" fill="#fff"/><circle cx="57.500" cy="62.500" r="3.6" fill="#15122B"/><g class="czwing"><path d="M96 86Q112 18 190 6Q186 62 146 96Z" fill="#2F5FD0"/><path d="M190 6Q186 62 146 96L132 97Q168 56 190 6Z" fill="#fff"/><path d="M96 86Q108 44 140 24Q132 62 124 95Z" fill="#15122B"/></g><path d="M100 120v18M118 122v18" stroke="#FFB23F" stroke-width="4" stroke-linecap="round"/><circle cx="17" cy="93" r="21" fill="#fff"/><text x="17" y="102" text-anchor="middle" font-size="26" font-weight="700" fill="#1C1C24">${l}</text></svg>`;

export const shakeName = (c) => (G.wheel.shakes || {})[c] || '';
// The words, for the big screen and the phones. who = a player's name. me = whose phone this is, or nothing on the big screen.
export function shakeSays(m, who, me) {
  const you = (p) => (p === me ? 'you' : `<b>${who(p)}</b>`), You = (p) => (p === me ? 'You' : `<b>${who(p)}</b>`), up = (x) => xText(x).toLowerCase();
  return {
    swap: [`${You(m.a)} and ${you(m.b)} trade everything from this puzzle`, `${You(m.a)} and ${you(m.b)} traded points`],
    bolt: ['One letter, free for everybody', `Lightning turned over the <strong>${m.l}</strong>`],
    bird: ['She takes a letter right off the board', `The magpie took the <strong>${m.l}</strong>. Find it again and it pays again`],
    hood: [`${fmt(m.n)} points go from ${you(m.a)} in first place to ${you(m.b)} in last`, `${You(m.a)} lost ${fmt(m.n)}. ${You(m.b)} got it`],
    rain: [me && (m.pts || {})[me] ? `You caught <b class="ans">+${fmt(m.pts[me])}</b>` : 'Everybody catches something', me && (m.pts || {})[me] ? `You caught ${fmt(m.pts[me])}` : 'Everybody just got richer'],
    hike: [`Every prize is ${up(m.x)} until this one is solved`, `Every prize is now <strong>${up(m.x)}</strong>`]
  }[m.c] || ['', ''];
}
// The picture on a phone.
export const shakeIcon = (m, face) => ({ swap: () => `<span class="czpair">${face(m.a)}${face(m.b)}</span>`, hood: () => `<span class="czpair">${face(m.a)}${face(m.b)}</span>`, bolt: () => BOLT, bird: () => bird(m.l), rain: () => WEDGES[11].f, hike: () => `<b class="czx">×${m.x}</b>` }[m.c] || (() => ''))();

export function makeShake({ W, calm, st, points, players, joined, meta, setMeta, setPts, put, pay, now, hide, text, treasure, nameOf, face, sfx, later, boom, rain, nudge, stage, fadeOut }) {
  const any = (L) => L[Math.floor(Math.random() * L.length)], hidden = () => (st().mask.match(/_/g) || []).length, has = (p) => (points()[st().key] || {})[p] || 0;
  // What each one needs. It returns what will happen, or nothing if it makes no sense right now.
  const PLAN = {
    swap() { const L = joined(), a = [...L].sort((x, y) => has(y) - has(x))[0]; if (L.length < 2 || has(a) <= 0) return; const b = any(L.filter((p) => has(p) !== has(a))); return b && { a, b, pa: has(a), pb: has(b) }; },
    bolt() { const T = text(), L = [...new Set([...T].filter((c, i) => st().mask[i] === '_'))].filter((l) => hidden() - (T.split(l).length - 1) >= 3); return L.length ? { l: any(L) } : undefined; },
    bird() { const L = [...new Set(st().mask.replace(/[^A-Z]/g, ''))].filter((l) => st().used.includes(l) && l !== treasure()); return L.length > 1 ? { l: any(L) } : undefined; },
    hood() { const L = ranking(players(), Object.fromEntries(Object.entries(points()).filter(([k]) => k.startsWith('w-')))).filter((r) => joined().includes(r.pid)), a = L[0], b = L[L.length - 1], n = a ? Math.min(W.hoodPays * (st().x || 1), Math.floor(a.score / 100) * 100) : 0; return L.length > 2 && n >= 100 && a.score > b.score ? { a: a.pid, b: b.pid, n } : undefined; },
    rain() { return { pts: Object.fromEntries(joined().map((p) => [p, (1 + Math.floor(Math.random() * 5)) * W.rainPays * (st().x || 1)])) }; },
    hike() { return (st().msh || '').includes('hike') ? undefined : { x: (st().x || 1) + 1 }; }
  };
  // Called when the wheel is about to move on to somebody else. Never twice in a row, and the ones that haven't been seen for longest go first.
  function strike() {
    const s = st(); if (!s.sh || s.no - (s.shn || -9) < 2 || !joined().length || Math.random() > W.shakeOdds) return false;
    const was = meta().shook || [], when = (c) => was.lastIndexOf(c);
    for (const c of Object.keys(W.shakes || {}).filter((k) => PLAN[k]).sort(() => Math.random() - .5).sort((a, b) => when(a) - when(b))) {
      const plan = PLAN[c](); if (!plan) continue;
      setMeta('shook', was.filter((x) => x !== c).concat(c)); put({ phase: 'shake', sh: s.sh - 1, shn: s.no, msh: `${s.msh || ''} ${c}`, t0: now(), limit: W.shakeSeconds * 1000, msg: Object.assign({ k: 'shake', c }, plan) }); return true;
    }
    return false;
  }
  function land() {
    const m = st().msg || {}, s = st(), more = {}, key = s.key;
    if (m.c === 'swap') { const p = Object.assign({}, points()[key]), t = p[m.a] || 0; p[m.a] = p[m.b] || 0; p[m.b] = t; setPts(key, p); }
    if (m.c === 'hood') { pay(m.a, -m.n); pay(m.b, m.n); }
    if (m.c === 'rain') { const p = Object.assign({}, points()[key]); Object.entries(m.pts || {}).forEach(([k, n]) => { p[k] = (p[k] || 0) + n; }); setPts(key, p); }
    if (m.c === 'bolt') { more.used = s.used + m.l; more.mask = hide(text(), more.used); }
    if (m.c === 'bird') { more.used = s.used.split(m.l).join(''); more.mask = hide(text(), more.used); }
    if (m.c === 'hike') more.x = m.x;
    put(Object.assign(more, { phase: 'said', t0: now(), limit: ['bolt', 'bird'].includes(m.c) ? 2900 : 2100, go: 'pass', msg: Object.assign({}, m, { k: 'shook' }) }));
  }

  /* ---------- the card on the big screen ---------- */
  const one = (p, cls, em) => `<div class="czp ${cls}"><i class="cbface">${face(p)}</i><b>${nameOf(p)}</b><em>${em}</em></div>`;
  const ART = {
    swap: (m) => `<div class="czduo czswap">${one(m.a, 'a', `<u>${fmt(m.pa)}</u>`)}${one(m.b, 'b', `<u>${fmt(m.pb)}</u>`)}</div>`,
    hood: (m) => `<div class="czduo czhood">${one(m.a, 'a', `−${fmt(m.n)}`)}${one(m.b, 'b', `+${fmt(m.n)}`)}<span class="czgift">${WEDGES[3].f}${WEDGES[0].f}${WEDGES[4].f}</span></div>`,
    bolt: () => `<div class="czart">${BOLT}</div>`, bird: (m) => `<div class="czart czfly">${bird(m.l)}</div>`,
    hike: (m) => `<div class="czhike"><s>×${m.x - 1}</s><b>×${m.x}</b></div>`,
    rain: (m) => { const L = Object.entries(m.pts || {}).filter(([p]) => players()[p]).sort((a, b) => b[1] - a[1]), n = L.length > 10 ? 9 : L.length; return `<ul class="czrain">${L.slice(0, n).map(([p, v], i) => `<li style="--i:${i}">${face(p)} <span>${nameOf(p)}</span> <b>+${fmt(v)}</b></li>`).join('')}${L.length > n ? `<li style="--i:${n}"><span>and ${L.length - n} more</span></li>` : ''}</ul>`; }
  };
  const gems = () => (calm ? '' : `<div class="czfall">${Array.from({ length: 30 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100};--d:${(i * 53 % 100) / 60}s;--z:${3.4 + i * 29 % 40 / 10};--r:${i * 71 % 360}deg">${WEDGES[[0, 1, 3, 4, 5, 7, 9, 11][i % 8]].f}</i>`).join('')}</div>`);
  function paint() {
    const m = st().msg || {}, old = document.getElementById('shake'), on = st().phase === 'shake';
    if (!on) { if (old) { fadeOut(old); old.remove(); } return; } if (old) return;
    const e = document.createElement('div'); e.id = 'shake'; e.className = `chaos cz-${m.c}`;
    e.innerHTML = `${m.c === 'rain' ? gems() : ''}<span class="czwhat">Surprise!</span>${(ART[m.c] || (() => ''))(m)}<h1>${shakeName(m.c)}</h1><p>${shakeSays(m, nameOf)[0]}</p>`; stage().append(e);
    if (now() - st().t0 > 1500) return; // looked up late, or after a reload: just show it
    sfx.play('horn'); nudge(stage());
    const T = { swap: () => later(1300, () => sfx.play('whoosh')), hood: () => { later(900, () => sfx.play('whoosh')); later(1500, () => sfx.play('till')); }, bolt: () => later(420, () => { sfx.play('crash'); boom('#shake .czbolt', 60, 2); }), bird: () => { later(300, () => sfx.play('breeze')); later(1500, () => sfx.play('slip')); }, rain: () => [500, 800, 1100, 1500, 1900].forEach((t) => later(t, () => sfx.play('sparkle'))), hike: () => { later(500, () => sfx.play('climb')); later(1150, () => { sfx.play('hit'); boom('#shake .czhike b', 90, 2); }); } }[m.c]; if (T) T();
  }
  return { strike, land, paint };
}
