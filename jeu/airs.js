/* VALMORNE — musiques longues (Suno) : une liste de morceaux par lieu, joués en entier l'un après l'autre, avec un court fondu */
'use strict';
{/* pour ajouter un lieu : [fichiers sans .mp3] et, si besoin, une règle dans ou() */
 const AIRS={menu:['air_menu-1','air_menu-2'],'acte1-ville':['air_acte1-ville-1','air_acte1-ville-2'],'acte1-01':['air_acte1-01'],'acte1-09':['air_acte1-09'],'acte1-boss':['air_acte1-boss'],'acte2-ville':['air_acte2-ville'],'acte2-01':['air_acte2-01'],'acte2-09':['air_acte2-09'],'acte2-boss':['air_acte2-boss'],'acte3-ville':['air_acte3-ville'],'acte3-01':['air_acte3-01'],'acte3-09':['air_acte3-09'],'acte3-boss':['air_acte3-boss'],'acte4-ville':['air_acte4-ville'],'acte4-01':['air_acte4-01'],'acte4-09':['air_acte4-09'],'acte4-boss':['air_acte4-boss'],'acte5-ville':['air_acte5-ville'],'acte5-01':['air_acte5-01'],'acte5-09':['air_acte5-09'],'acte5-boss':['air_acte5-boss']},VOL={menu:.62,boss:.62,ville:.55,niveau:.55},FON=3;
 const vol=k=>VOL[k]||VOL[(k.match(/boss|ville/)||['niveau'])[0]]||.55;
 /* lieu exact ; sans morceau à lui, un niveau prend celui de son acte qui lui ressemble (dehors : 01, souterrain : 09), sinon l'ancienne musique */
 const ou=()=>{if(G.mode==='title')return'menu';const L=G.L;if(!L)return null;const ok=(...l)=>l.find(k=>AIRS[k])||null;if(L===G.camp)return ok('acte'+((L.vi||0)+1)+'-ville');if(L.uber)return ok('trone');const a=CHAINE.findIndex(c=>c.includes(L.z));if(a<0)return null;const n='acte'+(a+1)+'-';if(L.mobs.some(m=>m.boss&&m.st&&!m.dead))return ok(n+'boss');return ok(n+'0'+(CHAINE[a].indexOf(L.z)+1),n+(L.ext?'01':'09'))};
 const E=[],URLS={},rang={},pos={};let act=0,cle=null,dem=0,occ=0,attente=0;
 const V=()=>G.S&&G.S.o.son&&G.S.o.mus!==0;
 const fab=()=>{const X=A.x;if(!X||E.length)return;for(let i=0;i<2;i++){const e=new Audio(),g=X.createGain();e.preload='auto';g.gain.value=0;X.createMediaElementSource(e).connect(g);g.connect(A.o);E.push({e,g:g.gain})}};
 const adr=async f=>{const l=Object.keys(URLS);/* on ne garde que les derniers morceaux en mémoire */if(!URLS[f]&&l.length>6){const v=l.find(x=>!E.some(o=>o.e.src===URLS[x]));if(v){URL.revokeObjectURL(URLS[v]);delete URLS[v]}}return URLS[f]||(URLS[f]=await fetch(f+'.mp3').then(r=>{if(!r.ok)throw Error(f);return r.blob()}).then(b=>URL.createObjectURL(b)))};
 const monte=(o,v,t)=>{const n=A.x.currentTime;o.g.cancelScheduledValues(n);o.g.setTargetAtTime(v,n,t/3)};
 const coupe=(o,t)=>{if(!o||o.fin)return;monte(o,0,t);o.fin=setTimeout(()=>{o.fin=0;try{o.e.pause()}catch(e){}},t*1400)};
 const joue=async k=>{if(occ)return;occ=1;const L=AIRS[k],P=!dem&&pos[k],i=(P?P.i:rang[k]||0)%L.length;pos[k]=null;try{const u=await adr(L[i]);if(cle!==k){occ=0;return}const a=E[act],o=E[act^=1];if(o.fin){clearTimeout(o.fin);o.fin=0}o.e.src=u;if(P)o.e.currentTime=P.t;await o.e.play();if(cle!==k){coupe(o,.6);occ=0;return}rang[k]=i+1;monte(o,vol(k)*A.vo('mus'),dem?FON:1.2);if(dem)coupe(a,FON);dem=1;/* le suivant est chargé d'avance */adr(L[(i+1)%L.length]).catch(()=>{})}catch(e){attente=performance.now()+(e.name==='NotAllowedError'?400:6000)}occ=0};
 A.air=()=>cle&&(dem||performance.now()>attente)?cle:null;A.airInfo=()=>({cle,rang:{...rang},E,act});
 const tour=()=>{if(!A.x||typeof G==='undefined'||!G.S)return;const k=V()&&!document.hidden?ou():null;if(k&&A.x.state!=='running'){A.x.resume&&A.x.resume();return}fab();
  if(k!==cle){if(cle&&E.length){/* on reprendra où l'on s'est arrêté */const e=E[act].e;if(dem&&!/menu|boss|trone/.test(cle)&&e.duration-e.currentTime>25)pos[cle]={i:rang[cle]-1,t:e.currentTime};for(const o of E)coupe(o,k&&/boss/.test(k)?1:k?FON:1.4)};cle=k;dem=0;attente=0}
  if(G.mode==='title'&&A.musiq){/* à l'accueil, la musique du jeu se tait */if(A.amb)A.amb.gain.value=0;A.musiq()}
  if(!k)return;const o=E[act];if(!dem){if(performance.now()>attente)joue(k);return}if(!occ&&performance.now()>attente&&(o.e.ended||o.e.duration&&o.e.duration-o.e.currentTime<FON))joue(k)};
 setInterval(tour,300);
 const R0=A.reglage;A.reglage=()=>{R0();if(cle&&dem&&E[act]&&!E[act].fin)monte(E[act],vol(cle)*A.vo('mus'),.2)};
 /* le navigateur attend un geste avant tout son ; l'application, non */
 for(const t of['pointerdown','keydown','touchend'])addEventListener(t,()=>{if(typeof G!=='undefined'&&G.mode==='title'&&G.S&&G.S.o.son){A.start();setTimeout(tour,30)}},true);
 if(/ Valmorne\//.test(navigator.userAgent))setTimeout(()=>{try{G.S&&G.S.o.son&&A.start()}catch(e){}},1200)}
