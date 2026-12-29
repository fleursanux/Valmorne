"""rassemble les rendus et les modèles légers dans m_objets.js : python3 emballe.py dossier sortie.js"""
import sys,glob,io,base64,json,os
from PIL import Image
d,o=sys.argv[1:];I={};M={}
def w(im,q,**k):b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,**k);return base64.b64encode(b.getvalue()).decode()
for f in sorted(glob.glob(d+'/*_s.png')):
    k=os.path.basename(f)[:-6]
    if not os.path.exists(f'{d}/{k}_i.png'):continue
    s=Image.open(f).convert('RGBA');i=Image.open(f'{d}/{k}_i.png').convert('RGB');I[k]=[w(s,80,alpha_quality=80),w(i,70)]
    j=f'{d}/{k}.json'
    if os.path.exists(j):M[k]=json.load(open(j))
open(o,'w').write('/* VALMORNE — objets sculptés avec Blender (sculpt/objets.py) : image éclairée + carte des matières, et modèles portés */\nconst OBJ='+json.dumps(dict(i=I,m=M),separators=(',',':'))+';\n');print(len(I),len(M),os.path.getsize(o)//1024,'Ko',sum(map(lambda a:len(a[0])+len(a[1]),I.values()))//1024)
