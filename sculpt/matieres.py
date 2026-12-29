# VALMORNE — matières réalistes calculées : couleur + (normale xy, hauteur). Tout est original et se répète sans raccord.
# usage : python3 matieres.py sortie.js taille qualite
import sys,io,base64,json,numpy as np
from scipy.ndimage import gaussian_filter as gf,map_coordinates
from scipy.spatial import cKDTree
from PIL import Image,ImageDraw,ImageFilter
OUT,S,Q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
W=1024;R=np.random.default_rng(7);yy,xx=np.mgrid[0:W,0:W].astype(float)
def fbm(b,lo=1,hi=400,seed=None):
    r=R if seed is None else np.random.default_rng(seed);f=np.hypot(np.fft.fftfreq(W)[:,None],np.fft.fftfreq(W)[None])*W
    a=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**b,0);n=np.fft.ifft2(np.fft.fft2(r.normal(size=(W,W)))*a).real
    return n/n.std()
N=lambda x:(x-x.min())/(x.max()-x.min())
bl=lambda x,s:gf(x,s,mode='wrap')
def warp(a,s,b=1.6,lo=2,hi=40):
    return map_coordinates(a,[yy+fbm(b,lo,hi)*s,xx+fbm(b,lo,hi)*s],order=1,mode='grid-wrap')
def worley(n,k=2):
    p=R.uniform(0,W,(n,2));d,i=cKDTree(p,boxsize=W).query(np.c_[yy.ravel(),xx.ravel()],k=k);return d.reshape(W,W,k),i.reshape(W,W,k)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def normale(h,f):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f;l=np.sqrt(gx*gx+gy*gy+1);return -gx/l,gy/l
def ao(h,k=2.2):
    o=1.
    for s in(4,12,30):o=o*np.clip(1-np.clip(bl(h,s)-h,0,1)*k,.25,1)
    return o
RES={}
def sort(nom,c,h,f):
    c=np.clip(c,0,1);x,y=normale(h,f);n=np.stack([x*.5+.5,y*.5+.5,np.clip(h,0,1)],-1)
    for q,a,z in(('c',c,Q),('n',n,Q+4)):
        im=Image.fromarray((a*255+.5).astype('uint8')).resize((S,S),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=z,method=6);RES.setdefault(nom,{'m':[round(float(v),4) for v in (c**2.2).mean((0,1))]})[q]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    Image.fromarray((c*255).astype('uint8')).save(f'/tmp/mat_{nom}.png');Image.fromarray((n*255).astype('uint8')).save(f'/tmp/mat_{nom}_n.png')
def pierres(rangs,cols,joint,arr,usure,semis,nom,f):
    """appareil de pierres : distance au joint, une teinte et une inclinaison par pierre, éclats, fissures"""
    r=np.random.default_rng(semis);H=np.cumsum([0]+rangs);H=H*W/H[-1];D=np.full((W,W),-99.);T=np.zeros((W,W));I=np.zeros((W,W));tx=np.zeros((W,W));wx=fbm(1.7,3,60)*3.2;wy=fbm(1.7,3,60)*3.2;X=(xx+wx)%W;Y=(yy+wy)%W
    for j in range(len(rangs)):
        n=cols[j%len(cols)];w=r.uniform(.72,1.3,n);b=np.cumsum(np.r_[0,w]);b=b*W/b[-1];of=r.uniform(0,W);x=(X-of)%W
        for i in range(n):
            m=(Y>=H[j])&(Y<H[j+1])&(x>=b[i])&(x<b[i+1])
            if not m.any():continue
            ax=np.minimum(x-b[i],b[i+1]-x);ay=np.minimum(Y-H[j],H[j+1]-Y);q=np.minimum(ax,ay)-np.maximum(0,arr-np.minimum(ax,arr))*np.maximum(0,arr-np.minimum(ay,arr))/arr*.8
            D[m]=q[m];T[m]=r.uniform(-1,1);I[m]=r.integers(1,999);a,c=r.uniform(-.5,.5,2);tx[m]=(a*((x-b[i])/(b[i+1]-b[i])-.5)+c*((Y-H[j])/(H[j+1]-H[j])-.5))[m]
    ecl=np.clip(fbm(1.3,6,120),-2,2);d=D-joint-ecl*usure;corps=sm(0,arr*.75,d)
    fin=fbm(1.25,8,500);gros=fbm(1.9,3,30);dd,_=worley(38);cr=np.abs(warp(dd[...,1]-dd[...,0],9));fis=(1-sm(.6,3.2,cr))*(sm(.35,.8,np.random.default_rng(semis+3).random(1000)[I.astype(int)]))*sm(4,16,d)
    trou=sm(1.5,2.4,fbm(1.05,30,220))
    h=corps*(.62+.09*T+.16*tx+.05*gros+.028*fin)-fis*.3-trou*.09*corps+.05*(1-corps)*(1+.4*fin);h=np.clip(h,0,1)
    v=.5+.085*T+.05*gros+.045*fin;v=v*(.5+.5*corps)*(1-.62*fis)*(1-.3*trou);v*=1+.13*(sm(0,arr*.5,d)-sm(arr*.5,arr*1.6,d))
    v*=ao(h);te=fbm(2,2,14);t2=np.random.default_rng(semis+9).uniform(-1,1,1000)[I.astype(int)]
    c=np.stack([v*(1+.045*te+.045*t2),v*(1+.0*te),v*(1-.05*te-.055*t2)],-1)
    mo=sm(.7,1.9,fbm(1.7,3,90)+.9*(1-corps))*.55;c=c*(1-mo[...,None])+np.stack([v*.62,v*.8,v*.38],-1)*mo[...,None]
    ta=sm(.6,1.8,fbm(2,2,40))*.3;c*=(1-ta)[...,None];sort(nom,c*1.12,h,f)
