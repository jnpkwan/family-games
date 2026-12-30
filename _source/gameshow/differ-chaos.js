// The trouble in Echo: parrots that sit down on the pictures, fog on the glass, a disco, pictures that run off, and a camera nobody can hold still.
// Everybody in the room gets the same trouble at the same moment, so it costs nobody more than anybody else. It only comes from the others in Payback, and from whoever has all eight and sends some to somebody who's still looking.
import { setTimeout } from './pause.js';
import { rulesOf } from './differ-rules.js';

const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// What wouldn't work together. The camera shows the same part of both pictures, so it needs them the same way round.
const NOT = { mirror: ['camera'], upside: ['camera'], tumble: ['camera'], pieces: ['camera'], search: ['disco', 'fog'], fade: ['fog'] };
// What whoever is done early can send. e and name = on the button, did = what the big screen says.
export const SEND = {
  parrots: { e: '🦜', name: 'Parrots', did: (a, b) => `${a} sent ${b} parrots!` }, fog: { e: '☁️', name: 'Fog', did: (a, b) => `${a} fogged up ${b}!` }, disco: { e: '🪩', name: 'Disco', did: (a, b) => `${a} sent ${b} to the disco!` },
  loose: { e: '🏃', name: 'Runaway', did: (a, b) => `${a} let ${b}’s pictures loose!` }, camera: { e: '🎥', name: 'Shaky camera', did: (a, b) => `${a} shook ${b}’s camera!` }
};
export const sendable = (st, D) => Object.keys(SEND).filter((k) => D.trouble[k] && !(NOT[st.tw] || []).includes(k));
// What a phone sent: 'fog:pabc:2' = fog for pabc, and it's the second one from this phone.
export const thrown = (x) => { const [k, to, n] = String(x || '').split(':'); return SEND[k] && to && +n > 0 ? { k, to, n: +n } : null; };
export const sends = (st) => Object.values(st.sends || {});
// The referee: which one lands now, as the new list, or null. L = [{ by, v: thrown }], still(pid) = are they looking, t = seconds into the round, left = seconds to go.
// Nobody gets two at once, and there's always time to breathe in between. What can't land yet waits, until the one who sent it picks something else.
export function landing(st, D, t, left, L, still) {
  const S = sends(st); if (left < 3) return null;
  const x = L.filter(({ by, v }) => { if (!v || !sendable(st, D).includes(v.k) || v.to === by || !still(v.to)) return false; const own = S.filter((s) => s.by === by).pop(), got = S.filter((s) => s.to === v.to).pop(); return (!own || (v.n > own.n && t >= own.t + D.sendSeconds)) && (!got || t >= got.t + D.sendLasts + D.sendRest) && !troubleAt(st, D, t, v.to); })[0];
  // Everybody's newest one stays on the list, so nobody can send the same one twice.
  if (!x) return null; const N = S.filter((s) => s.by !== x.by || t < s.t + D.sendLasts + D.sendRest); return N.concat({ by: x.by, to: x.v.to, k: x.v.k, n: x.v.n, t: Math.round(t * 10) / 10 });
}
const kinds = (st, D) => { const r = rng(st.r.seed * 5 + 1); return Object.keys(D.trouble || {}).filter((k) => !(NOT[st.tw] || []).includes(k)).map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); };
// What's going on t seconds into the round for this player: { id, k: which, left: seconds, by: who sent it }, or null.
export function troubleAt(st, D, t, me) {
  const K = kinds(st, D); if (!K.length || t < 0) return null; const s = me && sends(st).filter((x) => x.to === me && t >= x.t && t < x.t + D.sendLasts).pop(); if (s) return { id: `s${s.by}${s.n}`, k: s.k, left: s.t + D.sendLasts - t, by: s.by };
  if (st.tw === 'payback') { const h = st.hit, left = h ? h.t + D.paybackSeconds - t : 0; return h && h.by !== me && t >= h.t && left > 0 ? { id: `p${h.n}`, seed: st.r.seed * 5 + 100 + h.n, k: K[h.n % K.length], left, by: h.by } : null; }
  const L = rulesOf(D, st.lv), all = st.tw === 'rush' ? L.rushSeconds : L.seconds, n = Math.floor(t / (L.troubleEvery || 1e9)), at = n * L.troubleEvery, left = at + D.troubleSeconds - t;
  return n > 0 && left > 0 && at + D.troubleSeconds < all - 8 ? { id: `t${n}`, seed: st.r.seed * 5 + n, k: K[(n - 1) % K.length], left } : null;
}

