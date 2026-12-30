// With no big screen, one phone leads and the others follow it. When that phone is locked, or its page reloads, everybody else reads so for as long as it lasts.
// A game calls lost(is the leader quiet?) with every picture: lost(!!mirror && going && mirror.quiet > QUIET). While it's true, the game keeps still: no running, no clock.
export const QUIET = 2500;
export function makeLost(words = 'Waiting for the leader’s phone…') {
  let e = null, was = false;
  return (on) => { if (on === was) return on; was = on; if (!e) { e = document.createElement('p'); e.id = 'lostlead'; e.setAttribute('role', 'status'); e.innerHTML = '<i></i>'; e.append(words); } if (on) document.body.append(e); else e.remove(); return on; };
}
