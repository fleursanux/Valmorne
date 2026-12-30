/* VALMORNE — le corps de l'héroïne : bassin, buste, clavicules, poignets, doigts, chevilles, cape souple ; il joue les mouvements enregistrés de mouv.js */
'use strict';
{const Q=THREE.Quaternion,X=new V3(1,0,0),Z=new V3(0,0,1),st=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},NB=18,NS=5,CY=1.435;
/* os ajoutés après les 12 d'origine (0 taille, 1 tête, 2-5 bras, 6-9 jambes, 10-11 cape) */
const BA=12,BU=13,CR=14,CL=15,MR=16,ML=17,DR=18,DL=21,PR=24,PL=26,FR=28,FL=29,CA=[10,11,30,31,32];
const refaire=(g,F)=>{const P=g.attributes.position,J=g.attributes.skinIndex,W0=g.attributes.skinWeight,n=P.count,I=new Uint16Array(n*4),V=new Float32Array(n*4);
 for(let i=0;i<n;i++){const o={},add=(b,w)=>{if(w>.002)o[b]=(o[b]||0)+w};for(let j=0;j<2;j++){const w=W0.array[i*4+j];if(w>.002)F(J.array[i*4+j],w,P.getX(i),P.getY(i),P.getZ(i),add)}const L=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0)||1;L.forEach(([b,w],j)=>{I[i*4+j]=+b;V[i*4+j]=w/s})}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(V,4))};
const corps=(j,w,x,y,z,add)=>{const X=Math.abs(x),s=x<0?0:1;
 if(j===0){const a=st(.95,1.06,y),b=st(1.1,1.25,y),c=y>1.2?st(.055,.15,X)*st(1.2,1.3,y):0;add(BA,w*(1-a));add(0,w*a*(1-b));add(BU,w*a*b*(1-c));add(s?CL:CR,w*a*b*c);return}
 if(j===3||j===5){const m=st(.642,.688,X);add(j,w*(1-m));let r=w*m;if(!r)return;const M=s?ML:MR,D=s?DL:DR,T=s?PL:PR;if(X<.768&&z>.016){const t=st(.016,.03,z)*st(.672,.695,X),u=st(.712,.738,X);add(T,r*t*(1-u));add(T+1,r*t*u);r*=1-t}const a=st(.742,.772,X),b=st(.789,.809,X),c=st(.815,.832,X);add(M,r*(1-a));add(D,r*a*(1-b));add(D+1,r*b*(1-c));add(D+2,r*c);return}
 if(j===7||j===9){const f=1-st(.075,.15,y);add(j,w*(1-f));add(j===7?FR:FL,w*f);return}add(j,w)};
let bas=.4;const cape=(j,w,x,y,z,add)=>{if(j<10){add(BU,w);return}const t=clamp((CY-y)/(CY-bas)*NS-.5,0,NS-1.001),i=Math.floor(t),u=t-i;add(CA[i],w*(1-u));add(CA[i+1],w*u)};
const M0=W.model;W.model=k=>{const g=M0(k);if((k==='heros'||k==='cape_heros')&&MODELS.heros.rig&&!g.userData.os){g.userData.os=1;if(k==='heros')refaire(g,corps);else{g.computeBoundingBox();bas=g.boundingBox.min.y;refaire(g,cape)}}return g};

