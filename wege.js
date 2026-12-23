/* Wegsuche über das Strassennetz der eingebauten Karte. Einheit: 1 Karteneinheit = 32 m.
   netz([[Art,[x,y,x,y …]] …]) → {weg(a,b,Mittel)}. Das Netz entsteht aus Linien: gleiche Stützpunkte sind verbunden, Enden hängen sich an die nächste Linie,
   Kreuzungen verbinden sich ausser bei Autobahnen (dort ist es meist eine Brücke). */
const WEGE=(()=>{
const M=32,ARTEN=['highway','main','street','minor','weg'];
/* Durchschnitt im Spiel, km/h, grob geschätzt. meide: Faktor, mit dem Autobahnen bei der Wahl teurer werden (auf den Keys gibt es nur sie) */
const MITTEL={auto:{v:[130,85,60,48,25],halt:2.5,meide:1},velo:{v:[24,24,24,24,18],halt:1,meide:3},fuss:{v:[14,14,14,14,14],halt:0,meide:3}};
function netz(L){
  const X=[],Y=[],ids=new Map(),A=[],B=[],T=[],O=[],grad=[];
  const kn=(x,y)=>{const k=Math.round(x*100)*2e5+Math.round(y*100);let i=ids.get(k);if(i===undefined){i=X.length;X.push(x);Y.push(y);grad.push(0);ids.set(k,i)}return i},neu=(x,y)=>{X.push(x);Y.push(y);grad.push(0);return X.length-1};
  const enden=[];L.forEach(([t,p],o)=>{const a=ARTEN.indexOf(t);if(a<0||p.length<4)return;let v=kn(p[0],p[1]);const s=v;for(let i=2;i<p.length;i+=2){const w=kn(p[i],p[i+1]);if(w!==v){A.push(v);B.push(w);T.push(a);O.push(o)}v=w}if(v!==s)enden.push([s,o,a],[v,o,a])});
  const n0=A.length,an=new Map();for(let e=0;e<n0;e++)for(const v of[A[e],B[e]]){const s=an.get(v);if(s===undefined)an.set(v,O[e]);else if(s!==O[e])an.set(v,-1)}
  /* Raster für Nachbarschaft */
  const Z=2,G=new Map(),zk=(i,j)=>i*4096+j,zelle=v=>Math.floor(v/Z);
  for(let e=0;e<n0;e++){const x0=zelle(Math.min(X[A[e]],X[B[e]])),x1=zelle(Math.max(X[A[e]],X[B[e]])),y0=zelle(Math.min(Y[A[e]],Y[B[e]])),y1=zelle(Math.max(Y[A[e]],Y[B[e]]));for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const k=zk(i,j),l=G.get(k);l?l.push(e):G.set(k,[e])}}
  const lot=(e,x,y)=>{const ax=X[A[e]],ay=Y[A[e]],dx=X[B[e]]-ax,dy=Y[B[e]]-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)):0,qx=ax+t*dx,qy=ay+t*dy;return[Math.hypot(qx-x,qy-y),t,qx,qy]};
  const teil=new Map(),schnitt=(e,t,v)=>{const l=teil.get(e);l?l.push([t,v]):teil.set(e,[[t,v]])},extra=[];
  /* Lose Enden: an die nächste andere Linie. Autobahn und Strasse nur, wenn sie sich wirklich berühren */
  for(const[v,o,a]of enden){if(an.get(v)===-1)continue;const x=X[v],y=Y[v];let b=null;for(let i=zelle(x)-1;i<=zelle(x)+1;i++)for(let j=zelle(y)-1;j<=zelle(y)+1;j++)for(const e of G.get(zk(i,j))||[]){if(O[e]===o)continue;const q=lot(e,x,y),m=(a===0)!==(T[e]===0)?.35:1.1;if(q[0]<=m&&(!b||q[0]<b[0]))b=[...q,e]}
    if(b){const w=b[1]<=0?A[b[4]]:b[1]>=1?B[b[4]]:neu(b[2],b[3]);if(w>=ids.size)schnitt(b[4],b[1],w);if(w!==v)extra.push([v,w,Math.max(a,T[b[4]])])}}
  /* Kreuzungen ohne gemeinsamen Punkt */
  const seen=new Set();for(const l of G.values())for(let i=0;i<l.length;i++){const e=l[i];if(!T[e])continue;for(let j=0;j<i;j++){const f=l[j];if(!T[f]||O[e]===O[f]&&Math.abs(e-f)<2)continue;const a=A[e],b=B[e],c=A[f],d=B[f];if(a===c||a===d||b===c||b===d)continue;
      const r=X[b]-X[a],s=Y[b]-Y[a],u=X[d]-X[c],w=Y[d]-Y[c],q=r*w-s*u;if(Math.abs(q)<1e-9)continue;const t=((X[c]-X[a])*w-(Y[c]-Y[a])*u)/q,z=((X[c]-X[a])*s-(Y[c]-Y[a])*r)/q;if(t<=0||t>=1||z<=0||z>=1)continue;const k=Math.max(e,f)*1e6+Math.min(e,f);if(seen.has(k))continue;seen.add(k);const v=neu(X[a]+t*r,Y[a]+t*s);schnitt(e,t,v);schnitt(f,z,v)}}
  const a=[],b=[],t=[];const kante=(v,w,y)=>{if(v!==w){a.push(v);b.push(w);t.push(y);grad[v]++;grad[w]++}};
  for(let e=0;e<n0;e++){const l=teil.get(e);if(!l){kante(A[e],B[e],T[e]);continue}l.sort((p,q)=>p[0]-q[0]);let v=A[e];for(const[,w]of l){kante(v,w,T[e]);v=w}kante(v,B[e],T[e])}for(const[v,w,y]of extra)kante(v,w,y);
  /* Nachbarn als dichte Listen, Teilnetze */
  const N=X.length,E=a.length,ab=new Int32Array(N+1);for(let e=0;e<E;e++){ab[a[e]+1]++;ab[b[e]+1]++}for(let i=0;i<N;i++)ab[i+1]+=ab[i];const nk=new Int32Array(2*E),p=ab.slice(),len=new Float64Array(E);for(let e=0;e<E;e++){nk[p[a[e]]++]=e;nk[p[b[e]]++]=e;len[e]=Math.hypot(X[a[e]]-X[b[e]],Y[a[e]]-Y[b[e]])}
  /* Teilnetze: Inseln ohne Strassenverbindung */
  const K=new Int32Array(N).fill(-1);{let k=0;const st=[];for(let i=0;i<N;i++){if(K[i]>=0)continue;K[i]=k;st.push(i);while(st.length){const v=st.pop();for(let q=ab[v];q<ab[v+1];q++){const e=nk[q],w=a[e]===v?b[e]:a[e];if(K[w]<0){K[w]=k;st.push(w)}}}k++}}
  function nah(x,y,k=-1){let r=null;for(let e=0;e<E;e++){if(k>=0&&K[a[e]]!==k)continue;const ax=X[a[e]],ay=Y[a[e]],dx=X[b[e]]-ax,dy=Y[b[e]]-ay,l=dx*dx+dy*dy,s=l?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)):0,d=Math.hypot(ax+s*dx-x,ay+s*dy-y);if(!r||d<r.d)r={d,e,s,x:ax+s*dx,y:ay+s*dy,k:K[a[e]]}}return r}
  function weg(p,q,mittel='auto'){const m=MITTEL[mittel],V=m.v.map(v=>v/3.6/M),W=V.map((v,i)=>i?v:v/m.meide),vm=Math.max(...W);
    let s=nah(p.x,p.y),z=nah(q.x,q.y);if(!s||!z)return null;
    if(s.k!==z.k){const s2=nah(p.x,p.y,z.k),z2=nah(q.x,q.y,s.k);if(s2.d-s.d<z2.d-z.d)s=s2;else z=z2}
    const fertig=(P,arten,halte)=>{let d=0,zeit=halte*m.halt;arten.forEach((x,i)=>{d+=x;zeit+=x/V[i]});return{p:P,m:d*M,s:zeit+(s.d+z.d)*M/(14/3.6),art:arten.map(x=>x*M),vor:s.d*M,nach:z.d*M}};
    if(s.e===z.e){const d=Math.abs(s.s-z.s)*len[s.e],ar=[0,0,0,0,0];ar[t[s.e]]=d;return fertig([[s.x,s.y],[z.x,z.y]],ar,0)}
    const g=new Float64Array(N).fill(Infinity),von=new Int32Array(N).fill(-1),zu=new Uint8Array(N),h=v=>Math.hypot(X[v]-z.x,Y[v]-z.y)/vm;
    /* Binärer Haufen */
    const H=[],F=[],auf=(v,f)=>{let i=H.length;H.push(v);F.push(f);while(i){const o=i-1>>1;if(F[o]<=f)break;H[i]=H[o];F[i]=F[o];i=o}H[i]=v;F[i]=f},ab_=()=>{const v=H[0],lv=H.pop(),lf=F.pop(),n=H.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&F[c+1]<F[c])c++;if(F[c]>=lf)break;H[i]=H[c];F[i]=F[c];i=c}H[i]=lv;F[i]=lf}return v};
    const vs=W[t[s.e]],vz=W[t[z.e]];for(const[v,d]of[[a[s.e],s.s],[b[s.e],1-s.s]]){const c=d*len[s.e]/vs;if(c<g[v]){g[v]=c;auf(v,c+h(v))}}
    let best=Infinity,ende=-1;while(H.length){const f=F[0],v=ab_();if(f>=best)break;if(zu[v])continue;zu[v]=1;
      if(v===a[z.e]||v===b[z.e]){const c=g[v]+(v===a[z.e]?z.s:1-z.s)*len[z.e]/vz;if(c<best){best=c;ende=v}}
      const halt=grad[v]>2?m.halt:0;for(let i=ab[v];i<ab[v+1];i++){const e=nk[i],w=a[e]===v?b[e]:a[e];if(zu[w])continue;const c=g[v]+len[e]/W[t[e]]+(t[e]?halt:0);if(c<g[w]){g[w]=c;von[w]=e;auf(w,c+h(w))}}}
    if(ende<0)return null;const P=[[z.x,z.y]],ar=[0,0,0,0,0];ar[t[z.e]]+=(ende===a[z.e]?z.s:1-z.s)*len[z.e];let v=ende,n=0;while(von[v]>=0){P.push([X[v],Y[v]]);const e=von[v];if(t[e]&&grad[v]>2)n++;ar[t[e]]+=len[e];v=a[e]===v?b[e]:a[e]}P.push([X[v],Y[v]],[s.x,s.y]);ar[t[s.e]]+=(v===a[s.e]?s.s:1-s.s)*len[s.e];return fertig(P.reverse(),ar,n)}
  return{weg,N,E,komp:()=>{const c=new Map();for(let e=0;e<E;e++)c.set(K[a[e]],(c.get(K[a[e]])||0)+len[e]);const l=[...c.values()].sort((x,y)=>y-x),s=l.reduce((x,y)=>x+y,0);return[l.length,...l.slice(0,5).map(x=>+(x/s*100).toFixed(1))]},kreuz:seen.size}}
return{netz,MITTEL}})();
