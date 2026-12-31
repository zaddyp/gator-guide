/* 3D-Gebäude, Schatten und Bäume mit WebGL 2.
   Dieselbe schräge Parallelprojektion wie die Karte, damit Punkte und Namen genau passen.
   Farben, Fenster, Dächer und Bäume sind eigene Darstellung, keine Modelle aus dem Spiel. */
{
/* Gelände: Höhenfeld aus der eigenen Kartendatei, in Karteneinheiten. Ohne Höhen ist der Boden überall 0 */
const GLSL_FELD=`uniform highp sampler2D feld;uniform vec4 feldLage;uniform float basis;
float grund(vec2 p){if(feldLage.w<.5)return 0.;ivec2 g=textureSize(feld,0);vec2 u=(p-feldLage.xy)*feldLage.z-.5;if(u.x<0.||u.y<0.||u.x>float(g.x-2)||u.y>float(g.y-2))return 0.;ivec2 i=ivec2(floor(u));vec2 f=fract(u);
 return mix(mix(texelFetch(feld,i,0).r,texelFetch(feld,i+ivec2(1,0),0).r,f.x),mix(texelFetch(feld,i+ivec2(0,1),0).r,texelFetch(feld,i+ivec2(1,1),0).r,f.x),f.y);}
`;
const GLSL_WAND=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec4 w;
uniform vec2 mitte,dreh,schirm;uniform float zoom,kipp,hoch,schatten;uniform vec4 lage;
out vec3 vN,vC;out vec4 vW;out vec2 vP;
${GLSL_FELD}void main(){vec3 q=p;if(schatten>.5){q.xy+=vec2(.55,-.38)*max(0.,p.z-grund(p.xy));q.z=grund(q.xy);}
 q.z-=basis;vec2 d=q.xy-mitte;float x=d.x*dreh.x-d.y*dreh.y,y=d.x*dreh.y+d.y*dreh.x;
 vec2 s=vec2(x*zoom,y*zoom*kipp-q.z*hoch*zoom);
 float nah=(y*hoch+q.z*kipp)/lage.x;
 gl_Position=vec4(s.x/schirm.x*2.,-s.y/schirm.y*2.,-nah*.98-schatten*lage.y,1.);vN=n;vC=c;vW=w;vP=q.xy;}`;
const GLSL_FARBE=`#version 300 es
precision highp float;
in vec3 vN,vC;in vec4 vW;in vec2 vP;out vec4 o;
uniform float schatten,nacht,mitBoden,zoom;uniform vec3 boden;uniform sampler2D tex;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){if(schatten>.5){o=vec4(0.,0.,0.,nacht>.5?.38:.24);return;}
 vec3 L=normalize(vec3(-.55,.38,.8));float d=max(dot(normalize(vN),L),0.);
 vec3 c=vC;float art=vW.w,glanz=0.;vec3 licht=vec3(0.);if(art>8.5&&mitBoden>1.5)c=c*.5+vec3(.03,.02,.02);
 if(art<4.){ /* Wand: vW = (Meter entlang, Höhe, Gebäudehöhe, Art) */
  float sz=art>1.5&&art<2.5?3.9:3.3,br=art>1.5&&art<2.5?1.7:art>2.5?6.:3.1;vec2 g=vec2(vW.x/br,vW.y/sz),f=fract(g),i=floor(g);
  vec2 fw=fwidth(g);float fein=1.-smoothstep(.28,.7,max(fw.x,fw.y));
  vec2 lo=art>1.5&&art<2.5?vec2(.06,.1):vec2(.22,.3),hi=art>1.5&&art<2.5?vec2(.94,.9):vec2(.78,.8);
  vec2 k=smoothstep(lo-fw,lo+fw,f)*(1.-smoothstep(hi-fw,hi+fw,f));float fenster=k.x*k.y*step(vW.y,vW.z-1.2);
  if(vW.y<sz&&art<1.5)fenster*=.6;float mittel=(hi.x-lo.x)*(hi.y-lo.y);fenster=mix(mittel*.8,fenster,fein);
  float r=h(i+floor(vC.xy*91.));vec3 glas=mix(vec3(.24,.36,.46),vec3(.55,.72,.82),.25+.5*smoothstep(0.,60.,vW.y)+.2*r);
  if(art>.5&&art<1.5){float b=abs(fract(vW.y/6.6)-.5);c=mix(c,vec3(1.),smoothstep(.44,.48,b)*.75*fein);}
  c=mix(c,glas,fenster*(art>1.5&&art<2.5?.88:.74));
  float an=step(nacht>.5?.52:1.1,r);licht=mix(vec3(1.,.78,.42),vec3(.62,.86,1.),step(.86,h(i.yx+3.)))*fenster*1.05;licht=mix(vec3(1.,.8,.5)*mittel*.34,licht*an,fein);if(nacht<.5)licht=vec3(0.);
  if(art>.5&&art<1.5&&nacht>.5)licht+=smoothstep(.45,.49,abs(fract(vW.y/9.9)-.5))*mix(vec3(1.,.2,.65),vec3(.1,.85,1.),h(floor(vC.xy*57.)))*.8*fein;
  c*=.72+.28*smoothstep(0.,5.,vW.y);
 }else if(art>5.5&&art<8.){c*=.9;
 }else if(art<5.||art<5.5&&mitBoden>1.5){ /* Flachdach, mit Zeichnung der eigenen Kartendatei falls geladen */
  if(mitBoden>.5){vec3 t=texture(tex,(vP-boden.xy)/boden.z).rgb;if(mitBoden>1.5)c=t*1.16;else{float l=dot(t,vec3(.3,.5,.2))/.68;c*=clamp(.35+l*.72,.4,1.35);}}
  else{vec2 g=vP*32./7.;float r=h(floor(g)+floor(vC.xy*77.));vec2 f=abs(fract(g)-.5);float kl=step(.86,r)*step(max(f.x,f.y),.24);c*=1.-.22*kl*(1.-smoothstep(.3,.8,fwidth(g.x)));}
 }
 float s=.6+.52*d;vec3 tag=c*s*vec3(1.04,1.01,.95),na=c*(.2+.22*d)*vec3(.62,.72,1.15)+licht;
 o=vec4(mix(tag,na,nacht),1.);}`;
const GLSL_BAUM=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=4) in vec4 b;
uniform vec2 mitte,dreh,schirm;uniform float zoom,kipp,hoch,schatten;uniform vec4 lage;
out vec3 vN,vC;out vec4 vW;out vec2 vP;
${GLSL_FELD}void main(){float a=b.w*6.283,s0=sin(a),c0=cos(a);vec3 q=vec3(p.x*c0-p.y*s0,p.x*s0+p.y*c0,p.z)*b.z;q.xy+=b.xy;
 if(schatten>.5){q.xy+=vec2(.55,-.38)*q.z;q.z=grund(q.xy);}else q.z+=grund(b.xy);
 q.z-=basis;vec2 d=q.xy-mitte;float x=d.x*dreh.x-d.y*dreh.y,y=d.x*dreh.y+d.y*dreh.x;
 vec2 s=vec2(x*zoom,y*zoom*kipp-q.z*hoch*zoom);float nah=(y*hoch+q.z*kipp)/lage.x;
 gl_Position=vec4(s.x/schirm.x*2.,-s.y/schirm.y*2.,-nah*.98-schatten*lage.y,1.);
 vN=vec3(n.x*c0-n.y*s0,n.x*s0+n.y*c0,n.z);vC=c*(.86+.28*fract(b.w*7.));vW=vec4(0.,0.,0.,9.);vP=q.xy;}`;