const NOMS=['bassin','body','buste','head','clavR','armR','foreR','mainR','clavL','armL','foreL','mainL','legR','shinR','footR','legL','shinL','footL'];
const A1=W.actor;W.actor=(form,tint)=>{const a=A1(form,tint),rg=MODELS[form].rig;if(form!=='heros'||!rg||typeof MVT==='undefined')return a;const sc=a.root.scale.x;a.root.scale.setScalar(1);a.root.rotation.set(0,0,0);a.root.position.set(0,0,0);
 const O=a.mesh.skeleton.bones,ang=1.5708+rg.ang,mk=(p,x,y,z,s)=>{const b=O.length>33?null:new THREE.Bone();place(b,p,x,y,z,s);O.push(b);return b};
 /* place un os par sa position dans la pose de référence ; s : côté du bras, dont le repère pend vers le bas */
 function place(b,p,x,y,z,s=0){b.rotation.set(0,0,s*ang);p.add(b);p.updateWorldMatrix(true,false);const q=new Q();p.getWorldQuaternion(q);q.invert();b.quaternion.premultiply(q);b.position.set(x,y,z);p.worldToLocal(b.position);b.updateWorldMatrix(false,false)}
 a.root.updateMatrixWorld(true);const sh=rg.sh,sl=Math.sin(rg.ang),bx=d=>[sh[0]+d*Math.cos(rg.ang),sh[1]+d*sl,sh[2]];
 a.bassin=mk(a.root,0,.9,0);place(a.body,a.bassin,0,1.02,-.01);a.buste=mk(a.body,0,1.2,-.02);place(a.head,a.buste,0,rg.neck,0);a.clavR=mk(a.buste,-.035,1.37,-.03,-1);a.clavL=mk(a.buste,.035,1.37,-.03,1);
 for(const[s,S]of[[-1,'R'],[1,'L']]){const e=bx(rg.el);place(a['arm'+S],a['clav'+S],s*sh[0],sh[1],sh[2],s);place(a['fore'+S],a['arm'+S],s*e[0],e[1],e[2],s)}
 a.mainR=mk(a.foreR,-.663,1.349,-.03,-1);a.mainL=mk(a.foreL,.663,1.349,-.03,1);a.doi={};a.pou={};
 for(const[s,S]of[[-1,'R'],[1,'L']]){const m=a['main'+S],d=mk(m,s*.757,1.342,-.02,s),e=mk(d,s*.799,1.331,-.02,s),f=mk(e,s*.824,1.321,-.018,s);a.doi[S]=[d,e,f]}
 for(const[s,S]of[[-1,'R'],[1,'L']]){const m=a['main'+S],d=mk(m,s*.682,1.338,.006,s),e=mk(d,s*.725,1.318,.036,s);a.pou[S]=[d,e]}
 for(const[s,S]of[[-1,'R'],[1,'L']]){place(a['leg'+S],a.bassin,s*rg.lx,.9,0);place(a['shin'+S],a['leg'+S],s*rg.lx,rg.ky,0)}a.footR=mk(a.shinR,-rg.lx,.085,-.02);a.footL=mk(a.shinL,rg.lx,.085,-.02);
 const seg=(CY-bas)/NS;a.cap=[];place(a.cape,a.buste,0,CY,-.13);place(a.cape2,a.cape,0,CY-seg,-.13);a.cap.push(a.cape,a.cape2);for(let i=2;i<NS;i++)a.cap.push(mk(a.cap[i-1],0,CY-seg*i,-.13));a.seg=seg;
 a.root.updateMatrixWorld(true);const old=a.mesh.skeleton,sk=new THREE.Skeleton(O),I=new THREE.Matrix4();a.root.traverse(m=>{if(m.isSkinnedMesh)m.bind(sk,I)});old.dispose&&old.dispose();
 a.os=NOMS.map(n=>a[n]);a.mv=new Float32Array(NB*4+3);a.sn=new Float32Array(NB*4+3);a.sf=0;a.ti=HAS()*3;a.wa=a.wc=0;a.fam='';a.fr=a.fl=0;a.root.scale.setScalar(sc);W.anim(a,0,0,0);return a};

