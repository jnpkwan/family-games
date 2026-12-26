// Quint's five flowers and their leaves, one for each letter: heads 100 wide around 0,0. DEFS holds the colors and has to be on the page once.
const R=n=>Array.from({length:n},(_,i)=>i),ring=(n,d,o=0,s=1,f='')=>R(n).map(i=>`<path d="${d}" transform="rotate(${i*360/n+o}) scale(${s})" ${f}/>`).join('');
const DEFS=`<svg width="0" height="0" style="position:absolute"><defs>
<radialGradient id="gQ" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".2" stop-color="#FFC21F"/><stop offset=".46" stop-color="#FFE9A8"/><stop offset=".66" stop-color="#fff"/><stop offset="1" stop-color="#FFF3F0"/></radialGradient>
<radialGradient id="gU" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".25" stop-color="#C7281E"/><stop offset=".6" stop-color="#FF5B45"/><stop offset="1" stop-color="#FF8B70"/></radialGradient>
<radialGradient id="gI" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".25" stop-color="#FFA800"/><stop offset=".7" stop-color="#FFD02E"/><stop offset="1" stop-color="#FFE678"/></radialGradient>
<radialGradient id="gN" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".22" stop-color="#4A2FC4"/><stop offset=".62" stop-color="#7C5CF5"/><stop offset="1" stop-color="#B9A4FF"/></radialGradient>
<radialGradient id="gT" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset=".2" stop-color="#C21D6B"/><stop offset=".65" stop-color="#F5539A"/><stop offset="1" stop-color="#FFA3C7"/></radialGradient>
<radialGradient id="gC" cx=".4" cy=".32"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#FFF4DC"/></radialGradient>
<linearGradient id="gL" x1="0" x2="1"><stop offset="0" stop-color="#0E7C6B"/><stop offset=".5" stop-color="#2BB391"/><stop offset=".5" stop-color="#189A7E"/><stop offset="1" stop-color="#0C6E60"/></linearGradient>
<linearGradient id="gL2" x1="0" x2="1"><stop offset="0" stop-color="#075A5C"/><stop offset=".5" stop-color="#108078"/><stop offset=".5" stop-color="#0B6D69"/><stop offset="1" stop-color="#064E52"/></linearGradient>
</defs></svg>`;
const SH='stroke="rgba(60,10,40,.13)" stroke-width=".8"';
const K={
 Q:()=>ring(5,'M0 0C-20 -6 -33 -28 -21 -43C-10 -54 14 -51 20 -36C25 -22 14 -8 0 0Z',0,1,`fill="url(#gQ)" stroke="rgba(190,120,90,.3)" stroke-width=".8"`)+ring(5,'M0 -4C-3 -16 -4 -26 -1 -37',8,1,'fill="none" stroke="rgba(225,150,60,.35)" stroke-width="1"'),
 U:()=>ring(3,'M0 2C-36 -2 -44 -34 -26 -46C-16 -51 -8 -45 0 -48C9 -51 20 -51 28 -44C44 -30 34 -2 0 2Z',30,1.02,`fill="url(#gU)" ${SH}`)+ring(3,'M0 2C-30 -4 -36 -30 -21 -40C-13 -45 -6 -40 0 -43C8 -45 17 -45 23 -38C36 -26 28 -4 0 2Z',90,.95,`fill="url(#gU)" ${SH}`)+R(18).map(i=>`<g transform="rotate(${i*20})"><path d="M0 -16V-25" stroke="#3A0F16" stroke-width="1"/><circle cy="-26" r="1.9" fill="#3A0F16"/></g>`).join(''),
 I:()=>ring(16,'M0 0C-8 -14 -8 -40 0 -50C8 -40 8 -14 0 0Z',11,1,`fill="url(#gI)" stroke="rgba(190,100,0,.28)" stroke-width=".7"`)+ring(16,'M0 0C-7 -12 -7 -34 0 -42C7 -34 7 -12 0 0Z',0,1,`fill="url(#gI)" stroke="rgba(190,100,0,.3)" stroke-width=".7"`)+R(24).map(i=>`<circle cy="-20" r="2.1" fill="#C8590A" transform="rotate(${i*15})"/>`).join(''),
 N:()=>ring(8,'M0 0C-15 -10 -19 -38 -11 -47C-8 -50 -4 -46 0 -49C4 -46 8 -50 11 -47C19 -38 15 -10 0 0Z',0,1,`fill="url(#gN)" stroke="rgba(40,10,120,.25)" stroke-width=".8"`)+ring(8,'M0 -14V-38M-4 -16L-7 -36M4 -16L7 -36',0,1,'fill="none" stroke="rgba(50,20,150,.22)" stroke-width="1"')+R(20).map(i=>`<circle cy="${i%2?-20:-23}" r="1.9" fill="#FFD75A" transform="rotate(${i*18})"/>`).join(''),
 T:()=>[[14,0,1],[14,13,.86],[12,4,.7],[12,18,.55]].map(([n,o,s])=>ring(n,'M0 0C-12 -14 -12 -36 0 -50C12 -36 12 -14 0 0Z',o,s,`fill="url(#gT)" stroke="rgba(130,0,70,.28)" stroke-width=".8"`)).join('')
};
export { K, DEFS };
