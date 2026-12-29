"""Construit le site du jeu : python3 outils/construire.py dist
Chaque fichier reçoit une empreinte (?v=...) : les appareils ne retéléchargent que ce qui a changé."""
import hashlib,json,os,re,shutil,sys,urllib.request
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');J=lambda *a:os.path.join(R,*a)
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
T=J('site','three.min.js')
for f in os.listdir(J('jeu')):shutil.copy(J('jeu',f),D)
shutil.copytree(J('site'),D,dirs_exist_ok=True)
h=lambda f:hashlib.sha256(open(os.path.join(D,f),'rb').read()).hexdigest()[:10]
V={f:h(f) for f in sorted(os.listdir(D)) if f.endswith(('.js','.css')) and f!='sw.js'}
p=os.path.join(D,'index.html');s=open(p,encoding='utf-8').read()
v=hashlib.sha256((json.dumps(V)+s+h('sw.js')).encode()).hexdigest()[:8]
def r(a,b):
    global s
    assert s.count(a)==1,a;s=s.replace(a,b)
r('const VERS={}','const VERS='+json.dumps(V,separators=(',',':')));r('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js">',f'<script>self.VERSION="{v}"</script><script src="three.min.js?v={V["three.min.js"]}">')
r('href="style.css"',f'href="style.css?v={V["style.css"]}"')
s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
r('</head>','<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icones/192.png"><link rel="apple-touch-icon" href="icones/180.png"><meta name="apple-mobile-web-app-title" content="Valmorne"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="mobile-web-app-capable" content="yes"><meta name="robots" content="noindex"></head>')
open(p,'w',encoding='utf-8').write(s);json.dump({'v':v},open(os.path.join(D,'version.json'),'w'));open(os.path.join(D,'.nojekyll'),'w').close()
print('version',v,len(os.listdir(D)),'fichiers')