const COATS = [['#E5432F', '#B92C22', '#F6B92F', '#2F7FD0'], ['#1FA878', '#137C5A', '#F6D24A', '#E5432F'], ['#2F7FD0', '#1F5C9E', '#F6B92F', '#F6B92F'], ['#F2A81D', '#CB8208', '#2FA36B', '#2F7FD0'], ['#8B4FC0', '#66359A', '#F28FB5', '#F6D24A']];
// A parrot on its perch: long tail, folded wing in three colors, a white face and a big hooked beak.
const parrot = ([a, b, c, d]) => `<svg viewBox="-62 -86 124 178"><g class="tl"><path d="M-14 40L-24 88Q-15 93-9 86L-2 44Z" fill="${d}"/><path d="M-4 42L-8 90Q2 94 7 87L10 42Z" fill="${b}"/></g><path d="M-34-26C-44 14-30 52 2 54C32 54 42 16 32-26C26-60-24-62-34-26Z" fill="${a}"/><path d="M-6-4C-14 24-4 46 8 50C28 44 34 14 28-8Z" fill="${c}" opacity=".9"/><g class="wg"><path d="M-30-20C-54 6-50 42-32 66C-16 56-4 26-10-10Z" fill="${b}"/><path d="M-41 14C-46 38-41 54-32 66C-20 58-13 40-10 20Z" fill="${c}"/><path d="M-42 34C-43 48-38 58-32 66C-24 60-18 50-14 38Z" fill="${d}"/></g><path d="M-32-38C-34-72-8-86 10-80C34-74 40-48 32-28C16-16-20-14-32-38Z" fill="${a}"/><path d="M-8-78C-14-88-24-90-30-84C-22-84-18-78-16-72ZM2-80C0-92-10-98-18-94C-10-92-6-84-6-76Z" fill="${b}"/><path d="M2-60C10-70 28-66 32-52C34-40 26-30 14-30C0-32-4-48 2-60Z" fill="#FFFDF6"/><path d="M24-60C46-64 60-48 54-22C50-32 42-36 26-36C18-42 18-54 24-60Z" fill="#2B2320"/><path d="M26-36C36-36 42-32 44-26C36-20 26-24 22-32Z" fill="#4A3C36"/><circle cx="12" cy="-50" r="7.500" fill="#1D1D1F"/><circle cx="14.500" cy="-52.500" r="2.500" fill="#fff"/><path d="M-10 52v10m-6 0q6-6 12 0M12 52v10m-6 0q6-6 12 0" fill="none" stroke="#4A3C36" stroke-width="5" stroke-linecap="round"/></svg>`;

// box = what holds the pictures. o = { calm, tone(list), buzz(pattern), touch: can this screen be touched }. Call set() all the time with what troubleAt says.
export function makeMess(box, o) {
  const lay = document.createElement('div'), pics = [...box.querySelectorAll('.pic')]; let R = Math.random; lay.className = 'dfx'; box.append(lay); let id = '', panes = [], was = null;
  // A finger that comes down on a parrot isn't a tap on the picture.
  lay.addEventListener('pointerdown', (e) => { const b = e.target.closest('.bird'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.classList.contains('off')) return; b.classList.add('off'); o.buzz(20); o.tone([988, 1319, 1175]); setTimeout(() => b.remove(), 700); });
  // Wiping one picture wipes the same place on the other.
  const wipe = (e) => {
    if (!panes.length) return; const p = pics.find((q) => { const r = q.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); if (!p) { was = null; return; }
    const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300, y = (e.clientY - r.top) / r.height * 200, from = was || [x, y]; was = [x, y];
    panes.forEach((c) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 58; g.beginPath(); g.moveTo(...from); g.lineTo(x, y + .01); g.stroke(); });
  };
  if (o.touch) { box.addEventListener('pointerdown', (e) => { was = null; wipe(e); }); box.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType !== 'mouse') wipe(e); }); }
  function clear() { lay.innerHTML = ''; panes.forEach((c) => { c.classList.add('off'); setTimeout(() => c.remove(), 500); }); panes = []; box.querySelectorAll('.disco').forEach((e) => e.remove()); box.classList.remove('loose', 'shaky'); }
  const go = {
    parrots(s) {
      const n = pics.length > 1 ? 4 : 7, from = box.getBoundingClientRect();
      pics.forEach((p, j) => { const r = p.getBoundingClientRect(), w = r.width * .23; for (let i = 0; i < n; i++) { const e = document.createElement('div'), x = (i + .5 + (R() - .5) * .5) / n, y = .3 + ((i + j) % 2) * .38 + R() * .1, left = R() < .5; e.className = 'bird'; e.innerHTML = parrot(COATS[(i * 2 + j) % COATS.length]); e.style.cssText = `left:${r.left - from.left + x * r.width - w / 2}px;top:${r.top - from.top + y * r.height - w * .72}px;width:${w}px;--f:${left ? 1 : -1};--d:${(i * .12 + j * .06).toFixed(2)}s;--s:${s}s`; lay.append(e); } });
    },
    fog(s) {
      panes = pics.map((p) => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; c.className = 'fog'; c.style.setProperty('--s', `${s}s`); const g = c.getContext('2d'); g.fillStyle = '#E3E9EC'; g.fillRect(0, 0, 300, 200); for (let i = 0; i < 26; i++) { const x = R() * 300, y = R() * 200, k = 30 + R() * 60, q = g.createRadialGradient(x, y, 0, x, y, k), v = i % 2 ? '255,255,255' : '198,210,216'; q.addColorStop(0, `rgba(${v},.5)`); q.addColorStop(1, `rgba(${v},0)`); g.fillStyle = q; g.fillRect(0, 0, 300, 200); } p.append(c); return c; });
    },
    disco(s) { pics.forEach((p) => p.insertAdjacentHTML('beforeend', `<div class="disco" style="--s:${s}s"><i></i><b></b></div>`)); },
    loose(s) { box.style.setProperty('--s', `${s}s`); box.classList.add('loose'); },
    camera(s) { box.style.setProperty('--s', `${s}s`); box.classList.add('shaky'); }
  };
  return {
    get on() { return !!id; },
    // The parrots sit in the same places on every phone. Whoever has asked for less motion gets the same trouble, holding still (differ.css).
    set(T) { const now = T ? T.id : ''; if (now === id) return false; id = now; clear(); if (!T) return false; const k = T.k; R = T.seed ? rng(T.seed) : Math.random; go[k](T.left); o.buzz([60, 40, 60]); o.tone(k === 'parrots' ? [1175, 1568, 1319] : k === 'disco' ? [392, 523, 659] : [392, 330, 262]); return k; }
  };
}
