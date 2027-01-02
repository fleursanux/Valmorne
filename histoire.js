/* VALMORNE — l'histoire : prologue, un récit à l'arrivée et à la fin de chaque acte, ce que racontent les gens, les derniers mots des rois */
'use strict';
/* [clé, titre, sous-titre, paragraphes, condition] */
const RECIT=[
 ['pro','Prologue','La vingt-septième tombe',[
  'Il y avait dans la montagne un cœur de métal, tombé du ciel, qui battait tout seul. Azgaroth, roi des forges, en tira un anneau. Celui qui le portait ne mourait pas.',
  'Ils étaient trois rois dans la vallée, et aucun ne voulait mourir. Mordrain des cryptes, Khar-Oum des sables et Azgaroth de la montagne brisèrent l’anneau en trois. Chacun s’en fit une couronne.',
  'Un morceau d’éternité ne suffit pas à vivre. Il suffit à ne pas mourir. Quand Mordrain tomba, les deux autres trinquèrent. Alors Mordrain frappa à la porte.',
  'Depuis, les morts de Valmorne ne restent plus couchés. Il ne reste debout que les Veilleurs, un feu de camp, et la peur qu’il s’éteigne.',
  'Ce matin, au camp, on a trouvé la vingt-septième tombe ouverte, la terre poussée du dedans. À côté du trou, il y avait toi. Tu ne te souviens de rien, sauf de tes griffes.']],
 ['a0','Acte I','Les morts de Valmorne',[
  'Aldric t’a prise pour une revenante, puis il t’a donné de la soupe. « Ceux d’en bas ne mangent pas, dit-il. Donc tu es des nôtres. Jusqu’à preuve du contraire. »',
  'Le roi Mordrain rassemble ses morts sous la lande. Chaque nuit ils montent d’une marche. Il faut descendre, et lui reprendre sa couronne.'],c=>1],
 ['b0','La fin de Mordrain','Première couronne',[
  'Sous le masque du roi, il n’y avait plus de visage. Juste la couronne, chaude comme un pain sorti du four, et ce bruit au fond du métal : un battement.',
  'Avant de se taire, il a regardé tes mains. « Toi aussi, tu as gratté la terre », a-t-il dit. Tu n’en as parlé à personne.'],c=>c.prog>=1],
 ['a1','Acte II','La forêt qui file',[
  'Mordrain avait une reine. Quand il est mort, Ysmelda a voulu recoudre ce qui lui manquait. Elle a filé jour et nuit, des cheveux d’abord, puis autre chose.',
  'Les charbonniers l’ont endormie sous un chêne. Un hiver trop froid, ils ont coupé le chêne. À Sylvemorte, on n’entend plus les oiseaux.'],c=>c.va.includes(1)],
 ['b1','La fin d’Ysmelda','Le dernier fil',[
  'Dans la couveuse, au milieu des œufs, il y avait un linceul presque terminé, à la taille d’un roi. Elle le reprisait depuis cent ans.',
  'La soie de Sylvemorte est redevenue froide. Sève dit que c’est bon signe. Elle a quand même brûlé tout son stock.'],c=>c.prog>=2],
 ['a2','Acte III','Sables et cendres',[
  'Khar-Oum n’a pas attendu la mort : il s’est fait enterrer vivant, couronne au front, pour lui échapper en dormant. Le désert a grandi par-dessus lui.',
  'Il a faim, maintenant. Les caravanes disparaissent une à une, et leurs traces tournent en rond. Au nord, Bourg-en-Cendres brûle d’un feu venu d’en bas.'],c=>c.va.includes(2)],
 ['b2','La fin de Khar-Oum','Deuxième couronne',[
  'Le sable s’est vidé comme un sablier cassé. En dessous, il y avait une ville, puis des gens assis à table, qui n’avaient pas eu le temps de se lever.',
  'Les deux couronnes ne supportent pas d’être posées côte à côte. La nuit, dans ton sac, elles se cherchent.'],c=>c.prog>=3],
 ['a3','Acte IV','Les eaux du dessous',[
  'Le Hiérophante a appris aux rois à briser l’anneau. Il a été le premier à le regretter. « L’air est un prêt », prêchait-il. Alors il a commencé à rembourser.',
  'Il tire la mer vers la vallée, marche après marche, pour noyer le cœur de la montagne. Avec tous ceux qui vivent entre les deux.'],c=>c.va.includes(3)],
 ['b3','La fin du Hiérophante','Ce qu’il voulait vraiment',[
  '« J’essayais de l’éteindre, a-t-il dit. Tu crois me battre, et tu gardes le feu. » L’eau est redescendue d’une marche, puis de deux.',
  'Dans ses notes, une liste de vingt-sept noms, vingt-sept essais pour ramener quelqu’un sans couronne. Le dernier n’est pas rayé. L’encre a coulé dessus.'],c=>c.prog>=4],
 ['a4','Acte V','Le cœur de forge',[
  'Brann te l’avoue enfin : il était l’apprenti d’Azgaroth. Il a vu le roi des forges remplacer sa poitrine, morceau par morceau, jusqu’à y loger le cœur tombé du ciel.',
  'Le Bastion tient les portes de la montagne. Derrière, le marteau frappe tout seul, en rythme. Tu connais ce rythme. Il bat aussi dans ton cou.'],c=>c.va.includes(4)],
 ['b4','La fin d’Azgaroth','Troisième couronne',[
  'Il est tombé à genoux, et il a souri. « Ma plus belle pièce, a-t-il dit en te regardant. Je t’avais crue ratée. »',
  'Tu es la vingt-septième. La seule qui soit revenue sans couronne, parce que le Hiérophante a glissé dans ta poitrine un éclat du cœur, et que tu as poussé la terre toi-même.',
  'Aldric n’a rien dit. Il a remis du bois dans le feu, et il t’a gardé ta place.'],c=>c.prog>=5],
 ['c1','Cauchemar','Les couronnes se souviennent',[
  'Un cœur ne s’arrête pas parce qu’on lui a pris ses couronnes. Il bat plus vite. Les rois se relèvent, et cette fois ils savent ton nom.',
  'Tout est à refaire, contre des ennemis qui ont appris à te connaître.'],c=>c.prog>=5],
 ['c2','Enfer','Le fond de la montagne',[
  'Les morts ne montent plus une marche par nuit. Ils ont fini de compter. Au camp, il reste assez de bois pour tenir jusqu’à toi.',
  'Frère Corvin a cessé de prier pour les vivants. « Je prie pour toi, dit-il. Je n’ai pas trouvé la bonne case. »'],c=>c.prog>=10],
 ['fin','Le Trône','Les trois ensemble',[
  'Trois couronnes, trois morceaux d’un même anneau. Séparées, elles empêchent de mourir. Réunies, elles referment la porte.',
  'Les rois les ont remises sur leurs têtes, côte à côte, pour la première fois depuis le partage. Ils t’attendent assis.'],c=>c.prog>=15],
 ['ep','Épilogue','Celle qui a gardé le feu',[
  'L’anneau s’est refermé avec un bruit de serrure. Dans toute la vallée, les morts se sont couchés, doucement, comme des gens fatigués.',
  'Le cœur de la montagne s’est arrêté. Tu as attendu que le tien fasse pareil. Tu as attendu longtemps.',
  'Il bat encore. Personne ne sait pourquoi. Aldric dit que certaines choses, une fois qu’elles ont commencé à vivre, n’ont plus besoin de permission.',
  'Le fossoyeur a rebouché la vingt-septième tombe. Il a planté dessus un arbre, et il t’a demandé de quelle sorte tu voulais.'],c=>c.uber>0]];
