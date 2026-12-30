/* VALMORNE — les armes en jeu : façons de frapper, effets des objets, pouvoirs, et ce que l'on voit sur l'héroïne et au sol */
'use strict';
const PW=k=>!!(G.d&&G.d.pw&&G.d.pw.has(k));
const COLEL={phys:[[.9,.95,1],[.3,.4,.8]],feu:null,foudre:null,froid:null,poison:null};
/* puissance moyenne d'une compétence, pour la fiche du personnage */
G.moy=k=>{const d=G.d;return(d.d0+d.d1)/2*d.mult*skPc(k)/100*(k==='griffe'?1:d.wt.p/d.wt.f)*(SKILLS[k].vo==='feu'?1+d.s.feu/100:SKILLS[k].vo==='orage'?1+d.s.fou/100:1+d.A.forc*.006)};
/* ---- Lancer gratuit d'une compétence par un objet ---- */
G.proc=(k,m)=>{const h=G.h,L=G.L;if(G.libre||G.mode!=='jeu'||L===G.camp)return;const sv=[G.aim,h.fx,h.fz,h.mp,h.atk,h.cd[k],h.a.atk,h.a.cast,G.touch];G.libre=1;G.plv={k,n:Math.max(1,Math.floor(G.c.lv/5))};G.aim=m?{x:m.x-h.x,z:m.z-h.z}:{x:h.fx*3,z:h.fz*3};G.touch=false;h.cd[k]=0;try{G.cast(k,1)}finally{G.libre=0;G.plv=null;[G.aim,h.fx,h.fz,h.mp,h.atk,h.cd[k],h.a.atk,h.a.cast,G.touch]=sv}};
G.plus=(t,f)=>{(G.L.ret=G.L.ret||[]).push({t,f})};
/* ---- Un coup d'arme sur un ennemi ---- */
G.coup=(m,mul=1,loin=0)=>{const h=G.h,d=G.d,s=d.s,w=d.wt,el=d.wel||'phys';let v=G.dmg('griffe',el)*mul;
 if(w===WT.dague){const r=m.a.root.rotation.y,x=m.x-h.x,z=m.z-h.z,q=Math.hypot(x,z)||1;if((Math.sin(r)*x+Math.cos(r)*z)/q>.3){v*=2;G.text(m.x,m.a.h*m.s+.75,m.z,'dos','#ffb0f0',.8)}}
 if(w===WT.faux&&!m.boss&&!m.el1&&m.hp<m.mx*.18){v=m.hp*4+1;G.text(m.x,m.a.h*m.s+.75,m.z,'fauché','#d0e0ff',.9);G.heal(d.hp*.01)}
 G.hurt(m,v,el,{melee:1,loin});if(m.dead||m.hid||m.inv)return;
 const f=(k,e,x)=>{if(s[k])G.hurt(m,s[k]*rnd(.8,1.2)*mul*(1+x/100)*(1+d.A.dex*.004),e,{dot:1})};f('dfe','feu',s.feu);if(!m.dead)f('dfo','foudre',s.fou);if(!m.dead&&s.dfr){f('dfr','froid',0);m.cold=Math.max(m.cold,.9)}if(!m.dead&&s.dpo){m.psn=3;m.pd=Math.max(m.pd||0,s.dpo*.6*(1+d.A.dex*.004))}if(m.dead)return;
 const R=k=>s[k]&&Math.random()*100<s[k],gros=m.boss||m.el1;
 if(R('bro')){G.hurt(m,m.hp*(m.boss?.03:gros?.07:.2),'phys',{dot:1});G.text(m.x,m.a.h*m.s+.7,m.z,'broyé','#ffd0a0',.8);if(m.dead)return}
 if(R('sai')){m.sg=6;m.sgd=Math.max(m.sgd||0,v*.13)}if(R('etr')&&!m.boss)m.stag=Math.max(m.stag||0,m.el1?.5:1);if(R('ral'))m.cold=Math.max(m.cold,1.8);
 if(R('rec')&&!gros){const q=Math.hypot(m.x-h.x,m.z-h.z)||1;for(let i=0;i<4;i++)W.move(G.L,m,(m.x-h.x)/q*.45,(m.z-h.z)/q*.45,.3);m.stag=.25}if(R('peu')&&!gros)m.peur=G.t+2.4;
 if(PW('efro')){m.cold=2.2}if(PW('efeu')&&Math.random()<.3)G.L.zones.push({x:m.x,z:m.z,r:1.1,delay:0,dur:2,dps:v*.3,el:'feu',mine:1});if(PW('efou')&&Math.random()<.5){const n=G.near(4.5,m.x,m.z,q=>q===m);if(n){W.bolt(m.x,1,m.z,n.x,1,n.z,.03);G.hurt(n,v*.5,'foudre',{dot:1})}}
 if(PW('marq')&&Math.random()<.125){m.mq=G.t+7;m.mv_=Math.max(m.mv_||0,12);W.burst(m.x,1.6,m.z,'ombre',10,2,.4)}
 if(!(G.pcd>G.t))for(const[k,q]of[['pfeu','feu'],['pnov','nova'],['pcha','chaine'],['pmet','meteore'],['pmar','marque']])if(R(k)){G.pcd=G.t+.3;G.proc(q,m);break}};