/* Boden mit Bergen: Gitter über dem Höhenfeld, belegt mit der gezeichneten Karte (bild) */
const GLSL_LAND=`#version 300 es
precision highp float;
layout(location=0) in vec2 p;
uniform vec2 mitte,dreh,schirm;uniform float zoom,kipp,hoch;uniform vec4 lage,stueck,bildLage;uniform vec2 bildDreh;uniform vec2 bildMitte;
out vec2 vU;out vec2 vP;
${GLSL_FELD}
void main(){vec2 q=stueck.xy+p*stueck.z;float h=grund(q)-basis;vec2 d=q-mitte;float x=d.x*dreh.x-d.y*dreh.y,y=d.x*dreh.y+d.y*dreh.x;
 vec2 s=vec2(x*zoom,y*zoom*kipp-h*hoch*zoom);float nah=(y*hoch+h*kipp)/lage.x;
 gl_Position=vec4(s.x/schirm.x*2.,-s.y/schirm.y*2.,-nah*.98,1.);
 vec2 e=q-bildMitte;vU=(vec2(e.x*bildDreh.x-e.y*bildDreh.y,e.x*bildDreh.y+e.y*bildDreh.x)-bildLage.xy)/bildLage.zw;vP=q;}`;
const GLSL_LANDF=`#version 300 es
precision highp float;
in vec2 vU;in vec2 vP;out vec4 o;uniform sampler2D bild;uniform float foto,weite;
${GLSL_FELD}
void main(){float e=weite;vec3 n=normalize(vec3(grund(vP-vec2(e,0.))-grund(vP+vec2(e,0.)),grund(vP-vec2(0.,e))-grund(vP+vec2(0.,e)),2.*e));
 vec3 b=texture(bild,vU).rgb;float d=dot(n,normalize(vec3(-.55,.38,.8)))/.767,st=1.-n.z,h=(grund(vP))*32.;
 if(foto>.5){o=vec4(b*clamp(.72+.28*d,.62,1.12),1.);return;} /* Das Luftbild bringt eigene Schatten mit */
 /* Spielkarte: Licht und Schatten der Hänge, Fels an steilen Stellen, oben etwas heller. Nur auf Land */
 float gruen=smoothstep(.0,.06,b.g-max(b.r,b.b)*.98)*smoothstep(3.,12.,h),fels=smoothstep(.16,.38,st)*gruen;
 b=mix(b,vec3(.62,.56,.45),fels*.42);b=mix(b,b*1.08+vec3(.07,.06,.02),gruen*smoothstep(60.,360.,h)*.6);
 float s=d<1.?mix(1.,d,1.05):1.+(d-1.)*.95;b*=clamp(s,.34,1.32);b=mix(b,b*vec3(.86,.93,1.1),clamp(1.-d,0.,1.)*.6);
 o=vec4(b,1.);}`;
