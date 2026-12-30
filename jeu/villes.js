/* VALMORNE — les cinq actes et leurs villes */
'use strict';
const ROM=['I','II','III','IV','V'],ACTEZ={6:0,0:0,9:1,1:1,7:2,2:2,10:3,3:3,8:4,4:4,5:4};
Object.assign(TH,{
 sylve:{ext:1,sol:['pre',0xb0b8a0,'#111'],mur:['roche',0x5a6450,'#111'],hemi:.56,moon:1.05,fog:0x07110c,sky:0x9cd0a8,torch:0xffb050,fn:19,ff:38,herbe:[.2,.32,.13],chemin:[.36,.28,.18],loin:[.11,.18,.09]},
 safran:{ext:1,sol:['neige',0xe8cc98,'#111'],mur:['brique',0xa8804e,'#2a1c0c'],hemi:.72,moon:1.55,fog:0x1a1008,sky:0xffd09a,torch:0xffa040,fn:20,ff:40,herbe:[.5,.38,.22],chemin:[.58,.46,.3],loin:[.44,.32,.18]},
 marais:{ext:1,sol:['pre',0xa0a8a0,'#111'],mur:['roche',0x4c5a5a,'#111'],hemi:.5,moon:1,fog:0x060d12,sky:0x88b8d0,torch:0x70e0ff,fn:18,ff:36,herbe:[.2,.28,.2],chemin:[.3,.26,.2],loin:[.08,.13,.13]},
 bastion:{ext:1,sol:['neige',0xe4e8f0,'#111'],mur:['roche',0x7c8494,'#111'],hemi:.58,moon:1.2,fog:0x0b111c,sky:0xb0c8f0,torch:0xff9440,fn:19,ff:39,herbe:[.74,.8,.92],chemin:[.48,.5,.58],loin:[.66,.72,.86]}});
