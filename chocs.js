/* VALMORNE — débris qui tombent, rebondissent et que l'on bouscule ; sons de pas et d'ambiance */
'use strict';
/* ================= Débris ================= */
/* sortes : planche, éclat de pierre, os, tesson */
const DEB={bois:{c:[0x5a3a20,0x6b4526,0x3e2815],g:()=>new THREE.BoxGeometry(.52,.05,.13),r:.05,b:.32,s:'boisd'},pierre:{c:[0x6c665c,0x57524a,0x7d766a],g:()=>new THREE.IcosahedronGeometry(.17,0),r:.11,b:.26,s:'cail'},os:{c:[0xcfc4a4,0xb8ac8a],g:()=>new THREE.CylinderGeometry(.028,.036,.4,6).rotateZ(1.571),r:.045,b:.42,s:'osd'},pot:{c:[0x9a5a34,0x7c4526],g:()=>new THREE.TetrahedronGeometry(.13,0),r:.06,b:.3,s:'tess'}};
W.deb=null;
W.debInit=()=>{const M=UL?90:36,o=W.deb={};for(const k in DEB){const m=new THREE.InstancedMesh(DEB[k].g(),new THREE.MeshStandardMaterial({color:0xffffff,roughness:k==='os'?.6:.85,flatShading:k!=='os'}),M);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(M*3),3);W.scene.add(m);o[k]={m,L:[],M}}};
/* n morceaux lancés depuis (x,z) ; dx,dz : sens du coup ; f : force */
W.debris=(k,x,z,n,dx=0,dz=0,f=1,y=.5,s=1)=>{if(!W.deb)W.debInit();const D=W.deb[k],d=DEB[k];if(!D)return;if(!UL)n=Math.ceil(n*.55);for(let i=0;i<n;i++){if(D.L.length>=D.M)D.L.shift();const a=rnd(6.28),v=rnd(.6,2.6)*f;D.L.push({x:x+Math.cos(a)*.2,y:y+rnd(-.2,.35),z:z+Math.sin(a)*.2,vx:Math.cos(a)*v+dx*rnd(1,3.2)*f,vy:rnd(1.6,4.6)*Math.sqrt(f),vz:Math.sin(a)*v+dz*rnd(1,3.2)*f,q:new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(6),rnd(6),rnd(6))),w:new V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),s:rnd(.6,1.25)*s,c:new THREE.Color(pick(d.c)).convertSRGBToLinear().multiplyScalar(rnd(.8,1.2)),t:0,z0:0})}};
/* une explosion, un coup lourd : tout ce qui traîne s'envole */
W.souffle=(x,z,r,f=1)=>{if(!W.deb)return;for(const k in W.deb)for(const o of W.deb[k].L){const a=o.x-x,b=o.z-z,d=Math.hypot(a,b);if(d<r){const q=(1-d/r)*6*f/Math.max(.2,d);o.vx+=a*q;o.vz+=b*q;o.vy+=(1-d/r)*4.5*f;o.w.set(rnd(-9,9),rnd(-9,9),rnd(-9,9));o.z0=0;if(o.t>1)o.t=1}}};
{const _dq=new THREE.Quaternion(),_ax=new V3(),_mm=new THREE.Matrix4(),_sc=new V3(),_po=new V3();
W.debPas=(L,px,pz,dt)=>{if(W.debL!==L){W.debL=L;if(W.deb)for(const k in W.deb)W.deb[k].L.length=0}if(!W.deb)return;dt=Math.min(dt,.05);const hx=G.h?G.h.x:px,hz=G.h?G.h.z:pz,B=[[hx,hz,.42,Math.hypot(hx-(W.dhx??hx),hz-(W.dhz??hz))/Math.max(dt,.001)]];W.dhx=hx;W.dhz=hz;for(const m of L.mobs)if(!m.dead&&Math.hypot(m.x-hx,m.z-hz)<12)B.push([m.x,m.z,m.r+.05,1.6]);
 for(const k in W.deb){const D=W.deb[k],d=DEB[k];for(let i=D.L.length-1;i>=0;i--){const o=D.L[i];o.t+=dt;if(o.t>26){D.L.splice(i,1);continue}const so=(L.hz?L.hz(o.x,o.z):0)+d.r*o.s;
   /* bousculés par les pieds */
   if(o.y<so+.35)for(const[x,z,r,v]of B){const a=o.x-x,b=o.z-z,e=Math.hypot(a,b);if(e<r&&v>.6&&v<14){const q=Math.min(3.4,.8+v*.42)/Math.max(.08,e);o.vx=a*q;o.vz=b*q;o.vy=Math.max(o.vy,rnd(.3,1.3));o.w.set(b*30,rnd(-4,4),-a*30);o.z0=0;if(o.t>14)o.t=14}}
   if(!o.z0){o.vy-=13*dt;const X=o.x+o.vx*dt,Z=o.z+o.vz*dt;if(W.walk(L,X,o.z))o.x=X;else{o.vx*=-.45}if(W.walk(L,o.x,Z))o.z=Z;else o.vz*=-.45;o.y+=o.vy*dt;
    if(o.y<so){o.y=so;const ch=-o.vy;if(ch>1.6&&Math.hypot(o.x-hx,o.z-hz)<9)sfx(d.s);o.vy=ch>.9?ch*d.b:0;const f=Math.pow(ch>.9?.5:.02,ch>.9?1:dt);o.vx*=f;o.vz*=f;o.w.multiplyScalar(ch>.9?.6:Math.pow(.004,dt));if(!o.vy&&Math.hypot(o.vx,o.vz)<.12){o.z0=1;o.w.set(0,0,0);if(k==='bois'||k==='os'){/* à plat */_ax.set(0,1,0).applyQuaternion(o.q);if(k==='bois'){_dq.setFromUnitVectors(_ax,new V3(0,Math.sign(_ax.y)||1,0));o.q.premultiply(_dq)}else{_ax.set(1,0,0).applyQuaternion(o.q);_dq.setFromUnitVectors(_ax,new V3(_ax.x,0,_ax.z||.01).normalize());o.q.premultiply(_dq)}}}}
    const w=o.w.length();if(w>.01){_dq.setFromAxisAngle(_ax.copy(o.w).multiplyScalar(1/w),w*dt);o.q.premultiply(_dq)}}
  }
  D.L.forEach((o,i)=>{const e=o.t>24?(o.t-24)/2:0;_po.set(o.x,o.y-e*.25,o.z);_sc.setScalar(o.s);_mm.compose(_po,o.q,_sc);D.m.setMatrixAt(i,_mm);D.m.instanceColor.setXYZ(i,o.c.r,o.c.g,o.c.b)});D.m.count=D.L.length;D.m.visible=D.L.length>0;D.m.instanceMatrix.needsUpdate=D.m.instanceColor.needsUpdate=true}}}
