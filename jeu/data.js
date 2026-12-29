/* VALMORNE — données : objets, ensembles, compétences, monstres, zones. Tout l'équilibrage est ici. */
'use strict';
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;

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
const statTxt=(k,v)=>STATS[k][0].replace('{}',v);
const PFX={ed:'de cruauté',feu:'de brasier',fou:'d’orage',ias:'de vivacité',cast:'d’adresse',crit:'de précision',vie:'de vigueur',mana:'de mystère',forc:'du taureau',dex:'du lynx',vit:'de l’ours',ene:'du sage',defp:'de fer',rF:'de braise',rL:'de cuivre',rC:'de givre',rP:'de lierre',rA:'de prisme',mf:'du pilleur',gf:'d’avarice',ms:'du coureur',ll:'du vampire',reg:'de sève',esq:'du voile',pen:'de rupture',thorn:'d’épines'};

/* ---- Bases : emplacement, taille dans le sac (l × h), noms par palier de niveau ---- */
const BASES={
 arme:{w:1,h:3,n:['Griffes de fer','Katars courbes','Serres d’acier','Lames jumelles','Griffes runiques'],a:['ed','feu','fou','ias','cast','crit','ll','dex','forc','pen']},
 casque:{w:2,h:2,n:['Capuche','Casque clouté','Heaume','Masque de guerre','Couronne d’os'],a:['vie','mana','defp','rF','rL','rC','rP','mf','ene','crit']},
 torse:{w:2,h:3,n:['Cuir bouilli','Brigandine','Cotte de mailles','Plates légères','Cuirasse d’ombre'],a:['vie','defp','vit','rA','rF','rL','rC','rP','thorn','reg']},
 bouclier:{w:2,h:2,n:['Targe','Rondache','Écu','Pavois','Égide'],a:['defp','rA','rF','rL','rC','rP','esq','vie','thorn']},
 gants:{w:2,h:2,n:['Gants de cuir','Gantelets','Mitaines ferrées','Gantelets d’acier','Mains d’ombre'],a:['ias','cast','crit','dex','feu','fou','ll','mf']},
 ceinture:{w:2,h:1,n:['Corde','Ceinture','Ceinturon','Ceinture de plates','Sangle runique'],a:['vie','vit','forc','defp','reg','gf','rC','rP']},
 bottes:{w:2,h:2,n:['Sandales','Bottes','Bottes ferrées','Jambières','Pas-de-nuit'],a:['ms','rF','rL','rC','rP','dex','esq','mf','vie']},
 anneau:{w:1,h:1,n:['Anneau','Anneau','Chevalière','Chevalière','Sceau'],a:['vie','mana','rA','mf','crit','dex','forc','ene','ll','feu','fou']},
 amulette:{w:1,h:1,n:['Amulette','Amulette','Médaillon','Médaillon','Talisman'],a:['rA','vie','mana','feu','fou','mf','crit','reg','vit','dex']}
};
const SLOTS=['arme','casque','torse','bouclier','gants','ceinture','bottes','anneau','anneau2','amulette'];
const SLOTN={arme:'Arme',casque:'Tête',torse:'Torse',bouclier:'Bouclier',gants:'Mains',ceinture:'Taille',bottes:'Pieds',anneau:'Anneau',anneau2:'Anneau',amulette:'Cou'};
const RAR={normal:{n:'Normal',c:'#d8d2c4'},magique:{n:'Magique',c:'#7f92ff'},rare:{n:'Rare',c:'#f4e06a'},ensemble:{n:'Ensemble',c:'#3fdc4c'},unique:{n:'Unique',c:'#d0a45c'}};

