// Where a phone points, from its motion sensors. No page in here, so the tests can feed it made-up hands.
// The phone is held like a remote: its top edge is the tip of the sword. deviceorientation says how the phone is turned (alpha, beta, gamma, in the order Z X Y), and the
// direction of the top edge follows from alpha and beta alone. So it doesn't matter how the phone is rolled in the hand.
//   across = how far right of the middle of the big screen it points, in degrees. down = how far below it.
// "The middle" is wherever the phone pointed when its player said so. Up and down come from gravity and stay true. Left and right have nothing to hold on to, so they drift
// a little. LEAN corrects that by itself: people look at the middle on average, so the middle slowly follows where they point.
// A phone that points beside the screen says nothing about that, so then it stays. In a game in which everybody has a side of their own people don't look at the middle on average, but at their own side: aim.rest says where that is
// (as x, a place on the big screen). A game that can't say it has to switch this off (lean: Infinity), or the middle walks away from them.
//   x, y = the same as a place on the big screen, a moment ahead (LEAD): HALF is its left or right edge, whoever points and wherever they sit. setup.js finds out how wide the screen is for somebody (wide, in degrees).
import { HALF, WIDE } from './fit.js';
const RAD = Math.PI / 180, turn = (a) => ((a + 540) % 360 + 360) % 360 - 180;
export const LEAN = 50, NEAR = 24; // seconds, and how close to the middle it has to be to count
// What the hand does now is seen later: the message travels, the picture is drawn, and a projector takes its time as well. So a pointer that moves is shown where the hand will be this many milliseconds on.
// A hand that's nearly still (under SLOW degrees a second) gets nothing added, or every shake would show, and nobody is ever shown further ahead than FAR degrees.
export const LEAD = 40; const SLOW = 12, FAR = 3;
const BRIEF = 4000, THERE = 12; // after a hole this short (ms), a phone that still points nearly where it did (degrees) hasn't lost anything
const JUMP = 24, CALM = 220, WILD = 1300, GAP = 1500; // a jump of this many degrees between two readings, out of a calm hand and quicker than any arm (degrees a second), is the sensor finding its bearings and not a swing

export function direction(alpha, beta) {
  const a = alpha * RAD, b = beta * RAD, x = -Math.sin(a) * Math.cos(b), y = Math.cos(a) * Math.cos(b), z = Math.sin(b);
  return { yaw: Math.atan2(-x, y) / RAD, pitch: Math.asin(Math.max(-1, Math.min(1, z))) / RAD };
}
// Takes the shake out of a hand that holds still, and leaves a swing alone (the "one euro" filter).
function steady(soft) {
  let v = null, s = 0;
  const mix = (dt, f) => { const r = 2 * Math.PI * f * dt; return r / (r + 1); };
  return { go(x, dt) { if (v === null || !(dt > 0)) { v = x; s = 0; return v; } s += ((x - v) / dt - s) * mix(dt, 4); v += (x - v) * mix(dt, soft() + .15 * Math.abs(s)); return v; }, clear() { v = null; s = 0; } };
}

/** hz = how much of a small shake comes through: higher shows more of it, and sooner. lean = how slowly the middle follows, in seconds; Infinity = never, for a game in which people hold still beside the middle.
 * lead = how far ahead x and y are, in milliseconds. 0 for a game in which people draw a line, or in which the speed of the hand itself counts. It can change along the way (aim.lead). */
