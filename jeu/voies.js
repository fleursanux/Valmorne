/* VALMORNE — les quatre arbres de compétences : ce que chacune fait à chaque rang, ses paliers et sa place dans l'arbre.
   pr(l) : valeurs qui grandissent avec le rang ; af : comment les afficher ; pal : bonus aux rangs 5, 10, 20 ; po : [colonne, ligne] ; pre : compétence à apprendre avant ; por : portée au clic gauche */
'use strict';
VOIES[''].n='Voie des Veilleurs';VOIES[''].t='Endurance, commandement et chasse. Utile quelle que soit ton autre voie.';
Object.assign(SKILLS,{
 /* ---- feu ---- */
 braise:{n:'Boule de braise',i:'boule',vo:'feu',lv:3,m:4,cd:.34,b:80,g:10,d:s=>`Lance une boule qui éclate au premier choc : ${s.pc} % en dégâts de feu autour de l’impact.`},
 manteau:{n:'Manteau de braises',i:'manteau',vo:'feu',lv:8,m:16,cd:2,b:16,g:3,d:s=>`Des braises tournent autour de toi : ${s.pc} % par demi-seconde à tout ce qui approche. Ceux qui te frappent s’embrasent.`},
 mur:{n:'Mur de flammes',i:'mur',vo:'feu',lv:10,m:13,cd:1.6,b:95,g:15,d:s=>`Dresse un mur en travers du chemin : ${s.pc} % par seconde à tout ce qui le touche.`},
 coeur:{n:'Cœur ardent',i:'coeur',vo:'feu',lv:12,p:1,v:p=>p?6+p*3:0,d:s=>`Passif : +${s.v} % de dégâts de feu.`},
 orbes:{n:'Orbes ardents',i:'orbes',vo:'feu',lv:18,m:20,cd:3,b:55,g:8,d:s=>`Des sphères de feu tournent autour de toi et percutent les ennemis : ${s.pc} % à chaque choc.`},
 eruption:{n:'Éruption',i:'eruption',vo:'feu',lv:22,m:24,cd:4.5,b:130,g:18,d:s=>`Le sol s’ouvre en cercles de plus en plus larges : ${s.pc} % par gerbe.`},
 phenix:{n:'Phénix',i:'phenix',vo:'feu',lv:24,p:1,v:p=>p?Math.max(50,155-p*5):0,d:s=>`Passif : un coup mortel te laisse en vie et embrase les alentours, une fois toutes les ${s.v} secondes.`},
 soleil:{n:'Soleil noir',i:'soleil',vo:'feu',lv:30,m:40,cd:16,b:620,g:80,d:s=>`Un astre sombre aspire les ennemis, puis explose : ${s.pc} % en dégâts de feu.`},
 /* ---- orage ---- */
 arc:{n:'Trait d’orage',i:'trait',vo:'orage',lv:1,m:3,cd:.3,b:72,g:10,d:s=>`Un éclair file droit et traverse tout ce qu’il touche : ${s.pc} % en dégâts de foudre.`},
 statique:{n:'Charge statique',i:'statique',vo:'orage',lv:5,p:1,v:p=>p?8+p*2:0,d:s=>`Passif : tes dégâts de foudre ont ${s.v} % de chances de figer l’ennemi et de sauter sur son voisin.`},
 mine:{n:'Mines d’éclairs',i:'mine',vo:'orage',lv:8,m:10,cd:1,b:62,g:9,d:s=>`Sème des mines qui éclatent au passage d’un ennemi : ${s.pc} % chacune.`},
 celer:{n:'Vif-argent',i:'celer',vo:'orage',lv:10,p:1,v:p=>p?4+p:0,d:s=>`Passif : +${s.v} % de vitesse de marche et de lancer.`},
 tempete:{n:'Œil de la tempête',i:'tempete',vo:'orage',lv:14,m:22,cd:4,b:85,g:12,d:s=>`Un orage te suit et foudroie les ennemis proches : ${s.pc} % par éclair.`},
 saut:{n:'Saut d’éclair',i:'saut',vo:'orage',lv:16,m:12,cd:5,b:110,g:14,d:s=>`Disparaît et réapparaît plus loin, dans un coup de foudre au départ et à l’arrivée : ${s.pc} %.`},
 givre:{n:'Sentinelle de givre',i:'givre',vo:'orage',lv:18,m:14,cd:1.2,b:70,g:9,d:s=>`Pose une sentinelle qui souffle le froid : ${s.pc} % par souffle, et ralentit fortement.`},
 garde:{n:'Bouclier d’orage',i:'garde',vo:'orage',lv:20,m:24,cd:18,b:150,g:20,d:s=>`Un bouclier encaisse les coups à ta place. S’il cède, il foudroie les alentours : ${s.pc} %.`},
 maitre:{n:'Maîtresse des tempêtes',i:'maitre',vo:'orage',lv:24,p:1,v:p=>p?6+p*3:0,d:s=>`Passif : +${s.v} % de dégâts de foudre.`},
 jugement:{n:'Jugement',i:'jugement',vo:'orage',lv:30,m:40,cd:18,b:190,g:26,d:s=>`Le ciel se déchire : la foudre s’abat sans relâche sur tout ce que tu vois, ${s.pc} % par éclair.`},
 /* ---- ombre ---- */
 eventail:{n:'Éventail de dagues',i:'eventail',vo:'ombre',lv:4,m:5,cd:.4,b:62,g:9,d:s=>`Lance une volée de dagues : ${s.pc} % chacune.`},
 nuage:{n:'Brume toxique',i:'nuage',vo:'ombre',lv:8,m:11,cd:1.2,b:80,g:13,d:s=>`Une brume verte stagne sur la zone visée : ${s.pc} % par seconde en dégâts de poison.`},
 assassin:{n:'Point faible',i:'assassin',vo:'ombre',lv:12,p:1,v:p=>p?3+p:0,d:s=>`Passif : +${s.v} % de chances de coup critique.`},
 fumee:{n:'Disparition',i:'fumee',vo:'ombre',lv:14,m:12,cd:14,b:0,g:0,v:p=>180+p*8,d:s=>`Tu te fonds dans la fumée : les coups te manquent presque tous, et ton prochain coup inflige ${s.v} % de dégâts.`},
 crochet:{n:'Chaînes d’ombre',i:'crochet',vo:'ombre',lv:16,m:12,cd:6,b:100,g:14,d:s=>`Des chaînes ramènent les ennemis à tes pieds : ${s.pc} %, et les ralentissent.`},
 moisson:{n:'Moisson',i:'moisson',vo:'ombre',lv:20,m:14,cd:4.5,b:320,g:36,d:s=>`Un grand coup de faux : ${s.pc} %, triplé sur un ennemi blessé. S’il tue, il est aussitôt prêt et te soigne.`},
 soif:{n:'Soif des ombres',i:'soif',vo:'ombre',lv:24,p:1,v:p=>p?+(1+p*.18).toFixed(1):0,d:s=>`Passif : ${s.v} % de vie volée par coup.`},
 legion:{n:'Nuit des lames',i:'legion',vo:'ombre',lv:30,m:40,cd:22,b:120,g:16,d:s=>`Des ombres jaillissent de partout et frappent autour de toi : ${s.pc} % par coup, dix coups par seconde.`},
 /* ---- veilleurs ---- */
 armes:{n:'Maîtrise des armes',i:'armes',vo:'',lv:2,p:1,v:p=>p?5+p*3:0,d:s=>`Passif : +${s.v} % de dégâts avec Taillade.`},
 cri:{n:'Cri des Veilleurs',i:'cri',vo:'',lv:4,m:12,cd:2,b:0,g:0,v:p=>8+p*1.5|0,d:s=>`Toi et ton mercenaire infligez ${s.v} % de dégâts en plus.`},
 peau:{n:'Peau de fer',i:'peau',vo:'',lv:5,p:1,v:p=>p?8+p*5:0,d:s=>`Passif : +${s.v} % de défense.`},
 flair:{n:'Flair de pillarde',i:'flair',vo:'',lv:6,p:1,v:p=>p?8+p*4:0,d:s=>`Passif : +${s.v} % de chances de trouver mieux, et autant d’or en plus.`},
 meneuse:{n:'Meneuse',i:'meneuse',vo:'',lv:8,p:1,v:p=>p?10+p*6:0,d:s=>`Passif : ton mercenaire inflige ${s.v} % de dégâts en plus.`},
 recueil:{n:'Recueillement',i:'recueil',vo:'',lv:12,m:0,cd:22,b:0,g:0,v:p=>Math.round(6+p*.5),d:s=>`Te rend ${s.v} % de ta vie et de ton essence chaque seconde, pendant 4 secondes.`},
 puits:{n:'Puits d’essence',i:'puitse',vo:'',lv:15,p:1,v:p=>p?10+p*6:0,d:s=>`Passif : ton essence revient ${s.v} % plus vite.`},
 serment:{n:'Dernier serment',i:'serment',vo:'',lv:24,m:20,cd:40,b:0,g:0,v:p=>50+p,d:s=>`Rien ne te fait plier : ${Math.min(75,s.v)} % de dégâts subis en moins, et chaque coup reçu est renvoyé au double.`}});
