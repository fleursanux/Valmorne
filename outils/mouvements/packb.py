# loup : mouvements du renard (Mesh2Motion, CC0) reportés sur le squelette du loup
from bake import *
import bake
def wf(n):return world(f'br/fox_{n}.glb') if not n.startswith('/') else None
bake_world=bake.world
RW,RX,_,_=bake_world('br/fox_rest-pose.glb');r={k:v[0] for k,v in RX.items()};rq={k:v[0] for k,v in RW.items()}
for k in('hips','back_leg_upper_l','back_leg_lower_l','back_leg_ankle_l','back_leg_foot_l','back_leg_toe_l','front_leg_upper_l','front_leg_lower_l','front_leg_ankle_l','front_leg_foot_l','spine_3','head','nose','tail_1','tail_tip'):print(k,r[k].round(2).tolist(),end=' ')
B=['hanche','dos','poitrail','cou','tete','q1','q2','q3']+[f'{m}{s}' for s in'LR' for m in('avh','avb','avp','arh','arb','arc','arp')]
SRC=dict(hanche='hips',dos='spine_1',poitrail='spine_3',cou='spine_4',tete='nose',q1='tail_1',q2='tail_2',q3='tail_3')
PAR=dict(hanche=None,dos='hanche',poitrail='dos',cou='poitrail',tete='cou',q1='hanche',q2='q1',q3='q2')
for s in'LR':
    t='_'+s.lower()
    for m,b in(('avh','front_leg_upper'),('avb','front_leg_lower'),('avp','front_leg_foot'),('arh','back_leg_upper'),('arb','back_leg_lower'),('arc','back_leg_ankle'),('arp','back_leg_foot')):SRC[m+s]=b+t
    PAR.update({'avh'+s:'poitrail','avb'+s:'avh'+s,'avp'+s:'avb'+s,'arh'+s:'hanche','arb'+s:'arh'+s,'arc'+s:'arb'+s,'arp'+s:'arc'+s})
# squelette du loup (pose du modèle)
J=dict(hanche=(0,.78,-.55),dos=(0,.8,-.25),poitrail=(0,.8,.2),cou=(0,.88,.5),tete=(0,1.0,.7),q1=(0,.8,-.76),q2=(0,.62,-.9),q3=(0,.42,-1.0))
for s,g in(('L',1),('R',-1)):J.update({'avh'+s:(g*.13,.74,.42),'avb'+s:(g*.16,.55,.3),'avp'+s:(g*.155,.13,.34),'arh'+s:(g*.13,.74,-.58),'arb'+s:(g*.17,.47,-.44),'arc'+s:(g*.2,.24,-.6),'arp'+s:(g*.23,.09,-.56)})
J={k:np.array(v,float) for k,v in J.items()};K=.74/r['back_leg_upper_l'][1];print('\nK',K)
SEM=[('avp','L',(0,-.12,.13)),('avp','R',(0,-.12,.13)),('arp','L',(0,-.085,.13)),('arp','R',(0,-.085,.13))]
def bk(n,loop=0,sol=1):
    W,X,N,T=bake_world(f'br/fox_{n}.glb');G={b:qm(W[SRC[b]],np.broadcast_to(qi(rq[SRC[b]]),(N,4))) for b in B};L={b:G[b] if PAR[b] is None else qm(qi(G[PAR[b]]),G[b]) for b in B}
    for q in L.values():
        for i in range(1,N):
            if q[i]@q[i-1]<0:q[i]*=-1
    pel=(X['hips']-r['hips'])*K+J['hanche']
    if loop:pel[:,2]+=J['hanche'][2]-pel[:,2].mean()
    P={'hanche':pel}
    for b in B[1:]:P[b]=P[PAR[b]]+rot(G[PAR[b]],J[b]-J[PAR[b]])
    ft={b+s:P[b+s]+rot(G[b+s],o) for b,s,o in SEM}
    src={'avp':'front_leg_tip','arp':'back_leg_tip'};sy=np.min([X[src[b]+'_'+s.lower()][:,1]-r[src[b]+'_'+s.lower()][1] for b,s,_ in SEM],0)*K
    dy=np.maximum(sy,0)-np.min([v[:,1] for v in ft.values()],0)
    if sol==2:pel=pel+np.array([0,dy.mean(),0])
    elif sol:dy=np.convolve(np.pad(dy,2,'edge'),np.ones(5)/5,'valid');pel=pel+np.outer(dy,[0,1,0])
    return dict(n=N,T=T,L=L,pel=pel,ft=ft,X=X)
def pk(c,a,b,m=1):
    q=np.stack([c['L'][k][a:b:m] for k in B],1);A=np.concatenate([np.round(q*32767).reshape(-1,len(B)*4),np.round(c['pel'][a:b:m]*10000)],1).astype('<i2');return base64.b64encode(A.tobytes()).decode()
out={}
def add(k,n,loop=0,a=0,b=None,ev=None,sol=1):
    c=bk(n,loop,sol);b=b or c['n'];e={'n':b-a}
    m=1
    if loop:e['l']=1
    if n=='sleep':m=6;e['n']=(b-a-1)//6+1;e['p']=6
    if loop==2:
        z=c['ft']['avpL'];s=c['X']['front_leg_tip_l'];h=s[:,1]-s[:,1].min();v=np.gradient(s[:,2])*FPS*K;d=h<np.percentile(h,40);e['v']=round(float(-v[d].mean()),2)
    if ev:e['e']=[x-a for x in ev]
    e['d']=pk(c,a,b,m);out[k]=e;print(k,c['n'],round(c['T'],2),e.get('v',''),'pel',c['pel'][::3,1].round(2).tolist(),'tete',c['X']['nose'][::3,2].round(1).tolist())
add('repos','idle',1);add('alerte','idle-alert',1);add('pas','walk',2);add('trot','trot',2);add('course','run',2,sol=2);add('mord','bite',ev=[2,9,19]);add('mort','death',sol=0);add('dort','sleep',1,sol=0)
s="/* VALMORNE — mouvements du loup (renard de Mesh2Motion, domaine public CC0). Fabriqué par outils/mouvements/packb.py */\n'use strict';\nconst MVL="+json.dumps(out,separators=(',',':'))+",OSL="+json.dumps({b:[PAR[b],*[round(float(x),3) for x in J[b]]] for b in B},separators=(',',':'))+";\n"
open('/home/claude/valmorne/mouvb.js','w').write(s);print(len(s))
