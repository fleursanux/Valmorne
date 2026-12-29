/* VALMORNE — règles du jeu : héros, combat, monstres, butin, progression */
'use strict';
const G={S:null,c:null,L:null,camp:null,run:null,t:0,mode:'title',tx:[],msg:[],hover:null,target:null,aim:{x:0,z:1},keys:{},flowT:0};
const KEY='valmorne-1';
const newSave=()=>({v:1,chars:[],stash:[],o:{son:1,q:TEL?1:3,pc:1,tout:1}});
G.load=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}const h=self.claude?.hot?.data?.save;if(h&&h.v)s=h;G.S=s&&s.v?s:newSave();if(!TEL&&!G.S.o.pc)G.S.o.q=3;G.S.o={...newSave().o,...G.S.o,pc:1}};
G.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G.S))}catch(e){}};
G.newChar=(n,hc,defi)=>{const c={n,hc,defi,lv:1,xp:0,or:60,pv:6,pe:4,par:3,wp:[],pts:0,sp:0,a:{forc:10,dex:15,vit:12,ene:10},sk:{griffe:1,feu:1},inv:[],eq:{},prog:0,uber:0,kills:0,time:0,dead:0,rmb:'feu'};c.eq.arme=makeItem(1,'normal','arme');c.eq.arme.st0=1;G.S.chars.push(c);return c};

/* anciens personnages : 5 parchemins, et les balises des zones déjà vaincues */
G.mig=c=>{if(c.par===undefined)c.par=5;if(!c.wp){c.wp=[];for(let i=0;i<Math.min(15,c.prog);i++)for(const f of[0,1])c.wp.push(wpKey(Math.floor(i/5),i%5,f))}if(c.tpo){c.tpo=0;c.par++;UI.log('Ton portail s’est refermé à la fermeture du jeu : parchemin rendu.')}};

/* ---- Caractéristiques calculées ---- */
G.setCount=()=>{const n={};const seen=new Set();for(const s of SLOTS){const i=G.c.eq[s];if(i&&i.set&&!seen.has(i.name)){seen.add(i.name);n[i.set]=(n[i.set]||0)+1}}return n};
G.calc=()=>{const c=G.c,s={};for(const k in STATS)s[k]=0;let def=0,d0=1,d1=3;for(const k of SLOTS){const i=c.eq[k];if(!i)continue;for(const j in i.st)s[j]+=i.st[j];if(i.def)def+=i.def;if(i.dmin){d0=i.dmin;d1=i.dmax}}
 const n=G.setCount();for(const e in n)for(const q in SETS[e].b)if(n[e]>=q)for(const j in SETS[e].b[q])s[j]+=scale(j,SETS[e].b[q][j],c.lv);
 const A={};for(const k of['forc','dex','vit','ene'])A[k]=c.a[k]+s[k];const lv=k=>c.sk[k]?c.sk[k]+s.sk:0,sang=1+SKILLS.sang.v(lv('sang'))/100;
 const pen=[0,20,45][G.L&&G.L.d||0];const res=k=>Math.min(75,s[k]+s.rA-pen);
 G.d={s,A,lv,d0,d1,def:Math.round(def*(1+A.forc*.004)),bf:G.bf&&G.bf.k,hp:Math.round((55+c.lv*9+A.vit*3+s.vie)*sang),mp:Math.round(25+c.lv*1.6+A.ene*1.6+s.mana),mreg:(1.6+A.ene*.045+c.lv*.05)*sang,mult:(1+s.ed/100)*(1+A.dex*.008),crit:5+s.crit+A.dex*.04,ias:1+s.ias/100,cast:1+s.cast/100,ms:6*(1+s.ms/100),esq:Math.min(60,s.esq+SKILLS.voile.v(lv('voile'))),res:{feu:res('rF'),foudre:res('rL'),froid:res('rC'),poison:res('rP')},pieges:3+s.pieges+Math.floor(lv('foudre')/8)};
 {const b=G.d.bf,d=G.d;if(b==='fureur')d.mult*=1.6;if(b==='hate'){d.ias*=1.4;d.cast*=1.4;d.ms*=1.35}if(b==='fortune'){s.mf+=150;s.gf+=150}if(b==='source'){d.mreg=d.mreg*5+8;s.reg+=d.hp*.03}}
 const h=G.h;if(h){h.hp=Math.min(h.hp,G.d.hp);h.mp=Math.min(h.mp,G.d.mp)}};
const skPc=(k,l=G.d.lv(k))=>{const s=SKILLS[k];return Math.round(s.b+s.g*(Math.max(1,l)-1))};
G.dmg=(k,el)=>{const d=G.d;let v=rnd(d.d0,d.d1)*d.mult*skPc(k)/100;if(el==='feu')v*=1+d.s.feu/100;if(el==='foudre')v*=1+d.s.fou/100;if(k==='griffe'||k==='bond')v*=1+d.A.forc*.006;return v};

/* ---- Héros ---- */
G.makeHero=(x,z)=>{const old=G.h;if(old){W.scene.remove(old.a.root);W.kill(old.a)}const e=G.c.eq,i=[e.torse,e.casque,e.arme].find(q=>q&&q.set),tint=i?SETS[i.set].tint:0;const a=W.actor('heros',tint);W.scene.add(a.root);const h={x,z,fx:0,fz:1,a,hp:old?old.hp:9e9,mp:old?old.mp:9e9,inv:0,cd:{},atk:0,path:null,hot:0,mot:0,psn:0,slow:0};G.h=h;G.calc();h.hp=Math.min(h.hp,G.d.hp);h.mp=Math.min(h.mp,G.d.mp)};
G.enterCamp=()=>{if(!G.camp){const L=G.camp=W.level('camp',{camp:1});L.d=0;L.name='Camp des Veilleurs';const npc=(f,n,x,z,r,k)=>{const a=W.actor(f);a.root.position.set(x,0,z);a.root.rotation.y=r;L.group.add(a.root);L.npcs.push({a,n,x,z,k});W.solid(L,x,z,.5)};npc('odile','Odile, marchande',19.4,12.4,2.6,'marchand');npc('brann','Brann, forgeron',20.8,18.4,-2.2,'creuset');npc('garde','Aldric, mercenaire',10.6,22,2.2,'merc');L.npcs.push({n:'Coffre',x:11,z:18.6,k:'coffre',o:1},{n:'Grande porte',x:17,z:9,k:'portail',o:1},{n:'Balise du camp',x:L.wp.x,z:L.wp.z,k:'balise',o:1})}
 G.campTp();G.L=G.camp;G.bf=null;W.show(G.L);G.makeHero(16.6,18.8);G.clearEnt();G.h.hp=G.d.hp;G.h.mp=G.d.mp;W.look.set(16.6,.7,18.8);G.mode='jeu';G.save();UI.hud()};
G.clearEnt=()=>{for(const m of W.rings)m.visible=false;if(G.sh){W.scene.remove(G.sh.a.root);W.kill(G.sh.a);G.sh=null}G.tx=[];G.spawnMerc();G.target=G.hover=null};
/* portail de parchemin, côté camp */
G.campTp=()=>{const L=G.camp;if(!L)return;L.npcs=L.npcs.filter(n=>n.k!=='tpr');const r=G.run;if(r&&r.tp)L.npcs.push({n:'Retour : '+r.name,x:13,z:15.6,k:'tpr',o:1,fx:'foudre'})};
G.scroll=()=>{const c=G.c,h=G.h,L=G.L;if(G.mode!=='jeu')return;if(L===G.camp)return UI.log('Les parchemins ne servent que hors du camp.');if(!c.par)return UI.log('Plus de parchemin. Cherche une balise, ou achètes-en chez Odile.','#ff8a70');if(h.cd.par>0)return;h.cd.par=1.5;
 let x=h.x,z=h.z;const a0=Math.atan2(h.fz,h.fx);for(let i=0;i<16;i++){const a=a0+(i%2?-1:1)*Math.ceil(i/2)*.4,X=h.x+Math.cos(a)*1.9,Z=h.z+Math.sin(a)*1.9;if(W.clear(L,h.x,h.z,X,Z)&&W.walk(L,X+.4,Z+.4)&&W.walk(L,X-.4,Z-.4)&&!(L.wp&&Math.hypot(L.wp.x-X,L.wp.z-Z)<1.6)){x=X;z=Z;break}}
 c.par--;c.tpo=1;L.npcs=L.npcs.filter(n=>n.k!=='tp');L.tp={x,z};L.npcs.push({n:'Portail du camp',x,z,k:'tp',o:1,fx:'foudre'});h.a.cast=1;W.burst(x,1.4,z,'foudre',40,4,.6);G.ring(x,z,1.6,'foudre',.6);sfx('porte');G.save()};
