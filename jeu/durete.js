/* VALMORNE — des ennemis plus rudes : gardes du corps, tir anticipé, chefs qui s'enragent, potions à recharge. Les réglages par difficulté sont dans PALIER et DUR (data.js). */
'use strict';
G.pal=()=>PALIER[G.L&&G.L!==G.camp&&G.L.d||0];
/* les tireurs visent là où l'héroïne sera ; vis = part anticipée */
G.vise=(L,m,v)=>{const h=G.h,k=PALIER[L.d].vis*Math.hypot(h.x-m.x,h.z-m.z)/v,x=h.x+(G.hv?G.hv[0]:0)*k-m.x,z=h.z+(G.hv?G.hv[1]:0)*k-m.z,l=Math.hypot(x,z)||1;return[x/l,z/l]};
{let px=0,pz=0,pL=null;const S0=G.step;G.step=dt=>{S0(dt);const h=G.h;if(!h||dt<=0)return;if(pL===G.L){const q=Math.min(1,dt*8),x=(h.x-px)/dt,z=(h.z-pz)/dt,v=Math.hypot(x,z);if(v<14){const o=G.hv||(G.hv=[0,0]);o[0]=lerp(o[0],x,q);o[1]=lerp(o[1],z,q)}}pL=G.L;px=h.x;pz=h.z};
 /* un élite ne marche plus seul */
 const E0=G.elite;G.elite=(L,r,k)=>{const n=L.mobs.length,R=E0(L,r,k),m=L.mobs.slice(n).find(q=>q.el1);if(m&&L.l>=3)for(let i=0;i<2+L.d;i++){const p=G.spot(L,r);if(!p)continue;const q=G.spawn(MOBS[k].hp>2?pick(ZONES[L.z].m.filter(x=>MOBS[x].hp<2.5)):k,L,p[0],p[1],{hp:1.5,d:1.15,xp:1.2,s:1.08});q.n='Garde de '+m.n;q.glow=q.glow||m.glow}return R};
 /* un boss sous un tiers de sa vie frappe plus fort, et chaque minute de combat l'enrage un peu */
 const M0=G.mobs;G.mobs=(L,dt)=>{for(const m of L.mobs)if(m.boss&&!m.dead&&m.st){m.dur=(m.dur||0)+dt;if(m.d0===undefined)m.d0=m.d;m.d=m.d0*(m.hp<m.mx*.33?1.25:1)*(1+Math.min(.6,Math.floor(m.dur/60)*.15))}M0(L,dt)}}
/* ceux qui frappent au contact se jettent sur l'héroïne quand elle les tient à distance : ils se ramassent une demi-seconde, puis bondissent */
{const M1=G.mobs;G.mobs=(L,dt)=>{const h=G.h,P=PALIER[L.d];if(G.mode==='jeu')for(const m of L.mobs){if(m.dead||!m.st||m.b.shot||m.boss||m.el1&&m.aff.includes('saut'))continue;if(m.bnd===undefined)m.bnd=Math.random()<P.saut||m.el1?rnd(.4,2.5):1e9;if(m.bnd>1e8)continue;m.bnd-=dt;if(m.bnd>0||m.dash||m.wait>0||m.stag>0||m.cold>0||m.peur>G.t)continue;const x=h.x-m.x,z=h.z-m.z,D=Math.hypot(x,z);if(D<3.2||D>9.5||!W.clear(L,m.x,m.z,h.x,h.z)){m.bnd=.3;continue}const[a,b]=G.vise(L,m,16);m.dash={x:a,z:b,t:Math.max(.08,(D-1.3)/24)};m.wait=.45;m.cd=Math.min(m.cd,.5);m.bnd=rnd(3,5);m.a.cast=1;W.burst(m.x,.3,m.z,'phys',6,2,.3)}M1(L,dt)}}
/* loin de l'héroïne, ceux qui frappent au contact courent : fuir en tirant ne suffit plus. Au contact, elle se protège : chaque coup porté de près réduit de 30 % les dégâts reçus pendant 2 secondes */
{const M2=G.mobs;G.mobs=(L,dt)=>{const h=G.h;for(const m of L.mobs){if(m.dead||m.boss||m.b.shot||!m.st)continue;if(m.v0===undefined)m.v0=m.v;m.v=m.v0*(Math.hypot(h.x-m.x,h.z-m.z)>4.5?1.6:1)}M2(L,dt)};
 const H2=G.hurt;G.hurt=(m,v,el,o)=>{if(o&&o.melee&&G.h)G.h.gar=G.t+2;return H2(m,v,el,o)};const P2=G.pain;G.pain=(v,el,src)=>P2(G.h&&G.h.gar>G.t?v*.7:v,el,src)}
