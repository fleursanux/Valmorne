/* VALMORNE — musiques longues (Suno) : une liste de morceaux par lieu, joués en entier l'un après l'autre, avec un court fondu */
'use strict';
{/* pour ajouter un lieu : [fichiers sans .mp3] et, si besoin, une règle dans ou() */
 const AIRS={menu:['air_menu-1','air_menu-2']},VOL={menu:.62},FON=3;
 const ou=()=>G.mode==='title'?'menu':null;
 const E=[],URLS={},rang={};let act=0,cle=null,dem=0,occ=0,attente=0;
 const V=()=>G.S&&G.S.o.son&&G.S.o.mus!==0;
 const fab=()=>{const X=A.x;if(!X||E.length)return;for(let i=0;i<2;i++){const e=new Audio(),g=X.createGain();e.preload='auto';g.gain.value=0;X.createMediaElementSource(e).connect(g);g.connect(A.o);E.push({e,g:g.gain})}};
 const adr=async f=>URLS[f]||(URLS[f]=await fetch(f+'.mp3').then(r=>{if(!r.ok)throw Error(f);return r.blob()}).then(b=>URL.createObjectURL(b)));
 const monte=(o,v,t)=>{const n=A.x.currentTime;o.g.cancelScheduledValues(n);o.g.setTargetAtTime(v,n,t/3)};
 const coupe=(o,t)=>{if(!o||o.fin)return;monte(o,0,t);o.fin=setTimeout(()=>{o.fin=0;try{o.e.pause()}catch(e){}},t*1400)};
 const joue=async k=>{if(occ)return;occ=1;const L=AIRS[k],i=(rang[k]||0)%L.length;try{const u=await adr(L[i]);if(cle!==k){occ=0;return}const a=E[act],o=E[act^=1];if(o.fin){clearTimeout(o.fin);o.fin=0}o.e.src=u;await o.e.play();if(cle!==k){coupe(o,.6);occ=0;return}rang[k]=i+1;monte(o,(VOL[k]||.5)*A.vo('mus'),dem?FON:1.2);if(dem)coupe(a,FON);dem=1;/* le suivant est chargé d'avance */adr(L[(i+1)%L.length]).catch(()=>{})}catch(e){attente=performance.now()+(e.name==='NotAllowedError'?400:6000)}occ=0};
 A.air=()=>cle&&dem?cle:null;A.airInfo=()=>({cle,rang:{...rang},E,act});
 const tour=()=>{if(!A.x||typeof G==='undefined'||!G.S)return;const k=V()&&!document.hidden?ou():null;if(k&&A.x.state!=='running'){A.x.resume&&A.x.resume();return}fab();
  if(k!==cle){if(cle&&E.length)for(const o of E)coupe(o,k?FON:1.4);cle=k;dem=0}
  if(G.mode==='title'&&A.musiq){/* à l'accueil, la musique du jeu se tait */if(A.amb)A.amb.gain.value=0;A.musiq()}
  if(!k)return;const o=E[act];if(!dem){if(performance.now()>attente)joue(k);return}if(!occ&&performance.now()>attente&&(o.e.ended||o.e.duration&&o.e.duration-o.e.currentTime<FON))joue(k)};
 setInterval(tour,300);
 const R0=A.reglage;A.reglage=()=>{R0();if(cle&&dem&&E[act]&&!E[act].fin)monte(E[act],(VOL[cle]||.5)*A.vo('mus'),.2)};
 /* le navigateur attend un geste avant tout son ; l'application, non */
 for(const t of['pointerdown','keydown','touchend'])addEventListener(t,()=>{if(typeof G!=='undefined'&&G.mode==='title'&&G.S&&G.S.o.son){A.start();setTimeout(tour,30)}},true);
 if(/ Valmorne\//.test(navigator.userAgent))setTimeout(()=>{try{G.S&&G.S.o.son&&A.start()}catch(e){}},1200)}