G.goCamp=()=>{G.enterCamp();sfx('porte')};
/* retour par le portail : même carte, même endroit, mêmes monstres ; le portail se referme */
G.back=()=>{const r=G.run;if(!r||!r.tp)return;const p=r.tp;r.tp=null;r.npcs=r.npcs.filter(n=>n.k!=='tp');G.c.tpo=0;G.campTp();G.resume(p);W.burst(p.x,1.4,p.z,'foudre',30,4,.5)};
G.hasWp=(d,z,f)=>G.c.wp.includes(wpKey(d,z,f));
G.travel=(d,z,f)=>{const r=G.run;if(r&&!r.uber&&r.d===d&&r.z===z&&r.f===f){if(G.L===r){G.h.path=null;return}G.resume(r.wp)}else G.enter(d,z,f,1)};
G.lightWp=L=>{L.wp.on=1;L.wp.q.material.color.set(0x70c0ff)};
G.enter=(d,z,f,wp)=>{G.dropRun();const uber=z===5,Z=ZONES[z],boss=uber||f===1;const L=uber?W.level('trone',{arena:1}):W.level(Z.th,{boss,stairs:!boss});L.d=d;L.z=z;L.f=f;L.l=areaLevel(d,z,f);L.uber=uber;L.name=uber?'Trône des Trois Couronnes':Z.n;L.sub=uber?'':Z.e[f];G.run=L;G.L=L;W.show(L);if(L.wp){L.npcs.push({n:'Balise',x:L.wp.x,z:L.wp.z,k:'balise',o:1});if(G.hasWp(d,z,f))G.lightWp(L)}const s=wp&&L.wpRoom||L.start;G.makeHero(s.cx*CS+1,s.cy*CS+1);G.clearEnt();W.look.set(G.h.x,.7,G.h.z);if(wp)G.h.inv=1.5;
 if(uber){['mordrain','ysmelda','azgaroth'].forEach((b,i)=>G.spawnBoss(b,L,[17,9,25][i],[7,15,15][i],1.5))}
 else{const R=L.rooms.filter(r=>r!==L.start&&!(wp&&r===L.wpRoom)&&(r!==L.end||!boss)),el=new Set();while(el.size<Math.min(R.length,2+d))el.add(pick(R));
  for(const r of R){const k=pick(Z.m.filter(q=>MOBS[q].hp<2.5)),n=ri(4,6)+Math.min(3,(r.w*r.h)>>4)+(d>0),mix=pick(Z.m);for(let i=0;i<n;i++){const p=G.spot(L,r);if(p)G.spawn(i<n*.65?k:mix,L,p[0],p[1])}if(el.has(r))G.elite(L,r,pick(Z.m))}
  if(boss){const r=L.end;G.spawnBoss(Z.boss,L,r.cx*CS+1,r.cy*CS+1,1);for(let i=0;i<4;i++){const p=G.spot(L,r);if(p)G.spawn(pick(Z.m),L,...p)}}}
 G.mode='jeu';G.save();UI.banner(L.name,(L.sub?L.sub+' — ':'')+DIFF[d]);UI.hud();sfx('porte')};
G.dropRun=()=>{if(G.run){if(G.c)G.c.tpo=0;if(W.cur===G.run){W.scene.remove(G.run.group);W.cur=null}W.free(G.run);G.run=null;G.campTp()}};
G.spot=(L,r)=>{for(let i=0;i<30;i++){const x=rnd(r.x+.5,r.x+r.w-.5)*CS,z=rnd(r.y+.5,r.y+r.h-.5)*CS;if(W.walk(L,x+.5,z+.5)&&W.walk(L,x-.5,z-.5)&&!(L.solids.get(Math.floor(z/CS)*L.N+Math.floor(x/CS))||[]).some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+.5))return[x,z]}return null};
G.resume=p=>{if(!G.run)return;G.L=G.run;W.show(G.L);G.makeHero(p.x,p.z);G.clearEnt();W.look.set(G.h.x,.7,G.h.z);G.h.inv=1.5;UI.hud();sfx('porte')};

/* ---- Monstres ---- */
G.spawn=(k,L,x,z,o={})=>{const b=o.boss||MOBS[k],l=L.l,a=W.actor(b.f);const s=(b.s||1)*(o.s||1);a.root.scale.multiplyScalar(s);a.root.position.set(x,0,z);L.group.add(a.root);a.root.rotation.y=rnd(6.28);
 const m={k,n:b.n,b,l,a,x,z,s,hp:mobHp(l)*b.hp*(o.hp||1)*DUR[L.d].hp,d:mobDmg(l)*b.d*(o.d||1)*DUR[L.d].d,v:b.v*rnd(.92,1.08),R:b.r*(b.shot?1:Math.sqrt(s)),r:.34*s,el:b.el,cd:rnd(.5,1.5),st:0,fl:0,psn:0,cold:0,xp:mobXp(l)*(o.xp||1)*Math.sqrt(b.hp),aff:[],res:{...(b.res||{})},ang:a.root.rotation.y};m.mx=m.hp;if(L.d===2&&!o.boss&&Math.random()<.3){const e=pick(['feu','foudre']);m.res[e]=60}L.mobs.push(m);return m};
G.elite=(L,r,k)=>{const p=G.spot(L,r);if(!p)return;const m=G.spawn(k,L,p[0],p[1],{hp:4.2,d:1.4,xp:7,s:1.22});m.el1=1;m.n=pick(ENOM[0])+pick(ENOM[1]);const A=Object.keys(ELITES).sort(()=>Math.random()-.5).slice(0,1+L.d);m.aff=A;if(A.includes('rapide'))m.v*=1.5;if(A.includes('pierre'))m.res.phys=55;if(A.includes('maudit'))m.d*=1.45;
 const c={rapide:0xffe060,feu:0xff7030,foudre:0x70a0ff,froid:0x90e8ff,pierre:0xa0a0a0,vampire:0xff4060,maudit:0xc060ff}[A[0]];m.a.mats[0].color.set(c).lerp(new THREE.Color(1,1,1),.25);m.glow=A[0]==='foudre'?'foudre':A[0]==='feu'?'feu':A[0]==='froid'?'froid':'ombre';for(const e of['feu','foudre','froid'])if(A.includes(e))m.el=e;
 for(let i=0;i<3+L.d;i++){const q=G.spot(L,r);if(q){const n=G.spawn(k,L,q[0],q[1],{hp:1.5,xp:1.5});n.a.mats[0].color.set(c).lerp(new THREE.Color(1,1,1),.6)}}};
G.spawnBoss=(k,L,x,z,h)=>{const b=BOSS[k],m=G.spawn(k,L,x,z,{boss:b,hp:h,d:h>1?.5:1,xp:14});m.boss=k;m.mv=b.mv.map(q=>({f:q[0],cd:rnd(1.5,q[1]),T:q[1],a:q[2],n:q[3]}));m.name=b.n;m.r=.34*Math.sqrt(b.s)*1.3;return m};
G.hurt=(m,v,el='phys',o={})=>{if(m.dead)return;const L=G.L;let cr=false;if(!o.dot&&Math.random()*100<G.d.crit){v*=2;cr=true}v*=1-(m.res[el]||0)/100;v=Math.max(1,v);m.hp-=v;m.fl=.12;m.st=Math.max(m.st,1);G.target=m;m.seen=G.t;if(!o.dot)m.a.hit=1;
 if(!o.dot){if(!m.boss&&!m.el1)m.stag=.09;G.text(m.x,m.a.h*m.s+.4,m.z,Math.round(v),cr?'#ffd75a':el==='feu'?'#ff9a50':el==='foudre'?'#a8c4ff':el==='poison'?'#8dff70':'#fff',cr?1.45:1);if(cr&&o.melee){G.slow(.055,.06);W.shake=Math.max(W.shake,.28);W.burst(m.x,1*m.s,m.z,'phys',8,6,.3)}if(o.melee){W.blood(m.x,1*m.s,m.z,5);if(G.d.s.ll)G.heal(v*G.d.s.ll/100*.35);const p=SKILLS.venin.v(G.d.lv('venin'));if(p){m.psn=3;m.pd=v*p/300}}}
 if(m.hp<=0)G.kill(m,el);else if(m.aff.includes('foudre')&&!o.dot&&Math.random()<.25)for(let i=0;i<4;i++){const a=rnd(6.28);G.shoot(L,m.x,m.z,Math.cos(a),Math.sin(a),7,m.d*.5,'foudre',1)}};
