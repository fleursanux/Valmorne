# monter.sh forme... : fabrique les versions ordinateur et téléphone
cd /home/claude/sculpt; D=/home/claude/persos/out
declare -A P=( # hanche genou épaule épaisseur main cou [jupe]
[os]=".5 .27 .1 .045 .1 .86" [goule]=".5 .27 .1 .045 .11 .85" [colosse]=".46 .25 .16 .09 .13 .84" [mage]=".5 .27 .1 .055 .1 .85 .12" [mageb]=".48 .26 .1 .055 .1 .83 .12" [magef]=".5 .27 .1 .055 .1 .85 .12" [pillard]=".51 .28 .11 .055 .1 .86" [momie]=".51 .28 .1 .05 .1 .86" [noye]=".42 .23 .15 .07 .11 .8" [spectre]=".52 .28 .1 .055 .1 .86 .12" [cornu]=".47 .25 .11 .05 .11 .78" [maitre]=".47 .25 .13 .08 .11 .83" [gardien]=".5 .27 .13 .07 .1 .85" [hiero]=".45 .24 .1 .06 .09 .78 .12" [maelle]=".52 .29 .095 .045 .1 .86" [corvin]=".51 .28 .1 .055 .1 .86 .12" [aubin]=".52 .28 .1 .055 .1 .86 .12" [nerine]=".52 .28 .095 .055 .1 .86 .12" [paysan]=".51 .28 .1 .05 .1 .86" [odile]=".49 .27 .095 .05 .1 .85 .12" [brann]=".49 .27 .12 .06 .1 .85")
for k in "$@"; do F=14000;[ $k = hiero ]&&F=24000
TOURNE=1 PERSO=1 HD=_hd TEX=1024 python3 tripo.py $k $D/$k.glb $F ${P[$k]} 2>&1|grep "sommets\|rror"
TOURNE=1 PERSO=1 TEX=512 python3 tripo.py $k $D/$k.glb $((F*2/5)) ${P[$k]} 2>&1|grep "rror";done