const earcut=window.earcut.default||window.earcut;
let gl=null,cv=null,aus=false,pw,pb,pl,U={},tex=null,wand=[],baum=[],fertig=null,feld=null,feldVon=null,bild=null,netz=null;
const zufall=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const F={deko:['#f6c9c0','#bfe3d6','#f7e3a8','#cfd8f3','#f3b9a4','#fdf4e6','#b9dcea','#e9c7e2'],stadt:['#e8e2d6','#d8cfc0','#c9d0d6','#e9d8c3','#d3c4b4','#f0ece4'],glas:['#9fb6c6','#8aa6b8','#b4c4cf','#7f97a8'],land:['#f1e3c6','#e6cfae','#d6e0d3','#f4efe4','#cfdde4','#e9c9b0'],industrie:['#c9c2b4','#b7b9b6','#a9b4ba','#c4ab91'],ziegel:['#c0694a','#a9573f','#b87a58','#8f5a48','#9a9489','#7f8a8f']};
F.rgb=Object.fromEntries(Object.entries(F).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,v.map(hex)]));
function programm(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));U[p.id=v===GLSL_BAUM?'b':v===GLSL_LAND?'l':'w']=new Proxy({},{get:(o,k)=>o[k]??=gl.getUniformLocation(p,k)});return p}
function puffer(d,n){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);let o=0;const s=n.reduce((a,[,k])=>a+k,0)*4;for(const[i,k]of n){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,s,o);o+=k*4}return b}
/* Gebäude: Stil nach Lage und Grösse */
function stil(x,y,fl,h,r,b){const w=(a,i)=>F.rgb[a][Math.floor(zufall(x+i,y)*F.rgb[a].length)];
  if(b.s==='b')return[6,hex('#d3d0c8'),hex('#c3c6c6')];
  if(b.c)return[b.s==='g'?2:b.s==='d'?1:0,hex(b.c),b.s==='g'?w('stadt',2):hex(b.c)];
  if(h>42)return[r<.6?2:1,r<.6?w('glas',0):w('stadt',0),w('stadt',5)];
  if(x>540&&y>420&&y<540)return[1,w('deko',0),w('stadt',3)];
  if(fl<420&&h<11)return[0,w('land',0),w('ziegel',2),1];
  if(fl>2600&&h<18)return[3,w('industrie',0),w('industrie',4)];
  return[0,w(x>430&&y<600?'stadt':'land',0),w('stadt',7)]}
