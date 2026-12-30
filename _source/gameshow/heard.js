// Words the host said mean the same as an answer on the board (accept.js). This device keeps them, so next time that question comes up they count by themselves.
// Only for that one answer of that one question: what fits here could be wrong somewhere else.
const KEY = 'gameshow-heard', MOST = 300, id = (q, answer) => `${q}|${answer}`.toLowerCase().replace(/[^a-z0-9|]+/g, ' ').slice(0, 160);
const all = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
export const heard = (q, answer) => { const L = all()[id(q, answer)]; return Array.isArray(L) ? L : []; };
export function hear(q, answer, word) {
  const o = all(), k = id(q, answer), L = heard(q, answer), w = String(word || '').trim().slice(0, 60); if (!w || L.includes(w)) return; delete o[k]; o[k] = L.concat(w).slice(-8);
  const keys = Object.keys(o); keys.slice(0, Math.max(0, keys.length - MOST)).forEach((x) => delete o[x]); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* full, or a private window: it still counts tonight */ }
}
