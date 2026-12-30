import json,sys
for l in open(sys.argv[1]):
    if l[0]=='{':
        d=json.loads(l);print(d['z'][:22].ljust(23),d['lv'].ljust(6),'zone',d['zl'],'morts',d['morts'],'mal',d.get('mal'),'tient',d.get('tv'),'min',d['min'],'coup/vie %.2f'%(d['feu']/d['mob']),'pv',d['pv'],'res',d['rs'],'pen',d['pen'],'prog',d['prog'],d.get('tu',''))
    else: print(l[:250])
