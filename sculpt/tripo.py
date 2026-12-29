"""Modèle Tripo (.glb, pose en T) -> modèle du jeu : allégé, orienté, articulé, textures réduites.
usage : tripo.py nom fichier.glb faces [hanche genou épaule_x coude_x poignet_x cou] (fractions de la hauteur)"""
import bpy,sys,json,base64,numpy as np
from mathutils.bvhtree import BVHTree
name,src,faces=sys.argv[1],sys.argv[2],int(sys.argv[3]);hip,knee,shx,elx,wrx,neck=[float(x) for x in sys.argv[4:10]];import os;HD=os.environ.get('HD','');PERSO=os.environ.get('PERSO');Z=int(os.environ.get('TEX',2048 if HD else 1024));out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','jeu','')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
o=[o for o in bpy.data.objects if o.type=='MESH'][0];bpy.context.view_layer.objects.active=o;o.select_set(True)
S=.9/hip
import bmesh
bm=bmesh.new();bm.from_mesh(o.data);bm.transform(o.matrix_world)
if os.environ.get('TOURNE'):from mathutils import Matrix;bm.transform(Matrix.Rotation(-1.5707963,4,'Z'))

if PERSO:
    zs=[v.co.z for v in bm.verts];k=1/(max(zs)-min(zs))
    for v in bm.verts:v.co*=k
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.to_mesh(o.data);bm.free();o.matrix_world.identity()
m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,faces/len(o.data.polygons));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
P=np.array([v.co for v in e.vertices])[:,[0,2,1]]*[S,S,-S];P[:,1]-=P[:,1].min();N0=np.array([v.normal for v in e.vertices])[:,[0,2,1]]*[1,1,-1]
uvl=e.uv_layers.active.data;T=np.array([t.loops for t in e.loop_triangles]);vi=np.array([l.vertex_index for l in e.loops]);UV=np.array([u.uv for u in uvl])
key={};V=[];F=np.zeros_like(T)
for a in range(len(T)):
    for b in range(3):
        l=T[a,b];k=(vi[l],round(UV[l][0],4),round(UV[l][1],4))
        if k not in key:key[k]=len(V);V.append((vi[l],l))
        F[a,b]=key[k]
V=np.array(V);pos=P[V[:,0]];nor=N0[V[:,0]];uv=UV[V[:,1]];H=pos[:,1].max()
def img(*sfx):
    i=[i for i in bpy.data.images if any(q in i.name for q in sfx)][0];w,h=i.size;a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);return i,a.reshape(h,w,4)
ib,B=img('basecolor','Color_');ir,R=img('_rm','ORM_');inn,_=img('normal','NormalGL')
def tap(a,u):h,w=a.shape[:2];return a[(u[:,1]%1*(h-1)).astype(int),(u[:,0]%1*(w-1)).astype(int)]
c=tap(B,uv);rm=tap(R,uv)
# repères du squelette (mètres)
sh=np.array([shx*S,0,0]);arm=np.abs(pos[:,0])
if PERSO: # wrx = longueur de main, elx = épaisseur du bras : le reste se mesure sur le modèle
    xm=float(np.percentile(arm,99.95))/S;EP=elx;wrx=xm-wrx;elx=(shx+wrx)/2;print('envergure',round(xm,3),'poignet',round(wrx,3))
def center(x0,x1):
    if PERSO:
        q=pos[(arm>x0*S)&(arm<x1*S)&(pos[:,1]>.45*H)];y=np.percentile(q[:,1],99);q=q[q[:,1]>y-2*EP*S];return np.array([y-EP*S,(q[:,2].min()+q[:,2].max())/2])
    q=pos[(arm>x0*S)&(arm<x1*S)&(pos[:,1]>neck*H*.8)];return q[:,1:].min(0)*.5+q[:,1:].max(0)*.5
ce=center(elx-.02,elx+.02);cw=center(wrx-.02,wrx+.02);cs=ce+(ce-cw)*(elx-shx)/(wrx-elx)*.6
A=np.array([shx*S,cs[0],cs[1]]);E=np.array([elx*S,ce[0],ce[1]]);Wr=np.array([wrx*S,cw[0],cw[1]]);ang=np.arctan2(Wr[1]-A[1],Wr[0]-A[0]);el=float(np.linalg.norm(E-A))
def seg(p,a,b,r):a=np.array(a,float);b=np.array(b,float);ab=b-a;t=np.clip((p-a)@ab/(ab@ab),0,1);return np.linalg.norm(p-a-t[:,None]*ab,axis=1)-r
W=np.full((len(pos),12),9.);hy=.9;lx=float(np.abs(pos[(pos[:,1]<.45*H)&(pos[:,1]>.12*H),0]).mean());ky=knee*H
M=pos*[-1,1,1]
W[:,0]=seg(pos,(0,hy,0),(0,neck*H-.06,0),.10*H/1.75);W[:,1]=seg(pos,(0,neck*H+.05,0),(0,H,0),.09)
for p,b in((M,2),(pos,4)):
    W[:,b]=seg(p,A,E,.05);W[:,b+1]=seg(p,E,Wr*2-E,.045)