/* ---- Taillade : selon l'arme ---- */
G.frappe=(nx,nz,D)=>{const h=G.h,d=G.d,L=G.L,w=d.wt,el=d.wel||'phys',geo=PW('geant'),R=w.r*(geo&&!w.dist?1.5:1);h.atk=.36/(d.ias*w.v);h.a.atkT=h.atk;h.a.atk=1;h.a.combo++;h.cp=(h.cp||0)+1;let mul=geo?1.2:1;if(w===WT.griffe&&h.cp%3===0)mul*=1.5;sfx('coup');if(PW('cinq')&&h.cp%5===0)G.plus(.08,()=>G.proc('nova'));
 for(const o of L.objs)if(!o.done&&o.ob!=='autel'){const x=o.x-h.x,z=o.z-h.z,q=Math.hypot(x,z)||.1;if(q<Math.min(1.9,R*.75)+o.r&&(x*nx+z*nz)/q>Math.min(.3,w.a??.3))G.hitObj(o)}
 const K=el==='phys'?COLEL.phys:COL[el];
 if(w.dist){const s=d.s,n=(w===WT.jet?3:1)+s.prj+(PW('nuee')?2:0),a0=Math.atan2(nz,nx),ec=w===WT.jet?.15:.11,vi=w===WT.arc?20:w===WT.jet?15:10.5;for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*ec;L.shots.push({x:h.x+nx*.5,z:h.z+nz*.5,dx:Math.cos(a),dz:Math.sin(a),v:vi,l:R/vi,el,moi:1,fo:w===WT.arc?'fleche':w===WT.jet?'lame':'orbe',mul:mul*(w===WT.jet||i===n>>1?1:.75),per:s.per+(w===WT.arc?1:0),hit:new Set(),sp:PW('split')})}return}
 let n=0;for(const m of[...L.mobs]){if(m.dead||m.hid)continue;const x=m.x-h.x,z=m.z-h.z,q=Math.hypot(x,z)||.1,t=x*nx+z*nz;if(w.li?t>-.4&&t<R+m.r&&Math.abs(x*nz-z*nx)<.7+m.r:q<R+m.r&&t/q>w.a){if(q>1.5&&!W.los(L,h.x,h.z,m.x,m.z))continue;G.coup(m,mul);n++;if(!m.boss&&!m.dead)W.move(L,m,x/q*.22,z/q*.22,.3)}}
 h.mp=Math.min(d.mp,h.mp+Math.min(4,n)*(w.m===2?4:3));if((w===WT.hache||w===WT.masse)&&n){W.shake=Math.max(W.shake,.22);G.slow(.04,.12)}
 if(w.li)for(let q=.8;q<R;q+=.35)W.p(h.x+nx*q,1.05,h.z+nz*q,nx*3,0,nz*3,.15,.34,...K,0,.7);
 else{const ou=w.a<=-1?6.28:w.a<0?3.5:w.a>.4?1.3:2.1,N=Math.round(5+ou*2.6);for(let i=0;i<N;i++){const a=Math.atan2(nz,nx)+(i/(N-1)-.5)*ou,q=R*.74;W.p(h.x+Math.cos(a)*q,1+i/N*.4,h.z+Math.sin(a)*q,Math.cos(a)*2,0,Math.sin(a)*2,.16+(w.m===2?.05:0),.4+(w.m===2?.12:0),...K,0,.7)}}};
