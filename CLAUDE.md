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
- Actes et villes : `jeu/villes.js`, bâtiments dans `jeu/m_villes.js` (`sculpt/villes.py`).
- Une copie du jeu existe en artefact claude.ai : https://claude.ai/artifact/KB3EkULQjfYKqJvcUnwfYb. La mettre à jour avec les mêmes fichiers.
