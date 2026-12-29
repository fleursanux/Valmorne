/* Garde le jeu sur l'appareil : jouable hors ligne, toujours à jour en ligne */
const C='valmorne';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const garde=async(q,r)=>{if(r&&(r.ok||r.type==='opaque'))await(await caches.open(C)).put(q,r.clone());return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url),ici=u.origin===location.origin;
 if(u.pathname.endsWith('/version.json')||/\.(dmg|exe)$/.test(u.pathname))return;
 if((ici&&u.searchParams.has('v'))||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>garde(q,r)))); /* fichiers versionnés : une fois pour toutes */
 if(ici)e.respondWith((async()=>{const net=fetch(q,{cache:'no-cache'}).then(r=>garde(q,r));try{return await Promise.race([net,new Promise((_,n)=>setTimeout(n,6000))])}catch(x){return await caches.match(q,{ignoreSearch:true})||net}})())});
/* la page donne la liste de ses fichiers : on garde ceux-là, on jette les anciens */
self.addEventListener('message',e=>{const f=e.data&&e.data.garder;if(!f)return;e.waitUntil((async()=>{const c=await caches.open(C);for(const u of f)if(!/version\.json/.test(u)&&!await c.match(u))try{await garde(new Request(u),await fetch(u))}catch(x){}
 for(const k of await c.keys()){const u=new URL(k.url);if(u.origin===location.origin&&u.searchParams.has('v')&&!f.includes(k.url))await c.delete(k)}})())});
