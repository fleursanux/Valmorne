/* VALMORNE — vraies matières : bois veiné, fer piqué de rouille, toile tissée, os, terre cuite, paille.
   Chaque sommet porte sa matière (mw : bois, fer, tissu, minéral) et sa place dans la fibre (fp). */
'use strict';
{/* ---- une seule image fabriquée au démarrage : R veines du bois, V fer martelé et rouille, B trame, A grain minéral ---- */
let TM=null;const tuile=()=>{if(TM)return TM;const n=UL?512:256,d=new Uint8Array(n*n*4);let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 const bruit=(px,py)=>{const t=new Float32Array(px*py);for(let i=0;i<t.length;i++)t[i]=R();return(u,v)=>{const x=u*px,y=v*py,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),q=b*b*(3-2*b),g=(p,r)=>t[((r%py+py)%py)*px+((p%px+px)%px)];return lerp(lerp(g(i,j),g(i+1,j),s),lerp(g(i,j+1),g(i+1,j+1),s),q)}};
 const b1=bruit(3,9),b2=bruit(6,40),b3=bruit(10,150),f1=bruit(7,7),f2=bruit(23,23),f3=bruit(80,80),m1=bruit(9,9),m2=bruit(31,31),m3=bruit(110,110),c1=bruit(12,12);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,k=(y*n+x)*4;
  const w=v*9+b1(u,v)*2.2,an=Math.abs((w%1+1)%1-.5)*2;let b=.34+.3*Math.pow(an,.6)+.24*b2(u,v)+.3*(b3(u,v)-.35);if(b3(u+.3,v+.17)>.86)b*=.45;
  const r=f1(u,v)*.55+f2(u,v)*.45;let f=.3+.4*r+.3*f3(u,v);
  const K=48,a=u*K,c=v*K,i=Math.floor(a),j=Math.floor(c),e=(i+j)&1,p=Math.sin((a-i)*Math.PI),q=Math.sin((c-j)*Math.PI);let t=(e?.35+.65*p*Math.sqrt(q):.25+.6*q*Math.sqrt(p))*(.72+.4*m2(u,v));
  let g=.45*m1(u,v)+.3*m2(u,v)+.35*m3(u,v);const cr=Math.abs(c1(u,v)-.5);if(cr<.022&&m1(u+.4,v)>.5)g*=.35+cr*25;
  d[k]=clamp(b,0,1)*255;d[k+1]=clamp(f,0,1)*255;d[k+2]=clamp(t,0,1)*255;d[k+3]=clamp(g,0,1)*255}
 const t=TM=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=UL?8:2;t.needsUpdate=true;return t};
