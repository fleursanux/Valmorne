/* VALMORNE — confort : eau peu profonde que l'on traverse, couvercles qui glissent, râteliers qui se vident, cartes au trésor expliquées, coffre à onglets */
'use strict';
/* ================= L'eau : on patauge au lieu de contourner ================= */
/* une case d'eau devient praticable ; L.wet la distingue du sol sec. La lave reste infranchissable, et l'eau du large aussi. */
W.gue=L=>{if(!L||L.th==='forge'||L.wet)return;const N=L.N,g=L.g,w=L.wet=new Uint8Array(N*N),D=new Int16Array(N*N).fill(99),Q=[];for(let k=0;k<N*N;k++)if(g[k]===1){D[k]=0;Q.push(k)}for(let i=0;i<Q.length;i++){const k=Q[i],x=k%N;for(const v of[1,-1,N,-N]){const j=k+v;if(j<0||j>=N*N||v===1&&x===N-1||v===-1&&!x||g[j]!==2||D[j]<=D[k]+1)continue;D[j]=D[k]+1;Q.push(j)}}
 for(let y=3;y<N-3;y++)for(let x=3;x<N-3;x++){const k=y*N+x;if(g[k]===2&&D[k]<5){g[k]=1;w[k]=1}}};
{const R0=W.remailler;if(R0)W.remailler=L=>{const w=L.wet;if(w)for(let k=0;k<w.length;k++)if(w[k])L.g[k]=2;R0(L);if(w)for(let k=0;k<w.length;k++)if(w[k])L.g[k]=1}}
W.mouille=(L,x,z)=>!!(L.wet&&L.wet[Math.floor(z/CS)*L.N+Math.floor(x/CS)]);
{const S0=G.fige;G.fige=L=>{W.gue(L);S0(L)};
const T0=G.step;let cl=0;G.step=dt=>{const L0=G.L,h0=G.h,d0=G.d,m0=d0&&d0.ms,lent=L0&&L0.wet&&h0&&W.mouille(L0,h0.x,h0.z);if(lent)d0.ms=m0*.84;T0(dt);if(lent)d0.ms=m0;const L=G.L,h=G.h;if(!L||L!==L0||!L.wet||!h)return;
 /* enfonce le corps dans l'eau ; se souvient de sa hauteur au cas où personne ne l'aurait remis au sol */
 const bas=(o,a)=>{const r=a.root.position,w=W.mouille(L,o.x,o.z)?1:0,v=o.eau=lerp(o.eau||0,w,Math.min(1,dt*9)),y=o.yv!==undefined&&Math.abs(r.y-o.yv)<1e-6?o.yb:r.y;if(v>.02){o.yb=y;r.y=o.yv=y-.34*v}else{if(o.yv!==undefined&&Math.abs(r.y-o.yv)<1e-6)r.y=y;o.yv=undefined}return w};
 const w=bas(h,h.a),b=Math.hypot(h.x-(h.ex??h.x),h.z-(h.ez??h.z));h.ex=h.x;h.ez=h.z;
 if(w&&b>.02&&b<1){cl-=dt;if(cl<=0){cl=.26;sfx('clapot');G.ring(h.x,h.z,.95,'eau',.55)}for(let i=0;i<2;i++){const a=rnd(6.28);W.p(h.x+Math.cos(a)*.3,-.12,h.z+Math.sin(a)*.3,Math.cos(a)*1.1,rnd(.9,2),Math.sin(a)*1.1,.34,.09,[.55,.72,.8],[.2,.35,.42],7,.6)}}
 for(const m of L.mobs)if(m.a.root.parent&&!m.hid&&!m.sur&&m.b.f!=='spectre'&&Math.abs(m.x-h.x)<18&&Math.abs(m.z-h.z)<18)bas(m,m.a);
 if(G.mc&&G.mc.a)bas(G.mc,G.mc.a);if(G.sh&&G.sh.a)bas(G.sh,G.sh.a)}}
COL.eau=[[.62,.82,.9],[.2,.4,.5]];
SFX.clapot=()=>{A.n(.16,1500,420,.09,'bandpass',1.2);A.t(.1,rnd(300,420),160,.03,'sine')};