pierres([5,3.6,6,4.4,5.2],[4,5,3,4,5],2.0,15,1.9,11,'dalle',11)
pierres([3,3,2.5,3.2,3],[4,3,4,3,4],2.6,18,3.0,5,'brique',13)
# roche : plaques et arêtes
dd,i=worley(46);dd=np.stack([warp(dd[...,k],26,1.5,2,60) for k in(0,1)],-1);cel=np.random.default_rng(2).uniform(0,1,46)[i[...,0]];ar=sm(0,26,dd[...,1]-dd[...,0]);rid=1-np.abs(np.clip(fbm(1.55,2,300),-2,2))/2;fin=fbm(1.15,10,500)
d3,_=worley(420);p2=warp(np.clip(d3[...,0]/34,0,1),7,1.4,4,80)
h=np.clip(.16+.28*ar+.12*bl(cel,7)+.26*rid*ar+.12*(1-p2)+.03*fin,0,1);v=(.30+.27*h+.05*fin+.05*fbm(1.8,2,20))*ao(h,1.7)*1.28;te=fbm(1.9,2,30);li=sm(.9,2,fbm(1.6,3,120))*.4
c=np.stack([v*(1+.05*te),v,v*(1-.06*te)],-1);c=c*(1-li[...,None])+np.stack([v*1.05,v*1.12,v*.8],-1)*li[...,None];sort('roche',c,h,13)
# terre : mottes et cailloux
base=.35+.10*fbm(1.7,2,60)+.045*fbm(1.1,10,500);v=.40+.05*fbm(1.8,2,40)+.055*fbm(1.05,12,500);c=np.stack([v*1.06,v,v*.9],-1);h=base.copy()
for n,ra,am in((70,17,.42),(420,8.5,.28),(2200,4,.16)):
    p=R.uniform(0,W,(n,2));an=R.uniform(0,3.14,n);el=R.uniform(.6,1,n);rr=ra*R.uniform(.6,1.25,n);d,i=cKDTree(p,boxsize=W).query(np.c_[yy.ravel(),xx.ravel()],k=1);i=i.reshape(W,W);dy=(yy-p[i,0]+W/2)%W-W/2;dx=(xx-p[i,1]+W/2)%W-W/2;ca,sa=np.cos(an[i]),np.sin(an[i]);q=np.hypot(dx*ca+dy*sa,(dy*ca-dx*sa)/el[i])/rr[i]+.09*fbm(1.3,8,120)
    b=np.sqrt(np.clip(1-q*q,0,1));m=sm(1,.86,q);h=np.maximum(h,(base+am*b)*m+h*(1-m));t=R.uniform(-.12,.14,n)[i];w=R.uniform(-.05,.05,n)[i];vv=v*.35+.33+t;pc=np.stack([vv*(1+w),vv,vv*(1-w)],-1);om=sm(1.45,1,q)*(1-m)*.4;c=c*(1-om[...,None]);c=c*(1-m[...,None])+pc*m[...,None]
