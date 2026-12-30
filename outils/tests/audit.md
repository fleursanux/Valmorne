# Audit de Valmorne — 30 décembre 2026

Pile : three.js r128, JavaScript sans compilation. Mesures : 60 niveaux parcourus en version ordinateur (Normal, et une partie de l'Enfer), 4 en version téléphone, 6 000 objets fabriqués, 14 aller-retour ville–zone, tous les panneaux à 9 tailles d'écran. Navigateur sans carte graphique : les images par seconde réelles n'ont pas pu être mesurées.

## Ce qui est sain

- Aucune erreur, aucun ennemi ni héroïne dans un mur, aucune valeur impossible sur les 60 niveaux.
- Pas de fuite mémoire : formes et textures stables dès le troisième tour.
- Calcul par image hors dessin : 2,3 ms en moyenne, 4,9 ms au plus.

## Problèmes

| N° | Catégorie | Sévérité | Où | Auto | Impact / effort / risque | Symptôme | Correction |
|---|---|---|---|---|---|---|---|
| V01 | Sauvegarde | critique | game.js : G.load / G.save | oui | 5 / 1 / 1 | Une sauvegarde coupée (batterie, stockage plein) était remplacée par une partie vide : tout perdu. | Copie de secours valmorne-1-b, version abîmée gardée à part, alerte si l'écriture échoue. |
| V02 | Rendu | critique | secours.js : webglcontextlost | oui | 5 / 1 / 1 | Si iOS coupe la 3D en arrière-plan, écran noir définitif. | Sauvegarde puis relance automatique, bouton Reprendre si cela se répète. |
| V03 | Rendu | majeure | world.js / secours.js : W.actor (frustumCulled=false) | oui | 5 / 1 / 2 | Tous les personnages dessinés même hors champ, à l'écran et dans chaque ombre : jusqu'à 7,9 M de triangles par image. | Tri hors champ des personnages, plantes et rochers, à l'écran et dans chaque ombre. Mesuré, ombres comprises : Cryptes 3,6 → 1,4 M ; Lande 5,1 → 1,7 M ; Cime 7,8 → 3,6 M ; Forge en Enfer 7,9 → 2,3 M. Image identique au pixel près. |
| V04 | Boucle de jeu | majeure | demarre.js : loop | oui | 4 / 1 / 1 | Une erreur répétée dans G.step figeait l'image sans explication. | Erreur notée, retour en ville après 90 images en échec. |
| V05 | Rendu | moyenne | demarre.js : G.tick (raw>.034) | oui | 4 / 1 / 1 | À 30 images/s (économie d'énergie de l'iPhone), les graphismes baissaient tout seuls pour rien. | Seuil porté à 45 ms. |
| V06 | Diagnostic | moyenne | index.html : ERR | oui | 4 / 2 / 1 | Aucune trace des erreurs chez le joueur. | Journal local des 20 derniers incidents et bouton « Copier un rapport technique ». |
| V07 | Interface | moyenne | style.css:111 : UI.balise (.duo) | oui | 3 / 1 / 1 | Sur ordinateur, les villes des actes II et IV sortaient du panneau des balises de 228 px. | Règle réservée au grand panneau des compétences. |
| V08 | Interface | moyenne | style.css : UI.tabC | oui | 3 / 1 / 1 | Onglets du coffre larges de 12 à 28 px au téléphone, durs à toucher. | 42 px au moins, sur deux lignes si besoin. |
| V09 | Interface | mineure | style.css : UI.inv, compétences | oui | 2 / 1 / 1 | Sac trop large de 27 px sur tablette ; fiche de compétence trop large sur petit écran. | Cases et colonnes adaptées à la largeur. |
| V10 | Code | mineure | panneaux.js:28 : PAN.merc0 | oui | 1 / 1 / 1 | Ancien panneau du mercenaire, plus utilisé. | Supprimé. |
| V11 | Sauvegarde | mineure | ui.js:195 : pagehide | oui | 2 / 1 / 1 | Jusqu'à 15 s de jeu perdues si l'application est fermée brusquement. | Sauvegarde aussi à la fermeture. |
| V12 | Outils | moyenne | outils/tests/essai.js : - | oui | 4 / 2 / 1 | Aucun test lancé tout seul à chaque modification. | Test complet en local et sur GitHub à chaque envoi. |
| V13 | Outils | mineure | secours.js : UI.debug | oui | 3 / 2 / 1 | Pas de panneau de réglage. | Panneau caché : images/s, triangles, graine, zones de contact, vitesse, lumière. |
| V14 | Équilibrage | à juger | data.js : PALIER, RAMPE, TEL | non | 4 / 2 / 3 | Difficulté du mode Normal, surtout au téléphone. | À décider par Antoine après une vraie partie. |
| V15 | Game feel | à juger | corps.js : JEU, clamp de cadence | non | 3 / 1 / 2 | Vitesse de course et rythme des coups avec les nouveaux mouvements. | À décider par Antoine. |
| V16 | Rendu | à juger | world.js : W.setQuality | non | 3 / 1 / 2 | Le tri hors champ libère de la puissance : on pourrait relever la qualité au téléphone. | À essayer sur l'iPhone d'Antoine avant de choisir. |
| V17 | Rendu | à vérifier | world.js : W.haut | non | 3 / 1 / 1 | Bande noire en bas de l'écran sur iPhone : correction posée, impossible à tester ici. | Capture d'écran d'Antoine. |

## Relancer

- `node outils/tests/essai.js jeu` : essai rapide. `TOUT=1` parcourt toutes les zones.
- GitHub lance l'essai à chaque envoi (« Vérifier le jeu »). Seule sa sortie en échec est utile à relire.
- Dans le jeu : F8, `?debug`, ou 7 appuis sur le titre « Menu » ouvrent le panneau de réglage.
