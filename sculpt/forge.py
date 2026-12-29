"""Sculpte les créatures de Valmorne : champs de distance -> marching cubes -> Blender (décimation) -> os, couleurs, usure, occlusion."""
import numpy as np, bpy, sys, json, base64, math, time
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
A=np.array
import os
VOX=float(os.environ.get('VOX',1));TRI=float(os.environ.get('TRI',1)) # HD : VOX=.7 TRI=2.6
def hexc(h): return A([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
# ---------- formes ----------
def cap(a,b,r,r2=None):
    a=A(a,float);b=A(b,float);r2=r if r2 is None else r2;ab=b-a;L=ab@ab
    def f(p): t=np.clip((p-a)@ab/L,0,1); return np.linalg.norm(p-a-t[:,None]*ab,axis=1)-(r+(r2-r)*t)
    return f
def ell(c,r):
    c=A(c,float);r=A(r,float)
    def f(p): q=(p-c)/r;k=np.linalg.norm(q,axis=1);return k*(k-1)/np.maximum(np.linalg.norm(q/r,axis=1),1e-6)
    return f
def rot(rx=0,ry=0,rz=0):
    c,s=math.cos,math.sin
    X=A([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=A([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=A([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]);return X@Y@Z
def box(c,h,r=.01,R=None):
    c=A(c,float);h=A(h,float)-r
    def f(p):
        q=p-c
        if R is not None:q=q@R
        q=np.abs(q)-h;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    return f
def ring(c,rx,rz,t,tilt=0,ty=None):
    def f(p):
        x,y,z=p[:,0]-c[0],p[:,1]-c[1]-tilt*(p[:,2]-c[2]),p[:,2]-c[2]
        k=np.sqrt((x/rx)**2+(z/rz)**2);return np.sqrt(((k-1)*min(rx,rz))**2+(y*(t/(ty or t)))**2)-t
    return f
def chain(pts,r0,r1):
    n=len(pts)-1;F=[cap(pts[i],pts[i+1],r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n) for i in range(n)]
    return lambda p:np.min([f(p) for f in F],0)
def cone(y0,y1,r0,r1,sz=1,folds=0,n=9,th=.02,cx=0,cz=0,ph=0):
    """jupe / robe : coque conique à plis"""
    def f(p):
        t=np.clip((y0-p[:,1])/(y0-y1),0,1);x=p[:,0]-cx;z=(p[:,2]-cz)/sz;an=np.arctan2(x,z);r=r0+(r1-r0)*t**1.15+folds*t*(np.sin(an*n+ph)+.5*np.sin(an*(n*2+1)+1))
        d=np.abs(np.hypot(x,z)-r)-th;return np.maximum(d*.8,np.maximum(p[:,1]-y0,y1+.025*np.sin(an*5)*(folds>0)-p[:,1]))
    return f
def sub(f,*g): return lambda p:np.maximum(f(p),-np.min([h(p) for h in g],0))
def clipy(f,lo=-9,hi=9): return lambda p:np.maximum(f(p),np.maximum(p[:,1]-hi,lo-p[:,1]))
def infl(f,r): return lambda p:f(p)-r
def mir(f): return lambda p:f(p*A([-1,1,1]))
def nz(p,s): return (np.sin(p[:,0]*s+1.3)*np.sin(p[:,1]*s*1.1+.7)*np.sin(p[:,2]*s*.93+2.1)+.5*np.sin(p[:,0]*s*2.3+4)*np.sin(p[:,1]*s*2.1)*np.sin(p[:,2]*s*2.4+1))
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
class Fig:
    def __init__(s):s.L=[];s.hard=[]
    # couche : matière + pièces [(forme, os)] fondues entre elles (k)
    def lay(s,col,parts,k=.03,metal=0,glow=0,dye=0,disp=None,pat=None,cut=None):s.L.append(dict(c=hexc(col),p=parts,k=k,m=metal,g=glow,y=dye,d=disp,pat=pat,cut=cut));return s
    def ev(s,p):
        out=[]
        for l in s.L:
            d=None
            for f,b in l['p']:
                e=f(p);d=e if d is None else smin(d,e,l['k'])
            if l['cut']:d=np.maximum(d,-np.min([f(p) for f in l['cut']],0))
            if l['d']:d=d+l['d'](p)
            out.append(d)
        return A(out)
    def tri(s,verts,faces,bone,col,metal=0,glow=0,dye=0):s.hard.append((A(verts,float),A(faces),bone,hexc(col),metal,glow,dye))
    def blade(s,a,b,w,t,bone,col,metal=1,glow=0,up=(1,0,0)):
        """lame effilée de a vers b"""
        a=A(a,float);b=A(b,float);d=(b-a)/np.linalg.norm(b-a);u=A(up,float);u=u-d*(u@d);u/=np.linalg.norm(u);n=np.cross(d,u);m=a+(b-a)*.72
        V=[a+u*w,a+n*t,a-u*w,a-n*t,m+u*w*.8,m+n*t*.8,m-u*w*.8,m-n*t*.8,b];F=[]
        for i in range(4):
            j=(i+1)%4;F+=[[i,j,4+j],[i,4+j,4+i],[4+i,4+j,8]]
        s.tri(V,F,bone,col,metal,glow)
    def orb(s,c,r,bone,col,glow=1):
        t=(1+5**.5)/2;V=A([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],float);V/=np.linalg.norm(V[0])
        F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
        s.tri(V*r+A(c),F,bone,col,0,glow)
def build(name,fig,lo,hi,vox,tris):
    vox*=VOX;tris=int(tris*TRI)
    t0=time.time();lo=A(lo,float);hi=A(hi,float);n=np.ceil((hi-lo)/vox).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*vox for i in range(3)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    D=np.concatenate([fig.ev(c).min(0) for c in np.array_split(g,max(1,len(g)//400000))]).reshape(n)
    V,F,_,_=marching_cubes(D,0,spacing=(vox,)*3);V=V+lo
    me=bpy.data.meshes.new(name);me.from_pydata(V.tolist(),[],F.tolist());ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(F));dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
    V=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',V);V=V.reshape(-1,3);F=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('vertices',F);F=F.reshape(-1,3)
    samp=lambda P:map_coordinates(D,((P-lo)/vox).T,order=1,mode='nearest')
    h=vox*.9;N=np.stack([samp(V+A(o)*h)-samp(V-A(o)*h) for o in((1,0,0),(0,1,0),(0,0,1))],1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    # sens des faces
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fl=(fn*N[F].mean(1)).sum(1)<0;F[fl]=F[fl][:,::-1]
    ao=np.ones(len(V))
    for d,w in((.03,.45),(.07,.32),(.14,.23)):ao-=w*np.clip(1-samp(V+N*d)/d,0,1)
    curv=np.clip((samp(V+N*.004)+0)*0,0,1)
    c0=np.mean([samp(V+A(o)*.02) for o in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))],0)/.02 # >0 arête, <0 creux
    E=fig.ev(V);li=E.argmin(0);C=np.zeros((len(V),3));M=np.zeros((len(V),3))
    for i,l in enumerate(fig.L):
        q=li==i
        if not q.any():continue
        c=np.repeat(l['c'][None],q.sum(),0);P=V[q]
        if l['pat']:c=l['pat'](P,c)
        c=c*(1+.10*nz(P,31)+.07*nz(P,77))[:,None]
        e=np.clip(c0[q]*(2.2 if l['m'] else 1.3),-.5,.7)[:,None];c=c*(1+e)
        C[q]=c;M[q]=[l['m'],l['g'],l['y']]
    C*=(.32+.68*np.clip(ao,0,1)**1.2)[:,None]*(1-M[:,1:2])+M[:,1:2]
    # poids des os
    nb=20;W=np.full((len(V),max(nb,20)),9.)
    for i,l in enumerate(fig.L): # chaque couche ne suit que ses propres os
        for f,b in l['p']:
            d=np.maximum(f(V),0)+(li!=i)*5.
            if callable(b):
                for bi,wt in b(V):W[:,bi]=np.minimum(W[:,bi],d-np.log(np.maximum(wt,1e-4))*.035)
            else:W[:,b]=np.minimum(W[:,b],d)
    w=np.exp(-(W-W.min(1,keepdims=True))/.022);o=np.argsort(-w,1)[:,:2];w=np.take_along_axis(w,o,1);w/=w.sum(1,keepdims=True)
    for v,f,b,c,me_,gl,dy in fig.hard:
        f=A(f);vv=v[f].reshape(-1,3);fn=np.cross(vv[1::3]-vv[::3],vv[2::3]-vv[::3]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9;ce=v.mean(0);flip=((vv[::3]-ce)*fn).sum(1)<0
        ff=np.arange(len(vv)).reshape(-1,3);ff[flip]=ff[flip][:,::-1];fn[flip]*=-1
        F=np.concatenate([F,ff+len(V)]);V=np.concatenate([V,vv]);N=np.concatenate([N,np.repeat(fn,3,0)]);C=np.concatenate([C,np.repeat(c[None],len(vv),0)]);M=np.concatenate([M,np.repeat(A([[me_,gl,dy]],float),len(vv),0)]);o=np.concatenate([o,np.full((len(vv),2),b)]);w=np.concatenate([w,np.tile([1.,0],(len(vv),1))])
    lo2,hi2=V.min(0),V.max(0);sc=(hi2-lo2).max()
    buf=((V-lo2)/sc*65535).round().astype('<u2').tobytes();buf+=(N*127).round().astype('i1').tobytes();buf+=(np.clip(C,0,1)*255).round().astype('u1').tobytes();buf+=(np.clip(M,0,1)*255).round().astype('u1').tobytes()
    buf+=o.astype('u1').tobytes()+(w[:,0]*255).round().astype('u1').tobytes();pad=(-len(buf))%2;buf+=b'\0'*pad+F.astype('<u2').tobytes()
    assert len(V)<65536
    print(f'{name}: {len(V)} sommets, {len(F)} faces, {time.time()-t0:.1f}s',flush=True)
    return dict(n=len(V),f=len(F),lo=[round(float(x),5) for x in lo2],s=round(float(sc),6),d=base64.b64encode(buf).decode())
