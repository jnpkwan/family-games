// Lets another game's screen use the same room as Carat and Chorus, so people scan one code and the phones follow from game to game.
// Passage loads this (last-seen-in/game.js) when others join by phone. It sets window.PARTY_SCREEN first, so this signs in as the same
// device that hosts Carat and Chorus (net.js), and finds the same room. The rules let nobody else change it.
import { net } from './net.js';
import { VERSION } from './fresh.js';
import { openRoom, stayOpen } from './room.js';

let st = null, room = '', alone = false; // alone = no big screen: whoever leads plays along on their own device
const say = (key, more) => { const t = net.now(); st = Object.assign({ key, run: (st && st.run) || 'r' + Date.now().toString(36), phase: 'show', t0: t, at: t, limit: 0, v: VERSION }, more); return net.set('state', st); };
const here = () => !!st && st.key === 'trail' && st.room === room && !!st.alone === alone;

window.PARTY = {
  // Opens the room, or finds the one this device already has. lost() runs if somebody closes it.
  async open(lost) {
    if (!net.live) throw new Error('No database');
    const code = await openRoom(), raw = await net.get('state');
    try { st = JSON.parse(raw); } catch { st = null; }
    net.on('state', (v) => { st = v; });
    stayOpen(lost);
    return code;
  },
  // How many people are registered already, from the Players card or another game.
  folk: () => net.get('players').then((v) => Object.values(v || {}).filter((p) => p && p.name).length),
  // "Everybody to Passage", with the code of its own room. Says nothing when they've been told already.
  call(r, own) { room = r; alone = !!own; return here() ? Promise.resolve() : say('trail', { room, alone }); },
  // Back to waiting, unless another tab has started something else in the meantime.
  done() { return here() ? say('menu', { alone }) : Promise.resolve(); }
};
