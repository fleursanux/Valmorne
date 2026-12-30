#!/bin/bash
# deploie.sh "message" : synchronise, teste la mise à jour, envoie
cd /home/claude; bash sync.sh | tail -2 | cut -c1-200; timeout 280 node t15.js 2>&1 | grep -v "GL Dr" | tail -4 | cut -c1-300; cp valmorne/data.js projet/jeu/data.js; cd projet; git add -A; git commit -qm "$1"; git push -q 2>&1 | tail -2; git log --oneline | head -1; cat jeu/version.json | cut -c1-80; git diff --name-only e7f9741 HEAD -- jeu
