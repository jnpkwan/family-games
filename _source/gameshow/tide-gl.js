// The shaders and shapes of Tide's world: a deck in the sea, wet paint on it, blocks to hide behind, and everybody as a drop of paint. tide-view.js decides what goes where.
// Steps are the unit everywhere: x to the right, y down the floor, z up. Needs WebGL 2, which every phone since 2021 has. Older ones get a flat picture (tide-view.js).
import { W, H } from './tide-rules.js';
import { CW, CH } from './tide-sim.js';
import { lookOf, paletteOf } from './tide-looks.js';
const TAU = Math.PI * 2, EDGE = 3, DEEP = 6; // EDGE = the rim around the floor, DEEP = how far down the sea is

const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;
uniform mat4 M;uniform vec3 eye;uniform float time;uniform float ice;
const vec3 L=vec3(-.40,-.52,.755);
uniform vec3 look[14];uniform float seaKind;
vec3 sky(vec3 d){float u=clamp(d.z,0.,1.);vec3 c=mix(look[0],look[1],pow(u,.6));return c+vec3(1.,.97,.9)*smoothstep(.965,.985,dot(d,L))*1.2;}
`;
// What the deck lies in, seen from above at w. s = how far from the nearest edge.
const SEA = `vec3 sea(sampler2D N,vec2 w,float s){
if(seaKind>3.5){float n=texture(N,w/47.).r*.6+texture(N,w/15.+.3).g*.4,m=texture(N,w/140.+.7).b;vec3 c=mix(look[5],look[6],smoothstep(.35,.62,n));return mix(c,look[7],smoothstep(.45,.75,m)*.7)*(.96+.08*step(.62,texture(N,w/6.).r));}
if(seaKind>2.5){float n=texture(N,w/170.+vec2(time*.002,0.)).r,m=texture(N,w/90.+.4).g;vec3 c=mix(look[5],look[6],smoothstep(.40,.68,n));c=mix(c,look[7],smoothstep(.52,.80,m)*.38);for(int i=0;i<2;i++){vec2 g=w/(i==0?9.:21.),f=floor(g);float h=fract(sin(dot(f,vec2(41.3,289.1)))*43758.5),h2=fract(h*91.7);vec2 at=vec2(.2+.6*h,.2+.6*h2);c+=step(.45,h2)*(1.-smoothstep(.02,.075,length(g-f-at)))*(.55+.45*sin(time*(1.+h*2.)+h*40.));}return c;}
vec2 q=w/62.;float t=time*(seaKind>1.5?1.6:seaKind>.5?.55:1.);vec4 a=texture(N,q+vec2(t*.010,t*.006)),b=texture(N,q*1.9-vec2(t*.013,-t*.008));float n=a.r*.6+b.g*.4,ca=fwidth(n)+.006;
if(seaKind>1.5){float m=texture(N,q*.42+vec2(t*.004,0.)).g*.65+n*.35;vec3 c=mix(look[5],look[6],smoothstep(.36,.50,m));return mix(c,look[7],smoothstep(.47,.62,m))*(.93+.10*smoothstep(.4,.7,b.r));}
if(seaKind>.5){n=texture(N,q*.55+vec2(t*.008,t*.005)).r*.75+n*.25;float l=abs(n-.51),h=1.-smoothstep(.0,.13,l);vec3 c=mix(look[5],look[6],h*h);c=mix(c,look[7],1.-smoothstep(.012,.03+ca,l));return mix(c,look[6],smoothstep(7.,0.,s)*.65)*(.94+.06*sin(time*1.7+n*20.));}
vec3 c=mix(look[5],look[6],smoothstep(90.,0.,s));c=mix(c,look[7],smoothstep(24.,0.,s+n*8.)*.85);float l=abs(n-.52);return c+(look[7]*.16+.02)*(1.-smoothstep(.014,.014+ca*2.,l))*smoothstep(80.,6.,s);}
`;
// The paint, smoothed and given a hand-made edge. Drawn once a frame into a picture of its own, so the floor only has to look it up.
const MIX_V = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const MIX_F = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T,N;
void main(){vec2 p=v*vec2(${W}.,${H}.);vec2 w=(texture(N,p/34.).rg-.5)*3.+(texture(N,p/19.+.37).rg-.5)*.9;vec2 q=(p+w)/vec2(${W}.,${H}.),e=.42/vec2(${W}.,${H}.);
vec4 a=texture(T,q+e*vec2(1.,.4))+texture(T,q+e*vec2(-.4,1.))+texture(T,q+e*vec2(-1.,-.4))+texture(T,q+e*vec2(.4,-1.));o=vec4(a.rgb*.25,1.);}`;