/* projectiles de l'héroïne */
G.tir=(s,L)=>{const K=s.el==='phys'?null:COL[s.el];if(s.fo==='orbe'){W.p(s.x,1.1,s.z,0,0,0,.24,.62,...(K||COL.ombre),0,.85);W.p(s.x,1.1,s.z,0,0,0,.08,.55,[1,1,1],(K||COL.ombre)[0],0,1);W.light(s.x,1.1,s.z,lcol(s.el==='phys'?'ombre':s.el),1.5,6)}else{const A=s.fo==='lame'?[.85,.92,1]:[1,.9,.7],q=s.fo==='lame'?.15:.2;W.p(s.x,1.1,s.z,0,0,0,.12,q,A,K?K[0]:[.6,.4,.2],0,.9);W.p(s.x-s.dx*.3,1.1,s.z-s.dz*.3,0,0,0,.1,q*.8,A,K?K[0]:[.5,.4,.3],0,.6);if(K)W.p(s.x,1.1,s.z,0,.4,0,.3,.24,...K,0,.5)}
 G.smash(s.x,s.z,.35);for(const m of[...L.mobs])if(!m.dead&&!m.hid&&!s.hit.has(m)&&Math.hypot(m.x-s.x,m.z-s.z)<(s.fo==='orbe'?.6:.5)+m.r){s.hit.add(m);G.h.mp=Math.min(G.d.mp,G.h.mp+1.6);
  if(s.fo==='orbe'){const r=1.9;G.ring(s.x,s.z,r,s.el==='phys'?'ombre':s.el,.25);W.burst(s.x,1,s.z,s.el==='phys'?'ombre':s.el,14,5,.5);for(const q of[...L.mobs])if(q!==m&&!q.dead&&!q.hid&&Math.hypot(q.x-s.x,q.z-s.z)<r+q.r)G.coup(q,s.mul*.7,1)}
  G.coup(m,s.mul,1);if(s.el==='froid')m.cold=Math.max(m.cold,1.4);
  if(s.sp){const a0=Math.atan2(s.dz,s.dx);for(const q of[-.7,.7])L.shots.push({...s,dx:Math.cos(a0+q),dz:Math.sin(a0+q),l:.45,mul:s.mul*.55,sp:0,per:0,hit:new Set(s.hit)});s.sp=0}
  if(s.hit.size>s.per)return true}return false};
/* ---- Quand un ennemi tombe ---- */
G.tombe=m=>{const d=G.d,s=d.s,h=G.h;if(s.vk)G.heal(s.vk);if(s.ek)h.mp=Math.min(d.mp,h.mp+s.ek);if(PW('ame')){const a=G.am&&G.am.t>G.t?G.am:G.am={n:0};a.n=Math.min(15,a.n+1);a.t=G.t+6}if(PW('fuite'))G.fui=G.t+3;
 if(PW('peste')&&m.psn>0){const v=m.pd||0;W.burst(m.x,.8,m.z,'poison',26,5,.6);for(const q of G.L.mobs)if(!q.dead&&q!==m&&Math.hypot(q.x-m.x,q.z-m.z)<3.6){q.psn=3;q.pd=Math.max(q.pd||0,v)}}
 if(PW('givre')&&m.cold>0&&!(G.ecl>G.t+.35)){G.ecl=(G.ecl>G.t?G.ecl:G.t)+.05;G.boom(m.x,m.z,2.6,G.dmg('griffe')*.8+m.mx*.08,'froid')}};
