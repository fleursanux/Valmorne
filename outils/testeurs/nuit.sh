#!/bin/bash
# nuit.sh graine : longue série de robots testeurs ; résultats dans /tmp/nuit_*.txt
cd /home/claude; g=$1
(PORT=8171 node beta_q.js 9 $g 2>&1|grep -v "GL Dr">/tmp/nuit_q.txt; PORT=8171 node beta_g.js 3 2>&1|grep -v "GL Dr">/tmp/nuit_g.txt; PORT=8171 node beta_i.js 30 $g 2>&1|grep -v "GL Dr">/tmp/nuit_i.txt)&
(PORT=8172 V='PORTEUR|BOSS|CLÉ|SALLE|grille|escalier|balise|npc|Couv|Caisse|cage|Coffre|Hab|Lant|Cloche|Pierre|Trésor|autel|ERREUR|crépus' node beta_m.js 40 $g 2>&1|grep -v "GL Dr">/tmp/nuit_m.txt; PORT=8172 node beta_s.js 120 $((g*37)) 2>&1|grep -v "GL Dr\|^marche">/tmp/nuit_s.txt; PORT=8172 node beta_s.js 60 $((g*41)) tel 2>&1|grep -v "GL Dr\|^marche">/tmp/nuit_t.txt)&
wait; echo ok>/tmp/nuit_fin