const FLOOR_V = HEAD + `in vec2 p;out vec2 w;void main(){w=p;gl_Position=M*vec4(p,0.,1.);}`;
const FLOOR_F = HEAD + SEA + `in vec2 w;out vec4 o;uniform sampler2D P,N;uniform vec3 A,B,Ad,Bd;uniform vec4 wall[14],pool[12],belt[4],zone[14];uniform vec2 way[4],zk[14];uniform int walls,pools,belts,zones;uniform float flood,floodHow,go[4];
float box(vec2 p,vec4 r,float k){vec2 c=r.xy+r.zw*.5,d=abs(p-c)-r.zw*.5+k;return length(max(d,0.))+min(max(d.x,d.y),0.)-k;}
float height(vec2 p){vec4 t=texture(P,p/vec2(${W}.,${H}.));return smoothstep(.36,.80,t.r+t.g)-.55*(1.-smoothstep(0.,.42,abs(t.r-t.g)))*step(.25,min(t.r,t.g));}
void main(){vec3 V=normalize(eye-vec3(w,0.));vec4 t=texture(P,w/vec2(${W}.,${H}.));float m=t.r+t.g,aa=fwidth(m)*.8+.012;
// The deck: pale slabs, a little uneven, with lines on it like a court.
vec2 c=floor(w/8.),g=abs(fract(w/8.)-.5);float tone=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);vec3 k=mix(look[2],look[3],tone*.8);
float j=max(g.x,g.y),ja=fwidth(j)+.001;k*=1.-.13*smoothstep(.488-ja,.488+ja,j);k*=.985+.03*texture(N,w/13.).b;
k=mix(k,mix(vec3(.74,.88,.96),vec3(.90,.97,1.),texture(N,w/19.+.2).r),ice);
float line=min(abs(w.x-${W / 2}.),abs(length(w-vec2(${W / 2}.,${H / 2}.))-10.));float la=fwidth(line);k=mix(k,look[4],.75*(1.-smoothstep(.28,.28+la*1.5,line)));
// Walkways: a darker strip with arrows that go where it takes you. They show through the paint.
float arrow=0.;for(int i=0;i<belts;i++){vec4 r=belt[i];float in_=1.-smoothstep(-.15,.15,box(w,r,1.));if(in_<=0.)continue;vec2 u=normalize(way[i]+1e-4),q=w-r.xy-r.zw*.5;float a=dot(q,u),b=abs(dot(q,vec2(-u.y,u.x))),half_=dot(r.zw*.5,abs(vec2(-u.y,u.x)));float f=fract((a+b*.8-go[i])/7.),fa=fwidth(a)/7.*1.5;arrow=max(arrow,in_*smoothstep(.5,4.,length(way[i]))*smoothstep(.5-fa,.5,f)*(1.-smoothstep(.80,.80+fa,f))*(1.-smoothstep(half_-2.2,half_-1.6,b)));k=mix(k,k*.80,in_);}k=mix(k,look[4],arrow*.6);
// Special ground. zk = what it is, and how it's doing: 1 ice, 2 mud, 3 a plate with power, 4 where a gate comes up, 5 a trapdoor, 6 a floor that spins, 7 a street, 8 a track. over = what shows through the paint too.
vec4 over=vec4(0.);for(int i=0;i<zones;i++){vec4 r=zone[i];float kd=zk[i].x,lv=zk[i].y;vec2 q=w-r.xy-r.zw*.5;float d=kd>7.5?abs(length(q/(r.zw*.5))-1.)*min(r.z,r.w)*.5-4.6:kd>5.5&&kd<6.5?length(q)-r.z*.5:box(w,r,kd<2.5?3.:.8);float da=fwidth(d)+.02,a=1.-smoothstep(-da,da,d);if(a<=0.)continue;
if(kd<1.5){float n=texture(N,w/19.+.2).r,sc=1.-smoothstep(.0,.02,abs(texture(N,w*vec2(.021,.055)).g-.5));k=mix(k,mix(vec3(.72,.87,.96),vec3(.92,.98,1.),n)+sc*.10,a*.92);}
else if(kd<2.5){float n=texture(N,w/21.+vec2(time*.006,0.)).r,b=texture(N,w/8.-vec2(0.,time*.01)).g;vec3 c=mix(vec3(.36,.31,.20),vec3(.52,.50,.36),n);c=mix(c,vec3(.70,.84,.86),smoothstep(.55,.62,n*.6+b*.4)*.65);vec2 g=abs(fract(w/2.6)-.5);float tu=1.-smoothstep(.10,.16,length(g));c=mix(c,vec3(.45,.72,.28),tu*.95);over=vec4(.36,.62,.22,max(over.a,a*tu*.85));k=mix(k,c,a);k*=1.-.25*(1.-smoothstep(0.,.9,-d))*a;}
else if(kd<3.5){float st=step(.5,fract((w.x+w.y)/3.2)),ed=smoothstep(-1.5,-1.3,d),pu=.75+.25*sin(time*5.);k=mix(k,mix(vec3(.98,.80,.22)*pu+.05,mix(vec3(.12,.14,.2),vec3(1.,.82,.2),st),ed),a);over=vec4(1.,.86,.3,max(over.a,a*(ed*.8+.34*pu)));}
else if(kd<4.5){float ed=smoothstep(-.9,-.6,d);k=mix(k,mix(k*.62,vec3(.16,.15,.2),ed),a);over=vec4(.1,.1,.16,max(over.a,a*(ed*.5+.12)));}
else if(kd<5.5){float ed=smoothstep(-.65,-.4,d),mid=1.-smoothstep(.22,.36,abs(r.z<r.w?q.y:q.x));vec3 c=k*mix(.80,1.05,step(.5,fract((r.z<r.w?w.x:w.y)/2.4)));k=mix(k,c,a);float fl=lv*(.5+.5*sin(time*22.));over=mix(over,vec4(mix(vec3(.10,.07,.12),vec3(1.,.75,.1),step(.01,lv)),1.),a*max(max(ed,mid)*.8,fl*.55));}
else if(kd<6.5){float l=length(q),an=atan(q.y,q.x)-lv,gr=.5+.5*sin(l*4.2),sw=pow(abs(cos(an)),18.);vec3 c=mix(k*.62,k*.80,gr)+sw*.18;k=mix(k,c,a);float ed=smoothstep(-1.,-.7,d),sp=(1.-smoothstep(.16,.3,abs(fract(an/${(TAU / 6).toFixed(5)}+.5)-.5)*l*.5))*step(l,r.z*.5-1.)*step(r.z*.22,l);over=vec4(1.,1.,1.,max(over.a,a*max(ed*.8,sp*.42)));}
else if(kd<7.5){k=mix(k,vec3(.30,.31,.36)*(.95+.1*texture(N,w/5.).r),a);float da2=1.-smoothstep(.25,.4,abs(q.x)),ds=step(.5,fract(w.y/7.)),ed=1.-smoothstep(.2,.35,abs(d+.8));over=vec4(1.,.86,.35,max(over.a,a*max(da2*ds,ed)*.8));}
else{k=mix(k,vec3(.33,.34,.39)*(.95+.1*texture(N,w/5.).r),a);float ed=smoothstep(-1.3,-1.1,d),st=step(.5,fract(atan(q.y,q.x)*7.));over=vec4(mix(vec3(1.),vec3(.95,.55,.12),st),max(over.a,a*ed*.85));}}
// Shade: soft next to the blocks, crisp where they throw it.
float near=9.,thrown=9.;for(int i=0;i<walls;i++){near=min(near,box(w,wall[i],1.4));thrown=min(thrown,min(box(w-vec2(1.1,1.4),wall[i],1.4),box(w-vec2(2.3,3.),wall[i],1.4)));}
float rim=min(min(w.x,w.y),min(${W}.-w.x,${H}.-w.y));float sh=1.-.34*(1.-smoothstep(-.35,.45,thrown));sh*=.80+.20*smoothstep(0.,2.6,near);sh*=.86+.14*smoothstep(0.,1.6,rim);
float on=smoothstep(.5-aa,.5+aa,m);
// Paint is thick: it throws a little shadow, bulges at the edge, and mirrors the sky.
vec2 s=w-vec2(.55,.72);vec4 u=texture(P,s/vec2(${W}.,${H}.));float ps=smoothstep(.38,.60,u.r+u.g);k*=1.-.24*ps*(1.-on);float hole=9.;for(int i=0;i<pools;i++)hole=min(hole,box(w,pool[i],2.2));
float e=.34,h=height(w);vec2 d=vec2(height(w+vec2(e,0.))-height(w-vec2(e,0.)),height(w+vec2(0.,e))-height(w-vec2(0.,e)));
vec2 r1=texture(N,w/31.+vec2(time*.004,0.)).ba-.5,r2=texture(N,w/12.5+.6).ba-.5;vec3 n=normalize(vec3(-d*.95-(r1*.5+r2*.28)*h,1.));
bool first=t.r>t.g;vec3 col=first?A:B,deep=first?Ad:Bd;float lit=clamp(dot(n,L),0.,1.);
vec3 pc=mix(deep,col,.42+.62*smoothstep(.30,.92,lit));pc=mix(pc,pc*1.12+.07,t.b*.55);
vec3 R=reflect(-V,n);float f=.05+.95*pow(1.-max(dot(n,V),0.),5.);pc+=sky(R)*f*.55;float hot=dot(n.xy,vec2(-.59,-.81)),hw=fwidth(hot)+.004;pc+=smoothstep(.215-hw,.215+hw,hot)*(.34+.25*t.b)*h+.12*smoothstep(.08,.2,hot);pc*=1.-.07*smoothstep(.1,.3,-hot);
pc=mix(pc,vec3(1.),arrow*.26);k=mix(k,over.rgb,over.a);pc=mix(pc,over.rgb,over.a*.8);vec3 all=mix(k,pc,on)*sh;
// Holes: you look down the side of the deck into what's below.
if(hole<1.){vec2 dn=normalize(V.xy+1e-4);float deep_=9.;for(int i=0;i<pools;i++)deep_=min(deep_,box(w-dn*2.4,pool[i],2.2));float ha=fwidth(hole)+.02;vec3 in_=sea(N,w-dn*4.,-deep_*1.6);if(seaKind<.5){float e2=deep_+(texture(N,w/23.+time*.01).r-.5)*1.4;in_=mix(in_,look[8],(1.-smoothstep(.1,.5,abs(e2+1.1)-.12))*.75);}in_=mix(in_,look[12]*(.8+.3*step(.5,fract((w.x+w.y)/5.))),smoothstep(-.12,.12,deep_));in_*=.72+.28*smoothstep(0.,-3.5,hole);all=mix(all,look[11],(1.-smoothstep(.75-ha,.75+ha,hole)));all=mix(all,in_,1.-smoothstep(-ha,ha,hole));}
// The sea coming in over the long sides.
if(flood>.05){float e3=(floodHow>.5?abs(w.x-${W / 2}.):min(w.y,${H}.-w.y))-flood-(texture(N,w/27.+(floodHow>.5?vec2(0.,-time*.09):vec2(time*.02,0.))).r-.5)*4.,ea=fwidth(e3)+.02;vec3 water=seaKind>3.5?mix(vec3(.09,.42,.66),vec3(.42,.78,.90),smoothstep(.42,.62,texture(N,w/24.-vec2(0.,time*.16)).r*.6+texture(N,w/11.-vec2(0.,time*.22)).g*.4)):mix(sea(N,w*1.3,3.),look[7],.35);all=mix(all,water,.80*(1.-smoothstep(-ea,ea,e3))*smoothstep(.05,2.,flood));all=mix(all,look[8],smoothstep(.5,2.5,flood)*(.95*(1.-smoothstep(.55,.55+ea,abs(e3)))+.5*(1.-smoothstep(.2,.2+ea,abs(e3+2.6)))));}
o=vec4(all,1.);}`;

