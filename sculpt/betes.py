"""Loup, araignée, scarabée Higgsfield -> p_betes(_hd).js, attachés aux os du jeu. usage : [HD=_hd] betes.py dossier"""
import bpy,bmesh,sys,os,json,base64,numpy as np
from mathutils import Matrix
D=sys.argv[-1];HD=os.environ.get('HD','');Z=1024 if HD else 512;out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','valmorne','')
b64=lambda b:base64.b64encode(b).decode();ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));px=.0023;R={};X={}
for name,SC,F0 in(('loup',2.07,11000),('araignee',2.25,11000),('scarabee',1.8,11000)):
    F0=int(F0*(1 if HD else .42));bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{D}/{name}.glb');o=[o for o in bpy.data.objects if o.type=='MESH'][0];bpy.context.view_layer.objects.active=o
    bm=bmesh.new();bm.from_mesh(o.data);bm.transform(Matrix.Rotation(-1.5707963+(1.5707963 if name=='loup' else 0),4,'Z')@o.matrix_world);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);z0=min(v.co.z for v in bm.verts)
    if name=='araignee': # la reconstruction a ajouté une neuvième patte, à droite derrière
        def extra(c):
            x,y=c.x/px,-c.y/px;dx,dy=x,y-35;a=np.degrees(np.arctan2(dx,dy));return dx>0 and a>126 and ((x/72)**2+((y+105)/104)**2)>1 and np.hypot(dx,dy)>33
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if extra(v.co)],context='VERTS')
    bm.transform(Matrix.Scale(SC,4)@Matrix.Translation((0,0,-z0)));bm.to_mesh(o.data);bm.free();o.matrix_world.identity()
    for q in o.data.polygons:q.use_smooth=True
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,F0/len(o.data.polygons));bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    P=np.array([q.co for q in e.vertices])[:,[0,2,1]]*[1,1,-1];N0=np.array([q.normal for q in e.vertices])[:,[0,2,1]]*[1,1,-1];uvl=e.uv_layers.active.data;tr=np.array([t.loops for t in e.loop_triangles]);vi=[l.vertex_index for l in e.loops];UV=np.array([u.uv for u in uvl]);key={};V=[];F=np.zeros_like(tr)
    for i in range(len(tr)):
        for j in range(3):
            l=tr[i,j];kk=(vi[l],round(UV[l][0],3),round(UV[l][1],3))
            if kk not in key:key[kk]=len(V);V.append((vi[l],l))
            F[i,j]=key[kk]
    V=np.array(V);pos=P[V[:,0]];nor=N0[V[:,0]];uv=UV[V[:,1]];x,y,z=pos.T;n=len(pos);b=np.zeros(n,int);w=np.zeros(n) # b : os principal, w : son poids ; le reste va au corps
    if name=='loup':
        lg=ss((.70-y)/.24);side=(x<0).astype(int);b=1+side+2*(z<-.05);w=lg
        tl=ss((-.60-z)/.12)*(np.abs(x)<.13);b=np.where(tl>0,6,b);w=np.where(tl>0,tl,w);hd=ss((z-.42)/.16)*(y>.5);b=np.where(hd>0,5,b);w=np.where(hd>0,hd,w)
    elif name=='araignee':
        X0,Y0=x/SC/px,z/SC/px;dy=Y0-35;r=np.hypot(X0,dy);a=np.degrees(np.arctan2(np.abs(X0),dy));ab=((X0/70)**2+((Y0+105)/104)**2)<1.05
        i=np.where(X0>0,np.digitize(a,[48,76,108]),np.digitize(a,[55,90,111]));b=1+i*2+(X0<0);w=ss((r-46)/16)*(~ab);z+=-.14*0
    else:
        X0,Y0=np.abs(x/SC/px),z/SC/px;hy=y/SC/px;i=np.where(Y0>48,0,np.where(Y0>-32,1,2));b=1+i*2+(x<0);w=np.maximum(ss((X0-88)/14),ss((55-hy)/18)*ss((X0-48)/14))
    lo=pos.min(0);sc=float((pos.max(0)-lo).max());ji=np.stack([b,np.zeros(n,int)],1)
    buf=((pos-lo)/sc*65535).round().astype('<u2').tobytes()+(nor*127).round().astype('i1').tobytes()+np.full((n,3),255,'u1').tobytes()+np.zeros((n,3),'u1').tobytes()+ji.astype('u1').tobytes()+(w*255).round().astype('u1').tobytes();buf+=b'\0'*(len(buf)%2)+F.astype('<u2').tobytes()+(np.clip(uv,0,1)*65535).round().astype('<u2').tobytes()
    R[name]=dict(n=n,f=len(F),tx=name,lo=[round(float(q),4) for q in lo],s=round(sc,6),d=b64(buf));bpy.context.scene.render.image_settings.file_format='JPEG';t=[]
    for q in('Color_','NormalGL'):
        im=[i for i in bpy.data.images if q in i.name][0];im.scale(Z,Z);im.filepath_raw='/tmp/t.jpg';im.file_format='JPEG';im.save(quality=85);t.append('data:image/jpeg;base64,'+b64(open('/tmp/t.jpg','rb').read()))
    X[name]=dict(c=t[0],n=t[1]);print(name,n,len(F),np.ptp(pos,axis=0).round(2),'os',np.bincount(b[w>.5],minlength=9))
fn=out+f'p_betes{HD}.js';open(fn,'w').write('/* VALMORNE — bêtes créées avec Higgsfield (Tripo), attachées par sculpt/betes.py */\n{const B='+json.dumps(R,separators=(',',':'))+';B.araigneev=B.reine={...B.araignee};B.enfoui={...B.scarabee};B.araigneev={...B.araignee,co:[.75,1.35,.6]};B.reine={...B.araignee,co:[1.25,1.05,1.35]};B.enfoui={...B.scarabee,co:[.7,1.05,1.5]};for(const k in B)B[k].perso=1;Object.assign(MODELS,B)}\nObject.assign(TEXTURES,'+json.dumps(X,separators=(',',':'))+');\n');print(os.path.getsize(fn)//1024,'Ko')