/* ---- Quand l'héroïne est touchée : blocage, ripostes, dernier souffle ---- */
G.bloque=(el,src)=>{const d=G.d,h=G.h;if(el!=='phys'&&Math.random()<.5||Math.random()*100>=d.blo)return false;G.text(h.x,2.1,h.z,'bloqué','#ffe0a0',.8);W.burst(h.x+h.fx*.5,1.1,h.z+h.fz*.5,'or',8,3,.25);sfx('equip');if(PW('esqc'))h.ec=1;if(PW('orab')&&!(G.oc>G.t)){G.oc=G.t+.9;G.proc('nova')}return true};
G.riposte=src=>{const s=G.d.s,h=G.h;if(G.rc>G.t)return;if(s.tnov&&Math.random()*100<s.tnov){G.rc=G.t+.6;G.proc('nova')}else if(s.tbon&&Math.random()*100<s.tbon){G.rc=G.t+.6;G.boom(h.x,h.z,3,G.dmg('griffe')*1.2/G.d.wt.f,'feu')}
 if(s.thorn&&PW('epia'))for(const m of G.L.mobs)if(m!==src&&!m.dead&&Math.hypot(m.x-h.x,m.z-h.z)<4)G.hurt(m,s.thorn,'phys',{dot:1})};
G.souffle=()=>{if(!PW('secours')||G.sec>G.t)return false;G.sec=G.t+90;const h=G.h;h.hp=G.d.hp*.25;h.inv=1.6;G.boom(h.x,h.z,3.5,G.dmg('griffe'),'foudre');W.burst(h.x,1,h.z,'or',70,7,.8);UI.log('Un souffle te retient. (90 secondes)','#ffe0a0');sfx('niveau');return true};
/* chaque instant */
G.pouvoirs=(dt,mv)=>{const h=G.h,L=G.L,d=G.d;if(L.ret&&L.ret.length){const R=L.ret;L.ret=[];for(const r of R){r.t-=dt;if(r.t<=0)r.f();else L.ret.push(r)}}if(G.mode!=='jeu'||L===G.camp)return;
 if(PW('repos')){h.im=mv||h.atk>0?0:(h.im||0)+dt;if(h.im>.6&&h.hp<d.hp){G.heal(d.hp*.03*dt);if(Math.random()<dt*10)W.p(h.x+rnd(-.4,.4),.2,h.z+rnd(-.4,.4),0,1.2,0,.8,.2,...COL.poison,0,.6)}}
 if(PW('trace')&&mv){h.tra=(h.tra||0)-dt;if(h.tra<=0){h.tra=.24;L.zones.push({x:h.x,z:h.z,r:.9,delay:0,dur:2.2,dps:G.dmg('griffe','feu')/d.wt.f*.55,el:'feu',mine:1})}}
 if(h.danse>0&&PW('dansea'))for(const m of L.mobs)if(!m.dead&&!m.boss){const x=h.x-m.x,z=h.z-m.z,q=Math.hypot(x,z);if(q<6.5&&q>1.3)W.move(L,m,x/q*5*dt,z/q*5*dt,.3)}
 if(d.lu&&h.a.foreR&&Math.random()<dt*16){const v=(G._v=G._v||new THREE.Vector3()).set(0,-.3,rnd(.1,.7));h.a[d.wt===WT.arc?'foreL':'foreR'].localToWorld(v);W.p(v.x,v.y,v.z,0,.5,0,.4,.17,d.lu,d.lu.map(q=>q*.4),0,.7)}};

