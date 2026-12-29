"""Décors Higgsfield/Tripo (.glb) -> p_decor<N>(_hd).js ; mêmes noms et mêmes tailles que les anciens. usage : [HD=_hd] decor3d.py dossier"""
import bpy,bmesh,sys,os,json,base64,numpy as np
from mathutils import Matrix
D=sys.argv[-1];HD=os.environ.get('HD','');out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','valmorne','')
# nom : largeur, hauteur, profondeur visées (m), faces (ordi), texture (ordi), quart de tours
T=dict(maison=(4.9,4.3,4.1,7000,1024),maisonb=(4.3,3.4,3.6,7000,1024),hutte=(4.9,3.6,4.7,6500,1024),dome=(4.3,3.9,4.6,6000,1024),pilotis=(4.6,4.4,4.3,8000,1024),chalet=(4.9,4.3,4.3,7000,1024),tente=(4.1,3.2,4.0,6000,1024),tentee=(3.8,3.3,3.6,6000,1024),enclume=(.95,.9,.75,3000,512),coffre=(1.12,.88,.78,3500,512),tonneau=(.64,.82,.64,1800,512),caisse=(.92,.72,.8,1800,512),colonne=(1.2,4.13,1.2,2600,512),pilier=(1.1,3.0,1.1,2600,512),statue=(1.7,2.9,1.2,6000,1024),tombe=(1.18,.76,2.2,2600,512),sarco=(1.5,1.35,2.85,6000,1024),autel=(.95,1.25,.95,3600,512),arbre=(3.4,3.5,3.2,6500,1024),vieuxarbre=(5.4,6.3,5.2,8000,1024),puits=(2.1,2.6,1.9,4500,512),charrette=(1.9,1.15,3.1,5000,512),arche=(3.8,3.75,1.3,4000,512),brasero=(.95,1.3,.95,3000,512),menhir=(1.5,2.4,1.0,2200,512),stele2=(1.0,1.2,1.8,2600,512),creusetg=(1.65,1.2,1.65,3000,512),rocher=(1.85,1.15,1.5,2200,512))
LOT=[['tente','enclume','coffre','tonneau','caisse','autel'],['colonne','pilier','tombe','sarco','statue','arche','brasero'],['arbre','rocher','menhir','stele2','puits','charrette','maisonb','vieuxarbre'],['maison','hutte','dome','pilotis','chalet','tentee','creusetg']]
b64=lambda b:base64.b64encode(b).decode()
def sortir(ob,F0,noir=None,sombre=()):
    me=ob.data;m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,F0/max(1,len(me.polygons)));bpy.context.view_layer.update();e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    P=np.array([q.co for q in e.vertices])[:,[0,2,1]]*[1,1,-1];N0=np.array([q.normal for q in e.vertices])[:,[0,2,1]]*[1,1,-1];uvl=e.uv_layers.active.data;tr=np.array([t.loops for t in e.loop_triangles]);vi=[l.vertex_index for l in e.loops];UV=np.array([u.uv for u in uvl]);key={};V=[];F=np.zeros_like(tr)
    for i in range(len(tr)):
        for j in range(3):
            l=tr[i,j];kk=(vi[l],round(UV[l][0],3),round(UV[l][1],3))
            if kk not in key:key[kk]=len(V);V.append((vi[l],l))
            F[i,j]=key[kk]
    V=np.array(V);pos=P[V[:,0]];nor=N0[V[:,0]];uv=UV[V[:,1]]%1.000001;col=np.full((len(pos),3),255,np.uint8);n=len(pos)
    for q in ([noir] if noir else []): # fond sombre d'un coffre ou d'un cercueil ouvert
        x0,x1,y,z0,z1=q;pos=np.vstack([pos,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]]);nor=np.vstack([nor,[[0,1,0]]*4]);uv=np.vstack([uv,uv[:1].repeat(4,0)]);col=np.vstack([col,np.full((4,3),18,np.uint8)]);F=np.vstack([F,[[n,n+2,n+1],[n,n+3,n+2]]]);n+=4
    lo=pos.min(0);sc=float((pos.max(0)-lo).max());buf=((pos-lo)/sc*65535).round().astype('<u2').tobytes()+(nor*127).round().astype('i1').tobytes()+col.tobytes()+np.zeros((n,3),'u1').tobytes()+np.zeros((n,2),'u1').tobytes()+np.full(n,255,'u1').tobytes();buf+=b'\0'*(len(buf)%2)+F.astype('<u2').tobytes()+(np.clip(uv,0,1)*65535).round().astype('<u2').tobytes()
    ob.modifiers.clear();return dict(n=n,f=len(F),lo=[round(float(x),4) for x in lo],s=round(sc,6),d=b64(buf))
def copie(o,f):
    n=o.copy();m=n.modifiers.new('d','DECIMATE');bpy.context.collection.objects.link(n);m.ratio=min(1,fc/len(o.data.polygons));bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(n.evaluated_get(bpy.context.evaluated_depsgraph_get()));n.modifiers.clear();n.data=me;bpy.context.view_layer.update();bm=bmesh.new();bm.from_mesh(n.data);f(bm);bm.to_mesh(n.data);bm.free();return n
    n=o.copy();n.data=o.data.copy();bpy.context.collection.objects.link(n);bm=bmesh.new();bm.from_mesh(n.data);f(bm);bm.to_mesh(n.data);bm.free();return n
