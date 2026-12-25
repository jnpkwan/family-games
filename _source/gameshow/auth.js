// Only the host account may write the host's part of the data.
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } from 'firebase/auth';
import { net } from './net.js';
const $ = (id) => document.getElementById(id);
export function hostAuth(cb) {
  if (!net.live) { cb({ email: 'demo' }); $('gate').hidden = true; return; }
  // The gate shows only the game's background until we know who this is (class "wait"; the page's CSS ends the wait after 8 seconds, whatever happens).
  let seen = false;
  const known = () => { seen = true; $('gate').classList.remove('wait'); };
  setTimeout(() => { if (!seen) { $('gateMsg').textContent = 'This is taking a while. Check the internet, or sign in again.'; known(); } }, 7500);
  const a = getAuth(net.app);
  // Try one write, so a wrong account is told here and not mid-game.
  onAuthStateChanged(a, async (u) => {
    if (u) {
      try { await net.set('hostCheck', net.now()); } catch {
        $('gateMsg').textContent = `${u.email} can’t run the game. Sign in with your host account.`; known(); await signOut(a); return;
      }
      $('gateMsg').textContent = '';
    }
    $('gate').hidden = !!u; known(); cb(u);
  });
  $('signin').onclick = async () => {
    const pr = new GoogleAuthProvider();
    try { await signInWithPopup(a, pr); } catch (e) { if (e.code === 'auth/popup-blocked') signInWithRedirect(a, pr); else $('gateMsg').textContent = e.message; }
  };
}