/* Teile eines Baus teilen sich Farbe und Art */
const flaecheM=g=>{let a=0;for(let i=0,j=g.length-2;i<g.length;j=i,i+=2)a+=g[j]*g[i+1]-g[i]*g[j+1];return Math.abs(a)*512};
function stil2(b){const u=b.u;if(!u.st){const x=(u.b[0]+u.b[2])/2,y=(u.b[1]+u.b[3])/2;u.st=stil(x,y,flaecheM(u.g[0]),u.h*32,zufall(x,y),b);}return u.st}
function bauen(L,haus,hoehe){const T=32,K=new Map(),H=[];
  const kachel=(x,y)=>{const i=Math.floor(x/T)+'_'+Math.floor(y/T);let k=K.get(i);if(!k)K.set(i,k={v:[],b:[1e9,1e9,-1e9,-1e9],h:0});return k};
  for(const b of haus){const g=b.g[0],m=g.length/2;let a=0;for(let i=0;i<m;i++){const j=(i+1)%m;a+=g[2*i]*g[2*j+1]-g[2*j]*g[2*i+1]}a/=2;const fl=Math.abs(a)*1024,x=(b.b[0]+b.b[2])/2,y=(b.b[1]+b.b[3])/2,h=b.h,hm=h*32,[art,c,d,sp]=b.u?stil2(b):stil(x,y,fl,hm,zufall(x,y),b),z0=b.z||0,gr=hoehe?hoehe(x,y):0,k=kachel(x,y),V=k.v;
    /* Mauern reichen am Hang bis zum Boden, Bahntrassen folgen dem Gelände */
    const auf=(X,Y,Z)=>!hoehe?Z:b.s==='b'?Z+hoehe(X,Y):Z>0?Z+gr:Math.min(gr,hoehe(X,Y))-.02;
    k.b=[Math.min(k.b[0],b.b[0]),Math.min(k.b[1],b.b[1]),Math.max(k.b[2],b.b[2]),Math.max(k.b[3],b.b[3])];k.h=Math.max(k.h,h*1.2);
    const mauer=(r,z0,z1,s)=>{let w=0;const n=r.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,x0=r[2*i],y0=r[2*i+1],x1=r[2*j],y1=r[2*j+1],l=Math.hypot(x1-x0,y1-y0);if(!l)continue;const nx=(y1-y0)/l*s,ny=-(x1-x0)/l*s,e=w+l*32,p=(X,Y,Z,u)=>{const A=auf(X,Y,Z);V.push(X,Y,A,nx,ny,0,...c,u,b.s==='b'?Z*32:(A-gr)*32,hm,art)};p(x0,y0,z0,w);p(x1,y1,z0,e);p(x1,y1,z1,e);p(x0,y0,z0,w);p(x1,y1,z1,e);p(x0,y0,z1,w);w=e}};
    const dach=(rs,z)=>{const f=[],lo=[];for(const r of rs){if(f.length)lo.push(f.length/2);for(const q of r)f.push(q)}for(const i of earcut(f,lo.length?lo:null))V.push(f[2*i],f[2*i+1],auf(f[2*i],f[2*i+1],z),0,0,1,...d,0,0,0,4)};
    const s=Math.sign(a);b.g.forEach((r,i)=>{let q=s;if(i){let z=0;for(let j=0,n=r.length/2;j<n;j++){const o=(j+1)%n;z+=r[2*j]*r[2*o+1]-r[2*o]*r[2*j+1]}q=-Math.sign(z)}mauer(r,z0,h,q)});
    if(sp&&m<9&&b.g.length===1){/* kleines Haus: Walmdach */
      let sx=0,sy=0;for(let i=0;i<m;i++){sx+=g[2*i];sy+=g[2*i+1]}sx/=m;sy/=m;const z=h+Math.min(.09,Math.sqrt(Math.abs(a))*.16);k.h=Math.max(k.h,z);
      for(let i=0;i<m;i++){const j=(i+1)%m,A=[g[2*i],g[2*i+1],h],B=[g[2*j],g[2*j+1],h],C=[sx,sy,z],u=B.map((v,q)=>v-A[q]),w=C.map((v,q)=>v-A[q]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=(Math.hypot(...n)||1)*(n[2]<0?-1:1);n=n.map(v=>v/l);for(const P of[A,B,C])V.push(P[0],P[1],P[2]+gr,...n,...d,0,0,0,5)}
    }else{dach(b.g,h);if(!haus.echt&&hm>42&&!b.c&&m<14&&Math.abs(a)>.12){/* zurückversetztes Technikgeschoss */const t=[];for(let i=0;i<m;i++)t.push(x+(g[2*i]-x)*.5,y+(g[2*i+1]-y)*.5);mauer(t,h,h+.13,s);dach([t],h+.13);k.h=Math.max(k.h,h+.13)}}
  }
  for(const k of K.values()){const o=gl.createVertexArray();gl.bindVertexArray(o);k.f=[puffer(k.v,[[0,3],[1,3],[2,3],[3,4]])];k.o=o;k.n=k.v.length/13;delete k.v;H.push(k)}
  return H}
