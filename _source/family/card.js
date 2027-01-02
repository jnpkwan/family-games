// The white card before a round, and its page on the phone: the same as in Haul and Simmer (.smm and .smpage in gameshow/simmer.css and movers.css), for games with pages of their own.
// Everybody reads it and taps the yellow "I'm ready" on their phone. When everybody has, the round starts. Next goes on right away.
//   The big screen: const card = bigCard();  card.show({ small: 'Dive 1', name: 'The reef', boxes: [{ pic, text, sub }], tells: [[true, 'Turtles', 'Touch one and it pulls you along.']] });  card.wait(names, howMany);  card.hide()
//   The phone:      const page = phoneCard({ ready: () => {…}, sound: () => {…} });  page.show({ key, small, name, you: { pic, text }, boxes, tells, play: true });  page.done(true, lastOne);  page.hide()
// boxes = what to know, each with a picture (an <svg>). tells = what's odd this time: true helps you, false is trouble. text may have <b> in it. tint = the pale color behind the boxes, ink = the dark one of the words.
import { urgent, urge } from '../gameshow/urge.js';

const CHIP = (good) => `<i class="fc-chip ${good ? 'good' : 'bad'}">${good ? 'Helps you' : 'Watch out'}</i>`;
const boxesOf = (L) => (L && L.length ? `<ol class="fc-boxes n${L.length}">${L.map((b) => `<li>${b.pic || ''}<p>${b.text}${b.sub ? `<small>${b.sub}</small>` : ''}</p></li>`).join('')}</ol>` : '');
const tellsOf = (L) => (L && L.length ? `<ul class="fc-tells">${L.map(([good, b, t]) => `<li>${CHIP(good)}<p><b>${b}</b>${t ? `<span>${t}</span>` : ''}</p></li>`).join('')}</ul>` : '');
const LOOKS = (ink, tint) => `.fc,.fp{--fi:${ink};--ft:${tint};--fs:#55607A;--fu:min(1vw,1.72vh);color:var(--fi);text-align:left;letter-spacing:-.012em;-webkit-user-select:none;user-select:none}.fc *,.fp *{margin:0;box-sizing:border-box}.fc :is(ol,ul),.fp :is(ol,ul){list-style:none;padding:0}.fc h1,.fp h1{font-weight:700;letter-spacing:-.045em;line-height:1.05;color:var(--fi)}
.fc-chip{font-style:normal;font-weight:700;font-size:.86em;line-height:1;padding:.42em .75em;border-radius:1em;white-space:nowrap;background:#FFC93C;color:#1D2230}.fc-chip.bad{background:#D42A1E;color:#fff}
.fc-boxes{display:grid}.fc-boxes p{color:var(--fs);font-weight:500;text-wrap:balance}.fc-boxes b,.fc-tells b{color:var(--fi);font-weight:700}.fc-boxes small{display:block;color:var(--fi);font-weight:600}.fc-boxes li{background:var(--ft)}.fc-tells{display:grid;color:var(--fs);line-height:1.3}.fc-tells li{display:grid;grid-template-columns:auto 1fr;align-items:start;background:var(--ft)}.fc-tells p{display:grid;gap:.15em}.fc-tells b{line-height:1.2}`;
const BIG = `.fc{position:fixed;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);width:calc(var(--fu)*88);max-width:94vw;max-height:calc(100vh - var(--fu)*2);padding:calc(var(--fu)*2.2) calc(var(--fu)*3) calc(var(--fu)*2.4);border-radius:calc(var(--fu)*3);background:#fff;box-shadow:0 30px 70px rgba(7,15,48,.45);animation:fcin .7s cubic-bezier(.3,1.4,.5,1);transition:opacity .35s,transform .35s,visibility .35s}@keyframes fcin{from{opacity:0;transform:translate(-50%,-46%) scale(.94)}}.fc.off{opacity:0;visibility:hidden;transform:translate(-50%,-50%) scale(1.1)}
.fc>p:first-child{font-size:calc(var(--fu)*1.8);font-weight:500;color:var(--fs)}.fc h1{font-size:calc(var(--fu)*4.8)}.fc-boxes{gap:calc(var(--fu)*1.4);margin-top:calc(var(--fu)*1.3);grid-auto-flow:column;grid-auto-columns:1fr}.fc-boxes li{display:grid;justify-items:center;align-content:start;gap:.35em;padding:.7em .8em .9em;border-radius:1.2em;text-align:center;font-size:calc(var(--fu)*1.75);line-height:1.22}.fc-boxes svg{width:100%;height:calc(var(--fu)*9.5);overflow:visible}.fc-boxes small{margin-top:.45em;font-size:.94em}
.fc-tells{grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(var(--fu)*1.4);margin-top:calc(var(--fu)*1.4);font-size:calc(var(--fu)*1.62)}.fc-tells li{gap:.8em;padding:.7em .85em .8em;border-radius:1em}.fc .fc-wait{margin-top:calc(var(--fu)*1.5);font-size:calc(var(--fu)*1.7);font-weight:500;color:var(--fs)}.fc .fc-wait b{color:var(--fi);font-weight:700}
@media (max-aspect-ratio:1/1){.fc{--fu:1.25vw}.fc-boxes{grid-auto-flow:row;grid-template-columns:1fr 1fr}.fc-tells{grid-auto-flow:row}}@media (prefers-reduced-motion:reduce){.fc{animation:none}}`;
const PHONE = `.fp{position:fixed;z-index:8;inset:0;display:flex;flex-direction:column;padding:calc(var(--over,env(safe-area-inset-top)) + 10px) 12px calc(var(--under,env(safe-area-inset-bottom)) + 16px);font-size:15.5px;animation:fpin .35s ease-out}@keyframes fpin{from{opacity:0}}
.fp-page{flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;width:100%;max-width:640px;margin:auto;padding:16px;border-radius:28px;background:#fff}.fp-page>small{font-size:15px;font-weight:500;color:var(--fs)}.fp h1{font-size:33px;margin:0 0 .3em}
.fp-you{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:20px;background:var(--ft)}.fp-you svg{width:64px;height:72px;flex:none;overflow:visible}.fp-you p{color:var(--fs);line-height:1.3;font-size:17px}.fp-you b{display:block;color:var(--fi);font-weight:700;font-size:21px;letter-spacing:-.03em;line-height:1.15}
.fp .fc-boxes{gap:6px;margin-top:8px}.fp .fc-boxes li{display:grid;grid-template-columns:58px 1fr;align-items:center;gap:12px;padding:6px 12px 6px 8px;border-radius:16px;font-size:16px;line-height:1.2}.fp .fc-boxes svg{width:58px;height:52px;overflow:visible}.fp .fc-tells{gap:7px;margin-top:8px}.fp .fc-tells li{grid-template-columns:5.9em 1fr;gap:8px;padding:10px 12px 11px 10px;border-radius:16px}.fp .fc-tells .fc-chip{justify-self:center;margin-top:.1em}
.fp-go{flex:none;max-width:640px;margin:14px auto 0}
button.urge.urge{--ring:#fff;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;min-height:76px;padding:10px 20px 11px;border:0;border-radius:38px;background:#FFC93C;color:#16174A;text-align:center;touch-action:none;box-shadow:0 0 0 4px var(--ring),0 12px 28px rgba(0,0,0,.3);animation:urge 1.15s ease-in-out infinite alternate}.urge b{font-size:27px;font-weight:700;letter-spacing:-.035em;line-height:1.08}.urge small{font-size:18px;font-weight:600;letter-spacing:-.015em;line-height:1.15}@keyframes urge{to{box-shadow:0 0 0 9px color-mix(in srgb,var(--ring) 55%,transparent),0 12px 28px rgba(0,0,0,.3)}}button.urge.off.off{animation:none;min-height:60px;box-shadow:none;background:rgba(0,0,20,.42);color:#fff;font-size:19px;font-weight:600}p.fp-go{min-height:60px;display:grid;place-items:center;border-radius:30px;width:100%;background:rgba(0,0,20,.42);color:#fff;text-align:center;font-size:17px}
@media (max-height:650px) and (max-aspect-ratio:1/1){.fp h1{font-size:28px}.fp-you svg{width:48px;height:54px}.fp .fc-tells{font-size:14.5px}}@media (max-height:500px) and (min-aspect-ratio:1/1){.fp{padding-top:10px;padding-bottom:12px;z-index:9}button.urge.urge,button.urge.off.off{flex-direction:row;gap:12px;min-height:50px;padding:6px 20px}.urge b{font-size:22px}.fp h1{font-size:26px}}@media (prefers-reduced-motion:reduce){button.urge.urge,.fp{animation:none}}`;
const style = (t) => { const e = document.createElement('style'); e.textContent = t; document.head.append(e); };