/* ---- Objets uniques : [nom, base, stats, phrase] ---- */
const UNIQUES=[
 ['Mâchefer','arme',{ed:45,feu:35,ias:15},'Encore tiède.'],['Dernier Orage','arme',{ed:35,fou:45,cast:20},'Le ciel n’a jamais repris son dû.'],['Le Silence','arme',{ed:70,crit:14,ll:5},'Personne ne l’a entendu deux fois.'],['Dents de la Veuve','arme',{ed:50,ias:25,ex:18},'Elle sourit toujours.'],
 ['Regard du Fossoyeur','casque',{vie:22,ex:20,rP:30},'Il a tout vu descendre.'],['Couronne de Suie','casque',{sk:1,feu:25,rF:30},'Un roi pour les cendres.'],['Front d’Airain','casque',{defp:90,vit:9,rA:12},'Fendu, jamais percé.'],
 ['Peau-de-Nuit','torse',{esq:12,dex:10,rA:15,ms:8},'Cousue sans fil et sans témoin.'],['Le Rempart d’Elric','torse',{defp:120,vie:30,thorn:20},'Il tient encore debout.'],['Robe du Paratonnerre','torse',{fou:40,rL:40,mana:18},'Portée une seule fois par sept maîtres.'],
 ['Porte Close','bouclier',{defp:110,rA:18,esq:6},'Toc, toc.'],['Miroir de Braise','bouclier',{feu:30,rF:45,thorn:25},'On s’y voit brûler.'],
 ['Doigts d’Horloger','gants',{cast:30,pieges:1,crit:5},'Chaque piège à son heure.'],['Poigne-Sang','gants',{ias:20,ll:6,forc:9},'Ne serrez pas la main.'],
 ['La Longue Faim','ceinture',{vie:25,reg:5,mf:20},'On finit par s’y habituer.'],['Nœud du Pendu','ceinture',{vit:12,ex:12,rA:8},'Il avait raison.'],
 ['Semelles de Vent','bottes',{ms:28,esq:8,dex:8},'Déjà parti.'],['Marche-Braise','bottes',{ms:18,rF:40,feu:20},'Le sol se souvient.'],
 ['L’Œil du Pilleur','anneau',{mf:45,gf:80},'Il brille quand on ment.'],['Serment Rompu','anneau',{crit:9,ed:20,ll:3},'Deux moitiés, aucun regret.'],['Anneau du Noyé','anneau',{rC:40,mana:22,vie:18},'Toujours humide.'],
 ['Cœur de Valmorne','amulette',{sk:2,rA:14},'Il bat, si l’on écoute.'],['Goutte de Foudre','amulette',{fou:30,cast:15,rL:25},'Ne pas la secouer.'],['Charbon Vif','amulette',{feu:30,cast:15,rF:25},'Souffler dessus avec prudence.']
];
const TROPHEE=['Sceau des Trois Couronnes','anneau',{sk:3,rA:20,vie:40,ed:30},'Pris sur trois têtes, porté par une seule.'];

