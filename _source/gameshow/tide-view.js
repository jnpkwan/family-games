// How the battle looks on the big screen. The floor and the paint are drawn by the graphics card, from the same cells the game counts, so what you see is
// what scores. Walls, players and splashes go on a second canvas on top.
import { W, H, TEAMS, BASE, BASE_R } from './tide-rules.js';
import { CW, CH } from './tide-sim.js';
const TAU = Math.PI * 2, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D T;uniform vec3 A,B;uniform float ice;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec2 wob(vec2 p){return vec2(ns(p*.7)+.5*ns(p*1.9),ns(p*.7+31.)+.5*ns(p*1.9+31.))-.75;}
vec4 at(vec2 s){return texture2D(T,s/vec2(${W}.,${H}.));}
float hi(vec4 t){float m=max(t.r,t.g);return smoothstep(.3,.92,m);}
void main(){vec2 p=v*vec2(${W}.,${H}.),q=p+wob(p)*1.5;vec4 t=at(q);float m=max(t.r,t.g);
vec3 floor_=mix(vec3(.945,.925,.885),vec3(.80,.90,.96),ice);vec2 g=abs(fract(p/8.)-.5);floor_*=1.-.05*smoothstep(.485,.497,max(g.x,g.y));floor_*=.975+.05*ns(p*3.);
float on=smoothstep(.46,.54,m);float sh=smoothstep(.40,.56,max(at(q-vec2(.45,.75)).r,at(q-vec2(.45,.75)).g))*(1.-on);floor_*=1.-.28*sh;
float e=.42,c=hi(t),dx=hi(at(q+vec2(e,0.)))-c,dy=hi(at(q+vec2(0.,e)))-c;float r=ns(p*.55+wob(p*.4)*2.);vec3 n=normalize(vec3(-dx*1.5-(ns(p*.55+vec2(.3,0.))-r)*.9,-dy*1.5-(ns(p*.55+vec2(0.,.3))-r)*.9,1.));
vec3 l=normalize(vec3(-.45,-.7,.62));float sp=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),70.);
vec3 k=t.r>t.g?A:B;k*=.86+.2*dot(n,l)+.06*r;k=mix(k,k*1.25+.09,t.b*.7);k+=sp*(.32+.3*t.b);
gl_FragColor=vec4(mix(floor_,k,on),1.);}`;
function makeFloor(c, sim) {
  const gl = c.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return plainFloor(c, sim);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CW, CH, 0, gl.RGBA, gl.UNSIGNED_BYTE, sim.tex);
  const u = (n) => gl.getUniformLocation(pr, n); gl.uniform3fv(u('A'), rgb(TEAMS[0].c)); gl.uniform3fv(u('B'), rgb(TEAMS[1].c)); gl.uniform1f(u('ice'), sim.tw === 'ice' ? 1 : 0);
  return () => { gl.viewport(0, 0, c.width, c.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CW, CH, gl.RGBA, gl.UNSIGNED_BYTE, sim.tex); gl.drawArrays(gl.TRIANGLES, 0, 3); };
}
// Without WebGL: flat paint, the same shapes.
function plainFloor(c, sim) {
  const x = c.getContext('2d'), s = document.createElement('canvas'); s.width = CW; s.height = CH; const y = s.getContext('2d'), im = y.createImageData(CW, CH), C = TEAMS.map((t) => rgb(t.c).map((n) => n * 255));
  return () => { for (let i = 0; i < sim.tex.length; i += 4) { const k = sim.tex[i] > 127 ? C[0] : sim.tex[i + 1] > 127 ? C[1] : [241, 236, 226]; im.data[i] = k[0]; im.data[i + 1] = k[1]; im.data[i + 2] = k[2]; im.data[i + 3] = 255; } y.putImageData(im, 0, 0); x.drawImage(s, 0, 0, c.width, c.height); };
}

// look(id) = { name, face (an image, or null), av (a letter) }. mini = no names (many players).
export function makeView({ floor, top, sim, look, calm }) {
  const draw = makeFloor(floor, sim), x = top.getContext('2d'); let z = 1, wallsAt = null, bits = [], pops = [], rings = [], shake = 0, night = null, squash = {};
  const px = (n) => n * z;
  function size(w, h) {
    const k = Math.min(window.devicePixelRatio || 1, 1920 / w, 2), cw = Math.round(w * k), ch = Math.round(h * k); if (top.width === cw && top.height === ch) return;
    [floor, top].forEach((c) => { c.width = cw; c.height = ch; }); z = cw / W; wallsAt = null;
  }
  const round = (c, a, b, w, h, r) => { c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + w, b, a + w, b + h, r); c.arcTo(a + w, b + h, a, b + h, r); c.arcTo(a, b + h, a, b, r); c.arcTo(a, b, a + w, b, r); c.closePath(); };
  // Walls stand up from the floor a little, so they're drawn once, with a side and a shadow.
  function walls() {
    const c = document.createElement('canvas'); c.width = top.width; c.height = top.height; const y = c.getContext('2d'), up = px(2.1);
    BASE.forEach(([bx, by], k) => { y.strokeStyle = 'rgba(255,255,255,.75)'; y.lineWidth = px(.5); y.setLineDash([px(2.2), px(1.5)]); y.beginPath(); y.arc(px(bx), px(by), px(BASE_R - 1), 0, TAU); y.stroke(); y.setLineDash([]); y.fillStyle = TEAMS[k].dark; y.globalAlpha = .25; y.beginPath(); y.arc(px(bx), px(by), px(4.6), 0, TAU); y.fill(); y.globalAlpha = 1; });
    sim.walls.forEach(([a, b, w, h]) => { y.fillStyle = 'rgba(10,14,50,.25)'; round(y, px(a) + up * .5, px(b) + up * .7, px(w) + up * .5, px(h), px(1.4)); y.fill(); });
    sim.walls.forEach(([a, b, w, h]) => { y.fillStyle = '#10163F'; round(y, px(a), px(b) - up * .35, px(w), px(h) + up * .35, px(1.4)); y.fill(); });
    sim.walls.forEach(([a, b, w, h]) => { const g = y.createLinearGradient(0, px(b) - up, 0, px(b + h) - up); g.addColorStop(0, '#39427E'); g.addColorStop(1, '#262D61'); y.fillStyle = g; round(y, px(a), px(b) - up, px(w), px(h), px(1.4)); y.fill(); y.strokeStyle = 'rgba(255,255,255,.16)'; y.lineWidth = px(.3); round(y, px(a + .5), px(b + .5) - up, px(w - 1), px(h - 1), px(1)); y.stroke(); });
    return c;
  }
  const spray = (k, a, b, n, power) => { if (calm) n = Math.ceil(n / 4); for (let i = 0; i < n && bits.length < 420; i++) { const d = Math.random() * TAU, v = (.3 + Math.random()) * power; bits.push({ x: a, y: b, vx: Math.cos(d) * v, vy: Math.sin(d) * v, r: .3 + Math.random() * .9, life: .3 + Math.random() * .4, k }); } };
  const pop = (t, a, b, k, big) => pops.push({ t, x: Math.max(12, Math.min(W - 12, a)), y: Math.max(7, b), k, big, age: 0 });
  // What just happened (sim.take()).
  function react(e) {
    if (e.k === 'splat') { spray(e.team, e.x, e.y, 46, 46); rings.push({ x: e.x, y: e.y, k: e.team, age: 0, r: 11 }); pop(e.by ? 'SPLAT!' : 'Gone!', e.x, e.y - 3, e.team, true); shake = Math.max(shake, .5); }
    if (e.k === 'hit') { spray(e.team, e.x, e.y, 9, 24); squash[e.id] = 1; }
    if (e.k === 'wave') { shake = 1; rings.push({ x: e.x, y: e.y, k: e.team, age: 0, r: 9 }); }
    if (e.k === 'flip') { pop(`Closed in! +${Math.max(1, Math.round(e.n * 100))}%`, e.x, e.y, e.team, true); rings.push({ x: e.x, y: e.y, k: e.team, age: 0, r: 22 }); }
    if (e.k === 'big') { const p = sim.get(e.id); if (p) { pop('Giant brush!', p.x, p.y - 5, e.team, true); rings.push({ x: p.x, y: p.y, k: e.team, age: 0, r: 16 }); } }
    if (e.k === 'back') { const p = sim.get(e.id); if (p) rings.push({ x: p.x, y: p.y, k: e.team, age: 0, r: 8 }); }
  }
  const label = (t, a, b, s, c, line) => { x.font = `800 ${s}px -apple-system,BlinkMacSystemFont,"Game Inter",Roboto,"Segoe UI",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .28; x.strokeStyle = line; x.strokeText(t, a, b); x.fillStyle = c; x.fillText(t, a, b); };
  function player(p, t, ready) {
    const L = look(p.id), T = TEAMS[p.team], big = p.big > 0 ? 1.75 : 1, r = px(p.r) * big, a = px(p.x), b = px(p.y), sq = (squash[p.id] = Math.max(0, (squash[p.id] || 0) - .08)), pulse = p.wave >= 100;
    x.fillStyle = 'rgba(10,14,50,.28)'; x.beginPath(); x.ellipse(a + r * .16, b + r * .42, r * 1.12, r * .95, 0, 0, TAU); x.fill();
    if (pulse) { x.strokeStyle = '#fff'; x.globalAlpha = .55 + .4 * Math.sin(t * 9); x.lineWidth = r * .16; x.beginPath(); x.arc(a, b, r * (1.45 + .08 * Math.sin(t * 9)), 0, TAU); x.stroke(); x.globalAlpha = 1; }
    if (p.safe > 0 && !ready) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.setLineDash([r * .3, r * .22]); x.lineWidth = r * .12; x.beginPath(); x.arc(a, b, r * 1.55, t * 3, t * 3 + TAU); x.stroke(); x.setLineDash([]); }
    // A drop of paint with its tip where the player is heading. White around it, so nobody disappears into their own color.
    x.save(); x.translate(a, b); x.rotate(p.dir); const s = r * (1 + sq * .22), kick = sim.t - (p.shot || -9) < .06 ? .12 : 0;
    x.beginPath(); x.moveTo(s * (1.62 - kick), 0); x.bezierCurveTo(s * 1.05, -s * .5, s * .72, -s * 1.06, 0, -s * 1.06); x.arc(0, 0, s * 1.06, -Math.PI / 2, Math.PI / 2, true); x.bezierCurveTo(s * .72, s * 1.06, s * 1.05, s * .5, s * (1.62 - kick), 0); x.closePath();
    x.lineWidth = r * .34; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.stroke(); x.fillStyle = p.big > 0 && Math.sin(t * 20) > 0 ? '#FFD15C' : T.dark; x.fill(); x.restore();
    const f = r * .82; if (L.face && L.face.complete && L.face.naturalWidth) { x.save(); x.beginPath(); x.arc(a, b, f, 0, TAU); x.clip(); x.drawImage(L.face, a - f, b - f, f * 2, f * 2); x.restore(); }
    else if (p.bot) { x.fillStyle = '#E9ECF7'; x.beginPath(); x.arc(a, b, f, 0, TAU); x.fill(); x.fillStyle = '#141A3C'; [-1, 1].forEach((k) => { x.beginPath(); x.arc(a + k * f * .34 + Math.cos(p.dir) * f * .16, b - f * .06 + Math.sin(p.dir) * f * .16, f * .15, 0, TAU); x.fill(); }); }
    else { x.fillStyle = T.c; x.beginPath(); x.arc(a, b, f, 0, TAU); x.fill(); label(L.av, a, b, f * 1.15, '#fff', 'rgba(0,0,0,0)'); }
    // The other team's paint creeps up over whoever is getting hit.
    if (p.hp < 100) { x.save(); x.beginPath(); x.arc(a, b, f, 0, TAU); x.clip(); x.globalAlpha = .82; x.fillStyle = TEAMS[1 - p.team].c; const y = b + f - f * 2 * (1 - p.hp / 100); x.fillRect(a - f, y, f * 2, f * 2); x.restore(); }
    if (p.away) label('zzz', a + r, b - r * 1.2, r * .6, '#fff', '#141A3C');
  }
  const nameTag = (p, k) => { const L = look(p.id); if (p.id.startsWith('cpu-')) return; const s = Math.max(12 * z / 9, px(1.75)) * k, a = px(p.x), b = px(p.y) - px(p.r) * (p.big > 0 ? 1.75 : 1) - s * .95; label(L.name, Math.max(s * 2.4, Math.min(top.width - s * 2.4, a)), Math.max(s, b), s, '#fff', TEAMS[p.team].dark); };
  // ready = still counting down: names are big, and everybody can find themselves.
  function frame(dt, ready) {
    const t = performance.now() / 1000; draw(); if (!wallsAt) wallsAt = walls();
    shake = Math.max(0, shake - dt * 2.4); const sx = calm ? 0 : Math.sin(t * 71) * shake * px(.7), sy = calm ? 0 : Math.cos(t * 83) * shake * px(.7); floor.style.transform = top.style.transform = shake > .02 && !calm ? `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)` : '';
    x.clearRect(0, 0, top.width, top.height); x.drawImage(wallsAt, 0, 0);
    rings = rings.filter((r) => (r.age += dt * 2.2) < 1); rings.forEach((r) => { x.globalAlpha = 1 - r.age; x.strokeStyle = '#fff'; x.lineWidth = px(1.6) * (1 - r.age) + 1; x.beginPath(); x.arc(px(r.x), px(r.y), px(r.r) * (.25 + .75 * Math.sqrt(r.age)), 0, TAU); x.stroke(); }); x.globalAlpha = 1;
    sim.drops.forEach((d) => { const a = px(d.x), b = px(d.y), s = px(3.1) * (1 + .08 * Math.sin(t * 6)), wait = d.wait > 0; x.save(); x.translate(a, b); x.strokeStyle = '#fff'; x.lineWidth = px(.6); x.setLineDash([px(1.6), px(1.1)]); x.beginPath(); x.arc(0, 0, s * 1.6, t, t + TAU); x.stroke(); x.setLineDash([]); if (wait) { x.restore(); return label(String(Math.ceil(d.wait)), a, b, px(4.6), '#FFD15C', '#141A3C'); } x.fillStyle = '#FFD15C'; x.strokeStyle = '#141A3C'; x.lineWidth = px(.5); x.beginPath(); x.arc(0, 0, s, 0, TAU); x.fill(); x.stroke(); x.rotate(.7); x.fillStyle = '#141A3C'; round(x, -s * .11, -s * .78, s * .22, s * .7, s * .1); x.fill(); round(x, -s * .36, -s * .2, s * .72, s * .24, s * .06); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-s * .36, s * .06); x.lineTo(s * .36, s * .06); x.lineTo(s * .4, s * .52); x.quadraticCurveTo(s * .2, s * .5, s * .06, s * .82); x.quadraticCurveTo(-s * .1, s * .5, -s * .4, s * .56); x.closePath(); x.fill(); x.stroke(); x.restore(); });
    sim.waves.forEach((w) => { x.save(); x.translate(px(w.x), px(w.y)); x.rotate(w.a); const wide = px(w.team >= 0 ? 10.5 : 0); [[px(-1.6), TEAMS[w.team].c, 5.6], [0, TEAMS[w.team].dark, 3.4], [px(1.5), '#fff', 1.5]].forEach(([o, c, th]) => { x.strokeStyle = c; x.lineWidth = px(th); x.lineCap = 'round'; x.beginPath(); for (let i = -8; i <= 8; i++) { const v = i / 8, q = o - Math.abs(v) * px(3.6) + Math.sin(t * 22 + i * 1.1) * px(.3); if (i === -8) x.moveTo(q, v * wide); else x.lineTo(q, v * wide); } x.stroke(); }); x.restore(); if (!calm) spray(w.team, w.x, w.y, 2, 30); });
    sim.shots.forEach((s) => { const a = px(s.x), b = px(s.y), l = .035; x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = px(1.9); x.beginPath(); x.moveTo(a - px(s.vx * l), b - px(s.vy * l)); x.lineTo(a, b); x.stroke(); x.strokeStyle = TEAMS[s.team].dark; x.lineWidth = px(1.25); x.stroke(); });
    const alive = sim.P.filter((p) => !(p.dead > 0)).sort((a, b) => a.y - b.y); alive.forEach((p) => player(p, t, ready));
    bits = bits.filter((q) => (q.life -= dt) > 0); bits.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 2.4 * dt; q.vy *= 1 - 2.4 * dt; x.fillStyle = TEAMS[q.k].c; x.beginPath(); x.arc(px(q.x), px(q.y), px(q.r) * Math.min(1, q.life * 5), 0, TAU); x.fill(); });
    if (sim.tw === 'dark' && !ready) dark(alive);
    alive.forEach((p) => nameTag(p, ready ? 1.55 : 1));
    pops = pops.filter((q) => (q.age += dt) < 1.1); pops.forEach((q) => { const g = Math.min(1, q.age * 9), s = px(3.4) * (g + Math.sin(g * Math.PI) * .35); x.globalAlpha = Math.min(1, (1.1 - q.age) * 4); label(q.t, px(q.x), px(q.y - q.age * 5), Math.max(1, s), '#fff', TEAMS[q.k].dark); x.globalAlpha = 1; });
  }
  // Lights out: a black sheet with a hole around every player.
  function dark(alive) {
    const c = night || (night = document.createElement('canvas')), y = c.getContext('2d'), w = Math.round(top.width / 4), h = Math.round(top.height / 4), q = w / W; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, w, h); y.fillStyle = 'rgba(6,8,30,.96)'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'destination-out';
    const hole = (a, b, r) => { const g = y.createRadialGradient(a * q, b * q, 0, a * q, b * q, r * q); g.addColorStop(0, '#000'); g.addColorStop(.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect((a - r) * q, (b - r) * q, r * 2 * q, r * 2 * q); };
    alive.forEach((p) => hole(p.x, p.y, 14)); sim.waves.forEach((v) => hole(v.x, v.y, 18)); sim.shots.forEach((v) => hole(v.x, v.y, 4)); sim.drops.forEach((v) => hole(v.x, v.y, 12)); x.drawImage(c, 0, 0, top.width, top.height);
  }
  // Browsers only allow so many of these at a time, so a finished round gives its own back.
  const stop = () => { const gl = floor.getContext('webgl'), e = gl && gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
  return { size, frame, react, stop };
}
