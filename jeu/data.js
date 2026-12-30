/* VALMORNE — données : objets, ensembles, compétences, monstres, zones. Tout l'équilibrage est ici. */
'use strict';
/* le hasard du jeu, séparé de celui de three.js : cartes.js peut le rendre répétable */
let HASF=Math.random;const HAS=()=>HASF();
const rnd=(a=1,b)=>b===undefined?HAS()*a:a+HAS()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(HAS()*a.length)], clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;

/* ---- Statistiques des objets : libellé, puis bornes [min,max] ; k = croît avec le niveau ---- */
const STATS={
 ed:['+{} % de dégâts',10,30], feu:['+{} % de dégâts de feu',8,22], fou:['+{} % de dégâts de foudre',8,22],
 ias:['+{} % de vitesse d’attaque',5,15], cast:['+{} % de vitesse de pose des pièges',5,15], crit:['+{} % de chances de coup critique',2,6],
 vie:['+{} à la vie',6,14,1], mana:['+{} à l’essence',4,9,1], forc:['+{} à la force',2,6,1], dex:['+{} à la dextérité',2,6,1], vit:['+{} à la vitalité',2,6,1], ene:['+{} à l’énergie',2,6,1],
 defp:['+{} % de défense',10,40], rF:['Résistance au feu +{} %',6,20], rL:['Résistance à la foudre +{} %',6,20], rC:['Résistance au froid +{} %',6,20], rP:['Résistance au poison +{} %',6,20], rA:['Toutes les résistances +{} %',4,11],
 mf:['+{} % de chances de trouver mieux',6,20], gf:['+{} % d’or',15,50], ms:['+{} % de vitesse de marche',5,14], ll:['{} % de vie volée par coup',1,4], reg:['Régénère {} vie par seconde',1,3,1], esq:['+{} % d’esquive',2,6],
 sk:['+{} à toutes les compétences',1,1], thorn:['Renvoie {} dégâts',3,8,1], ex:['{} % de chances d’explosion à la mort d’un ennemi',5,12], pieges:['+{} piège en même temps',1,1],
 gel:['{} % de chances de glacer l’ennemi frappé',3,8], ecl:['{} % de chances de foudroyer autour de toi en frappant',3,8], pen:['Ignore {} % des résistances ennemies',5,12]
};
const statTxt=(k,v)=>STATS[k][0].replace('{}',v).replace('+-','−');
const PFX={ed:'de cruauté',feu:'de brasier',fou:'d’orage',ias:'de vivacité',cast:'d’adresse',crit:'de précision',vie:'de vigueur',mana:'de mystère',forc:'du taureau',dex:'du lynx',vit:'de l’ours',ene:'du sage',defp:'de fer',rF:'de braise',rL:'de cuivre',rC:'de givre',rP:'de lierre',rA:'de prisme',mf:'du pilleur',gf:'d’avarice',ms:'du coureur',ll:'du vampire',reg:'de sève',esq:'du voile',pen:'de rupture',thorn:'d’épines'};

const SLOTS=['arme','casque','torse','bouclier','gants','ceinture','bottes','anneau','anneau2','amulette'];
const SLOTN={arme:'Arme',casque:'Tête',torse:'Torse',bouclier:'Bouclier',gants:'Mains',ceinture:'Taille',bottes:'Pieds',anneau:'Anneau',anneau2:'Anneau',amulette:'Cou'};
const RAR={normal:{n:'Normal',c:'#d8d2c4'},magique:{n:'Magique',c:'#7f92ff'},rare:{n:'Rare',c:'#f4e06a'},ensemble:{n:'Ensemble',c:'#3fdc4c'},unique:{n:'Unique',c:'#d0a45c'}};

