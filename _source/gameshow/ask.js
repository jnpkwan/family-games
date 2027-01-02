// What's it about, and how hard? These come after the game's landing page (how to play) and before the teams, in every game, so the order is always the same:
// landing page, which one, what's it about, how hard, teams, practice. The page looks like the landing page's, with the question on a sheet, and the dock stays under it: Next takes what's ticked.
// Only what this game has and what nobody has answered yet is asked. The answers go to seat.level and seat.pack (seat.js), which also keep them in the address, so a reload doesn't ask again.
import { opening, play } from './opening.js';
import { fadeFrom } from './soft.js';
import { calm } from './motion.js';
import { lookOf, INSIDE, NAMES } from './common.js';
import { seat, pickLevel, pickPack, lastLevel, HARD } from './seat.js';

// levels = this game's easy, medium and hard, from content.js. packs = the packs it can play. few() = what to say instead of what it's about, for the ones that are nearly played out tonight.
// done(other) = everything is answered. other = the game inside this one that was picked instead (Glint in Carat). changed() = another page is up, or none.
export function makeAsk({ game, line, levels, packs, few, done, changed }) {
  const both = packs && game === lookOf(game) && INSIDE[game]; let box = null, on = '', one = '', had, since = -1e4; // had = the packs that were ticked the last time
  // What's still to ask, in order.
  const due = () => [both && !one && seat.pack === undefined && 'one', packs && seat.pack === undefined && 'pack', levels && !seat.level && 'level'].filter(Boolean);
  // Everything this game asks, in order, and the way back: a question that's opened again is unanswered, and so is what comes after it.
  const all_ = [both && 'one', packs && 'pack', levels && 'level'].filter(Boolean);
  const undo = (k) => { all_.slice(all_.indexOf(k)).forEach((x) => { if (x === 'one') one = ''; if (x === 'level') pickLevel(''); if (x === 'pack') { had = seat.pack === undefined ? had : seat.pack; pickPack(undefined); } }); };
  const again = (k) => { if (!k) return false; undo(k); return open(k); };
  const tick = (type, name, id, on_, title, note, cls = '') => `<label class="way"><input type="${type}" name="${name}" value="${id}"${on_ ? ' checked' : ''}><b>${title}</b><span${cls}>${note}</span></label>`;
  const PAGE = {
    one: () => `<h2>Which one?</h2><div class="packs solo" role="radiogroup" aria-label="Which one?">${both.map(([id, name, note]) => tick('radio', 'one', id, id === game, name, note)).join('')}</div>`,
    pack: () => { const L = had ? had.split('-') : ['']; return `<h2>What’s it about?</h2><p class="mix">Pick one, or mix a few.</p><div class="packs" role="group" aria-label="What’s it about?">${Object.entries(packs).map(([id, p]) => tick('checkbox', 'pack', id, L.includes(id), p.name, (few() || {})[id] || p.note, (few() || {})[id] ? ' class="few"' : '')).join('')}</div>`; },
    level: () => `<h2>How hard?</h2><fieldset aria-label="How hard?">${HARD.map((id) => `<label class="opt"><input type="radio" name="level" value="${id}"${id === lastLevel() ? ' checked' : ''}><span><b>${levels[id].name}</b>${seat.pack ? levels[id].note.split(',')[0] : levels[id].note}</span></label>`).join('')}</fieldset>`
  };
  const show = (k) => {
    on = k; since = performance.now(); const pick = box.querySelector('.pick'); if (pick.childElementCount) fadeFrom(pick, { ms: 260 }); pick.innerHTML = PAGE[k](); box.scrollTop = 0; dispatchEvent(new Event('resize'));
    const c = pick.querySelector(':checked'); if (c) c.focus({ preventScroll: true }); changed();
  };
  function open(which) {
    const k = which || due()[0]; if (!k) return false; if (box) { show(k); return true; }
    box = document.createElement('div'); box.id = 'how'; box.className = 'ask hard'; box.dataset.game = lookOf(game); box.innerHTML = `${opening(lookOf(game), NAMES[game], line())}<section class="pick"></section>`;
    // The usual is what's ticked first. Ticking a pack takes its place, and without any pack it's back.
    box.onchange = (e) => { if (e.target.name !== 'pack') return; const L = [...box.querySelectorAll('[name=pack]')], some = e.target.value && L.some((x) => x.value && x.checked); L.forEach((x) => { if (!some) x.checked = !x.value; else if (!x.value) x.checked = false; }); };
    document.body.append(box); document.body.classList.add('asks'); show(k); play(box, lookOf(game)); return true;
  }
  function close() { if (!box) return; const b = box; box = null; on = ''; document.body.classList.remove('asks'); b.inert = true; b.classList.add('gone'); setTimeout(() => b.remove(), calm ? 0 : 500); }
  return {
    get on() { return on; }, due, open, close,
    // Back: the question before this one. false = this was the first, so it's back to the landing page. last() = the last question again, from the page after them.
    back: () => again(all_[all_.indexOf(on) - 1]), last: () => again(all_[all_.length - 1]),
    // Next: what's ticked is the answer.
    next() {
      if (!box || performance.now() - since < 350) return; const all = [...box.querySelectorAll('.pick input:checked')].map((x) => x.value), was = on;
      if (was === 'one') { one = all[0] || game; if (one !== game) { const o = one; one = ''; return done(o); } }
      if (was === 'pack') pickPack(all.filter(Boolean).join('-')); if (was === 'level') pickLevel(all[0] || lastLevel());
      if (!open()) done();
    },
    words: () => ({ one: 'Which one?', pack: 'What’s it about?', level: 'How hard?' })[on || due()[0]] || ''
  };
}
