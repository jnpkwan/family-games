// Ruse: what the big screen and the phones both need to know. Who gets which card, how a night and a vote end, who has won, and the masks.
//
// Everyone who has the code can read the room, so nothing secret goes into it as plain text. The host's page makes a key for every round,
// and so does each phone. A card travels sealed to one phone, and what somebody picks at night travels sealed to the host's page (tweetnacl's box).
// Every phone gets a sealed text of the same length and everybody has to pick something every night, so nothing outside gives a role away either.
import nacl from 'tweetnacl';

// Two parties, or one with a big group, because theirs takes a lot longer. The second one has a twist, so everybody learns the plain game first. kinds = the twists, the one shown longest ago first.
export const ruseRounds = (G, kinds, players) => ({ rounds: Array.from({ length: players >= G.ruse.bigGroup ? 1 : G.ruse.rounds }, (_, i) => (i === 1 && G.twists && kinds[0] ? { tw: kinds[0] } : { n: i + 1 })) });

/* ---------- the cards ---------- */
export const ROLE = {
  imp: { name: 'Impostor', a: 'an impostor' },
  det: { name: 'Detective', a: 'the Detective' },
  gua: { name: 'Guardian', a: 'the Guardian' },
  guest: { name: 'Guest', a: 'a guest' }
};
// Never more than three. With a third one from 12 people on, or a fourth, the guests hardly ever won.
export const impostors = (n) => (n >= 14 ? 3 : n >= 8 ? 2 : 1);
const pick = (n) => { const a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n; }; // fair, and nobody can guess it
export function dealCards(n) {
  const L = [...Array(impostors(n)).fill('imp'), 'det', 'gua']; while (L.length < n) L.push('guest');
  for (let i = L.length - 1; i > 0; i--) { const j = pick(i + 1); [L[i], L[j]] = [L[j], L[i]]; }
  return L;
}

/* ---------- the rules ---------- */
// roles = a card for every seat. out = { seat: ... } for whoever has left the party.
export const inside = (roles, out) => roles.map((_, i) => i).filter((i) => !(out || {})[i]);
export function winner(roles, out) {
  const L = inside(roles, out), bad = L.filter((i) => roles[i] === 'imp').length;
  return !bad ? 'town' : bad >= L.length - bad ? 'imp' : '';
}
const top = (L) => { const n = {}; L.forEach((x) => { n[x] = (n[x] || 0) + 1; }); const most = Math.max(0, ...Object.values(n)); return { n, most, best: Object.keys(n).filter((k) => n[k] === most).map(Number) }; };
// picks = { seat: { x: who, t: when } }. The impostors' most common pick leaves, unless the Guardian picked the same person. When they disagree, the last pick decides.
export function nightEnds(roles, out, picks, first) {
  const L = inside(roles, out).filter((i) => picks[i] && picks[i].x >= 0), by = (r) => L.filter((i) => roles[i] === r), bad = first ? [] : by('imp').filter((i) => roles[picks[i].x] !== 'imp'), g = by('gua')[0];
  const { best } = top(bad.map((i) => picks[i].x)), hit = bad.filter((i) => best.includes(picks[i].x)).sort((a, b) => picks[b].t - picks[a].t)[0], target = hit === undefined ? -1 : picks[hit].x, guard = g === undefined ? -1 : picks[g].x;
  return { taken: target >= 0 && target !== guard ? target : -1, saved: target >= 0 && target === guard, guard };
}
// votes = [who each person inside picked], -1 = nobody. extra = what the people who are out picked: together they count as one vote.
export function voteEnds(votes, extra = []) {
  const e = top(extra), one = e.best.length === 1 ? e.best[0] : null, { n, best } = top(one === null ? votes : votes.concat(one));
  return { n, gallery: one, out: best.length === 1 ? best[0] : -1, tie: best.length > 1 };
}

/* ---------- sealing ---------- */
const b64 = (u) => btoa(String.fromCharCode(...u)), un = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const bytes = (t) => new TextEncoder().encode(t), text = (u) => new TextDecoder().decode(u);
export const newKeys = () => { const k = nacl.box.keyPair(); return { pub: b64(k.publicKey), sk: b64(k.secretKey) }; };
export const pubOf = (sk) => b64(nacl.box.keyPair.fromSecretKey(un(sk)).publicKey);
export const isPub = (p) => typeof p === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(p);
export const share = (pub, sk) => nacl.box.before(un(pub), un(sk));
export const BOX = { up: 8, down: 110 }; // the length every message is padded to
// once = a text that is different for every message between these two. Padded with spaces, so the length says nothing.
const nonce = (once) => nacl.hash(bytes(once)).slice(0, 24);
export const seal = (msg, once, key, size) => b64(nacl.box.after(bytes(msg.padEnd(size)), nonce(once), key));
export function unseal(box, once, key) { try { const m = nacl.box.open.after(un(box), nonce(once), key); return m ? text(m).trim() : null; } catch { return null; } }
export const upOnce = (tk, pid, t) => `up|${tk}|${pid}|${t}`, downOnce = (tk, pid, n) => `down|${tk}|${pid}|${n}`;
