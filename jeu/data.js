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
 sk:['+{} à toutes les compétences',1,1], thorn:['Renvoie {} dégâts',3,8,1], ex:['{} % de chances d’explosion à la mort d’un ennemi',5,12], pieges:['+{} piège en même temps',1,1]
};
const statTxt=(k,v)=>STATS[k][0].replace('{}',v);
const PFX={ed:'de cruauté',feu:'de brasier',fou:'d’orage',ias:'de vivacité',cast:'d’adresse',crit:'de précision',vie:'de vigueur',mana:'de mystère',forc:'du taureau',dex:'du lynx',vit:'de l’ours',ene:'du sage',defp:'de fer',rF:'de braise',rL:'de cuivre',rC:'de givre',rP:'de lierre',rA:'de prisme',mf:'du pilleur',gf:'d’avarice',ms:'du coureur',ll:'du vampire',reg:'de sève',esq:'du voile',thorn:'d’épines'};

/* ---- Bases : emplacement, taille dans le sac (l × h), noms par palier de niveau ---- */
const BASES={
 arme:{w:1,h:3,n:['Griffes de fer','Katars courbes','Serres d’acier','Lames jumelles','Griffes runiques'],a:['ed','feu','fou','ias','cast','crit','ll','dex','forc']},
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

/* ---- Compétences ---- */
const SKILLS={
 griffe:{n:'Taillade',i:'claw',lv:1,k:'Clic',d:s=>`Frappe tout ce qui est devant toi : ${s.pc} % des dégâts de l’arme. Rend 3 essence par ennemi touché.`,m:0,cd:0,b:100,g:14},
 feu:{n:'Sillage de feu',i:'fire',lv:1,k:'1',d:s=>`Un éventail de flammes traverse les rangs ennemis et brûle le sol : ${s.pc} % en dégâts de feu.`,m:6,cd:.42,b:62,g:11},
 bond:{n:'Pas de l’ombre',i:'dash',lv:2,k:'2',d:s=>`Traverse les ennemis en un éclair, sans subir de dégâts : ${s.pc} % à ceux que tu croises.`,m:5,cd:2.6,b:90,g:10},
 foudre:{n:'Sentinelle d’orage',i:'bolt',lv:4,k:'3',d:s=>`Pose un piège qui foudroie en ligne : ${s.pc} % par éclair. ${s.nb} pièges à la fois.`,m:9,cd:.35,b:58,g:10},
 cadavre:{n:'Déflagration',i:'boom',lv:7,k:'4',d:s=>`Fait exploser les cadavres proches de la cible : ${s.pc} % chacun, et jusqu’à 25 % de la vie du mort.`,m:8,cd:.5,b:110,g:13},
 double:{n:'Double d’ombre',i:'twin',lv:11,k:'5',d:s=>`Appelle ton ombre pendant 40 secondes. Elle attaque avec ${s.pc} % de tes dégâts et attire les coups.`,m:25,cd:12,b:60,g:9},
 venin:{n:'Lames venimeuses',i:'venom',lv:3,p:1,d:s=>`Passif : tes coups de griffes empoisonnent pour ${s.v} % des dégâts en 3 secondes.`,v:p=>p?20+p*12:0},
 voile:{n:'Voile fuyant',i:'veil',lv:6,p:1,d:s=>`Passif : ${s.v} % de chances d’esquiver un coup.`,v:p=>p?Math.round(38*(1-Math.pow(.88,p))):0},
 sang:{n:'Sang-froid',i:'drop',lv:9,p:1,d:s=>`Passif : +${s.v} % de vie maximale et de récupération d’essence.`,v:p=>p*5}
};

/* ---- Monstres : corps (forme), vie/dégâts/vitesse relatifs ---- */
const MOBS={
 os:{n:'Ossement',f:'os',hp:1,d:1,v:2.7,r:1.5}, archer:{n:'Archer d’os',f:'osarc',hp:.75,d:.8,v:2.5,r:10,shot:'phys'}, goule:{n:'Goule',f:'goule',hp:.9,d:.85,v:4.3,r:1.4},
 colosse:{n:'Colosse cousu',f:'colosse',hp:3.4,d:1.9,v:1.8,r:2.2,s:1.45}, officiant:{n:'Officiant',f:'mage',hp:.9,d:1.05,v:2.3,r:9,shot:'feu',rez:1},
 araignee:{n:'Tisseuse',f:'araignee',hp:.85,d:.8,v:4,r:1.6,el:'poison'}, cracheuse:{n:'Cracheuse',f:'araigneev',hp:.8,d:.8,v:2.8,r:8,shot:'poison'}, couvee:{n:'Couvée',f:'araignee',hp:.3,d:.45,v:4.8,r:1.2,s:.55,el:'poison'},
 scarabee:{n:'Scarabée-foudre',f:'scarabee',hp:1.5,d:1,v:2.6,r:1.7,el:'foudre'}, pillard:{n:'Pillard des sables',f:'pillard',hp:1.1,d:1.15,v:3.3,r:1.7}, momie:{n:'Embaumé',f:'momie',hp:1.9,d:1.3,v:1.7,r:1.6,el:'poison'},
 noye:{n:'Noyé',f:'noye',hp:1.4,d:1.1,v:2.6,r:1.6,el:'froid'}, spectre:{n:'Spectre',f:'spectre',hp:.8,d:1.05,v:3,r:8,shot:'froid'}, prophete:{n:'Prophète des eaux',f:'mageb',hp:1,d:1.1,v:2.3,r:9,shot:'foudre'},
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
/* autels : un pouvoir pendant 30 secondes */
const ALTARS={fureur:{n:'Autel de fureur',t:'Dégâts +60 %',c:0xff4020},hate:{n:'Autel de célérité',t:'Vitesse +40 %',c:0xffd040},egide:{n:'Autel d’égide',t:'Dégâts subis −50 %',c:0x60a0ff},fortune:{n:'Autel de fortune',t:'Meilleur butin, plus d’or',c:0x50e060},source:{n:'Autel de source',t:'Vie et essence se régénèrent vite',c:0xc070ff}};
const MERC=l=>120+l*l*2+l*40; /* prix du mercenaire */
const DUR=[{hp:1,d:1},{hp:1.3,d:1.45},{hp:1.65,d:2}]; /* dureté des monstres : Normal, Cauchemar, Enfer */
const wpKey=(d,z,f)=>d*10+z*2+f; /* une balise par niveau : 10 par difficulté */
const PARCH=l=>8+l*2;
const DIFF=['Normal','Cauchemar','Enfer'];
const areaLevel=(d,z,f)=>z===5?50:Math.round(1+d*16+z*3+f*1.5);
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
 return finish(it)}
function trophy(l){return finish({id:++_id,l,rar:'unique',slot:TROPHEE[1],name:TROPHEE[0],raw:{...TROPHEE[2]},fl:TROPHEE[3]})}
const VENTE=.14; /* part du prix rendue à la vente */
const price=it=>Math.round((8+it.l*it.l*.6)*({normal:1,magique:2,rare:4,ensemble:7,unique:9}[it.rar]));

/* essai 1798537897409 */
/* essai 1798537917062 */