def coupe(bm,z,haut,bouche=True): # garde le haut ou le bas d'un modèle, et rebouche
    g=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,z),plane_no=(0,0,1),clear_outer=not haut,clear_inner=haut)
    if bouche:
        e=[q for q in g['geom_cut'] if isinstance(q,bmesh.types.BMEdge)]
        try:bmesh.ops.holes_fill(bm,edges=e,sides=0)
        except Exception as x:print('trou',x)
for li,noms in enumerate(LOT):
    R={};X={}
    for name in noms:
        w,h,p,fc,Z=T[name];Z=Z if HD else Z//2;fc=int(fc*(1 if HD else .4))
        bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{D}/{name}.glb');o=[o for o in bpy.data.objects if o.type=='MESH'][0];o.rotation_mode='XYZ';bpy.context.view_layer.objects.active=o;o.select_set(True)
        bm=bmesh.new();bm.from_mesh(o.data);bm.transform(Matrix.Rotation(-1.5707963,4,'Z')@o.matrix_world);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);v=np.array([q.co for q in bm.verts]);dim=np.ptp(v,axis=0);t=0
        if max(w,p)/min(w,p)>1.25 and (dim[0]>dim[1])!=(w>p) and name not in('statue','arche'):bm.transform(Matrix.Rotation(1.5707963,4,'Z'));t=1;v=np.array([q.co for q in bm.verts]);dim=np.ptp(v,axis=0)
        s=h/dim[2];k=min(1,max(w/(dim[0]*s),p/(dim[1]*s))*1.04) if name not in('arbre','vieuxarbre') else 1;sx=s*k;lo,hi=v.min(0),v.max(0);c=(lo+hi)/2
        if name in('arbre','vieuxarbre','menhir'):b=v[v[:,2]<lo[2]+.1*dim[2]];c=(b.min(0)+b.max(0))/2
        S3=Matrix.Diagonal((sx,sx,s if k<.8 else sx,1))
        if name in('tombe','coffre','caisse','arche','colonne','pilier'):S3=Matrix.Diagonal((w/dim[0],p/dim[1],s,1))
        bm.transform(S3@Matrix.Translation((-c[0],-c[1],-lo[2])));bm.to_mesh(o.data);bm.free();o.matrix_world.identity()
        for q in o.data.polygons:q.use_smooth=True
        ex={}
        if name=='tombe':
            z=.55;R['d_tombe']=sortir(copie(o,lambda b:coupe(b,z,0,False)),9e9,(-.44,.44,.36,-.95,.95))
            def f(b):coupe(b,z,1);b.transform(Matrix.Translation((0,0,-.62+.01)))
            R['d_couvercle']=sortir(copie(o,f),9e9)
        else:R['d_'+name]=sortir(o,fc)
        if name=='coffre':
            z=.5;R['d_cofbas']=sortir(copie(o,lambda b:coupe(b,z,0,False)),9e9,(-.5,.5,.4,-.33,.33))
            def f(b):coupe(b,z,1,False);b.transform(Matrix.Translation((0,-.34,-z)))  # charnière au dos (y Blender = -z du jeu)
            R['d_cofhaut']=sortir(copie(o,f),9e9)
        if name=='colonne':
            a=copie(o,lambda b:coupe(b,1.25,0));
            def f(b):coupe(b,2.0,1);b.transform(Matrix.Translation((.5,-.1,.42))@Matrix.Rotation(1.5707963,4,'Y')@Matrix.Translation((0,0,-2.0)))
            c2=copie(o,f);bpy.ops.object.select_all(action='DESELECT');a.select_set(True);c2.select_set(True);bpy.context.view_layer.objects.active=a;bpy.ops.object.join();R['d_colonnec']=sortir(a,9e9)
        if name=='pilier':
            a=copie(o,lambda b:coupe(b,1.4,0))
            def f(b):coupe(b,2.3,1);b.transform(Matrix.Translation((.85,-.5,.34))@Matrix.Rotation(2.0,4,'Y')@Matrix.Rotation(.7,4,'Z')@Matrix.Translation((0,0,-2.6)))
            c2=copie(o,f);bpy.ops.object.select_all(action='DESELECT');a.select_set(True);c2.select_set(True);bpy.context.view_layer.objects.active=a;bpy.ops.object.join();R['d_pilierk']=sortir(a,9e9)
        for q in list(R):
            if 'tx' not in R[q]:R[q]['tx']='d_'+name
        tx=[];sc=bpy.context.scene;sc.render.image_settings.file_format='JPEG'
        for q,z in(('Color_',Z),('NormalGL',Z//(1 if HD else 2))):
            im=[i for i in bpy.data.images if q in i.name][0];im.scale(z,z);im.filepath_raw='/tmp/t.jpg';im.file_format='JPEG';im.save(quality=84);tx.append('data:image/jpeg;base64,'+b64(open('/tmp/t.jpg','rb').read()))
        X['d_'+name]=dict(c=tx[0],n=tx[1]);print(name,'tourné' if t else '',(dim*s).round(2),'k',round(float(k),2),flush=True)
    fn=out+f'p_decor{li+1}{HD}.js';open(fn,'w').write('/* VALMORNE — décors créés avec Higgsfield (Tripo), préparés par sculpt/decor3d.py */\nObject.assign(MODELS,'+json.dumps(R,separators=(',',':'))+');\nObject.assign(TEXTURES,'+json.dumps(X,separators=(',',':'))+');\n');print(fn,os.path.getsize(fn)//1024,'Ko')