/* ---- Ensembles : pièces et bonus selon le nombre porté ---- */
const SETS={
 cendre:{n:'Legs du Cendrier',tint:0xa03818,p:{arme:['Tison du Cendrier',{ed:30,feu:25}],casque:['Voile du Cendrier',{vie:12,rF:25}],gants:['Paumes du Cendrier',{cast:15,feu:15}],bottes:['Traces du Cendrier',{ms:15,rF:15}]},b:{2:{feu:30},3:{rA:15,vie:20},4:{sk:2,feu:70}}},
 orage:{n:'Attirail de la Tempête',tint:0x3a62c8,p:{arme:['Éclats de Tempête',{ed:30,fou:25}],torse:['Manteau de Tempête',{defp:50,rL:30}],ceinture:['Ceinture de Tempête',{mana:12,vie:12}],amulette:['Œil de Tempête',{fou:20,cast:12}]},b:{2:{fou:30},3:{pieges:1,cast:15},4:{sk:2,fou:70}}},
 ombre:{n:'Rituel de l’Ombre',tint:0x6a3a9a,p:{arme:['Griffes du Rituel',{ed:45,crit:6}],casque:['Masque du Rituel',{crit:5,dex:6}],torse:['Linceul du Rituel',{esq:8,defp:40}],bottes:['Pas du Rituel',{ms:18,esq:4}],anneau:['Sceau du Rituel',{ll:3,ed:15}]},b:{2:{ias:20},3:{crit:12},4:{ll:4,ed:50},5:{sk:2,ed:100}}},
 garde:{n:'Devoir du Gardien',tint:0x9a9a8a,p:{casque:['Heaume du Gardien',{defp:60,vie:14}],torse:['Plates du Gardien',{defp:80,vit:8}],bouclier:['Mur du Gardien',{defp:80,rA:10}],gants:['Poing du Gardien',{forc:8,ias:10}],ceinture:['Sangle du Gardien',{vie:18,reg:3}]},b:{2:{vie:35},3:{rA:25},4:{thorn:50,reg:12},5:{sk:1,defp:150,vie:80}}},
 pilleur:{n:'Butin du Pilleur',tint:0x4a7a3a,p:{casque:['Bandeau du Pilleur',{mf:20,esq:3}],gants:['Doigts du Pilleur',{mf:15,crit:4}],bottes:['Fuite du Pilleur',{ms:20,gf:40}],anneau:['Part du Pilleur',{mf:20,vie:10}]},b:{2:{mf:30},3:{ex:25},4:{mf:60,sk:1}}}
};