/* une phrase la première fois qu'on entre quelque part */
const SEUIL={6:'La lande où l’on t’a trouvée. Les loups te laissent passer un instant de trop, comme s’ils hésitaient.',0:'L’air sent la cire et la terre retournée. Quelqu’un a gravé des noms sur les murs, puis les a corrigés.',9:'Des fils entre les troncs, tendus comme des cordes à linge. À chaque pas, quelque chose, plus loin, le sait.',1:'Les parois respirent. Ce ne sont pas des parois.',7:'Une rue, des volets, une charrette. Tout brûle sans se consumer, comme un souvenir.',2:'Sous le sable, des portes. Derrière les portes, du sable.',10:'L’eau est noire et tiède. Une cloche sonne, très bas sous tes pieds.',3:'Le temple récite encore ses prières. Les bulles montent à la fin des phrases.',8:'La neige étouffe tout, sauf le marteau. Il vient de l’intérieur de la montagne.',4:'Ici, le battement fait trembler les dents. Le tien s’est mis à la même cadence.'};
const DERNIER={mordrain:'« Enfin… quelqu’un ferme la porte. »',ysmelda:'« Il manquait… si peu de fil. »',kharoum:'« Était-ce déjà… le matin ? »',hierophante:'« Rends l’air… quand tu auras fini. »',azgaroth:'« Ma plus belle pièce… »'};
/* ce que racontent les gens, à mesure que l'on avance : [victoires nécessaires, texte] */
const DITS={
 aldric:[[0,'« J’ai été garde des trois rois, à tour de rôle. Le premier payait bien, le deuxième payait tard. Le troisième demandait des volontaires. »'],[1,'« Tu lui as pris sa couronne et tu dors avec. Moi, j’ai porté sa lance dix ans, et je n’osais pas regarder plus haut que ses bottes. »'],[5,'« Je l’ai su le premier matin. Tes ongles étaient pleins de terre. J’ai pensé : si elle a creusé pour sortir, ce n’est pas pour nous faire du mal. »']],
 odile:[[0,'« Mon mari est dans la rangée du fond. Il vient parfois jusqu’à la barrière. Je lui dis les prix du jour, ça le calme. »'],[1,'« Il n’est pas venu cette nuit. J’ai laissé la lampe allumée quand même. »'],[3,'« On m’a proposé une fortune pour une couronne. J’ai demandé qui achetait. L’homme n’avait pas d’ombre, alors j’ai doublé le prix. »']],
 brann:[[0,'« Je forge des lames, pas des couronnes. Ne me demande pas pourquoi. »'],[2,'« Le métal de cette couronne, je le reconnais au son. On ne l’a pas coulé. On l’a persuadé. »'],[4,'« J’étais son apprenti. Je tenais la lampe pendant qu’il s’ouvrait la poitrine. Il me demandait si c’était droit. »'],[5,'« L’éclat que tu portes, c’est moi qui l’ai poli. Je ne savais pas pour qui. Il est bien droit. »']],
 maelle:[[0,'« Les loups m’ont gardée trois jours sans me manger. Ils attendaient un ordre. C’est ça qui m’a fait le plus peur. »'],[2,'« Je compte mes flèches le soir. Hier j’en avais une de plus. Quelqu’un me les rapporte. »'],[5,'« Je me fiche de la terre que tu as sous les ongles. Tu couvres ma gauche, je couvre ta droite. »']],
 aubin:[[0,'« Je copie les noms des morts pour qu’ils n’aient pas à les chercher. Il y en a un que je n’arrive pas à lire : le vingt-septième. »'],[2,'« Les runes ne sont pas des mots. Ce sont des ordres, donnés au métal du cœur. Certaines disent “tiens”. Une seule dit “lâche”. »'],[4,'« J’ai retrouvé la page. L’encre a coulé, mais on devine la première lettre. C’est la même que la tienne. »']],
 seve:[[0,'« La reine venait chercher ses teintures ici, autrefois. Toujours du rouge. Elle disait que c’était pour un manteau. »'],[2,'« J’ai brûlé la soie. Elle n’a pas crié, mais elle a mis longtemps. »'],[4,'« Un chêne repousse là où ils avaient coupé l’ancien. Je n’ai rien planté. »']],
 idris:[[0,'« Je connais le désert comme ma poche : j’y ai tout perdu. »'],[3,'« Une caravane est revenue ce matin. Pas les gens. Mais les bêtes étaient brossées et nourries, et l’une d’elles portait ma vieille écharpe. »'],[5,'« Le sable a cessé d’avancer. J’ai planté un bâton pour vérifier. Depuis, je dors. »']],
 anguille:[[0,'« J’ai appris à nager à tous les enfants du Havre. L’eau m’en a rendu quatre. Je les borde encore. »'],[4,'« Il croyait sauver le monde, le vieux. Les plus dangereux, ce sont ceux qui ont raison. »'],[5,'« L’eau redescend. On a retrouvé l’école. Les ardoises sont encore lisibles. »']],
 nerine:[[0,'« Quand on se noie, on finit par entendre une voix qui compte. Elle s’est arrêtée à vingt-sept. »'],[4,'« Il soignait, avant. J’ai appris dans ses livres. C’est pour ça que je reconnais la cicatrice, là, sous ta clavicule. »'],[5,'« Ton pouls est régulier. Trop régulier. Garde-le, il te va bien. »']],
 corvin:[[0,'« J’ai béni l’anneau, il y a longtemps. On m’avait dit que c’était pour un mariage. »'],[3,'« Je ne prie plus pour les morts. Ils se débrouillent. Je prie pour ceux qui les attendent. »'],[5,'« J’ai cherché dans tous mes livres ce que tu es. Au bout du compte, j’ai écrit “vivante”. Il restait de la place sur la ligne. »']],
 aude:[[0,'« Trois gardiens de pierre, trois rois, trois serments. Celui qui a construit cet endroit manquait d’imagination, mais pas de patience. »'],[5,'« Le marteau s’est tu une heure entière. Mes soldats ont pleuré, et ils n’ont pas su dire pourquoi. »'],[10,'« Si tu dois tomber là-dessous, tombe vers l’avant. On viendra plus facilement te chercher. »']]};