h=N(h);sort('terre',c*ao(h,1.5)[...,None]*1.15,h,10)
# pré : brins superposés
Z=2;im=Image.new('RGB',(W*Z,W*Z),(66,64,50));hi=Image.new('L',(W*Z,W*Z),40);g,k=ImageDraw.Draw(im),ImageDraw.Draw(hi);no=N(fbm(1.8,2,16))
for e in range(26000):
    x,y=R.uniform(0,W,2);t=e/26000;a=R.uniform(0,6.28);l=R.uniform(12,34);cu=R.uniform(-.7,.7);w=R.uniform(1.4,3.1);d=no[int(y),int(x)];
    if R.random()>.35+d:continue
    lu=.34+.5*t+R.uniform(-.12,.12);se=R.random()<.16;co=[lu*(1.12 if se else .92+.12*d),lu*(1.02 if se else 1.08),lu*(.66 if se else .60)];pts=[(x+np.cos(a+cu*s)*l*s,y+np.sin(a+cu*s)*l*s,w*(1-s)**.6) for s in np.linspace(0,1,6)]
    for ox in(-W,0,W):
        for oy in(-W,0,W):
            if not(-40<x+ox<W+40 and -40<y+oy<W+40):continue
            for s in range(5):
                q=pts[s];r=pts[s+1];f=.75+.35*s/5;L=[((q[0]+ox)*Z,(q[1]+oy)*Z),((r[0]+ox)*Z,(r[1]+oy)*Z)];ww=max(1,int(q[2]*Z));g.line(L,tuple(int(np.clip(v*f,0,1)*235) for v in co),ww);k.line(L,int(60+150*t+30*s/5),ww)
c=np.asarray(im.resize((W,W),Image.LANCZOS)).astype(float)/255;h=bl(np.asarray(hi.resize((W,W),Image.LANCZOS)).astype(float)/255,.7);v=(1+.10*fbm(1.9,2,20))[...,None];sort('pre',c*v*ao(h,.9)[...,None]*1.0,h,7)
# neige
h=np.clip(.5+.13*fbm(2.1,2,30)+.035*fbm(1.5,10,120)+.012*fbm(.9,60,500)+.05*np.sin((yy+xx*.0)/W*6.2832*9+fbm(1.8,2,12)*1.6),0,1);v=.86+.10*(h-.5)+.018*fbm(.8,80,500);sort('neige',np.stack([v*.965,v*.985,v*1.03],-1),h,9)
# grain : cuir, tissu, bois, métal usé vus de près (relief seulement)
d,_=worley(5200);d2,_=worley(900);h=np.clip(.55+.10*fbm(1.2,6,500)+.20*sm(0,5,d[...,1]-d[...,0])-.10+.10*sm(0,9,d2[...,1]-d2[...,0])-.12*sm(1.4,2.2,fbm(1.3,10,200)),0,1);v=.5+.35*(h-h.mean())+.05*fbm(1.7,3,60);sort('grain',np.stack([v]*3,-1),h,7)
# feuillages découpés
def feuille(g,x,y,a,l,la,co,dente=0,nerv=1):
    ca,sa=np.cos(a),np.sin(a);P=[];n=14
    for s in range(n+1):
        t=s/n;w=la*np.sin(np.pi*t**.82)**.85*(1+dente*(s%2-.5));P.append((t*l,w))
    for s in range(n,-1,-1):
        t=s/n;w=la*np.sin(np.pi*t**.82)**.85*(1+dente*(s%2-.5));P.append((t*l,-w))
    tr=lambda p:(x+p[0]*ca-p[1]*sa,y+p[0]*sa+p[1]*ca);g.polygon([tr(p) for p in P],fill=co+(255,));so=tuple(int(v*.8) for v in co)+(255,);g.polygon([tr(p) for p in P[:n+1]]+[tr((0,0))],fill=so)
    if nerv:g.line([tr((0,0)),tr((l*.93,0))],fill=tuple(int(min(255,v*1.25)) for v in co)+(255,),width=max(2,int(la*.12)))