/* ---- Compétences : trois voies, et des liens entre elles ---- */
const VOIES={feu:{n:'Voie du feu',c:'#ff8a40',t:'Brûle les foules et fait sauter les corps. Redoutable contre les morts-vivants, freinée par les démons.'},orage:{n:'Voie de l’orage',c:'#8fb4ff',t:'Pièges et éclairs qui sautent d’une cible à l’autre. Redoutable contre les démons, freinée par les bêtes.'},ombre:{n:'Voie de l’ombre',c:'#c8a0ff',t:'Griffes, poison et mouvement. Redoutable contre les bêtes et les vivants, freinée par les morts-vivants.'},'':{n:'Commun',c:'#d8c8a0',t:'Utile à toutes les voies.'}};
const SKILLS={
 griffe:{n:'Taillade',i:'claw',vo:'ombre',lv:1,k:'Clic',d:s=>`Frappe tout ce qui est devant toi : ${s.pc} % des dégâts de l’arme. Rend 3 essence par ennemi touché.`,m:0,cd:0,b:100,g:14},
 feu:{n:'Sillage de feu',i:'fire',vo:'feu',lv:1,d:s=>`Un éventail de flammes traverse les rangs ennemis et brûle le sol : ${s.pc} % en dégâts de feu.`,m:6,cd:.42,b:62,g:11},
 cendres:{n:'Cendres ardentes',i:'braise',vo:'feu',lv:5,p:1,d:s=>`Passif : tes dégâts de feu brûlent encore l’ennemi, pour ${s.v} % du coup en 3 secondes.`,v:p=>p?14+p*5:0},
 cadavre:{n:'Déflagration',i:'boom',vo:'feu',lv:7,d:s=>`Fait exploser les cadavres proches de la cible : ${s.pc} % chacun, et jusqu’à 25 % de la vie du mort.`,m:8,cd:.5,b:110,g:13},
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
 diablotin:{n:'Cornu',f:'cornu',hp:.7,d:.95,v:4.4,r:1.4,el:'feu'}, forgeur:{n:'Maître-braise',f:'maitre',hp:2.6,d:1.7,v:2.4,r:2,s:1.3,el:'feu'}, sorcier:{n:'Souffle-cendre',f:'magef',hp:1,d:1.2,v:2.4,r:9.5,shot:'feu'}
};
const BOSS={
 mordrain:{n:'Mordrain l’Enseveli',t:'Roi des cryptes',f:'roi',hp:28,d:2,v:2.6,r:2.8,s:1.75,mv:[['frappe',3],['appel',9,'os',4],['anneau',6,'phys',14]],res:{poison:40}},
 ysmelda:{n:'Ysmelda, Mère des Soies',t:'Reine tisseuse',f:'reine',hp:42,d:1.9,v:3.4,r:3,s:2.5,mv:[['flaques',5,'poison'],['appel',8,'couvee',6],['charge',6]],el:'poison',res:{poison:70}},
 kharoum:{n:'Khar-Oum, l’Enfoui',t:'Dévoreur de caravanes',f:'enfoui',hp:52,d:2.3,v:3.2,r:3,s:2.3,mv:[['charge',4.5],['frappe',3.5],['anneau',7,'froid',18]],el:'froid',res:{froid:60}},
 hierophante:{n:'Le Hiérophante Noyé',t:'Voix du temple',f:'hiero',hp:56,d:2,v:2.6,r:10,s:1.7,shot:'foudre',mv:[['rayon',4,'foudre'],['saut',6],['appel',11,'spectre',3],['anneau',6,'froid',20]],res:{foudre:50}},
 azgaroth:{n:'Azgaroth, Cœur de Forge',t:'Seigneur de la fournaise',f:'azgaroth',hp:75,d:2.4,v:3,r:3.4,s:2.2,mv:[['meteores',5,'feu'],['rayon',6,'foudre'],['anneau',5,'feu',26],['frappe',3]],el:'feu',res:{feu:60}}
};
const ELITES={rapide:'Extra rapide',feu:'Ardent',foudre:'Foudroyant',froid:'Glacial',pierre:'Peau de pierre',vampire:'Vampirique',maudit:'Coup maudit'};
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
ZONES[8]={n:'Cime du Serment',e:['Le sommet enneigé'],th:'cime',m:['loupb','gele','ogre','spectre'],ap:4,vers:4};
/* autels : un pouvoir pendant 30 secondes */
const ALTARS={fureur:{n:'Autel de fureur',t:'Dégâts +60 %',c:0xff4020},hate:{n:'Autel de célérité',t:'Vitesse +40 %',c:0xffd040},egide:{n:'Autel d’égide',t:'Dégâts subis −50 %',c:0x60a0ff},fortune:{n:'Autel de fortune',t:'Meilleur butin, plus d’or',c:0x50e060},source:{n:'Autel de source',t:'Vie et essence se régénèrent vite',c:0xc070ff}};
const MERC=l=>120+l*l*2+l*40; /* prix du mercenaire */
const DUR=[{hp:1,d:1},{hp:2.1,d:2},{hp:4,d:3}]; /* dureté des monstres : Normal, Cauchemar, Enfer */
const wpKey=(d,z,f)=>z>5?200+d*10+z:d*10+z*2+f; /* une balise par niveau : 10 par difficulté */
const PARCH=l=>8+l*2;
const DIFF=['Normal','Cauchemar','Enfer'];
const areaLevel=(d,z,f)=>z===5?50:z>5?1+d*16+(z-6)*6:Math.round(1+d*16+z*3+f*1.5);
const mobHp=l=>20*Math.pow(1.135,l), mobDmg=l=>6*Math.pow(1.069,l), mobXp=l=>5*Math.pow(1.13,l), xpNeed=l=>Math.round(210*Math.pow(1.13,l)*(1+l*.02)), wDmg=l=>6*Math.pow(1.1,l);