G.kill=(m,el)=>{m.dead=1;m.hp=0;m.a.dead=.001;m.dt=0;const L=G.L,c=G.c;{const kx=m.x-G.h.x,kz=m.z-G.h.z,q=Math.hypot(kx,kz)||1,v=(m.boss?0:rnd(3,7.5)*(el==='feu'?1.25:el==='foudre'?.8:1))/Math.sqrt(m.s);m.vx=kx/q*v;m.vz=kz/q*v;m.vy=m.boss?0:rnd(1.5,3.6)}if(m.el1){G.slow(.09,.08);W.shake=Math.max(W.shake,.4)}if(m.boss)G.slow(1.3,.22);G.streak();c.kills++;W.blood(m.x,.9*m.s,m.z,m.b.f.startsWith('os')?0:14);W.burst(m.x,.8,m.z,el==='phys'?'sang':el,8*m.s,3,.3);if(!m.b.f.startsWith('os')&&!m.a.f?.ghost)W.decal(m.x,m.z,rnd(1.4,2.4)*m.s,m.a.bug?0x3a4a10:0x5a0a08);sfx('mort');
 const df=c.lv-m.l;G.xp(m.xp*(df>4?Math.max(.15,1-(df-4)*.18):1));
 if(m.aff.includes('feu'))G.zone(L,{x:m.x,z:m.z,r:3,delay:.8,dmg:m.d*1.6,el:'feu'});if(G.d.s.ex&&Math.random()*100<G.d.s.ex)G.boom(m.x,m.z,2.8,G.dmg('griffe')+m.mx*.12,'feu');
 G.loot(m);
 if(m.boss){W.shake=1;sfx('boss');W.burst(m.x,1.5,m.z,'feu',60,9,.8);
  if(L.uber){if(!L.mobs.some(q=>q.boss&&!q.dead)){c.uber++;const it=trophy(L.l);G.drop(L,m.x,m.z,{it});G.save();UI.banner('Les Trois Couronnes sont tombées',c.n+' est entré dans la légende');UI.log('Tu as terminé Valmorne. Le trône reste ouvert : tu peux y revenir.')}}
  else{const p=L.d*5+L.z+1;if(p>c.prog){c.prog=p;c.sp++;UI.log('Zone vaincue : +1 point de compétence.')}UI.banner('Victoire','Tu as vaincu '+m.n+'. '+(p>=15?'Le Trône des Trois Couronnes est ouvert':p%5===0?'Difficulté '+DIFF[p/5]+' ouverte':'Zone suivante ouverte : '+ZONES[p%5].n));L.exit={x:L.end.cx*CS+1,z:L.end.cy*CS+1};L.npcs.push({n:'Vers le camp',x:L.exit.x-1.9,z:L.exit.z+1.9,k:'sortie',o:1,fx:'ombre'});if(p<15)L.npcs.push({n:'Vers : '+ZONES[p%5].n+(p%5?'':' ('+DIFF[p/5]+')'),x:L.exit.x+1.9,z:L.exit.z-1.9,k:'suite',d:0,o:1,fx:'feu',to:[Math.floor(p/5),p%5]});G.save()}}};
G.xp=v=>{const c=G.c;if(c.lv>=60)return;c.xp+=v;while(c.xp>=xpNeed(c.lv)&&c.lv<60){c.xp-=xpNeed(c.lv);c.lv++;c.pts+=5;c.sp++;G.calc();G.h.hp=G.d.hp;G.h.mp=G.d.mp;W.burst(G.h.x,.3,G.h.z,'or',50,6,.5);G.ring(G.h.x,G.h.z,3,'or',.6);sfx('niveau');UI.log('Niveau '+c.lv+' : 5 points d’attribut, 1 point de compétence.')}};

/* ---- Butin ---- */
G.loot=m=>{const L=G.L,c=G.c,at=(r=1.2)=>{for(let i=0;i<8;i++){const x=m.x+rnd(-r,r),z=m.z+rnd(-r,r);if(W.walk(L,x,z))return[x,z]}return[m.x,m.z]};
 const q=m.boss?1:m.el1?.95:.34;if(Math.random()<q){const g=Math.round((3+m.l*2.4)*rnd(.6,1.5)*(m.boss?14:m.el1?4:1)*(1+G.d.s.gf/100));G.drop(L,...at(),{or:g})}
 if(Math.random()<(m.boss?1:.12))G.drop(L,...at(),{pot:Math.random()<.62?'pv':'pe'});
 const rar=G.rar;
 if(Math.random()<(m.boss?1:m.el1?.2:.03))G.drop(L,...at(),{pot:'par'});
 const n=m.boss?ri(3,5):m.el1?ri(2,3):Math.random()<.15?1:0;for(let i=0;i<n;i++)G.drop(L,...at(m.boss?2.4:1.4),{it:(r=>makeItem(m.l,r,r==='unique'||r==='ensemble'?G.wantSlot(m.l):undefined))(rar(m.boss?3:m.el1?2.4:1))});
 if(m.boss){G.drop(L,...at(2),{it:makeItem(m.l,'unique')});G.drop(L,...at(2),{it:makeItem(m.l,'ensemble')});if(m.boss==='mordrain'&&!L.d&&!c.prog)G.drop(L,...at(2),{it:makeItem(m.l,'unique','arme')})}};