/* V : R salles (cases), M maisons (cases), sp arrivée, tp portail de parchemin, comp places des compagnons ; positions en pas */
const VILLES=[
 {n:'Camp des Veilleurs',a:'Les morts de Valmorne',sp:[16.6,18.8],tp:[13,15.6],mar:['Odile','« Tout se vend. Même ce qu’on arrache aux morts. »'],forn:'de Brann',t:'« Les cryptes se sont ouvertes. On garde le feu allumé pour ceux qui en reviennent. »',
  comp:{maelle:[21.8,21.6,-2.4],aubin:[8.9,16.6,1.4],nerine:[14.3,12.7,.6],corvin:[13.4,23.8,2.6]},qui:{marchand:'odile',creuset:'brann',merc:'aldric'},
  P:[['odile','Odile, marchande',19.4,12.4,2.6,'marchand'],['brann','Brann, forgeron',20.8,18.4,-2.2,'creuset'],['garde','Aldric, garde',10.6,22,2.2,'merc']],O:{contrats:[23,14.6,-1.05],coffre:[11,18.6],portail:[17,9]}},
 {n:'Sylvemorte',a:'La forêt qui file',th:'sylve',R:[[8,9,13,12],[17,14,7,7],[6,16,7,6]],M:[[10,8,'hutte'],[16,8,'hutte'],[21,13,'hutte'],[7,12,'hutte']],sp:[29,32],tp:[24.5,36],mar:['Sève','« La forêt donne, la forêt reprend. Moi, je fais les prix. »'],forn:'de Tarn',t:'« On n’entend plus les oiseaux. Rien que le bruit de la soie, la nuit, entre les arbres. »',
  comp:{maelle:[38.6,37.6,-2.2],aubin:[17.5,37.5,1.2],nerine:[22.4,24.4,.8],corvin:[40.6,33,-1.5]},qui:{marchand:'seve',merc:'aldric'},
  P:[['nerine','Sève, herboriste',34.4,24.6,2.9,'marchand',[.62,1.1,.5]],['brann','Tarn, charbonnier',39.4,29.6,-1.9,'creuset',[.7,.72,.62]],['maelle','Ysolde, passeuse',19.2,33.6,1.8,'merc',[1.1,.85,.6]]],O:{contrats:[31,39,3.6],coffre:[36.6,36.4],portail:[28.5,20.4],balise:[24,30]}},
 {n:'Ambresable',a:'Sables et cendres',th:'safran',R:[[7,8,15,13],[18,15,6,7],[5,17,7,5]],M:[[10,7,'dome'],[16,7,'dome'],[22,12,'dome'],[7,12,'dome'],[21,19,'dome']],sp:[29,31],tp:[23.4,36.4],mar:['Idris','« Regarde, touche, soupèse. Pleurer ne fait pas baisser le prix. »'],forn:'de Zoran',t:'« Au nord le bourg brûle, au sud les tombes s’ouvrent. Entre les deux, il y a nous. Et de l’ombre, deux pièces l’heure. »',
  comp:{maelle:[41,37,-2.2],aubin:[16.8,37.6,1.2],nerine:[21.6,25.6,.8],corvin:[42,31.4,-1.5]},qui:{marchand:'idris',merc:'aldric'},
  P:[['paysan','Idris, caravanier',35.6,24.2,2.9,'marchand',[1.5,1.05,.6]],['brann','Zoran, fondeur',40.4,27.4,-1.9,'creuset',[1.25,.9,.7]],['garde','Kadir, chef des gardes',18.6,32.6,1.8,'merc',[1.35,1.1,.75]]],O:{contrats:[31.4,38.8,3.6],coffre:[36.8,35.6],portail:[28.6,19],balise:[24.4,29.6]}},
 {n:'Havre-Noyé',a:'Les eaux du dessous',th:'marais',R:[[8,8,12,12],[17,14,7,6],[5,14,7,6]],M:[[10,7,'pilotis'],[16,7,'pilotis'],[21,11,'pilotis'],[6,11,'pilotis']],nu:(x,z)=>x>22.5&&x<37.5&&z>25.8&&z<32.2,sp:[28,30],tp:[23,34.4],mar:['Mère Anguille','« Tout ce que l’eau rend passe d’abord par mes mains. »'],forn:'de Goban',t:'« L’eau monte d’une marche par an. En bas, dans le temple, quelqu’un la tire vers lui. »',
  comp:{maelle:[39.4,36,-2.2],aubin:[15.6,33.6,1.2],nerine:[21.4,23.4,.8],corvin:[40.8,30.6,-1.5]},qui:{marchand:'anguille',merc:'aldric'},
  P:[['odile','Mère Anguille, marchande',33.4,22.6,2.9,'marchand',[.6,1,1.15]],['brann','Goban, forgeur d’ancres',38.4,27.6,-1.9,'creuset',[.65,.85,1]],['corvin','Le Passeur',17.6,29.4,1.8,'merc',[.55,.7,.85]]],O:{contrats:[30.4,36.8,3.6],coffre:[36,34.4],portail:[27.4,18.8],balise:[23.4,28]}},
 {n:'Bastion du Serment',a:'Le cœur de forge',th:'bastion',R:[[8,8,14,13],[18,15,6,6],[6,17,6,5]],M:[[10,7,'chalet'],[17,7,'chalet'],[22,12,'chalet'],[6,12,'chalet']],sp:[30,32],tp:[24,36.6],mar:['Ombeline','« Les réserves sont comptées. Toi aussi, d’ailleurs. »'],forn:'de Brann',t:'« Sous la montagne, il y a la forge. Dans la forge, il y a un cœur. Il faut qu’il s’arrête. »',
  comp:{maelle:[41,37,-2.2],aubin:[17,38,1.2],nerine:[22.4,25,.8],corvin:[42.4,32.4,-1.5]},qui:{creuset:'brann',merc:'aude'},
  P:[['odile','Ombeline, intendante',36,24.4,2.9,'marchand',[.7,.85,1.35]],['brann','Brann, forgeron',41,28.4,-1.9,'creuset'],['garde','Commandante Aude',19,33,1.8,'merc',[.85,1,1.4]]],O:{contrats:[32,39.2,3.6],coffre:[37.6,36],portail:[29.6,19.4],balise:[25,30]}}];
