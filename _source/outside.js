// A link opened from Viber, Messenger, Instagram and the like lands in a small browser inside that app, where sound, saved games and the
// camera can fail. This hands the page to the phone's real browser: by itself once, then with a big button. No app has to allow it,
// so there are always written steps, a link to copy, and a way to carry on right here. Used by the landing page and by Passage.
const KEY = 'family-games-outside';
export function whereAmI(ua, touch = 0, standalone = false) {
  const android = /Android/.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const meta = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Barcelona/.test(ua), named = meta || /Viber|Line\/|MicroMessenger|Telegram|TikTok|musical_ly|BytedanceWebview|Snapchat/i.test(ua);
  // Real browsers on an iPhone always name themselves; a page inside an app doesn't. Android marks those pages with "wv".
  const bare = (android && /;\s*wv\)/.test(ua)) || (ios && !standalone && !/Version\/|CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|OPX\/|GSA\/|DuckDuckGo|Ddg\/|Brave|YaBrowser|SamsungBrowser/.test(ua));
  return { android, ios, meta, inApp: (android || ios) && (named || bare) };
}
/** The same address, room code included, written so that the phone opens it in its own browser. */
export function outsideURL(href, android) {
  const u = new URL(href); u.hash = '';
  const bare = u.href.replace(/^https?:\/\//, ''), how = u.protocol.slice(0, -1);
  return android ? `intent://${bare}#Intent;scheme=${how};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end` : `x-safari-${how}://${bare}`;
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* the old way below */ }
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* no */ } t.remove(); return ok;
}
export function goOutside() {
  const w = whereAmI(navigator.userAgent, navigator.maxTouchPoints, !!navigator.standalone); if (!w.inApp) return;
  const mem = v => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
  if (mem() === 'stay') return;
  const to = outsideURL(location.href, w.android), name = w.android ? 'your browser' : 'Safari', link = location.href.split('#')[0];
  const box = document.createElement('div'); box.className = 'outside';
  box.innerHTML = `<div><h1>Open this in ${name}</h1><p>The game works best there.</p><a>Open in ${name}</a><p>Nothing happened? Tap ••• or the share button on this screen, then “Open in browser”. Or copy the link and paste it in ${name}.</p><button type="button" data-o="copy">Copy link</button><button type="button" data-o="stay" class="stay">Stay here</button></div>`;
  box.querySelector('a').href = to;
  const css = document.createElement('style');
  css.textContent = `.outside{position:fixed;inset:0;z-index:99;overflow-y:auto;display:flex;background:linear-gradient(#0F62B4,#2D8FDD);color:#fff;font-size:18px;line-height:1.35;text-align:center;padding:24px 20px}
.outside>div{margin:auto;width:100%;max-width:420px}.outside h1{font-size:38px;line-height:1.05;letter-spacing:-.045em;font-weight:700;margin:0 0 12px;color:#fff}.outside p{margin:0 0 22px;color:#fff;max-width:none}
.outside a,.outside button{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;padding:10px 20px;border:0;border-radius:29px;font:inherit;font-weight:600;text-decoration:none;cursor:pointer}
.outside a{background:#fff;color:#1D1D1F;font-size:21px;margin-bottom:26px}.outside button{background:rgba(255,255,255,.2);color:#fff;overflow-wrap:anywhere}.outside .stay{background:none;font-weight:500;text-decoration:underline;margin-top:6px}`;
  document.head.append(css); document.body.append(box);
  box.addEventListener('click', async e => {
    e.stopPropagation();
    const b = e.target.closest('[data-o]'); if (!b) return;
    if (b.dataset.o === 'stay') { mem('stay'); box.remove(); return; }
    b.textContent = (await copyText(link)) ? 'Copied!' : link;
  });
  // Facebook's apps on an iPhone refuse this, so there it waits for a tap instead of showing an error.
  if (!mem() && !(w.ios && w.meta)) { mem('tried'); setTimeout(() => { location.href = to; }, 400); }
}