/* ---- Compétences : trois voies, et des liens entre elles ---- */
const VOIES={feu:{n:'Voie du feu',c:'#ff8a40',t:'Brûle les foules et fait sauter les corps. Redoutable contre les morts-vivants, freinée par les démons.'},orage:{n:'Voie de l’orage',c:'#8fb4ff',t:'Pièges et éclairs qui sautent d’une cible à l’autre. Redoutable contre les démons, freinée par les bêtes.'},ombre:{n:'Voie de l’ombre',c:'#c8a0ff',t:'Griffes, poison et mouvement. Redoutable contre les bêtes et les vivants, freinée par les morts-vivants.'},'':{n:'Commun',c:'#d8c8a0',t:'Utile à toutes les voies.'}};
const SKILLS={
 griffe:{n:'Taillade',i:'claw',vo:'ombre',lv:1,k:'Clic',d:s=>`Frappe tout ce qui est devant toi : ${s.pc} % des dégâts de l’arme. Rend 3 essence par ennemi touché.`,m:0,cd:0,b:100,g:14},
 feu:{n:'Sillage de feu',i:'fire',vo:'feu',lv:1,d:s=>`Un éventail de flammes traverse les rangs ennemis et brûle le sol : ${s.pc} % en dégâts de feu.`,m:6,cd:.42,b:62,g:11},
 cendres:{n:'Cendres ardentes',i:'braise',vo:'feu',lv:5,p:1,d:s=>`Passif : tes dégâts de feu brûlent encore l’ennemi, pour ${s.v} % du coup en 3 secondes.`,v:p=>p?14+p*5:0},
 cadavre:{n:'Déflagration',i:'boom',vo:'feu',lv:7,d:s=>`Fait exploser les cadavres proches de la cible : ${s.pc} % chacun, et jusqu’à 5 % de la vie du mort.`,m:10,cd:1.4,b:95,g:12},
 meteore:{n:'Pluie de cendres',i:'meteor',vo:'feu',lv:14,d:s=>`Six rochers en feu s’écrasent sur la zone visée : ${s.pc} % chacun en dégâts de feu.`,m:18,cd:3,b:125,g:16},
 foudre:{n:'Sentinelle d’orage',i:'bolt',vo:'orage',lv:4,d:s=>`Pose un piège qui foudroie en ligne : ${s.pc} % par éclair. ${s.nb} pièges à la fois.`,m:9,cd:.35,b:58,g:10},
 nova:{n:'Couronne d’orage',i:'nova',vo:'orage',lv:6,d:s=>`Un anneau d’éclairs frappe tout ce qui t’entoure : ${s.pc} % en dégâts de foudre.`,m:12,cd:1.1,b:115,g:15},
 chaine:{n:'Fouet d’éclair',i:'chain',vo:'orage',lv:12,d:s=>`Un éclair bondit d’un ennemi à l’autre : ${s.pc} % à ${s.sauts} cibles au plus.`,m:7,cd:.45,b:120,g:15},
 bond:{n:'Pas de l’ombre',i:'dash',vo:'ombre',lv:2,d:s=>`Traverse les ennemis en un éclair, sans subir de dégâts : ${s.pc} % à ceux que tu croises.`,m:5,cd:2.6,b:90,g:10},
 venin:{n:'Lames venimeuses',i:'venom',vo:'ombre',lv:3,p:1,d:s=>`Passif : tes coups de griffes empoisonnent pour ${s.v} % des dégâts en 3 secondes.`,v:p=>p?20+p*12:0},
 voile:{n:'Voile fuyant',i:'veil',vo:'ombre',lv:6,p:1,d:s=>`Passif : ${s.v} % de chances d’esquiver un coup.`,v:p=>p?Math.round(38*(1-Math.pow(.88,p))):0},
 danse:{n:'Danse des lames',i:'spin',vo:'ombre',lv:9,d:s=>`Tu tournoies pendant une seconde, en restant libre de tes mouvements : ${s.pc} % à tout ce qui t’approche, huit fois.`,m:10,cd:2.2,b:46,g:6.5},
 double:{n:'Double d’ombre',i:'twin',vo:'ombre',lv:11,d:s=>`Appelle ton ombre pendant 40 secondes. Elle attaque avec ${s.pc} % de tes dégâts et attire les coups.`,m:25,cd:12,b:60,g:9},
 marque:{n:'Marque funeste',i:'mark',vo:'',lv:10,d:s=>`Maudit la zone visée pendant 7 secondes : les ennemis y subissent ${s.v} % de dégâts en plus et perdent 40 points de résistance, quelle qu’elle soit.`,m:9,cd:1.2,b:0,g:0,v:p=>p?10+p*2:0},
 sang:{n:'Sang-froid',i:'drop',vo:'',lv:9,p:1,d:s=>`Passif : +${s.v} % de vie maximale et de récupération d’essence.`,v:p=>p*5}
};
/* liens : chaque point placé dans la compétence de gauche renforce celle de droite (en %) */
const LIENS={feu:{cadavre:3,meteore:3,cendres:2},cadavre:{feu:3,cendres:2},meteore:{feu:4,cadavre:2},foudre:{nova:3,chaine:3},nova:{foudre:3,chaine:3},chaine:{foudre:3,nova:3},griffe:{danse:3,venin:2,bond:2},bond:{griffe:3,voile:2},danse:{griffe:4,bond:2,venin:2},double:{griffe:3,bond:2}};
/* postures : une seule à la fois, gratuite, pour toi et ton mercenaire */
const POSTURES={
 lame:{n:'Posture de la lame',lv:4,c:'#ff6a50',el:'feu',t:l=>`+${20+Math.floor(l/4)} % de dégâts pour toi et ton mercenaire.`},
 vent:{n:'Posture du vent',lv:8,c:'#8fd0ff',el:'froid',t:l=>`+${12+Math.floor(l/10)} % de vitesse de marche, d’attaque et de pose.`},
 pierre:{n:'Posture de la pierre',lv:12,c:'#d8c090',el:'or',t:l=>`−${16+Math.floor(l/8)} % de dégâts subis, +10 à toutes les résistances.`},
 soif:{n:'Posture de la soif',lv:18,c:'#c0304a',el:'sang',t:l=>'Chaque ennemi abattu te rend 2 % de ta vie et 3 essence.'}};

/* ---- Monstres : corps (forme), vie/dégâts/vitesse relatifs ---- */
const MOBS={
 os:{n:'Ossement',f:'os',hp:1,d:1,v:2.7,r:1.5}, archer:{n:'Archer d’os',f:'osarc',hp:.75,d:.8,v:2.5,r:10,shot:'phys'}, goule:{n:'Goule',f:'goule',hp:.9,d:.85,v:4.3,r:1.4},
 colosse:{n:'Colosse cousu',f:'colosse',hp:3.4,d:1.9,v:1.8,r:2.2,s:1.45}, officiant:{n:'Officiant',f:'mage',hp:.9,d:1.05,v:2.3,r:9,shot:'feu',rez:1},
 araignee:{n:'Tisseuse',f:'araignee',hp:.85,d:.8,v:4,r:1.6,el:'poison'}, cracheuse:{n:'Cracheuse',f:'araigneev',hp:.8,d:.8,v:2.8,r:8,shot:'poison'}, couvee:{n:'Couvée',f:'araignee',hp:.3,d:.45,v:4.8,r:1.2,s:.55,el:'poison'},
 scarabee:{n:'Scarabée-foudre',f:'scarabee',hp:1.5,d:1,v:2.6,r:1.7,el:'foudre'}, pillard:{n:'Pillard des sables',f:'pillard',hp:1.1,d:1.15,v:3.3,r:1.7}, momie:{n:'Embaumé',f:'momie',hp:1.9,d:1.3,v:1.7,r:1.6,el:'poison'},
 noye:{n:'Noyé',f:'noye',hp:1.4,d:1.1,v:2.6,r:1.6,el:'froid'}, spectre:{n:'Spectre',f:'spectre',hp:.8,d:1.05,v:3,r:8,shot:'froid'}, prophete:{n:'Prophète des eaux',f:'mageb',hp:1,d:1.1,v:2.3,r:9,shot:'foudre'},
 loup:{n:'Loup des brumes',f:'loup',hp:.8,d:.85,v:5.2,r:1.6,s:1.05}, brule:{n:'Brûlé',f:'goule',hp:1,d:1,v:3.9,r:1.4,el:'feu',c:[.42,.22,.18],lu:'feu'}, incendiaire:{n:'Incendiaire',f:'pillard',hp:1.1,d:1,v:3,r:8,shot:'feu',c:[.8,.5,.42]},
 loupb:{n:'Loup des cimes',f:'loup',hp:1,d:.95,v:5.2,r:1.6,s:1.15,el:'froid',c:[2.3,2.5,2.9]}, ogre:{n:'Ogre des cimes',f:'colosse',hp:3.2,d:1.8,v:2,r:2.2,s:1.5,c:[.95,1.15,1.45]}, gele:{n:'Pèlerin gelé',f:'noye',hp:1.3,d:1.05,v:2.6,r:1.6,el:'froid',c:[1.5,1.8,2.2]},
 gardien:{n:'Gardien de pierre',f:'gardien',hp:7,d:1.6,v:2.6,r:2.1,s:1.35}, mimique:{n:'Coffre vorace',f:'mimic',hp:4.5,d:1.5,v:4,r:1.8,s:1.1}, grippe:{n:'Grippe-sou',f:'cornu',hp:4,d:0,v:6.4,r:0,s:.95,c:[2.6,1.7,.35],lu:'or'},
 rodeur:{n:'Le Rôdeur',f:'goule',hp:15,d:1.7,v:3.7,r:1.9,s:1.75},
 diablotin:{n:'Cornu',f:'cornu',hp:.7,d:.95,v:4.4,r:1.4,el:'feu'}, forgeur:{n:'Maître-braise',f:'maitre',hp:2.6,d:1.7,v:2.4,r:2,s:1.3,el:'feu'}, sorcier:{n:'Souffle-cendre',f:'magef',hp:1,d:1.2,v:2.4,r:9.5,shot:'feu'}
};
const BOSS={
 mordrain:{n:'Mordrain l’Enseveli',t:'Roi des cryptes',f:'roi',hp:28,d:2,v:2.6,r:2.8,s:1.75,mv:[['frappe',3],['appel',9,'os',4],['anneau',6,'phys',14]],res:{poison:40}},
 ysmelda:{n:'Ysmelda, Mère des Soies',t:'Reine tisseuse',f:'reine',hp:42,d:1.9,v:3.4,r:3,s:2.5,mv:[['flaques',5,'poison'],['appel',8,'couvee',6],['charge',6]],el:'poison',res:{poison:70}},
 kharoum:{n:'Khar-Oum, l’Enfoui',t:'Dévoreur de caravanes',f:'enfoui',hp:52,d:2.3,v:3.2,r:3,s:2.3,mv:[['charge',4.5],['frappe',3.5],['anneau',7,'froid',18]],el:'froid',res:{froid:60}},
 hierophante:{n:'Le Hiérophante Noyé',t:'Voix du temple',f:'hiero',hp:56,d:2,v:2.6,r:10,s:1.7,shot:'foudre',mv:[['rayon',4,'foudre'],['saut',6],['appel',11,'spectre',3],['anneau',6,'froid',20]],res:{foudre:50}},
 azgaroth:{n:'Azgaroth, Cœur de Forge',t:'Seigneur de la fournaise',f:'azgaroth',hp:75,d:2.4,v:3,r:3.4,s:2.2,mv:[['meteores',5,'feu'],['rayon',6,'foudre'],['anneau',5,'feu',26],['frappe',3]],el:'feu',res:{feu:60}}
};
const ELITES={rapide:'Extra rapide',feu:'Ardent',foudre:'Foudroyant',froid:'Glacial',pierre:'Peau de pierre',vampire:'Vampirique',maudit:'Coup maudit',saut:'Se téléporte',meneur:'Meneur',soigneur:'Soigneur'};
const ENOM=[['Croc','Fiel','Os','Suie','Ronce','Plaie','Râle','Givre'],['-Noir',' le Muet',' l’Avide','-Fendu',' Sans-Nom',' le Tors','-Vif',' l’Aveugle']];