/* ---- Fabrication d'objets ---- */
let _id=Date.now();
const scale=(k,v,l)=>STATS[k][3]?Math.max(1,Math.round(v*(1+l*.09))):v;
function finish(it){const b=BASES[it.slot],t=clamp(Math.floor(it.l/10),0,4);it.w=b.w;it.h=b.h;it.base=b.n[t];
 it.st={};for(const k in it.raw)it.st[k]=scale(k,it.raw[k],it.l);
 const q=it.rar==='unique'?1.25:it.rar==='ensemble'?1.18:it.rar==='rare'?1.1:1;
 if(it.slot==='arme'){const a=wDmg(it.l)*q;it.dmin=Math.max(1,Math.round(a*.75));it.dmax=Math.round(a*1.25)}
 else if(!['anneau','amulette'].includes(it.slot)){const m={torse:3,bouclier:2,casque:1.4,gants:1,bottes:1,ceinture:.8}[it.slot];it.def=Math.round((4+it.l*2.2)*m*q*(1+(it.st.defp||0)/100))}
 it.req=Math.max(1,it.l-3);if(!it.name)it.name=it.base;return it}
function makeItem(l,rar,slot){l=Math.max(1,Math.round(l));const it={id:++_id,l,rar,raw:{}};
 if(rar==='unique'){const c=UNIQUES.filter(u=>!slot||u[1]===slot),u=pick(c.length?c:UNIQUES);it.slot=u[1];it.name=u[0];it.raw={...u[2]};it.fl=u[3];for(const k in it.raw)if(it.raw[k]>3)it.raw[k]=Math.round(it.raw[k]*rnd(.85,1.1))}
 else if(rar==='ensemble'){const c=[];for(const s in SETS)for(const p in SETS[s].p)if(!slot||p===slot)c.push([s,p]);const [s,p]=pick(c.length?c:[['ombre','arme']]);it.set=s;it.slot=p;it.name=SETS[s].p[p][0];it.raw={...SETS[s].p[p][1]}}
 else{it.slot=slot||pick(Object.keys(BASES));const n=rar==='rare'?ri(3,5):rar==='magique'?ri(1,2):0,a=[...BASES[it.slot].a];
  if(!n&&(it.slot==='anneau'||it.slot==='amulette')){it.rar='magique';return makeItem(l,'magique',it.slot)}
  for(let i=0;i<n&&a.length;i++){const k=a.splice(Math.floor(Math.random()*a.length),1)[0];it.raw[k]=ri(STATS[k][1],STATS[k][2])}
  finish(it);if(rar==='magique')it.name=it.base+' '+PFX[Object.keys(it.raw)[0]];if(rar==='rare')it.name=pick(['Fléau','Serment','Morsure','Écho','Ruine','Voile','Griffe','Larme'])+' '+pick(['du corbeau','des brumes','de l’exil','du loup','des morts','d’hiver','sans retour'])}
 return chasses(finish(it))}
function trophy(l){return finish({id:++_id,l,rar:'unique',slot:TROPHEE[1],name:TROPHEE[0],raw:{...TROPHEE[2]},fl:TROPHEE[3]})}
const VENTE=.14; /* part du prix rendue à la vente */
const price=it=>Math.round((8+it.l*it.l*.6)*({normal:1,magique:2,rare:4,ensemble:7,unique:9}[it.rar]));