/* ================= Ce que l'on ouvre bouge vraiment ================= */
/* coupe un modèle en deux : ce que f garde, et le reste */
W.couper=(g,k,f)=>{const key='cp'+k+g.uuid;if(geoCache[key])return geoCache[key];const P=g.attributes.position,I=g.index.array,A1=[],B1=[];for(let i=0;i<I.length;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=P.getX(I[i+j]);y+=P.getY(I[i+j]);z+=P.getZ(I[i+j])}(f(x/3,y/3,z/3)?A1:B1).push(I[i],I[i+1],I[i+2])}
 const mk=l=>{const q=new THREE.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(l);q.computeBoundingSphere();return q};return geoCache[key]={a:mk(A1),b:mk(B1)}};
const noirM=()=>W.noirM||(W.noirM=new THREE.MeshBasicMaterial({color:0x050406}));
/* le couvercle tremble, glisse, bascule et tombe à côté dans la poussière */
G.ouvreSarco=o=>{const L=G.L,m=o.m,h=G.h;if(!m||!m.geometry)return;const s=m.scale.x,{a,b}=W.couper(m.geometry,'sarco',(x,y)=>y>.8),c=new THREE.Mesh(a,m.material);m.geometry=b;c.castShadow=c.receiveShadow=true;m.add(c);m.matrixAutoUpdate=true;c.matrixAutoUpdate=true;
 const f=new THREE.Mesh(new THREE.PlaneGeometry(.86,1.9).rotateX(-1.5708),noirM());f.position.y=.8;m.add(f);const os=new THREE.Mesh(W.model('d_os'),W.bmat('os'));os.position.y=.7;os.scale.setScalar(.55);if(MODELS.d_os)m.add(os);
 const dx=h.x-o.x,dz=h.z-o.z,r=m.rotation.y,lx=dx*Math.cos(r)-dz*Math.sin(r),S=lx>0?-1:1;W.shake=Math.max(W.shake,.2);sfx('pierre');
 L.anim.push({t:0,T:1.15,f:q=>{if(q<.28){c.position.set(Math.sin(q*190)*.012,Math.abs(Math.sin(q*120))*.012,0);if(Math.random()<.5)W.smoke(o.x+rnd(-.6,.6),.85,o.z+rnd(-.6,.6),.6);return}const e=(q-.28)/.72,g=Math.max(0,(e-.55)/.45);c.position.set(S*(e*1.02+g*.12),-g*g*.52,0);c.rotation.z=-S*g*g*1.02},
  e:()=>{sfx('boum');W.shake=Math.max(W.shake,.45);const X=o.x+S*Math.cos(r)*1.2*s,Z=o.z-S*Math.sin(r)*1.2*s;for(let i=0;i<12;i++)W.smoke(X+rnd(-.7,.7),.15,Z+rnd(-.9,.9),1.1);W.debris&&W.debris('pierre',X,Z,9,rnd(-1,1),rnd(-1,1),.8,.3)}});
 for(let i=0;i<14;i++)G.plus(.5+i*.05,()=>W.p(o.x+rnd(-.35,.35),.85,o.z+rnd(-.7,.7),0,rnd(.5,1.3),0,1.1,rnd(.15,.3),[1,.85,.5],[.4,.25,.1],0,.5))};