G.villeMax=c=>Math.min(4,c.prog||0);
G.villeDe=q=>{const V=VILLES.find(v=>Object.values(v.qui).includes(q));return V&&V.n};
G.allerVille=v=>{const c=G.c;if(G.run&&G.L===G.run&&!G.L.tp&&G.L.exit)G.dropRun();if(G.L!==G.camp)G.L=null;c.vi=Math.min(v,G.villeMax(c));G.enterCamp();sfx('porte')};
G.arrivee=v=>{const c=G.c,V=VILLES[v];if(c.va.includes(v))return;c.va.push(v);UI.banner('Acte '+ROM[v],V.n+' — '+V.a);UI.log(V.t,'#ffe0a0');sfx('serie');G.save()};
/* construit la ville de l'acte ; une seule reste en mémoire */
G.batir=v=>{if(G.camp&&G.camp.vi===v)return;const old=G.camp;if(old){if(W.cur===old){W.scene.remove(old.group);W.cur=null}for(const n of old.npcs)if(n.a)W.kill(n.a);W.free(old)}
 const V=VILLES[v],L=G.camp=v?W.build(V.th,{ville:V}):W.level('camp',{camp:1});L.d=0;L.l=1;L.vi=v;L.ville=1;L.name=V.n;L.seen.fill(1);
 if(v)AMENAGE[V.th](L,V);
 for(const[f,n,x,z,r,k,c]of V.P){const a=W.actor(f);if(c)for(const m of a.mats)m.color.multiply(new THREE.Color(...c));a.root.position.set(x,0,z);a.root.rotation.y=r;L.group.add(a.root);L.npcs.push({a,n,x,z,k,qui:V.qui[k]});W.solid(L,x,z,.5)}
 const O=V.O;L.outil('tableau',...O.contrats,.7);L.npcs.push({n:'Contrats',x:O.contrats[0],z:O.contrats[1],k:'contrats',o:1},{n:'Coffre',x:O.coffre[0],z:O.coffre[1],k:'coffre',o:1},{n:'Grande porte',x:O.portail[0],z:O.portail[1],k:'portail',o:1},{n:'Balise de la ville',x:L.wp.x,z:L.wp.z,k:'balise',o:1});G.habiter(L)};
