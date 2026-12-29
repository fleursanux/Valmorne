"""Sons Higgsfield (mp3) -> p_sons.js (bruitages) et p_musique.js ; usage : sons.py dossier"""
import sys,os,glob,base64,json
D=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','valmorne','');S={};M={}
for f in sorted(glob.glob(D+'/*.mp3')):
    n=os.path.basename(f)[:-4];b=base64.b64encode(open(f,'rb').read()).decode()
    if n[0]=='m' and n[1:] in('ville','donjon','dehors','boss'):M[n[1:]]=b
    elif n in('lfeu','lvent'):S[n]=b
    else:S.setdefault(n.rstrip('0123456789'),[]).append(b)
for n,x in(('sons',S),('musique',M)):
    open(O+f'p_{n}.js','w').write('/* VALMORNE — sons créés avec Higgsfield (Mirelo, ElevenLabs Music) */\nconst '+n.upper()+'='+json.dumps(x,separators=(',',':'))+';\n');print(n,list(x),os.path.getsize(O+f'p_{n}.js')//1024,'Ko')