/* ================= APPARENCE ================= */
/* image d'un objet : la forme éclairée est teintée matière par matière, puis usée */
const ICI={},ICA={};
W.forme=(k,cb)=>{let o=ICI[k];if(!o){const S=OBJ.i[k];if(!S)return null;o=ICI[k]={n:0,cb:[]};o.im=S.map(d=>{const i=new Image();i.onload=()=>{if(++o.n===2){const f=o.cb;o.cb=[];f.forEach(q=>q())}};i.src='data:image/webp;base64,'+d;return i})}if(o.n===2)return o;if(cb)o.cb.push(cb);return null};
W.icone=(it,cb)=>{const key='o'+(it.id||it.slot+it.l)+'|';const o=ICA[key+(it.k||'')+it.rar];if(o)return o;const b=famille(it),k=it.rar==='unique'?3:it.set?2:Math.min(3,ouvrage(it)),F=W.forme(b+k,cb);if(!F)return null;
 const w=F.im[0].naturalWidth,h=F.im[0].naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(F.im[0],0,0);const D=g.getImageData(0,0,w,h),p=D.data;g.clearRect(0,0,w,h);g.drawImage(F.im[1],0,0,w,h);const m=g.getImageData(0,0,w,h).data,T=robe(it),C=T.c,s=T.s;
 for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=m[i]/255,q=m[i+1]/255,u=m[i+2]/255,n=Math.min(r,q,u),a=r-n,e=q-n,f=u-n,z=Math.max(0,1-r-q-u+2*n),S=a+e+f+n+z+1e-6,x=(i>>2)%w,y=(i>>2)/w|0,R=p[i]/255,V=p[i+1]/255,B=p[i+2]/255,M=Math.max(R,V,B);let us=1;if(T.us){const k=Math.sin(x*.21+s)*Math.sin(y*.17+s*1.7)+Math.sin(x*.53+y*.31+s)*.5+Math.sin(x*1.7-y*1.3)*.25;us=1-T.us*Math.max(0,k)}const hl=Math.max(0,M-.74)*(1-f/S*.8)*(1.05-T.us);
  for(let j=0;j<3;j++){const t=(a*C[0][j]+e*C[1][j]+f*C[2][j]+n*C[3][j]+z*C[4][j])/S;p[i+j]=Math.min(255,(t*p[i+j]/255*1.5*us+hl)*255)}if(T.et)p[i+3]*=.82}
 g.clearRect(0,0,w,h);const k2=document.createElement('canvas');k2.width=w;k2.height=h;k2.getContext('2d').putImageData(D,0,0);const lu=T.lu||(it.rar==='unique'?[.9,.65,.25]:null);if(lu){g.shadowColor=`rgba(${lu.map(v=>v*255|0)},${T.lu?.95:.6})`;g.shadowBlur=T.lu?11:7;g.drawImage(k2,0,0)}else{g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=4;g.drawImage(k2,0,0)}g.shadowBlur=0;g.shadowColor='transparent';g.drawImage(k2,0,0);
 const K=Object.keys(ICA);if(K.length>400)for(const q of K.slice(0,120))delete ICA[q];return ICA[key+(it.k||'')+it.rar]=c};
const VIDE='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const UI_ICO=it=>{const r=()=>{clearTimeout(UI._ri);UI._ri=setTimeout(()=>{if(UI.l||UI.r)UI.refresh()},40)},c=W.icone(it,r);return c?c.u||(c.u=c.toDataURL()):VIDE};
/* modèle léger : porté en main, au bras ou sur la tête */
W.objet=(it,g0)=>{const b=famille(it),k=it.rar==='unique'?3:it.set?2:Math.min(3,ouvrage(it)),m=OBJ.m[b+k];if(!m)return null;const r=m.u||(m.u=Uint8Array.from(atob(m.d),c=>c.charCodeAt(0))),n=m.n,q=new Uint16Array(r.buffer.slice(0,n*6)),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=q[i]/65535*m.s+m.lo[i%3];let o=n*6;const N=new Int8Array(r.buffer.slice(o,o+n*3));o+=n*3;const ca=r.subarray(o,o+n);o+=n;const sh=r.subarray(o,o+n);o+=n;o+=o%2;const F=new Uint16Array(r.buffer.slice(o,o+m.f*6)),T=robe(it),C=new Float32Array(n*3);for(let i=0;i<n;i++){const t=T.c[ca[i]],s=sh[i]/255*1.6,l=ca[i]===3?1.5:ca[i]===2?.8:.62;for(let j=0;j<3;j++)C[i*3+j]=Math.pow(Math.min(1,t[j]*.9),2.2)*s*l}
 const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(P,3));G2.setAttribute('normal',new THREE.BufferAttribute(N,3,true));G2.setAttribute('color',new THREE.BufferAttribute(C,3));G2.setIndex(new THREE.BufferAttribute(F,1));const M=new THREE.Mesh(G2,T.et?W.omatE||(W.omatE=rimMat({roughness:.3,metalness:.4,transparent:true,opacity:.6})):W.omat||(W.omat=rimMat({roughness:.36,metalness:.55})));M.castShadow=true;return M};
