"""Décors de plein air, nouveaux personnages, loup et coffre-monstre. python3 nouveaux.py sortie.js [noms]"""
from decors import *
import creatures as K
_R1=rot(.7,1.1,.4);_R2=rot(-.5,2.2,1.3);_R3=rot(1.9,.3,-.8)
def wz(p,s): # bruit irrégulier : trois orientations, déformées
    q=p+.35/s*np.stack([nz(p@_R2,s*.6),nz(p@_R3,s*.6),nz(p@_R1,s*.6)],1)*2;return (nz(q@_R1,s)+.8*nz(q@_R2,s*1.37)+.6*nz(q@_R3,s*2.1))*.7
def snow(parts,k=.05):return dict(col=0xdfe8f4,parts=parts,k=k)
def D2():
    D={};rs=np.random.RandomState(7);bois=lambda p,c:c*(.75+.3*np.abs(np.sin(p[:,1]*26+p[:,0]*9)))[:,None]
    # murette de pierres sèches
    F=Fig();P=[]
    for r in range(4):
        x=-1.05+(r%2)*.12
        while x<1.0:
            w=rs.uniform(.13,.24);P.append((box((x+w,.11+r*.19,rs.uniform(-.03,.03)),(w-.012,.092,.2-r*.018),.045,rot(rs.uniform(-.06,.06),rs.uniform(-.12,.12),rs.uniform(-.05,.05))),0));x+=2*w
    F.lay(st,P,.0,disp=crk(.012,9));F.lay(0x4c5a30,[(ell((-.5,.76,0),(.3,.05,.17)),0),(ell((.45,.75,.02),(.2,.05,.15)),0),(ell((.1,.03,.2),(.6,.07,.12)),0)],.05,disp=lambda p:.018*nz(p,34));D['murette']=(F,(-1.2,-.02,-.36),(1.2,.9,.4),.024,2400)
    # barrières continues (2,4 m, peu de facettes : posées par centaines)
    for nom,sd in(('bmur',3),('bmurb',8)):
        r2=np.random.RandomState(sd);F=Fig();P=[]
        for r in range(4 if sd==3 else 3):
            x=-1.24+(r%2)*.14
            while x<1.16:
                w=r2.uniform(.15,.27);P.append((box((x+w,.13+r*.22,r2.uniform(-.03,.03)),(w-.008,.115,.21-r*.02),.05,rot(r2.uniform(-.06,.06),r2.uniform(-.1,.1),r2.uniform(-.05,.05))),0));x+=2*w
        F.lay(st,P,.03,disp=crk(.012,9));D[nom]=(F,(-1.4,-.02,-.34),(1.4,1.05,.34),.03,460)
    F=Fig();F.lay(0x36441f,[(ell((x,.42+.05*(i%2),.04*((i%3)-1)),(.42,.46,.34)),0) for i,x in enumerate((-.95,-.48,0,.48,.95))],.1,disp=lambda p:.07*wz(p,9)+.03*wz(p,21),pat=lambda p,c:c*(.5+.85*np.clip(p[:,1]/.85,0,1))[:,None]);D['bhaie']=(F,(-1.5,-.02,-.55),(1.5,1.1,.55),.04,560)
    F=Fig();r2=np.random.RandomState(5);F.lay(0x4a3522,[(cap((x+r2.uniform(-.02,.02),-.05,0),(x+r2.uniform(-.05,.05),r2.uniform(1.0,1.3),r2.uniform(-.04,.04)),.105,.085),0) for x in np.linspace(-1.12,1.12,11)],.0,pat=lambda p,c:bois(p,c)*(1-.55*np.clip((p[:,1]-.6)/.5+.4*nz(p,5),0,1))[:,None]);F.lay(0x3a2a1c,[(cap((-1.22,.42,.11),(1.22,.5,.11),.045),0),(cap((-1.22,.86,.11),(1.22,.8,.11),.045),0)],0,pat=bois);D['bpal']=(F,(-1.32,-.02,-.2),(1.32,1.45,.24),.027,620)
    r3=np.random.RandomState(12);B=[box((x,.18+h*.3,r3.uniform(-.14,.14)),(w,h,.3+r3.uniform(-.06,.1)),.07,rot(r3.uniform(-.3,.3),r3.uniform(-.6,.6),r3.uniform(-.35,.35))) for x,h,w in((-1.12,.3,.32),(-.72,.62,.3),(-.3,.36,.36),(.18,.72,.3),(.5,.44,.26),(.86,.28,.34),(1.16,.5,.26))]
    g2=lambda p:np.min([b(p) for b in B],0)+.07*nz(p,3.3)
    F=Fig();F.lay(0x666d7a,[(g2,0)],0,disp=lambda p:.028*wz(p,7)+np.where(np.abs(nz(p,2.9))<.03,.02,0));F.lay(0xd6e0ee,[(lambda p:np.maximum(g2(p-A([0,.055,0])),.12-.5*wz(p,2.6)-(p[:,1]-.45)),0),(lambda p:np.maximum(ell((0,-.02,0),(1.45,.13,.6))(p)+.05*nz(p,5),-p[:,1]),0)],.04);D['broc']=(F,(-1.6,-.02,-.72),(1.6,1.3,.72),.036,640)
    # rocher
    F=Fig();F.lay(st,[(ell((0,.35,0),(.8,.62,.65)),0),(ell((.55,.2,.35),(.45,.4,.4)),0),(ell((-.5,.15,.4),(.4,.32,.35)),0),(box((-.1,.6,-.1),(.4,.35,.35),.1,rot(.4,.5,.3)),0)],.12,disp=lambda p:.05*nz(p,3.4)+.018*nz(p,11)+np.where(np.abs(nz(p,2.6))<.03,.03,0));D['rocher']=(F,(-1,-.02,-.8),(1.15,1.25,.95),.032,2200)
    # buisson
    F=Fig();F.lay(0x3c4a26,[(ell((math.sin(i*2.4)*.38*(i%3)/2,.32+.1*(i%2),math.cos(i*2.4)*.38*(i%3)/2),(.34,.3,.34)),0) for i in range(7)],.05,disp=lambda p:.06*wz(p,11)+.03*wz(p,27),pat=lambda p,c:c*(.55+.9*np.clip(p[:,1]/.7,0,1))[:,None]);D['buisson']=(F,(-.85,-.02,-.85),(.85,.86,.85),.03,2600)
    # arbre feuillu tourmenté
    F=Fig();F.lay(0x4a3826,[(chain([(0,-.05,0),(.06,.6,.03),(-.05,1.3,.06),(.12,1.9,0)],.2,.1),0),(chain([(-.04,1.2,.05),(-.5,1.75,.2),(-.75,2.1,.1)],.09,.04),0),(chain([(.02,1.4,.03),(.5,1.9,-.25),(.8,2.2,-.3)],.09,.04),0)]+[(cap((0,.12,0),(math.sin(a)*.5,-.02,math.cos(a)*.5),.09,.03),0) for a in(0,1.3,2.6,3.9,5.1)],.06,disp=lambda p:.012*np.sin(np.arctan2(p[:,0],p[:,2])*9+p[:,1]*7))
    F.lay(0x44502a,[(ell(c,r),0) for c,r in(((.1,2.6,0),(.75,.55,.75)),((-.75,2.35,.15),(.55,.42,.5)),((.85,2.4,-.3),(.55,.42,.5)),((.05,2.35,.65),(.5,.4,.45)),((-.1,2.5,-.65),(.55,.4,.45)))],.08,disp=lambda p:.11*wz(p,6)+.06*wz(p,15),pat=lambda p,c:c*(.45+.75*np.clip((p[:,1]-1.9)/1.1,0,1))[:,None]);D['feuillu']=(F,(-1.5,-.02,-1.3),(1.6,3.3,1.4),.045,4200)
    # sapin enneigé
    F=Fig();F.lay(0x3a2a1c,[(cap((0,0,0),(0,3.4,0),.13,.03),0)],.02)
    def tier(y,r,h,th,up=0):
        def f(p):
            a=np.arctan2(p[:,0],p[:,2]);q=np.hypot(p[:,0],p[:,2]);t=np.clip((y+h-p[:,1])/h,0,1);R=r*t**.9*(1+.16*np.sin(a*9+y*5)+.08*np.sin(a*17+y));return np.maximum((q-R)*.6,np.maximum(y+.12*np.sin(a*9+y*5)+up*(1-t)-p[:,1],p[:,1]-y-h))
        return f
    T=[(.55,1.05,1.15),(1.15,.86,1.05),(1.75,.66,.95),(2.35,.46,.9),(2.85,.28,.75)]
    F.lay(0x24382c,[(tier(y,r,h,0),0) for y,r,h in T],.02,disp=lambda p:.03*nz(p,19));F.lay(0xdfe8f4,[(lambda p,g=tier(y+.1,r*.97,h,0),i=i:np.maximum(g(p)-.035,-(nz(p,4.6+i)+.12)*.2),0) for i,(y,r,h) in enumerate(T)],.03,disp=lambda p:.016*wz(p,12));D['sapin']=(F,(-1.35,-.02,-1.35),(1.35,3.7,1.35),.042,4200)
    # rocher enneigé
    F=Fig();g=lambda p:np.minimum(ell((0,.35,0),(.8,.62,.65))(p),np.minimum(ell((.55,.2,.35),(.45,.4,.4))(p),box((-.1,.6,-.1),(.4,.35,.35),.1,rot(.4,.5,.3))(p)))+.05*nz(p,3.4);F.lay(0x767c88,[(g,0)],0,disp=lambda p:.018*nz(p,11));F.lay(0xdfe8f4,[(lambda p:np.maximum(g(p-A([0,.09,0])),.5+.12*nz(p,4)-p[:,1]),0),(ell((.2,.0,.3),(1.0,.13,.7)),0)],.05);D['rocneige']=(F,(-1,-.02,-.85),(1.25,1.4,1.05),.032,2400)
    # pierre levée gravée
    F=Fig();F.lay(st,[(box((0,1.15,0),(.42,1.2,.2),.1,rot(.05,0,.05)),0),(ell((0,.03,0),(.75,.14,.5)),0)],.12,disp=lambda p:.03*nz(p,5)+.01*nz(p,17));F.lay(0x70d8ff,[(ring((.0,1.62,.215),.17,.17,.02,0),0)]+[],.0,glow=0) if 0 else None
    gr=lambda p:np.minimum(np.abs(np.hypot(p[:,0]-.02,p[:,1]-1.62)-.17),np.minimum(np.where(np.abs(p[:,1]-1.05)<.3,np.abs(p[:,0]-.0),9),np.where(np.abs(p[:,0])<.17,np.abs(p[:,1]-1.05-np.abs(p[:,0])*.8),9)))-.022
    F.lay(0x7a8088,[(lambda p:np.maximum(gr(p),np.abs(p[:,2]-.2)-.035),0)],0);D['menhir']=(F,(-.8,-.02,-.55),(.8,2.5,.55),.026,2600)
    # cage de fer
    F=Fig();F.lay(0x4a2f1a,[(box((0,.07,0),(.72,.07,.72),.02),0),(box((0,1.98,0),(.72,.05,.72),.02),0)],.0,pat=bois);F.lay(0x4c4844,[(cap((x,.1,z),(x,1.98,z),.022),0) for x in np.linspace(-.66,.66,6) for z in(-.66,.66)]+[(cap((x,.1,z),(x,1.98,z),.022),0) for z in np.linspace(-.4,.4,4) for x in(-.66,.66)]+[(box((0,1.05,z),(.7,.03,.025),.01),0) for z in(-.66,.66)]+[(box((x,1.05,0),(.025,.03,.7),.01),0) for x in(-.66,.66)]+[(ring((0,2.14,0),.1,.1,.02),0),(box((0,1.05,.7),(.09,.11,.04),.015),0)],.0,metal=.8);D['cage']=(F,(-.8,-.02,-.8),(.8,2.24,.82),.02,4600)
    # clôture
    F=Fig();F.lay(0x4a3826,[(cap((x,-.05,0),(x+.03,.95,.02),.055,.045),0) for x in(-.85,.05,.9)]+[(cap((-1.05,.72,.03),(1.05,.62,.05),.035),0),(cap((-1.05,.34,.05),(1.05,.42,.03),.035),0)],.02,pat=bois,disp=lambda p:.008*nz(p,30));D['cloture']=(F,(-1.15,-.02,-.12),(1.15,1.05,.16),.018,1500)
    # maisons : l'une brûlée, l'autre encore debout
    def mur(p,x0,z0,h):
        q=np.maximum(np.abs(p[:,0])-x0,np.abs(p[:,2])-z0);return np.maximum(np.maximum(np.abs(q+.11)-.11,p[:,1]-h(p)),-p[:,1])
    for nom,brul in(('maisonb',1),('maison',0)):
        F=Fig();por=box((0,.8,1.7),(.42,.85,.4));fen=[box((s*1.05,1.15,1.7),(.24,.26,.4),.0) for s in(1,-1)]+[box((2.0,1.15,0),(.4,.26,.3),.0)]
        ht=(lambda p:1.25+.75*np.clip(np.sin(p[:,0]*1.7+2)+.6*np.sin(p[:,2]*2.3+p[:,0]*3),-.9,1)+.06*nz(p,12)) if brul else (lambda p:1.95+np.clip(1.62-np.abs(p[:,2]),0,2)*.88*(np.abs(p[:,0])>1.7))
        F.lay(0x8a8074 if not brul else 0x5c524a,[(lambda p:mur(p,2.0,1.6,ht),0)],0,disp=lambda p:.02*nz(p,9)-.012*(np.abs(np.sin(p[:,1]*11))<.12),cut=[por]+fen,pat=lambda p,c:c*(.8+.25*nz(p,3))[:,None]*((1-.65*np.clip((p[:,1]-.7)/1.0+.4*nz(p,4),0,1))[:,None] if brul else 1))
        F.lay(0x3a2a1c if not brul else 0x1c1612,[(box((sx*1.95,1.0,sz*1.55),(.11,1.02 if not brul else .75+.35*(sx*sz>0),.11),.01),0) for sx in(1,-1) for sz in(1,-1)]+[(box((s*.5,.85,1.62),(.07,.88,.1),.01),0) for s in(1,-1)]+[(box((0,1.75,1.62),(.6,.08,.1),.01),0)],.0,pat=bois)
        if brul:
            F.lay(0x1a1410,[(cap(a,b,.075,.06),0) for a,b in(((-1.9,1.4,-1.5),(.2,2.5,-.2)),((-.4,.1,.9),(1.7,1.5,-1.3)),((-1.7,.1,.6),(-.3,1.1,-1.3)),((1.9,1.7,1.5),(.9,.2,-.2)))],.0,disp=lambda p:.014*nz(p,16));F.lay(0x2a201a,[(ell((0,.0,-.1),(1.7,.24,1.25)),0)],.05,disp=lambda p:.06*nz(p,7));F.lay(0xff5a14,[(ell((x,.17,z),(.2,.05,.17)),0) for x,z in((-.6,-.4),(.5,.2),(1.0,-.7),(-1.1,.5))],0,glow=.9,disp=lambda p:.03*nz(p,18))
        else:
            ro=lambda p:np.maximum(np.abs(p[:,1]-(3.42-np.abs(p[:,2])*.88))*.75-.1,np.maximum(np.abs(p[:,0])-2.3,np.abs(p[:,2])-2.0))
            F.lay(0x6e5a34,[(ro,0),(cap((-2.3,3.42,0),(2.3,3.42,0),.13),0)],.05,disp=lambda p:.016*np.sin(p[:,0]*47+wz(p,5)*2)+.018*wz(p,9),pat=lambda p,c:c*(.7+.3*np.abs(np.sin(np.abs(p[:,2])*8)))[:,None]);F.lay(0x7c7268,[(box((1.2,3.3,-.5),(.24,.62,.24),.03),0)],0,disp=crk(.015,9));F.lay(0x3c2614,[(box((0,.8,1.55),(.42,.84,.04),.01),0)],0,pat=bois);F.lay(0xffa840,[(box((s*1.05,1.15,1.5),(.24,.26,.03),.0),0) for s in(1,-1)],0,glow=.75)
        D[nom]=(F,(-2.45,-.02,-2.15),(2.45,4.0 if not brul else 2.9,2.15),.05,5200)
    # charrette, puits, caisse
    F=Fig();wh=lambda x:[(lambda p,x=x:np.maximum(np.abs(np.hypot(p[:,1]-.48,p[:,2])-.43)-.045,np.abs(p[:,0]-x)-.04),0)]+[(cap((x,.48-math.cos(a)*.42,-math.sin(a)*.42),(x,.48+math.cos(a)*.42,math.sin(a)*.42),.024),0) for a in(0,.785,1.57,2.36)]
    F.lay(0x4e341c,[(box((0,.66,0),(.62,.04,1.05),.01),0),(box((.6,.88,0),(.03,.2,1.05),.01),0),(box((-.6,.88,0),(.03,.2,1.05),.01),0),(box((0,.88,-1.03),(.6,.2,.03),.01),0),(cap((.45,.62,.9),(.4,.2,2.0),.04),0),(cap((-.45,.62,.9),(-.4,.2,2.0),.04),0),(cap((-.85,.48,0),(.85,.48,0),.045),0)]+wh(.78)+wh(-.78),.0,pat=bois,disp=lambda p:.006*nz(p,26));F.lay(0x8a7a50,[(ell((0,.78,-.2),(.52,.24,.75)),0)],.0,disp=lambda p:.04*nz(p,19));D['charrette']=(F,(-.95,-.02,-1.15),(.95,1.15,2.1),.026,3600)
    F=Fig();F.lay(st,[(lambda p:np.maximum(np.abs(np.hypot(p[:,0],p[:,2])-.72)-.15,np.maximum(-p[:,1],p[:,1]-.75)),0)],0,disp=lambda p:.016*nz(p,8)+.02*(np.abs(np.sin(p[:,1]*12.5))<.12));F.lay(0x4a3420,[(cap((s*.75,.6,0),(s*.75,2.0,0),.06),0) for s in(1,-1)]+[(cap((-.85,1.6,0),(.85,1.6,0),.055),0)]+[(box((0,2.2,s*.34),(1.05,.035,.45),.01,rot(s*.75)),0) for s in(1,-1)],.0,pat=bois);F.lay(0x0a1218,[(box((0,.4,0),(.55,.02,.55)),0)],0);D['puits']=(F,(-1.1,-.02,-.95),(1.1,2.65,.95),.03,3200)
    F=Fig();F.lay(0x7a5630,[(box((0,.36,0),(.42,.34,.36),.015),0)]+[(box((sx*.4,.36,sz*.34),(.05,.36,.05),.01),0) for sx in(1,-1) for sz in(1,-1)]+[(box((0,y,sz*.365),(.42,.04,.025),.005),0) for y in(.08,.64) for sz in(1,-1)],.0,pat=bois);F.lay(0x9c2820,[(box((0,.36,.38),(.13,.13,.015),.03,rot(0,0,.785)),0)],0);D['caisse']=(F,(-.5,-.02,-.44),(.5,.76,.44),.017,1600)
    # tableau des contrats
    F=Fig();F.lay(0x4a3420,[(cap((s*.78,-.05,0),(s*.76,2.0,0),.075,.065),0) for s in(1,-1)]+[(box((0,2.2,s*.2),(1.05,.035,.28),.01,rot(s*.7)),0) for s in(1,-1)]+[(box((0,1.95,0),(.86,.05,.05),.01),0),(box((0,.72,0),(.8,.05,.05),.01),0)],0,pat=bois,disp=lambda p:.006*nz(p,24));F.lay(0x6a4a2a,[(box((0,1.33,0),(.72,.58,.035),.01),0)],0,pat=lambda p,c:c*(.75+.3*(np.abs(np.sin(p[:,0]*11))>.2))[:,None]);F.lay(0xd8c8a0,[(box((x,y,.045),(w,h,.012),.004,rot(0,0,a)),0) for x,y,w,h,a in((-.42,1.52,.17,.22,.06),(.02,1.45,.19,.26,-.05),(.44,1.55,.16,.2,.09),(-.3,1.02,.2,.17,-.08),(.3,1.02,.22,.2,.04))],0,pat=lambda p,c:c*(1-.55*(np.abs(np.sin(p[:,1]*62))>.8)*(np.abs(p[:,0])<.6))[:,None]);F.lay(0xb02820,[(ell((x,y,.065),(.03,.03,.02)),0) for x,y in((-.42,1.7),(.02,1.67),(.44,1.71),(-.3,1.15),(.3,1.18))],0);D['tableau']=(F,(-1.15,-.02,-.55),(1.15,2.55,.55),.024,3000)
    # nid d'œufs luisant, urne des âmes
    F=Fig();F.lay(0xb8b49c,[(ell((0,.02,0),(.95,.2,.9)),0)]+[(chain([(math.sin(a)*.3,.2,math.cos(a)*.3),(math.sin(a)*.8,.28,math.cos(a)*.8),(math.sin(a)*1.1,.0,math.cos(a)*1.1)],.05,.02),0) for a in np.linspace(0,5.6,8)],.12,disp=lambda p:.02*nz(p,16));F.lay(0xd8ff90,[(ell((x,y,z),(r,r*1.35,r)),0) for x,y,z,r in((0,.5,0,.3),(.42,.36,.15,.22),(-.4,.38,.1,.24),(.1,.34,.45,.2),(-.12,.36,-.42,.22),(.4,.3,-.32,.18))],0,glow=.38,disp=lambda p:.008*nz(p,30));D['nid']=(F,(-1.1,-.02,-1.1),(1.1,1.0,1.1),.03,2800)
    F=Fig();F.lay(0x5a5460,[(rev([(0,.3),(.08,.32),(.14,.2),(.5,.33),(.85,.36),(1.1,.22),(1.2,.27),(1.28,.26)]),0)],.02,disp=crk(.008,12),metal=.3);F.lay(0xc0b494,[(ell((math.sin(a)*.34,.72,math.cos(a)*.34),(.09,.11,.07)),0) for a in(0,2.09,4.19)],.02,cut=[ell((math.sin(a+s*.11)*.42,.74,math.cos(a+s*.11)*.42),(.028,.03,.05)) for a in(0,2.09,4.19) for s in(1,-1)]);F.lay(0x60ff90,[(ell((0,1.3,0),(.2,.12,.2)),0)],0,glow=.9,disp=lambda p:.05*nz(p,14));D['urne']=(F,(-.45,-.02,-.45),(.45,1.5,.45),.019,2400)
    # grand coffre orné
    F=Fig();wd=lambda p,c:c*(.8+.25*np.abs(np.sin(p[:,1]*24)))[:,None]
    F.lay(0x5a2a20,[(box((0,.25,0),(.53,.25,.34),.03),0)],0,pat=wd,cut=[box((0,.5,0),(.46,.3,.27),.02)]);F.lay(0xb08c3c,[(box((x,.25,0),(.05,.27,.365),.01),0) for x in(-.4,.4)]+[(box((0,.48,.0),(.56,.03,.37),.01),0)],0,metal=1,cut=[box((0,.5,0),(.46,.3,.27),.02)]);F.lay(0xffc040,[(ell((0,.2,0),(.4,.16,.22)),0)],0,metal=1,disp=lambda p:.03*nz(p,30));D['cofbas']=(F,(-.62,-.02,-.44),(.62,.6,.44),.016,2200)
    F=Fig();ar=lambda p,r,w:np.maximum(np.maximum(np.hypot(p[:,1],p[:,2]-.34)-r,np.abs(p[:,0])-w),-p[:,1]);F.lay(0x5a2a20,[(lambda p:np.maximum(ar(p,.35,.53),-ar(p,.29,.47)),0)],0,pat=wd);F.lay(0xb08c3c,[(lambda p,x=x:np.maximum(np.maximum(np.abs(np.hypot(p[:,1],p[:,2]-.34)-.355)-.02,np.abs(p[:,0]-x)-.05),-p[:,1]),0) for x in(-.4,.4)]+[(box((0,.03,.69),(.1,.09,.03),.015),0)],0,metal=1);D['cofhaut']=(F,(-.62,-.08,-.06),(.62,.42,.78),.016,2000)
    # touffe d'herbe (posée par centaines)
    F=Fig();F.L=[];[F.blade((math.sin(i*2.4)*.09,0,math.cos(i*2.4)*.09),(math.sin(i*2.4)*(.16+.06*(i%3)),.26+.1*(i%4)/3,math.cos(i*2.4)*(.16+.05*(i%2))),.022,.004,0,[0x55622e,0x66703a,0x4a5628][i%3],0) for i in range(9)];D['herbe']=(F,None,None,0,0)
    return D
