// Spark on a phone: the lobby's waiting screen is the game. See spark.js for how it works.
import { G, esc } from './common.js';
import { av, hasFace } from './faces.js';
import { ASK, readTo, packSay, readSay, same } from './spark.js';

const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch { /* not on this phone */ } };
const Q = () => G.spark.questions, WORDS = ['Total opposites', 'One in common', 'Pretty close', 'Same brain!'];
// o: net, me, players(), render()
export function makeSpark(o) {
  const { net, me } = o;
  let to = null, say = readSay(null), theirs = readSay(null), off = null, whose = '', shown = 0, wait = 0, tapT = 0;
  const send = () => net.set(`ans/spark/${me}`, { text: packSay(say), t: net.now() }).catch(() => {});
  const who = () => o.players()[to && to.who] || null, name = () => esc((who() || {}).name || 'them');
  function start() {
    net.get(`ans/spark/${me}`).catch(() => null).then((v) => { if (v) { const r = readSay(v); say = Object.assign(r, { down: false, taps: Math.max(r.taps, say.taps) }); }
      net.on(`ans/spark-to/${me}`, (x) => {
        const t = readTo(x), fresh = !t || !to || t.tk !== to.tk; to = t;
        if (fresh) { shown = 0; clearTimeout(wait); wait = 0; if (t && say.tk !== t.tk) say = { tk: t.tk, down: false, picks: '', taps: say.taps, act: '' }; if (t && t.kind === 'find') buzz([40, 60, 40]); if (t && say.tk === t.tk) shown = 0; }
        if (t && t.kind === 'go' && say.down) { say.down = false; buzz(120); send(); }
        const w = t && ['find', 'go'].includes(t.kind) ? t.who : '';
        if (w !== whose) { if (off) off(); off = null; whose = w; theirs = readSay(null); if (w) off = net.on(`ans/spark/${w}`, (y) => { theirs = readSay(y); step(); o.render(); }); }
        step(); o.render();
      });
    });
  }
  const other = () => (to && theirs.tk === to.tk ? theirs : readSay(null));
  // Both have answered: show who picked what for a moment, then the next one.
  function step() {
    if (!to || to.kind !== 'go' || wait) return;
    if (shown < ASK && say.picks.length > shown && other().picks.length > shown) { if (say.picks[shown] === other().picks[shown]) buzz(60); wait = setTimeout(() => { wait = 0; shown++; step(); o.render(); }, 1700); }
  }
  function hold(on) { if (!to || to.kind !== 'find' || say.down === on) return; say.down = on; if (on) buzz(20); send(); o.render(); }
  ['blur', 'pagehide'].forEach((n) => addEventListener(n, () => hold(false))); document.addEventListener('visibilitychange', () => { if (document.hidden) hold(false); });
  function ring() { const e = document.getElementById('mylight'), t = Date.now(); if (e && e.animate) { e.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.05)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); const r = document.createElement('i'); e.parentNode.appendChild(r); setTimeout(() => r.remove(), 900); } buzz(12); if (t - tapT < 180) return; tapT = t; say.taps++; send(); }

  function view() {
    const p = who(), k = to && (to.kind === 'rest' || p) ? to.kind : '';
    if (k === 'find') return {
      key: `spark|${to.tk}|find`, still: `spark${to.tk}`,
      html: `<div class="spark"><p class="hint">Look around and find</p><h1>${name()}</h1><div class="pad" id="pad" role="button" tabindex="0" aria-label="Press and hold together with ${name()}"><span class="big">${av(p)}</span><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/></svg></div><p class="do" id="do"></p><button type="button" class="ghost" id="skip">Someone else</button></div>`,
      bind: () => {
        const e = document.getElementById('pad'); e.addEventListener('pointerdown', (v) => { v.preventDefault(); try { e.setPointerCapture(v.pointerId); } catch { /* fine */ } hold(true); });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => e.addEventListener(n, () => hold(false))); ['contextmenu', 'touchstart'].forEach((n) => e.addEventListener(n, (v) => v.preventDefault(), { passive: false }));
        e.onkeydown = (v) => { if ([' ', 'Enter'].includes(v.key)) { v.preventDefault(); hold(true); } }; e.onkeyup = () => hold(false);
        document.getElementById('skip').onclick = () => { say.act = 'skip'; document.getElementById('skip').disabled = true; send(); };
      },
      live: () => { const e = document.getElementById('pad'), d = document.getElementById('do'); if (!e) return; const t = other().down, h = say.down && t ? 'Hold it…' : say.down ? `Now ${name()} holds too` : t ? `${name()} is holding. Your turn!` : 'Together? Both press and hold'; e.classList.toggle('on', say.down); e.classList.toggle('two', say.down && t); e.classList.toggle('call', t && !say.down); if (d._h !== h) { d._h = h; d.innerHTML = h; } }
    };
    if (k === 'go' && shown < ASK) {
      const q = Q()[to.qs[shown]] || Q()[0], mine = say.picks[shown] || '', both = mine && other().picks[shown], yours = both ? other().picks[shown] : '', hit = both && mine === yours;
      const tile = (c, i) => `<button type="button" class="pick ${c}${mine === c ? ' mine' : ''}${both && mine !== c && yours !== c ? ' out' : ''}${hit && mine === c ? ' hit' : ''}" data-p="${c}" ${mine ? 'disabled' : ''}><b>${esc(q[i])}</b><span>${mine === c ? av(o.players()[me]) : ''}${yours === c ? av(p) : ''}</span></button>`;
      return {
        key: `spark|${to.tk}|go${shown}|${mine}|${yours}`, still: `sparkq${to.tk}${shown}`,
        html: `<div class="spark ask"><p class="hint">${both ? (hit ? 'Same!' : 'Not this time') : mine ? `${name()} is choosing…` : `You and ${name()} · ${shown + 1} of ${ASK}`}</p>${tile('a', 0)}${tile('b', 1)}</div>`,
        bind: () => document.querySelectorAll('.pick').forEach((b) => { b.onclick = () => { if (say.picks.length > shown) return; say.picks += b.dataset.p; buzz(20); send(); step(); o.render(); }; })
      };
    }
    if (k === 'go') {
      const n = same(say.picks, other().picks); let i = 0; while (i < ASK && say.picks[i] === other().picks[i]) i++;
      const q = i < ASK ? Q()[to.qs[i]] : null, talk = q ? `Ask ${name()}: why ${esc(q[other().picks[i] === 'a' ? 0 : 1].replace(/^(The|A|An) /, (m) => m.toLowerCase()))}?` : 'You two should be on the same team.';
      return { key: `spark|${to.tk}|end`, html: `<div class="spark end${n === ASK ? ' gold' : ''}"><div class="duo"><span>${av(o.players()[me])}</span><span>${av(p)}</span></div><p class="hint">${n} of ${ASK} the same</p><h1>${WORDS[n]}</h1><p class="do">${talk}</p></div>`, bind: () => { if (n === ASK) buzz([60, 60, 60, 60, 160]); } };
    }
    if (k === 'rest') return { key: `spark|${to.tk}|rest`, html: `<div class="spark"><div class="pad still"><span class="big">${av(o.players()[me])}</span></div><h1>Taking a break?</h1><p class="do">Watch the big screen, or jump back in.</p><button type="button" class="go" id="in">Find me someone</button></div>`, bind: () => { document.getElementById('in').onclick = () => { say.act = 'in'; document.getElementById('in').disabled = true; send(); }; } };
    const others = Object.entries(o.players()).filter(([pid, q]) => pid !== me && q && q.name).length;
    return {
      key: `spark|wait|${hasFace(me)}`,
      html: `<div class="spark"><p class="hint">You’re in!</p><h1>This light is you</h1><div class="pad tap" id="tapme" role="button" tabindex="0" aria-label="Tap your light"><span class="big" id="mylight">${av(o.players()[me])}</span></div><p class="do" id="do"></p><button type="button" class="ghost" data-cam>Change my selfie</button></div>`,
      bind: () => { const e = document.getElementById('tapme'); e.addEventListener('pointerdown', (v) => { v.preventDefault(); ring(); }); e.onkeydown = (v) => { if ([' ', 'Enter'].includes(v.key)) { v.preventDefault(); ring(); } }; },
      live: () => { const d = document.getElementById('do'), h = others ? 'Tap it and watch the big screen. Finding you a partner…' : 'You’re the first one here. Tap it and watch the big screen.'; if (d && d._h !== h) { d._h = h; d.textContent = h; } }
    };
  }
  return { start, view };
}