/* valeurs qui grandissent, rang par rang */
{const F=Math.floor,D={
 griffe:{po:[0,0],por:2.1,pal:{5:'rend 4 essence par ennemi touché',10:'une chance sur cinq de frapper deux fois',20:'une chance sur trois de frapper deux fois'},pr:l=>({})},
 feu:{po:[0,0],por:7,pr:l=>({n:Math.min(11,5+F(l/3)),p:.95+Math.min(l,30)*.02}),af:[['n','Flammes'],['p','Portée',v=>Math.round(v*11)+' m']],pal:{5:'le sol brûle deux fois plus longtemps',10:'+25 % de dégâts aux ennemis déjà en feu',20:'une seconde vague suit la première'}},
 braise:{po:[2,0],por:11,pr:l=>({r:1.7+l*.05,n:l>=20?3:l>=10?2:1}),af:[['r','Rayon'],['n','Boules']],pal:{5:'laisse une flaque de feu',10:'deux boules',20:'trois boules'}},
 cendres:{po:[1,1],pre:'feu',pr:l=>({})},
 cadavre:{po:[0,1],pre:'feu',por:9,pr:l=>({r:3+l*.06,n:2+F(l/5),q:l>=20?.4:.25}),af:[['r','Rayon'],['n','Cadavres à la fois']],pal:{10:'le sol prend feu',20:'jusqu’à 40 % de la vie du mort'}},
 manteau:{po:[2,1],pre:'braise',pr:l=>({r:2.4+l*.06,t:16+l*.6}),af:[['r','Rayon'],['t','Durée','s']],pal:{10:'+15 à toutes les résistances tant qu’il dure',20:'+30 à toutes les résistances'}},
 mur:{po:[0,2],pre:'cadavre',por:8,pr:l=>({n:Math.min(15,5+F(l/2)),t:4+l*.15}),af:[['n','Largeur',v=>(v*1.2).toFixed(1).replace('.',',')+' m'],['t','Durée','s']],pal:{10:'ralentit ceux qui le traversent',20:'deux murs croisés'}},
 coeur:{po:[1,2],pre:'cendres',pr:l=>({}),pal:{10:'ignore 5 % des résistances ennemies',20:'ignore 10 % des résistances ennemies'}},
 meteore:{po:[0,3],pre:'mur',por:9,pr:l=>({n:6+F(l/6),r:2.4+l*.04}),af:[['n','Rochers'],['r','Rayon']],pal:{10:'chaque rocher embrase le sol',20:'un rocher géant tombe en dernier'}},
 orbes:{po:[2,3],pre:'manteau',pr:l=>({n:Math.min(8,2+F(l/4)),t:10+l*.4,r:2.3+l*.03}),af:[['n','Sphères'],['t','Durée','s'],['r','Distance']],pal:{10:'les sphères percutent plus souvent',20:'elles explosent en s’éteignant'}},
 eruption:{po:[0,4],pre:'meteore',por:7,pr:l=>({n:3+F(l/7),r:1.8+l*.03}),af:[['n','Cercles'],['r','Rayon des gerbes']],pal:{10:'projette et étourdit',20:'le sol brûle après coup'}},
 phenix:{po:[1,4],pre:'coeur',pr:l=>({}),pal:{10:'tu renais avec la moitié de ta vie',20:'tu renais avec toute ta vie'}},
 soleil:{po:[1,5],pre:'phenix',por:8,pr:l=>({r:5+l*.08}),af:[['r','Rayon']],pal:{5:'aspire de deux fois plus loin',10:'laisse une mer de flammes',20:'recharge en 10 secondes'}},
 arc:{po:[0,0],por:10,pr:l=>({n:l>=20?3:l>=8?2:1}),af:[['n','Éclairs']],pal:{8:'deux éclairs',14:'rend 1 essence par ennemi touché',20:'trois éclairs'}},
 foudre:{po:[2,0],por:8,pr:l=>({n:3+F(l/8),t:9+l*.3}),af:[['n','Sentinelles à la fois'],['t','Durée','s']],pal:{10:'elles tirent 25 % plus vite',20:'elles visent deux ennemis à la fois'}},
 nova:{po:[0,1],pre:'arc',por:4,pr:l=>({r:5.2+l*.09}),af:[['r','Rayon']],pal:{10:'fige deux fois plus longtemps',20:'une seconde couronne suit la première'}},
 statique:{po:[1,1],pre:'arc',pr:l=>({}),pal:{10:'saute sur deux voisins'}},
 mine:{po:[2,1],pre:'foudre',por:8,pr:l=>({n:3+F(l/4),r:2.2+l*.04}),af:[['n','Mines'],['r','Rayon']],pal:{10:'elles s’élancent vers l’ennemi',20:'elles éclatent une seconde fois, à moitié force'}},
 chaine:{po:[0,2],pre:'nova',por:7,pr:l=>({n:4+F(l/3),r:5.5+l*.08}),af:[['n','Cibles'],['r','Longueur des bonds']],pal:{10:'le dernier bond explose',20:'deux éclairs partent à la fois'}},
 celer:{po:[1,2],pre:'statique',pr:l=>({}),pal:{10:'l’eau ne te ralentit plus'}},
 tempete:{po:[0,3],pre:'chaine',pr:l=>({t:10+l*.5,r:6.5+l*.1,n:l>=20?3:l>=10?2:1}),af:[['t','Durée','s'],['r','Rayon'],['n','Éclairs à la fois']],pal:{10:'deux éclairs à la fois',20:'trois éclairs à la fois'}},
 saut:{po:[1,3],pre:'celer',por:8,pr:l=>({p:7+l*.2,r:2.4+l*.05}),af:[['p','Distance'],['r','Rayon']],pal:{10:'recharge en 3 secondes',20:'recharge en 1,5 seconde'}},
 givre:{po:[2,3],pre:'mine',por:7,pr:l=>({n:1+F(l/7),r:3.2+l*.06,t:12+l*.4}),af:[['n','Sentinelles de givre'],['r','Rayon'],['t','Durée','s']],pal:{10:'gèle sur place une fois sur quatre'}},
 garde:{po:[1,4],pre:'saut',pr:l=>({q:Math.round(35+l*4),t:14+l*.4}),af:[['q','Encaisse','% de ta vie'],['t','Durée','s']],pal:{10:'foudroie aussi en s’éteignant',20:'se refait lentement tant qu’il tient'}},
 maitre:{po:[0,4],pre:'tempete',pr:l=>({}),pal:{10:'ignore 5 % des résistances ennemies',20:'ignore 10 % des résistances ennemies'}},
 jugement:{po:[0,5],pre:'maitre',por:8,pr:l=>({t:3.5+l*.1,n:8+F(l/3)}),af:[['t','Durée','s'],['n','Éclairs par seconde']],pal:{10:'chaque éclair étourdit',20:'recharge en 11 secondes'}},
 bond:{po:[1,0],por:6,pr:l=>({p:6.9+l*.12}),af:[['p','Distance']],pal:{5:'recharge en 2,2 secondes',10:'chaque ennemi traversé te soigne',20:'ton coup suivant est critique'}},
 eventail:{po:[2,0],por:8,pr:l=>({n:Math.min(17,5+F(l/2)),e:1+F(l/7)}),af:[['n','Dagues'],['e','Ennemis traversés']],pal:{10:'les dagues empoisonnent',20:'elles reviennent dans ta main'}},
 venin:{po:[0,1],pre:'griffe',pr:l=>({})},
 voile:{po:[1,1],pre:'bond',pr:l=>({})},
 nuage:{po:[2,1],pre:'eventail',por:8,pr:l=>({r:2.4+l*.07,t:5+l*.2}),af:[['r','Rayon'],['t','Durée','s']],pal:{10:'ralentit ceux qui la respirent',20:'elle suit l’ennemi le plus proche'}},
 danse:{po:[0,2],pre:'venin',por:2.4,pr:l=>({t:1+l*.05,r:2.5+l*.05}),af:[['t','Durée','s'],['r','Rayon']],pal:{10:'chaque tour te soigne un peu',20:'rien ne t’arrête pendant la danse'}},
 fumee:{po:[1,2],pre:'voile',pr:l=>({t:3+l*.12}),af:[['t','Durée','s']],pal:{10:'recharge en 10 secondes',20:'te rend un quart de ta vie'}},
 double:{po:[2,2],pre:'nuage',pr:l=>({t:40+l*2}),af:[['t','Durée','s']],pal:{10:'ton ombre frappe 30 % plus vite',20:'elle inflige moitié plus de dégâts'}},
 assassin:{po:[0,3],pre:'danse',pr:l=>({}),pal:{10:'+10 % encore contre les chefs',20:'+20 % encore contre les chefs'}},
 crochet:{po:[1,3],pre:'fumee',pr:l=>({r:5+l*.12}),af:[['r','Rayon']],pal:{10:'étourdit une seconde',20:'recharge en 3,5 secondes'}},
 moisson:{po:[0,4],pre:'assassin',por:2.6,pr:l=>({r:3+l*.05,s:35+Math.min(15,l*.75)}),af:[['r','Portée'],['s','Seuil de blessure','%']],pal:{10:'frappe tout autour de toi'}},
 soif:{po:[1,4],pre:'crochet',pr:l=>({}),pal:{10:'+5 % de vitesse d’attaque',20:'+12 % de vitesse d’attaque'}},
 legion:{po:[1,5],pre:'soif',por:5,pr:l=>({t:5+l*.15,r:6+l*.1}),af:[['t','Durée','s'],['r','Rayon']],pal:{5:'tu subis un tiers de dégâts en moins',20:'recharge en 14 secondes'}},
 armes:{po:[0,0],pr:l=>({}),pal:{10:'+8 % de vitesse d’attaque'}},
 cri:{po:[1,0],pr:l=>({t:25+l*2}),af:[['t','Durée','s']],pal:{10:'fait fuir les ennemis proches'}},
 peau:{po:[2,0],pr:l=>({}),pal:{10:'+8 à toutes les résistances',20:'+16 à toutes les résistances'}},
 marque:{po:[0,1],pre:'armes',por:9,pr:l=>({r:4.4+l*.1,t:7+l*.25}),af:[['r','Rayon'],['t','Durée','s']],pal:{10:'les maudits sont ralentis',20:'ils explosent en mourant'}},
 meneuse:{po:[1,1],pre:'cri',pr:l=>({}),pal:{10:'sa présence te donne aussi 6 % de dégâts en plus'}},
 sang:{po:[2,1],pre:'peau',pr:l=>({})},
 flair:{po:[0,2],pr:l=>({}),pal:{10:'tu ramasses l’or de plus loin'}},
 recueil:{po:[1,2],pre:'meneuse',pr:l=>({}),pal:{10:'recharge en 15 secondes',20:'guérit et protège pendant qu’il agit'}},
 puits:{po:[2,2],pre:'sang',pr:l=>({}),pal:{10:'tes compétences coûtent 10 % de moins',20:'elles coûtent 20 % de moins'}},
 serment:{po:[1,3],pre:'recueil',pr:l=>({t:5+l*.2}),af:[['t','Durée','s']],pal:{10:'te rend aussitôt le tiers de ta vie'}}};
 for(const k in D)Object.assign(SKILLS[k],D[k])}