const SEA_V = HEAD + `in vec2 p;out vec2 w;void main(){w=vec2(${W / 2}.,${H / 2}.)+p*520.;gl_Position=M*vec4(w,-${DEEP}.,1.);}`;
const SEA_F = HEAD + SEA + `in vec2 w;out vec4 o;uniform sampler2D N;
void main(){vec2 d=abs(w-vec2(${W / 2}.,${H / 2}.))-vec2(${W / 2 + EDGE - 4}.,${H / 2 + EDGE - 4}.);float s=length(max(d,0.))+min(max(d.x,d.y),0.)-4.;
vec3 c=sea(N,w,s);if(seaKind<.5){float n=texture(N,w/62.+vec2(time*.010,time*.006)).r*.6+texture(N,w/32.6-vec2(time*.013,-time*.008)).g*.4;
float wave=s+(n-.5)*5.5-1.1-.7*sin(time*1.1),fo=1.-smoothstep(0.,.45,abs(wave)-.35);fo=max(fo,.6*(1.-smoothstep(0.,.35,abs(wave-4.2)-.16)));c=mix(c,look[8],fo*.92);}
if(seaKind<.5||seaKind>1.5&&seaKind<2.5||seaKind>3.5)c*=1.-(seaKind>1.?.16:.35)*(1.-smoothstep(0.,3.,abs(s)))*step(s,3.);c*=.80+.20*smoothstep(-2.,7.,s);
o=vec4(c,1.);}`;

