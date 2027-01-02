/* VALMORNE — démarrage : tout est chargé, le jeu commence */
'use strict';
/* ---- Démarrage et boucle ---- */
let last=0,slow=0,tt=0;const loop=n=>{requestAnimationFrame(loop);if(G.stop)return;const raw=(n-last)/1000;last=n;try{G.tick(Math.min(.05,raw)*(self.VIT||1),raw);panne=0}catch(e){/* une erreur ne fige plus le jeu : elle est notée, et si elle insiste on ramène l'héroïne en ville */self.ERR&&ERR(e,'image');if(++panne===90&&G.mode==='jeu'&&G.L!==G.camp){panne=0;try{G.cine=null;G.enterCamp();UI.log('Un incident t’a ramenée en ville. Rien n’est perdu.','#ffb070')}catch(q){}}}};let panne=0;
G.tick=(dt,raw=dt)=>{if(!G.L)return;
 if(G.mode==='title'){tt+=dt;const L=G.camp;for(const o of L.npcs)if(o.a)W.anim(o.a,dt,0,tt);if(G.h){G.h.a.root.position.set(14.6,0,17.6);G.h.a.root.rotation.y=2.2;W.anim(G.h.a,dt,0,tt)}W.zoom=.72;W.frame(L,16+(W.w>760?-3.4:3.6)+Math.sin(tt*.12)*.5,16+(W.w>760?3.4:3.6),dt,tt);W.zoom=G.S.o.z||1;UI.overlay();return}
 if(!G.touch&&G.mx!==undefined&&G.h){const p=W.ground(G.mx,G.my);G.aim={x:p.x-G.h.x,z:p.z-G.h.z};let b=null,bd=1e9;for(const m of G.L.mobs){if(m.dead||m.hid||!m.a.root.visible)continue;const q=W.proj(m.x,m.a.h*m.s*.5,m.z),e=W.h/ W.dist*1.5,d=Math.hypot((q[0]-G.mx)*1.3,q[1]-G.my);if(d<e*.6*m.s*1.1&&d<bd){bd=d;b=m}}G.hover=b;G.hoverN=b||labAt(G.mx,G.my)?null:thingAt(G.mx,G.my);G.hoverO=b||G.hoverN?null:objAt(G.mx,G.my);V.style.cursor=b?'crosshair':G.hoverN||G.hoverO||labAt(G.mx,G.my)?'pointer':'default'}else if(G.touch)G.hover=null;
 if(G.cine){G.scene(dt);bt-=dt;if(bt<=0){bt=.07;UI.bar()}return}
 let gd=dt;if(G.sl>0){G.sl-=dt;gd=dt*G.slk}G.step(gd);if(UI.at&&UI.l&&['marchand','creuset','coffre','portail','balise','merc','carnet','soin','contrats','renc'].includes(UI.l)&&Math.hypot(G.h.x-UI.at[0],G.h.z-UI.at[1])>3.5){UI.close()}
 W.frame(G.L,G.h.x,G.h.z,dt,G.t);UI.overlay();bt-=dt;if(bt<=0){bt=.07;UI.bar()}
 /* si l'appareil rame, on allège tout seul */
 if(raw>.045)slow+=raw;/* 30 images par seconde (économie d'énergie de l'iPhone) n'est pas une panne */else slow=Math.max(0,slow-raw*2);if(slow>5&&W.quality>(TEL?0:1)){slow=0;W.setQuality(W.quality-1);if(TEL)G.S.o.q=W.quality;UI.log('Graphismes allégés pour rester fluide, jusqu’au prochain lancement.')}};
try{G.load();W.init(V);W.quality=G.S.o.q;W.resize();W.setQuality(G.S.o.q);window.claude?.hot?.snapshot?.(()=>({save:G.S}));setInterval(()=>{if(G.c&&G.mode==='jeu')G.save()},15000);G.start=()=>{UI.title();requestAnimationFrame(n=>{last=n;loop(n)})};(window.claude?.hot?.ready?window.claude.hot.ready(d=>{if(d&&d.save)G.S=d.save;G.start()}):G.start())}
catch(e){$('#charge').textContent='La 3D n’a pas pu démarrer dans ce navigateur ('+e.message+'). Essaie avec Chrome ou Safari à jour.';console.error(e)}
