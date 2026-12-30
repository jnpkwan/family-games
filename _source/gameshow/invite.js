// The way in: the link, its QR code and the four letters. The lobby shows them, and so can the host's screen (I) and every player's phone in the middle of a round.
// Joining is always open: whoever scans gets a turn, a team or a card as soon as the game they land in has one to give.
import QRCode from 'qrcode';
import { rehearsal, roomCode } from './net.js';
import { sendLink, sending, sendingTo } from './send.js';
const link = () => { const u = new URL('./', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; return u.href; };
const short = () => new URL('./', location.href).href.replace(/^https?:\/\//, '').replace(/\/$/, '');
let made = '', svg = ''; // an SVG is made right away, so there's no waiting for it
export const qr = () => { const u = link(); if (made !== u) { made = u; QRCode.toString(u, { type: 'svg', margin: 1, color: { dark: '#0D1230', light: '#FFFFFF' } }, (e, s) => { svg = e ? '' : s; }); } return svg; };
// Any other address as a code to scan (the dashboard's, in host.js).
export const qrOf = (u) => { let s = ''; QRCode.toString(u, { type: 'svg', margin: 1, color: { dark: '#0D1230', light: '#FFFFFF' } }, (e, x) => { s = e ? '' : x; }); return s; };
export const typeIt = () => (rehearsal ? short() : `or go to ${short()}<br> and type <b>${roomCode()}</b>`);
// The button that opens it: somebody with a plus.
export const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="9.5" cy="7.5" r="4"/><path d="M2 20.5c.5-4 3.5-6 7.5-6 1.7 0 3.2.4 4.4 1.1M19 12.5v7M15.5 16h7"/></svg>';
// Messenger, Viber, text, AirDrop and the rest (send.js). scan = with the code to scan above it, on a screen that isn't showing one.
export const share = (scan) => sendLink(scan ? { url: link(), code: qr(), typed: typeIt() } : { url: link() });
const small = () => matchMedia('(max-width:900px),(max-height:560px)').matches; // the same sizes as the card in host.html

// The card on the host's screen. The game carries on under it, in a corner of a big screen. On a phone it's the panel with the apps right away.
// A few seconds after somebody comes in it goes away by itself. count() = how many are in, newest() = who came in last.
const STAY = 8000;
export function makeInvite({ button, count, newest }) {
  const e = document.createElement('div'); e.id = 'invite'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Invite somebody'); document.body.append(e);
  let had = 0, t = 0;
  const show = (on) => {
    clearTimeout(t); if (on === !e.hidden) return; e.hidden = !on; button.setAttribute('aria-expanded', String(on)); if (!on) return; had = count();
    e.innerHTML = `<div><h2>Scan to join</h2><div class="qr">${qr()}</div><p class="url">${typeIt()}</p><div class="row"><button type="button" data-send>Send the link</button><button type="button" data-shut>Close</button></div></div>`;
  };
  e.onclick = (x) => { const b = x.target.closest('[data-send]'); if (b) share(); else if (x.target === e || x.target.closest('[data-shut]')) show(false); };
  return {
    show, flip: () => { if (!small()) return show(e.hidden); had = count(); share(true); },
    // Somebody came in, or left.
    look() { if (e.hidden && !sending()) return; const n = count(); if (n > had) { sendingTo(newest()); if (e.hidden) { had = n; return; } e.querySelector('h2').innerHTML = `${newest()} is in!`; clearTimeout(t); t = setTimeout(() => show(false), STAY); } had = n; }
  };
}