/* ---- Lecture des mouvements ---- */
const lis=k=>{const m=MVT[k];if(!m.q){const r=atob(m.d),u=new Uint8Array(r.length);for(let i=0;i<u.length;i++)u[i]=r.charCodeAt(i);m.q=new Int16Array(u.buffer)}return m},NC=NB*4+3;
const lit=(o,k,f)=>{const m=lis(k),n=m.n-1;f=m.l?((f%n)+n)%n:clamp(f,0,n);const i=Math.min(n-1,Math.floor(f)),u=f-i,A=i*NC,B=A+NC,q=m.q;for(let b=0;b<NB*4;b+=4){let s=0;for(let j=0;j<4;j++)s+=q[A+b+j]*q[B+b+j];s=s<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=q[A+b+j]*(1-u)+q[B+b+j]*u*s;o[b+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)o[b+j]*=l}for(let j=NB*4;j<NC;j++)o[j]=(q[A+j]*(1-u)+q[B+j]*u)/1e4;return o};
/* mélange B dans A pour les os de d à f */
const mele=(A,B,w,d=0,f=NB,pel=1)=>{if(w<=.001)return;for(let b=d*4;b<f*4;b+=4){const s=A[b]*B[b]+A[b+1]*B[b+1]+A[b+2]*B[b+2]+A[b+3]*B[b+3]<0?-w:w;let l=0;for(let j=0;j<4;j++){const v=A[b+j]*(1-w)+B[b+j]*s;A[b+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)A[b+j]*=l}if(pel&&!d)for(let j=NB*4;j<NC;j++)A[j]=A[j]*(1-w)+B[j]*w};
/* ce que chaque arme fait jouer : repos, course, suite de coups */
const UNE={i:'g1',c:'sprint',k:[['epee',0],['epee',1]]},JEU={duo:{i:'garde',c:'sprint',k:[['duo',0],['duo',1],['croix',0],['duo',2]]},dague:{i:'g1',c:'sprint',k:[['dague',0],['dague',1],['epee',1]]},epee:UNE,masse:UNE,griffe:UNE,jet:{i:'g1',c:'sprint',k:[['jet',0]]},hache:{i:'g2',c:'cours2',k:[['fauche',0],['abat',0]]},faux:{i:'g2',c:'cours2',k:[['fauche',0],['fauche',0],['abat',0]]},lance:{i:'g2',c:'cours2',k:[['pique',0]]},baton:{i:'g2',c:'cours2',k:[['baton',0],['baton',1]]},arc:{i:'repos',c:'sprint',k:[['arc',0]]},rien:{i:'garde',c:'sprint',k:[['duo',0],['duo',1]]}};
/* le haut du corps garde l'orientation du geste, quel que soit le bassin */
const redresse=(o,T)=>{q1.set(o[0],o[1],o[2],o[3]).invert();q2.set(T[0],T[1],T[2],T[3]);q1.multiply(q2);q2.set(T[4],T[5],T[6],T[7]);q1.multiply(q2);T[4]=q1.x;T[5]=q1.y;T[6]=q1.z;T[7]=q1.w};
const t1=new Float32Array(NC),t2=new Float32Array(NC),q1=new Q(),q2=new Q(),v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),m1=new THREE.Matrix4();
const poing=(a,S,s,c)=>{const[d,e,f]=a.doi[S],[p,r]=a.pou[S];d.quaternion.setFromAxisAngle(Z,-s*(.12+1.33*c));e.quaternion.setFromAxisAngle(Z,-s*(.16+1.5*c));f.quaternion.setFromAxisAngle(Z,-s*(.12+.95*c));q1.setFromAxisAngle(X,.15+.35*c);p.quaternion.setFromAxisAngle(Z,-s*(.1+.75*c)).multiply(q1);r.quaternion.setFromAxisAngle(X,.1+.75*c)};
const A0=W.anim;W.anim=(a,dt,mv,t)=>{if(!a.os)return A0(a,dt,mv,t);const J=JEU[a.fam]||JEU.rien,p0=a.ph,o=a.mv,course=MVT[J.c];
 a.k=lerp(a.k||0,mv>0?1:0,1-Math.pow(.0008,dt));const k=a.k;a.ph+=dt*6.2832*24/(course.n-1)*clamp((mv||3)/(course.v*1.07),.75,1.5);a.atk=Math.max(0,a.atk-dt/(a.atkT||.35));a.cast=Math.max(0,a.cast-dt/.4);a.hit=Math.max(0,a.hit-dt*5);a.ti+=dt;
 if(mv>0&&!a.dead&&G.h&&a===G.h.a&&Math.floor(p0/3.1416)!==Math.floor(a.ph/3.1416))sfx('pas');
 const photo=()=>{a.sn.set(a.fin||o);a.sf=1};
 if(a.dead){if(!a.dk){photo();a.dk='mort'+'abcd'[Math.floor(HAS()*4)%4]}a.dead+=dt;lit(o,a.dk,a.dead*24*1.25)}else{a.dk=0;
  const ville=G.L===G.camp&&!a.wa;lit(o,ville&&J.i!=='g2'?'repos':J.i,a.ti*24);if(k>.002){lit(t1,J.c,a.ph/6.2832*(course.n-1));if(J.c==='sprint'){const m=MVT.cours;lit(t2,'cours',a.ph/6.2832*(m.n-1));mele(t1,t2,.55)}mele(o,t1,k)}
  if(a.bcl){lit(t1,'bouc',a.ti*24);mele(o,t1,lerp(.95,.75,k),8,12)}
  if(a.atk>(a.at0||0)+.01){a.nc=(a.nc||0)+1;const K=J.k[a.nc%J.k.length];photo();a.cp=[K[0],MVT[K[0]].e[K[1]]]}
  const on=a.atk>0;a.wa=on?1:Math.max(0,a.wa-dt/.2);if(a.wa&&a.cp){const[n,e]=a.cp,q=1-a.atk;let f=q<.36?lerp(e[0],e[1],Math.pow(q/.36,1.25)):lerp(e[1],e[2],(q-.36)/.64);if(!on)f=e[2];lit(t1,n,f);const w=a.wa*a.wa*(3-2*a.wa);const bas=w*(1-k);if(bas>.001){mele(o,t1,bas,0,1);mele(o,t1,bas,12,NB)}redresse(o,t1);mele(o,t1,w,1,12);if(a.bcl){lit(t2,'bouc',a.ti*24);mele(o,t2,.85,8,12)}}
  if(a.cast>(a.ca0||0)+.01)photo();a.wc=a.cast>0?1:Math.max(0,a.wc-dt/.18);if(a.wc){const n=a.bcl||a.fam!=='duo'?'sort':'sort2';lit(t1,n,(1-a.cast)*12);const w=a.wc*.95;if(n==='sort'&&k<.99){mele(o,t1,w*(1-k),0,1);mele(o,t1,w*(1-k),12,NB)}redresse(o,t1);mele(o,t1,w,1,12)}}
 a.at0=a.atk;a.ca0=a.cast;
 if(a.sf>0){a.sf=Math.max(0,a.sf-dt/(a.dead?.2:.09));const w=a.sf;mele(o,a.sn,w*w*(3-2*w))}(a.fin||(a.fin=new Float32Array(NC))).set(o);
 for(let i=0;i<NB;i++)a.os[i].quaternion.set(o[i*4],o[i*4+1],o[i*4+2],o[i*4+3]);a.bassin.position.set(o[NB*4],o[NB*4+1],o[NB*4+2]);
 if(a.hit>0){q1.setFromAxisAngle(X,-.3*a.hit);a.buste.quaternion.premultiply(q1)}
 const vr=a.dead?.45:a.armeR?1:a.cast?.05:.4,vl=a.dead?.45:a.armeL?1:a.cast?.05:a.ar&&a.ar.deux?.95:.4,u=1-Math.pow(.00002,dt||1);a.fr=lerp(a.fr,vr,u);a.fl=lerp(a.fl,vl,u);poing(a,'R',-1,a.fr);poing(a,'L',1,a.fl);
 a.root.updateMatrixWorld(true);if(a.ar)arme(a);tissu(a,dt)};