/* ce que toutes les villes partagent : porte, balise, coffre, forge */
const commun=(L,V,c)=>{const p=L.outil,O=V.O,[x,z]=O.portail;p('arche',x,z-.6,0,0,1,c);W.solid(L,x-1.3,z-.6,.5);W.solid(L,x+1.3,z-.6,.5);L.addWp(...O.balise);p('coffre',O.coffre[0],O.coffre[1],-.9,.7);const f=V.P[1];p('enclume',f[2]-1.4,f[3]+.5,1,.6);L.portal={x,z:z-.6}};
const lum=(L,k,x,z,ry=0,p=1,r=.22,h,dx=0,c)=>{L.outil(k,x,z,ry,r);const q=k==='lanterne'?[Math.cos(ry)*.38,-Math.sin(ry)*.38,1.6]:k==='brasero'?[0,0,1.15]:[0,0,1.7];flameSpots(L,x+q[0],h||q[2],z+q[1],c||TH[L.th].torch,p)};
const AMENAGE={
 sylve(L,V){const p=L.outil;commun(L,V,0x5a6450);p('vieuxarbre',31.6,30.4,.5,1.5,.92);flameSpots(L,31.6,1,31.7,0xffb050,1.4);flameSpots(L,31,2.4,31.4,0x70ffb0,1.2);
  p('auvent',34.8,23,.1,0);for(const i of[-.8,0,.8])W.solid(L,34.8+i,23,.4);for(const[x,z,r]of[[25.4,26,0],[37,29,2],[22,37.4,1],[42,36.4,3.2],[33.4,36.4,.6],[30.6,21.6,-.6]])lum(L,'lanterne',x,z,r,1.25);
  for(const[x,z,s]of[[20.6,28,1],[36.6,32.8,.8],[27,37.6,1.1],[42.6,31,1.2],[16.4,34.4,1.3],[26.8,23.2,.8]]){p('champis',x,z,x,.35*s,s);flameSpots(L,x,.7,z,0x50ffd0,.55)}
  p('tonneau',40.8,31.4,0,.4);p('tonneau',41.4,30.6,0,.4);p('caisse',36.8,24.6,.4,.45);p('menhir',18.8,38.8,.5,.5,.8);p('charrette',37.8,39,2.2,1);p('buisson',27.8,33.4,0,0,.7);p('buisson',34.4,31.8,1,0,.6)},
 safran(L,V){const p=L.outil;commun(L,V,0xa8804e);p('puits',31.4,29.4,.4,.95);p('tour',41.4,21.6,-.4,1.3,1.1);p('tour',18,22.4,.3,1.3,1);
  for(const[x,z,r]of[[35.8,22.6,.1],[31.2,34.6,2.9],[25.8,24.4,.7]]){p('auvent',x,z,r,0);for(const i of[-.8,0,.8])W.solid(L,x+Math.cos(r)*i,z-Math.sin(r)*i,.42)}
  for(const[x,z,s]of[[22.6,30.4,1],[38.8,31.6,.9],[17.4,35.4,1.1],[34,38.4,1],[44,34,1.15]])p('palmier',x,z,x*2,.3,s);
  for(const[x,z]of[[26.6,21.6],[30.8,21.4],[37.6,27],[21.4,34],[40.4,39]])lum(L,'brasero',x,z,0,1.5,.45);for(const[x,z]of[[37.8,22.8],[33.4,33.6],[24,23.4],[28.6,36.4],[42.4,29]])p('jarre',x,z,x,.4,1.1);p('banniere',25.4,20.6,0,.15);p('banniere',32,20.6,0,.15);p('tonneau',42,27,0,.4);p('caisse',38.4,23.4,.3,.45);p('caisse',39,24.4,1,.45);p('charrette',19.4,38.6,.8,1)},
 marais(L,V){const p=L.outil;commun(L,V,0x4c5a5a);{const g=new THREE.PlaneGeometry(110,110).rotateX(-1.5708),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x07161a,roughness:.22,metalness:.2,emissive:0x020a0d}));m.position.set(30,-.34,30);m.receiveShadow=true;L.group.add(m)}
  for(let i=-3;i<4;i++)for(let j=-1;j<2;j++)if(Math.abs(i)<3||!j){const m=p('ponton',30+i*2.02,29+j*2.02,(i+j)%2?1.571:0,0,1.04);m.position.y=-.02;m.scale.y=.45}
  for(const[x,z,r]of[[12.4,31,.6],[43.6,36.4,2.2],[33.6,42.4,1.2],[13,38.6,-.5],[40.4,41,.2]]){const m=p('barque',x,z,r,0,1.15);m.position.y=-.36;const b=L.barq=L.barq||[];b.push(m)}
  p('filet',25,24.4,.5,0);p('filet',36.6,30.2,1.9,0);W.solid(L,25,24.4,.6);W.solid(L,36.6,30.2,.6);for(const[x,z,r]of[[24.6,31.8,2],[34.6,26,0],[29.6,34.6,1],[20.6,32,1.4],[39.8,33,3.2],[30.4,20.4,-.4]])lum(L,'lanterne',x,z,r,1.35,.22,0,0,0x70e0ff);
  p('tonneau',35.4,22.4,0,.4);p('tonneau',36.2,23.1,0,.4);p('caisse',31.4,22,.5,.45);p('caisse',40.2,29.2,.2,.45);p('jarre',34.8,34,0,.4)},
 bastion(L,V){const p=L.outil;commun(L,V,0x7c8494);p('statue',31.4,29.2,.785,.8,1.25);p('donjon',42.4,21.4,-.5,1.5,1.05);p('donjon',18.2,21.6,.4,1.5,1);p('donjon',26.6,16.6,.2,1.5,.9);p('donjon',32.6,16.6,-.2,1.5,.9);
  for(const[x,z]of[[28,26.4],[35.2,31],[22.6,34.6],[33.4,22],[40,34.4],[27.4,21.6]])lum(L,'brasero',x,z,0,1.7,.45);p('banniere',27.4,19.6,0,.15);p('banniere',31.8,19.6,0,.15);p('banniere',29.4,30.8,.785,.15);p('banniere',33.4,30.6,.785,.15);
  p('auvent',36.4,22.8,.1,0);for(const i of[-.8,0,.8])W.solid(L,36.4+i,22.8,.4);for(const[x,z,s]of[[17,34.6,.9],[43.6,36.6,1],[37,40,.8]])p('sapin',x,z,x,.4,s);p('caisse',39,24.6,.3,.45);p('caisse',39.6,25.6,1,.45);p('tonneau',42.6,29,0,.4);p('rocneige',20.4,38.4,1,.9,.8);p('charrette',34.6,37.4,1.9,1)}};