/* ressenti : arrêt sur image, séries */
G.slow=(t,k)=>{if((G.sl||0)<t){G.sl=t;G.slk=k}};
G.streak=()=>{G.sk=(G.skT||0)>G.t?G.sk+1:1;G.skT=G.t+2.6;const n=G.sk;if(n===10||n===20||n%25===0){const t=n>=50?'Hécatombe':n>=25?'Carnage':n>=20?'Massacre':'Série';UI.log(t+' : '+n+' ennemis d’affilée. Expérience bonus.','#ffb060');G.xp(mobXp(G.L.l||1)*n*.12);sfx('serie')}};
/* autels */
G.pray=o=>{o.done=1;const A=ALTARS[o.k];G.bf={k:o.k,t:30};G.calc();o.q.visible=false;W.burst(o.x,1.5,o.z,{source:'ombre',egide:'foudre',fortune:'poison'}[o.k]||'feu',60,6,.6);G.ring(o.x,o.z,3.5,'or',.7);sfx('niveau');UI.log(A.n+' : '+A.t.toLowerCase()+' pendant 30 secondes.','#ffe0a0')};
/* mercenaire */
G.hire=()=>{const c=G.c,p=MERC(c.lv);if(c.or<p||c.mc)return;c.or-=p;c.mc=1;sfx('equip');UI.log('Aldric se bat à tes côtés. Il t’attend à chaque descente.');G.save()};
G.spawnMerc=()=>{if(G.mc){W.scene.remove(G.mc.a.root);W.kill(G.mc.a);G.mc=null}if(!G.c||!G.c.mc||G.L===G.camp)return;const a=W.actor('garde'),mx=Math.round((90+G.c.lv*16)*1.5);W.scene.add(a.root);G.mc={a,x:G.h.x,z:G.h.z,hp:mx,mx,cd:0,sl:3,merc:1};W.move(G.L,G.mc,.8,.8)};
G.merc=(L,dt)=>{const s=G.mc;if(!s)return;const h=G.h;s.cd-=dt;s.sl-=dt;s.hp=Math.min(s.mx,s.hp+s.mx*.012*dt);const m=G.near(9,s.x,s.z,q=>!q.st||!W.los(L,s.x,s.z,q.x,q.z)),hd=Math.hypot(h.x-s.x,h.z-s.z);let tx=h.x+1.3,tz=h.z+.9,st=1.1,go=m&&hd<11;if(go){tx=m.x;tz=m.z;st=1.9+m.r}else if(!W.walk(L,tx,tz)){tx=h.x;tz=h.z;st=1.6}const x=tx-s.x,z=tz-s.z,D=Math.hypot(x,z)||1;let mv=0,fx=x,fz=z;
 if(hd>16){s.x=h.x;s.z=h.z;W.burst(s.x,1,s.z,'foudre',14,3,.4)}
 else if(s.a.atk>.4)mv=0;else if(D>st){mv=Math.min(7.5,G.d.ms*1.04);if(W.clear(L,s.x,s.z,tx,tz))W.move(L,s,x/D*mv*dt,z/D*mv*dt);else{if(!s.path||s.pc<G.t){s.pc=G.t+.5;const cx=Math.floor(tx/CS),cy=Math.floor(tz/CS);s.path=L.at(cx,cy)===1?W.flow(L,cx,cy,30):null}if(s.path){const[a,b]=G.down(L,s.path,s);fx=a;fz=b;W.move(L,s,a*mv*dt,b*mv*dt)}}}
 else if(go&&s.cd<=0){s.cd=1.05;s.a.atkT=.6;s.a.atk=1;const big=s.sl<=0;s.pend={t:.26,f:()=>{const d=mobHp(G.c.lv)*.17*(G.d.bf==='fureur'?1.4:1);if(big){s.sl=6;G.ring(m.x,m.z,3,'or',.4);W.burst(m.x,.3,m.z,'phys',26,6,.5);W.shake=Math.max(W.shake,.3);sfx('boum');for(const q of L.mobs)if(!q.dead&&Math.hypot(q.x-m.x,q.z-m.z)<3){G.hurt(q,d*1.3);if(!q.boss)q.stag=1}}else if(!m.dead){G.hurt(m,d);W.blood(m.x,1,m.z,6)}}}}
 if(s.pend){s.pend.t-=dt;if(s.pend.t<=0){const p=s.pend;s.pend=null;p.f()}}
 s.a.root.position.set(s.x,0,s.z);if(D>.4){const r=s.a.root.rotation,da=((Math.atan2(fx,fz)-r.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;r.y+=da*Math.min(1,dt*10)}W.anim(s.a,dt,mv,G.t);
 if(s.hp<=0){G.c.mc=0;s.a.dead=.001;G.fall=G.fall||[];G.fall.push({a:s.a,t:4});G.mc=null;UI.log('Aldric est tombé. Il se relèvera au camp, contre un peu d’or.','#ff8a70');sfx('boss');G.save()}};
/* butin réfléchi : vise souvent l'emplacement le plus en retard */
G.wantSlot=l=>{if(Math.random()>.42)return;let b,bd=3;for(const s of SLOTS){const i=G.c.eq[s],d=l-(i?i.l:0)+(s==='arme'?3:0);if(d>bd){bd=d;b=s}}return b==='anneau2'?'anneau':b};

/* tonneaux à casser, cercueils à ouvrir */
G.rar=b=>{const r=Math.random()/(1+G.d.s.mf/100)/b,u=G.c.defi?.075:.028;return r<u?'unique':r<u*2.35?'ensemble':r<u*2.35+.1?'rare':Math.random()<.5?'magique':'normal'};
G.hitObj=o=>{if(o.done)return;if(o.ob==='autel')return G.pray(o);o.done=1;const L=G.L,h=G.h,T=o.ob==='tombe',D=Math.hypot(h.x-o.x,h.z-o.z)||1;
 const at=()=>{for(let i=0;i<14;i++){const q=T?1.7:.5,x=o.x+(T?(h.x-o.x)/D*q:0)+rnd(-.7,.7),z=o.z+(T?(h.z-o.z)/D*q:0)+rnd(-.7,.7);if(W.walk(L,x,z)&&!(T&&Math.hypot(x-o.x,z-o.z)<1.1))return[x,z]}return[h.x,h.z]},gold=k=>G.drop(L,...at(),{or:Math.round((3+L.l*2.4)*rnd(.6,1.5)*k*(1+G.d.s.gf/100))});
 if(T){o.t=0;L.moving=(L.moving||[]);L.moving.push(o);sfx('pierre');for(let i=0;i<8;i++)W.smoke(o.x+rnd(-.6,.6),.6,o.z+rnd(-.6,.6),1.1);if(Math.random()<.75)gold(2);if(Math.random()<.3)G.drop(L,...at(),{pot:Math.random()<.6?'pv':'pe'});if(Math.random()<.5)G.drop(L,...at(),{it:makeItem(L.l,G.rar(1.8))});if(Math.random()<.15)G.drop(L,...at(),{pot:'par'});
  if(Math.random()<.22){const p=at(),m=G.spawn(L.th==='sable'?'momie':'os',L,p[0],p[1],{hp:1.4,xp:1.5});m.st=1;m.wait=.5;W.burst(p[0],.5,p[1],'poison',20,3,.5);UI.log('Le mort n’était pas tout à fait mort.')}}
 else{L.group.remove(o.m);W.unsolid(L,o.x,o.z);L.prop('debris',o.x,o.z,rnd(6));sfx('bois');for(let i=0;i<16;i++){const a=rnd(6.28),v=rnd(1,3.5);W.p(o.x,.5,o.z,Math.cos(a)*v,rnd(1.5,4.5),Math.sin(a)*v,rnd(.4,.8),rnd(.1,.22),[.2,.11,.05],[.12,.07,.03],11,1,1)}if(Math.random()<.35)gold(.8);if(Math.random()<.16)G.drop(L,...at(),{pot:Math.random()<.6?'pv':'pe'});if(Math.random()<.05)G.drop(L,...at(),{pot:'par'});if(Math.random()<.05)G.drop(L,...at(),{it:makeItem(L.l,G.rar(1))})}};
G.smash=(x,z,r,all)=>{for(const o of G.L.objs)if(!o.done&&o.ob==='tonneau'&&Math.hypot(o.x-x,o.z-z)<r+o.r)G.hitObj(o)};
G.nearObj=r=>{let b=null;for(const o of G.L.objs){const d=Math.hypot(o.x-G.h.x,o.z-G.h.z)-o.r;if(!o.done&&d<r){r=d;b=o}}return b};
G.goObj=(o,now)=>{const h=G.h;if(now||Math.hypot(o.x-h.x,o.z-h.z)<1.9){h.go=h.path=null;h.fx=o.x-h.x;h.fz=o.z-h.z;h.a.atkT=.36;h.a.atk=1;G.hitObj(o)}else{h.go=o;G.goTo(o.x,o.z)}};
G.drop=(L,x,z,o)=>{const d={x,z,t:G.t,...o};if(o.it){const r=o.it.rar;if(r==='unique'||r==='ensemble'){sfx('rare');d.beam=r==='unique'?[.9,.6,.2]:[.2,.9,.25]}else sfx('objet')}L.drops.push(d)};
G.fits=(list,w,h,W0,H0)=>{for(let y=0;y<=H0-h;y++)for(let x=0;x<=W0-w;x++)if(!list.some(i=>x<i.gx+i.w&&i.gx<x+w&&y<i.gy+i.h&&i.gy<y+h))return[x,y];return null};
G.put=(it,list=G.c.inv,w=10,h=5)=>{const p=G.fits(list,it.w,it.h,w,h);if(!p)return false;it.gx=p[0];it.gy=p[1];list.push(it);return true};
G.take=d=>{const c=G.c;if(d.it){if(!G.put(d.it)){UI.log('Ton sac est plein. Parchemin (P), puis vends chez Odile.');return false}UI.log('Ramassé : '+d.it.name,RAR[d.it.rar].c);sfx('clic')}G.L.drops.splice(G.L.drops.indexOf(d),1);UI.refresh();return true};
G.canWear=it=>{if(G.c.lv<it.req)return'Niveau '+it.req+' requis';if(G.c.defi&&!it.st0&&it.rar!=='unique'&&it.rar!=='ensemble')return'Défi : objets uniques et d’ensemble seulement';return''};
G.wear=it=>{const e=G.canWear(it);if(e)return UI.log(e+'.','#ff8a70');const c=G.c;let s=it.slot;if(s==='anneau'&&c.eq.anneau&&!c.eq.anneau2)s='anneau2';const o=c.eq[s];c.inv.splice(c.inv.indexOf(it),1);if(o&&!G.put(o)){c.inv.push(it);return UI.log('Pas assez de place dans le sac.','#ff8a70')}c.eq[s]=it;const h=G.h;G.makeHero(h.x,h.z);G.calc();sfx('equip');G.save()};
G.unwear=s=>{const c=G.c,i=c.eq[s];if(i&&G.put(i)){delete c.eq[s];G.makeHero(G.h.x,G.h.z);G.calc();sfx('clic')}};

/* ---- Effets et zones ---- */
G.text=(x,y,z,t,c,s=1)=>{if(G.tx.length<50)G.tx.push({x:x+rnd(-.3,.3),y,z,t,c,s,l:.8})};
G.rings=[];G.ring=(x,z,r,el,d,grow=true)=>{const m=W.rings.find(m=>!m.visible);if(!m)return null;m.visible=true;m.position.set(x,.04,z);m.material.color.setRGB(...COL[el][0]);const o={m,r,l:d,d,grow};G.rings.push(o);return o};
G.zone=(L,o)=>{o.R=G.ring(o.x,o.z,o.r,o.el==='phys'?'or':o.el,o.delay,false);L.zones.push(o)};
G.shoot=(L,x,z,dx,dz,v,d,el,foe)=>L.shots.push({x,z,dx,dz,v,d,el,foe,l:2.6});
G.boom=(x,z,r,d,el)=>{G.smash(x,z,r);if(r>3)G.slow(.04,.12);G.ring(x,z,r,el,.35);W.burst(x,.6,z,el,26,8,.7);for(let i=0;i<4;i++)W.smoke(x+rnd(-1,1),.6,z+rnd(-1,1),1.4);W.light(x,1.5,z,lcol(el),4,10);W.shake=Math.max(W.shake,.35);sfx('boum');for(const m of G.L.mobs)if(!m.dead&&Math.hypot(m.x-x,m.z-z)<r+m.r)G.hurt(m,d,el)};
G.heal=v=>{const h=G.h;h.hp=Math.min(G.d.hp,h.hp+v)};
G.pain=(v,el='phys',src)=>{const h=G.h,d=G.d;if(d.bf==='egide')v*=.5;if(h.inv>0||G.mode!=='jeu'||G.L===G.camp)return;if(el==='phys'){if(Math.random()*100<d.esq){G.text(h.x,2.1,h.z,'esquive','#c8b8ff',.8);return}const l=G.L.l;v*=1-Math.min(.75,d.def/(d.def+60+l*22))}else{if(Math.random()*100<d.esq*.5)return;v*=1-d.res[el]/100}
 v*=rnd(.85,1.15);h.hp-=v;h.fl=.15;if(el==='poison'){h.psn=3;h.pd=v*.22}if(el==='froid')h.slow=1.6;W.hurtFx=Math.min(1,W.hurtFx+v/d.hp*2);if(v>d.hp*.08){W.shake=Math.max(W.shake,.3);sfx('aie')}W.blood(h.x,1.1,h.z,4);if(src&&d.s.thorn)G.hurt(src,d.s.thorn,'phys',{dot:1});if(h.hp<=0)G.die()};
G.die=()=>{const h=G.h,c=G.c;h.hp=0;G.mode='mort';h.a.dead=.001;sfx('boss');W.decal(h.x,h.z,3);if(c.hc)c.dead=1;else c.or=Math.round(c.or*.9);G.save();setTimeout(()=>UI.death(),1300)};
G.potion=k=>{const c=G.c,h=G.h;if(G.mode!=='jeu')return;if(!c[k])return UI.log('Plus de potion.','#ff8a70');if((h.cd[k]||0)>0)return;c[k]--;h.cd[k]=1;if(k==='pv'){h.hot=2.2;h.psn=0;G.heal(G.d.hp*.15)}else h.mot=2.2;sfx('potion')};

/* ---- Compétences du héros ---- */
G.near=(r,x=G.h.x,z=G.h.z,f)=>{let b=null,d=r;for(const m of G.L.mobs){if(m.dead||f&&f(m))continue;const q=Math.hypot(m.x-x,m.z-z)-m.r;if(q<d){d=q;b=m}}return b};
G.cast=(k,auto)=>{const h=G.h,d=G.d,s=SKILLS[k],L=G.L;if(G.mode!=='jeu'||L===G.camp||!d.lv(k)||s.p||(h.cd[k]||0)>0||h.atk>0)return false;if(h.mp<s.m){if(!auto&&!(h.cd.nm>0)){UI.log('Pas assez d’essence.','#8fa4ff');h.cd.nm=1.5}return false}
 let ax=G.aim.x,az=G.aim.z;if(G.touch){const n=G.near(12);if(n&&k!=='bond'){ax=n.x-h.x;az=n.z-h.z}else{const o=k==='griffe'&&G.nearObj(1.9);ax=o?o.x-h.x:h.fx*8;az=o?o.z-h.z:h.fz*8}}const D=Math.hypot(ax,az)||1,nx=ax/D,nz=az/D;h.fx=nx;h.fz=nz;h.mp-=s.m;h.cd[k]=s.cd/(s.m&&k!=='bond'&&k!=='double'?d.cast:1);
 if(k==='griffe'){h.atk=.36/d.ias;h.a.atkT=h.atk;h.a.atk=1;h.a.combo++;sfx('coup');let n=0;for(const o of L.objs)if(!o.done&&o.ob!=='autel'){const x=o.x-h.x,z=o.z-h.z,q=Math.hypot(x,z)||.1;if(q<1.7+o.r&&(x*nx+z*nz)/q>.3)G.hitObj(o)}for(const m of L.mobs){if(m.dead)continue;const x=m.x-h.x,z=m.z-h.z,q=Math.hypot(x,z)||.1;if(q<2.3+m.r&&(x*nx+z*nz)/q>.2){G.hurt(m,G.dmg('griffe'),'phys',{melee:1});n++;if(!m.boss)W.move(L,m,x/q*.22,z/q*.22,.3)}}h.mp=Math.min(d.mp,h.mp+Math.min(4,n)*3);
  for(let i=0;i<9;i++){const a=Math.atan2(nz,nx)+(i/8-.5)*2.1;W.p(h.x+Math.cos(a)*1.7,1+i*.05,h.z+Math.sin(a)*1.7,Math.cos(a)*2,0,Math.sin(a)*2,.16,.4,[.9,.95,1],[.3,.4,.8],0,.7)}}
 else{h.a.cast=1;h.atk=.12;
 if(k==='feu'){const a0=Math.atan2(nz,nx);for(let i=-2;i<3;i++){const a=a0+i*.17;L.shots.push({x:h.x+nx*.6,z:h.z+nz*.6,dx:Math.cos(a),dz:Math.sin(a),v:11,d:G.dmg('feu','feu'),el:'feu',l:.95,wave:1,hit:G._w=i===-2?new Set():G._w})}sfx('feu')}
 if(k==='foudre'){const q=Math.min(D,8);let x=h.x+nx*q*.75,z=h.z+nz*q*.75;if(!W.walk(L,x,z)){x=h.x+nx;z=h.z+nz;if(!W.walk(L,x,z)){x=h.x;z=h.z}}const m=G.trapMesh();m.position.set(x,0,z);L.group.add(m);L.traps.push({x,z,m,l:9,cd:.25});while(L.traps.length>d.pieges){const o=L.traps.shift();L.group.remove(o.m)}G.ring(x,z,1.2,'foudre',.4);sfx('piege')}
 if(k==='bond'){const X=h.x,Z=h.z;for(let i=0;i<24;i++){const x=h.x,z=h.z;G.smash(h.x+nx*.4,h.z+nz*.4,.35);W.move(L,h,nx*.3,nz*.3,.3);if(i%2)W.p(h.x,1,h.z,0,.4,0,.5,1.3,...COL.ombre,0,.5);if(Math.hypot(h.x-x,h.z-z)<.05)break}for(const m of L.mobs)if(!m.dead){const l=Math.hypot(h.x-X,h.z-Z)||1,t=clamp(((m.x-X)*(h.x-X)+(m.z-Z)*(h.z-Z))/l/l,0,1);if(Math.hypot(m.x-lerp(X,h.x,t),m.z-lerp(Z,h.z,t))<1.3+m.r)G.hurt(m,G.dmg('bond'),'phys',{melee:1})}h.inv=Math.max(h.inv,.35);h.path=null;sfx('ombre')}
 if(k==='cadavre'){const t=G.touch?(G.near(12)||{x:h.x,z:h.z}):{x:h.x+ax,z:h.z+az};const C=L.mobs.filter(m=>m.dead&&!m.used&&m.dt>.15&&Math.hypot(m.x-t.x,m.z-t.z)<5&&Math.hypot(m.x-h.x,m.z-h.z)<16).sort((a,b)=>Math.hypot(a.x-t.x,a.z-t.z)-Math.hypot(b.x-t.x,b.z-t.z)).slice(0,2+Math.floor(d.lv(k)/6));if(!C.length){h.mp+=s.m;h.cd[k]=.2;if(!auto&&!(h.cd.nm>0)){UI.log('Aucun cadavre à portée.');h.cd.nm=1.5}return false}C.forEach(m=>{m.used=1;m.a.root.visible=false;G.boom(m.x,m.z,3.2,G.dmg('cadavre','feu')+Math.min(m.mx*.25,G.d.d1*G.d.mult*6),'feu')})}
 if(k==='double'){if(G.sh){W.scene.remove(G.sh.a.root);W.kill(G.sh.a)}const a=W.actor('heros',0x181028);a.mats[0].color.set(0x8060c8);a.mats[0].emissive.set(0x100424);a.mats[0].transparent=true;a.mats[0].opacity=.75;W.scene.add(a.root);G.sh={a,x:h.x,z:h.z,l:40,cd:0,hp:1};W.burst(h.x,1,h.z,'ombre',40,4,.8);sfx('ombre')}}
 return true};
G.trapMesh=()=>{const g=geoCache.trap||(geoCache.trap=fuse([cyl(.05,.22,.8,0x3a3e4a,0,.4,0),tor(.24,.035,0xb08a40,0,.12,0,1.57),tor(.15,.03,0xb08a40,0,.72,0,1.57)])),e=geoCache.trap2||(geoCache.trap2=fuse([ico(.16,0xa8c8ff,0,1.02,0)])),r=new THREE.Group(),m=new THREE.Mesh(g,W.pmat||(W.pmat=rimMat()));m.castShadow=true;r.add(m,new THREE.Mesh(e,eyeMat));return r};
G.zap=(x,y,z,tx,tz,dmg)=>{const D=Math.hypot(tx-x,tz-z)||1,nx=(tx-x)/D,nz=(tz-z)/D;let R=11;for(let q=1;q<11;q+=.5)if(!G.L.at(Math.floor((x+nx*q)/CS),Math.floor((z+nz*q)/CS))){R=q;break}W.bolt(x,y,z,x+nx*R,.7,z+nz*R,.032);W.bolt(x,y,z,x+nx*R*.8,.5,z+nz*R*.8,.014);W.bolt(x,y,z,x+nx*R*.9,1,z+nz*R*.9,.018);W.light(x+nx*3,1.4,z+nz*3,lcol('foudre'),4,11);for(let q=.5;q<R;q+=.8)G.smash(x+nx*q,z+nz*q,.3);for(const m of G.L.mobs){if(m.dead)continue;const t=(m.x-x)*nx+(m.z-z)*nz;if(t>0&&t<R&&Math.abs((m.x-x)*nz-(m.z-z)*nx)<.65+m.r){G.hurt(m,dmg(),'foudre');W.burst(m.x,1,m.z,'foudre',4,3,.25)}}sfx('eclair')};

/* ---- Attaques des boss ---- */
G.move=(m,q)=>{const L=G.L,h=G.h,dx=h.x-m.x,dz=h.z-m.z,D=Math.hypot(dx,dz)||1,d=m.d;m.a.cast=1;
 if(q.f==='frappe'){if(D>5)return false;G.zone(L,{x:m.x+dx/D*2,z:m.z+dz/D*2,r:3,delay:.75,dmg:d*1.7,el:m.el||'phys'});m.wait=.9;m.a.atkT=.8;m.a.atk=1}
 if(q.f==='anneau'){for(let i=0;i<q.n;i++){const a=i/q.n*6.283;G.shoot(L,m.x,m.z,Math.cos(a),Math.sin(a),6.5,d*.75,q.a,1)}sfx('feu')}
 if(q.f==='appel'){if(L.mobs.filter(o=>!o.dead&&o.sum).length>9)return false;for(let i=0;i<q.n;i++){const x=m.x+rnd(-3,3),z=m.z+rnd(-3,3);if(W.walk(L,x+.4,z+.4)&&W.walk(L,x-.4,z-.4)){const s=G.spawn(q.a,L,x,z,{xp:.25});s.sum=1;s.st=1;W.burst(x,.4,z,'ombre',10,3,.5)}}}
 if(q.f==='charge'){if(D<3)return false;for(let i=1;i<7;i++)G.zone(L,{x:m.x+dx/D*i*1.7,z:m.z+dz/D*i*1.7,r:1.2,delay:.65+i*.04,dmg:d*1.4,el:m.el||'phys',quiet:i>1});m.wait=.65;m.dash={x:dx/D,z:dz/D,t:.42}}
 if(q.f==='flaques')for(let i=0;i<4;i++)G.zone(L,{x:h.x+(i?rnd(-4,4):0),z:h.z+(i?rnd(-4,4):0),r:1.9,delay:.9,dur:5,dps:d*.55,el:q.a});
 if(q.f==='meteores')for(let i=0;i<8;i++)G.zone(L,{x:h.x+(i?rnd(-6,6):0),z:h.z+(i?rnd(-6,6):0),r:2,delay:.9+i*.14,dmg:d*1.5,el:q.a,met:1});
 if(q.f==='rayon'){m.wait=1.1;const n=11;for(let i=1;i<n;i++)G.zone(L,{x:m.x+dx/D*i*1.3,z:m.z+dz/D*i*1.3,r:.95,delay:.95,dmg:d*1.8,el:q.a,quiet:1,beam:i===n-1?[m.x,m.z]:0})}
 if(q.f==='saut'){W.burst(m.x,1.4,m.z,'froid',30,5,.7);for(let i=0;i<20;i++){const a=rnd(6.28),x=h.x+Math.cos(a)*6,z=h.z+Math.sin(a)*6;if(W.walk(L,x+.6,z+.6)&&W.walk(L,x-.6,z-.6)){m.x=x;m.z=z;break}}W.burst(m.x,1.4,m.z,'froid',30,5,.7)}
 return true};

/* ---- Boucle ---- */
G.step=dt=>{const L=G.L,h=G.h,d=G.d,c=G.c;if(!L||!h)return;G.t+=dt;c.time+=dt;
 for(const k in h.cd)if(h.cd[k]>0)h.cd[k]-=dt;h.atk=Math.max(0,h.atk-dt);h.inv=Math.max(0,h.inv-dt);h.slow=Math.max(0,h.slow-dt);h.fl=Math.max(0,(h.fl||0)-dt);
 let mv=0;
 if(G.mode==='jeu'){h.hp=Math.min(d.hp,h.hp+(d.hp*.004+d.s.reg)*dt);h.mp=Math.min(d.mp,h.mp+d.mreg*dt);if(h.hot>0){h.hot-=dt;G.heal(d.hp*.22*dt)}if(h.mot>0){h.mot-=dt;h.mp=Math.min(d.mp,h.mp+d.mp*.32*dt)}if(h.psn>0){h.psn-=dt;h.hp-=h.pd*dt;if(h.hp<1)h.hp=1}
  /* déplacement : clavier, manche tactile, ou chemin au clic */
  let x=0,z=0;const K=G.keys,sx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(G.joy?G.joy.x:0),sy=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+(G.joy?G.joy.y:0);
  if(Math.hypot(sx,sy)>.18){const l=Math.max(1,Math.hypot(sx,sy));x=(sx+sy)/l*.707;z=(sy-sx)/l*.707;h.path=null;h.go=null}
  else if(G.hold&&!G.touch){const l=Math.hypot(G.aim.x,G.aim.z);if(l>.5&&!G.holdM){if(W.clear(L,h.x,h.z,h.x+G.aim.x,h.z+G.aim.z)){x=G.aim.x/l;z=G.aim.z/l;h.path=null}else if(!(h.pc>G.t)){G.goTo(h.x+G.aim.x,h.z+G.aim.z);h.pc=G.t+.3}}}
  if(!x&&!z&&h.path)[x,z]=G.follow(h,L);
  if(h.go&&!h.go.d&&Math.hypot(h.go.x-h.x,h.go.z-h.z)<(h.path?1.9:3.4)){/* bloquée tout près : on tend le bras */const g=h.go;h.go=h.path=null;g.ob?G.goObj(g,1):g.it||g.or?G.take(g):UI.use(g)}
  if(G.holdM){const m=G.holdM;if(m.dead){G.holdM=G.hold?G.near(3.5):null}else{const D=Math.hypot(m.x-h.x,m.z-h.z);if(D<2.1+m.r){G.aim={x:m.x-h.x,z:m.z-h.z};G.cast('griffe');x=z=0;h.path=null}else if(W.clear(L,h.x,h.z,m.x,m.z)){x=(m.x-h.x)/D;z=(m.z-h.z)/D}else{if(!h.path||Math.random()<.05)G.goTo(m.x,m.z);[x,z]=G.follow(h,L)}}if(!G.hold&&h.atk>0)G.holdM=null}
  for(const k in G.held)if(G.held[k])G.cast(k,1);
  if(x||z){const v=d.ms*(h.slow>0?.6:1)*(h.atk>0?.35:1);mv=v;W.move(L,h,x*v*dt,z*v*dt);if(!(h.atk>0)){h.fx=x;h.fz=z}}
  const cx=Math.floor(h.x/CS),cy=Math.floor(h.z/CS);for(let j=-5;j<6;j++)for(let i=-5;i<6;i++)if(i*i+j*j<28&&cx+i>=0&&cx+i<L.N&&cy+j>=0&&cy+j<L.N)L.seen[(cy+j)*L.N+cx+i]=1;
  if(L.wp&&!L.wp.on&&L!==G.camp&&Math.hypot(L.wp.x-h.x,L.wp.z-h.z)<2.2){G.lightWp(L);c.wp.push(wpKey(L.d,L.z,L.f));W.burst(L.wp.x,.4,L.wp.z,'foudre',50,5,.6);G.ring(L.wp.x,L.wp.z,3,'foudre',.8);sfx('niveau');UI.banner('Balise découverte',L.name+(L.sub?', '+L.sub.toLowerCase():''));G.save()}
  if(L.stairs&&Math.hypot(L.stairs.x-h.x,L.stairs.z-h.z)<1.2){const q=[L.d,L.z,1];return G.enter(...q)}
  for(const o of[...L.drops])if((o.or||o.pot)&&Math.hypot(o.x-h.x,o.z-h.z)<2){if(o.pot){if(c[o.pot]>=16)continue;c[o.pot]++}else{c.or+=o.or;G.text(o.x,1,o.z,'+'+o.or+' or','#ffd060',.85);sfx('or')}L.drops.splice(L.drops.indexOf(o),1)}
 }
 h.a.root.position.set(h.x,0,h.z);const ta=Math.atan2(h.fx,h.fz);let da=((ta-h.a.root.rotation.y+Math.PI)%(6.2832)+6.2832)%6.2832-Math.PI;h.a.root.rotation.y+=da*Math.min(1,dt*16);h.a.mats[0].emissive.setRGB(h.fl>0?.35:0,h.psn>0?.12:0,h.inv>.05?.06:0);W.anim(h.a,dt,mv,G.t);if(h.psn>0&&Math.random()<.2)W.p(h.x+rnd(-.3,.3),1,h.z+rnd(-.3,.3),0,1,0,.6,.35,...COL.poison,0,.4);
 G.flowT-=dt;if(G.flowT<=0&&L!==G.camp){G.flowT=.28;L.flow=W.flow(L,Math.floor(h.x/CS),Math.floor(h.z/CS),24)}
 for(const n of L.npcs)if(n.a)W.anim(n.a,dt,0,G.t);
 if(L.moving)L.moving=L.moving.filter(o=>{o.t=Math.min(1,o.t+dt*1.5);const e=o.t*o.t*(3-2*o.t),q=o.m.lid;q.position.set(e*.84,.62-.24*e*e,0);q.rotation.z=-.62*e*e;return o.t<1});
 G.mobs(L,dt);G.shadow(L,dt);G.merc(L,dt);if(G.fall)G.fall=G.fall.filter(f=>{W.anim(f.a,dt,0,G.t);f.t-=dt;if(f.t<=0){W.scene.remove(f.a.root);W.kill(f.a)}return f.t>0});
 if(G.bf){G.bf.t-=dt;if(Math.random()<dt*14){const q=ALTARS[G.bf.k].c;W.p(h.x+rnd(-.4,.4),.1,h.z+rnd(-.4,.4),0,rnd(.8,1.8),0,.8,.22,[(q>>16)/255,(q>>8&255)/255,(q&255)/255],[.1,.05,.1],0,.6)}if(G.bf.t<=0){G.bf=null;G.calc();UI.log('Le pouvoir de l’autel s’éteint.')}}
 for(const o of L.objs)if(o.q&&!o.done&&Math.hypot(o.x-h.x,o.z-h.z)<20){o.q.rotation.y+=dt*1.6;o.q.position.y=1.55+Math.sin(G.t*2)*.07;W.light(o.x,1.8,o.z,o.c,1.8,8);if(Math.random()<dt*8)W.p(o.x+rnd(-.3,.3),1.2,o.z+rnd(-.3,.3),0,.9,0,.9,.2,[o.c.r,o.c.g,o.c.b],[o.c.r*.3,o.c.g*.3,o.c.b*.3],0,.7)}
 W.hurtFx=Math.max(0,W.hurtFx-dt*2.2);W.hpFx=lerp(W.hpFx,G.mode==='jeu'?clamp(1-h.hp/d.hp/.35,0,1):0,1-Math.pow(.05,dt));
 for(let i=L.traps.length-1;i>=0;i--){const t=L.traps[i];t.l-=dt;t.cd-=dt;t.m.children[1].rotation.y+=dt*3;W.light(t.x,1.1,t.z,lcol('foudre'),1.1,6);if(t.cd<=0){const m=G.near(9.5,t.x,t.z,q=>!W.los(L,t.x,t.z,q.x,q.z));if(m){t.cd=.62/d.cast;G.zap(t.x,1.05,t.z,m.x,m.z,()=>G.dmg('foudre','foudre'))}else t.cd=.15}if(t.l<=0){L.group.remove(t.m);L.traps.splice(i,1)}}
 for(let i=L.shots.length-1;i>=0;i--){const s=L.shots[i];s.l-=dt;const v=s.v*dt;s.x+=s.dx*v;s.z+=s.dz*v;let end=s.l<=0||!L.at(Math.floor(s.x/CS),Math.floor(s.z/CS));
  if(s.wave){G.smash(s.x,s.z,.6);for(let k=0;k<(W.quality>2?4:W.quality?2:1);k++)W.flame(s.x,s.z,1.25);if(Math.random()<dt*7)L.zones.push({x:s.x,z:s.z,r:.9,delay:0,dur:1.3,dps:s.d*.35,el:'feu',mine:1});W.light(s.x,1,s.z,lcol('feu'),1.6,8);for(const m of L.mobs)if(!m.dead&&!s.hit.has(m)&&Math.hypot(m.x-s.x,m.z-s.z)<.8+m.r){s.hit.add(m);G.hurt(m,s.d,'feu')}}
  else{W.p(s.x,1,s.z,0,0,0,.22,s.el==='phys'?.22:.55,...COL[s.el],0,.8);W.p(s.x,1,s.z,0,0,0,.06,s.el==='phys'?.3:.5,[1,1,1],COL[s.el][0],0,1);if(Math.hypot(h.x-s.x,h.z-s.z)<.62){if(!(h.inv>0)){G.pain(s.d,s.el);W.burst(s.x,1,s.z,s.el,6,3,.3);end=true}}}
  if(end)L.shots.splice(i,1)}
 for(let i=L.zones.length-1;i>=0;i--){const o=L.zones[i];if(o.delay>0){o.delay-=dt;if(o.met&&o.delay<.45)for(let k=0;k<2;k++)W.p(o.x+o.delay*4,o.delay*18,o.z-o.delay*2,0,0,0,.3,1.3,...COL.feu,0,.8);if(o.delay<=0){if(o.dmg){if(Math.hypot(h.x-o.x,h.z-o.z)<o.r)G.pain(o.dmg,o.el);if(o.beam){W.bolt(...[o.beam[0],1.6,o.beam[1],o.x,.6,o.z],.09,[.7,.8,1],.35);W.bolt(...[o.beam[0],1.6,o.beam[1],o.x,.6,o.z],.05,[.7,.8,1],.3);W.shake=.5;sfx('eclair')}W.burst(o.x,.3,o.z,o.el,o.quiet?6:22,6,.6);if(!o.quiet){W.shake=Math.max(W.shake,.3);sfx('boum');W.light(o.x,1,o.z,lcol(o.el),3,8)}}if(!o.dur){L.zones.splice(i,1)}else if(!o.mine)G.ring(o.x,o.z,o.r,o.el,o.dur,false)}continue}
  o.dur-=dt;if(Math.random()<dt*(o.mine?16:11)*o.r)W.flame(o.x+rnd(-o.r,o.r)*.7,o.z+rnd(-o.r,o.r)*.7,.75,o.el);if(o.mine){o.tk=(o.tk||0)-dt;if(o.tk<=0){o.tk=.3;for(const m of L.mobs)if(!m.dead&&!(m.bt>G.t)&&Math.hypot(m.x-o.x,m.z-o.z)<o.r+m.r){m.bt=G.t+.28;/* une seule brûlure à la fois */G.hurt(m,o.dps*.3*rnd(.9,1.1),'feu',{dot:1})}}}else{o.tk=(o.tk||0)-dt;if(o.tk<=0&&Math.hypot(h.x-o.x,h.z-o.z)<o.r){o.tk=.4;G.pain(o.dps*.4,o.el)}}if(o.dur<=0)L.zones.splice(i,1)}
 for(let i=G.rings.length-1;i>=0;i--){const r=G.rings[i];r.l-=dt;const q=clamp(1-r.l/r.d,0,1);r.m.scale.setScalar(r.r*2*(r.grow?.3+q*.8:1));r.m.material.opacity=r.grow?1-q:.35+q*.55;if(r.l<=0||!r.m.visible){r.m.visible=false;G.rings.splice(i,1)}}
 for(const o of L.drops)if(o.beam&&Math.hypot(o.x-h.x,o.z-h.z)<18){if(Math.random()<dt*14)W.p(o.x+rnd(-.12,.12),.1,o.z+rnd(-.12,.12),0,rnd(1.5,3.5),0,1,.28,o.beam,o.beam,-.5,.7)}
 for(let i=G.tx.length-1;i>=0;i--){const t=G.tx[i];t.l-=dt;t.y+=dt*1.5;if(t.l<=0)G.tx.splice(i,1)}
 if(L.wp&&(L.wp.on||L===G.camp)){if(L===G.camp&&!L.wp.on)G.lightWp(L);L.wp.q.rotation.y+=dt*.25;const a=rnd(6.28);if(Math.random()<dt*22)W.p(L.wp.x+Math.cos(a)*1.1,.15,L.wp.z+Math.sin(a)*1.1,0,rnd(.6,1.6),0,1,.26,...COL.foudre,-.3,.6);W.light(L.wp.x,.9,L.wp.z,lcol('foudre'),1.3,7)}
 for(const p of L.npcs)if(p.fx||p.k==='portail'){const K=COL[p.fx||'ombre'];for(let i=0;i<2;i++){const a=rnd(6.28);W.p(p.x+Math.cos(a)*.95,1.45+Math.sin(a)*1.25,p.z,-Math.cos(a)*.5,-Math.sin(a)*.5,0,.8,.45,p.fx?K[0]:[.45,.55,1],p.fx?K[1]:[.25,.1,.8],0,.55)}if(p.fx)W.p(p.x+rnd(-.5,.5),rnd(.5,2.3),p.z,0,.2,0,.5,1.1,K[1],K[1],0,.35);W.light(p.x,1.6,p.z,lcol(p.fx||'ombre'),2,8)}
 if(d.s.sk>=3&&Math.random()<.15)W.p(h.x+rnd(-.4,.4),.1,h.z+rnd(-.4,.4),0,1.2,0,.9,.2,...COL.or,0,.6)};
G.goTo=(x,z)=>{const L=G.L,h=G.h;let cx=Math.floor(x/CS),cy=Math.floor(z/CS);if(L.at(cx,cy)!==1){/* au bord d’un mur : on vise la case libre la plus proche */let b=9,a;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(L.at(cx+i,cy+j)===1){const X=(cx+i+.5)*CS,Z=(cy+j+.5)*CS,d=Math.hypot(X-x,Z-z)+.05*Math.hypot(X-h.x,Z-h.z);if(d<b){b=d;a=[cx+i,cy+j,X,Z]}}if(b===9)return;[cx,cy,x,z]=a}G.h.path={f:W.flow(L,cx,cy),x,z}};
G.follow=(h,L)=>{const p=h.path;if(!p)return[0,0];const D=Math.hypot(p.x-h.x,p.z-h.z);if(D<.3){h.path=null;return[0,0]}if(!(p.ck>G.t)){/* coincée : elle se dégage d’un côté, puis de l’autre, avant de renoncer */if(p.ck&&Math.hypot(h.x-p.cx,h.z-p.cz)<.6){if((p.es=(p.es||0)+1)>4){h.path=null;return[0,0]}p.dg=G.t+.35}p.ck=G.t+.8;p.cx=h.x;p.cz=h.z}if(p.dg>G.t){const a=Math.atan2(p.z-h.z,p.x-h.x)+[0,1.4,-1.4,2.5,-2.5][p.es];return[Math.cos(a),Math.sin(a)]}if(D<14&&W.clear(L,h.x,h.z,p.x,p.z)&&W.clear(L,h.x+.35,h.z-.35,p.x+.3,p.z-.3)&&W.clear(L,h.x-.35,h.z+.35,p.x-.3,p.z+.3))return[(p.x-h.x)/D,(p.z-h.z)/D];if(Math.floor(h.x/CS)===Math.floor(p.x/CS)&&Math.floor(h.z/CS)===Math.floor(p.z/CS))return[(p.x-h.x)/D,(p.z-h.z)/D];return G.down(L,p.f,h)};
G.down=(L,f,o)=>{const N=L.N,cx=Math.floor(o.x/CS),cy=Math.floor(o.z/CS),i=cy*N+cx;let b=f[i],X=0,Y=0;for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const j=i+e*N+a;if(a&&e&&(L.g[i+a]!==1||L.g[i+e*N]!==1))continue;const v=f[j]+(a&&e?.4:0);if(a&&e&&(L.blk[i+a]||L.blk[i+e*N]))continue;if(L.g[j]===1&&v<b){b=v;X=a;Y=e}}if(!X&&!Y)return[0,0];const x=(cx+X+.5)*CS-o.x,z=(cy+Y+.5)*CS-o.z,l=Math.hypot(x,z)||1;return[x/l,z/l]};
G.shadow=(L,dt)=>{const s=G.sh;if(!s)return;s.l-=dt;s.cd-=dt;const h=G.h,m=G.near(9,s.x,s.z,q=>!W.los(L,s.x,s.z,q.x,q.z));let tx=h.x-1.2,tz=h.z+1.2,st=1;if(m){tx=m.x;tz=m.z;st=1.7+m.r}const x=tx-s.x,z=tz-s.z,D=Math.hypot(x,z)||1;let mv=0;if(D>18){s.x=h.x;s.z=h.z}else if(D>st){mv=6.5;W.move(L,s,x/D*mv*dt,z/D*mv*dt)}else if(m&&s.cd<=0){s.cd=.42;s.a.atk=1;G.hurt(m,G.dmg('griffe')*skPc('double')/skPc('griffe'),'phys')}s.a.root.position.set(s.x,0,s.z);if(D>.4)s.a.root.rotation.y=Math.atan2(x,z);W.anim(s.a,dt,mv,G.t);if(Math.random()<.3)W.p(s.x+rnd(-.3,.3),rnd(.2,1.6),s.z+rnd(-.3,.3),0,.4,0,.6,.5,...COL.ombre,0,.3);if(s.l<=0){W.burst(s.x,1,s.z,'ombre',30,3,.7);W.scene.remove(s.a.root);W.kill(s.a);G.sh=null}};
G.mobs=(L,dt)=>{const h=G.h,live=G.mode==='jeu';for(let i=L.mobs.length-1;i>=0;i--){const m=L.mobs[i],a=m.a;let dx=h.x-m.x,dz=h.z-m.z,D=Math.hypot(dx,dz)||.01;
  if(m.dead){m.dt+=dt;if(m.vy!==undefined&&m.dt<1.4){const v=Math.max(0,1-m.dt*1.6);W.move(L,m,m.vx*v*dt,m.vz*v*dt,.25);m.vy-=14*dt;const y=Math.max(0,a.root.position.y+m.vy*dt);a.root.position.set(m.x,y,m.z)}if(D<24)W.anim(a,dt,0,G.t);if(m.dt>14||m.used){L.group.remove(a.root);W.kill(a);L.mobs.splice(i,1)}else if(m.dt>11)a.root.position.y-=dt*.25;continue}
  const vis=D<24;a.root.visible=vis;if(!vis)continue;if(m.psn>0){m.psn-=dt;m.ptk=(m.ptk||0)-dt;if(m.ptk<=0){m.ptk=.5;G.hurt(m,m.pd*.5,'poison',{dot:1});if(m.dead)continue}if(Math.random()<.1)W.p(m.x,1,m.z,0,1,0,.5,.35,...COL.poison,0,.4)}
  m.fl=Math.max(0,m.fl-dt);const f=m.fl>0?(m.boss?.03:.075):0;a.mats[0].emissive.setRGB(f,f*.9+(m.psn>0?.08:0),f*.8);if(a.f?.ghost&&!f)a.mats[0].emissive.set(0x204858);if(m.glow&&Math.random()<.35)W.p(m.x+rnd(-.4,.4),rnd(.1,1.8),m.z+rnd(-.4,.4),0,.8,0,.5,.35,...COL[m.glow],0,.45);
  let mv=0,tx=dx,tz=dz,TD=D,foe=h;for(const s of[G.sh,G.mc])if(s&&(!m.boss||s.merc)){const q=Math.hypot(s.x-m.x,s.z-m.z);if(q<TD&&q<7){foe=s;tx=s.x-m.x;tz=s.z-m.z;TD=q||.01}}
  if(!m.st){if(live&&D<(m.boss?13:10.5)&&W.los(L,m.x,m.z,h.x,h.z)){m.st=1;if(m.boss){UI.banner(m.n,m.b.t);sfx('boss')}for(const o of L.mobs)if(!o.st&&!o.boss&&Math.hypot(o.x-m.x,o.z-m.z)<5)o.st=1}}
  else if(live){m.cd-=dt;m.wait=(m.wait||0)-dt;if(m.stag>0){m.stag-=dt}else if(m.dash&&m.wait<=0){m.dash.t-=dt;mv=20;W.move(L,m,m.dash.x*24*dt,m.dash.z*24*dt,.5);if(m.dash.t<=0)m.dash=null}else if(m.wait<=0){
    if(m.mv){for(const q of m.mv){q.cd-=dt;if(q.cd<=0&&!(m.busy>G.t)){if(G.move(m,q)!==false){q.cd=q.T*(m.hp<m.mx*.4?.7:1);m.busy=G.t+1.1}else q.cd=.6;break}}}
    const see=TD<14&&W.los(L,m.x,m.z,m.x+tx,m.z+tz),rng=m.b.shot;
    if(TD<m.R+.35&&see&&!(rng&&TD<1.5&&!m.boss)){if(m.cd<=0){m.cd=rnd(1.1,1.6)*(m.aff.includes('rapide')?.65:1);a.atkT=.45;a.atk=1;if(rng){a.cast=1;m.pend={t:.22,f:()=>G.shoot(L,m.x,m.z,(h.x-m.x)/(Math.hypot(h.x-m.x,h.z-m.z)||1),(h.z-m.z)/(Math.hypot(h.x-m.x,h.z-m.z)||1),rng==='phys'?12:8.5,m.d,rng,1)}}else m.pend={t:.24,f:()=>{if(foe.merc){if(Math.hypot(foe.x-m.x,foe.z-m.z)<m.R+1){foe.hp-=m.d*.55;foe.a.hit=1;W.blood(foe.x,1.1,foe.z,3)}}else if(foe===h&&Math.hypot(h.x-m.x,h.z-m.z)<m.R+.9){G.pain(m.d,m.el||'phys',m);if(m.aff.includes('vampire'))m.hp=Math.min(m.mx,m.hp+m.mx*.06)}}}}
     if(m.b.rez&&Math.random()<dt*.25){const q=L.mobs.find(o=>o.dead&&!o.used&&!o.boss&&!o.el1&&!o.sum&&o.b.f==='os'&&o.dt>1&&Math.hypot(o.x-m.x,o.z-m.z)<8);if(q){q.used=1;const n=G.spawn('os',L,q.x,q.z,{hp:.6,xp:.1});n.st=1;n.sum=1;W.burst(q.x,.4,q.z,'poison',16,3,.5);a.cast=1}}}
    else{let x,z;if(see&&(TD<2.5||W.clear(L,m.x,m.z,m.x+tx,m.z+tz))){x=tx/TD;z=tz/TD}else if(L.flow)[x,z]=G.down(L,L.flow,m);else x=z=0;for(const o of L.mobs)if(o!==m&&!o.dead){const ex=m.x-o.x,ez=m.z-o.z,e=Math.hypot(ex,ez),k=m.r+o.r+.15;if(e<k&&e>.001){x+=ex/e*(k-e)*2.2;z+=ez/e*(k-e)*2.2}}const l=Math.hypot(x,z);if(l>.05){mv=m.v*(m.boss&&m.hp<m.mx*.4?1.2:1);W.move(L,m,x/Math.max(1,l)*mv*dt,z/Math.max(1,l)*mv*dt,Math.min(.6,m.r));tx=x;tz=z}}}
   if(m.pend){m.pend.t-=dt;if(m.pend.t<=0){const p=m.pend;m.pend=null;p.f()}}
   const ta=Math.atan2(tx,tz),r=a.root.rotation,da=((ta-r.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;r.y+=da*Math.min(1,dt*9)}
  a.root.position.x=m.x;a.root.position.z=m.z;W.anim(a,dt,mv/Math.sqrt(m.s),G.t)}};
