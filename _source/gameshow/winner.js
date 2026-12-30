// The last screen of the night. Third place, second place, and then whoever won, as big as the screen allows.
// Everybody gets the middle of the screen for a moment, with their photo and their name, and then takes their place. The phones wait just as long (FINALE).
import { FINALE, esc, fmt } from './common.js';

const CROWN = '<svg class="wcrown" viewBox="0 0 120 84" aria-hidden="true"><path d="M12 72L4 22L34 42L60 6L86 42L116 22L108 72Z" fill="#FFC93C"/><path d="M60 6L86 42L116 22L108 72H60Z" fill="#F0A21A"/><path d="M12 72H108V80Q60 86 12 80Z" fill="#D9820F"/><g fill="#FFF3C9"><circle cx="4" cy="20" r="4"/><circle cx="60" cy="6" r="5"/><circle cx="116" cy="20" r="4"/></g><circle cx="60" cy="58" r="7" fill="#F0284F"/><circle cx="33" cy="60" r="5" fill="#2F74FF"/><circle cx="87" cy="60" r="5" fill="#19B37D"/></svg>';
// How big a photo is and how many stand in a row, for the winners and for second and third: [this many people, size, columns, size on an upright screen, columns there]. Sizes are in --u.
const FIRST = [[1, 25, 1, 32, 1], [2, 21, 2, 20, 2], [3, 17, 3, 14, 3], [4, 17, 4, 17, 2], [6, 13, 6, 13, 3], [10, 10, 5, 11, 4], [14, 9, 7, 8.6, 4], [99, 7.2, 7, 7, 4]];
const REST = [[1, 15, 1, 15, 1], [2, 11, 2, 13, 2], [4, 8, 2, 11, 4], [9, 5.6, 3, 7.6, 5], [99, 4, 4, 5.6, 5]];
const sized = (L, n) => { const [, f, c, fp, cp] = L.find((x) => n <= x[0]); return `--f0:${f};--c0:${Math.min(c, n)};--f1:${fp};--c1:${Math.min(cp, n)}`; };
const chars = (s) => (window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map((x) => x.segment) : [...s]);
const list = (L) => L.map((r) => r.p.name).join(', ').replace(/, ([^,]*)$/, ' & $1');

