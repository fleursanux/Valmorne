# court.sh "LV k0 fin bot voie" ... : essais courts en parallèle, résumé compact
i=0; for a in "$@"; do set -- $a; i=$((i+1)); (RP=$6 LV=$1 K0=$2 PORT=$((8300+i)) timeout 420 node $4.js $3 $5 >/tmp/c_$i.txt 2>&1 &); done; wait_all(){ while pgrep -f "node botd" >/dev/null; do sleep 4; done; }; wait_all
for f in $(seq 1 $i); do python3 - /tmp/c_$f.txt <<'P'
import json,sys
R=[json.loads(l) for l in open(sys.argv[1]) if l[0]=='{']
if not R: print('VIDE',open(sys.argv[1]).read()[-300:]);sys.exit()
print(R[0]['z'][:9],R[0]['lv'].split('→')[0]+'→'+R[-1]['lv'].split('→')[1],'| morts',' '.join(str(r['morts']) for r in R),'| mal',' '.join(r['mal'].split('.')[0] for r in R),'| tient',' '.join(r.get('tv','?') for r in R),'| min %.0f'%sum(float(r['min']) for r in R),'|',' ; '.join(set(sum([r['tu'].split(' ; ')[:2] for r in R if r['tu']],[])))[:230])
P
done