W.tuileMat=tuile;
const COM=`#include <common>
uniform sampler2D uMa;varying vec3 vFp;varying vec4 vMw;
vec4 maL(vec2 a,vec2 b,vec2 c,vec3 w){return ${UL?'texture2D(uMa,a)*w.x+texture2D(uMa,b)*w.y+texture2D(uMa,c)*w.z':'texture2D(uMa,w.x>w.y&&w.x>w.z?a:w.y>w.z?b:c)'};}
float hMa=.5,rMa=.85,eMa=0.;`;
const MAT={};
W.matVraie=(dbl)=>{const ck=dbl?1:0;if(MAT[ck])return MAT[ck];const m=MAT[ck]=skinMat(null,0);m.skinning=false;if(dbl)m.side=THREE.DoubleSide;const F=m.onBeforeCompile;
 m.onBeforeCompile=s=>{const g=W.grain;W.grain=()=>{};try{F.call(m,s)}finally{W.grain=g}s.uniforms.uMa={value:tuile()};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fp;attribute vec4 mw;varying vec3 vFp;varying vec4 vMw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFp=fp;vMw=mw;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',COM).replace('float roughnessFactor=mix(.84,.31,vMt.x);',`{vec3 q=vFp,gw=abs(cross(dFdx(q),dFdy(q)));gw/=(gw.x+gw.y+gw.z+1e-9);gw=pow(gw,vec3(4.));gw/=(gw.x+gw.y+gw.z+1e-9);
vec4 w=vMw;float so=w.x+w.y+w.z+w.w;w/=max(so,1e-3);
float hB=0.;if(w.x>.02)hB=maL(q.yz*vec2(1.6,1.6),vec2(q.x*.42,q.z*1.5),vec2(q.x*.42,q.y*1.5),gw).r;
vec4 T=maL(q.zy*1.25,q.xz*1.25,q.xy*1.25,gw);float hT=maL(q.zy*1.9,q.xz*1.9,q.xy*1.9,gw).b;
float ro=smoothstep(.66,.86,T.g+.12*(1.-smoothstep(0.,.5,vRp.y)));
hMa=w.x*hB+w.y*(T.g*.5+.1*ro)+w.z*hT+w.w*T.a;
vec3 c=diffuseColor.rgb;
vec3 cB=c*(.28+1.35*hB),cF=mix(c*(.7+.6*T.g),vec3(.07,.032,.016)*(.5+1.3*T.g),ro*.85),cT=c*(.45+.95*hT)*(.8+.4*T.a),cM=c*(.42+1.1*T.a);
diffuseColor.rgb=mix(c,cB*w.x+cF*w.y+cT*w.z+cM*w.w,step(.01,so));
diffuseColor.rgb*=mix(.62,1.,smoothstep(-.02,.3,vRp.y));/* la saleté du sol remonte un peu */
rMa=w.x*(.9-.25*hB)+w.y*mix(.38+.25*(1.-T.g),.95,ro)+w.z*.97+w.w*(.9-.2*T.a);rMa=mix(.9,rMa,step(.01,so));eMa=w.y*(1.-ro*.9);}
float roughnessFactor=rMa;`).replace('float metalnessFactor=vMt.x*.82;','float metalnessFactor=eMa*.85;')
  .replace('#include <normal_fragment_maps>',`{vec2 dh=vec2(dFdx(hMa),dFdy(hMa))*(vMw.x*.012+vMw.y*.005+vMw.z*.009+vMw.w*.0065);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),ga=cross(sy,normal),gb=cross(normal,sx);float de=dot(sx,ga)*faceDirection;vec3 gr=sign(de)*(dh.x*ga+dh.y*gb);normal=normalize(abs(de)*normal-gr);}`)};
 m.customProgramCacheKey=()=>'vrai'+ck+(UL?1:0);return m};

/* ---- les modèles sculptés sans image : on reconnaît la matière à la couleur, on suit le sens de chaque pièce, on ternit les teintes de jouet ---- */
const TOUT={os:'m',tasos:'m',jarre:'m',filet:'t',toile:'t',algue:'t',nenu:'t',foin:'p',cocon:'m'},NON=new Set(['feu','feuillu','sapin','buisson','bfou','bhaie','herbe','grotte','bfal','bfalb','broc','rocneige','tour','donjon','ruine','maisonm','maisont','nenu','lapin','corbeau','rat','poule','pouler']);
const est=k=>MODELS['d_'+k]&&!MODELS['d_'+k].tx&&!PIERRE[k]&&!NON.has(k);
const habille=(k,g)=>{if(g.userData.ma)return g;g.userData.ma=1;const P=g.attributes.position,C=g.attributes.color,M=g.attributes.mt,I=g.index.array,n=P.count,pa=new Int32Array(n).map((_,i)=>i),f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i};
 const H=new Map();for(let i=0;i<n;i++){const q=Math.round(P.getX(i)*500)+'_'+Math.round(P.getY(i)*500)+'_'+Math.round(P.getZ(i)*500);if(H.has(q))pa[f(i)]=f(H.get(q));else H.set(q,i)}for(let i=0;i<I.length;i+=3){pa[f(I[i+1])]=f(I[i]);pa[f(I[i+2])]=f(I[i])}
 const B=new Map();for(let i=0;i<n;i++){const r=f(i);let b=B.get(r);if(!b)B.set(r,b=[9,9,9,-9,-9,-9]);const p=[P.getX(i),P.getY(i),P.getZ(i)];for(let j=0;j<3;j++){b[j]=Math.min(b[j],p[j]);b[3+j]=Math.max(b[3+j],p[j])}}
 const fp=new Float32Array(n*3),mw=new Uint8Array(n*4),nc=new Float32Array(n*3),my=M.normalized?1:255;let z=0;const O=new Map();
 for(let i=0;i<n;i++){const r=f(i),b=B.get(r),l=[b[3]-b[0],b[4]-b[1],b[5]-b[2]],a=l[0]>=l[1]&&l[0]>=l[2]?0:l[1]>=l[2]?1:2;if(!O.has(r))O.set(r,z+=.37);const o=O.get(r),p=[P.getX(i),P.getY(i),P.getZ(i)];fp.set([p[a]+o,p[(a+1)%3]+o*.6,p[(a+2)%3]-o*.8],i*3);
  let c=[C.getX(i),C.getY(i),C.getZ(i)];const lu=c[0]*.3+c[1]*.59+c[2]*.11,me=M.getX(i)/255,gl=M.getY(i)/255,mx=Math.max(...c),mn=Math.min(...c),sa=(mx-mn)/(mx+.001);let w=-1;
  if(gl<.4){const T=TOUT[k];if(me>.35)w=1;else if(T)w={m:3,t:2,p:0}[T];else if(c[1]>c[0]*1.04&&c[1]>c[2]*1.1)w=-1;else if(c[0]>c[1]&&c[1]>c[2]&&sa>.45&&lu<.32&&c[0]/(c[1]+.001)<3.2)w=0;else if(sa>.62)w=2;else if(lu<.05&&sa<.45)w=1;else w=3;
   const gs=sa>.6?.52:.8,li=lu>.45?.5:lu>.25?.66:.86;c=c.map(v=>lerp(lu,v,gs)*li);if(w>=0)mw[i*4+w]=255}
  nc.set(c,i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(nc,3));g.setAttribute('fp',new THREE.BufferAttribute(fp,3));g.setAttribute('mw',new THREE.BufferAttribute(mw,4,true));return g};
W.VRAI=new Set();/* modèles refaits à la main (meubles.js) */
const M0=W.model,D0=W.dmat,B0=W.bmat;
W.model=k=>{const g=M0(k);if(k[0]!=='d'||k[1]!=='_')return g;const q=k.slice(2);if(W.VRAI.has(q)||!est(q)||!g.index||!g.attributes.mt)return g;return habille(q,g)};
const mien=k=>W.VRAI.has(k)||est(k);W.dmat=(k,c)=>mien(k)?W.matVraie():D0(k,c);W.bmat=(k,c)=>mien(k)?W.matVraie():B0(k,c)}
/* ---- le désert : de temps en temps, une bourrasque de sable traverse l'écran et rapproche l'horizon ---- */
{const C0=G.cielPas;let T=14,d=0,A=0;G.cielPas=(L,dt)=>{C0(L,dt);const t=TH[L.th],s=t&&t.sol;if(!s||s[0]!=='neige'||!G.h||(s[1]>>16)-(s[1]&255)<60){A=0;return}T-=dt;if(T<0){d=rnd(5,9);T=d+rnd(16,38);sfx('vent')}d-=dt;A=lerp(A,d>0?1:0,1-Math.pow(.4,dt));if(A<.02)return;const F=W.scene.fog,h=G.h;F.far-=(F.far-F.near)*.34*A;F.color.lerp(W.cSab||(W.cSab=new THREE.Color(.2,.135,.07)),.4*A);W.scene.background.copy(F.color);
 const n=A*dt*(UL?75:26);for(let i=0;i<n||HAS()<n%1&&i<1;i++){const b=rnd(-9,9),x=h.x-10+rnd(-2,8),z=h.z-6+b;W.p(x,rnd(.1,1.5),z,rnd(9,14),rnd(-.1,.5),rnd(5,8),rnd(.7,1.3),rnd(.12,.55),[.17,.12,.065],[.06,.042,.022],0,.9,1)}}}
/* rochers moussus : la mousse perd son vert de jouet et prend des creux sombres */
{const V={d_bfal:1,d_bfalb:1,d_grotte:1,d_ruine:1,d_tour:1,d_donjon:1,d_broc:1},M1=W.model;W.model=k=>{const g=M1(k);if(!V[k]||g.userData.terne||!g.attributes.color)return g;g.userData.terne=1;const C=g.attributes.color,N=g.attributes.normal,s=N.array instanceof Float32Array||N.normalized&&N.getY(0)<=1?1:127;for(let i=0;i<C.count;i++){let r=C.getX(i),v=C.getY(i),b=C.getZ(i);const l=r*.3+v*.59+b*.11,mo=v>r*1.06&&v>b*1.25,q=mo?.48:.72,f=(mo?.62:.9)*(.72+.28*clamp(N.getY(i)/s*.5+.5,0,1));C.setXYZ(i,lerp(l,r,q)*f*(mo?1.12:1),lerp(l,v,q)*f,lerp(l,b,q)*f)}C.needsUpdate=true;return g}}