const SOLID_V = HEAD + `in vec3 p,n;in float kind;uniform vec3 off;out vec3 w,m;out float k;void main(){w=p+off;m=n;k=kind;gl_Position=M*vec4(w,1.);}`;
const SOLID_F = HEAD + `in vec3 w,m;in float k;out vec4 o;uniform sampler2D P,N;uniform vec3 A,B,Ad,Bd;
void main(){vec3 n=normalize(m),V=normalize(eye-w);float d=max(dot(n,L),0.),up=smoothstep(.3,.95,n.z);
vec3 c;if(k<.5){c=mix(look[10],mix(min(look[9]*1.12+.05,vec3(1.)),look[9],smoothstep(.97,.999,n.z)),up);c*=mix(.72+.5*d,.80+.25*d,up);c*=.72+.28*smoothstep(0.,3.4,w.z);}
else if(k<1.5){c=mix(look[11]*.76,look[11],up);c*=.62+.48*d;}
else{float b=step(.5,fract((w.x+w.y)/9.));c=mix(look[12],look[13],b);c*=.6+.6*d;c=mix(c,look[7],smoothstep(-4.4,-6.,w.z)*.7);}
// Paint that lands against a block runs up its side.
if(k<.5){vec2 q=w.xy+n.xy*1.1;vec4 t=texture(P,clamp(q,vec2(.3),vec2(${W - 0.3},${H - 0.3}))/vec2(${W}.,${H}.));float a=dot(w.xy,vec2(n.y,-n.x)),z=3.1,g=texture(N,vec2(a/17.+w.x*.013,w.y*.017)).r*.7+texture(N,vec2(a/6.,.3+w.x*.02)).g*.5;float top=(t.r+t.g)*z*(.25+g*1.05),aa=fwidth(w.z)+.02;
float on=smoothstep(.42,.5,t.r+t.g)*(1.-smoothstep(top-aa,top+aa,w.z))*(1.-up);bool f=t.r>t.g;vec3 pc=mix(f?Ad:Bd,f?A:B,.45+.6*d);pc+=smoothstep(.985,.994,dot(normalize(L+V),n))*.5;c=mix(c,pc,on);}
c+=sky(reflect(-V,n))*.05*pow(1.-max(dot(n,V),0.),3.);o=vec4(c,1.);}`;