/* ---- L'arme suit les deux mains ; la corde de l'arc suit les doigts ---- */
const PAUME=[.735,1.306,-.018],creux=(a,S,o)=>o.copy(a.pg[S]);
function arme(a){const r=a.ar,m=r.m;if(r.fam==='arc'){const e=a.cp&&a.cp[0]==='arc'&&a.atk>0,q=1-a.atk,tend=e&&q>.02&&q<.36;if(r.q0&&(a.wa||r.w)){r.w=a.wa;m.quaternion.copy(r.q0).slerp(r.q1,Math.min(1,a.wa*(1-a.sf*.8)));m.updateMatrixWorld(true)}if(tend||r.tir){r.tir=tend?1:0;if(tend){creux(a,'R',v1);a.mainR.localToWorld(v1);m.worldToLocal(v1);const x0=(r.c[0]+r.c[2])/2,d=clamp(v1.x-x0,0,.62);v1.set(x0+d,clamp(v1.y,-.1,.1),clamp(v1.z,-.08,.08));W.corde(r,d>.02?v1:null);r.f.visible=d>.02;if(r.f.visible){r.f.position.copy(v1);r.f.rotation.set(0,0,1.5708)}}else{W.corde(r,null);r.f.visible=false}}return}
 if(!r.deux)return;m.quaternion.copy(r.q0);creux(a,'L',v1);a.mainL.localToWorld(v1);a.mainR.worldToLocal(v1);v1.sub(m.position);const d=v1.length();v2.set(0,1,0).applyQuaternion(r.q0);v1.divideScalar(d||1);let c=v1.dot(v2);if(c<0){v1.negate();c=-c}const w=st(.55,.8,c)*st(.07,.14,d)*(1-st(.75,.95,d))*(1-Math.min(1,a.cast*2));if(w>0){q1.setFromUnitVectors(v2,v1);q2.identity().slerp(q1,w);m.quaternion.premultiply(q2)}}
