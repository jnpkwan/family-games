// Links opened from Viber, Messenger, Instagram and the like land in a browser inside that app, where the camera, Google
// sign-in and saved names can fail. This hands the page to the phone's real browser: by itself once, then with a big button.
// No app has to allow it, so there are always written steps, a link to copy, and a way to carry on right here.
import { esc } from './common.js';

const KEY = 'gameshow-outside';
export function whereAmI(ua, touch = 0, standalone = false) {
  const android = /Android/.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const meta = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Barcelona/.test(ua), named = meta || /Viber|Line\/|MicroMessenger|Telegram|TikTok|musical_ly|BytedanceWebview|Snapchat/i.test(ua);
  // Real browsers on an iPhone always name themselves; a page inside an app doesn't. Android marks those pages with "wv".
  const bare = (android && /;\s*wv\)/.test(ua)) || (ios && !standalone && !/Version\/|CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|OPX\/|GSA\/|DuckDuckGo|Ddg\/|Brave|YaBrowser|SamsungBrowser/.test(ua));
  return { android, ios, meta, inApp: (android || ios) && (named || bare) };
}
// The link to hand over: the room's code, the game and a rehearsal stay in it, reload marks don't.
export function cleanURL(href) {
  const u = new URL(href), q = new URLSearchParams(); ['c', 'game', 'demo'].forEach((k) => { if (u.searchParams.has(k)) q.set(k, u.searchParams.get(k)); });
  u.hash = ''; u.search = q.toString(); return u.href;
}
export function outsideURL(href, android) {
  const u = new URL(href), bare = u.href.replace(/^https?:\/\//, ''), how = u.protocol.slice(0, -1);
  return android ? `intent://${bare}#Intent;scheme=${how};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end` : `x-safari-${how}://${bare}`;
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* the old way below */ }
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* no */ } t.remove(); return ok;
}
export function goOutside(title) {
  const w = whereAmI(navigator.userAgent, navigator.maxTouchPoints, !!navigator.standalone); if (!w.inApp) return;
  const mem = (v) => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
  if (mem() === 'stay') return;
  const link = cleanURL(location.href), to = outsideURL(link, w.android), name = w.android ? 'your browser' : 'Safari';
  const box = document.createElement('div'); box.className = 'outside';
  box.innerHTML = `<div><p class="eye">${esc(title)}</p><h1>Open this in ${name}</h1><a href="${esc(to)}">Open in ${name}</a><p>Nothing happened? Tap ••• or the share button on this screen and choose “Open in browser”. Or copy the link and paste it in ${name}.</p><button type="button" data-o="copy">Copy link</button><button type="button" data-o="stay" class="stay">Stay here</button></div>`;
  const css = document.createElement('style');
  css.textContent = `.outside{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99;overflow-y:auto;display:flex;background:var(--card,#3B1D7A);background-color:#3B1D7A;color:#fff;font-size:18px;line-height:1.35;text-align:center;padding:24px 20px}
.outside>div{margin:auto;width:100%;max-width:420px}.outside h1{font-size:36px;margin:6px 0 26px}.outside .eye{margin:0;opacity:.85;font-weight:600}
.outside a,.outside button{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;padding:10px 20px;border:0;border-radius:29px;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
.outside a{background:#fff;color:#1D1D1F;font-size:20px}.outside p{margin:22px 0}.outside button{background:rgba(255,255,255,.2);color:#fff}.outside .stay{background:none;font-weight:500;margin-top:6px}`;
  document.head.appendChild(css); document.body.appendChild(box);
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-o]'); if (!b) return;
    if (b.dataset.o === 'stay') { mem('stay'); box.remove(); return; }
    b.textContent = (await copy(link)) ? 'Copied!' : link;
  });
  // Facebook's apps on an iPhone refuse this, so there it waits for a tap instead of showing an error.
  if (!mem() && !(w.ios && w.meta)) { mem('tried'); setTimeout(() => { location.href = to; }, 400); }
}