/* branchements : objets cassés, morts, explosions */
{const sens=o=>{const a=o.x-G.h.x,b=o.z-G.h.z,d=Math.hypot(a,b)||1;return d<4?[a/d,b/d]:[0,0]};
 const H0=G.hitObj;G.hitObj=o=>{const f=o.done;H0(o);if(!f&&o.done&&o.ob==='tonneau')W.debris('bois',o.x,o.z,11,...sens(o),1,.55)};
 const F0=G.fou;G.fou=o=>{const f=o.done;F0(o);if(f||!o.done)return;const k={caisse:'bois',tonneau:'bois',jarre:'pot',murfel:'pierre',colonne:'pierre',poudre:'bois'}[o.t];if(k)W.debris(k,o.x,o.z,{murfel:20,colonne:22,jarre:9}[o.t]||12,...sens(o),o.t==='poudre'?1.8:1,.7,o.t==='murfel'||o.t==='colonne'?1.35:1)};
 const K0=G.kill;G.kill=(m,el)=>{K0(m,el);if(m.b.f.startsWith('os')||m.b.f==='momie')W.debris('os',m.x,m.z,m.boss?22:7,...sens(m),1.1,.9,m.s);else if(m.b.f==='gardien'||m.b.f==='golem')W.debris('pierre',m.x,m.z,12,...sens(m),1,.9)};
 const B0=G.boom;if(B0)G.boom=(x,z,r,...a)=>{W.souffle(x,z,r*1.35,1);return B0(x,z,r,...a)};
 const S0=G.smash;G.smash=(x,z,r,...a)=>{W.souffle(x,z,r*1.15,.55);return S0(x,z,r,...a)}}