/* ---- Zones ---- */
const ZONES=[
 {n:'Cryptes de Valmorne',e:['Les ossuaires','Le tombeau du roi'],th:'crypte',m:['os','archer','goule','officiant','colosse'],boss:'mordrain'},
 {n:'Nids de Soie',e:['Les boyaux','La couveuse'],th:'grotte',m:['araignee','cracheuse','goule','couvee'],boss:'ysmelda'},
 {n:'Sables Ensevelis',e:['La nécropole','Le puits creusé'],th:'sable',m:['scarabee','pillard','momie','archer'],boss:'kharoum'},
 {n:'Temple Noyé',e:['Les bassins','Le saint des eaux'],th:'temple',m:['noye','spectre','prophete','colosse'],boss:'hierophante'},
 {n:'Forge des Damnés',e:['Les coulées','Le cœur de forge'],th:'forge',m:['diablotin','forgeur','sorcier','os'],boss:'azgaroth'}
];
/* plein air : une seule carte par région, ouverte quand on avance dans l’aventure (ap = zones vaincues dans la difficulté) */
ZONES[6]={n:'Lande de Valmorne',e:['La lande brumeuse'],th:'lande',m:['loup','os','archer','goule'],ap:0,vers:0};
ZONES[7]={n:'Bourg-en-Cendres',e:['Le bourg en flammes'],th:'bourg',m:['brule','incendiaire','diablotin','goule'],ap:2,vers:2};
ZONES[9]={n:'Bois de Sylvemorte',e:['La forêt qui file'],th:'foret',m:['loup','araignee','cracheuse','goule'],ap:1,vers:1};
ZONES[10]={n:'Marais du Havre',e:['Les eaux dormantes'],th:'palud',m:['noye','spectre','cracheuse','goule'],ap:3,vers:3};
ZONES[8]={n:'Cime du Serment',e:['Le sommet enneigé'],th:'cime',m:['loupb','gele','ogre','spectre'],ap:4,vers:4};
/* autels : un pouvoir pendant 30 secondes */
const ALTARS={fureur:{n:'Autel de fureur',t:'Dégâts +60 %',c:0xff4020},hate:{n:'Autel de célérité',t:'Vitesse +40 %',c:0xffd040},egide:{n:'Autel d’égide',t:'Dégâts subis −50 %',c:0x60a0ff},fortune:{n:'Autel de fortune',t:'Meilleur butin, plus d’or',c:0x50e060},source:{n:'Autel de source',t:'Vie et essence se régénèrent vite',c:0xc070ff}};
const MERC=l=>120+l*l*2+l*40; /* prix du mercenaire */
/* paliers, d'après Diablo II : résistances −40 puis −100, expérience perdue à la mort, vol de vie et gel affaiblis, sorts plus chers, monstres plus vifs ; les dégâts montent plus vite que la vie */
const PALIER=[{pen:0,xp:0,vol:1,gel:1,cout:1,cad:1,v:1.12,cote:.3,reg:0,plus:10,xpm:.9,pot:3.5,sou:.38,cri:6.5,vis:.35,stf:.5,tete:.5,saut:.5},{pen:40,xp:.05,vol:.5,gel:.5,cout:1.15,cad:.88,v:1.22,cote:.45,reg:.01,plus:10,xpm:.75,pot:5,sou:.34,cri:8,vis:.65,stf:.9,tete:.65,saut:.7},{pen:100,xp:.1,vol:.33,gel:.25,cout:1.3,cad:.78,v:1.32,cote:.6,reg:.02,plus:10,xpm:.65,pot:6.5,sou:.3,cri:9.5,vis:.85,stf:1.4,tete:.8,saut:.9}];
const RAMPE=[3,2.2]; /* ce que les monstres gagnent en vie et en dégâts entre les niveaux 3 et 14, en plus de leur croissance normale */
const DUR=[{hp:1.6,d:1.5},{hp:2.5,d:3},{hp:3.8,d:2.5}]; /* dureté des monstres : Normal, Cauchemar, Enfer */
/* au téléphone on vise et on esquive moins bien : le mode Normal y est un peu plus doux */
if(typeof TEL!=='undefined'&&TEL){DUR[0]={hp:1.3,d:1.15};Object.assign(PALIER[0],{saut:.3,vis:.2,v:1.05})}
const wpKey=(d,z,f)=>z>10?1000+d*100+z:z>5?200+d*10+z:d*10+z*2+f; /* une balise par niveau : 10 par difficulté */
const PARCH=l=>8+l*2;
const DIFF=['Normal','Cauchemar','Enfer'];
/* niveau des monstres : suit l'héroïne, entre le plancher de la région et son plafond */
const niveauZone=(d,z,f,lv)=>{const b=areaLevel(d,z,f);return Math.min(62,b+Math.max(0,Math.min(PALIER[d].plus,lv+1-b)))};
const areaLevel=(d,z,f)=>z===5?50:z>10?Math.round(1+d*16+ZONES[z].a*3+.3+ZONES[z].r*.3):z>5?1+d*16+{6:0,9:3,7:6,10:9,8:12}[z]:Math.round(1+d*16+z*3+f*1.5);
const mobHp=l=>20*Math.pow(1.135,l)*(1+RAMPE[0]*Math.max(0,Math.min(1,(l-3)/11))), mobDmg=l=>6*Math.pow(1.069,l)*(1+RAMPE[1]*Math.max(0,Math.min(1,(l-3)/9))), mobXp=l=>2.1*Math.pow(1.13,l), xpNeed=l=>Math.round(210*Math.pow(1.13,l)*(1+l*.02)), wDmg=l=>6*Math.pow(1.1,l);

