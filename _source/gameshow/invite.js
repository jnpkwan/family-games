// The way in: the link, its QR code and the four letters. The lobby shows them, and so can the host's screen (I) and every player's phone in the middle of a round.
// Joining is always open: whoever scans gets a turn, a team or a card as soon as the game they land in has one to give.
import QRCode from 'qrcode';
import { rehearsal, roomCode } from './net.js';
const link = () => { const u = new URL('./', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; return u.href; };
const short = () => new URL('./', location.href).href.replace(/^https?:\/\//, '').replace(/\/$/, '');
let made = '', svg = ''; // an SVG is made right away, so there's no waiting for it
export const qr = () => { const u = link(); if (made !== u) { made = u; QRCode.toString(u, { type: 'svg', margin: 1, color: { dark: '#0D1230', light: '#FFFFFF' } }, (e, s) => { svg = e ? '' : s; }); } return svg; };
export const typeIt = () => (rehearsal ? short() : `or go to ${short()}<br> and type <b>${roomCode()}</b>`);
// b = the button that was tapped. It says so when the link was copied instead.
export function share(b, title) {
  const url = link(); if (navigator.share) return void navigator.share({ title, url }).catch(() => {});
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => { b.textContent = 'Link copied'; }, () => { b.textContent = url; }); else b.textContent = url;
}

// The card on the host's screen. The game carries on under it. On a big screen it sits in a corner; on a phone it takes the middle.
// A few seconds after somebody comes in it goes away by itself. count() = how many are in, newest() = who came in last.
const STAY = 8000;
export function makeInvite({ button, title, count, newest }) {
  const e = document.createElement('div'); e.id = 'invite'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Invite somebody'); document.body.append(e);
  let had = 0, t = 0;
  const show = (on) => {
    clearTimeout(t); if (on === !e.hidden) return; e.hidden = !on; button.setAttribute('aria-expanded', String(on)); if (!on) return; had = count();
    e.innerHTML = `<div><h2>Scan to join</h2><div class="qr">${qr()}</div><p class="url">${typeIt()}</p><div class="row"><button type="button" data-send>Send the link</button><button type="button" data-shut>Close</button></div></div>`;
  };
  e.onclick = (x) => { const b = x.target.closest('[data-send]'); if (b) share(b, title); else if (x.target === e || x.target.closest('[data-shut]')) show(false); };
  return {
    show, open: () => !e.hidden, flip: () => show(e.hidden),
    // Somebody came in, or left.
    look() { if (e.hidden) return; const n = count(); if (n > had) { e.querySelector('h2').innerHTML = `${newest()} is in!`; clearTimeout(t); t = setTimeout(() => show(false), STAY); } had = n; }
  };
}
