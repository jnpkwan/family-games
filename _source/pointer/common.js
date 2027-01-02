// The little helpers the pointer games need from ../gameshow/common.js. That file brings every game's rules along, and a phone shouldn't have to load all of them to be a sword. Their builds use this one instead.
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const initial = (name) => ([...String(name)].find((c) => /[\p{L}\p{N}]/u.test(c)) || '🎉').toUpperCase();
export function keepAwake() {
  let lock = null, busy = false;
  const ask = async () => { if (busy || !navigator.wakeLock || document.visibilityState !== 'visible' || (lock && !lock.released)) return; busy = true; try { lock = await navigator.wakeLock.request('screen'); } catch { /* low battery or unsupported */ } busy = false; };
  document.addEventListener('click', ask); document.addEventListener('visibilitychange', ask);
}
export function watchConnection(net) {
  const el = document.createElement('div'); el.className = 'offline'; el.hidden = true; el.setAttribute('role', 'status'); el.textContent = 'No connection. Check the Wi-Fi…'; document.body.appendChild(el);
  let t = 0; net.onConn((ok) => { clearTimeout(t); if (ok) el.hidden = true; else t = setTimeout(() => { el.hidden = false; }, 4000); });
}