/* ================= PIERRES : gemmes, runes et combinaisons ================= */
/* châsses : jusqu'à 6 sur les armes (selon la famille), les armures et les boucliers, 4 sur les casques, 2 sur gants, ceinture et bottes, 1 sur les bijoux */
const CHFAM={griffe:3,dague:3,jet:2,epee:4,masse:5,hache:6,lance:6,faux:6,arc:6,baton:6,diademe:3,masque:3,targe:4,crane:4,grimoire:4,ecu:5,pavois:6},CHSLOT={arme:3,casque:4,torse:6,bouclier:4,gants:2,ceinture:2,bottes:2,anneau:1,amulette:1};
const chMax=it=>CHFAM[famille(it)]||CHSLOT[it.slot]||0;
function chasses(it){const m=Math.min(chMax(it),it.l<10?2:it.l<22?3:it.l<36?4:it.l<46?5:6);if(m&&it.ch===undefined){const b=it.slot==='anneau'||it.slot==='amulette',p=b?.16:it.rar==='normal'?.55:.4;it.ch=HAS()<p?1+Math.floor(Math.pow(HAS(),it.rar==='normal'?1.15:1.6)*m):0;if(it.ch)it.g=[]}return it}
const PIERRES={},RUNES=[];
{const G=[['rubis','rubis','m','#e0342c',{feu:[7,14,24]},{vie:[5,10,16]},{rF:[10,18,30]}],['saphir','saphir','m','#3c6cf0',{ene:[2,5,9]},{mana:[4,8,14]},{rC:[10,18,30]}],['topaze','topaze','f','#f0b428',{fou:[7,14,24]},{mf:[6,12,22]},{rL:[10,18,30]}],['emeraude','émeraude','f','#2cc060',{crit:[2,4,7]},{dex:[2,5,9]},{rP:[10,18,30]}],['amethyste','améthyste','f','#a050e0',{ed:[8,15,26]},{esq:[1,3,5]},{defp:[12,25,45]}],['diamant','diamant','m','#e8f4ff',{ias:[4,8,14]},{ene:[3,6,10]},{rA:[4,7,12]}]];
 for(const[k,n,g,c,a,t,b]of G)for(let i=1;i<4;i++){const v=o=>Object.fromEntries(Object.entries(o).map(([q,l])=>[q,l[i-1]])),N=n[0].toUpperCase()+n.slice(1);PIERRES[k+i]={k:k+i,t:'gemme',q:i,fam:k,c,n:i===1?'Éclat d'+(/^[éa]/.test(n)?'’':'e ')+n:N+' '+(i===2?'taillé':'parfait')+(g==='f'?'e':''),lv:[1,12,26][i-1],arme:v(a),casque:v(t),corps:v(b)}}
 /* trente runes, de la plus humble à la plus rare : [clé, nom, niveau, arme, casque et bijoux, torse, bouclier, gants, ceinture et bottes] */
 const R=[['vorn','Vorn',1,{ed:12},{vie:8},{defp:18}],['ald','Ald',2,{dex:4},{mana:6},{rP:12}],['keth','Keth',3,{feu:14},{rF:14},{rF:16}],['brek','Brek',4,{forc:3},{vit:3},{thorn:5}],['isk','Isk',5,{gel:7},{mana:7},{rC:16}],['dorn','Dorn',6,{crit:3},{rP:14},{vie:6}],['fey','Fey',7,{mana:6},{ene:4},{esq:2}],['thar','Thar',8,{fou:16},{cast:7},{rL:16}],['grim','Grim',9,{ed:17},{forc:4},{defp:26}],['hald','Hald',10,{ias:8},{dex:4},{vit:4}],
  ['nehl','Nehl',11,{crit:4},{dex:5},{esq:3}],['jorr','Jorr',13,{vie:10},{vie:12},{vie:12}],['krah','Krah',14,{gel:9},{rC:22},{rC:22}],['rum','Rûm',15,{ll:3},{reg:1},{reg:2}],['lun','Lun',17,{mf:14},{mf:14},{mf:10}],['morn','Morn',18,{feu:22},{rF:22},{rF:22}],['zael','Zael',20,{ias:12},{mf:18},{ms:5}],['norr','Norr',22,{fou:24},{rL:22},{rL:22}],['prak','Prak',24,{pen:8},{crit:4},{thorn:12}],['ushar','Ushar',26,{ex:10},{ene:8},{thorn:9}],
  ['quor','Quor',28,{ed:34},{vit:8},{defp:45}],['sif','Sif',30,{ll:4},{reg:3},{reg:4}],['myrr','Myrr',33,{ecl:8},{rA:7},{rA:9}],['tyr','Tyr',35,{crit:8},{crit:5},{esq:5}],['ulf','Ulf',37,{ias:18},{ms:5},{ms:7}],['vael','Vaël',39,{feu:36},{ene:12},{rA:10}],['oghm','Oghm',42,{sk:1},{sk:1},{sk:1}],['wyr','Wyr',44,{ecl:14},{rA:11},{rA:12}],['xan','Xan',47,{pen:16},{vie:25},{dr:4}],['yth','Yth',50,{ed:60},{ed:20},{dr:5}]];
 for(const[k,n,lv,a,t,b]of R){PIERRES[k]={k,t:'rune',n:'Rune '+n,c:'#ffb45a',lv,arme:a,casque:t,corps:b,nu:n};RUNES.push(k)}}