/* les armes sautent du râtelier et retombent en tintant ; le meuble reste vide */
G.ouvreRatelier=o=>{const L=G.L,m=o.m,h=G.h;if(!m||!m.geometry)return;const g=m.geometry,D=Math.hypot(h.x-o.x,h.z-o.z)||1,vx=(h.x-o.x)/D,vz=(h.z-o.z)/D,bandes=[-.52,0,.52];m.matrixAutoUpdate=true;const {a,b}=W.couper(g,'rat',(x,y,z)=>Math.abs(x)<.8&&z>.02);m.geometry=b;const r0=m.rotation.y;
 bandes.forEach((c,i)=>{const q=W.couper(a,'rb'+i,x=>x>=(i?(bandes[i-1]+c)/2:-9)&&x<(i<2?(c+bandes[i+1])/2:9)).a;if(!q.index.count)return;const w=new THREE.Mesh(q,m.material);w.castShadow=true;w.position.copy(m.position);w.rotation.copy(m.rotation);w.scale.copy(m.scale);L.group.add(w);const S=i%2?1:-1,d=rnd(.5,1.15),ec=(i-1)*.55,X=o.x+vx*d-vz*ec,Z=o.z+vz*d+vx*ec,tw=rnd(-.7,.7);
  L.anim.push({t:-i*.07,T:.62,f:q=>{if(q<0)return;w.position.set(lerp(o.x,X,q),Math.sin(q*3.1416)*.55+q*.09,lerp(o.z,Z,q));w.rotation.set(1.5*q*(1+.25*Math.sin(q*3.14)),r0+tw*q,0,'YXZ')},e:()=>{w.position.set(X,.09,Z);sfx('equip');W.burst(X,.2,Z,'or',5,2,.14);if(Math.random()<.6)W.smoke(X,.1,Z,.5)}})});
 L.anim.push({t:0,T:.5,f:q=>{m.rotation.z=Math.sin(q*34)*.05*(1-q)},e:()=>{m.rotation.z=0}});sfx('bois')};
/* les autres meubles : une secousse, et ce qu'ils contiennent qui vole */
const SEC={etagere:['papier',[.85,.78,.6]],table:['papier',[.8,.7,.5]],lit:['toile',[.75,.72,.66]],souche:['bois',[.4,.26,.14]],tasos:['os',[.85,.82,.7]],cadavre:['toile',[.45,.3,.22]]};
{const F0=G.fou;G.fou=o=>{const f=o.done;F0(o);if(f||!o.done)return;if(o.t==='sarco')return G.ouvreSarco(o);if(o.t==='ratelier')return G.ouvreRatelier(o);const S=SEC[o.t],m=o.m;if(!S||!m||!m.parent)return;m.matrixAutoUpdate=true;const r=m.rotation.z,y=o.t==='etagere'?1.5:.7,c=S[1];sfx(S[0]);G.L.anim.push({t:0,T:.55,f:q=>{m.rotation.z=r+Math.sin(q*30)*.055*(1-q)},e:()=>{m.rotation.z=r}});for(let i=0;i<16;i++){const a=rnd(6.28),v=rnd(.6,2.4);W.p(o.x+rnd(-.5,.5),y+rnd(-.3,.4),o.z+rnd(-.3,.3),Math.cos(a)*v,rnd(1,3),Math.sin(a)*v,rnd(.7,1.3),rnd(.08,.17),c,c.map(q=>q*.5),4,.9,.5)}m.material&&W.terni(m)}}
/* fouillé : le meuble s'assombrit, on voit d'un coup d'œil qu'il est vide */
W.terni=m=>{const M=m.material;if(!M||!M.color)return;const k=M.uuid;const T=W.ter||(W.ter=new Map());let q=T.get(k);if(!q){q=M.clone();q.onBeforeCompile=M.onBeforeCompile;q.customProgramCacheKey=M.customProgramCacheKey;q.color=M.color.clone().multiplyScalar(.52);T.set(k,q)}m.material=q};

