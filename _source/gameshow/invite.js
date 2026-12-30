// The way in: the link, its QR code and the four letters. The lobby shows them. In the middle of a round they're in the command center (Let somebody in, or the I key) and on every player's phone.
// Joining is always open: whoever scans gets a turn, a team or a card as soon as the game they land in has one to give.
import QRCode from 'qrcode';
import { rehearsal, roomCode } from './net.js';
import { sendLink } from './send.js';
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