/* ================= PIERRES : gemmes, runes et combinaisons ================= */
const CHASSE={arme:3,torse:3,casque:2,bouclier:2};
function chasses(it){const m=CHASSE[it.slot];if(m&&it.ch===undefined){const q={normal:[.6,m],magique:[.4,2],rare:[.35,2],ensemble:[.3,1],unique:[.3,1]}[it.rar];it.ch=Math.random()<q[0]?ri(1,Math.min(m,q[1])):0;if(it.ch)it.g=[]}return it}
const PIERRES={};
{const G=[['rubis','rubis','m','#e0342c',{feu:[7,14,24]},{vie:[5,10,16]},{rF:[10,18,30]}],['saphir','saphir','m','#3c6cf0',{ene:[2,5,9]},{mana:[4,8,14]},{rC:[10,18,30]}],['topaze','topaze','f','#f0b428',{fou:[7,14,24]},{mf:[6,12,22]},{rL:[10,18,30]}],['emeraude','émeraude','f','#2cc060',{crit:[2,4,7]},{dex:[2,5,9]},{rP:[10,18,30]}],['amethyste','améthyste','f','#a050e0',{ed:[8,15,26]},{esq:[1,3,5]},{defp:[12,25,45]}],['diamant','diamant','m','#e8f4ff',{ias:[4,8,14]},{ene:[3,6,10]},{rA:[4,7,12]}]];
 for(const[k,n,g,c,a,t,b]of G)for(let i=1;i<4;i++){const v=o=>Object.fromEntries(Object.entries(o).map(([q,l])=>[q,l[i-1]])),N=n[0].toUpperCase()+n.slice(1);PIERRES[k+i]={k:k+i,t:'gemme',q:i,fam:k,c,n:i===1?'Éclat d'+(/^[éa]/.test(n)?'’':'e ')+n:N+' '+(i===2?'taillé':'parfait')+(g==='f'?'e':''),lv:[1,12,26][i-1],arme:v(a),casque:v(t),corps:v(b)}}
 const R=[['vorn','Vorn',1,{ed:12},{vie:8},{defp:18}],['keth','Keth',3,{feu:14},{rF:14},{rF:16}],['isk','Isk',5,{gel:7},{mana:7},{rC:16}],['thar','Thar',8,{fou:16},{cast:7},{rL:16}],['nehl','Nehl',11,{crit:4},{dex:5},{esq:3}],['rum','Rûm',15,{ll:3},{reg:1},{reg:2}],['zael','Zael',20,{ias:12},{mf:18},{ms:5}],['ushar','Ushar',26,{ex:10},{ene:8},{thorn:9}],['myrr','Myrr',33,{ecl:8},{rA:7},{rA:9}],['oghm','Oghm',42,{sk:1},{sk:1},{sk:1}]];
 for(const[k,n,lv,a,t,b]of R)PIERRES[k]={k,t:'rune',n:'Rune '+n,c:'#ffb45a',lv,arme:a,casque:t,corps:b,nu:n}}
const effet=(k,slot)=>{const p=PIERRES[k];return slot==='arme'?p.arme:slot==='casque'?p.casque:p.corps};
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
 {id:'coeur',n:'Cœur ancien',s:['torse'],r:['oghm','ushar','myrr'],st:{sk:2,rA:22,vie:45,ex:15},i:'Une armure à trois châsses. Les trois dernières runes, la plus rare en tête, la tempête en queue.'}];