// Drops, shots, splashes, buoys: one round shape, pulled into a tip at the front as far as asked.
const BLOB_V = HEAD + `in vec3 p;in vec3 at,size;in vec2 turn;in vec4 color;out vec3 w,n;out vec4 c;out float low;
void main(){vec3 q=p,m=p;float t=turn.y;if(t<0.){float r=length(p.yz);m=vec3(sign(p.x)*pow(abs(p.x),7.),p.yz*pow(r,6.));}else if(q.x>0.){float s=1.-t*.88*q.x*q.x;q.yz*=s;q.x*=1.+t*.62;m=normalize(vec3(p.x*(1.-t*.55)+t*.35*(1.-p.x),p.yz));}m=normalize(m/size);q*=size;float a=cos(turn.x),b=sin(turn.x);
w=at+vec3(q.x*a-q.y*b,q.x*b+q.y*a,q.z);n=vec3(m.x*a-m.y*b,m.x*b+m.y*a,m.z);c=color;low=p.z;gl_Position=M*vec4(w,1.);}`;
const BLOB_F = HEAD + `in vec3 w,n;in vec4 c;in float low;out vec4 o;
void main(){vec3 m=normalize(n),V=normalize(eye-w);float d=dot(m,L);vec3 k=c.rgb*(.58+.5*smoothstep(-.35,.8,d));k*=.80+.20*smoothstep(-.9,.1,low);k+=sky(reflect(-V,m))*(.04+.55*pow(1.-max(dot(m,V),0.),3.))*c.a;k+=smoothstep(.962,.982,dot(normalize(L+V),m))*.75*c.a;o=vec4(k,1.);}`;

// Flat marks on the floor. kind 0 = soft shadow, 1 = ring, 2 = dashed ring that turns, 3 = disc, 4 = arrow
const MARK_V = HEAD + `in vec2 p;in vec4 spot;in vec4 color;in float kind;out vec2 q;out vec4 c;flat out float k;flat out float th;void main(){q=p;c=color;k=kind;th=spot.w;gl_Position=M*vec4(spot.xy+p*spot.z,.05,1.);}`;
const MARK_F = HEAD + `in vec2 q;in vec4 c;flat in float k;flat in float th;out vec4 o;
void main(){float r=length(q),e=fwidth(r)*1.2,a=0.;if(k<.5)a=1.-smoothstep(.45,1.,r);else if(k<2.5){a=smoothstep(1.-th-e,1.-th,r)*(1.-smoothstep(1.-e,1.,r));if(k>1.5)a*=smoothstep(.02,.08,abs(fract(atan(q.y,q.x)/${TAU.toFixed(5)}*9.+time*.35)-.5)-.16);}
else a=1.-smoothstep(1.-e,1.,r);o=vec4(c.rgb,c.a*a);}`;

// Faces always look at you.
const FACE_V = HEAD + `in vec2 p;in vec4 spot;in vec4 cell;in vec4 fill;uniform vec3 R,U;out vec2 q;out vec4 a;out vec4 b;void main(){q=p;a=cell;b=fill;vec3 w=spot.xyz+(R*p.x-U*p.y)*spot.w;gl_Position=M*vec4(w,1.);}`;
const FACE_F = HEAD + `in vec2 q;in vec4 a;in vec4 b;out vec4 o;uniform sampler2D F;
void main(){bool cut=b.a>1.5;float hurt=cut?b.a-2.:b.a,r=length(q),e=fwidth(r);vec4 t=texture(F,a.xy+((cut?q:q/.845)*.5+.5)*a.zw);vec3 c=t.rgb;
if(cut){if(t.a<.03)discard;float f=fwidth(q.y),y=.88-1.76*hurt+sin(q.x*7.+time*6.)*.05;c=mix(c,b.rgb,step(.001,hurt)*smoothstep(y-f,y+f,q.y)*.8);o=vec4(mix(vec3(1.),c,smoothstep(.8,1.,t.a)),t.a);return;}
if(r>1.)discard;float in_=1.-smoothstep(.845-e,.845,r);
float y=.845-1.69*hurt+sin(q.x*7.+time*6.)*.05;c=mix(c,b.rgb,step(.001,hurt)*smoothstep(y-e,y+e,q.y)*.86);
c*=1.-.16*smoothstep(.1,.85,q.y);c+=vec3(1.)*.20*smoothstep(.80,.5,length((q-vec2(-.22,-.42))*vec2(1.1,1.7))/.62)*step(0.,-q.y);
vec3 ring=vec3(1.)*(1.-.16*smoothstep(-.6,1.,q.y));o=vec4(mix(ring,c,in_),1.-smoothstep(1.-e*1.5,1.,r));}`;

// A wave that curls over at the top.
const WAVE_V = HEAD + `in vec2 p;in vec4 spot;in vec3 tint;out vec2 q;out vec3 c;out vec3 w;
void main(){float u=p.x,v=p.y,tall=pow(max(1.-u*u,0.),.45)*(.92+.08*sin(time*17.+u*9.))*spot.w;vec2 f=v<.62?mix(vec2(-6.5,0.),vec2(.3,4.6),smoothstep(0.,1.,v/.62)):v<.85?mix(vec2(.3,4.6),vec2(3.,3.5),(v-.62)/.23):mix(vec2(3.,3.5),vec2(1.5,0.),(v-.85)/.15);
f.y+=v>.4&&v<.8?.35*sin(u*14.+time*12.):0.;float a=cos(spot.z),b=sin(spot.z),x=f.x*tall-abs(u)*3.4,y=u*10.8;w=vec3(spot.xy+vec2(x*a-y*b,x*b+y*a),f.y*tall*1.05);q=p;c=tint;gl_Position=M*vec4(w,1.);}`;
const WAVE_F = HEAD + `in vec2 q;in vec3 c;in vec3 w;out vec4 o;uniform sampler2D N;
void main(){float n=texture(N,vec2(q.x*.35,q.y*.4-time*.5)).r;vec3 k=c*(.72+.55*smoothstep(0.,.7,q.y));k*=.92+.16*step(.5,fract(q.x*5.+n*1.2));float foam=smoothstep(.56,.66,q.y+(n-.5)*.3)*(1.-smoothstep(.90,.97,q.y));k=mix(k,vec3(1.),foam);k*=q.y>.88?.62:1.;o=vec4(k,1.);}`;