/* Bäume: Palmen und Laubbäume in Parks und an Strassen, reine Dekoration */
function modell(palme){const V=[],G=hex(palme?'#4f8a3d':'#4d7f3f'),G2=hex(palme?'#6aa84f':'#6b9b4c'),S=hex(palme?'#9a7f5f':'#76583f'),t=(a,b,c,f)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=(Math.hypot(...n)||1)*(palme&&n[2]<0?-1:1);n=n.map(v=>v/l);for(const p of[a,b,c])V.push(...p,...n,...f)};
  const H=palme?1:.34,r=palme?.025:.045;for(let i=0;i<4;i++){const a=i*1.571,b=a+1.571,A=[Math.cos(a)*r,Math.sin(a)*r],B=[Math.cos(b)*r,Math.sin(b)*r];t([...A,0],[...B,0],[...B,H],S);t([...A,0],[...B,H],[...A,H],S)}
  if(palme)for(let i=0;i<8;i++){const a=i*.785,x=Math.cos(a),y=Math.sin(a),q=.075,m=[x*.24,y*.24,1.1],e=[x*.46,y*.46,.86],l=[-y*q,x*q];t([0,0,1],[m[0]+l[0],m[1]+l[1],m[2]-.03],m,G);t([0,0,1],m,[m[0]-l[0],m[1]-l[1],m[2]-.03],G2);t(m,[m[0]+l[0],m[1]+l[1],m[2]-.03],e,G);t(m,e,[m[0]-l[0],m[1]-l[1],m[2]-.03],G2)}
  else{const ring=(z,R,o)=>Array.from({length:6},(_,i)=>[Math.cos(i*1.047+o)*R,Math.sin(i*1.047+o)*R,z]),a=ring(.42,.3,0),b=ring(.72,.36,.5),c=ring(.98,.2,0),o=[0,0,1.12],u=[0,0,.32];for(let i=0;i<6;i++){const j=(i+1)%6;t(u,a[j],a[i],G);t(a[i],a[j],b[i],G);t(a[j],b[j],b[i],G);t(b[i],b[j],c[j],G2);t(b[i],c[j],c[i],G2);t(c[i],c[j],o,G2)}}
  return V}