def hard(F): # pièces à arêtes vives seules (herbe)
    V=[];N=[];C=[];f=0
    for v,t,b,c,*_ in F.hard:
        vv=v[t].reshape(-1,3);n=np.cross(vv[1::3]-vv[::3],vv[2::3]-vv[::3]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;V.append(vv);N.append(np.repeat(A([[0,.95,.3]]),len(vv),0));C.append(c*(.35+1.1*np.clip(vv[:,1:2]/.3,0,1)))
    V=np.concatenate(V);N=np.concatenate(N);C=np.concatenate(C);n=len(V);lo=V.min(0);s=(V.max(0)-lo).max();b=((V-lo)/s*65535).round().astype('<u2').tobytes()+(N*127).round().astype('i1').tobytes()+(np.clip(C,0,1)*255).round().astype('u1').tobytes()+bytes(n*3)+bytes(n*2)+bytes([255])*n;b+=b'\0'*((-len(b))%2)+np.arange(n).astype('<u2').tobytes()
    return dict(n=n,f=n//3,lo=[round(float(x),5) for x in lo],s=round(float(s),6),d=base64.b64encode(b).decode())
def loup():
    # os : 0 corps, 1 av.G 2 av.D 3 ar.G 4 ar.D, 5 tête, 6 queue
    F=Fig();fur=lambda p:.009*wz(p*A([1.6,1.2,.5]),30)+.006*np.clip(p[:,1]-.5,0,.4)*wz(p*A([1.8,1,.4]),48);pat=lambda p,c:c*(.6+.75*np.clip((p[:,1]-.35)/.5,0,1)[:,None])*(1+.13*wz(p*A([1.5,1,.45]),26))[:,None]
    F.lay(0x5c5a58,[(ell((0,.7,.24),(.19,.24,.27)),0),(ell((0,.7,-.12),(.15,.18,.32)),0),(ell((0,.69,-.4),(.155,.19,.2)),0),(ell((0,.86,.3),(.13,.13,.2)),0),(chain([(0,.8,.42),(0,.95,.58)],.13,.11),lambda p:[(0,np.clip((.55-p[:,2])/.12,0,1)),(5,np.clip((p[:,2]-.45)/.12,0,1))])],.09,disp=fur,pat=pat)
    F.lay(0x5c5a58,[(ell((0,.99,.66),(.105,.1,.13)),5),(cap((0,.96,.74),(0,.92,.93),.06,.04),5)]+[(cap((s*.065,1.05,.62),(s*.085,1.19,.57),.036,.008),5) for s in(1,-1)],.05,disp=lambda p:.006*nz(p,30),pat=pat,cut=[box((0,.895,.9),(.05,.008,.1),.002)]);F.lay(0x141010,[(ell((0,.945,.965),(.024,.02,.018)),5)],0)
    for s in(1,-1):
        F.orb((s*.052,1.005,.755),.013,5,0xffc030)
        for z in(.86,.9):F.blade((s*.028,.91,z),(s*.028,.875,z+.005),.007,.006,5,0xe8e0c8,0)
        a=1 if s>0 else 2;h=3 if s>0 else 4
        F.lay(0x4c4a4a,[(ell((s*.13,.62,.27),(.07,.15,.1)),a),(cap((s*.13,.55,.27),(s*.13,.28,.23),.055,.038),a),(cap((s*.13,.28,.23),(s*.13,.05,.27),.036,.03),a),(ell((s*.13,.03,.31),(.045,.035,.07)),a)],.03,disp=lambda p:.006*nz(p,30))
        F.lay(0x4c4a4a,[(ell((s*.13,.6,-.42),(.08,.17,.13)),h),(cap((s*.13,.5,-.4),(s*.13,.32,-.55),.055,.036),h),(cap((s*.13,.32,-.55),(s*.13,.05,-.46),.034,.028),h),(ell((s*.13,.03,-.42),(.045,.035,.07)),h)],.03,disp=lambda p:.006*nz(p,30))
    F.lay(0x5c5a58,[(chain([(0,.74,-.55),(0,.68,-.75),(0,.52,-.95),(0,.42,-1.1)],.075,.03),6)],.05,disp=lambda p:.01*wz(p,24),pat=pat)
    return F,((-.32,-.02,-1.2),(.32,1.26,1.05))
def mimic():
    F=Fig();wd=lambda p,c:c*(.75+.3*np.abs(np.sin(p[:,1]*24)))[:,None]
    F.lay(0x5a2a20,[(box((0,.5,0),(.53,.2,.34),.03),0)],0,pat=wd,cut=[box((0,.66,0),(.45,.16,.27),.02)]);R=rot(-.62);o=A([0,.72,-.33])
    F.lay(0x5a2a20,[(lambda p:(lambda q:np.maximum(np.maximum(np.maximum(np.hypot(q[:,1],q[:,2]-.34)-.35,np.abs(q[:,0])-.53),-q[:,1]),-(np.maximum(np.maximum(np.hypot(q[:,1],q[:,2]-.34)-.28,np.abs(q[:,0])-.46),-q[:,1]-.1))))((p-o)@R),0)],0,pat=wd);F.lay(0xb08c3c,[(box((x,.5,0),(.05,.22,.365),.01),0) for x in(-.4,.4)]+[(lambda p,x=x:(lambda q:np.maximum(np.maximum(np.abs(np.hypot(q[:,1],q[:,2]-.34)-.355)-.02,np.abs(q[:,0]-x)-.05),-q[:,1]))((p-o)@R),0) for x in(-.4,.4)],0,metal=1)
    F.lay(0x6a1420,[(ell((0,.58,0),(.42,.1,.24)),0),(chain([(0,.62,.05),(.05,.72,.35),(.02,.55,.6),(-.05,.38,.72)],.1,.035),0)],.06,disp=lambda p:.012*nz(p,24))
    for i in range(8):
        x=-.42+i*.12;F.blade((x,.69,.32),(x+.01,.86+.04*(i%2),.35),.045,.03,0,0xe0d8b8,0);a=o+R@A([x+.05,.0,.66]);F.blade(a,a+A([0,-.17-.04*(i%2),.03]),.045,.03,0,0xe0d8b8,0)
    for s in(1,-1):e=o+R@A([s*.2,.06,.3]);F.orb(e,.06,0,0xffb020)
    n=0
    for i in range(4):
        for s in(1,-1):
            a=(i-1.5)*.42;d=A((s*math.cos(a),0,-math.sin(a)));q=A((s*.3,.38,.18-i*.17));k=q+d*.3+A((0,.26,0));E=q+d*.62;E[1]=.015;n+=1;F.lay(0x3a1c20,[(cap(q,k,.045,.036),n),(cap(k,E,.034,.01),n),(ell(k,(.045,.045,.045)),n)],.015)
    return F,((-1.05,-.01,-.75),(1.05,1.34,.85))
GENS=dict(
 maelle=dict(ep=.034,hc=0x2a1a12,skin=0xc89070,cloth=0x2f4a2c,metal=0x8a7a58,trim=0x4a3018,head='hair',wp='bow',straps=1,pouch=1,cape=0x263a22),
 corvin=dict(hc=0xb0aca4,skin=0xc09070,cloth=0x8a7a5c,metal=0xb89848,trim=0xa07c38,head='beard',wp='staff',robe=1,orb=0xffd870),
 aubin=dict(skin=0xc8a080,cloth=0x3c3450,metal=0x9a8a60,trim=0x80683c,head='hood',wp='none',robe=1),
 nerine=dict(hc=0xc8a860,skin=0xb0a898,cloth=0x2a6468,metal=0xa0c0b8,trim=0x70a89c,head='hair',wp='none',robe=1),
 paysan=dict(ep=.034,hc=0x3a2a1c,skin=0xb88868,cloth=0x6a5236,metal=0x6a6058,trim=0x3a2a1a,head='beard',wp='none',pouch=1),
 gardien=dict(skin=0x8a8e98,cloth=0x70747e,metal=0x9aa0ac,trim=0x5c6068,head='crown',wp='great',bulk=1.3,armor=1,eye=0x70c8ff,cape=0x606470),
)
if __name__=='__main__':
    only=sys.argv[2:];out={}
    for k,(F,lo,hi,v,t) in D2().items():
        if only and k not in only:continue
        out['d_'+k]=hard(F) if k=='herbe' else build('d_'+k,F,lo,hi,v,t)
    for n,f in GENS.items():
        if only and n not in only:continue
        F,(lo,hi)=K.person(f);out[n]=build(n,F,lo,hi,.0105 if f.get('bulk',1)<1.2 else .012,5200)
    for n,(F,(lo,hi)) in {'loup':loup(),'mimic':mimic()}.items():
        if only and n not in only:continue
        out[n]=build(n,F,lo,hi,.013,4600)
    open(sys.argv[1],'w').write('/* VALMORNE — plein air, personnages sauvés, loup, coffre-monstre (généré par sculpt/nouveaux.py avec Blender) */\nObject.assign(MODELS,{\n'+',\n'.join(f'{k}:{json.dumps(v,separators=(",",":"))}' for k,v in out.items())+'\n});\n')