const base=(x,y,z)=>new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
const E1=W.equipe;W.equipe=(a,e,te)=>{E1(a,e,te);if(!a.os)return a;a.armeR=a.armeL=0;a.bcl=!!e.bouclier;let fam='',ty='';
 if(!a.pg){a.pg={};const sv=a.os.map(b=>b.quaternion.clone());for(const[S,s]of[['R',-1],['L',1]]){/* creux de la paume, dans le repère de la main */const M=a['main'+S],d=new V3(s*(PAUME[0]-.663),PAUME[1]-1.349,PAUME[2]+.03);d.applyAxisAngle(Z,-s*(1.5708+MODELS.heros.rig.ang));a.pg[S]=d}}
 for(const[S,s]of[['R',-1],['L',1]])for(const m of[...a['fore'+S].children]){const k=m.userData.a3;if(!k)continue;const f=k.slice(0,-1);if(f==='targe'||f==='ecu'||f==='pavois'){a.armeL=1;/* debout quand l'avant-bras est levé en garde */m.position.set(.08,-MODELS.heros.rig.wr*.8,.01);m.quaternion.copy(base(new V3(0,1,0),new V3(0,0,1),new V3(1,0,0)));continue}if(f==='grimoire'){a.armeL=1;continue}
  const M=a['main'+S];M.add(m);m.position.copy(a.pg[S]);if(S==='R'){a.armeR=1;fam=f;ty=k}else{a.armeL=1;if(f==='arc'){fam=f;ty=k}}const h=new V3(0,-1,0),th=new V3(0,0,1),px=new V3(1,0,0);
  if(k==='griffe0')m.quaternion.copy(base(th,h,px.clone().multiplyScalar(1)));
  else if(f==='arc'){m.quaternion.copy(base(new V3(0,1,0),th,px));if(a.ar){a.ar.q0=m.quaternion.clone();a.ar.q1=base(px.clone().negate(),th,new V3(0,1,0))}}else m.quaternion.copy(base(h,th,px.clone().negate()));
  if(f==='lance'||f==='baton'){}}
 a.fam=(a.f.wp==='claw'&&!a.bcl)?(fam==='jet'?'jet':'duo'):fam;const w=a.mainR.children.find(m=>m.userData.a3);if(w&&/^(hache|faux|lance|baton)/.test(ty)&&!a.bcl){a.ar=a.ar||{};Object.assign(a.ar,{m:w,fam,deux:1,q0:w.quaternion.clone()})}else if(fam!=='arc')a.ar=null;a.cp=null;return a};

