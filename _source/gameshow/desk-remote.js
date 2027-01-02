// The host's phone as the remote of the big screen, and as a player's phone at the same time. It's all one page (desk.html), so the phone asks for its motion sensors once a night and is lined up once:
//   dash  = the command center, as it always was
//   line  = lining up with the big screen (../pointer/setup.js)
//   point = the remote: the whole glass is one button, and it presses whatever is lit on the big screen (../remote/screen.js)
//   mine  = this person's own player page, in a frame. In there a game finds this page's sensors and aim (HOST_SENSE, HOST_AIM), and doesn't ask for anything again
// It changes over by itself: a round that starts brings up the player page, and the end of the round brings back the remote. In the middle of a round nothing here reaches the big screen,
// until the host holds the Host button. Then the round waits, and the remote works until they go on.
import { net, rehearsal } from './net.js';
import { callScreen } from './tide-link.js';
import { sign } from './desk-wire.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { MOST } from '../pointer/wire.js';
import { through, say, told, hello, KEEP, ROUND } from '../remote/wire.js';
import { esc, NAMES } from './common.js';
import { sfx } from './sound.js';

const HOLD = 650, CALM = 800, SWIPE = 56, STILL = 26; // ms to hold Host, ms after a change in which a tap means nothing, how far a swipe goes, and how far a tap may slip, in pixels
const PLAYS = `gameshow-host-plays${rehearsal ? '-demo' : ''}`, mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { /* private mode */ } return v || ''; };
const OWN = { charm: 'Charm', poise: 'Poise', dusk: 'Dusk' }; // the games with a phone page and a room of their own. Fathom is in the family's room (guests.js): the player page goes there by itself
const clock = () => performance.now(), me = new URLSearchParams(location.search).get('me');