/* ================= Coffre à onglets : un personnel, quatre communs, les pierres et les charmes ================= */
const COFT=[['0','À moi'],['1','I'],['2','II'],['3','III'],['4','IV'],['pi','Pierres'],['ch','Charmes']],COFCH=80;
G.cof=t=>{const c=G.c,S=G.S;t=t===undefined?+(UI.ct??1):+t;if(!(t>=0))t=1;return t===0?c.cof||(c.cof=[]):t===1?S.stash:(S.ons||(S.ons=[[],[],[]]))[t-2]};
/* range un objet dans le coffre : l'onglet ouvert d'abord, puis les autres */
G.aCoffre=(it,t)=>{const o=t!==undefined?[t]:[+(UI.ct??1)>=0?+(UI.ct??1):1,1,2,3,4,0];for(const q of o)if(G.put(it,G.cof(q),10,COFH))return q+1;return 0};
UI.tabC=()=>`<div class="onglets cof">${COFT.map(([k,n])=>`<button data-ct="${k}" class="${String(UI.ct??1)===k?'sel':''}" aria-label="Onglet ${n}">${n}</button>`).join('')}</div>`;
UI.coffre=()=>{const c=G.c,S=G.S,t=String(UI.ct??1),pi=S.pi||(S.pi={}),ch=S.chs||(S.chs=[]);let h=`<h2>Coffre</h2>`+UI.tabC();
 if(t==='pi'){const q=(l,z)=>['rune','gemme'].map(ty=>`<div class="bg ${ty}">${Object.values(PIERRES).filter(p=>p.t===ty).map(p=>l[p.k]>0?`<button class="bp" data-pc="${z}:${p.k}" title="${p.n} — arme : ${esc(eTxt(p.arme,c.lv))}" aria-label="${p.n}">${caill(p.k,40)}<u>${l[p.k]}</u></button>`:z==='c'?`<span class="bp vide" title="${p.n}">${caill(p.k,40)}</span>`:'').join('')}</div>`).join('');
  return h+`<p class="mut">Runes et gemmes partagées entre tous tes personnages. ${G.touch?'Touche':'Clique sur'} une pierre pour la faire passer d’un côté à l’autre.</p><h3>Dans le coffre</h3>${q(pi,'c')}<h3>Dans ta bourse</h3>${Object.values(c.pi).some(v=>v>0)?q(c.pi,'b'):'<p class="mut">Elle est vide.</p>'}<div class="act"><button data-pc="b:*">Tout déposer</button><button data-pc="c:*">Tout reprendre</button><button data-do="carnet">Mots runiques</button></div>`}
 if(t==='ch'){const q=(l,z)=>`<div class="bg">${l.map((o,i)=>`<button class="bp" data-cc="${z}:${i}" title="${esc(o.n+' : '+chTxt(o))}" aria-label="${esc(o.n)}">${chIc(o)}</button>`).join('')}</div>`;
  return h+`<p class="mut">Partagés entre tous tes personnages. ${G.touch?'Touche':'Clique sur'} un charme pour le déplacer.</p><h3>Dans le coffre : ${ch.length} sur ${COFCH}</h3>${ch.length?q(ch,'c'):'<p class="mut">Aucun charme.</p>'}<h3>Ta réserve : ${c.rv.length} sur ${RESERVE}</h3>${c.rv.length?q(c.rv,'r'):'<p class="mut">Vide. Les charmes actifs se mettent d’abord en réserve, dans la bourse.</p>'}`}
 const l=G.cof();return h+`<p style="text-align:center" class="mut">${t==='0'?'Pour '+esc(c.n)+' seulement.':'Partagé entre tous tes personnages.'} ${l.length} objet${l.length>1?'s':''}.</p>`+UI.grid(l,10,COFH,'stash')+'<div class="act"><button data-do="trierC">Ranger cet onglet</button></div>'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ct],[data-pc],[data-cc]');if(!b||G.mode!=='jeu')return;const q=b.dataset,c=G.c,S=G.S;if(q.ct!==undefined){UI.ct=q.ct;UI.hide();sfx('clic');return UI.refresh()}
 if(q.pc){const[z,k]=q.pc.split(':'),A=z==='c'?S.pi:c.pi,B=z==='c'?c.pi:S.pi,mv=(k,n)=>{if(!(A[k]>=n)||!n)return;A[k]-=n;B[k]=(B[k]||0)+n};if(k==='*')for(const j of Object.keys(A))mv(j,A[j]);else mv(k,e.shiftKey?A[k]:1);sfx('objet')}
 else{const[z,i]=q.cc.split(':');if(z==='c'){if(c.rv.length>=RESERVE)return UI.log('Ta réserve est pleine.','#ff8a70');c.rv.push(S.chs.splice(+i,1)[0])}else{if(S.chs.length>=COFCH)return UI.log('Le coffre à charmes est plein.','#ff8a70');S.chs.push(c.rv.splice(+i,1)[0])}sfx('clic')}
 G.save();UI.refresh()});

