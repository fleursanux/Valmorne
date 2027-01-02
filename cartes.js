/* VALMORNE — les cartes ne changent plus, et l'on peut revenir sur ses pas.
   c.gr['d_z_f'] : graine de la carte (même dessin à chaque visite) ; c.vus : ce qui a été exploré (20 dernières cartes).
   Les derniers lieux quittés restent en mémoire (G.gar), avec leurs monstres morts, leurs coffres et leur butin au sol. */
'use strict';
G.gar=[];
{const MAX=TEL?2:5,cle=(d,z,f)=>d+'_'+z+'_'+f,vrai=Math.random;
 const graine=(s,f)=>{let a=s>>>0;HASF=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{HASF=vrai}};
 /* le dessin et les objets d'une carte suivent sa graine ; les monstres, eux, changent */
 /* ce qui n'est fabriqué qu'une fois (matières, taches, pièces) ne doit pas compter dans la suite */
 const hors=(O,k)=>{const f=O[k];if(typeof f==='function')O[k]=function(...a){const h=HASF;HASF=vrai;try{return f.apply(this,a)}finally{HASF=h}}};for(const k of['model','dmat','bmat','matSeul','herbeMat','tacMat','fresque','envi','feuMat','matiere'])hors(W,k);if(typeof PROPS!=='undefined')for(const k in PROPS)hors(PROPS,k);
 let gr=0;let essai=0;const B0=W.build;W.build=(th,o)=>gr?graine(gr+101*essai++,()=>B0(th,o)):B0(th,o);const L0=W.level;W.level=(th,o)=>{essai=0;return gr?graine(gr,()=>L0(th,o)):L0(th,o)};const P0=G.peuple;G.peuple=(L,Z)=>gr?graine(gr+77,()=>P0(L,Z)):P0(L,Z);
 /* carte explorée : un bit par case */
 const code=L=>{const n=Math.ceil(L.seen.length/8),b=new Uint8Array(n);let k=0;for(let i=0;i<L.seen.length;i++)if(L.seen[i]){b[i>>3]|=1<<(i&7);k++}let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(b[i]);return k>40?L.N+':'+btoa(s):null};
 const note=L=>{const c=G.c;if(!c||!L||L.ch||L.uber||L.cave||L.pers!==c)return;const k=cle(L.d,L.z,L.f);if(L.f===1){/* un roi blessé le reste, même si le jeu est fermé */const m=L.mobs.find(m=>m.boss),R=c.bl||(c.bl={});if(m&&!m.dead&&m.hp<m.mx)R[k]=[Math.round(m.hp/m.mx*1000)/1000,m.phi||0];else delete R[k]}const s=code(L);if(!s)return;const V=c.vus||(c.vus={});delete V[k];V[k]=s;const K=Object.keys(V);while(K.length>20)delete V[K.shift()]};
 const lire=L=>{const s=(G.c.vus||{})[cle(L.d,L.z,L.f)];if(!s)return;const i=s.indexOf(':');if(+s.slice(0,i)!==L.N)return;try{const b=atob(s.slice(i+1));for(let j=0;j<L.seen.length;j++)if(b.charCodeAt(j>>3)>>(j&7)&1)L.seen[j]=1}catch(e){}};
 const S0=G.save;G.save=()=>{if(G.run&&G.mode==='jeu')note(G.run);return S0()};
 const vide=()=>{for(const L of G.gar.splice(0))G.jetteCarte(L)};
 /* quitter un lieu : on le garde de côté au lieu de l'effacer */
 const D0=G.dropRun;G.dropRun=()=>{let r=G.run;if(!r)return;if(r.parent){const P=r.parent;P.arr=r.retour;G.jetteCarte(r);G.run=r=P;if(W.cur===P){W.scene.remove(P.group);W.cur=null}}if(r.ch||r.uber||!G.c||r.pers!==G.c)return D0();note(r);if(W.cur===r){W.scene.remove(r.group);W.cur=null}r.tp=null;r.npcs=r.npcs.filter(n=>n.k!=='tp');r.shots.length=0;r.zones=r.zones.filter(z=>!z.mine&&!z.dps);G.c.tpo=0;r.quit=performance.now();G.run=null;G.gar=G.gar.filter(q=>q!==r);G.gar.push(r);while(G.gar.length>MAX)G.jetteCarte(G.gar.shift());G.campTp()};
 const T0=UI.title;UI.title=()=>{const r=T0();vide();return r};
 const DE=G.die;G.die=()=>{const L=G.L,h=G.h;DE();const c=G.c,P=L.parent||L;if(c.dep&&c.dep.d===P.d&&c.dep.z===P.z&&c.dep.f===P.f&&c.per){const q=L.parent?L.retour:h;c.dep.x=q.x;c.dep.y=q.z}for(const m of L.mobs){m.st=0;m.pend=m.dash=null;if(m.boss)m.dur=0}};
 /* une place libre à côté d'un point */
 const libre=(L,x,z,r=1.9)=>{for(const q of[r,r+.7,r+1.5])for(let i=0;i<12;i++){const a=1.5708+(i%2?-1:1)*Math.ceil(i/2)*.52,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(W.walk(L,X+.35,Z)&&W.walk(L,X-.35,Z)&&W.walk(L,X,Z+.35)&&W.walk(L,X,Z-.35)&&W.clear(L,x,z,X,Z))return{x:X,z:Z}}return{x,z}};
 /* d'où l'on vient quand on suit le chemin normal */
 const avant=(d,z,f)=>{if(f===1)return[d,z,0];for(const i in ZONES)if(ZONES[i].annexe===z)return[d,+i,0];for(const i in ZONES)if(+i>5&&ZONES[i].vers===z&&!ZONES[i].cote&&CHAINE[ACTEZ[z]].includes(+i))return[d,+i,0];return null};
 const nom=t=>t?(t[1]<5?ZONES[t[1]].e[t[2]]:ZONES[t[1]].n):'';
 const retour=(L,de)=>{let n=L.npcs.find(n=>n.k==='retour');const t=de||(n?n.to:avant(L.d,L.z,L.f));if(!n){const s=L.start,cx=s.cx*CS+1,cz=s.cy*CS+1;let p=null;for(let i=0;i<24&&!p;i++){const q=G.place(L,s,i<16?1.1:.7);if(q&&Math.hypot(q[0]-cx,q[1]-cz)>1.7&&Math.hypot(q[0]-cx,q[1]-cz)<9)p=q}if(!p){const q=libre(L,cx,cz,2);p=[q.x,q.z]}n={x:p[0],z:p[1],k:'retour',o:1,fx:'foudre'};L.npcs.push(n)}n.to=t;n.n=t?(L.f===1?'Remonter : ':'Revenir : ')+nom(t):'Revenir : '+VILLES[ACTEZ[L.z]].n};
 /* où l'on arrive, selon le côté par lequel on entre */
 const arrivee=(L,de,wp)=>{if(wp&&L.wp)return libre(L,L.wp.x,L.wp.z,1.7);if(de){if(L.f===0&&de[2]===1&&de[1]===L.z&&L.stairs){L.stairs.t=-3;return libre(L,L.stairs.x,L.stairs.z,2.2)}const n=L.npcs.find(n=>n.k==='suite'&&n.to[1]===de[1]);if(n)return libre(L,n.x,n.z+.6,1.7)}return null};
 const pose=(L,p)=>{const h=G.h;h.x=p.x;h.z=p.z;h.path=null;h.a.root.position.set(p.x,0,p.z);W.look.set(p.x,.7,p.z);if(G.mc){G.mc.x=p.x+.8;G.mc.z=p.z+.8}};
 const E0=G.enter;G.enter=(d,z,f,wp,ch)=>{f=f||0;const c=G.c,V=G.L===G.camp||G.mode==='mort'||!G.L?null:G.L.parent||G.L,ok=V&&!V.ch&&!V.uber&&V.d===d,de=ok&&!wp?[V.d,V.z,V.f]:null;if(ch||z===5)return E0(d,z,f,wp,ch);
  G.dropRun();let L=G.gar.find(q=>q.d===d&&q.z===z&&q.f===f&&q.pers===c);
  /* un lieu vidé se repeuple quand on y revient de la ville : tout de suite si son roi est mort, au bout de cinq minutes sinon. Sa carte reste la même. */
  if(L&&!de){const M=L.mobs.filter(m=>!m.sum),v=M.filter(m=>m.dead).length/(M.length||1);if(f===1&&L.mobs.some(m=>m.boss&&m.dead)||v>.8&&performance.now()-L.quit>3e5){G.gar=G.gar.filter(q=>q!==L);G.jetteCarte(L);L=null}}
  /* on arrive par l'avant : le lieu quitté mène ici */
  const mene=de&&(f===1&&V.z===z||ZONES[V.z]&&(ZONES[V.z].vers===z||ZONES[V.z].annexe===z));
  if(L){G.gar=G.gar.filter(q=>q!==L);G.run=L;for(const n of L.npcs)if(n.k==='suite'&&n.lib===false)n.lib=n.to[1]>5||c.prog>=n.to[0]*5+n.to[1];L.npcs=L.npcs.filter(n=>n.k!=='depouille');if(mene)retour(L,de);const n=L.npcs.find(n=>n.k==='retour'),p=arrivee(L,mene?null:de,wp)||(n?libre(L,n.x,n.z):{x:L.start.cx*CS+1,z:L.start.cy*CS+1});for(const m of L.mobs)if(!m.dead&&Math.hypot(m.x-p.x,m.z-p.z)>7)m.st=0;G.resume(p);G.mode='jeu';G.palier(L);UI.banner(L.name,(L.sub?L.sub+', ':'')+DIFF[d]);(c.vz||(c.vz={}))[d+'_'+z]=1;S0();return}
  const G1=c.gr||(c.gr={}),k=cle(d,z,f);gr=G1[k]||(G1[k]=1+Math.floor(vrai()*2e9));try{E0(d,z,f,wp,ch)}finally{gr=0}
  L=G.L;L.pers=c;lire(L);{const b=(c.bl||{})[k],m=b&&L.mobs.find(m=>m.boss);if(m){m.hp=Math.max(1,m.mx*b[0]);m.phi=b[1]}}graine(G1[k]+5,()=>retour(L,mene?de:null));const p=!mene&&de?arrivee(L,de,0):null;if(p){pose(L,p);G.h.inv=1.5}S0()};
 const U0=UI.use;UI.use=n=>{if(n.k!=='retour')return U0(n);if(G.reste(n))return;UI.close();if(n.to){sfx('porte');return G.enter(...n.to,0)}G.c.vi=ACTEZ[G.L.z];G.goCamp();G.dropRun()};
 /* la dépouille est là où l'on est tombée */
 const A0=G.palier;G.palier=L=>{A0(L);const D=G.c&&G.c.dep,n=L.npcs.find(n=>n.k==='depouille');if(D&&n&&D.x!==undefined&&W.walk(L,D.x,D.y)){n.x=D.x;n.z=D.y;L.prop('cadavre',D.x,D.y,0)}}}