/* ---------- shapes ---------- */
// A block with round corners and a soft top edge.
function block(out, x, y, w, h, r, z0, z1, bevel, kind) {
  const N = 6, L = [], ring = []; r = Math.min(r, w / 2, h / 2);
  [[x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]].forEach(([cx, cy, q]) => { for (let i = 0; i <= N; i++) { const a = (q + i / N) * TAU / 4; L.push([cx, cy, Math.cos(a), Math.sin(a)]); } });
  const at = (z, off, nz) => ring.push(L.map(([cx, cy, c, s]) => [cx + c * (r - off), cy + s * (r - off), z, c * Math.sqrt(1 - nz * nz), s * Math.sqrt(1 - nz * nz), nz]));
  at(z0, 0, 0); at(z1 - bevel, 0, 0); for (let i = 1; i <= 4; i++) { const a = i / 4 * TAU / 4; at(z1 - bevel + bevel * Math.sin(a), bevel * (1 - Math.cos(a)), Math.sin(a)); }
  const put = (p) => out.push(...p, kind), n = L.length; for (let k = 0; k + 1 < ring.length; k++) for (let i = 0; i < n; i++) { const a = ring[k][i], b = ring[k][(i + 1) % n], c = ring[k + 1][i], d = ring[k + 1][(i + 1) % n]; [a, b, c, b, d, c].forEach(put); }
  const top = ring[ring.length - 1], mid = [x + w / 2, y + h / 2, z1, 0, 0, 1]; for (let i = 0; i < n; i++) [mid, top[i], top[(i + 1) % n]].forEach(put);
}
// A ball, or with full = 4 a rod with rounded edges (the shader works out how its surface leans: turn.y < 0).
function ball(a, b, full = 1) {
  const k = (v) => Math.sign(v) * Math.abs(v) ** (1 / full);
  const P = [], I = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const t = j / b * Math.PI, f = i / a * TAU; P.push(k(Math.cos(t)), k(Math.sin(t)) * Math.cos(f), k(Math.sin(t)) * Math.sin(f)); }
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; I.push(k, k + 1, k + a + 1, k + 1, k + a + 2, k + a + 1); } return [new Float32Array(P), new Uint16Array(I)];
}
// Soft noise that repeats: red and green push the paint's edge around, blue and alpha are how a calm surface leans.
function noise() {
  const n = 256, a = new Uint8Array(n * n * 4), T = [0, 1, 2].map((s) => { let q = 7 + s * 131; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647), L = []; for (let i = 0; i < 26; i++) { const u = Math.round(r() * 14 - 7), v = Math.round(r() * 14 - 7); if (!u && !v) continue; L.push([u, v, r() * TAU, 1 / Math.hypot(u, v) ** .75]); } return L; });
  const wave = (L, x, y) => { let s = 0, dx = 0, dy = 0; for (const [u, v, f, g] of L) { const t = (u * x + v * y) / n * TAU + f; s += Math.sin(t) * g; const c = Math.cos(t) * g; dx += c * u; dy += c * v; } return [s, dx, dy]; };
  const f = new Float32Array(n * n * 4), most = [0, 0, 0, 0]; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const r = wave(T[2], x, y); [wave(T[0], x, y)[0], wave(T[1], x, y)[0], r[1], r[2]].forEach((v, k) => { f[i + k] = v; most[k] = Math.max(most[k], Math.abs(v)); }); }
  for (let i = 0; i < f.length; i++) a[i] = 127.5 + f[i] / most[i % 4] * 127; return a;
}