/* ================= Le trésor enfoui : une vraie chasse, expliquée et guidée ================= */
G.croixOn=L=>L&&L.croix&&L.objs.some(o=>o.t==='tresor'&&!o.done);
/* pose la croix sur la carte où l'on est : au sec, à l'écart et atteignable */
G.poseCroix=L=>{if(!L.ext||L.ch||G.croixOn(L))return false;const N=L.N,D=W.flow(L,L.start.cx,L.start.cy),A=[];for(let y=5;y<N-5;y++)for(let x=5;x<N-5;x++){const k=y*N+x;if(L.g[k]===1&&D[k]<9000&&D[k]>16&&!(L.wet&&L.wet[k])&&!(L.ea&&L.ea[k])&&!L.blk[k]&&L.g[k+1]===1&&L.g[k-1]===1&&L.g[k+N]===1&&L.g[k-N]===1&&L.libre(x*CS+1,y*CS+1,1))A.push([x,y,L.pa&&L.pa[k]?1:0])}const B=A.filter(a=>!a[2]),p=pick(B.length?B:A);if(!p)return false;const x=p[0]*CS+1,z=p[1]*CS+1;L.croix={x,z};G.marqueCroix(L,x,z);return true};
G.marqueCroix=(L,x,z)=>{const m=new THREE.Mesh(geoCache.croix||(geoCache.croix=fuse([cyl(.95,1.15,.12,0x5a4028,0,.03,0),box(1.7,.07,.26,0xc02418,0,.13,0,0,.785),box(1.7,.07,.26,0xd02a1c,0,.14,0,0,-.785),box(.07,1.25,.07,0x7a5230,.75,.6,-.5,.16,0,-.12),box(.3,.36,.05,0x9aa0a8,.79,.12,-.42,.16,0,-.12),box(.34,.06,.07,0x7a5230,.68,1.2,-.6)])),W.pmat||(W.pmat=rimMat({roughness:.85})));m.position.set(x,L.hz?L.hz(x,z):0,z);m.rotation.y=.3;m.castShadow=m.receiveShadow=true;L.group.add(m);L.objs.push({ob:'f',t:'tresor',x,z,m,r:.45,n:FOU.tresor.n,plat:1})};
const TRESOR='Des trésors sont enterrés dans les terres du dehors. Une carte au trésor te dit où creuser : on en trouve en fouillant étagères, tables et corps, chez les marchands égarés, et dans deux quêtes.';
G.carteLog=z=>{UI.log('Carte au trésor : '+ZONES[z].n+'. Va creuser sous la croix rouge.','#ffd070')};
G.carte=z=>{const c=G.c,l=ORDREQ.filter(z=>z>5&&TH0[ZONES[z].th].ext&&!c.cartes[z]&&(z<11?c.prog>=ZONES[z].ap:G.vue(0,z)||G.vue(1,z)||G.vue(2,z)));if(z===undefined){if(!l.length)return false;const ici=G.L&&G.L.ext&&!G.L.ch&&l.includes(G.L.z);z=ici&&Math.random()<.6?G.L.z:pick(l)}c.cartes[z]=1;const L=G.L;if(L&&L.ext&&L.z===z&&G.poseCroix(L))UI.banner('Carte au trésor','La croix est tout près : suis la flèche rouge');else UI.banner('Carte au trésor',ZONES[z].n);G.carteLog(z);sfx('papier');sfx('rare');G.save();return true};
G.pisteT=z=>{const L=G.L;return G.croixOn(L)&&L.z===z?'Tu y es : suis la flèche rouge, puis '+(G.touch?'touche':'clique sur')+' la croix pour creuser.':L&&L.z===z&&L.ext?'La croix t’attend à ta prochaine visite de cette région.':'Passe par la grande porte de la ville, « Terres du dessus », ou par une balise.'};
UI.tresor=()=>{const K=Object.keys(G.c.cartes);return`<div class="qj e${K.length?1:3}"><h3>Trésors enfouis</h3><p>${TRESOR}</p>${K.length?K.map(z=>`<p><b style="color:#ff8a70">✕ ${ZONES[z].n}</b><br>${G.pisteT(+z)}</p>`).join(''):'<p class="mut">Tu n’as aucune carte pour l’instant.</p>'}<p class="mut">Récompense : un coffre plein, parfois gardé</p></div>`};
/* la flèche rouge autour de l'héroïne, avec la distance en pas ; une colonne de lumière sur la croix */
{const O0=UI.overlay;UI.overlay=()=>{O0();const L=G.L,h=G.h;if(G.mode!=='jeu'||UI.gc||!h||!G.croixOn(L)||G.cine)return;const x=L.croix.x-h.x,z=L.croix.z-h.z,D=Math.hypot(x,z);if(D<3)return;const p=W.proj(h.x,.2,h.z),q=W.proj(h.x+x/D*2,.2,h.z+z/D*2),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l,r=l*1.15+8+Math.sin(G.t*4)*4,X=p[0]+ux*r,Y=p[1]+uy*r;g2.save();g2.translate(X,Y);g2.rotate(Math.atan2(uy,ux));g2.globalAlpha=.9;g2.fillStyle='#e8402c';g2.strokeStyle='#1a0604';g2.lineWidth=2.5;g2.beginPath();g2.moveTo(14,0);g2.lineTo(-7,9);g2.lineTo(-2,0);g2.lineTo(-7,-9);g2.closePath();g2.fill();g2.stroke();g2.restore();g2.save();g2.font='700 14px "Alegreya SC",serif';g2.textAlign='center';g2.textBaseline='middle';g2.lineWidth=3;g2.strokeStyle='#000';g2.fillStyle='#ffb0a0';const t='Trésor, '+Math.round(D/1.2)+' pas';g2.strokeText(t,X+ux*24,Y+uy*24+(uy<0?-6:10));g2.fillText(t,X+ux*24,Y+uy*24+(uy<0?-6:10));g2.restore()};
 const V0=G.vie;G.vie=(L,dt)=>{V0(L,dt);if(L.croix&&Math.hypot(L.croix.x-G.h.x,L.croix.z-G.h.z)<20&&G.croixOn(L)){W.light(L.croix.x,1.4,L.croix.z,lcol('feu'),1.3,7);if(Math.random()<dt*12)W.p(L.croix.x+rnd(-.5,.5),.2,L.croix.z+rnd(-.5,.5),0,rnd(1,2.4),0,1.1,.2,[1,.45,.25],[.5,.08,.03],0,.7)}}}