UI.dits=q=>{const l=(DITS[q]||[]).filter(d=>G.c.prog>=d[0]);if(!l.length)return'';const c=G.c,n=l.length;if((c.hi['d_'+q]||0)<n)UI.dn=q;const vu=UI.dn!==q;return`<details class="dit" data-dit="${q}" ${vu?'':'open'}><summary>${vu?'Réécouter':'Écouter'} ${PNJ[q].n}</summary>${l.slice().reverse().map((d,i)=>`<p class="${i?'mut':''}">${d[1]}</p>`).join('')}</details>`};
{const C0=UI.close;UI.close=()=>{UI.dn=0;C0()};const Q0=UI.qbloc;UI.qbloc=()=>{const h=Q0(),q=UI.qui;if(!q||G.L!==G.camp||!DITS[q])return h;const d=UI.dits(q);G.c.hi['d_'+q]=DITS[q].filter(d=>G.c.prog>=d[0]).length;return h+d}}
/* l'écran de récit : le jeu attend, on lit à son rythme */
UI.recit=k=>{const R=RECIT.find(r=>r[0]===k);if(!R||G.mode!=='jeu')return;const c=G.c;c.hi[k]=1;G.save();if(G.stop)return;G.mode='recit';G.held={};G.hold=false;G.joy=null;UI.close();const e=$('#recit');let i=0;const p=()=>{e.innerHTML=`<div class="rc"><small>${R[2]}</small><h2>${R[1]}</h2><p>${R[3][i]}</p><div class="act"><button class="fort" data-rc="s">${i<R[3].length-1?'Continuer':k==='pro'?'Se lever':'Reprendre'}</button>${i<R[3].length-1?'<button data-rc="p">Passer</button>':''}</div><span class="pts">${R[3].map((_,j)=>j===i?'●':'○').join(' ')}</span></div>`;e.querySelector('button').focus({preventScroll:true});sfx('papier')},fin=()=>{e.hidden=true;e.innerHTML='';if(G.mode==='recit')G.mode='jeu';G.h&&(G.h.inv=Math.max(G.h.inv,1.5));UI.rt=0};
 e.hidden=false;e.onclick=x=>{const b=x.target.closest('[data-rc]');if(!b)return;if(b.dataset.rc==='p'||i>=R[3].length-1)return fin();i++;p()};UI.rcSuite=()=>{if(i>=R[3].length-1)fin();else{i++;p()}};p()};
