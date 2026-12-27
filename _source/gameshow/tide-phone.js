// Tide on a phone: a joystick for the left thumb, two buttons for the right one. Everything there is to see is on the big screen,
// so the phone is one big patch of your team's color, and goes over to the other color when you're splatted.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { TEAMS, MAPS, packPad, readMe } from './tide-rules.js';
import { callScreen } from './tide-link.js';

export function makePad(P) {
  const { G, fmt, big } = P, T = G.tide, $ = (id) => document.getElementById(id), pad = { a: 0, m: 0, fire: false, waves: 0 };
  let link = null, ref = '', me = {}, was = {}, sent = 0, wait = 0;
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); }, team = () => ((P.st() || {}).teams || {})[P.me], since = () => { const st = P.st(); return (P.now() - st.t0) / 1000 - (st.lead || T.leadSeconds); };
  const up = () => { const st = P.st(); return !!st && st.phase === 'fight'; };
  const send = () => { if (link) { sent = performance.now(); link.send(`${packPad(pad)},${Math.round(link.rtt)}`); } };
  // The line to the big screen opens as soon as this game does, so it's there when the battle starts. A reloaded big screen needs a new one.
  setInterval(() => {
    const st = P.st(), on = !!st && st.game === 'tide' && P.joined(); if (on && !link) { link = callScreen(P.net, P.me, hear); ref = st.ref; } else if (!on && link) { link.close(); link = null; } else if (on && st.ref !== ref) { ref = st.ref; link.call(); }
  }, 400);
  setInterval(() => { if (link && up() && performance.now() - sent > 45) send(); }, 50);
  addEventListener('pagehide', () => { if (link) link.close(); link = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pad.m = 0; pad.fire = false; } });

  function hear(text) {
    const old = me; me = readMe(text); if (!$('pad')) return;
    if (me.hits > (old.hits || 0) && !me.dead) { buzz(35); const e = $('pad'); e.classList.remove('ouch'); void e.offsetWidth; e.classList.add('ouch'); }
    if (me.dead && !old.dead) { buzz([90, 40, 160]); P.tone([233, 175, 131]); } if (!me.dead && old.dead) { buzz(30); P.tone([392, 523]); }
    if (me.kills > (old.kills || 0)) { buzz([25, 25, 25]); P.tone([784, 1047]); } if (me.wave >= 100 && !(old.wave >= 100)) { buzz([20, 30, 20]); P.tone([523, 659, 784]); }
    live();
  }
  function view(base) {
    const st = P.st(), t = team(); if (st.phase === 'done') return done(base); if (t === undefined) return { key: `${base}|wait`, html: big(P.art, 'You’re in the next battle', 'Watch the big screen') };
    return {
      key: `${base}|pad${st.tk}${t}`, bind, live,
      html: `<div class="pad t${t}" id="pad"><div class="pside" id="pside"></div><div class="pzone" id="pzone"><div class="pstick" id="pstick"><i></i></div></div><div class="pbtn"><button type="button" class="pwave" id="pwave"><i></i><b>Wave</b></button><button type="button" class="pfire" id="pfire"><i></i><b>Splat</b></button></div><div class="pout" id="pout"></div></div>`
    };
  }
  // The result waits until the big screen has told it.
  function done(base) {
    const st = P.st(), left = st.t0 + 3400 - P.now(); clearTimeout(wait); if (left > 0) { wait = setTimeout(P.redraw, left + 30); return { key: `${base}|time`, html: big(P.art, 'Time!', 'Look up. Who has more?') }; }
    const r = Object.values(st.res || {}).find((x) => x.pid === P.me); if (!r) return { key: `${base}|done`, html: big(P.art, 'Next battle!') }; const over = Math.max(...st.won) >= T.wins;
    return { key: `${base}|done`, html: `<div class="myteam tide t${r.team}">${big(P.art, st.win < 0 ? 'Dead even!' : st.win === r.team ? (over ? `${TEAMS[r.team].name} wins the battle!` : `${TEAMS[r.team].name} takes it!`) : over ? 'They won this time' : 'They got this one', `${r.p ? `+${fmt(r.p)} points. ` : ''}${r.k ? `You splatted ${r.k}` : 'No splats'}${r.d ? ` and got splatted ${r.d === 1 ? 'once' : r.d === 2 ? 'twice' : `${r.d} times`}.` : '.'}`)}</div>` };
  }
  function bind() {
    pad.m = 0; pad.fire = false; was = {}; me = {}; const Z = $('pzone'), S = $('pstick'), K = S.firstChild; let id = null, x0 = 0, y0 = 0; const far = () => Math.min(74, Z.clientWidth * .3);
    // iPhones would zoom, scroll, or swipe back to the last page.
    $('pad').addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); $('pad').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false }); $('pad').oncontextmenu = (e) => e.preventDefault();
    const put = () => { S.style.transform = `translate(${x0}px,${y0}px)`; }, grab = (e, x) => { try { x.setPointerCapture(e.pointerId); } catch { /* fine */ } };
    Z.onpointerdown = (e) => { if (id !== null) return; id = e.pointerId; grab(e, Z); const r = Z.getBoundingClientRect(); x0 = e.clientX - r.left; y0 = e.clientY - r.top; S.classList.add('on'); put(); K.style.transform = ''; };
    // The stick starts wherever the thumb lands, and comes along when it goes too far.
    Z.onpointermove = (e) => {
      if (e.pointerId !== id) return; const r = Z.getBoundingClientRect(), m = far(); let dx = e.clientX - r.left - x0, dy = e.clientY - r.top - y0; const d = Math.hypot(dx, dy); if (d > m * 1.25) { const k = 1 - m * 1.25 / d; x0 += dx * k; y0 += dy * k; dx *= 1 - k; dy *= 1 - k; put(); }
      const n = Math.min(1, m / (d || 1)); K.style.transform = `translate(${dx * n}px,${dy * n}px)`; pad.m = d < 7 ? 0 : Math.min(1, Math.max(.35, d / (m * .72))); if (d >= 7) pad.a = Math.atan2(dy, dx); if (performance.now() - sent > 15) send();
    };
    Z.onpointerup = Z.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; pad.m = 0; S.classList.remove('on'); K.style.transform = ''; send(); };
    const F = $('pfire'), V = $('pwave'); F.onpointerdown = (e) => { grab(e, F); pad.fire = true; F.classList.add('on'); send(); }; F.onpointerup = F.onpointercancel = () => { pad.fire = false; F.classList.remove('on'); send(); };
    V.onpointerdown = () => { if (me.wave < 100 || me.dead || since() < 0) return; pad.waves++; buzz(60); V.classList.add('on'); setTimeout(() => V.classList.remove('on'), 250); send(); };
    const box = $('pad'), tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200);
  }
  const set = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  function live() {
    const st = P.st(), e = $('pad'); if (!e || !st || !up()) return; const g = since(), t = team(), n = Math.ceil(-g), by = me.by && !me.by.startsWith('cpu-') ? P.nameOf(me.by) : 'the computer';
    e.classList.toggle('dead', me.dead > 0); e.classList.toggle('big', !!me.big); $('pfire').style.setProperty('--ink', `${me.ink === undefined ? 100 : me.ink}%`); $('pfire').classList.toggle('dry', me.ink < 6); $('pwave').style.setProperty('--ink', `${me.wave || 0}%`); $('pwave').classList.toggle('full', me.wave >= 100);
    set('pside', `<b>${TEAMS[t].name}</b>${me.big ? 'You have the giant brush!' : P.badge() || MAPS[st.r.m].name}`);
    set('pout', g < 0 ? `<h1>You’re ${TEAMS[t].name}</h1><p>You start on the ${t ? 'right' : 'left'}. Find your face!</p><h2>${n}</h2>` : me.dead ? `<h1>Splatted${me.by ? ` by ${by}` : ''}!</h1><h2>${me.dead}</h2>` : '');
  }
  return { up, view };
}