/* ---- Zoom : molette, boutons − et +, ou deux doigts écartés et rapprochés. Le réglage est gardé (G.S.o.z). ---- */
UI.zoom=k=>{W.zoom=clamp((W.zoom||1)*k,.5,1.45);G.S.o.z=Math.round(W.zoom*1000)/1000};
{const z=document.createElement('div');z.id='zm';z.innerHTML='<button type="button" aria-label="Voir de plus loin">−</button><button type="button" aria-label="Voir de plus près">+</button>';$('#hud').append(z);z.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();UI.zoom(b===z.firstChild?1.12:1/1.12)});
 const P=new Map();let e0=0;const ecart=()=>{const[a,b]=[...P.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
 /* un second doigt ne zoome que si le premier n'est pas déjà en train de déplacer l'héroïne */
 addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target!==V||G.mode!=='jeu')return;if(P.size===1){const a=[...P.values()][0];if(Math.hypot(a.x-a.x0,a.y-a.y0)<14||performance.now()-a.t<250){P.set(e.pointerId,{x:e.clientX,y:e.clientY});e0=ecart();G.jid=null;G.joy=null;$('#manche').hidden=true;if(G.h)G.h.path=null;e.stopImmediatePropagation();return}}if(!P.size)P.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()})},true);
 addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(e0){const n=ecart();UI.zoom(e0/n);e0=n;e.stopImmediatePropagation()}},true);
 for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(!P.delete(e.pointerId))return;if(e0){e0=0;P.clear()}},true);
 for(const t of['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault(),{passive:false})}
