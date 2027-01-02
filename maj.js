/* VALMORNE — installation et mises à jour automatiques (seulement sur le site du jeu et dans les applications) */
'use strict';
const SITE='https://fleursanux.github.io/Valmorne/';
const MAJ=(()=>{const M={},app=/Valmorne\//.test(navigator.userAgent),inst=app||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true,chez=/(^|\.)github\.io$|^localhost$/.test(location.hostname),V=self.VERSION||'';
 M.app=app;M.inst=inst;M.pret=null;
 M.lien=()=>inst?'':chez?'<a class="lien" href="telecharger.html">Installer sur Mac, Windows ou téléphone</a>':'';
 M.menu=()=>chez?`<h3>Application</h3><p>Version ${V||'de test'}. Les mises à jour se font toutes seules, à l’ouverture et pendant le jeu.</p>${inst?'':'<div class="act"><a class="lien" href="telecharger.html">Installer sur Mac, Windows ou téléphone</a></div>'}`:'';
 M.appliquer=()=>{try{if(G.c&&G.mode==='jeu')G.save()}catch(e){}location.reload()};
 if(!chez)return M;
 const barre=()=>{let b=document.getElementById('maj');if(!b){b=document.createElement('div');b.id='maj';b.innerHTML='<span>Une mise à jour du jeu est prête.</span><button>Mettre à jour</button>';b.querySelector('button').onclick=M.appliquer;document.body.append(b)}b.hidden=false};
 M.verifier=async()=>{if(M.pret||!V)return;try{const r=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();if(r.v&&r.v!==V){M.pret=r.v;/* à l'accueil on recharge tout de suite ; en jeu on propose, sans rien interrompre */
   let k='';try{k=sessionStorage.getItem('maj')}catch(e){}if(typeof G!=='undefined'&&G.mode==='title'&&k!==r.v&&!document.querySelector('#nom:focus')){try{sessionStorage.setItem('maj',r.v)}catch(e){}M.appliquer()}else barre()}}catch(e){}};
 setInterval(M.verifier,300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)M.verifier()});addEventListener('online',M.verifier);setTimeout(M.verifier,2500);
 if('serviceWorker'in navigator&&V)(M.garder=()=>navigator.serviceWorker.ready.then(s=>{const f=['./','version.json',...[...document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=icon],link[rel=manifest]')].map(e=>e.src||e.href)];s.active.postMessage({garder:f.map(u=>new URL(u,location.href).href)})}).catch(()=>{}),navigator.serviceWorker.register('sw.js').then(M.garder).catch(()=>{}));
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 return M})();