s=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
w=np.exp(-(W-W.min(1,keepdims=True))/.028)
# jambes et jupe : du bassin aux cuisses, gauche et droite fondues au centre
low=(pos[:,1]<hy+.02)&((np.abs(pos[:,0])<.34*H) if not PERSO else ~((W[:,2:6].min(1)<.05)&(arm>.5*wrx*S)));t=s((hy+.02-pos[:,1])/(.17));wd=.12+(float(sys.argv[10] if len(sys.argv)>10 else .008)-.12)*s((hy-.16-pos[:,1])/.16);cx=np.zeros(len(pos))
for y0 in np.arange(0,.42*H,.03): # frontière entre les deux jambes : le plus grand vide au milieu, à chaque hauteur
    q=(pos[:,1]>=y0-.02)&(pos[:,1]<y0+.05);X=np.sort(pos[q,0]);X=X[(np.abs(X)<.075)]
    if len(X)>1:g=np.diff(X);i=g.argmax();cx[(pos[:,1]>=y0)&(pos[:,1]<y0+.03)]=(X[i]+X[i+1])/2 if g[i]>.004 else 0
side=s(.5+(pos[:,0]-cx)/wd);kn=s(.5-(pos[:,1]-ky)/.10)
w[low]=0;w[low,0]=(1-t)[low];w[low,8]=(t*side*(1-kn))[low];w[low,9]=(t*side*kn)[low];w[low,6]=(t*(1-side)*(1-kn))[low];w[low,7]=(t*(1-side)*kn)[low]
o2=np.argsort(-w,1)[:,:2];w2=np.take_along_axis(w,o2,1);w2/=w2.sum(1,keepdims=True)
hs=np.max(c[:,:3],1)-np.min(c[:,:3],1);dye=((c[:,0]>(.2 if os.environ.get('TOURNE') else .35))&(c[:,1]<(.28 if os.environ.get('TOURNE') else .45)*c[:,0])&(c[:,2]<.5*c[:,0])).astype(float)
ao=np.ones((len(pos),3))
if PERSO:dye[:]=0
if len(sys.argv)<=10:
    sg=(w[:,6]+w[:,7]>w[:,8]+w[:,9]);lowv=pos[:,1]<.36*H;bad=(sg[F].any(1)&~sg[F].all(1))&lowv[F].all(1);print('triangles entre les bottes :',bad.sum());F=F[~bad]
lo=pos.min(0);sc=float((pos.max(0)-lo).max());buf=((pos-lo)/sc*65535).round().astype('<u2').tobytes()+(nor*127).round().astype('i1').tobytes()+(ao*255).astype('u1').tobytes()
buf+=(np.stack([np.clip(rm[:,2],0,1)*.9,0*dye,dye],1)*255).astype('u1').tobytes()+o2.astype('u1').tobytes()+(w2[:,0]*255).round().astype('u1').tobytes();buf+=b'\0'*((-len(buf))%2)+F.astype('<u2').tobytes()+(np.clip(uv,0,1)*65535).round().astype('<u2').tobytes()
assert len(pos)<65536
r3=lambda v:[round(float(x),4) for x in v]
d=dict(n=len(pos),f=len(F),lo=r3(lo),s=round(sc,6),tx=name,rig=dict(sh=r3(A),ang=round(float(ang),4),el=round(el,4),wr=round(float(np.linalg.norm(Wr-E)),4),lx=round(lx,4),ky=round(float(ky),4),**(dict(xm=round(xm*S,3)) if PERSO else {}),neck=round(float(neck*H),4),h=round(float(H),3)),d=base64.b64encode(buf).decode())
bpy.context.scene.render.image_settings.file_format='JPEG';tex=[]
for i,z in((ib,Z),(inn,Z)):
    i.scale(z,z);i.filepath_raw='/tmp/t.jpg';i.file_format='JPEG';i.save(quality=88 if HD else 84);tex.append('data:image/jpeg;base64,'+base64.b64encode(open('/tmp/t.jpg','rb').read()).decode())
open(out+f'{"p" if PERSO else "m"}_{name}{HD}.js','w').write('/* VALMORNE — modèle créé avec Tripo, allégé et articulé par sculpt/tripo.py */\nMODELS.%s=%s;\nTEXTURES.%s={c:"%s",n:"%s"};\n'%(name,json.dumps(d,separators=(',',':')),name,*tex))
print(name,len(pos),'sommets',len(F),'faces',d['rig'])