/** room, from, key() as in desk.js. linked() = the big screen has let this phone in. draw() = draw the command center again. */
export function makeRemote({ room, from, key, linked, draw }) {
  const box = document.createElement('div'); box.id = 'rm'; box.dataset.view = 'dash';
  box.innerHTML = `<section id="line" hidden></section>
    <section id="rmpoint" hidden><div class="rm-aim"><i></i><i></i><i></i></div><h1></h1><p></p><div class="rm-row"><button type="button" class="main" data-rm="go" hidden>Go on with the round</button><button type="button" data-rm="mine">My player page</button><button type="button" data-rm="dash">Command center</button><button type="button" data-rm="again">Line up again</button></div></section>
    <section id="rmask" hidden><h1>Are you playing too?</h1><p>If you are, this phone turns into your player page when a round starts, and back into the remote when it’s over.</p><div class="rm-row"><button type="button" class="main" data-rm="yes">Yes, I’m playing</button><button type="button" data-rm="no">No, I only host</button></div></section>
    <section id="rmhelp" hidden><h1></h1><p></p><div class="rm-row"><button type="button" class="main" data-rm="on">Try again</button><button type="button" data-rm="dash">Command center</button></div></section>
    <div id="rmmine" hidden></div><button type="button" id="rmhost" hidden><b></b><span>Hold for Host</span></button>`;
  document.body.append(box); const $ = (q) => box.querySelector(q), P = $('#rmpoint'), host = $('#rmhost');
  let view = 'dash', after = 'point', on = false, line = null, W = null, heardAt = -1e9, no = 0, sent = [], n = 0, did = [], good = false, frame = null, src = '', changed = -1e9, sentAt = 0, was = '', greetAt = 0, mark = '', plays = mem(PLAYS);
  const ears = [];

  /* ---------- the sensors and the aim, for this page and the one in the frame ---------- */
  const setup = makeSetup({ root: $('#line'), ink: '#15131C', aim: { lean: Infinity }, sound: (k) => sfx.play(k === 'good' ? 'pop' : 'step'), fresh: () => { sent = []; }, done: () => { good = true; spread(); if (view === 'line') show(after === 'line' ? 'point' : after); }, silent: () => help('none') }), aim = setup.aim;
  const spread = () => { try { if (frame && frame.contentWindow) frame.contentWindow.dispatchEvent(new Event('hostaim')); } catch { /* still loading */ } };
  window.HOST_SENSE = (f) => { ears.push(f); return () => { const i = ears.indexOf(f); if (i >= 0) ears.splice(i, 1); }; };
  window.HOST_AIM = { state: () => (good ? aim.state : null), take: (s) => { if (!aim.adopt(s)) return; good = true; if (view === 'line') show(after); } };
  // The player page lines up again at the start of a round, so what it knows is newer.
  const learn = () => { try { const s = frame && frame.contentWindow.AIM_NOW && frame.contentWindow.AIM_NOW(); if (s) aim.adopt(s); } catch { /* it's gone */ } };
  let listening = false; function listen() {
    if (listening) return; listening = true;
    sense((a, b, c, t) => { const w = setup.feed(a, b, c, t); if (w === 'lost') { good = false; if (view === 'point') { after = 'point'; setup.lost(); show('line'); } }
      const late = clock() - t; ears.slice().forEach((f) => { try { f(a, b, c, late); } catch { /* a page that's gone */ } });
      if (view === 'point' || (view === 'line' && setup.live)) { no++; sent.push({ x: aim.x, y: aim.y, t }); if (sent.length > MOST) sent.shift(); send(t); } });
  }

  /* ---------- the line to the big screen ---------- */
  const how = () => (document.hidden ? 'z' : view === 'line' ? setup.how : view === 'point' && !asleep() ? 'p' : 'z');
  function send(t = clock()) { if (!line) return; sentAt = t; line.send(say(how(), no, line.rtt, line.up() ? sent.slice(-3) : sent.slice(-5), n, did)); }
  function press(c) { n = (n + 1) % ROUND; did.push(c); if (did.length > KEEP) did.shift(); send(); }
  function connect() {
    if (line) return; let sentT = 0;
    // What goes through the room is signed, every time. Over the straight line once is enough.
    const N = through(net, { update: async (p, v) => { const q = p.replace('ans/rtc-', 'ans/rmt-'); if (!/\/j$/.test(p)) return net.update(q, v); const t = Math.max(sentT + 1, Math.round(net.now())); sentT = t; return net.update(q, { text: v.text, t, tk: await sign(key(), room, from, t, v.text) }); } });
    line = callScreen(N, from, (t) => { const w = told(t); if (w) setTimeout(() => { if (line) word(w); }, 0); }); // later: what's already in the room is told before callScreen is done
    let up = false, down = 0; setInterval(async () => {
      const t = clock(); if (!line || document.hidden) return; if (line.up()) { down = t; if (t - greetAt > 900) { greetAt = t; line.send(await hello(key(), room, from, Math.round(net.now()))); } up = true; } else if (up && t - down > 1500) { down = t + 3000; line.call(); } // the big screen went to another page
      if (t - sentAt > 200) { if (view === 'point' && sent.length) { no++; sent.push(Object.assign({}, sent[sent.length - 1], { t })); if (sent.length > MOST) sent.shift(); } send(); } paint();
    }, 200);
  }
  const here = () => clock() - heardAt < 4500;
  function word(w) {
    heardAt = clock(); const old = W; W = w; if (old && w.mark !== mark) { greetAt = 0; if (!line.up()) line.call(); } mark = w.mark; load();
    if (!old || old.mode !== w.mode) turn(old, w); paint();
  }

  /* ---------- which of the four is up ---------- */
  const playing = () => !!W && ['p', 's'].includes(W.mode), asleep = () => !!W && W.mode === 'p';
  const up = () => { try { return !!(frame && frame.contentWindow.PLAYER && frame.contentWindow.PLAYER.up()); } catch { return false; } };
  // By itself, when a round starts, waits, or is over. Nobody loses what they're typing because of it.
  function turn(old, w) {
    if (!on) return; const a = document.activeElement, types = a && a.tagName === 'INPUT'; if (types) return;
    if (playing()) { if (plays === '1' && view !== 'mine') show('mine'); else if (view === 'point') changed = clock(); return; }
    if (view === 'mine') { learn(); show('point'); } else if (view === 'point') changed = clock();
  }
  function show(v) {
    if (v === 'point' && !good) { after = 'point'; if (setup.step < 0 || setup.step === 5) setup.start(); if (good) v = 'point'; else v = 'line'; } if (v === 'mine') { load(); spread(); }
    const same = v === view; view = v; changed = clock(); box.dataset.view = v; document.documentElement.classList.toggle('rm-on', v !== 'dash'); ({ line: 1, point: 1, ask: 1, help: 1, mine: 1 });
    [['#line', 'line'], ['#rmpoint', 'point'], ['#rmask', 'ask'], ['#rmhelp', 'help'], ['#rmmine', 'mine']].forEach(([q, k]) => { $(q).hidden = k !== v; }); if (frame) frame.inert = v !== 'mine'; if (!same) send(); paint(); if (v === 'dash') draw();
  }
  function help(why) { const T = { denied: ['Motion is off', 'Your phone said no, so it can’t point. Close Safari completely, open this page again and tap Allow. The buttons in the command center work as ever.'], tap: ['One more tap', 'Your phone asks to use motion. Tap Allow, and you can point with it.'], none: ['No motion sensor', 'This device doesn’t say how it moves, so it can’t point. The buttons in the command center work as ever.'] }[why] || ['', '']; $('#rmhelp h1').textContent = T[0]; $('#rmhelp p').textContent = T[1]; show('help'); }
  async function begin() {
    const r = await allow(); if (r !== 'granted') return help(r); listen(); connect(); on = true; if (!plays) { after = 'point'; return show('ask'); } load(); show(playing() && plays === '1' ? 'mine' : 'point'); setTimeout(() => { if (!aim.heard && view !== 'dash') help('none'); }, 2500);
  }

  /* ---------- this person's own player page ---------- */
  // The same page everybody else has. It stays open behind the remote, so nobody waits for it when a round starts.
  function load() {
    if (!on || plays !== '1') { if (frame) { frame.remove(); frame = null; src = ''; } return; }
    const g = W && OWN[W.game], code = g ? W.room : room; if (g && !/^[A-Z]{4}$/.test(code || '')) return; const q = rehearsal ? `?demo${me ? `&${g ? 'me' : 'as'}=${me}` : ''}` : `?c=${code}`, to = g ? `../${W.game}/phone.html${q}` : `./${q}`; if (to === src) return;
    if (frame) frame.remove(); src = to; frame = document.createElement('iframe'); frame.title = 'Your player page'; frame.allow = 'camera; clipboard-write; accelerometer; gyroscope; magnetometer'; frame.src = to; frame.inert = view !== 'mine'; $('#rmmine').append(frame);
    // The pointer games only want a name. The phone knows it, so they don't have to ask.
    if (g) frame.addEventListener('load', () => { try { const d = frame.contentDocument, f = d.getElementById('nameForm'), i = d.getElementById('nameIn'); if (i && !i.value) i.value = mem('gameshow-name'); if (f && i && i.value.trim() && good) f.requestSubmit(); else if (f && i && i.value.trim()) { const t = setInterval(() => { if (!frame || frame.contentDocument !== d) return clearInterval(t); if (good) { clearInterval(t); f.requestSubmit(); } }, 300); } } catch { /* they type it */ } });
  }
  const isIn = () => { try { const w = frame.contentWindow; return w.PLAYER ? w.PLAYER.joined() : w.document.body.dataset.page !== 'name'; } catch { return true; } };

  /* ---------- what the remote says ---------- */
  function paint() {
    if (view === 'dash') return; const held = !!W && W.mode === 'h', sleep = asleep(), gone = !here(), name = (W && (OWN[W.game] || NAMES[W.game])) || '';
    const T = gone ? ['Looking for the big screen…', 'Is a game or the page with all the games open there?'] : sleep ? [`${name || 'The round'} is on`, 'The remote sleeps, so a stray tap can’t end the round. Hold Host to wake it up.'] : W.lit ? [W.lit, held ? 'Tap to press it. The round is waiting.' : 'Tap to press it'] : [held ? 'The round is waiting' : 'Point at the big screen', 'What lights up is what you press. Swipe up or down to see more.'];
    if (!gone && W.quiet && !sleep) T[1] = 'There’s no sound on the big screen yet. Click once on its page with the mouse.';
    const key2 = T.join('|') + held + sleep + plays + (plays === '1' && isIn()); if (key2 !== was) { was = key2; $('#rmpoint h1').textContent = T[0]; $('#rmpoint p').textContent = T[1]; P.classList.toggle('lit', !gone && !sleep && !!W.lit); P.classList.toggle('sleep', sleep || gone); $('[data-rm=go]').hidden = !held; const m = $('[data-rm=mine]'); m.hidden = plays !== '1' || held; m.textContent = plays === '1' && !isIn() ? 'Join with this phone' : 'My player page'; }
    const bar = view === 'mine' || (view === 'point' && sleep); host.hidden = !bar; const s = playing() ? 'Hold for Host' : 'Back to the remote'; if (host.lastElementChild.textContent !== s) host.lastElementChild.textContent = s;
  }

  /* ---------- fingers ---------- */
  let down = null; P.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; down = { x: e.clientX, y: e.clientY, t: clock(), id: e.pointerId }; P.classList.add('hit'); });
  P.addEventListener('pointerup', (e) => {
    P.classList.remove('hit'); const d = down; down = null; if (!d || d.id !== e.pointerId || clock() - changed < CALM || asleep() || !here()) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dy) > SWIPE && Math.abs(dy) > Math.abs(dx)) { press(dy < 0 ? 'd' : 'u'); return; } if (Math.hypot(dx, dy) < STILL) { press('t'); sfx.play('pop'); }
  }); P.addEventListener('pointercancel', () => { down = null; P.classList.remove('hit'); });
  ['touchstart', 'touchmove', 'contextmenu'].forEach((k) => P.addEventListener(k, (e) => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false }));
  // Host: in a round it has to be held, so nobody stops it by accident. Between rounds a tap is enough.
  let holding = 0; const let_go = () => { clearTimeout(holding); holding = 0; host.classList.remove('hold'); };
  host.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!playing()) return; let_go(); host.classList.add('hold'); holding = setTimeout(() => { let_go(); sfx.play('pop'); if (navigator.vibrate) navigator.vibrate(40); press('h'); learn(); changed = clock(); }, HOLD); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((k) => host.addEventListener(k, let_go)); host.addEventListener('contextmenu', (e) => e.preventDefault()); host.addEventListener('click', () => { if (!playing() && clock() - changed > 500) { learn(); show('point'); } });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]'); if (!b) return; const a = b.dataset.rm; if (a === 'dash') show('dash'); if (a === 'on') begin(); if (a === 'mine') show('mine'); if (a === 'go') press('g'); if (a === 'again') { after = 'point'; good = false; setup.again(); show('line'); }
    if (a === 'yes' || a === 'no') { plays = mem(PLAYS, a === 'yes' ? '1' : '0'); load(); show(playing() && plays === '1' ? 'mine' : 'point'); }
  });
  document.addEventListener('visibilitychange', () => { if (!on) return; sent = []; send(); });
  if (rehearsal) window.HOSTPHONE = { get view() { return view; }, get W() { return W; }, get good() { return good; }, aim, get line() { return line; }, get frame() { return frame; } };
  return {
    /** The first thing in the command center. */
    section: (btn) => (linked() ? `<section class="dk-now rm-first"><h3>Remote</h3><p>${on ? 'Point at the big screen and tap what lights up.' : 'Point this phone at the big screen and tap to open a game, press Start, or go on.'}</p><div class="dk-do">${btn('remote', on ? 'Back to the remote' : 'Point at the big screen', '', 'main')}${on && plays ? btn('plays', plays === '1' ? 'I’m playing too' : 'I only host', plays === '1' ? 'Only host from now on?' : 'Play along from now on?') : ''}</div></section>` : ''),
    act(op) { if (op === 'remote') { sfx.play('step'); if (!on) begin(); else show(playing() && plays === '1' ? 'mine' : 'point'); return true; } if (op === 'plays') { plays = mem(PLAYS, plays === '1' ? '0' : '1'); load(); draw(); return true; } return false; },
    shut() { on = false; if (line) line.close(); line = null; box.remove(); document.documentElement.classList.remove('rm-on'); }
  };
}
