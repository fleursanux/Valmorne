from bake import *
out={}
def add(k,name,a=0,b=None,loop=0,cut=None,ev=None,bras=None,suite=None):
    c=bake(name,loop)
    if bras:
        z=bake(bras[0])
        for g in c['L']:
            if g[:-1] in('clav','arm','fore','main'):c['L'][g]=np.tile(z['L'][g][bras[1]],(c['n'],1))
    b=c['n'] if b is None else b
    if cut is not None:
        for g in c['L']:c['L'][g]=c['L'][g][cut]
        c['pel']=c['pel'][cut];c['n']=len(cut);a,b=0,len(cut)
    if suite:
        z=bake(suite[0])
        for g in c['L']:
            q=np.concatenate([c['L'][g],z['L'][g][suite[1]]])
            for i in range(1,len(q)):
                if q[i]@q[i-1]<0:q[i]*=-1
            c['L'][g]=q
        c['pel']=np.concatenate([c['pel'],z['pel'][suite[1]]]);c['n']=b=len(c['pel'])
    pas=1
    if loop==1 and c['n']>24:
        m=int(np.ceil((c['n']-1)/3))+1;f=np.linspace(0,c['n']-1,m);i0=np.minimum(f.astype(int),c['n']-2);u=(f-i0)[:,None]
        for g in c['L']:
            q=c['L'][g];q=q[i0]*(1-u)+q[i0+1]*u;c['L'][g]=q/np.linalg.norm(q,axis=1,keepdims=True)
        c['pel']=c['pel'][i0]*(1-u)+c['pel'][i0+1]*u;pas=(c['n']-1)/(m-1);c['n']=m;a,b=0,m
    e={'n':b-a}
    if pas!=1:e['p']=round(pas,4)
    if ev:e['e']=[[x-a for x in q] for q in ev]
    if loop:
        n=c['n']-1;hz={S:c['an']['an'+S][:n,2] for S in 'RL'};lo={S:c['low'][S=='L'][0][:n]+0 for S in 'RL'}
        if loop==2:
            best=min(range(n),key=lambda i:-(hz['R'][i]-hz['L'][i]))
            # contact : juste après l'écart maximal, pied droit devant
            i0=(best+1)%n;idx=[(i0+i)%n for i in range(n)]+[i0]
            for g in c['L']:
                q=c['L'][g][idx].copy()
                for i in range(1,len(q)):
                    if q[i]@q[i-1]<0:q[i]*=-1
                c['L'][g]=q
            c['pel']=c['pel'][idx]
            v=np.gradient(c['an']['anR'][:,2])*FPS;dn=c['low'][0][0]<np.percentile(c['low'][0][0],35);sp=-np.mean(v[dn]);e['v']=round(float(sp),2);e['l']=1;print(k,'vitesse',e['v'],'cycle',c['T'],'pel',np.round(c['pel'][:,1],2).tolist())
        e['l']=1
    e['d']=pack(c,a,b);out[k]=e
add('repos','idle-a',loop=1);add('calme','idle-subtle',loop=1);add('garde','fighting-idle',loop=1,bras=('dual-wield-cross-slash',0));add('g1','one-hand-weapon-idle',loop=1);add('g2','polearm-idle',loop=1);add('bouc','idle-shield',loop=1)
add('cours','run-female',loop=2);add('cours2','polearm-run',loop=2);add('sprint','sprint',loop=2);add('jog','jog',loop=2)
add('duo','dual-wield-combo',0,42,ev=[[3,8,13],[10,14,20],[24,29,39]]);add('croix','dual-wield-cross-slash',5,24,ev=[[7,12,21]])
add('epee','one-hand-slash-combo',4,30,ev=[[6,9,15],[19,23,28]]);add('fente','sword-regular-c',10,26,ev=[[11,15,23]])
add('dague','dagger-stab',0,19,ev=[[2,7,10],[9,12,17]])
add('fauche','two-handed-horizontal-swing',5,24,ev=[[7,12,20]]);add('abat','two-handed-overhead-slam',7,28,ev=[[11,17,25]])
add('pique','spear-thrust',3,20,ev=[[5,10,17]]);add('baton','staff-combo',8,38,ev=[[11,15,19],[21,27,35]])
add('arc','bow-pull',cut=list(range(5,31,2)),suite=('bow-release',list(range(0,8))),ev=[[0,12,20]]);add('jet','knife-throw',2,16,ev=[[3,7,14]])
add('sort','spell-simple-shoot');add('sort2','two-hand-blast');add('touche','hit-chest')
for k in 'bcd':add('mort'+k,'death-'+k)
add('marche','walk',loop=2);add('mcalme','walk-relaxed',loop=2);add('mfemme','walk-female',loop=2);add('mlourd','walk-large',loop=2);add('mprud','walk-cautious',loop=2)
add('zrepos','zombie-idle',loop=1);add('zrepos2','zombie-idle-2',loop=1);add('zmarche','zombie-walk',loop=2);add('zmarche2','zombie-walk-2',loop=2);add('zmarche3','zombie-walk-3',loop=2);add('zcourse','zombie-run',loop=2)
add('zgriffe','zombie-scratch',6,24,ev=[[9,13,22]]);add('flotte','levitate-idle',loop=1);add('parle','idle-talking',loop=1);add('croise','idle-foldarms',loop=1);add('ecoute','idle-listening',loop=1);add('mange','fixing-kneeling',loop=1);add('marteau','hammering',0,20,ev=[[0,6,18]])
import re
s="/* VALMORNE — mouvements enregistrés (Mesh2Motion, domaine public CC0), adaptés à l'héroïne. Fabriqué par outils/mouvements (pack.py). */\n'use strict';\nconst MVT="+json.dumps(out,separators=(',',':'))+";\n"
open('/home/claude/valmorne/mouv.js','w').write(s);print(len(s))
