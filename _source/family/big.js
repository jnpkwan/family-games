// The big screen of a game with pages of its own (../gameshow/guests.js). It runs in a frame on the family's page (../gameshow/guest.js), which has the dock, the command center, pause, the sound and the leaderboard. Here there's only the game.
// Import this before anything else that uses the database: the page has to sign in as the same device that hosts the other games.
//   const family = familyGame({ game: 'fathom', next: () => {…}, players: (all) => {…} })    next = Next was pressed, in the dock, on the command center or on the host's phone. players gets { pid: { name, av } } now and with every change
//   await family.ready             the room is there, and ../gameshow/net.js talks to it
//   family.step({ go, why, now })  what Next does now ('Start the dive'), what it waits for while it can't, and what's going on ('Dive 2 of 4'). Call it as often as you like
//   family.begin()                 from here on the round counts
//   family.over(teams)             it's over: [{ name, score, people: [pid] }], the computer's teams too. The points are saved right away, and Next goes on to the leaderboard
//   family.side(pid)               which team somebody is on, 0 or 1, for a game in ../gameshow/sides.js. They picked it on the family's own page. Undefined for a moment when somebody has just come in. Ask again now and then: the host can move people between rounds
//   family.level()                 what the level picked on the landing page says in ../gameshow/content.js: its numbers, or {} for a game without levels
//   family.keeps({ no, save, load })  a reload in the middle of the game goes on from there. save() = what's going on, as plain data (keep.js), or null when nothing is. Every few seconds it's written down. load(data) puts it back: it's called right away, once, when there is something.
//                                  Call it when everything else is ready. no = a number that goes up whenever the data change, so an old one is never read. True when it went on from there
//   family.link()                  what a code to scan for late people has to say: the family's register page. From there they come along by themselves
//   family.sound                   the sound of the page around this one: { ctx, loud } (../fathom/sound.js)
// Pause: the page around this one covers the game and stops the sound. The game stands still if it takes performance, setTimeout, setInterval and requestAnimationFrame from ../gameshow/pause.js, like every game. What has to go on (where phones point, who's here) uses window.performance.
import './sign.js';
import { net, useRoom, rehearsal } from '../gameshow/net.js';
import { follow } from '../gameshow/pause.js';
import { GUESTS } from '../gameshow/guests.js';
import { pack, unpack } from './keep.js';

const q = new URLSearchParams(location.search), boss = (() => { try { return (window.parent !== window && window.parent.GUEST) || null; } catch { return null; } })();
export function familyGame({ game, players = () => {}, next = () => {} }) {
  if (!GUESTS[game]) throw new Error(`${game} isn't in gameshow/guests.js`);
  const code = String(q.get('c') || '').toUpperCase(), link = () => { const u = new URL('../gameshow/', location.href); u.search = rehearsal ? '?demo' : `?c=${code}`; return u.href; };
  // Opened by itself, by an old link: every game begins on its landing page.
  if (!boss) { const u = new URL('../gameshow/host.html', location.href); if (rehearsal) u.searchParams.set('demo', ''); u.searchParams.set('game', game); location.replace(u.href); return { ready: new Promise(() => {}), sound: null, link, side: () => 0, level: () => ({}), step() {}, begin() {}, over() {}, keeps: () => false }; }
  window.NIGHT = { next, time: follow };
  // The mouse and the keys belong to the page around this one, unless a button here has them.
  ['pointermove', 'pointerdown'].forEach((n) => addEventListener(n, () => boss.wake(), { passive: true }));
  addEventListener('keydown', (e) => { if (['INPUT', 'SELECT'].includes(e.target.tagName) || (e.target.tagName === 'BUTTON' && [' ', 'Enter'].includes(e.key))) return; if ([' ', 'ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp'].includes(e.key)) e.preventDefault(); const { key, metaKey, ctrlKey, altKey, shiftKey, repeat } = e; window.parent.document.body.dispatchEvent(new window.parent.KeyboardEvent('keydown', { key, metaKey, ctrlKey, altKey, shiftKey, repeat, bubbles: true, cancelable: true })); });
  useRoom(rehearsal ? 'DEMO' : code);
  const ready = new Promise((yes) => { net.on('players', async (v) => { await null; players(Object.fromEntries(Object.entries(v || {}).filter(([, p]) => p && p.name))); yes(code); }); });
  return { ready, sound: boss.sound, link, side: (pid) => boss.side(pid), level: () => boss.level(), step: (x) => boss.step(x), begin: () => boss.begin(), over: (teams) => boss.over(teams),
    keeps({ no = 1, save, load }) {
      const k = boss.kept(no); let ok = false; if (k) { try { load(unpack(k.g)); ok = true; } catch (e) { console.warn('The round starts again', e); boss.again(); } }
      window.NIGHT.save = () => { try { const d = save(); return d ? { no, g: pack(d) } : null; } catch (e) { console.warn(e); return null; } }; return ok;
    } };
}