const effet=(k,slot)=>{const p=PIERRES[k];return slot==='arme'?p.arme:slot==='casque'||slot==='anneau'||slot==='amulette'?p.casque:p.corps};
/* combinaisons secrètes : les bonnes runes, dans le bon ordre, dans un objet qui a exactement ce nombre de châsses */
const MOTS=[
 {id:'braise',n:'Braise vive',s:['arme'],r:['keth','vorn'],st:{feu:35,ed:20,ex:10},i:'Une arme. Le feu d’abord, la force ensuite.'},
 {id:'rempart',n:'Double rempart',s:['torse','bouclier'],r:['vorn','vorn'],st:{defp:60,rA:8,vie:12},i:'De quoi te couvrir. Deux fois la même pierre, la plus humble.'},
 {id:'veille',n:'Longue veille',s:['casque'],r:['isk','vorn'],st:{vie:16,rC:25,reg:2},i:'Un casque. Le givre, puis la première des runes.'},
 {id:'gelnoir',n:'Gel noir',s:['arme'],r:['isk','nehl'],st:{gel:18,crit:7,ed:25,pen:12},i:'Une arme. Le givre précède l’œil juste.'},
 {id:'orage',n:'Orage captif',s:['arme'],r:['thar','keth','thar'],st:{fou:55,ecl:16,cast:12,pen:10},i:'Une arme à trois châsses. La braise prise entre deux éclairs.'},
 {id:'corbeau',n:'Œil du corbeau',s:['casque'],r:['nehl','zael'],st:{mf:45,crit:5,esq:4},i:'Un casque. L’œil juste, puis la main vive.'},
 {id:'ecorce',n:'Vieille écorce',s:['torse'],r:['rum','isk','vorn'],st:{reg:6,rA:16,vie:30},i:'Une armure à trois châsses. Le sang, le givre, la force.'},
 {id:'soif',n:'Soif éternelle',s:['arme'],r:['rum','nehl','rum'],st:{ll:6,ias:18,ed:45},i:'Une arme à trois châsses. Le sang ouvre et ferme la marche.'},
 {id:'vents',n:'Miroir des vents',s:['bouclier'],r:['thar','zael'],st:{esq:9,ms:10,rL:30,thorn:18},i:'Un bouclier. L’éclair, puis la main vive.'},
 {id:'roi',n:'Brasier du roi',s:['arme'],r:['keth','ushar','keth'],st:{feu:85,ex:25,sk:1,pen:18},i:'Une arme à trois châsses. La ruine couchée entre deux braises.'},
 {id:'hiver',n:'Serment d’hiver',s:['arme'],r:['isk','myrr','isk'],st:{gel:30,ecl:18,ed:75,pen:20},i:'Une arme à trois châsses. La tempête dort entre deux givres.'},
 {id:'muette',n:'Couronne muette',s:['casque'],r:['oghm','myrr'],st:{sk:2,rA:18,mana:20},i:'Un casque. La plus rare des runes, puis la tempête.'},
 {id:'coeur',n:'Cœur ancien',s:['torse'],r:['oghm','ushar','myrr'],st:{sk:2,rA:22,vie:45,ex:15},i:'Une armure à trois châsses. Les trois dernières runes, la plus rare en tête, la tempête en queue.'},
 {id:'sangp',n:'Premier sang',s:['arme'],r:['ald','brek'],st:{ed:22,crit:4,ll:2}},
 {id:'ronce',n:'Dent de ronce',s:['arme'],r:['brek','dorn'],st:{crit:6,sai:15,vit:3}},
 {id:'glas',n:'Glas des morts',s:['arme'],r:['dorn','grim'],st:{vmo:45,etr:10,ed:15}},
 {id:'aube',n:'Aube rouge',s:['arme'],r:['grim','hald','ald'],st:{ed:45,ias:12,dex:4}},
 {id:'loups',n:'Griffe du loup',s:['arme'],r:['krah','hald','dorn'],st:{ias:20,sai:25,ed:35,vbe:30}},
 {id:'vents4',n:'Quatre vents',s:['arme'],r:['thar','hald','isk','hald'],st:{ias:25,fou:40,gel:12,ms:8}},
 {id:'cendre',n:'Cendre et sang',s:['arme'],r:['morn','rum','morn','grim'],st:{feu:70,ll:4,ex:20,ed:40}},
 {id:'tempete',n:'Œil de tempête',s:['arme'],r:['norr','nehl','norr','thar'],st:{fou:85,ecl:18,cast:18,pen:12}},
 {id:'faucheuse',n:'La Faucheuse',s:['arme'],r:['quor','nehl','zael','sif','grim'],st:{ed:110,ias:20,crit:8,ll:5}},
 {id:'dernierh',n:'Dernier hiver',s:['arme'],r:['krah','isk','krah','myrr','quor'],st:{gel:35,ed:100,pen:20,rC:30}},
 {id:'pieges',n:'Nuit des pièges',s:['arme'],r:['thar','norr','zael','norr','wyr'],st:{fou:110,pieges:1,cast:30,sk:1}},
 {id:'souffle',n:'Souffle du brasier',s:['arme'],r:['morn','keth','vael','morn','ushar','keth'],st:{feu:150,ex:30,pen:25,sk:2}},
 {id:'couronnes',n:'Trois Couronnes',s:['arme'],r:['wyr','oghm','yth','xan','oghm','wyr'],st:{sk:3,ed:160,ecl:20,ll:6,ias:25}},
 {id:'clair',n:'Pensée claire',s:['casque'],r:['fey','ald'],st:{mana:14,ene:6,ek:2}},
 {id:'regard',n:'Regard de givre',s:['casque'],r:['krah','nehl','fey'],st:{rC:30,crit:6,esq:4}},
 {id:'chant',n:'Chant des morts',s:['casque'],r:['lun','jorr','lun'],st:{mf:50,vie:20,vmo:25}},
 {id:'sage',n:'Tiare du sage',s:['casque'],r:['fey','hald','vael','fey'],st:{sk:1,ene:12,mana:20,cast:12}},
 {id:'brisee',n:'Couronne brisée',s:['casque'],r:['oghm','tyr','wyr','yth'],st:{sk:3,rA:22,crit:10}},
 {id:'vmaille',n:'Vieille maille',s:['torse'],r:['brek','grim'],st:{defp:70,vit:5,thorn:8}},
 {id:'peau',n:'Peau de loup',s:['torse'],r:['hald','krah','jorr'],st:{vie:30,rC:30,ms:6}},
 {id:'muraille',n:'Muraille',s:['torse'],r:['grim','quor','brek','dorn'],st:{defp:120,vie:35,dr:6}},
 {id:'prisme',n:'Prisme',s:['torse'],r:['morn','norr','krah','dorn'],st:{rF:30,rL:30,rC:30,rP:30}},
 {id:'manteau',n:'Manteau de cendres',s:['torse'],r:['vael','morn','ulf','jorr','ushar'],st:{feu:50,rF:35,esq:7,vie:50,ms:8}},
 {id:'neant',n:'Pas du néant',s:['torse'],r:['zael','ulf','tyr','xan','ulf','yth'],st:{sk:2,ms:20,esq:10,rA:20,ed:40}},
 {id:'sel',n:'Rempart de sel',s:['bouclier'],r:['dorn','jorr','dorn'],st:{rP:30,vie:25,rA:6}},
 {id:'muet',n:'Gardien muet',s:['bouclier'],r:['quor','brek','tyr','sif'],st:{blo:10,dr:6,defp:80,reg:4}},
 {id:'soleil',n:'Soleil levant',s:['bouclier'],r:['vael','rum','morn','wyr','zael'],st:{rA:25,rF:30,reg:6,vie:40}},
 {id:'rempartd',n:'Dernier rempart',s:['bouclier'],r:['xan','quor','oghm','sif','wyr','yth'],st:{sk:2,rA:30,dr:10,defp:150,vie:60}},
 {id:'voleuse',n:'Mains de voleuse',s:['gants'],r:['lun','ald'],st:{mf:25,gf:50,dex:3}},
 {id:'poigne',n:'Poigne ferme',s:['gants'],r:['hald','grim'],st:{ias:15,ed:15}},
 {id:'doigts',n:'Doigts de foudre',s:['gants'],r:['thar','hald'],st:{cast:15,fou:20,mana:5}},
 {id:'serres',n:'Serres du maître',s:['gants'],r:['tyr','ulf'],st:{crit:8,ias:18,ll:2}},
 {id:'sangle',n:'Sangle du troll',s:['ceinture'],r:['jorr','rum'],st:{vie:22,reg:3}},
 {id:'fer',n:'Ceinturon de fer',s:['ceinture'],r:['brek','quor'],st:{defp:60,dr:4,vit:5}},
 {id:'noeud',n:'Nœud du sage',s:['ceinture'],r:['fey','sif'],st:{mana:18,reg:3,ene:8}},
 {id:'legers',n:'Pas légers',s:['bottes'],r:['hald','fey'],st:{ms:12,esq:3}},
 {id:'foulee',n:'Foulée de braise',s:['bottes'],r:['keth','hald'],st:{ms:10,rF:20,feu:12}},
 {id:'nord',n:'Vent du nord',s:['bottes'],r:['ulf','krah'],st:{ms:16,rC:30,esq:5}}];