addEventListener('keydown',e=>{if(G.mode!=='recit')return;if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)UI.rcSuite()}else if(e.code==='Escape'){e.stopImmediatePropagation();$('#recit [data-rc=p]')?.click()||$('#recit [data-rc=s]')?.click()}},true);
G.histoirePas=()=>{const c=G.c,L=G.L;if(!c||!c.hi||G.mode!=='jeu'||!L||G.cine||UI.gc)return;const calme=L===G.camp||L.f===1&&L.mobs.every(m=>!m.boss||m.dead&&m.dt>3.5)&&!G.near(12);
 if(L!==G.camp&&!L.uber&&!L.cave&&!L.ch&&SEUIL[L.z]&&!c.hi['z'+L.z]){c.hi['z'+L.z]=1;UI.log(SEUIL[L.z],'#d8c8e8')}
 if(!calme||UI.l||UI.r||c.hand)return;const R=RECIT.find(r=>!c.hi[r[0]]&&r[4]&&r[4](c));if(R&&(L===G.camp||/^b|^ep/.test(R[0]))){UI.recit(R[0])}};
{const M0=G.mig;G.mig=c=>{M0(c);if(!c.hi){c.hi={};if(c.prog>0||c.time>120){for(const r of RECIT)if(!r[4]||r[4](c))c.hi[r[0]]=1;for(let z=0;z<11;z++)if(z!==5&&c.prog>=(z>5?ZONES[z]&&ZONES[z].ap:z))c.hi['z'+z]=1;c.hinf=1}}};
 const V0=G.pouvoirs;let t=0;G.pouvoirs=(dt,mv)=>{V0(dt,mv);t+=dt;if(t>1){t=0;G.histoirePas()}};
 const K0=G.kill;G.kill=(m,el)=>{const r=K0(m,el);if(m.boss&&DERNIER[m.boss]&&!G.L.uber)UI.log(DERNIER[m.boss],'#ffd8a0');return r};
 /* nouveau personnage : le prologue d'abord */
 const E0=G.enterCamp;G.enterCamp=(...a)=>{const r=E0(...a);const c=G.c;if(c&&c.n&&c.hi&&!c.hi.pro&&!G.accueil&&G.mode==='jeu')UI.recit('pro');return r}}