export function bigCard({ ink = '#1D2230', tint = '#EEF4F8' } = {}) {
  style(LOOKS(ink, tint) + BIG); let e = null, said = '';
  return {
    show({ small, name, boxes, tells }) { if (e) e.remove(); said = ''; e = document.createElement('section'); e.className = 'fc'; e.innerHTML = `<p>${small}</p><h1>${name}</h1>${boxesOf(boxes)}${tellsOf(tells)}<p class="fc-wait" role="status"></p>`; document.body.append(e); },
    /** names = who hasn't tapped yet, as plain text. How many of them fit: three, and more than that are counted. */
    wait(names) { if (!e) return; const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), h = names.length ? `<b>Read it, then tap “I’m ready” on your phone.</b> Waiting for ${names.length > 3 ? `${names.length} players` : names.map(esc).join(', ')}` : '<b>Everybody’s ready.</b> Here we go!'; if (h !== said) { said = h; e.querySelector('.fc-wait').innerHTML = h; } },
    hide() { if (!e) return; const o = e; e = null; o.classList.add('off'); setTimeout(() => o.remove(), 400); }, get up() { return !!e; }
  };
}

export function phoneCard({ ready, sound = () => {}, paint = '#1D2230', ink = '#1D2230', tint = '#EEF4F8' }) {
  style(LOOKS(ink, tint) + PHONE); let e = null, key = '', alone = false;
  const hide = () => { if (e) e.remove(); e = null; key = ''; };
  return {
    /** play = they're in this one, so there's a button. Otherwise why = what it says instead. key = show it only once. */
    show({ key: k, small, name, you, boxes, tells, play = true, why = '' }) {
      if (k === key) return; hide(); key = k; alone = false; e = document.createElement('div'); e.className = 'fp'; e.style.background = paint;
      e.innerHTML = `<div class="fp-page"><small>${small}</small><h1>${name}</h1>${you ? `<div class="fp-you">${you.pic || ''}<p>${you.text}</p></div>` : ''}${tellsOf(tells)}${boxesOf(boxes)}</div>${play ? `<button type="button" class="fp-go">${urgent()}</button>` : `<p class="fp-go">${why}</p>`}`; document.body.append(e);
      const b = e.querySelector('button'); if (b) { b.onclick = () => { if (b.classList.contains('off')) return; b.classList.add('off'); b.textContent = 'Waiting for the others'; ready(); }; urge(b, { only: () => alone, sound }); }
    },
    /** Everybody else has tapped: this phone is the last one. */
    last(v) { alone = !!v; }, hide, get up() { return !!e; }
  };
}
