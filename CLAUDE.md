# Consignes pour Claude

- Le jeu est en français, sans mots techniques à l’écran.
- Modifier `jeu/`, tester, puis envoyer sur `main` : le site, les téléphones et les applications se mettent à jour seuls.
- Ne toucher à `app/` que pour l’enveloppe Electron : cela refabrique les applications et oblige à réinstaller.
- Les sauvegardes sont dans `localStorage['valmorne-1']` : toute nouvelle donnée doit accepter les anciennes (`G.load`, `G.mig`).
- Deux qualités : ordinateur (`*_hd.js`, `HD` vrai, niveau 3 « ultra ») et téléphone. Un nouveau modèle a besoin des deux versions.
- Créatures : `cd sculpt && python3 creatures.py ../jeu/modeles.js` ; HD : `VOX=.72 TRI=2.5 python3 creatures.py ../jeu/modeles_hd.js`. Garder `const TEXTURES={}` en tête de ces deux fichiers. heros, roi, azgaroth et garde viennent de `m_*.js` (Tripo, `sculpt/tripo.py`).
- Plein air, personnages sauvés, loup et coffre-monstre : `sculpt/nouveaux.py` vers `jeu/m_plus.js` (et `m_plus_hd.js` avec VOX/TRI).
- Règles récentes : `jeu/quetes.js` (pierres, quêtes, mercenaires, coffres, événements, phases des boss, postures, terre maudite du jour, contrats, titres), `jeu/dehors.js` (lande, bourg, cime), `jeu/panneaux.js` (écrans). Leurs réglages sont à la fin de `jeu/data.js`.
- Objets : `jeu/objets.js` (familles, propriétés, uniques, ensembles, pouvoirs, chances), `jeu/armes.js` (façons de frapper, pouvoirs en jeu, apparence), `jeu/m_objets.js` (formes : `sculpt/objets.py` puis `sculpt/emballe.py`).
- Monde vivant : `jeu/regions.js` (les cinq régions ouvertes et leurs lieux, tableaux LX, LIEUX, PLAN), `jeu/donjons.js` (salles, portes, secrets, taches au sol), `jeu/vie.js` (ce qui se fouille : tableau FOU ; surprises, bêtes, ciel, suspense), `jeu/aventure.js` (monstres nommés, grottes, rencontres, carnet, cartes au trésor, vie des villes, pages d'histoire). Décors : `jeu/m_mondes.js` (`sculpt/mondes.py`). Zones 9 (Bois de Sylvemorte) et 10 (Marais du Havre) s'ajoutent à 6, 7 et 8.
- Actes et villes : `jeu/villes.js`, bâtiments dans `jeu/m_villes.js` (`sculpt/villes.py`).
- Une copie du jeu existe en artefact claude.ai : https://claude.ai/artifact/KB3EkULQjfYKqJvcUnwfYb. La mettre à jour avec les mêmes fichiers.
- Rendu réaliste : `jeu/rendu.js` (W.matiere, éclairage par image, flaques et reflets, lumière dans l'air, feuillages), `jeu/chocs.js` (débris physiques, sons de pas et d'ambiance), textures `jeu/m_matieres.js` et `m_matieres_hd.js` (`sculpt/matieres.py sortie taille qualité` : 512 74 et 1024 80). Humidité de chaque lieu : tableau MOUILLE. Reflets et ombres de lune dans l'air : qualité maximale seulement.
- Personnages Higgsfield : 4 vues en T (face, gauche, dos, droite : Seedream) puis `tripo_h3_1_multiview_to_3d` ; montage `TOURNE=1 [HD=_hd] python3 tripo.py nom fichier.glb faces .51 .28 .098 .24 .375 .845`. Héroïne refaite ainsi (couleur 1.02 dans skinMat).

## Personnages et armes Higgsfield (déc. 2026)
- `sculpt/monter.sh` + `tripo.py` (PERSO=1, TEX=…) : GLB en T -> `p_<forme>(_hd).js`. `perso.js` les charge en arrière-plan après le démarrage ; les anciens modèles servent en attendant.
- `sculpt/armes3d.py` : 22 armes et boucliers -> `p_armes(_hd).js` (constante ARM3 : modèle, textures, icône). `gestes.js` : apparence, tenue (seconde main par bras à deux os), gestes par famille (table GST), corde d'arc animée.
- Deux modèles par famille : ouvrages 0-1 et ouvrages 2-3 / ensembles / uniques.
- `sculpt/sons.py` : mp3 Higgsfield -> `p_sons.js` et `p_musique.js`. `bruits.js` : lecture spatialisée, voix par espèce (table VX), impacts, feu et vent, musique par lieu en fondu. Les sons synthétiques de `son.js` et `chocs.js` restent en secours.
- `sculpt/decor3d.py` : 28 décors -> `p_decor1..4(_hd).js` (mêmes noms `d_…` et mêmes tailles que les anciens) ; `decor.js` donne la matière et remplace les pièces déjà posées. `W.matSeul` : maison avec sa propre matière (transparence devant l'héroïne).
- `sculpt/betes.py` : loup, araignée, scarabée -> `p_betes(_hd).js` ; les variantes (cracheuse, Ysmelda, Khar-Oum) reprennent le modèle avec une teinte `co`.
- Casques et grimoire : dans `armes3d.py`, posés par `gestes.js`.

## Robots testeurs (outils/testeurs, à lancer depuis /home/claude)
- `nuit.sh graine` : grande série (quêtes, grottes, sac, cartes, hasard ordinateur et téléphone), résultats dans /tmp/nuit_*.txt.
- `beta_q` quêtes jouées à pied dans les 3 difficultés, `beta_g` grottes, `beta_m` tout est-il joignable, `beta_s` appuie partout au hasard, `beta_i` aucun objet perdu, `beta_c` contrats, terres maudites, trésors, boss, `beta_x` sorts, monstres, pouvoirs, `beta_r` fermer et rouvrir, `fuite` mémoire.
- Grottes : `L.gq={g,t,fin}`, `G.grotteFait('g'|'t')`. Escaliers : `L.stairs.vise` (clic) ou arrêt de 0,8 s dessus.
- Tout ce qui est animé et ajouté à `L.group` est libéré par `W.free` (squelettes compris).

## Difficulté (d'après Diablo II)
- `PALIER` dans data.js règle tout par difficulté : `pen` résistances −40/−100, `xp` perte à la mort 5/10 % (75 % rendus par la dépouille, `c.dep`), `vol`/`gel` affaiblis, `cout` des sorts, `cad`/`v` vivacité, `cote` contournement, `reg` régénération, `plus` plafond de niveau au-dessus du plancher (`niveauZone`), `xpm`. `DUR` : vie et dégâts.
- Immunités : `m.imu`, une par espèce et par carte ; jamais sur une cible de quête ni un boss ; la Marque funeste ouvre une brèche (60 %).
- Élites : `saut`, `meneur`, `soigneur` dans `G.pouvElite`. Un coup est plafonné à 40 % de la vie (65 % pour un boss).
- Mesurer avec `K0=20 node botd1.js 31 ombre` puis `python3 bilan.py fichier`.


## Ajouts du 30 décembre 2026
- `voies.js` : les quatre arbres (49 compétences), valeurs par rang (`pr`), paliers (`pal`), place (`po`), prérequis (`pre`), portée au clic gauche (`por`). `sorts.js` : leurs effets (`SORTS`), projectiles `G.projet`, minuteries `G.sortsPas`, passifs ajoutés à `G.calc`.
- `arbre.js` : écran des compétences, clic gauche au choix (`c.lmb`, `G.gauche`), touches modifiables (`ACT`, `G.S.o.tou`), volumes (`VOLS`, `G.S.o.v`), messages (`c.msg`).
- `confort.js` : gué (`W.gue`, `L.wet` ; ces cases ont `L.g=1`), couvercles et râteliers animés, coffre à onglets (`G.cof`, `c.cof`, `G.S.ons`, `G.S.pi`, `G.S.chs`), cartes au trésor (`G.poseCroix`, flèche rouge).
- `histoire.js` : récits (`RECIT`), paroles des gens (`DITS`), phrases d'entrée (`SEUIL`). Rien ne s'affiche quand `G.stop` est vrai (tests).
- `demarre.js` : lancement et boucle, toujours en dernier.
- Tailles : sac 10 × `SACH`, onglet de coffre 10 × `COFH`.
- `vb.js` mesure les dégâts de chaque compétence aux rangs 1, 10 et 20 ; `vs.js` en fait une photo.

### Actes allongés et Coffret
- `actes.js` : 35 zones nouvelles (ids 11 à 45). `CHAINE[a]` donne les 9 zones d'un acte (10 étapes : le donjon du roi a deux étages) ; `cote:1` = donjon à l'écart. L'expérience (`mobXp`) a été divisée par 2,4 pour garder les mêmes niveaux aux mêmes endroits ; les dégâts des monstres montent de 35 % après l'acte I, car on trouve plus de butin.
- `coffret.js` : `c.cf` (contenu, recettes, braises), `c.cq['difficulté_acte']` = {i indice, p pièce, f finie}, `G.cfr(acte)` = rang 0 à 3. `RECETTES` : une par zone de quête, `m` reconnaît la mise, `f` fait le résultat. Une recette ne s'apprend que par `G.recetteQuete`.
- `p_rois2*.js` : Ysmelda et Khar-Oum, fabriqués par `sculpt/boss2.py` (pivots `pv` des pattes, `pt` du torse).
- Tests : `beta_k.js` (toutes les recettes, métier, braises, quête), `ve.js` (toutes les zones), `vr.js` (rois atteignables), `vm.js` (vieille sauvegarde), `vq.js` (les deux boss).

### Encyclopédie
- `outils/ency.js` fabrique `jeu/encyclopedie.html` en lisant les tableaux du jeu ; `deploie.sh` le relance à chaque mise en ligne. Les textes (trame, développement, historique des versions) sont écrits dans ce fichier : les compléter quand le jeu change. `outils/ency_img.js` refait les images `enc_*.jpg`.
- `UI.ency` (histoire.js) l'ouvre par-dessus le jeu, depuis l'accueil et le menu.

### Difficulté relevée (30 déc., après-midi)
- Réglages dans data.js : `RAMPE` (vie et dégâts gagnés entre les niveaux 3 et 14), `DUR` (par difficulté), `PALIER` (`pot` recharge des potions, `sou` soin, `cri` éveil des voisins, `vis` tir anticipé, `stf` étourdissement espacé, `tete` part des ennemis qui ignorent le mercenaire, `saut` bondisseurs, `plus` plafond de niveau).
- `durete.js` : gardes des élites, bonds, course, boss enragés, -30 % de dégâts subis pendant 2 s après un coup porté au contact.
- `court.sh "niveau zoneDebut zoneFin robot voie"` : essais courts en parallèle (3 à la fois au plus). C'est Antoine qui juge la difficulté, pas les robots.
- Fil des trois couronnes en tête du journal (histoire.js) et dans l'encyclopédie.
- Casques : taille, place et réduction de la tête dans `gestes.js` (tableau `q` des enfants de `a.head`) ; `TETE` (armes.js) ne sert qu'aux modèles de secours. Contrôle à l'œil : `vt.js t|o familles ouvrages`.
- `tete.js` : sous un casque, tête nue prise au modèle de Nérine, foulard rouge dessiné dans la matière, capuche repliée au cou. Réglages des casques : `CASQ` (il passe avant ceux de gestes.js).
- Téléphone : `DUR[0]` et `PALIER[0]` adoucis dans data.js (constante TEL). Couvercles de coffre : `W.doublure` (decor.js).

### Cartes gardées et retour en arrière
- `cartes.js` : graine par personnage et par lieu (`c.gr`), exploration (`c.vus`), derniers lieux gardés en mémoire (`G.gar`, 2 au téléphone, 5 sur ordinateur), passage `k:'retour'` à l'entrée. Tout le hasard du jeu passe par `HAS()` (data.js), jamais `Math.random()` : three.js s'en sert aussi et décalerait le dessin.
- Tests : `vq2.js` (retour, mort, mémoire), `vq3.js` (même dessin). Sarcophage : `W.cuve` (confort.js), `vs2.js`.

## Mercenaire partout, menus rangés (30 déc.)
- `mercenaire.js` : onglet PAN.merc utilisable hors ville (touche O), `G.majMerc` applique l'équipement tout de suite. ui.js : `F:'me'` dans le glisser-déposer. Au téléphone `UI.menu` n'affiche que 4 icônes + le bouton « plus » (`.mdr`).
- cartes.js : un roi blessé garde ses blessures (`c.bl`, sauvegardé), même après la mort de l'héroïne.

## Corps et mouvements de l'héroïne (30 déc., soir)
- `corps.js` (après tete.js) : ajoute au squelette bassin, buste, clavicules, poignets, doigts, pouces, chevilles et 5 os de cape ; recalcule les poids de `heros` et `cape_heros` ; remplace `W.anim` pour l'héroïne (a.os). Les autres personnages gardent l'ancien `W.anim`.
- `mouv.js` : mouvements enregistrés CC0 de github.com/scottpetrovic/mesh2motion-app, fabriqués par outils/mouvements (télécharger les .glb dans a/, `node dec.mjs` pour les décompresser, `python3 pack.py`). `e` = [début, impact, fin] de chaque coup.
- `JEU` dans corps.js : repos, course et coups par famille d'arme. Armes tenues par `mainR/mainL` (creux `a.pg`), poing `poing()`. Deux griffes seulement sans bouclier.

## Tous les personnages à forme humaine (30 déc., 18 h)
- corps.js s'applique à tout modèle avec `rig` : `mesure()` lit coude, poignet, main et pouce sur le maillage ; `ROLE` dit ce que chaque forme joue. Loups, araignées et scarabées gardent l'ancien `W.anim`.
- Clavicules sans rotation de repos (sinon les épaules s'écrasent). Boucliers réduits et collés à l'avant-bras dans `prend()`.
- `W.haut()` (world.js) : sur iPhone installé, l'image descend jusqu'au bas de l'écran. Boutons − et + supprimés, le zoom reste à deux doigts.

## Bêtes articulées (30 déc., 19 h)
- `betes.js` (après corps.js) remplace `W.anim`, `W.dort`, `G.vaque` pour loup, araignee(v), reine, scarabee, enfoui (`a.be` : 1 loup, 2 insecte).
- Loup : squelette `OSL` et mouvements `MVL` dans `mouvb.js`, fabriqués par outils/mouvements/packb.py à partir du renard Mesh2Motion (CC0).
- Insectes : `mesure()` trouve hanche, genou et pied de chaque patte sur le maillage ; pieds plantés dans le monde, deux groupes en alternance, cinématique inverse dans `patte()`. Le mimic garde l'ancien geste.

## Audit du 30 décembre (soir)
- `outils/tests/audit.md` et `improvements.json` : problèmes, priorités, état. `node outils/tests/essai.js jeu` avant chaque envoi (TOUT=1 : toutes les zones). GitHub le relance (« Vérifier le jeu »).
- `secours.js` : `ERR()` note les incidents dans localStorage `valmorne-incidents` ; F8, ?debug ou 7 appuis sur « Menu » : panneau de réglage. Sauvegarde de secours : clé `valmorne-1-b`.
- V14 à V17 attendent l'avis d'Antoine : ne pas les appliquer tout seul.

## Passages et eau (31 déc.)
- confort.js : `W.gue` rend toute l'eau des régions praticable (avant : 5 cases au plus, d'où des murs invisibles). `G.guide(L)` : flèche dorée le long du vrai chemin quand le carnet du lieu atteint 70 % (72 % des cases dans un souterrain).
- Pour tester plusieurs graines, vider `G.run` ET `G.gar`, sinon la même carte est reprise.

## soin.js (31 déc.)
- En-tête collant de tous les panneaux (`.tete`) et onglets du journal ; quêtes finies repliées (`UI.qf`).
- `W.mortFige(forme, 0-2)` : corps couché figé en maillage simple, remplace le décor « cadavre » quand le modèle est chargé.
- Rochers bfal/bfalb refermés et lissés au premier `W.model`. tete.js : le masque ne garde que sa face avant.
- `W.trou(s,'999.')` : décor plein, sans ajour (tout sauf feuillages et murs de souterrain) ; silhouette de l'héroïne dans soin.js (renderOrder 5, héroïne 6).
- `UI.at` = place du dernier marchand visité : `UI.open` et les onglets du journal le remettent à null, sinon la boucle ferme « carnet » dès qu'on est loin d'Aubin.
- photo.js : Menu > onglet Bugs (`UI.om==='bugs'`), captures dans IndexedDB `valmorne-captures`, raccourcis Maj+Cmd+1/2 (3 et 5 sont pris par macOS). Les fenêtres HTML sont redessinées par SVG foreignObject ; envoi par partage (téléphone) ou presse-papiers (ordinateur). Rien ne part tout seul.
- App 1.2 : `will-download` range les fichiers `valmorne-<date>.{jpg,mp4,webm,txt}` dans ~/Valmorne/Bugs. Antoine dit « regarde le dossier » : lire /Users/toinou/Valmorne/Bugs par le pont (device_list_dir puis device_stage_files), commencer par les .txt.
- Musique : 60 prompts Suno dans outils/musique/gen.py ; fichiers attendus menu, prologue, acteN-ville, acteN-01…09 (ordre de CHAINE), acteN-boss, trone, epilogue, mort (.mp3), à déposer dans ~/Valmorne/Musique.
- airs.js : musiques longues en flux (`AIRS` = lieu → liste de fichiers air_*.mp3, joués l'un après l'autre ; `ou()` = lieu actuel). Préparer un morceau : silences coupés, loudnorm -17, mp3 144k, `air_<nom>.mp3` dans valmorne/. L'ancien moteur (bruits.js) sert là où aucun air n'existe.
- airs.js : `debloque()` lance un silence dans chaque lecteur pendant l'appui (obligatoire sur iPhone) ; Menu > Sons affiche `A.titre()`. Nouveau morceau : ajouter aussi son titre dans NOM.

## 2 janvier 2027 (captures d'Antoine)
- `G.S.o.pc` = 2 : HD sur ordinateur sauf choix manuel ; le ralentissement automatique baisse `W.quality` pour la séance sans toucher `G.S.o.q` (ordinateur).
- Sol : `directSpecular` plafonné dans W.matiere (plus de taches blanches). Village marais : lanternes chaudes, eauMat, `L.eau` obligatoire sinon boucle de rendu.
- Villes : toutes passent par W.dehors (camp compris, TH.camp.ext). `DEC`=24 pas de décalage des coordonnées (VILLES déjà décalé ; dans AMENAGE, `L.outil`, `flS`, `soS`, `lum` décalent tout seuls, `L.brut` non). `QUARTIERS` garnit, `W.abords` + `ABORDS` dessine le paysage par paquets, `LEGER` simplifie les modèles lointains. Caméra de l'accueil : demarre.js ligne 6.

## Matières et meubles (2 janvier 2027)
- `matiere.js` : `W.matVraie()` = matière commune de tous les modèles sans image (attributs `mw` bois/fer/tissu/minéral et `fp` sens de la fibre, image `W.tuileMat()` fabriquée au démarrage). Les anciens modèles sont reconnus à la couleur (`habille`). Bourrasques de sable dans `G.cielPas`.
- `meubles.js` : `PLANS` = meubles refaits en pièces (fixe, chute, tiroir, drap, manche), `REAC` = réaction de chaque objet fouillé, `W.eclate(m,k)` = casse un modèle en morceaux de lui-même (table `ECL`), `W.vole` = une pièce tombe et se pose à plat. Hasard de fabrication propre (`SEM`/`R`), jamais `HAS()`.
- Piège three.js : `r1`, `r4`… sont des macros dans les shaders. `W.grain` doit s'ancrer sur la ligne `float roughnessFactor=mix(.84…` (skinMat a déjà remplacé l'include).