/* ================= Sons ================= */
{let bn=0;const lim=(ms,f)=>{let t=0;return()=>{const n=performance.now();if(n-t<ms)return;t=n;f()}};
Object.assign(SFX,{boisd:lim(60,()=>{A.t(.07,rnd(190,320),130,.045,'triangle');A.n(.04,1400,500,.05,'bandpass',2)}),cail:lim(60,()=>{A.n(.05,rnd(1500,2600),700,.07,'bandpass',3)}),osd:lim(55,()=>A.t(.045,rnd(620,1050),420,.035,'square')),tess:lim(60,()=>A.t(.07,rnd(1500,2600),1100,.03,'triangle')),
 pas:()=>{bn^=1;const L=G.L,h=G.h,th=L.th,v=.055*(bn?1:.85),mo=W.U.uMou.value;const sol=th==='marais'?'bois':{crypte:'dalle',temple:'dalle',trone:'dalle',forge:'dalle',cime:'neige',bastion:'neige',sable:'sable',safran:'sable',grotte:'roche'}[th]||'herbe';
  if(sol==='dalle'||sol==='roche'){A.n(.045,rnd(1700,2300),420,v*1.5,'bandpass',1.4);A.t(.05,rnd(105,130),70,v*.9)}else if(sol==='neige'){A.n(.11,rnd(2600,3400),1200,v*1.3,'bandpass',.9);A.n(.05,900,500,v,'lowpass')}else if(sol==='sable')A.n(.12,rnd(1500,2000),700,v*1.1,'bandpass',.7);else if(sol==='bois'){A.t(.08,rnd(150,185),95,v*1.9,'triangle');A.n(.03,1800,700,v,'bandpass',2)}else{A.n(.09,rnd(900,1300),380,v*1.5,'bandpass',.8);A.n(.05,4200,2600,v*.35,'highpass')}
  if(mo>.6)A.n(.12,rnd(700,1100),2300,v*.7,'bandpass',2.2)}});
/* vent, pluie, feu proche, gouttes : quatre nappes continues dont le volume suit le lieu */
A.lit=()=>{const X=A.x;if(!X||A.np)return;const mk=(ty,f,q)=>{const s=X.createBufferSource(),p=X.createBiquadFilter(),g=X.createGain();s.buffer=A.b;s.loop=true;s.playbackRate.value=rnd(.7,1.1);p.type=ty;p.frequency.value=f;p.Q.value=q;g.gain.value=0;s.connect(p);p.connect(g);g.connect(A.o);s.start();return{g:g.gain,f:p.frequency}};A.np={vent:mk('bandpass',420,.8),pluie:mk('highpass',2600,.4),feu:mk('lowpass',380,.6)}};
const VENT={lande:.045,bourg:.035,cime:.085,foret:.03,palud:.03,marais:.03,sylve:.025,bastion:.06,safran:.05,camp:.03,sable:.02};
A.pasSon=dt=>{const X=A.x;if(!X||!G.S)return;A.lit();const N=A.np,L=G.L,on=G.S.o.son&&!document.hidden&&G.mode==='jeu'&&L?1:0,n=X.currentTime,h=G.h;if(!L||!h)return;let f=0;for(const t of L.torches){const d=Math.hypot(t.x-h.x,t.z-h.z);if(d<7)f+=(1-d/7)*Math.sqrt(t.p)}
 const pl=L.th==='marais'||L.ciel&&L.ciel.pl?.06:0,va=(VENT[L.th]||0)*(.65+.35*Math.sin(n*.31)*Math.sin(n*.13+1));N.vent.g.setTargetAtTime(on*va*A.vo('amb'),n,.6);N.vent.f.setTargetAtTime(380+190*Math.sin(n*.23)+90*Math.sin(n*.71),n,.5);N.pluie.g.setTargetAtTime(on*pl*A.vo('plu'),n,.25);N.feu.g.setTargetAtTime(on*Math.min(.09,f*.045)*A.vo('amb'),n,.25);A.pl=pl;
 if(!on)return;if(f>.15&&HAS()<dt*7*Math.min(2,f))A.n(.02,rnd(2200,5200),900,rnd(.01,.045)*Math.min(1.5,f),'bandpass',2);if(W.U.uMou.value>.5&&!L.ext&&HAS()<dt*.55){const q=rnd(900,1700);A.t(.09,q,q*1.5,rnd(.01,.03));A.t(.16,q*1.1,q*1.6,.008,'sine',.09)}};
/* pas : un son à chaque foulée */
const A0=W.anim;W.anim=(a,dt,mv,t)=>{const p=a.ph;A0(a,dt,mv,t);if(G.h&&a===G.h.a&&mv>0&&!a.dead&&Math.floor(p/3.1416)!==Math.floor(a.ph/3.1416))sfx('pas')};
const D0=W.debPas;let te=0;W.debPas=(L,x,z,dt)=>{D0(L,x,z,dt);A.pasSon(dt);
 /* la pluie détrempe le sol, la nuit éteint le ciel qui se reflète dans la matière */
 const U=W.U,b=L.mou??MOUILLE[L.th]??.2,pl=L.ciel&&L.ciel.pl?1:0;U.uMou.value=lerp(U.uMou.value,pl?Math.min(.95,b+.42):b,1-Math.pow(.8,dt));U.uPlu.value=lerp(U.uPlu.value,pl||L.th==='marais'?1:0,1-Math.pow(.4,dt));
 if((te-=dt)<=0||L.eK===undefined){te=.6;const k=W.envK||1;if(L.eK===undefined||Math.abs(L.eK-k)>.04||L.eN!==W.scene.children.length+L.group.children.length){L.eK=k;L.eN=W.scene.children.length+L.group.children.length;W.scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))if(m.envMapIntensity!==undefined)m.envMapIntensity=k})}}}}