/* textes des anciennes compétences, rendus au rang réel */
SKILLS.meteore.d=s=>`Des rochers en feu s’écrasent sur la zone visée : ${s.pc} % chacun en dégâts de feu.`;
SKILLS.cadavre.d=s=>`Fait exploser les cadavres proches de la cible : ${s.pc} % chacun, plus une part de la vie du mort.`;
SKILLS.foudre.d=s=>`Pose un piège qui foudroie en ligne : ${s.pc} % par éclair.`;
SKILLS.chaine.d=s=>`Un éclair bondit d’un ennemi à l’autre : ${s.pc} % par bond.`;
SKILLS.danse.d=s=>`Tu tournoies en restant libre de tes mouvements : ${s.pc} % à tout ce qui t’approche, huit fois par seconde.`;
SKILLS.double.d=s=>`Appelle ton ombre. Elle attaque avec ${s.pc} % de tes dégâts et attire les coups.`;
SKILLS.marque.d=s=>`Maudit la zone visée : les ennemis y subissent ${s.v} % de dégâts en plus et perdent 40 points de résistance, quelle qu’elle soit.`;
/* recharges qui raccourcissent aux paliers */
const RECH={bond:l=>l>=5?2.2:2.6,soleil:l=>l>=20?10:16,saut:l=>l>=20?1.5:l>=10?3:5,jugement:l=>l>=20?11:18,fumee:l=>l>=10?10:14,crochet:l=>l>=20?3.5:6,legion:l=>l>=20?14:22,recueil:l=>l>=10?15:22},rech=(k,l)=>RECH[k]?RECH[k](l):SKILLS[k].cd;
const prS=(k,l)=>SKILLS[k].pr(Math.max(1,l===undefined?G.d.lv(k):l));
Object.assign(LIENS.feu,{braise:2});Object.assign(LIENS.cadavre,{mur:2});Object.assign(LIENS.meteore,{eruption:2});Object.assign(LIENS.nova,{arc:3});Object.assign(LIENS.chaine,{arc:3});Object.assign(LIENS.foudre,{mine:3});
Object.assign(LIENS,{braise:{feu:3,meteore:3,soleil:2},manteau:{feu:2,orbes:3,mur:2},mur:{feu:3,cadavre:3,eruption:2},orbes:{braise:3,manteau:3},eruption:{meteore:3,mur:3},soleil:{eruption:3,meteore:2,braise:2},
 arc:{nova:3,chaine:3},mine:{foudre:4,nova:2},tempete:{chaine:3,nova:3},saut:{arc:3,nova:2},givre:{foudre:3,mine:3},garde:{nova:3,tempete:2},jugement:{tempete:3,arc:3},
 eventail:{griffe:3,nuage:2},nuage:{venin:3,eventail:3},crochet:{bond:3,danse:2},moisson:{griffe:3,danse:3},legion:{double:4,moisson:2}});
/* ordre d'affichage */
const ARBRES=['feu','orage','ombre',''];
const dansArbre=v=>Object.keys(SKILLS).filter(k=>SKILLS[k].vo===v);