const motDe=it=>it&&it.ch&&it.g&&it.g.length===it.ch?MOTS.find(m=>m.s.includes(it.slot)&&m.r.length===it.ch&&m.r.every((k,i)=>it.g[i]===k)):null;
/* pierre au hasard selon le niveau ; b = chance de rune */
const tirePierre=(l,b=.3)=>{if(HAS()<b){const c=Object.values(PIERRES).filter(p=>p.t==='rune'&&p.lv<=l+1);if(!c.length)return'rubis1';let w=c.map((p,i)=>Math.pow(.86,i)),x=HAS()*w.reduce((a,q)=>a+q,0);for(let i=0;i<c.length;i++){x-=w[i];if(x<=0)return c[i].k}return c[0].k}const q=l>=30&&HAS()<.2?3:l>=12&&HAS()<.4?2:1;return pick(['rubis','saphir','topaze','emeraude','amethyste','diamant'])+q};
/* ================= CHARMES ================= */
const CHST={vie:[4,9],mana:[3,7],rF:[4,9],rL:[4,9],rC:[4,9],rP:[4,9],rA:[2,4],mf:[4,9],ms:[2,4],crit:[1,2],ed:[4,9],feu:[4,10],fou:[4,10],gf:[10,25],dex:[1,3],esq:[1,2]};
const CHN=['Dent de loup','Osselet gravé','Griffe séchée','Clou de cercueil','Plume de corbeau','Médaille usée','Mèche nouée','Écaille ternie'];
function charme(l,b=0){const n=HAS()<.3+b?2:1,ks=Object.keys(CHST).sort(()=>HAS()-.5).slice(0,n),raw={},st={};for(const k of ks){raw[k]=ri(...CHST[k]);st[k]=scale(k,raw[k],l)}return{id:++_id,l,st,n:pick(CHN)+' '+PFX[ks[0]],i:ri(0,3),b:n>1}}
const SACH=8,COFH=10; /* sac : 10 cases sur 8 ; chaque onglet du coffre : 10 sur 10 */
const POCHE=c=>Math.min(10,4+Math.floor(c.lv/5)+(c.poche||0));
/* ================= MERCENAIRES ================= */
const MERCS={aldric:{n:'Aldric',f:'garde',t:'Garde. Solide, il attire les coups et assomme les groupes.',hp:1,d:1,r:0,q:'« Trente ans de garde, une bonne lame, et plus personne à protéger. »'},
 maelle:{n:'Maëlle',f:'maelle',t:'Archère. Elle tire de loin, vite, et ses flèches traversent.',hp:.62,d:.92,r:8.5,q:'« Tu m’as sortie de cette cage. Mes flèches sont à toi. »'},
 corvin:{n:'Frère Corvin',f:'corvin',t:'Moine. Il te soigne quand tu faiblis et appelle la foudre.',hp:.75,d:.7,r:7.5,q:'« Le bourg brûle, mais ceux que tu as sauvés prient pour toi. »'}};