const motDe=it=>it&&it.ch&&it.g&&it.g.length===it.ch?MOTS.find(m=>m.s.includes(it.slot)&&m.r.length===it.ch&&m.r.every((k,i)=>it.g[i]===k)):null;
/* pierre au hasard selon le niveau ; b = chance de rune */
const tirePierre=(l,b=.3)=>{if(Math.random()<b){const c=Object.values(PIERRES).filter(p=>p.t==='rune'&&p.lv<=l+1);let w=c.map((p,i)=>Math.pow(.66,i)),x=Math.random()*w.reduce((a,q)=>a+q,0);for(let i=0;i<c.length;i++){x-=w[i];if(x<=0)return c[i].k}return c[0].k}const q=l>=30&&Math.random()<.2?3:l>=12&&Math.random()<.4?2:1;return pick(['rubis','saphir','topaze','emeraude','amethyste','diamant'])+q};
/* ================= CHARMES ================= */
const CHST={vie:[4,9],mana:[3,7],rF:[4,9],rL:[4,9],rC:[4,9],rP:[4,9],rA:[2,4],mf:[4,9],ms:[2,4],crit:[1,2],ed:[4,9],feu:[4,10],fou:[4,10],gf:[10,25],dex:[1,3],esq:[1,2]};
const CHN=['Dent de loup','Osselet gravé','Griffe séchée','Clou de cercueil','Plume de corbeau','Médaille usée','Mèche nouée','Écaille ternie'];
function charme(l,b=0){const n=Math.random()<.3+b?2:1,ks=Object.keys(CHST).sort(()=>Math.random()-.5).slice(0,n),raw={},st={};for(const k of ks){raw[k]=ri(...CHST[k]);st[k]=scale(k,raw[k],l)}return{id:++_id,l,st,n:pick(CHN)+' '+PFX[ks[0]],i:ri(0,3),b:n>1}}
const POCHE=c=>Math.min(10,4+Math.floor(c.lv/5)+(c.poche||0));
/* ================= MERCENAIRES ================= */
const MERCS={aldric:{n:'Aldric',f:'garde',t:'Garde. Solide, il attire les coups et assomme les groupes.',hp:1,d:1,r:0,q:'« Trente ans de garde, une bonne lame, et plus personne à protéger. »'},
 maelle:{n:'Maëlle',f:'maelle',t:'Archère. Elle tire de loin, vite, et ses flèches traversent.',hp:.62,d:.92,r:8.5,q:'« Tu m’as sortie de cette cage. Mes flèches sont à toi. »'},
 corvin:{n:'Frère Corvin',f:'corvin',t:'Moine. Il te soigne quand tu faiblis et appelle la foudre.',hp:.75,d:.7,r:7.5,q:'« Le bourg brûle, mais ceux que tu as sauvés prient pour toi. »'}};
/* ================= QUÊTES : une par région et par difficulté ================= */
const QUETES={
 6:{n:'L’archère des brumes',qui:'maelle',f:0,k:'cage',nb:1,but:'Délivre l’archère prisonnière des loups',txt:'Une archère des Veilleurs n’est pas rentrée. Des loups gardent sa cage, au bout de la lande.',fin:'« Je te dois la vie. Prends ces runes, Aubin saurait dire ce qu’elles valent ensemble. Et si tu veux un arc à tes côtés, demande. »',rec:'Maëlle devient mercenaire, deux runes'},
 0:{n:'Le copiste emmuré',qui:'aubin',f:0,k:'cage',nb:1,but:'Libère Aubin, le copiste, dans les ossuaires',txt:'Aubin copiait les noms des morts. Quelqu’un l’a enfermé avec eux.',fin:'« J’ai lu les vieux carnets. Certaines runes, posées dans le bon ordre, se réveillent. Je t’apprends tout ce que je sais. »',rec:'Deux pages du carnet des runes, une remise à zéro gratuite'},
 1:{n:'Les couvées',qui:'odile',f:0,k:'nid',nb:5,but:'Détruis les couvées luisantes',txt:'La reine pond sans relâche. Brûle ses couvées avant qu’elles n’éclosent.',fin:'« Cinq de moins. Je dormirai mieux, et toi aussi. Tiens, ça portait chance à mon mari. »',rec:'1 point de compétence, un charme, une place de plus dans la poche'},
 7:{n:'Ceux qui n’ont pas fui',qui:'corvin',f:0,k:'paysan',nb:4,but:'Sauve les habitants cachés dans le bourg',txt:'Le bourg brûle depuis trois nuits. Des gens s’y cachent encore.',fin:'« Quatre vies. Le graveur du bourg est parmi elles : il mettra ton nom sur l’objet que tu voudras. »',rec:'Frère Corvin devient mercenaire, un objet gravé à ton nom'},
 2:{n:'La caravane perdue',qui:'odile',f:0,k:'caisse',nb:4,but:'Retrouve les caisses de la caravane d’Odile',txt:'La dernière caravane d’Odile n’est jamais arrivée. Ses caisses portent un losange rouge.',fin:'« Tout y est ! Enfin, presque. À partir d’aujourd’hui, tu paies le prix des amis. »',rec:'De l’or, et 20 % de remise chez Odile'},
 3:{n:'La guérisseuse noyée',qui:'nerine',f:0,k:'cage',nb:1,but:'Délivre Nérine, dans les bassins',txt:'Une guérisseuse chantait près des bassins. On l’entend encore, plus bas.',fin:'« L’eau m’a rendu mon souffle, je te rends un peu du tien. Que rien ne t’atteigne tout à fait. »',rec:'Toutes les résistances +5 pour toujours, potions plus fortes'},
 4:{n:'Le marteau de Brann',qui:'brann',f:0,k:'porteur',nb:1,but:'Reprends le marteau de Brann au Maître-braise',txt:'Brann a laissé son meilleur marteau dans la forge, le jour où il a fui. Un Maître-braise s’en sert.',fin:'« Mon marteau ! Dis-moi ce qu’il te manque, je te le forge ce soir. Sans payer. »',rec:'Brann forge l’objet de ton choix, unique ou d’ensemble'},
 8:{n:'Le serment des trois',qui:'aldric',f:0,k:'serment',nb:3,but:'Réveille et vaincs les trois gardiens du sommet',txt:'Trois gardiens de pierre veillent au sommet. Ils n’obéissent qu’à qui les a vaincus.',fin:'« Les gardiens se sont agenouillés ? Alors je n’ai plus rien à t’apprendre. »',rec:'2 points de compétence, 5 points d’attribut'}};
