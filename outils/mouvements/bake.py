import numpy as np,json,base64,sys
from lis import load,acc
FPS=24
def qm(a,b):
    x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0)
    return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
def qi(q):return q*np.array([-1,-1,-1,1.])
def rot(q,v):
    v=np.broadcast_to(np.asarray(v,float),q.shape[:-1]+(3,));t=2*np.cross(q[...,:3],v);return v+q[...,3:]*t+np.cross(q[...,:3],t)
def m2q(M):
    K=np.array([[M[0,0]-M[1,1]-M[2,2],0,0,0],[M[0,1]+M[1,0],M[1,1]-M[0,0]-M[2,2],0,0],[M[0,2]+M[2,0],M[1,2]+M[2,1],M[2,2]-M[0,0]-M[1,1],0],[M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1],M[0,0]+M[1,1]+M[2,2]]])/3
    w,V=np.linalg.eigh(K);return V[:,3]
def frame(d,u):
    d=d/np.linalg.norm(d);u=u-d*(u@d);u/=np.linalg.norm(u);return np.stack([d,u,np.cross(d,u)],1)
def al(d0,u0,d1,u1):return m2q(frame(np.array(d1,float),np.array(u1,float))@frame(np.array(d0,float),np.array(u0,float)).T)
def rz(a):return np.array([0,0,np.sin(a/2),np.cos(a/2)])
def world(f):
    j,b=load(f);N=j['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};an=j['animations'][0];T=max(j['accessors'][s['input']]['max'][0] for s in an['samplers']);n=max(2,int(round(T*FPS))+1);t=np.linspace(0,T,n)
    R={i:np.tile(np.array(x.get('rotation',[0,0,0,1.])),(n,1)) for i,x in enumerate(N)};P={i:np.tile(np.array(x.get('translation',[0,0,0.])),(n,1)) for i,x in enumerate(N)}
    for c in an['channels']:
        s=an['samplers'][c['sampler']];ti=acc(j,b,s['input'])[:,0];v=acc(j,b,s['output']);i=c['target']['node'];pa=c['target']['path']
        if pa=='scale':continue
        k=np.clip(np.searchsorted(ti,t,'right')-1,0,len(ti)-1);k2=np.minimum(k+1,len(ti)-1);u=np.where(k2>k,(t-ti[k])/np.maximum(ti[k2]-ti[k],1e-9),0)[:,None];A,B=v[k],v[k2]
        if pa=='rotation':B=np.where((A*B).sum(1,keepdims=True)<0,-B,B)
        X=A*(1-u)+B*u
        if pa=='rotation':R[i]=X/np.linalg.norm(X,axis=1,keepdims=True)
        else:P[i]=X
    W={};X={}
    def go(i):
        if i in W:return
        if i in par:
            go(par[i]);p=par[i];W[i]=qm(W[p],R[i]);X[i]=X[p]+rot(W[p],P[i])
        else:W[i]=R[i];X[i]=P[i]
    for i in range(len(N)):go(i)
    nm={x.get('name'):i for i,x in enumerate(N)};return {k:W[i] for k,i in nm.items()},{k:X[i] for k,i in nm.items()},n,T
RW,RX,_,_=world('a/rest-pose.glb');r={k:v[0] for k,v in RX.items()};rq={k:v[0] for k,v in RW.items()}
ANG=-.0138
# os cible: (source, parent, enfant source pour la direction, direction T cible)
B=['bassin','body','buste','head','clavR','armR','foreR','mainR','clavL','armL','foreL','mainL','legR','shinR','footR','legL','shinL','footL']
SRC=dict(bassin='pelvis',body='spine_02',buste='spine_03',head='head',clavR='clavicle_r',armR='upperarm_r',foreR='lowerarm_r',mainR='hand_r',clavL='clavicle_l',armL='upperarm_l',foreL='lowerarm_l',mainL='hand_l',legR='thigh_r',shinR='calf_r',footR='foot_r',legL='thigh_l',shinL='calf_l',footL='foot_l')
PAR=dict(bassin=None,body='bassin',buste='body',head='buste',clavR='buste',armR='clavR',foreR='armR',mainR='foreR',clavL='buste',armL='clavL',foreL='armL',mainL='foreL',legR='bassin',shinR='legR',footR='shinR',legL='bassin',shinL='legL',footL='shinL')
I4=np.array([0,0,0,1.]);AL={b:I4 for b in B};BD={b:I4 for b in B}
for s,S,sg in(('_r','R',-1),('_l','L',1)):
    f=np.array([0,0,1.]);d=lambda a,b:r[b]-r[a]
    AL['arm'+S]=al([sg,0,0],f,d('upperarm'+s,'lowerarm'+s),r['index_01'+s]-r['pinky_01'+s]);AL['fore'+S]=al([sg,0,0],f,d('lowerarm'+s,'hand'+s),r['index_01'+s]-r['pinky_01'+s])
    AL['main'+S]=al([sg,0,0],f,r['middle_01'+s]-r['hand'+s],r['index_01'+s]-r['pinky_01'+s])
    AL['leg'+S]=al([0,-1,0],f,d('thigh'+s,'calf'+s)*[0,1,1],f);AL['shin'+S]=al([0,-1,0],f,d('calf'+s,'foot'+s)*[0,1,1],f);
    for b in('clav','arm','fore','main'):
        if b!='clav':BD[b+S]=rz(sg*(np.pi/2+ANG) )
K=.815/(.407+.433)
# positions cible (repère local parent, en pose T, sans rotation)
def bake(name,loop=0,pied=1):
    W,X,n,T=world(f'a/{name}.glb');G={}
    for b in B:G[b]=qm(qm(qm(W[SRC[b]],np.broadcast_to(qi(rq[SRC[b]]),(n,4))),np.broadcast_to(AL[b],(n,4))),np.broadcast_to(BD[b],(n,4)))
    L={b:G[b] if PAR[b] is None else qm(qi(G[PAR[b]]),G[b]) for b in B}
    for b in B:
        q=L[b]
        for i in range(1,n):
            if q[i]@q[i-1]<0:q[i]*=-1
    pel=(X['pelvis']-r['pelvis'])*K+[0,.9,0]
    if loop:pel[:,2]-=pel[:,2].mean()
    # semelles
    def sole(side,ankle):
        g=G['foot'+side];return np.min([ (ankle+rot(g,p))[:,1] for p in([0,-.085,-.07],[0,-.085,.13],[0,-.085,.05])],0)
    low=[];tpos={}
    for S,s,sg in(('R','_r',-1),('L','_l',1)):
        hip=pel+rot(G['bassin'],[sg*.109,0,0]);kn=hip+rot(G['leg'+S],[0,-.4168,0]);an=kn+rot(G['shin'+S],[0,-.398,0]);tpos['an'+S]=an
        sa=X['foot'+s]*K;sa=sa-[0,(r['foot'+s][1]*K-.085),0];low.append((sole(S,an),sole(S,sa)))
    dy=np.min([l[1] for l in low],0)-np.min([l[0] for l in low],0)
    if pied:pel[:,1]+=np.convolve(np.pad(dy,2,'edge'),np.ones(5)/5,'valid')
    m=np.minimum(low[0][0],low[1][0])+ (dy if pied else 0)
    return dict(name=name,n=n,T=T,L=L,G=G,pel=pel,X=X,an=tpos,low=low,W=W)
def pack(c,a=0,b=None):
    b=c['n'] if b is None else b;q=np.stack([c['L'][k][a:b] for k in B],1);A=np.concatenate([np.round(q*32767).reshape(b-a,-1),np.round(c['pel'][a:b]*10000)],1).astype('<i2');return base64.b64encode(A.tobytes()).decode()
if __name__=='__main__':
    print('rest',{k:np.round(r[k],3).tolist() for k in('pelvis','upperarm_r','lowerarm_r','hand_r','middle_01_r','index_01_r','pinky_01_r','thigh_r','calf_r','foot_r','ball_r','head')})
    for n in sys.argv[1:]:
        c=bake(n);H=c['X']['hand_r']-c['X']['pelvis'];HL=c['X']['hand_l']-c['X']['pelvis'];v=np.linalg.norm(np.diff(c['X']['hand_r'],axis=0),axis=1)*FPS;vl=np.linalg.norm(np.diff(c['X']['hand_l'],axis=0),axis=1)*FPS
        print(n,c['n'],round(c['T'],2),'vR',(v*1).round().astype(int).tolist(),'vL',vl.round().astype(int).tolist());print('   zR',(H[:,2]*10).round().astype(int).tolist(),'pelY',(c['pel'][:,1]*100).round().astype(int).tolist()[::2],'LR',round(float(np.linalg.norm(H-HL,axis=1).mean()),2))
