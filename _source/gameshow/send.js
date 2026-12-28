// "Send the link", to whatever app the other person has. One panel for every game, on the big screen and on every phone. Flight uses it too.
// Each app has a button of its own, and AirDrop and "More apps" open the device's own list, which holds everything else that's installed.
// A web page can't see which apps are there, and Messenger on an iPhone sometimes opens without the link. So every button copies the link as well, and the panel says to paste it.
// No imports: Flight's build (build-last-seen-in.mjs) puts this file in as it is.
const INK = 'fill="currentColor"', LINE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
// The brand marks come from Simple Icons (CC0).
const MARK = {
  messenger: '<path ' + INK + ' d="M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13"/>',
  viber: '<path ' + INK + ' d="M11.4 0C9.473.028 5.333.344 3.02 2.467 1.302 4.187.696 6.7.633 9.817.57 12.933.488 18.776 6.12 20.36h.003l-.004 2.416s-.037.977.61 1.177c.777.242 1.234-.5 1.98-1.302.407-.44.972-1.084 1.397-1.58 3.85.326 6.812-.416 7.15-.525.776-.252 5.176-.816 5.892-6.657.74-6.02-.36-9.83-2.34-11.546-.596-.55-3.006-2.3-8.375-2.323 0 0-.395-.025-1.037-.017zm.058 1.693c.545-.004.88.017.88.017 4.542.02 6.717 1.388 7.222 1.846 1.675 1.435 2.53 4.868 1.906 9.897v.002c-.604 4.878-4.174 5.184-4.832 5.395-.28.09-2.882.737-6.153.524 0 0-2.436 2.94-3.197 3.704-.12.12-.26.167-.352.144-.13-.033-.166-.188-.165-.414l.02-4.018c-4.762-1.32-4.485-6.292-4.43-8.895.054-2.604.543-4.738 1.996-6.173 1.96-1.773 5.474-2.018 7.11-2.03zm.38 2.602c-.167 0-.303.135-.304.302 0 .167.133.303.3.305 1.624.01 2.946.537 4.028 1.592 1.073 1.046 1.62 2.468 1.633 4.334.002.167.14.3.307.3.166-.002.3-.138.3-.304-.014-1.984-.618-3.596-1.816-4.764-1.19-1.16-2.692-1.753-4.447-1.765zm-3.96.695c-.19-.032-.4.005-.616.117l-.01.002c-.43.247-.816.562-1.146.932-.002.004-.006.004-.008.008-.267.323-.42.638-.46.948-.008.046-.01.093-.007.14 0 .136.022.27.065.4l.013.01c.135.48.473 1.276 1.205 2.604.42.768.903 1.5 1.446 2.186.27.344.56.673.87.984l.132.132c.31.308.64.6.984.87.686.543 1.418 1.027 2.186 1.447 1.328.733 2.126 1.07 2.604 1.206l.01.014c.13.042.265.064.402.063.046.002.092 0 .138-.008.31-.036.627-.19.948-.46.004 0 .003-.002.008-.005.37-.33.683-.72.93-1.148l.003-.01c.225-.432.15-.842-.18-1.12-.004 0-.698-.58-1.037-.83-.36-.255-.73-.492-1.113-.71-.51-.285-1.032-.106-1.248.174l-.447.564c-.23.283-.657.246-.657.246-3.12-.796-3.955-3.955-3.955-3.955s-.037-.426.248-.656l.563-.448c.277-.215.456-.737.17-1.248-.217-.383-.454-.756-.71-1.115-.25-.34-.826-1.033-.83-1.035-.137-.165-.31-.265-.502-.297zm4.49.88c-.158.002-.29.124-.3.282-.01.167.115.312.282.324 1.16.085 2.017.466 2.645 1.15.63.688.93 1.524.906 2.57-.002.168.13.306.3.31.166.003.305-.13.31-.297.025-1.175-.334-2.193-1.067-2.994-.74-.81-1.777-1.253-3.05-1.346h-.024zm.463 1.63c-.16.002-.29.127-.3.287-.008.167.12.31.288.32.523.028.875.175 1.113.422.24.245.388.62.416 1.164.01.167.15.295.318.287.167-.008.295-.15.287-.317-.03-.644-.215-1.178-.58-1.557-.367-.378-.893-.574-1.52-.607h-.018z"/>',
  whatsapp: '<path ' + INK + ' d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
  telegram: '<path ' + INK + ' d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>',
  text: '<path ' + INK + ' d="M12 2.5C5.9 2.5 1 6.4 1 11.3c0 2.9 1.7 5.4 4.3 7-.2 1.2-.9 2.4-2 3.4 2 0 3.9-.7 5.3-1.9 1.1.2 2.2.3 3.4.3 6.1 0 11-3.9 11-8.8S18.1 2.5 12 2.5z"/>',
  mail: '<rect ' + LINE + ' x="2" y="4.5" width="20" height="15" rx="3"/><path ' + LINE + ' d="M3 7l9 6.5L21 7"/>',
  airdrop: '<path ' + LINE + ' d="M5.3 19a9.7 9.7 0 1 1 13.4 0M8 15.9a5.7 5.7 0 1 1 8 0"/><path ' + INK + ' d="M12 11l6.5 11h-13z"/>',
  copy: '<path ' + LINE + ' d="M10 14a4.5 4.5 0 0 0 6.4 0l3.3-3.3a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.3 3.3a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3"/>'
};
const kind = () => {
  const ua = navigator.userAgent, android = /Android/.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), mac = !ios && /Macintosh/.test(ua);
  return { phone: android || ios, apple: ios || mac };
};
// [icon, name, colour, address]. An address of '' means a button that does something here.
function appsFor(url, text) {
  const { phone, apple } = kind(), e = encodeURIComponent, list = [
    ['messenger', 'Messenger', '#0866FF', phone ? `fb-messenger://share/?link=${e(url)}` : 'https://www.facebook.com/messages/'],
    ['viber', 'Viber', '#7360F2', `viber://forward?text=${e(text)}`]];
  if (phone || apple) list.push(['text', 'Text', '#1FA84A', `sms:?&body=${e(text)}`]); // this spelling works on iPhones and on Android
  if (apple && navigator.share) list.push(['airdrop', 'AirDrop', '#1486E8', '']);
  list.push(['whatsapp', 'WhatsApp', '#128C4B', `https://wa.me/?text=${e(text)}`], ['telegram', 'Telegram', '#1C8DC9', `https://t.me/share/url?url=${e(url)}&text=${e('Come play with us!')}`],
    ['mail', 'Email', '#5B6472', `mailto:?subject=${e('Come play with us!')}&body=${e(text)}`], ['copy', 'Copy link', '#1D1D1F', '']);
  return list;
}
async function copyIt(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* the old way below */ }
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; (panel || document.body).append(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* no */ } t.remove(); return ok;
}
const LOOK = `dialog.sendit{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(480px,calc(100vw - 24px));height:fit-content;max-width:none;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow-y:auto;overscroll-behavior:contain;border:0;padding:22px 20px 18px;border-radius:32px;background:#fff;color:#1D1D1F;font-size:17px;line-height:1.3;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.45);opacity:1;transform:none;transition:none;animation:sendit .4s cubic-bezier(.22,1,.36,1)}
@keyframes sendit{from{transform:translateY(40px);opacity:0}}dialog.sendit::backdrop{background:rgba(8,8,18,.55);opacity:1}
.sendit *{box-sizing:border-box}.sendit h2{margin:0;font-size:26px;font-weight:700;letter-spacing:-.035em;line-height:1.15;color:inherit;overflow-wrap:anywhere}.sendit p{margin:6px auto 0;font-size:17px;max-width:none;color:rgba(29,29,31,.72);text-wrap:balance}
.sendit .sd-code{width:min(200px,30vh);margin:14px auto 0;padding:0;border-radius:0;box-shadow:none;background:none}.sendit .sd-code svg{display:block;width:100%;height:auto}.sendit .sd-type b{color:#1D1D1F;font-size:1.3em;letter-spacing:.08em}.sendit .sd-type{overflow-wrap:anywhere;font-size:16px}
.sendit .sd-apps{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 6px;margin:18px 0 0}
.sendit .sd-apps>*{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;min-height:0;width:auto;margin:0;padding:0;border:0;border-radius:18px;background:none;box-shadow:none;color:#1D1D1F;font:inherit;font-size:15px;font-weight:500;line-height:1.15;letter-spacing:-.01em;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sendit .sd-apps i{display:grid;place-items:center;width:60px;height:60px;border-radius:18px;background:var(--c);color:#fff;transition:transform .2s}.sendit .sd-apps svg{width:32px;height:32px;display:block}.sendit .sd-apps>:active i{transform:scale(.92)}
.sendit .sd-said{min-height:2.6em;display:grid;place-items:center;margin-top:14px;color:#1D1D1F;font-weight:500;-webkit-user-select:text;user-select:text;overflow-wrap:anywhere}
.sendit .sd-foot{display:flex;gap:8px;margin-top:12px}.sendit .sd-foot button{flex:1;min-height:54px;margin:0;padding:10px 14px;border:0;border-radius:27px;font:inherit;font-size:18px;font-weight:600;cursor:pointer;background:#1D1D1F;color:#fff;box-shadow:none}.sendit .sd-foot .sd-more{background:rgba(29,29,31,.09);color:#1D1D1F}
.sendit :is(a,button):focus-visible{outline:3px solid #1486E8;outline-offset:3px}
@media (max-width:345px){.sendit .sd-apps i{width:52px;height:52px}.sendit .sd-apps>*{font-size:13px}.sendit .sd-apps{gap:12px 2px}}
@media (max-height:640px) and (max-aspect-ratio:1/1){dialog.sendit{padding:14px 16px 12px}.sendit .sd-code{width:23vh;margin-top:8px}.sendit .sd-apps{margin-top:10px;gap:8px 2px}.sendit .sd-apps i{width:50px;height:50px;border-radius:15px}.sendit h2{font-size:23px}.sendit .sd-type,.sendit p{margin-top:2px;font-size:15px}.sendit .sd-said{margin-top:6px}.sendit .sd-foot{margin-top:4px}.sendit .sd-foot button{min-height:48px}}
@media (min-width:1000px) and (min-height:700px){dialog.sendit{width:560px;padding:32px 32px 26px;font-size:19px}.sendit h2{font-size:32px}.sendit p{font-size:19px}.sendit .sd-apps>*{font-size:17px}.sendit .sd-apps i{width:72px;height:72px;border-radius:21px}.sendit .sd-apps svg{width:38px;height:38px}}
@media (max-height:560px) and (min-aspect-ratio:1/1){dialog.sendit{padding:16px 20px 14px}dialog.sendit.sd-two{width:min(720px,calc(100vw - 24px));display:grid;grid-template-columns:200px 1fr;gap:0 24px;align-items:center}.sd-two .sd-side{grid-row:1/9}.sendit .sd-code{width:min(180px,46vh);margin-top:6px}.sendit h2{font-size:22px}.sendit p{font-size:15px}.sendit .sd-apps{gap:8px 6px;margin-top:10px}.sendit .sd-apps i{width:46px;height:46px;border-radius:14px}.sendit .sd-apps svg{width:25px;height:25px}.sendit .sd-apps>*{gap:4px;font-size:14px}.sendit .sd-said{margin-top:6px;min-height:2.4em}.sendit .sd-foot{margin-top:6px}.sendit .sd-foot button{min-height:44px;font-size:16px}}
@media (prefers-reduced-motion:reduce){dialog.sendit{animation:none}}`;
let panel = null;
export const sending = () => !!panel;
export function stopSending() { const p = panel; if (!p) return; panel = null; if (p.close && p.open) p.close(); p.remove(); }
// Somebody just came in: the panel says so and stays, because there may be more people to send it to.
export const sendingTo = (name) => { if (panel) panel.querySelector('h2').textContent = `${name} is in!`; };
// url = the link. code = its QR code (SVG) and typed = how to type it, for a screen that isn't showing those already.
export function sendLink({ url, code = '', typed = '' }) {
  stopSending(); if (!document.getElementById('senditcss')) { const s = document.createElement('style'); s.id = 'senditcss'; s.textContent = LOOK; document.head.append(s); }
  const text = `Come play with us! Tap this and type your name: ${url}`, list = appsFor(url, text), d = panel = document.createElement('dialog'), { phone } = kind();
  d.className = `sendit${code ? ' sd-two' : ''}`; d.setAttribute('aria-label', 'Send the link');
  const inside = ([id, name, c]) => `<i style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${MARK[id]}</svg></i>${name}`;
  d.innerHTML = `${code ? `<div class="sd-side"><h2>Invite a friend</h2><div class="sd-code">${code}</div><p class="sd-type">${typed}</p></div>` : '<h2>Send the link</h2>'}<div class="sd-apps">${list.map((a, i) => (a[3] ? `<a data-app="${i}" target="${/^https/.test(a[3]) ? '_blank' : '_top'}" rel="noopener">${inside(a)}</a>` : `<button type="button" data-app="${i}">${inside(a)}</button>`)).join('')}</div><p class="sd-said" role="status">They tap it, type their name, and they’re in.</p><div class="sd-foot">${navigator.share ? '<button type="button" class="sd-more" data-more>More apps</button>' : ''}<button type="button" data-done>Close</button></div>`;
  d.querySelectorAll('a[data-app]').forEach((a) => { a.href = list[a.dataset.app][3]; });
  const say = (t) => { d.querySelector('.sd-said').textContent = t; };
  // Only the link goes along: with words beside it, AirDrop sends a note instead of opening the page.
  const sheet = () => navigator.share({ url }).catch((e) => { if (!e || e.name !== 'AbortError') copyIt(url).then((ok) => say(ok ? 'That list didn’t open. The link is copied, so you can paste it anywhere.' : url)); });
  d.addEventListener('click', (e) => {
    if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) stopSending(); return; } // the dark part around it
    if (e.target.closest('[data-done]')) return stopSending(); if (e.target.closest('[data-more]')) return void sheet();
    const b = e.target.closest('[data-app]'); if (!b) return; const [id, name] = list[b.dataset.app];
    if (id === 'airdrop') { say('Pick AirDrop in the list that opens.'); return void sheet(); }
    copyIt(url).then((ok) => {
      if (id === 'copy') return say(ok ? 'Copied. Paste it anywhere.' : url);
      if (id === 'messenger' && !phone) return say(ok ? 'The link is copied. Pick a chat and paste it.' : url);
      say(ok ? `No link in the message, or ${name} didn’t open? The link is copied, so just paste it.` : `${name} didn’t open? Try another one.`);
    });
  });
  // The big screen listens for keys as well: the space bar would start the next round.
  d.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); stopSending(); } });
  d.addEventListener('close', () => { if (panel === d) stopSending(); });
  document.body.append(d); if (d.showModal) d.showModal(); else { d.setAttribute('open', ''); d.style.zIndex = 99; }
}