def carte(nom,fn,s=512):
    im=Image.new('RGBA',(1024,1024),(0,0,0,0));fn(ImageDraw.Draw(im));a=im.split()[3];rgb=Image.new('RGB',im.size);x=np.asarray(im).astype(float);w=x[...,3:]/255;f=x[...,:3]*w
    for _ in range(1):
        n=f.copy();d=w.copy()
        for sg in(3,9,30,90):
            e=np.stack([gf(f[...,i],sg) for i in range(3)],-1);z=gf(w[...,0],sg)[...,None];mm=d<.02;n=np.where(mm,e/np.maximum(z,1e-4),n);d=np.where(mm&(z>.02),1,d)
    o=np.where(w>.5,x[...,:3],n);im=Image.fromarray(np.dstack([np.clip(o,0,255),x[...,3]]).astype('uint8'),'RGBA').resize((s,s),Image.LANCZOS);im.save(f'/tmp/mat_{nom}.png');b=io.BytesIO();im.save(b,'WEBP',quality=84,method=6);RES[nom]={'c':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()}
def chene(g):
    r=np.random.default_rng(3);g.line([(512,1010),(505,700),(520,420),(512,160)],fill=(112,92,70,255),width=13);T=[]
    for i in range(15):
        y=960-i*58;s=1 if i%2 else -1;l=r.uniform(250,380)*(1-.45*i/15);a=-1.57+s*r.uniform(.75,1.15);T.append((512,y,a,l));g.line([(512,y),(512+np.cos(a)*l,y+np.sin(a)*l)],fill=(118,98,74,255),width=7)
    L=[]
    for x,y,a,l in T:
        for q in np.linspace(.2,1,8):
            for s in(-1,1):L.append((x+np.cos(a)*l*q,y+np.sin(a)*l*q,a+s*r.uniform(.4,1.15)))
    r.shuffle(L)
    for i,(x,y,a) in enumerate(L):
        v=110+105*i/len(L)+r.uniform(-18,18);feuille(g,x,y,a,r.uniform(92,142),r.uniform(23,33),(int(v*r.uniform(.84,1.0)),int(v),int(v*.58)),.16)
def sapin(g):
    r=np.random.default_rng(4);g.line([(512,1015),(512,60)],fill=(105,84,62,255),width=14)
    for i in range(11):
        y=990-i*84;l=(1-i/12)*430+60
        for s in(-1,1):
            a=-1.57+s*1.02;X,Y=512+np.cos(a)*l,y+np.sin(a)*l;g.line([(512,y),(X,Y)],fill=(110,90,64,255),width=7)
            for q in np.linspace(.03,1,int(l/11)):
                for t in(-1,1):
                    b=a+t*r.uniform(.6,.95);ln=r.uniform(40,74)*(1.1-.45*q);v=r.uniform(90,200)*(.75+.4*q);x0,y0=512+np.cos(a)*l*q,y+np.sin(a)*l*q;g.line([(x0,y0),(x0+np.cos(b)*ln,y0+np.sin(b)*ln)],fill=(int(v*.72),int(v),int(v*.72),255),width=6)
def palme(g):
    r=np.random.default_rng(5);P=[(512,1015-i*32) for i in range(32)]
    for i,(x,y) in enumerate(P):
        l=430*np.sin(np.pi*min(1,.18+.82*i/31)**.9)**.7+60
        for s in(-1,1):v=r.uniform(120,205);feuille(g,x,y,-1.57+s*(1.15-.55*i/31),l,13,(int(v*.9),int(v),int(v*.52)),0,1)
    g.line([(512,1020),(512,30)],fill=(180,170,110,255),width=13)
def brins(g):
    r=np.random.default_rng(6);E=[]
    for i in range(62):E.append((r.uniform(230,794),r.uniform(380,1000),r.uniform(-1,1)))
    for i,(x,l,c) in enumerate(E):
        v=100+110*i/62+r.uniform(-15,15);se=r.random()<.17;co=(int(v*(1.1 if se else .84)),int(v*(1 if se else 1.03)),int(v*.56),255);w=r.uniform(5,10);A=[];B=[]
        for t in np.linspace(0,1,12):X=x+c*300*t**1.8+(x-512)*.75*t;Y=1024-l*(t-.13*abs(c)*t**3);k=w*(1-t)**.7;A.append((X-k,Y));B.append((X+k,Y))
        g.polygon(A+B[::-1],fill=co);g.line([((p[0]+q[0])/2,(p[1]+q[1])/2) for p,q in zip(A,B)],fill=tuple(int(q*.82) for q in co[:3])+(255,),width=3)
z=512 if S>700 else 256
for n,f in(('chene',chene),('sapin',sapin),('brins',brins)):carte(n,f,z)
open(OUT,'w').write('/* VALMORNE — matières et feuillages (généré par sculpt/matieres.py) */\nconst MATI='+json.dumps(RES)+';\n')
print(len(open(OUT).read())//1024,'ko')