function pflanzen(L,haus){const belegt=new Set(),z=(x,y)=>Math.floor(x/.22)*8192+Math.floor(y/.22),str=[];
  for(const n of['highway','main','minor','street'])for(const e of L[n]||[])for(const g of e.g||[]){str.push([n,g]);for(let i=0;i+3<g.length;i+=2){const l=Math.hypot(g[i+2]-g[i],g[i+3]-g[i+1]),m=Math.max(1,Math.ceil(l/.12));for(let j=0;j<=m;j++){const x=g[i]+(g[i+2]-g[i])*j/m,y=g[i+1]+(g[i+3]-g[i+1])*j/m;belegt.add(z(x,y))}}}
  const innen=(x,y,rs)=>{let c=false;for(const r of rs)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>y!==r[j+1]>y&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c};
  for(const b of haus)for(let x=b.b[0];x<=b.b[2]+.2;x+=.2)for(let y=b.b[1];y<=b.b[3]+.2;y+=.2)if(innen(x,y,b.g))belegt.add(z(x,y));
  const K=new Map(),setz=(x,y,p,h)=>{const q=z(x,y);if(belegt.has(q))return;belegt.add(q);const i=Math.floor(x/32)+'_'+Math.floor(y/32);let k=K.get(i);if(!k)K.set(i,k={p:[],l:[],b:[1e9,1e9,-1e9,-1e9]});k[p?'p':'l'].push(x,y,h?Math.max(.1,Math.min(.75,h/35)):(p?.26:.27)+zufall(x,y)*.13,zufall(y,x));k.b=[Math.min(k.b[0],x),Math.min(k.b[1],y),Math.max(k.b[2],x),Math.max(k.b[3],y)]};
  if(haus.baum)haus.baum.forEach((a,i)=>{belegt.clear();for(let j=0;j<a.length;j+=2)setz(a[j],a[j+1],!i,haus.bh?.[i]?.[j/2])});
  const golf=(L.golf||[]);
  if(!haus.baum)for(const e of L.park||[]){if(!e.g)continue;const fl=(e.b[2]-e.b[0])*(e.b[3]-e.b[1]),d=fl>600?1.5:fl>80?1:.62;for(let x=e.b[0];x<e.b[2];x+=d)for(let y=e.b[1];y<e.b[3];y+=d){const X=x+zufall(x,y)*d,Y=y+zufall(y,x+9)*d;if(innen(X,Y,e.g)&&!golf.some(o=>X>o.b[0]&&X<o.b[2]&&Y>o.b[1]&&Y<o.b[3]&&zufall(X,Y)<.8))setz(X,Y,Y>430&&zufall(X+4,Y)<.6)}}
  if(!haus.baum)for(const[n,g]of str){if(n==='highway')continue;let w=.4;for(let i=0;i+3<g.length;i+=2){const dx=g[i+2]-g[i],dy=g[i+3]-g[i+1],l=Math.hypot(dx,dy);if(!l)continue;for(;w<l;w+=.85){const x=g[i]+dx*w/l,y=g[i+1]+dy*w/l;if(zufall(x,y)<(x>540||y>660?.25:.55))continue;const s=(zufall(y,x)<.5?-1:1)*.3;setz(x-dy/l*s,y+dx/l*s,y>430&&(x>470||y>640))}w-=l}}
  const M=[1,0].map(p=>{const v=modell(p);return{v,n:v.length/9}}),out=[];
  for(const k of K.values())for(const[a,m]of[[k.p,M[0]],[k.l,M[1]]]){if(!a.length)continue;const o=gl.createVertexArray();gl.bindVertexArray(o);const f=[puffer(m.v,[[0,3],[1,3],[2,3]]),puffer(a,[[4,4]])];gl.vertexAttribDivisor(4,1);out.push({o,f,n:m.n,z:a.length/4,b:k.b})}
  return out}
function start(){cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,antialias:true,stencil:true,premultipliedAlpha:true});if(!gl)throw Error('kein WebGL 2');
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;fertig=null;U={};tex=null;wand=[];baum=[];feld=feldVon=bild=netz=null});
  pw=programm(GLSL_WAND,GLSL_FARBE);pb=programm(GLSL_BAUM,GLSL_FARBE);pl=programm(GLSL_LAND,GLSL_LANDF)}
const TEIL=64;
function gitter(){const v=[],i=[],n=TEIL+1;for(let y=0;y<n;y++)for(let x=0;x<n;x++)v.push(x,y);for(let y=0;y<TEIL;y++)for(let x=0;x<TEIL;x++){const a=y*n+x;i.push(a,a+1,a+n,a+1,a+n+1,a+n)}
  const o=gl.createVertexArray();gl.bindVertexArray(o);puffer(v,[[0,2]]);const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{o,n:i.length}}
