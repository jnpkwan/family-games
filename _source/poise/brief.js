// What a waiter has to know before a round: how it works in the first one, and what's new in the others. The big screen and the phones show the same, like in Haul (gameshow/movers-brief.js).
import * as art from './art.js';
import { CAKES, ROUNDS } from './rules.js';
import * as folk from './folk.js';
const { TEAM } = art;
export const NAMES = ['The first dance', 'The wedding cake', 'Lights out'];
export const STEPS = ['<b>Hold</b> on a cake to carry it. Go slowly, or it falls.', '<b>Tap</b> a rival’s cake to tip it, or a friend’s to steady it.', '<b>Tap</b> the dancers to send them into a rival.'];
export const NEWS = [null, `<b>It takes two.</b> Both hold on, then walk together. It’s worth ${CAKES.wedding.pts}.<br><b>Toss a small cake.</b> Flick your phone and let go. A friend can catch it, and so can a rival.`, `<b>Only candles light the room.</b> And there’s one royal cake in the middle, for two of you. It’s worth ${CAKES.royal.pts}.`];
export const WAIT = '<b>Read it, then tap “I’m ready” on your phone.</b>';
// The three things to know, drawn with the things themselves. live() = still to be seen, sec() = the time.
export function lesson(c, i, { live, sec }) {
  const x = c.getContext('2d'); c.width = 440; c.height = 300; const go = () => { if (!live()) return; const t = sec(), q = t % 1.6, down = i === 0 ? 1 : q < .18 ? 1 : 0, k = Math.exp(-q * 2.2) * Math.sin(q * 9); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 440, 300); x.scale(1420, 1420); x.save(); x.translate(.155, .15);
    if (i === 0) { const X = Math.sin(t * 1.3) * .03; x.save(); x.translate(X, .05); x.scale(.00082, .00082); folk.waiter(x, 0, 0, 190, { t, pose: 'lift', team: 0, n: 1, dir: Math.sign(Math.cos(t * 1.3)), speed: .8 }); x.restore(); x.translate(X, -.104 + .0); x.scale(.5, .5); art.cake(x, 'layers', 0, -Math.cos(t * 1.3) * .22); } if (i === 1) art.cake(x, 'tower', 0, k * 1.1); if (i === 2) { const fly = q < 1.1; x.translate(fly ? -.06 + q * .11 : .06 - (q - 1.1) * .24, .02); folk.couple(x, { x: 0, y: 0, a: t * (fly ? 9 : 2), look: 1 }, t, fly); } x.restore();
    x.save(); x.translate(.262, .155); x.rotate(-.25); x.fillStyle = '#14283A'; x.beginPath(); x.roundRect(-.019, -.04, .038, .07, .008); x.fill(); x.fillStyle = '#B7D5E6'; x.beginPath(); x.roundRect(-.0155, -.035, .031, .06, .005); x.fill(); x.fillStyle = TEAM[0].c; x.globalAlpha = down ? 1 : .35; x.beginPath(); x.arc(0, -.004, down ? .0105 : .0075, 0, 7); x.fill(); x.restore(); requestAnimationFrame(go); }; go();
}
// Two friends who throw each other a cake, back and forth.
function toss(x, t, body) {
  const q = t % 4, back = q > 2, k = Math.max(0, Math.min(1, (q % 2 - .9) / .8)), at = [590, 890], a = at[+back], b = at[+!back]; x.fillStyle = 'rgba(16,34,49,.12)'; x.fillRect(478, 20, 3, 340);
  at.forEach((X, i) => body(x, 0, X, 385, 175, { t: t + i * .3, pose: (i === +back ? k < .1 : k > .8) ? 'lift' : 'stand', dir: 0, speed: 0 }, i)); x.save(); x.translate(a + (b - a) * k, 205 - Math.sin(k * Math.PI) * 95); x.translate(0, -45); x.rotate((back ? -1 : 1) * k * Math.PI * 2); x.translate(0, 45); x.scale(1050, 1050); art.cake(x, 'layers', 0); x.restore();
}
// What's new in a round: the cake that two carry together, or the dark with the cake both crews want in the middle. body(x, side, X, Y, h, how) draws somebody of a crew.
export function scene(c, no, { live, sec, body = (x, s, X, Y, h, o, i = 0) => folk.waiter(x, X, Y, h, { ...o, team: s, n: 1 + s * 2 + i }) }) {
  const x = c.getContext('2d'), rule = ROUNDS[no]; c.width = 1000; c.height = 420;
  const go = () => { if (!live()) return; const t = sec(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1000, 420); x.translate(0, 20);
    if (rule.dark) { const X = 500 + Math.sin(t * .9) * 330; x.fillStyle = '#4E7896'; x.fillRect(0, -20, 1000, 420); for (let i = 0; i < 4; i++) { x.save(); x.scale(1900, 1900); folk.couple(x, { x: .075 + i * .126, y: .16 + (i % 2) * .025, a: t * 2 + i, look: i }, t, false); x.restore(); } body(x, 0, X, 360, 205, { t, pose: 'lift', dir: Math.sign(Math.cos(t * .9)), speed: .8 }); x.save(); x.translate(X, 360 - 210); x.scale(1300, 1300); art.cake(x, 'layers', 0, -Math.cos(t * .9) * .15); x.restore(); const g = x.createRadialGradient(X, 190, 60, X, 190, 250); g.addColorStop(0, 'rgba(7,19,31,0)'); g.addColorStop(1, 'rgba(7,19,31,.9)'); x.fillStyle = g; x.fillRect(0, -20, 1000, 420); const r = x.createRadialGradient(500, 300, 20, 500, 300, 190); r.addColorStop(0, 'rgba(255,233,184,.55)'); r.addColorStop(1, 'rgba(255,233,184,0)'); x.fillStyle = r; x.fillRect(250, -20, 500, 420); x.save(); x.translate(500, 382); x.scale(1050, 1050); art.cake(x, 'royal', 0, Math.sin(t * 2.6) * .05); x.restore(); }
    else if (rule.two) { const X = 235 + Math.sin(t * .8) * 75; [0, 1].forEach((i) => body(x, 0, X + (i ? 1 : -1) * 74, 385, 190, { t: t + i * .2, pose: 'lift', dir: Math.sign(Math.cos(t * .8)), speed: .7 }, i)); x.save(); x.translate(X, 198); x.scale(1250, 1250); art.cake(x, 'wedding', 0, -Math.cos(t * .8) * .13); x.restore(); toss(x, t, body); } requestAnimationFrame(go); }; go();
}
