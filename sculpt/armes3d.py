"""Armes et boucliers Higgsfield/Tripo (.glb) -> p_armes.js : modèles légers, textures, icônes éclairées.
usage : [HD=_hd] armes3d.py dossier ; les icônes ne sont calculées qu'une fois (/tmp/icones)"""
import bpy,sys,os,json,base64,numpy as np
from mathutils import Matrix
D=sys.argv[-1];HD=os.environ.get('HD','');Z=512 if HD else 256;out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','valmorne','')
# nom : longueur en mètres, hauteur de la main (fraction), seconde main, faces
T=dict(epee0=(1.0,.12,0,2600),epee1=(1.08,.12,0,3400),masse0=(.86,.14,0,2800),masse1=(.98,.14,0,3400),hache0=(1.2,.2,.52,2400),hache1=(1.4,.2,.5,3600),baton0=(1.65,.5,0,3200),baton1=(1.7,.48,0,3600),arc0=(1.34,.5,0,2400),arc1=(1.32,.5,0,3400),dague0=(.46,.2,0,1800),dague1=(.54,.17,0,2600),lance0=(2.05,.36,.58,2000),lance1=(2.1,.36,.58,3000),faux0=(1.5,.3,.6,2400),faux1=(1.65,.3,.58,3600),griffe0=(.42,.1,0,3000),griffe1=(.5,.14,0,3200),jet0=(.34,.24,0,1600),targe0=(.62,.5,0,2600),ecu0=(.8,.52,0,2600),pavois0=(1.05,.5,0,2600),heaume0=(.37,.5,0,2200),cornu0=(.36,.5,0,3000),masque0=(.32,.5,0,2600),diademe0=(.16,.5,0,2200),grimoire0=(.31,.5,0,1500))
CASE=dict(epee=(80,240),masse=(80,240),hache=(160,240),baton=(80,320),arc=(160,240),dague=(80,160),lance=(80,320),faux=(160,240),griffe=(80,240),jet=(80,160),targe=(160,160),ecu=(160,160),pavois=(160,240),heaume=(160,160),cornu=(160,160),masque=(160,160),diademe=(160,80),grimoire=(160,160))
os.makedirs('/tmp/icones',exist_ok=True);R={}
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
for name,(L,gr,g2,fc) in T.items():
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{D}/{name}.glb')
    o=[o for o in bpy.data.objects if o.type=='MESH'][0];bpy.context.view_layer.objects.active=o;o.select_set(True)
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bm.transform(Matrix.Rotation(-1.5707963,4,'Z')@o.matrix_world);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
    v=np.array([q.co for q in bm.verts]);lo,hi=v.min(0),v.max(0);dim=hi-lo
    k=L/dim[2]
    if name[:3]=='arc': # la corde du jeu est animée : celle du modèle est retirée
        xs=np.array([q.co.x for q in bm.verts]);zs=np.array([(q.co.z-lo[2])/dim[2] for q in bm.verts])
        tip=xs[(zs>.97)|(zs<.03)];xc=np.median(tip);mid=xs[(zs>.4)&(zs<.6)];left=mid.min()<xc-.02;print(name,'corde vers',xc,'milieu',mid.min(),mid.max())
        bad=[q for q in bm.verts if .1<(q.co.z-lo[2])/dim[2]<.9 and q.co.x>xc-.012*dim[2] ];bmesh.ops.delete(bm,geom=bad,context='VERTS')
        if name=='arc0': # branches dédoublées par la reconstruction : remises dans un seul plan
            for q in bm.verts:q.co.y=(q.co.y-(lo[1]+hi[1])/2)*.13+(lo[1]+hi[1])/2
        v=np.array([q.co for q in bm.verts])
    z0=lo[2]+gr*dim[2];band=v[np.abs(v[:,2]-z0)<.03*dim[2]];c=(np.percentile(band,3,0)+np.percentile(band,97,0))/2
    if name[:3] in('tar','ecu','pav'):c[0]=(lo[0]+hi[0])/2;c[1]=hi[1]
    if name[:4] in('heau','corn','masq','diad','grim'):c=(lo+hi)/2
    if name=='griffe0':c[0]=(lo[0]+hi[0])/2
    bm.transform(Matrix.Scale(k,4)@Matrix.Translation((-c[0],-c[1],-z0)));bm.to_mesh(o.data);bm.free();o.matrix_world.identity()
    def img(q):return [i for i in bpy.data.images if q in i.name][0]
    ims=[img('Color_'),img('NormalGL'),img('ORM_')]
    for i in o.data.polygons:i.use_smooth=True
    o.rotation_mode='XYZ'
    # icône : vue de face, inclinée comme les anciennes
    fam=name[:-1];ic=f'/tmp/icones/{name}.png'
    if not os.path.exists(ic):
        S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=48;S.cycles.use_denoising=False;S.render.film_transparent=True;S.view_settings.view_transform='Standard'
        w,h=CASE[fam];S.render.resolution_x,S.render.resolution_y=w*2,h*2;w0=bpy.data.worlds.new('w');S.world=w0;w0.use_nodes=True;w0.node_tree.nodes['Background'].inputs[0].default_value=(.55,.6,.72,1);w0.node_tree.nodes['Background'].inputs[1].default_value=.9
        for loc,e,col in(((-2,-3,3),260,(1,.9,.75)),((3,-1,1),120,(.6,.75,1)),((0,3,2.5),160,(1,.95,.9))):
            l=bpy.data.lights.new('l','AREA');l.energy=e*L*L;l.size=1.5*L;l.color=col;q=bpy.data.objects.new('l',l);S.collection.objects.link(q);q.location=[a*L for a in loc]
            from mathutils import Vector
            q.rotation_euler=(-Vector(q.location)).to_track_quat('-Z','Y').to_euler()
        P=np.array([q.co for q in o.data.vertices]);best=None
        for a in np.radians(np.arange(-38,39,2)) if fam not in('targe','ecu','pavois','heaume','cornu','masque','diademe','grimoire') else [0]:
            x=P[:,0]*np.cos(a)+P[:,2]*np.sin(a);y=-P[:,0]*np.sin(a)+P[:,2]*np.cos(a);s=min((w-8)/(np.ptp(x)),(h-8)/np.ptp(y))*(1-.02*abs(a))
            if best is None or s>best[0]:best=(s,a,(x.min()+x.max())/2,(y.min()+y.max())/2)
        s,a,cx,cy=best;o.rotation_euler=(0,a,0);cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=max(w,h)/s;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);co.location=(cx,-5,cy);co.rotation_euler=(1.5707963,0,0);S.camera=co;S.render.filepath=ic;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True);o.rotation_euler=(0,0,0)
    F0=int(fc*(1 if HD else .42));m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,F0/len(o.data.polygons));bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    P=np.array([q.co for q in e.vertices])[:,[0,2,1]]*[1,1,-1];N0=np.array([q.normal for q in e.vertices])[:,[0,2,1]]*[1,1,-1];uvl=e.uv_layers.active.data;tr=np.array([t.loops for t in e.loop_triangles]);vi=[l.vertex_index for l in e.loops];UV=np.array([u.uv for u in uvl])
    key={};V=[];F=np.zeros_like(tr)
    for i in range(len(tr)):
        for j in range(3):
            l=tr[i,j];kk=(vi[l],round(UV[l][0],3),round(UV[l][1],3))
            if kk not in key:key[kk]=len(V);V.append((vi[l],l))
            F[i,j]=key[kk]
    V=np.array(V);pos=P[V[:,0]];nor=N0[V[:,0]];uv=UV[V[:,1]];l0=pos.min(0);sc=float((pos.max(0)-l0).max())
    buf=((pos-l0)/sc*65535).round().astype('<u2').tobytes()+(np.clip(uv,0,1)*65535).round().astype('<u2').tobytes()+F.astype('<u2').tobytes()+(nor*127).round().astype('i1').tobytes()
    S=bpy.context.scene;S.render.image_settings.file_format='JPEG';S.render.image_settings.color_mode='RGB';tx=[]
    for i,(im,z) in enumerate(zip(ims,(Z,Z,Z//2))):
        im.scale(z,z);im.filepath_raw='/tmp/t.jpg';im.file_format='JPEG';im.save(quality=86);tx.append(b64('/tmp/t.jpg'))
    wp='/tmp/icones/'+name+'.webp'
    if not os.path.exists(wp):
        from PIL import Image;I=Image.open(ic)
        if fam=='arc': # corde tendue entre les deux bouts
            from PIL import ImageDraw;A=np.argwhere(np.array(I)[:,:,3]>120)[:,::-1].astype(float);d0=A-A.mean(0);u=np.linalg.svd(d0,full_matrices=False)[2][0];t=d0@u;J=Image.new('RGBA',I.size);ImageDraw.Draw(J).line([*A[t.argmin()],*A[t.argmax()]],fill=(205,195,175,235),width=2);J.alpha_composite(I);I=J
        I.resize((I.width//2,I.height//2),Image.LANCZOS).save(wp,quality=90)
    R[name]=dict(n=len(pos),f=len(F),lo=[round(float(x),4) for x in l0],s=round(sc,5),L=L,b=round(-gr*L,3),g2=round((g2-gr)*L,3) if g2 else 0,d=base64.b64encode(buf).decode(),t=tx,i=b64(wp))
    if name[:3]=='arc':
        q=pos;top=q[q[:,1].argmax()];bot=q[q[:,1].argmin()];R[name]['c']=[round(float(x),3) for x in(*top[:2],*bot[:2])]
    print(name,len(pos),len(F),'dim',np.ptp(pos,axis=0).round(2),'x',pos[:,0].min().round(2),pos[:,0].max().round(2),flush=True)
open(out+f'p_armes{HD}.js','w').write('/* VALMORNE — armes et boucliers créés avec Higgsfield (Tripo), préparés par sculpt/armes3d.py */\nconst ARM3='+json.dumps(R,separators=(',',':'))+';\n')
print(os.path.getsize(out+f'p_armes{HD}.js')//1024,'Ko')
