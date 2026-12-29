# Valmorne

Action-RPG sombre en 3D, jouable dans le navigateur, sur téléphone et en application Mac ou Windows.

- **Jouer** : https://fleursanux.github.io/Valmorne/
- **Installer** : https://fleursanux.github.io/Valmorne/telecharger.html

## Organisation
- `jeu/` : le jeu. `data.js` contient tout l’équilibrage (objets, monstres, zones).
- `site/` : installation, mode hors ligne, icônes, page de téléchargement.
- `app/` : application Mac et Windows (Electron), qui ouvre le jeu en ligne.
- `sculpt/` : scripts Blender qui fabriquent les modèles 3D.
- `outils/construire.py` : prépare la mise en ligne.

## Mises à jour
Chaque modification envoyée sur `main` met le jeu en ligne en quelques minutes. Les téléphones et les applications la reçoivent à l’ouverture, ou par un bandeau pendant la partie. Rien à réinstaller.

Certains modèles viennent de la formule gratuite de Tripo : usage non commercial. three.js est sous licence MIT (`site/three-LICENSE.txt`).