PAN.histoire=()=>{const c=G.c,S=G.S.hist,o=RECIT.filter(r=>c.hi[r[0]]||!r[4]||r[4](c)),t=UI.ht||'r';return`<h2>Histoire</h2><div class="onglets"><button data-ht="r" class="${t==='r'?'sel':''}">Le récit</button><button data-ht="g" class="${t==='g'?'sel':''}">Les gens</button><button data-ht="p" class="${t==='p'?'sel':''}">Pages (${S.length}/${HIST.length})</button></div>`+(t==='r'?o.map((r,i)=>`<details class="mot" ${i===o.length-1?'open':''}><summary><b class="ch2">${r[1]}</b> <span class="mut">${r[2]}</span></summary>${r[3].map(p=>`<p>${p}</p>`).join('')}</details>`).join('')+(o.length<RECIT.length?'<p class="mut">La suite s’écrira plus bas.</p>':'')
 :t==='g'?Object.keys(DITS).filter(q=>c.hi['d_'+q]).map(q=>`<details class="mot"><summary><b class="ch2">${PNJ[q].n}</b></summary>${DITS[q].slice(0,c.hi['d_'+q]).map(d=>`<p>${d[1]}</p>`).join('')}</details>`).join('')||'<p>Parle aux gens des villes : ce qu’ils racontent change à mesure que tu avances.</p>'
 :(S.length?'':'<p>Aucune page pour l’instant. Fouille les étagères, les tables et les corps.</p>')+HIST.map((h,i)=>S.includes(i)?`<div class="mot"><h3>${h[0]}</h3><p><em>« ${h[1]} »</em></p></div>`:'').join('')+`<p class="mut">${S.length} sur ${HIST.length}. Toutes réunies, elles rapportent 2 points de compétence.</p>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ht]');if(b&&G.mode==='jeu'){UI.ht=b.dataset.ht;sfx('clic');UI.refresh()}});

/* l'encyclopédie (encyclopedie.html, fabriquée par ency.js) s'ouvre par-dessus le jeu, qui attend */
UI.ency=()=>{if($('#ency-v'))return;const m=G.mode,v=document.createElement('div');if(m==='jeu'){G.save();G.held={};G.hold=false;G.joy=null;UI.close()}G.mode='ency';v.id='ency-v';v.innerHTML='<div><b>Encyclopédie</b><button type="button">Revenir au jeu</button></div><iframe src="encyclopedie.html" title="Encyclopédie de Valmorne"></iframe>';const f=()=>{v.remove();removeEventListener('keydown',k,true);if(G.mode==='ency')G.mode=m},k=e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();f()}};v.querySelector('button').onclick=e=>{e.stopPropagation();f()};v.querySelector('iframe').onload=e=>{try{e.target.contentWindow.addEventListener('keydown',x=>{if(x.code==='Escape')f()})}catch(x){}};addEventListener('keydown',k,true);document.body.append(v);v.querySelector('button').focus({preventScroll:true})};
DO.ency=()=>{UI.ency();return 1};

/* le fil rouge, en tête du journal : seules les couronnes reprises en Enfer ouvrent le Trône */
{const J1=PAN.quetes;PAN.quetes=()=>{const c=G.c,p=Math.min(15,c.prog),K=[[11,'Mordrain','I'],[13,'Khar-Oum','III'],[15,'Azgaroth','V']];return J1().replace('<h2>Journal</h2>',`<h2>Journal</h2><div class="qj e${c.uber?3:1}"><h3>Les trois couronnes</h3><small>Quête finale, en Enfer</small><p>Mordrain, Khar-Oum et Azgaroth portent chacun une couronne qui les empêche de mourir. En Normal et en Cauchemar, ils se relèvent toujours. Seules les couronnes reprises en Enfer ouvrent le Trône, où ils t’attendent tous les trois.</p>${p<10?'<p><b>Pour l’instant, avance dans l’aventure : cette quête commence en Enfer.</b></p>':`<p>${K.map(k=>`<b>${p>=k[0]?'✓':'·'} Couronne de ${k[1]}</b>, fin de l’acte ${k[2]}`).join('<br>').replace('de Azg','d’Azg')}</p>${p<15?'':`<p><b>${c.uber?'L’anneau est refermé. Tu peux encore défier les trois rois, par la grande porte.':'Le Trône est ouvert : passe par la grande porte.'}</b></p>`}`}</div>`)}}