/* ================= QUÊTES : une par région et par difficulté ================= */
const QUETES={
 6:{n:'L’archère des brumes',qui:'maelle',f:0,k:'cage',nb:1,but:'Délivre l’archère prisonnière des loups',txt:'Une archère des Veilleurs n’est pas rentrée. Des loups gardent sa cage à ciel ouvert, à l’autre bout de la lande.',fin:'« Je te dois la vie. Prends ces runes, Aubin saurait dire ce qu’elles valent ensemble. Et si tu veux un arc à tes côtés, demande. »',rec:'Maëlle devient mercenaire, deux runes'},
 0:{n:'Le copiste emmuré',qui:'aubin',f:0,k:'cage',nb:1,but:'Libère Aubin, le copiste, dans les ossuaires',txt:'Aubin copiait les noms des morts. Quelqu’un l’a enfermé avec eux.',fin:'« J’ai lu les vieux carnets. Certaines runes, posées dans le bon ordre, se réveillent. Je t’apprends tout ce que je sais. »',rec:'Deux runes, une remise à zéro gratuite'},
 1:{n:'Les couvées',qui:'seve',f:0,k:'nid',nb:5,but:'Détruis les couvées luisantes',txt:'La reine pond sans relâche. Brûle ses couvées avant qu’elles n’éclosent.',fin:'« Cinq de moins. Je dormirai mieux, et toi aussi. Tiens, ça portait chance à mon mari. »',rec:'1 point de compétence, un charme, une place de plus dans la poche'},
 7:{n:'Ceux qui n’ont pas fui',qui:'corvin',f:0,k:'paysan',nb:4,but:'Sauve les habitants cachés dans le bourg',txt:'Le bourg brûle depuis trois nuits. Des gens s’y cachent encore.',fin:'« Quatre vies. Le graveur du bourg est parmi elles : il mettra ton nom sur l’objet que tu voudras. »',rec:'Frère Corvin devient mercenaire, un objet gravé à ton nom'},
 2:{n:'La caravane perdue',qui:'idris',f:0,k:'caisse',nb:4,but:'Retrouve les caisses de la caravane d’Idris',txt:'La dernière caravane d’Idris n’est jamais arrivée. Ses caisses portent un losange rouge.',fin:'« Tout y est ! Enfin, presque. À partir d’aujourd’hui, tu paies le prix des amis. »',rec:'De l’or, et 20 % de remise chez tous les marchands'},
 3:{n:'La guérisseuse noyée',qui:'nerine',f:0,k:'cage',nb:1,but:'Délivre Nérine, dans les bassins',txt:'Une guérisseuse chantait près des bassins. On l’entend encore, plus bas.',fin:'« L’eau m’a rendu mon souffle, je te rends un peu du tien. Que rien ne t’atteigne tout à fait. »',rec:'Toutes les résistances +5 pour toujours, potions plus fortes'},
 4:{n:'Le marteau de Brann',qui:'brann',f:0,k:'porteur',nb:1,but:'Reprends le marteau de Brann au Maître-braise',txt:'Brann a laissé son meilleur marteau dans la forge, le jour où il a fui. Un Maître-braise s’en sert.',fin:'« Mon marteau ! Dis-moi ce qu’il te manque, je te le forge ce soir. Sans payer. »',rec:'Brann forge l’objet de ton choix, unique ou d’ensemble'},
 9:{n:'Trois lanternes',qui:'seve',f:0,k:'lanterne',nb:3,but:'Rallume les lanternes du vieux chemin',txt:'Les passeurs laissaient trois lanternes allumées dans le bois. Quelque chose les a étouffées sous la soie.',fin:'« On voit de nouveau les lumières depuis la porte. Les anciens pleurent, et moi je fais semblant que non. »',rec:'Un charme puissant, une rune, une carte au trésor, quatre parchemins'},
 10:{n:'Les cloches englouties',qui:'anguille',f:0,k:'cloche',nb:3,but:'Fais sonner les trois cloches du marais',txt:'Le village d’avant est sous l’eau. Ses cloches sonnent encore, si quelqu’un ose les frapper.',fin:'« J’ai compté trois coups. Ma mère disait que ça renvoie les noyés au lit. On va dormir, ce soir. »',rec:'5 points d’attribut, une rune rare, une carte au trésor'},
 8:{n:'Le serment des trois',qui:'aude',f:0,k:'serment',nb:3,but:'Réveille et vaincs les trois gardiens du sommet',txt:'Trois gardiens de pierre veillent au sommet. Ils n’obéissent qu’à qui les a vaincus.',fin:'« Les gardiens se sont agenouillés ? Alors je n’ai plus rien à t’apprendre. »',rec:'2 points de compétence, 5 points d’attribut'}};
const ORDREQ=[6,0,9,1,7,2,10,3,8,4];
/* phases des boss : [action, ce qu’il dit] aux deux tiers puis au tiers de sa vie */
BOSS.mordrain.ph=[['urnes','Mes morts portent mon âme. Trouve-la.'],['obscur','Que la nuit retombe sur mon royaume !']];
BOSS.ysmelda.ph=[['cache','Lève les yeux, petite proie…','poison'],['urnes','Mes œufs me nourrissent encore.','oeuf']];
BOSS.kharoum.ph=[['cache','Le sable te connaît déjà.','froid'],['pluie','Tout s’enfonce. Tout.','froid']];
BOSS.hierophante.ph=[['doubles','Laquelle de mes voix écoutes-tu ?'],['pluie','Que les eaux d’en haut répondent !','foudre']];
BOSS.azgaroth.ph=[['urnes','La forge me répare, insecte.'],['pluie','Brûle avec moi !','feu']];
const CRI={mordrain:'Qui marche sur mes morts ?',ysmelda:'Approche. Mes enfants ont faim.',kharoum:'Encore une caravane.',hierophante:'Tu respires. C’est une erreur.',azgaroth:'Je suis le feu qui t’attendait.'};