/* ---- Cape : une vraie chaîne qui pend, traîne et se balance ---- */
function tissu(a,dt){const C=a.cap,n=NS+1,s=a.root.scale.x,L=a.seg*s;a.buste.updateWorldMatrix(false,false);v1.copy(C[0].position);a.buste.localToWorld(v1);const Y=a.root.rotation.y,fx=Math.sin(Y),fz=Math.cos(Y);
 let P=a.cpt;if(!P||P[0].distanceTo(v1)>1.2){P=a.cpt=[];a.cpo=[];for(let i=0;i<n;i++){P.push(new V3(v1.x-fx*.03*i,v1.y-L*i,v1.z-fz*.03*i));a.cpo.push(P[i].clone())}}const O=a.cpo;
 const N=Math.max(1,Math.min(4,Math.ceil(dt/.017))),h=Math.min(.05,dt)/N,T=G.t||0,v0x=v1.x-P[0].x,v0y=v1.y-P[0].y,v0z=v1.z-P[0].z,x0=P[0].x,y0=P[0].y,z0=P[0].z;
 /* le dos et les jambes repoussent la cape */
 const rec=[];for(const b of[a.shinR,a.shinL,a.footR,a.footL]){v2.setFromMatrixPosition(b.matrixWorld);rec.push([v2.y,(v2.x-a.root.position.x)*fx+(v2.z-a.root.position.z)*fz])}
 const az=(v1.x-a.root.position.x)*fx+(v1.z-a.root.position.z)*fz,hz=(v2.setFromMatrixPosition(a.bassin.matrixWorld),(v2.x-a.root.position.x)*fx+(v2.z-a.root.position.z)*fz)-.17*s,hy=v2.y,lim=(y,i)=>{let l=lerp(hz,az,clamp((y-hy)/Math.max(.2,v1.y-hy),0,1));if(i<2)return l;for(const[ry,rz]of rec)l=Math.min(l,lerp(rz-.1*s,l,clamp(Math.abs(y-ry)/(.3*s),0,1)));return l};
 for(let g=1;g<=N&&h>0;g++){P[0].set(x0+v0x*g/N,y0+v0y*g/N,z0+v0z*g/N);const dr=Math.pow(.05,h);for(let i=1;i<n;i++){const p=P[i],q=O[i],vx=(p.x-q.x)*dr,vy=(p.y-q.y)*dr,vz=(p.z-q.z)*dr;q.copy(p);const ve=Math.sin(T*1.3+i*.7)*.5+Math.sin(T*2.9+i)*.25;p.x+=vx-fx*(.6+ve)*h*h*i*.35;p.y+=vy-20*h*h;p.z+=vz-fz*(.6+ve)*h*h*i*.35}
  for(let it=0;it<3;it++)for(let i=1;i<n;i++){const p=P[i],b=P[i-1];v2.subVectors(p,b);const d=v2.length()||1;p.copy(b).addScaledVector(v2,L/d);if(!a.dead){const l=lim(p.y,i),z=(p.x-a.root.position.x)*fx+(p.z-a.root.position.z)*fz;if(z>l){const w=(z-l)*(it<2?.6:1);p.x-=fx*w;p.z-=fz*w;O[i].x-=fx*w;O[i].z-=fz*w}if(p.y>b.y-L*(i<3?.55:.3)){O[i].y+=b.y-L*(i<3?.55:.3)-p.y;p.y=b.y-L*(i<3?.55:.3)}}if(p.y<.05)p.y=.05}}
 a.buste.getWorldQuaternion(q1);v3.set(fz,0,-fx);if(!a.dead){v4.set(1,0,0).applyQuaternion(q1);v3.lerp(v4,.5).normalize()}
 for(let i=0;i<NS;i++){v2.subVectors(P[i],P[i+1]).normalize();v4.copy(v3).addScaledVector(v2,-v3.dot(v2)).normalize();m1.makeBasis(v4,v2,v1.crossVectors(v4,v2));q2.setFromRotationMatrix(m1);C[i].quaternion.copy(q1).invert().multiply(q2);q1.copy(q2)}}
}