function flaeche(e,f){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+e);gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,f);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
/* Zeichnet den Ausschnitt und kopiert ihn auf die Karte. false: Gerät kann es nicht */
function zeichne({cx,W,H,dpr,cam,layers,haus,x0,y0,x1,y1,nacht,boden,wieder,land,nahe=true,foto=false}){if(aus)return false;
  try{if(!gl)start();if(!haus.length&&!land)return true;const hf=land?.feld||null;
    if(nahe&&(fertig!==haus||fertig.hf!==hf)){for(const k of[...wand,...baum]){k.f.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(k.o)}wand=bauen(layers,haus,land?.hoehe);baum=pflanzen(layers,haus);fertig=haus;fertig.hf=hf}
    const d=Math.min(dpr,2),w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    const up=Math.sqrt(1-cam.t*cam.t),R=Math.max(W,H)/cam.z/cam.t*1.2+8+(land?30:0),rand=6,B=nahe&&boden&&cam.z>5?boden(x0-1,y0-1,x1+1,y1+1):null;
    if(B&&(B.neu||!tex)){tex??=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,B.c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
    if(hf&&feldVon!==hf){if(feld)gl.deleteTexture(feld);feld=flaeche(1,gl.NEAREST);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,hf.b,hf.h,0,gl.RED,gl.FLOAT,hf.d);feldVon=hf}
    const hang=u=>{gl.uniform1i(u.feld,1);if(hf)gl.uniform4f(u.feldLage,hf.x,hf.y,hf.q,1);else gl.uniform4f(u.feldLage,0,0,1,0);gl.uniform1f(u.basis,land?land.basis:0)};
    const setz=p=>{gl.useProgram(p);const u=U[p.id];gl.uniform2f(u.mitte,cam.x,cam.y);gl.uniform2f(u.dreh,Math.cos(cam.r),Math.sin(cam.r));gl.uniform2f(u.schirm,W,H);gl.uniform1f(u.zoom,cam.z);gl.uniform1f(u.kipp,cam.t);gl.uniform1f(u.hoch,up);gl.uniform4f(u.lage,R,land?.12/R:0,0,0);hang(u);gl.uniform1i(u.tex,0);gl.uniform1f(u.nacht,nacht?1:0);gl.uniform1f(u.mitBoden,B?foto?2:1:0);if(B)gl.uniform3f(u.boden,B.x,B.y,B.s);return u};
    if(land){const b=land.bild;if(!bild)bild=flaeche(2,gl.LINEAR);if(b.neu){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,bild);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b.c)}
      netz??=gitter();gl.useProgram(pl);const u=U[pl.id];gl.uniform2f(u.mitte,cam.x,cam.y);gl.uniform2f(u.dreh,Math.cos(cam.r),Math.sin(cam.r));gl.uniform2f(u.schirm,W,H);gl.uniform1f(u.zoom,cam.z);gl.uniform1f(u.kipp,cam.t);gl.uniform1f(u.hoch,up);gl.uniform4f(u.lage,R,0,0,0);hang(u);
      gl.uniform1i(u.bild,2);gl.uniform1f(u.foto,foto?1:0);gl.uniform1f(u.weite,Math.min(1.2,Math.max(1/hf.q,2.2/cam.z)));gl.uniform2f(u.bildMitte,b.x,b.y);gl.uniform2f(u.bildDreh,Math.cos(b.r),Math.sin(b.r));gl.uniform4f(u.bildLage,b.u,b.v,b.b,b.h);gl.bindVertexArray(netz.o);
      let s=1/hf.q;while((x1-x0)*(y1-y0)/(s*TEIL)**2>30)s*=2;const g=s*TEIL,c=Math.cos(cam.r),n=Math.sin(cam.r),rx=(W/cam.z+g*1.5)/2;
      for(let y=Math.floor(y0/g)*g;y<y1;y+=g)for(let x=Math.floor(x0/g)*g;x<x1;x+=g){const X=x+g/2-cam.x,Y=y+g/2-cam.y;if(Math.abs(X*c-Y*n)>rx)continue;gl.uniform4f(u.stueck,x,y,s,0);gl.drawElements(gl.TRIANGLES,netz.n,gl.UNSIGNED_SHORT,0)}}
    const da=k=>nahe&&k.b[0]-rand<x1&&k.b[2]+rand>x0&&k.b[1]-rand<y1&&k.b[3]+rand>y0,baeume=cam.z>8?baum.filter(da):[],waende=wand.filter(da);
    for(const s of nahe?foto?[0]:[1,0]:[]){/* Schatten auf dem Gelände: jede Stelle nur einmal abdunkeln */if(land){if(s){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);gl.depthMask(true)}}
      let u=setz(pw);gl.uniform1f(u.schatten,s);for(const k of waende){gl.bindVertexArray(k.o);gl.drawArrays(gl.TRIANGLES,0,k.n)}
      if(baeume.length){u=setz(pb);gl.uniform1f(u.schatten,s);for(const k of baeume){gl.bindVertexArray(k.o);gl.drawArraysInstanced(gl.TRIANGLES,0,k.n,k.z)}}
      if(s&&!land)gl.clear(gl.DEPTH_BUFFER_BIT)}
    cx.setTransform(dpr,0,0,dpr,0,0);cx.drawImage(cv,0,0,W,H);return true
  }catch(e){console.warn('3D nicht verfügbar:',e.message);aus=true;return false}}
window.Drei={zeichne,geht:()=>!aus};
}