/* taille de chaque famille en main : [échelle, avancée de la prise] */
const PRISE={griffe:[.42,.1],dague:[.56,.02],epee:[.66,.02],masse:[.66,.04],jet:[.42,.02],hache:[.78,.1],lance:[.76,.12],faux:[.82,.12],arc:[.66,0],baton:[.74,.12]},BRAS={targe:.64,ecu:.64,pavois:.72,crane:.38,grimoire:.4},TETE={heaume:[.268,-.018,.022,.72,.58],masque:[.285,-.022,.022,.72,.56],diademe:[.182,.062,.004,.88,.84],cornu:[.275,.004,.024,.72,.58]}; /* casque : taille, hauteur, avancée, et réduction de la tête et de sa capuche en hauteur puis en largeur, qui doivent tenir dedans */
W.equipe=(a,e,te)=>{const rg=MODELS[a.form].rig;if(!rg)return a;const A=(b,it,f)=>{const m=W.objet(it);if(!m)return;f(m);b.add(m);(a.eqg=a.eqg||[]).push(m.geometry)},w=e.arme,fam=w&&famille(w),wt=wtDe(w),y=-rg.wr-.05;
 a.f={...a.f,wp:wt===WT.griffe||fam==='dague'&&!e.bouclier||fam==='jet'&&!e.bouclier?'claw':wt===WT.arc?'bow':wt.m===2&&fam!=='baton'?'maul':'one'};
 if(w){const[s,d]=PRISE[fam],main=(m,r)=>{m.scale.setScalar(s);m.position.set(0,y,d);m.rotation.set({lance:1.05,baton:.55,hache:1.1,faux:1,epee:1.2,masse:1.15,dague:1.3}[fam]||1.5708,0,0);if(fam==='griffe')m.rotation.y=1.5708*0;if(fam==='jet')m.rotation.z=r*.2};
  if(fam==='arc')A(a.foreL,w,m=>{m.scale.setScalar(s);m.position.set(0,y,.02);m.rotation.set(0,1.5708,0)});else{A(a.foreR,w,m=>main(m,-1));if(a.f.wp==='claw')A(a.foreL,w,m=>main(m,1))}}
 if(e.bouclier){const b=famille(e.bouclier),s=BRAS[b];if(s)A(a.foreL,e.bouclier,m=>{m.scale.setScalar(s);if(b==='crane'||b==='grimoire'){m.position.set(0,y-.02,.1);m.rotation.set(.5,0,0)}else{m.position.set(.11,y*.62,.03);m.rotation.set(0,1.25,0)}})}
 if(e.casque){const b=famille(e.casque),q=TETE[b];if(q)A(a.head,e.casque,m=>{const r=q[3],l=q[4];a.head.scale.set(l,r,l);m.scale.set(q[0]/l,q[0]/r,q[0]/l);m.position.set(0,((rg.h-rg.neck)*.52+q[1])/r,q[2]/l)})}
 if(!te&&e.torse){const c=robe(e.torse).c,L=c[2].map(v=>Math.pow(v,2.2)),M=c[famille(e.torse)==='cuir'||famille(e.torse)==='robe'?2:0],q=Math.max(...M,.01);a.mats[0].userData.dye.value.set(L[0],L[1],L[2],1);const f=famille(e.torse)==='plate'?.55:.4;a.mats[0].color.setRGB(...M.map(v=>1.06*lerp(1,v/q,f)))}
 return a};
/* objets posés au sol : on les voit, à plat, avec leur vraie apparence */
G.sol=L=>{const S=L.sol||(L.sol=new Map()),h=G.h;for(const d of L.drops)if(d.it&&!S.has(d)&&Math.hypot(d.x-h.x,d.z-h.z)<20){const c=W.icone(d.it);if(!c){W.forme(famille(d.it)+(d.it.rar==='unique'?3:d.it.set?2:Math.min(3,ouvrage(d.it))));continue}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;const m=new THREE.Mesh(W.gsol||(W.gsol=new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:0xc8c0b8})),z=.44,a=((d.it.v||0)%100)/100;m.scale.set(c.width/80*z,c.height/80*z,1);m.rotation.set(-1.5708,0,.785+(a-.5)*1.1);m.position.set(d.x,(L.hz?Math.max(0,L.hz(d.x,d.z)):0)+.07,d.z);m.renderOrder=2;L.group.add(m);S.set(d,m)}
 if(S.size)for(const[d,m]of S)if(!L.drops.includes(d)){L.group.remove(m);m.material.map.dispose();m.material.dispose();S.delete(d)}};