export function makeAim({ hz = 2.6, lean = LEAN, lead = LEAD } = {}) {
  let mid = null, raw = null, at = 0, speed = 0, ups = 0, wide = WIDE.usual, slip = 0; // slip = how far the sensor has jumped by itself
  // From the back of a room a shaky hand moves the pointer further, so it's held a little calmer there.
  const soft = () => hz * Math.max(.5, Math.min(1, wide / WIDE.usual)), fx = steady(soft), fy = steady(soft), drift = [], here = () => ({ yaw: turn(raw.yaw - slip), pitch: raw.pitch });
  let vx = 0, vy = 0; const ahead = () => { const v = Math.hypot(vx, vy); return v <= SLOW ? 0 : Math.min(A.lead / 1000, FAR / v) * Math.min(1, (v - SLOW) / SLOW); };
  const A = {
    across: 0, down: 0, lead, rest: 0,
    get speed() { return speed; },
    get x() { return (A.across + vx * ahead()) / wide * HALF; }, get y() { return (A.down + vy * ahead()) / wide * HALF; },
    /** From degrees ({ x, y }: across and down) to a place on the big screen. */
    place: (p) => p && { ...p, x: p.x / wide * HALF, y: p.y / wide * HALF },
    /** How wide the screen is for whoever holds this phone: degrees from its middle to its side. */
    get wide() { return wide; }, set wide(w) { if (Number.isFinite(w)) wide = Math.max(WIDE.least, Math.min(WIDE.most, w)); },
    /** Which way it points right now, as it comes from the sensor, without the sensor's own jumps. */
    get now() { return raw && here(); }, get ready() { return !!mid; }, get heard() { return !!raw; },
    /** How far off the middle had gone each time somebody lined up again, in degrees. */
    drift,
    /** One reading. t in milliseconds. 'lost' = the sensor was away for a while (a locked phone), so the middle may be wrong now. */
    feed(alpha, beta, gamma, t) {
      if (![alpha, beta, t].every(Number.isFinite)) return ''; const d = direction(alpha, beta), gap = raw ? t - at : 0, dt = gap / 1000; let word = '';
      if (raw) {
        if (gap <= 0) return ''; const jump = turn(d.yaw - raw.yaw), move = Math.hypot(jump * Math.cos(d.pitch * RAD), d.pitch - raw.pitch), flat = Math.abs(d.pitch) < 60;
        if (gap > GAP) { word = gap < BRIEF && move < THERE ? '' : 'lost'; speed = vx = vy = 0; fx.clear(); fy.clear(); }
        else if (flat && gap < 60 && speed < CALM && Math.abs(jump) > JUMP && Math.abs(jump) / dt > WILD && Math.abs(d.pitch - raw.pitch) < 6) { slip = turn(slip + jump); fx.clear(); vx = vy = 0; }
        else speed += (move / dt - speed) * .6;
      }
      raw = d; at = t; if (!mid) return word;
      // Steeply up or down, left and right mean nothing, so it counts for less there.
      const h = here(), off = turn(h.yaw - mid.yaw) + A.rest / HALF * wide, lvl = Math.cos(Math.max(-80, Math.min(80, d.pitch)) * RAD);
      if (Math.abs(A.across) <= wide && Math.abs(A.down) <= wide * .6 && Math.abs(off) < NEAR && Math.abs(d.pitch - mid.pitch) < NEAR && dt > 0 && dt < .2) mid.yaw = turn(mid.yaw + off * dt / lean);
      const ox = A.across, oy = A.down; A.across = fx.go(-turn(h.yaw - mid.yaw) * lvl, dt); A.down = fy.go(mid.pitch - d.pitch, dt);
      if (dt > 0 && dt < .2) { const m = 1 - Math.exp(-50 * dt); vx += ((A.across - ox) / dt - vx) * m; vy += ((A.down - oy) / dt - vy) * m; } return word;
    },
    /** The player says: this is the middle. to = where it is instead, when it's known better than from where the phone points right now. */
    center(to) { if (!raw) return false; const h = to || here(); if (mid) drift.push(+turn(h.yaw - mid.yaw).toFixed(1)); mid = { yaw: h.yaw, pitch: h.pitch }; fx.clear(); fy.clear(); A.across = A.down = vx = vy = 0; ups++; return true; },
    /** How this phone is lined up, in the sensor's own numbers, so another page on the same phone can take it over (the host's phone, ../gameshow/desk-remote.js). */
    get state() { return mid && { yaw: turn(mid.yaw + slip), pitch: mid.pitch, wide }; },
    adopt(s) { if (!s || !raw) return false; A.wide = s.wide; return A.center({ yaw: turn(s.yaw - slip), pitch: s.pitch }); },
    get ups() { return ups; }
  };
  return A;
}