const ORDREQ=[6,0,1,7,2,3,8,4];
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
{const F={mort:'os archer goule colosse momie noye spectre gele',bete:'araignee cracheuse couvee scarabee loup loupb ogre',demon:'diablotin forgeur sorcier brule mimique grippe',homme:'officiant pillard prophete incendiaire gardien'};for(const f in F)for(const k of F[f].split(' '))MOBS[k].fam=f;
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
const terreDuJour=(c,j=jour())=>{let x=j*2654435761%4294967296;const R=n=>{x=(x*1664525+1013904223)%4294967296;return Math.floor(x/4294967296*n)};R(3);const Z=[6,0,1,7,2,3,8,4],z=Z[R(8)],k=Object.keys(MAUX),a=k.splice(R(5),1)[0],b=k[R(4)];return{j,z,maux:[a,b]}};
const PRIME={pierre:'une rune ou une gemme rare',charme:'un charme puissant',objet:'un objet unique ou d’ensemble'};
/* ================= TITRES ================= */
const TITRES=[
 ['veilleuse','la Veilleuse','Vaincs Azgaroth en Normal',c=>c.prog>=5],['rois','la Tueuse de rois','Vaincs Azgaroth en Cauchemar',c=>c.prog>=10],['indomptee','l’Indomptée','Vaincs Azgaroth en Enfer',c=>c.prog>=15],['reine',', Reine de Valmorne','Abats les Trois Couronnes',c=>c.uber>0],['immortelle','l’Immortelle','Finis l’Enfer en Extrême, avec une seule vie',c=>c.hc&&c.prog>=15],
 ['liberatrice','la Libératrice','Accomplis les huit quêtes du Normal',c=>ORDREQ.every(z=>c.q['0_'+z]?.e>=2)],['runiste','la Runiste','Réveille les treize combinaisons de runes',()=>G.S.mots.length>=MOTS.length],['intouchable','l’Intouchable','Vaincs un boss sans subir un seul coup',c=>c.st.intact],['traqueuse','la Traqueuse','Abats dix Fléaux',c=>c.st.fleau>=10],['main','Main des Veilleurs','Remplis vingt-cinq contrats',c=>c.st.contrat>=25],['faucheuse','la Faucheuse','Abats cinq mille ennemis',c=>c.kills>=5000],['eclipse','Fille de l’éclipse','Survis à dix éclipses',c=>c.st.eclipse>=10]];
const titre=c=>{const t=TITRES.find(t=>t[0]===c.tp);return t?(t[1][0]===','?t[1]:' '+t[1]):''};