/* ---------- the machine ---------- */
export function makeGL(canvas, { tex, walls, pools = [], belts = [], slides = [], look, colors, ice }) {
  const theme = lookOf(look), palette = paletteOf(theme);
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (vs, fs, attrs) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const buffer = (d, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, d, gl.STATIC_DRAW); return b; };
  // sizes = how many numbers each attribute takes. With n, there's one of everything in it for each copy.
  const layout = (parts) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); let k = 0; parts.forEach(({ b, sizes, each }) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); const all = sizes.reduce((a, c) => a + c, 0); let at = 0; sizes.forEach((s) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, s, gl.FLOAT, false, all * 4, at * 4); if (each) gl.vertexAttribDivisor(k, 1); at += s; k++; }); }); return v; };
  const image = (w, h, d, wrap, fmt = gl.RGBA) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, fmt, gl.UNSIGNED_BYTE, d); return t; };
  const many = (max, sizes) => { const per = sizes.reduce((a, c) => a + c, 0), d = new Float32Array(max * per), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW); return { d, b, per, max, n: 0, sizes, put(...v) { if (this.n < max) d.set(v, this.n++ * per); }, up() { if (!this.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, this.n * per); } }; };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), PW = CW * 3, PH = CH * 3;
  const tT = image(CW, CH, tex, gl.CLAMP_TO_EDGE), tN = image(256, 256, noise(), gl.REPEAT), tP = image(PW, PH, null, gl.CLAMP_TO_EDGE), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tP, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const AT = 1024, CELL = 192, tF = image(AT, AT, null, gl.CLAMP_TO_EDGE);
  const V = []; walls.forEach(([x, y, w, h]) => block(V, x, y, w, h, 1.5, 0, 3.4, .55, 0)); [[-EDGE, -EDGE, W + EDGE * 2, EDGE], [-EDGE, H, W + EDGE * 2, EDGE], [-EDGE, -EDGE, EDGE, H + EDGE * 2], [W, -EDGE, EDGE, H + EDGE * 2]].forEach(([x, y, w, h]) => block(V, x, y, w, h, 1.4, -DEEP, 1.3, .5, 1)); block(V, -EDGE - .5, -EDGE - .5, W + EDGE * 2 + 1, H + EDGE * 2 + 1, 2, -DEEP - 1, -.6, .4, 2);
  const solids = V.length / 7, loose = slides.map(([, , w, h]) => { const v = []; block(v, 0, 0, w, h, 1.5, 0, 4, .55, 0); return v; }), [bp, bi] = ball(18, 14), [cp, ci] = ball(8, 6), [rp, ri] = ball(14, 12, 4), grid = []; for (let j = 0; j < 18; j++) for (let i = 0; i < 28; i++) { const a = i / 14 - 1, b = a + 1 / 14, c = j / 18, d = c + 1 / 18; grid.push(a, c, b, c, a, d, b, c, b, d, a, d); }
  const S = { mix: make(MIX_V, MIX_F, ['p']), floor: make(FLOOR_V, FLOOR_F, ['p']), sea: make(SEA_V, SEA_F, ['p']), solid: make(SOLID_V, SOLID_F, ['p', 'n', 'kind']), blob: make(BLOB_V, BLOB_F, ['p', 'at', 'size', 'turn', 'color']), mark: make(MARK_V, MARK_F, ['p', 'spot', 'color', 'kind']), face: make(FACE_V, FACE_F, ['p', 'spot', 'cell', 'fill']), wave: make(WAVE_V, WAVE_F, ['p', 'spot', 'tint']) };
  const big = many(420, [3, 3, 2, 4]), small = many(700, [3, 3, 2, 4]), marks = many(300, [4, 4, 1]), faces = many(40, [4, 4, 4]), waves = many(12, [4, 3]), rods = many(420, [3, 3, 2, 4]);
  const vQuad = layout([{ b: quad, sizes: [2] }]), vFloor = layout([{ b: buffer(new Float32Array([0, 0, W, 0, 0, H, W, H])), sizes: [2] }]), vSolid = layout([{ b: buffer(new Float32Array(V)), sizes: [3, 3, 1] }]), vLoose = loose.map((v) => layout([{ b: buffer(new Float32Array(v)), sizes: [3, 3, 1] }])), vMark = layout([{ b: quad, sizes: [2] }, Object.assign({ each: true }, marks)]), vFace = layout([{ b: quad, sizes: [2] }, Object.assign({ each: true }, faces)]), vWave = layout([{ b: buffer(new Float32Array(grid)), sizes: [2] }, Object.assign({ each: true }, waves)]);
  const round = (p, i, m) => { const v = layout([{ b: buffer(p), sizes: [3] }, Object.assign({ each: true }, m)]); gl.bindVertexArray(v); buffer(i, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { v, n: i.length }; }, vBig = round(bp, bi, big), vSmall = round(cp, ci, small), vRod = round(rp, ri, rods);
  const flat = new Float32Array(56), fixed = Math.min(14 - slides.length, walls.length), flatP = new Float32Array(48), flatB = new Float32Array(16), flatW = new Float32Array(8), flatZ = new Float32Array(56), flatK = new Float32Array(28); walls.slice(0, fixed).forEach((w, i) => flat.set(w, i * 4));
  let holes = 0, was = 0; const went = new Float32Array(4); // how far each walkway has run
  let now = { movers: [], flood: 0 };
  // Faces are painted next to each other in one picture: slot(i) is a canvas to draw on, seen(i) sends it.
  const pen = document.createElement('canvas'); pen.width = pen.height = CELL; const x = pen.getContext('2d', { willReadFrequently: true }), across = Math.floor(AT / CELL);
  const slot = (i) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CELL, CELL); return [x, CELL]; }, seen = (i) => { gl.bindTexture(gl.TEXTURE_2D, tF); gl.texSubImage2D(gl.TEXTURE_2D, 0, (i % across) * CELL, Math.floor(i / across) * CELL, gl.RGBA, gl.UNSIGNED_BYTE, pen); }, cell = (i) => [(i % across * CELL + 1) / AT, (Math.floor(i / across) * CELL + 1) / AT, (CELL - 2) / AT, (CELL - 2) / AT];
  const use = (s, cam, t) => { gl.useProgram(s.p); const u = s.u; if (u.M) gl.uniformMatrix4fv(u.M, false, cam.M); if (u.eye) gl.uniform3fv(u.eye, cam.eye); if (u.time) gl.uniform1f(u.time, t); if (u.ice) gl.uniform1f(u.ice, ice ? 1 : 0); [['A', 0], ['B', 1], ['Ad', 2], ['Bd', 3]].forEach(([n, i]) => { if (u[n]) gl.uniform3fv(u[n], colors[i]); }); [['T', 0], ['N', 1], ['P', 2], ['F', 3]].forEach(([n, i]) => { if (u[n]) gl.uniform1i(u[n], i); }); if (u.R) { gl.uniform3fv(u.R, cam.R); gl.uniform3fv(u.U, cam.U); } if (u.look) gl.uniform3fv(u.look, palette); if (u.seaKind) gl.uniform1f(u.seaKind, theme.sea); if (u.off) gl.uniform3f(u.off, 0, 0, 0);
    if (u.walls) { now.movers.forEach((w, i) => flat.set(w[4] > -2.2 ? w.slice(0, 4) : [-99, -99, 0, 0], (fixed + i) * 4)); const P = pools.concat(now.holes || []).slice(0, 12), Z = (now.zones || []).slice(0, 14), K = (now.belts || belts).slice(0, 4); holes = P.length; P.forEach((w, i) => flatP.set(w, i * 4)); K.forEach((w, i) => { flatB.set(w.slice(0, 4), i * 4); flatW.set(w.slice(4, 6), i * 2); }); Z.forEach((z, i) => { flatZ.set(z.slice(0, 4), i * 4); flatK.set(z.slice(4, 6), i * 2); }); const past = Math.min(.1, Math.max(0, t - was)); was = t; K.forEach((w, i) => { went[i] = (went[i] + Math.hypot(w[4], w[5]) * past) % 7; }); gl.uniform1fv(u.go, went); gl.uniform1i(u.zones, Z.length); gl.uniform4fv(u.zone, flatZ); gl.uniform2fv(u.zk, flatK); gl.uniform1f(u.floodHow, now.how === 'middle' ? 1 : 0); gl.uniform1i(u.walls, fixed + now.movers.length); gl.uniform4fv(u.wall, flat); gl.uniform1i(u.pools, holes); gl.uniform4fv(u.pool, flatP); gl.uniform1i(u.belts, Math.min(4, belts.length)); gl.uniform4fv(u.belt, flatB); gl.uniform2fv(u.way, flatW); gl.uniform1f(u.flood, now.flood); } };
  const copies = (s, v, m, cam, t, f) => { if (!m.n) return; m.up(); use(s, cam, t); gl.bindVertexArray(v); f(m.n); };
  // place = what has moved or changed: { movers, flood, how, belts, zones, holes }.
  function draw(cam, t, spot, top, place) {
    if (place) now = place;
    [tT, tN, tP, tF].forEach((k, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, i === 2 ? null : k); }); gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CW, CH, gl.RGBA, gl.UNSIGNED_BYTE, tex);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, PW, PH); use(S.mix, cam, t); gl.bindVertexArray(vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tP); gl.activeTexture(gl.TEXTURE3);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    use(S.sea, cam, t); gl.bindVertexArray(vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); use(S.solid, cam, t); gl.bindVertexArray(vSolid); gl.drawArrays(gl.TRIANGLES, 0, solids); now.movers.forEach(([x, y, , , z], i) => { if (z < -4) return; gl.uniform3f(S.solid.u.off, x, y, z); gl.bindVertexArray(vLoose[i]); gl.drawArrays(gl.TRIANGLES, 0, loose[i].length / 7); }); use(S.floor, cam, t); gl.bindVertexArray(vFloor); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); copies(S.mark, vMark, marks, cam, t, (n) => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)); gl.depthMask(true); gl.disable(gl.BLEND);
    copies(S.blob, vBig.v, big, cam, t, (n) => gl.drawElementsInstanced(gl.TRIANGLES, vBig.n, gl.UNSIGNED_SHORT, 0, n)); copies(S.blob, vSmall.v, small, cam, t, (n) => gl.drawElementsInstanced(gl.TRIANGLES, vSmall.n, gl.UNSIGNED_SHORT, 0, n)); copies(S.blob, vRod.v, rods, cam, t, (n) => gl.drawElementsInstanced(gl.TRIANGLES, vRod.n, gl.UNSIGNED_SHORT, 0, n)); copies(S.wave, vWave, waves, cam, t, (n) => gl.drawArraysInstanced(gl.TRIANGLES, 0, grid.length / 2, n));
    gl.enable(gl.BLEND); copies(S.face, vFace, faces, cam, t, (n) => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)); gl.bindVertexArray(null); [big, small, marks, faces, waves, rods].forEach((m) => { m.n = 0; });
  }
  // Browsers only allow so many of these at a time, so a finished round gives its own back.
  const stop = () => { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
  return { draw, stop, rods, big, small, marks, faces, waves, slot, seen, cell, room: across * across };
}