/* ================= FAMILLES : ce qu’elles craignent, ce qui les freine ================= */
const FAM={mort:{n:'Mort-vivant',np:'Morts-vivants',c:'#b8e0a0',res:{feu:-35,phys:28,poison:75},t:'Le feu les consume. Les lames glissent sur leurs os, et le poison ne leur fait presque rien.'},
 bete:{n:'Bête',np:'Bêtes',c:'#e0b070',res:{phys:-25,poison:-30,foudre:38},t:'Les coups et le poison les abattent vite. Leur cuir disperse la foudre.'},
 demon:{n:'Démon',np:'Démons',c:'#ff8070',res:{foudre:-35,feu:50},t:'Nés du feu, ils n’en craignent rien. La foudre les déchire.'},
 homme:{n:'Vivant',np:'Vivants',c:'#a8c8ff',res:{poison:-40,phys:-10,foudre:15,feu:15},t:'De chair et de sang : le poison et l’acier suffisent.'}};
{const F={mort:'os archer goule colosse momie noye spectre gele',bete:'araignee cracheuse couvee scarabee loup loupb ogre',demon:'diablotin forgeur sorcier brule mimique grippe',demon2:'rodeur',homme:'officiant pillard prophete incendiaire gardien'};for(const f in F)for(const k of F[f].split(' '))MOBS[k].fam=f==='demon2'?'demon':f;
 MOBS.noye.res={foudre:-30,feu:15};MOBS.scarabee.res={foudre:70};MOBS.spectre.res={phys:45};MOBS.gardien.res={poison:75,phys:20};MOBS.gardien.fam='mort';for(const[k,f]of[['mordrain','mort'],['ysmelda','bete'],['kharoum','bete'],['hierophante','homme'],['azgaroth','demon']])BOSS[k].fam=f}
const ELN={phys:'les coups',feu:'le feu',foudre:'la foudre',poison:'le poison',froid:'le froid'},ELD={phys:'aux coups',feu:'au feu',foudre:'à la foudre',poison:'au poison',froid:'au froid'};
/* ================= AURAS DU MERCENAIRE : deux runes dans son médaillon, l’ordre ne compte pas ================= */
const AURAS=[
 {r:['keth','vorn'],n:'Aura de fureur',c:'feu',t:'+18 % de dégâts',f:d=>{d.mult*=1.18}},
 {r:['isk','vorn'],n:'Aura de garde',c:'froid',t:'−12 % de dégâts subis',f:d=>{d.red+=.12}},
 {r:['isk','keth'],n:'Aura de clarté',c:'foudre',t:'L’essence revient trois fois plus vite',f:d=>{d.mreg*=3}},
 {r:['thar','vorn'],n:'Aura de hâte',c:'or',t:'+10 % de vitesse de marche, d’attaque et de pose',f:d=>{d.ms*=1.1;d.ias*=1.1;d.cast*=1.1}},
 {r:['nehl','keth'],n:'Aura du chasseur',c:'or',t:'+45 % de trouvaille, +5 % de coups critiques',f:(d,s)=>{s.mf+=45;d.crit+=5}},
 {r:['rum','isk'],n:'Aura de sève',c:'poison',t:'Régénère 1 % de la vie par seconde',f:(d,s)=>{s.reg+=d.hp*.01}},
 {r:['thar','nehl'],n:'Aura de rupture',c:'ombre',t:'Ignore 20 % des résistances ennemies',f:(d,s)=>{s.pen+=20}},
 {r:['zael','rum'],n:'Aura de sang',c:'sang',t:'+4 % de vie volée, +10 % de dégâts',f:(d,s)=>{s.ll+=4;d.mult*=1.1}},
 {r:['myrr','ushar'],n:'Aura des tempêtes',c:'foudre',t:'+30 % de dégâts',f:d=>{d.mult*=1.3}},
 {r:['oghm','zael'],n:'Aura royale',c:'or',t:'+1 à toutes les compétences, +12 % de dégâts',f:(d,s)=>{s.sk+=1;d.mult*=1.12},av:1}];
const auraDe=l=>l&&l.length===2?AURAS.find(a=>a.r.every(k=>l.includes(k))&&(l[0]!==l[1])):null;
/* ================= CHASSE : terre maudite du jour et contrats ================= */
const jour=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const MAUX={nuee:{n:'Nuée',t:'moitié plus d’ennemis'},vifs:{n:'Sang vif',t:'ennemis plus rapides, expérience +30 %'},riche:{n:'Veine d’or',t:'or et pierres deux fois plus fréquents'},nuit:{n:'Nuit sans lune',t:'obscurité, trouvaille +40 %'},colere:{n:'Colère',t:'ennemis plus violents, meilleurs objets'}};
const terreDuJour=(c,j=jour())=>{let x=j*2654435761%4294967296;const R=n=>{x=(x*1664525+1013904223)%4294967296;return Math.floor(x/4294967296*n)};R(3);const Z=[6,0,9,1,7,2,10,3,8,4],z=Z[R(10)],k=Object.keys(MAUX),a=k.splice(R(5),1)[0],b=k[R(4)];return{j,z,maux:[a,b]}};
const PRIME={pierre:'une rune ou une gemme rare',charme:'un charme puissant',objet:'un objet rare, ou bien mieux avec de la chance'};
/* ================= TITRES ================= */
const TITRES=[
 ['veilleuse','la Veilleuse','Vaincs Azgaroth en Normal',c=>c.prog>=5],['rois','la Tueuse de rois','Vaincs Azgaroth en Cauchemar',c=>c.prog>=10],['indomptee','l’Indomptée','Vaincs Azgaroth en Enfer',c=>c.prog>=15],['reine',', Reine de Valmorne','Abats les Trois Couronnes',c=>c.uber>0],['immortelle','l’Immortelle','Finis l’Enfer en Extrême, avec une seule vie',c=>c.hc&&c.prog>=15],
 ['liberatrice','la Libératrice','Accomplis toutes les quêtes du Normal',c=>ORDREQ.every(z=>!QUETES[z]||c.q['0_'+z]?.e>=2)],['runiste','la Runiste','Réveille treize mots runiques différents',()=>G.S.mots.length>=13],['intouchable','l’Intouchable','Vaincs un boss sans subir un seul coup',c=>c.st.intact],['traqueuse','la Traqueuse','Abats dix Fléaux',c=>c.st.fleau>=10],['main','Main des Veilleurs','Remplis vingt-cinq contrats',c=>c.st.contrat>=25],['cartographe','la Cartographe','Remplis cinq carnets d’exploration',c=>c.carnet&&[6,0,9,1,7,2,10,3,8,4].filter(z=>{const C=c.carnet[z];return C&&G.carnetDe(z).every(q=>C[q[0]])}).length>=5],['secrets','aux Mille Secrets','Réunis toutes les pages d’histoire',()=>G.S.hist&&G.S.hist.length>=HIST.length],['faucheuse','la Faucheuse','Abats cinq mille ennemis',c=>c.kills>=5000],['eclipse','Fille de l’éclipse','Survis à dix éclipses',c=>c.st.eclipse>=10]];
const titre=c=>{const t=TITRES.find(t=>t[0]===c.tp);return t?(t[1][0]===','?t[1]:' '+t[1]):''};