// H: what it needs from host.js. teamOf(rows) = the name of the team, when a whole team won.
export function makeWinner(H) {
  const $ = (id) => document.getElementById(id);
  let box = null, eye = null;
  // One line as wide as the screen, or two on an upright one, but never taller than most.
  function line(h, most) { for (let k = 1; k > .3; k -= .04) { h.style.setProperty('--k', k.toFixed(2)); if (h.scrollWidth <= h.clientWidth + 1 && h.offsetHeight <= most(parseFloat(getComputedStyle(h).fontSize))) return; } }
  // Everything gets smaller together until it fits: long names, many people, a short screen. It measures with the winner's name, which waits there unseen (.ghost).
  function fit() {
    const h = $('champ'), g = $('champ0'); if (!h || !box || !box.isConnected) { if (eye) eye.disconnect(); eye = null; return; }
    const lines = box.clientHeight > box.clientWidth ? 2 : 1, parts = [...box.querySelectorAll('.wp,.fwsay')].filter((e) => e.offsetHeight);
    for (let q = 1; q > .45; q -= .04) { box.style.setProperty('--q', q.toFixed(2)); line(g, (s) => s * 1.02 * lines + 2); if (Math.max(...parts.map((e) => e.offsetTop + e.offsetHeight)) - Math.min(...parts.map((e) => e.offsetTop)) + (lines > 1 ? 24 : 0) <= box.clientHeight) break; }
    line(h, () => g.offsetHeight + 2);
  }
  // The big line, one letter after the other, and the small line under it.
  function say(big, small = '', cls = '') {
    const h = $('champ'), p = $('champ2'); if (!h) return; h.className = cls; h.setAttribute('aria-label', big); let i = 0;
    h.innerHTML = big.split(' ').map((w) => `<span class="ww" aria-hidden="true">${chars(w).map((c) => `<i style="--n:${i++}">${esc(c)}</i>`).join('')}</span>`).join(' ');
    p.innerHTML = small || '&nbsp;'; p.classList.remove('in'); void p.offsetWidth; if (small) p.classList.add('in'); line(h, () => $('champ0').offsetHeight + 2);
  }
  const group = (p, L) => `<div class="wp p${p}${L.length > 1 ? ' fwtie' : ''}${L.length > 6 ? ' fwcrowd' : ''}" style="${L.length ? sized(p === 1 ? FIRST : REST, L.length) : ''}">${L.length ? `<div class="fwg">${L.map((r) => `<figure><div class="wf">${H.av(r.p, p === 1 ? 'trophy' : 'cheer')}${p === 1 ? CROWN : ''}</div><figcaption>${esc(r.p.name)}</figcaption></figure>`).join('')}</div>${p > 1 ? `<p class="wpts"><b>${p}</b>${fmt(L[0].score)}</p>` : ''}` : ''}</div>`;

  // rk = the leaderboard. Gives a function that skips to the winner, or null when nobody has points.
  function build(el, rk) {
    const at = (p) => rk.filter((r) => r.score && r.place === p), W = at(1), pts = (L) => `<b>${fmt(L[0].score)}</b> points${L.length > 1 ? ' each' : ''}`, team = W.length ? H.teamOf(W) : '';
    const [big, small] = !W.length ? [] : team ? [team, `wins the night with ${pts(W)}`] : W.length > 3 ? [`${W.length} people tie for first!`, `with ${pts(W)}`] : [list(W), `${W.length > 1 ? 'share the win' : 'wins the night'} with ${pts(W)}`];
    el.innerHTML = W.length ? `<div class="win"><i class="wrays"></i><div class="fwrow${at(2).length || at(3).length ? '' : ' fwonly'}">${[2, 1, 3].map((p) => group(p, at(p))).join('')}</div><div class="fwsay"><div class="ghost" aria-hidden="true"><h1 id="champ0">${esc(big)}</h1><p>${small}</p></div><div><h1 id="champ" aria-live="polite"></h1><p id="champ2"></p></div></div></div>` : '<div class="win bare"><h1>No scores yet</h1></div>';
    box = el.firstElementChild; if (!W.length) return null;
    if (eye) eye.disconnect(); eye = window.ResizeObserver ? new ResizeObserver(fit) : null; if (eye) eye.observe(box);
    fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    const spot = (p) => box.querySelector(`.wp.p${p}`);
    // Second and third come up in the middle first, and then move over.
    const show = (p, quiet) => {
      const L = at(p), e = spot(p); if (!L.length || e.classList.contains('on')) return; e.classList.add('on'); if (quiet) return;
      // Only the photo makes the trip. The big line says who it is, and the name under the photo comes in when it lands.
      const G = e.querySelector('.fwg'), mid = (q) => { const L0 = [...q.querySelectorAll('.wf')].map((f) => f.getBoundingClientRect()), l = Math.min(...L0.map((r) => r.left)), t = Math.min(...L0.map((r) => r.top)), r = Math.max(...L0.map((o) => o.right)), d = Math.max(...L0.map((o) => o.bottom)); return [(l + r) / 2, (t + d) / 2, d - t, r - l]; };
      const [ax, ay, ah, aw] = mid(e), [bx, by, bh] = mid(spot(1)), k = Math.min(bh / ah, box.clientWidth * .8 / aw, 2.2), g = G.getBoundingClientRect(), to = `translate(${bx - ax}px,${by - ay}px)`;
      G.style.transformOrigin = `${ax - g.left}px ${ay - g.top}px`; box.classList.add('showing'); H.later(1500, () => box.classList.remove('showing'));
      G.animate([{ transform: `${to} scale(${k * .3})`, opacity: 0, easing: 'cubic-bezier(.3,1.4,.5,1)' }, { transform: `${to} scale(${k})`, opacity: 1, offset: .22 }, { transform: `${to} scale(${k})`, opacity: 1, offset: .64, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'none', opacity: 1 }], { duration: 2000 });
      e.querySelectorAll('figcaption,.wpts').forEach((c) => c.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: 2300 }));
      say(L.length > 3 ? `${L.length} people` : list(L), `${L.length > 1 ? 'share' : 'takes'} ${p === 2 ? 'second' : 'third'} place with ${pts(L)}`);
    };
    const crown = () => {
      box.querySelectorAll('.fwg,figcaption,.wpts').forEach((e) => e.getAnimations && e.getAnimations().forEach((m) => m.effect && m.effect.getTiming().iterations === 1 && m.finish())); // Next was pressed while somebody was still on the way to their place
      show(3, true); show(2, true); box.classList.remove('showing'); box.classList.add('crowned'); if (!H.calm) box.classList.add('live'); say(big, small, 'gold');
      H.sfx('fanfare'); H.sfx('cheer'); if (H.calm) return; H.rain(true); H.cannons(true, true, 130); H.later(260, () => H.boom('.wp.p1 .fwg', 90, 2.2));
      for (let i = 0; i < 12; i++) H.later(2000 + i * 2100, () => { H.cannons(i % 2 === 0, i % 2 === 1, 80); H.sfx(i % 4 === 3 ? 'cheer' : 'pop'); });
    };
    const third = at(3).length, second = at(2).length, ask = (t) => say(t, '', 'ask');
    const start = () => {
      ask(third ? 'Third place…' : second ? 'Second place…' : 'And the winner is…'); H.drum(third || second ? 1900 : FINALE - 200);
      if (third) { H.later(2000, () => { show(3); H.sfx('hit'); }); if (second) H.later(3900, () => { ask('Second place…'); H.drum(500); }); }
      if (second) H.later(third ? 4500 : 2400, () => { show(2); H.sfx('hit'); });
      if (third || second) H.later(second && !third ? 4600 : second ? 6400 : 4400, () => { ask('And the winner is…'); H.drum(FINALE - (second && !third ? 4600 : second ? 6400 : 4400) - 100); });
      H.later(FINALE, H.crown);
    };
    return { crown, start };
  }
  return { build };
}
