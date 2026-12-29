from forge import *
# os : 0 corps 1 tête 2 brasD 3 avantD 4 brasG 5 avantG 6 cuisseD 7 tibiaD 8 cuisseG 9 tibiaG 10 cape 11 cape basse
def person(f):
    F=Fig();b=f.get('bulk',1);S,C,M,T=f['skin'],f['cloth'],f['metal'],f['trim'];thin=f.get('thin');robe=f.get('robe');ax=.262*b;lx=.11*b
    both=lambda f_,r,l:[(f_,l),(mir(f_),r)]
    wr=nz
    if thin: # squelette
        P=[(chain([(0,.95,-.03),(0,1.1,-.02),(0,1.25,-.05),(0,1.42,-.05),(0,1.54,-.01)],.034,.028),0)]
        for i in range(6):
            y=1.14+i*.055;k=[.72,.88,.97,1,.94,.75][i];P.append((sub(ring((0,y,0),.165*b*k,.115*k,.0155,-.35),box((0,y-.05,.13),(.02 if i>1 else .07,.12,.06))),0))
        P+=[(cap((0,1.18,.085),(0,1.42,.075),.022,.026),0),(cap((-.2*b,1.455,.02),(.2*b,1.455,.02),.018),0)]
        P+=both(ell((.09*b,1.36,-.1),(.06,.085,.02)),0,0)+[(sub(ell((0,.95,-.01),(.155*b,.085,.1)),ell((0,.98,.05),(.09,.07,.09))),0)]
        F.lay(S,P,.012,pat=lambda p,c:c*(1-.25*np.clip(nz(p,24),0,1))[:,None])
        L=[]
        L+=both(cap((ax,1.44,0),(ax,1.16,0),.026,.022),2,4)+both(ell((ax-.02,1.45,0),(.045,.04,.04)),2,4)+both(ell((ax,1.14,0),(.035,.032,.032)),3,5)+both(cap((ax-.014,1.13,0),(ax-.012,.88,.03),.016),3,5)+both(cap((ax+.016,1.13,0),(ax+.014,.88,.03),.014),3,5)
        L+=both(ell((ax,.845,.035),(.035,.045,.03)),3,5)+both(cap((ax,.83,.05),(ax,.79,.08),.026,.018),3,5)
        L+=both(cap((lx,.9,0),(lx,.51,0),.032,.027),6,8)+both(ell((lx,.49,.01),(.042,.04,.042)),7,9)+both(cap((lx,.47,0),(lx,.09,0),.026,.02),7,9)+both(cap((lx,.05,-.03),(lx,.03,.15),.03,.022),7,9)
        F.lay(S,L,.02)
    else:
        hun=f.get('beast')
        P=[(ell((0,1.31,0),(.185*b,.19,.125*b)),0),(ell((0,1.09,.0),(.145*b,.17,.108*b)),0),(ell((0,.94,-.005),(.16*b,.11,.12*b)),0)]+both(ell((.075*b,1.345,.085*b),(.085*b,.065,.05)),0,0)+[(cap((0,1.44,0),(0,1.58,.01),.056*b**.5,.05*b**.5),0)]
        if robe:P=P[1:3]+P[-1:]
        else:P+=both(ell((.19*b,1.45,-.01),(.095*b,.06,.075)),0,0)
        if f.get('belly'):P+=[(ell((0,1.1,.07),(.24*b,.22,.2)),0)]
        if hun:P+=[(chain([(0,1.0,-.12),(0,1.2,-.14),(0,1.4,-.14)],.03,.035),0)]+[(cap((0,1.02+i*.075,-.13),(0,1.06+i*.075,-.2),.026,.006),0) for i in range(6)]
        L=both(ell((ax-.02,1.43,0),(.075*b,.085,.075*b)),2,4)+both(cap((ax,1.4,0),(ax,1.15,0),.055*b,.044*b),2,4)+both(ell((ax,1.31,.02),(.056*b,.08,.055*b)),2,4)+both(cap((ax,1.14,0),(ax,.88,.03),.05*b,.034*b),3,5)+both(ell((ax,1.07,.005),(.053*b,.08,.05*b)),3,5)
        L+=both(ell((ax,.835,.04),(.036*b,.05,.032*b)),3,5)+both(cap((ax+.004,.80,.05),(ax+.002,.765,.085),.026*b,.02*b),3,5)+both(cap((ax-.03,.84,.06),(ax-.03,.80,.09),.014*b),3,5)
        L+=both(cap((lx,.9,0),(lx,.52,.01),.092*b,.062*b),6,8)+both(cap((lx,.5,.01),(lx,.1,-.01),.06*b,.038*b),7,9)+both(ell((lx,.36,-.03),(.055*b,.12,.055*b)),7,9)+both(cap((lx,.05,-.04),(lx,.035,.15),.042*b**.5,.034*b**.5),7,9)
        def sk(p,c):
            c=c*(1+.12*nz(p,14))[:,None]
            if f.get('spots'):q=np.clip(nz(p,19)*1.5-.3,0,1)[:,None];c=c*(1-q)+c*A([.55,.35,.35])*q
            if f.get('lava'):q=np.clip(1-np.abs(nz(p,17))*9,0,1)[:,None];c=c*(1-q)+A([1.,.38,.05])*q
            return c
        F.lay(S,P+L,.035,pat=sk,disp=(lambda p:.006*nz(p,26)) if hun or f.get('spots') else None)
    # ---- tête ----
    H=f['head'];hy=1.69
    if H in('skull','crown'):
        F.lay(S,[(ell((0,hy+.035,-.012),(.092,.098,.112)),1),(ell((0,hy-.03,.05),(.062,.055,.055)),1),(box((0,hy-.095,.045),(.045,.022,.045),.015),1)]+both(ell((.058,hy-.02,.055),(.028,.018,.035)),1,1),.03,cut=[ell((.038,hy+.008,.1),(.027,.025,.04)),ell((-.038,hy+.008,.1),(.027,.025,.04)),ell((0,hy-.03,.115),(.012,.02,.03)),box((0,hy-.073,.1),(.045,.0055,.04),.002)]+[box((x*.017,hy-.07,.105),(.0035,.02,.03),.001) for x in(-2,-1,0,1,2)])
    else:
        bg=1.12 if H in('bald','horns','bighorns') else 1
        F.lay(S,[(ell((0,hy+.02,-.01),(.086*bg,.105,.102*bg)),1),(ell((0,hy-.05,.035),(.06*bg,.062,.066*bg)),1),(cap((0,hy+.015,.095*bg),(0,hy-.025,.118*bg),.012,.018),1),(box((0,hy+.034,.085*bg),(.062,.013,.022),.011),1)]+both(ell((.088*bg,hy,-.005),(.014,.034,.022)),1,1)+(both(cap((.085,hy+.01,-.01),(.19,hy+.07,-.05),.02,.004),1,1) if H in('horns','bighorns') or f.get('beast') else []),.03,cut=[ell((.034*bg,hy+.006,.108*bg),(.022,.014,.026)),ell((-.034*bg,hy+.006,.108*bg),(.022,.014,.026))]+([ell((0,hy-.068,.1*bg),(.036,.018,.04))] if f.get('jaw') else []))
        if f.get('jaw'):
            for i in range(-2,3):
                F.blade((i*.014,hy-.05,.098*bg),(i*.014,hy-.078,.104*bg),.006,.005,1,0xe0d8b8,0);F.blade((i*.014+.007,hy-.09,.09*bg),(i*.014+.007,hy-.062,.1*bg),.005,.005,1,0xd8d0b0,0)
    ez=.086 if H in('skull','crown') else .096*(1.12 if H in('bald','horns','bighorns') else 1)
    for s in(1,-1):F.orb((s*.036,hy+.007,ez),.0135,1,f.get('eye',0x302018),1 if f.get('eye') else 0)
    fold=lambda a,n:lambda p:a*np.sin(np.arctan2(p[:,0],p[:,2])*n+p[:,1]*9)
    if H=='hood':
        F.lay(C,[(sub(ell((0,hy+.03,-.02),(.128,.155,.145)),ell((0,hy-.005,.1),(.082,.115,.12)),ell((0,hy+.0,-.0),(.1,.125,.115))),1),(cap((0,hy+.13,-.09),(0,hy+.09,-.2),.055,.012),1),(sub(ell((0,1.52,-.01),(.19*b,.085,.15)),ell((0,1.6,.03),(.09,.12,.1))),0)],.05,dye=1,disp=lambda p:.004*np.sin(p[:,0]*60+p[:,1]*30))
        F.lay(T,[(sub(infl(ell((0,hy+.03,-.02),(.128,.155,.145)),.007),ell((0,hy-.005,.11),(.088,.122,.12)),box((0,hy,-.115),(.3,.4,.17))),1)],.01,dye=1)
    if f.get('mask'):F.lay(f['mask'],[(infl(ell((0,hy-.055,.03),(.068,.055,.075)),.008),1),(ring((0,1.555,0),.085,.085,.03),1)],.03,dye=1,disp=lambda p:.004*np.sin(p[:,1]*150))
    if H=='wrap':F.lay(C,[(clipy(infl(ell((0,hy+.02,-.01),(.09,.108,.105)),.02),hy+.035),1),(sub(infl(ell((0,hy-.05,.03),(.066,.062,.07)),.012),box((0,hy+.02,.1),(.1,.022,.1))),1),(ring((0,1.56,0),.1,.09,.036),1),(cap((.06,hy+.02,-.1),(.1,hy-.2,-.15),.026,.012),1)],.03,disp=lambda p:.006*np.sin(p[:,1]*120+p[:,0]*40))
    if H=='hair':F.lay(f.get('hc',0x7a2c16),[(sub(infl(ell((0,hy+.03,-.02),(.095,.11,.115)),.012),ell((0,hy-.02,.1),(.075,.1,.085))),1),(chain([(0,hy+.02,-.12),(.02,hy-.12,-.15),(0,hy-.28,-.16),(.02,hy-.38,-.14)],.055,.018),1)],.04,disp=lambda p:.005*np.sin(p[:,0]*170+p[:,1]*40))
    if H=='beard':F.lay(f.get('hc',0x8a4418),[(ell((0,hy-.12,.07),(.075,.12,.05)),1),(cap((0,hy-.16,.08),(0,hy-.28,.09),.05,.012),1),(sub(infl(ell((0,hy+.03,-.02),(.095,.108,.112)),.01),ell((0,hy-.02,.1),(.08,.1,.08))),1)],.04,disp=lambda p:.005*np.sin(p[:,0]*150+p[:,1]*20))
    if H=='crown':
        F.lay(M,[(ring((0,hy+.075,-.01),.103,.12,.015,ty=.028),1)],.005,metal=1)
        for i in range(9):
            a=i*.698;q=A((math.sin(a)*.105,hy+.09,math.cos(a)*.122-.01));F.blade(q,q+A((math.sin(a)*.03,.13 if i%2==0 else .08,math.cos(a)*.03)),.018,.01,1,M,1)
        F.orb((0,hy+.08,.128),.02,1,0x40ff90)
    if H=='mitre':
        F.lay(M,[(sub(cap((0,hy+.06,-.01),(0,hy+.42,-.05),.115,.02),box((0,hy-.05,.0),(.3,.09,.3))),1),(ring((0,hy+.06,-.005),.115,.12,.016,ty=.03),1)],.02,metal=.9);F.orb((0,hy+.16,.1),.026,1,0x70f0ff);F.lay(C,[(sub(ell((0,hy-.02,-.05),(.13,.19,.12)),ell((0,hy-.02,.08),(.085,.16,.13))),1)],.03)
    if H in('horns','bighorns'):
        q=1 if H=='horns' else 1.9;F.lay(0x2c2018,both(chain([(.06,hy+.08,.02),(.06+.07*q,hy+.12+.02*q,.0),(.06+.12*q,hy+.12+.09*q,.02),(.06+.11*q,hy+.12+.19*q,.07*q),(.06+.07*q,hy+.13+.25*q,.11*q)],.034*q**.6,.005),1,1),.01,disp=lambda p:.003*np.sin(p[:,1]*160))
    # ---- vêtements ----
    if robe:
        gh=f.get('ghost');yb=.12 if gh else .03
        sk=lambda p:[(0,np.clip((p[:,1]-.45)/.4,0,1)),(8,np.clip((.85-p[:,1])/.5,0,1)*np.clip(.5+p[:,0]*4,0,1)),(6,np.clip((.85-p[:,1])/.5,0,1)*np.clip(.5-p[:,0]*4,0,1))]
        F.lay(C,[(infl(ell((0,1.3,0),(.185*b,.2,.13*b)),.022),0),(infl(ell((0,1.08,0),(.15*b,.17,.11*b)),.02),0),(cone(1.02,yb,.15*b,.33*b,.86,.016 if not gh else .03,9,.016),sk)],.035,dye=1)
        F.lay(C,both(infl(cap((ax,1.44,0),(ax,1.14,0),.062*b,.058*b),.03),2,4)+both(cone(1.14,.86,.055*b,.105*b,1,.008,5,.012,cx=ax,cz=.015),3,5),.03,dye=1)
        F.lay(T,[(lambda p,g=cone(1.02,yb,.15*b,.33*b,.86,.016,9,.02):np.maximum(g(p),np.abs(p[:,0])-.045),sk),(ring((0,1.02,0),.165*b,.135*b,.022,ty=.035),0),(infl(clipy(ell((0,1.46,0),(.2*b,.09,.145)),1.4),.02),0)],.01,metal=.55,cut=[ell((0,1.62,.02),(.1,.13,.1))])
    else:
        if f.get('naked'):F.lay(C,[(cone(1.0,.66,.155*b,.19*b,.85,.014,7,.014),lambda p:[(0,np.clip((p[:,1]-.7)/.25,0,1)),(8,np.clip((.9-p[:,1])/.3,0,1)*(p[:,0]>0)),(6,np.clip((.9-p[:,1])/.3,0,1)*(p[:,0]<=0))]),(ring((0,1.0,0),.165*b,.13*b,.02),0)],.02,disp=lambda p:.004*nz(p,40))
        else:
            tb=.13 if thin else .185
            F.lay(C,[(infl(ell((0,1.3,0),(.185*b,.19,.125*b)),.016+f.get('ep',0)),0),(infl(ell((0,1.08,0),(.148*b,.17,.11*b)),.016),0)] if not thin else [(cone(1.02,.62,.15*b,.18*b,.8,.016,7,.012),0)],.03,dye=1,disp=fold(.003,11))
            if not thin:F.lay(C,[(cone(1.02,.60,.15*b,.215*b,.86,.013,8,.013),lambda p:[(0,np.clip((p[:,1]-.68)/.28,0,1)),(8,np.clip((.92-p[:,1])/.35,0,1)*np.clip(.5+p[:,0]*6,0,1)),(6,np.clip((.92-p[:,1])/.35,0,1)*np.clip(.5-p[:,0]*6,0,1))])],.02,dye=1,cut=[box((0,.55,.2),(.035,.22,.2))])
            F.lay(T,[(ring((0,1.015,0),.168*b,.135*b,.018,ty=.034),0)],.01);F.lay(M,[(box((0,1.015,.142*b),(.034,.03,.012),.006),0)],.005,metal=1)
        if f.get('armor'): # plastron, spallières, brassards, jambières
            ch=clipy(infl(ell((0,1.31,0),(.185*b,.19,.125*b)),.032),1.17,1.47)
            F.lay(M,[(ch,0),(cap((0,1.19,.13*b),(0,1.43,.135*b),.022,.03),0)],.03,metal=1,cut=[ell((0,1.56,.03),(.12,.13,.13))]+[box((s*.27*b,1.36,0),(.085,.12,.2)) for s in(1,-1)])
            F.lay(M,both(clipy(ell((ax-.005,1.45,0),(.105*b,.075,.1*b)),1.43),2,4)+both(clipy(ell((ax+.012,1.40,0),(.098*b,.07,.092*b)),1.385),2,4)+both(clipy(ell((ax+.018,1.355,0),(.088*b,.065,.084*b)),1.34),2,4),.004,metal=1)
            F.lay(T,both(ring((ax-.002,1.432,0),.1*b,.095*b,.01),2,4),.004,metal=.8)
            F.lay(M,both(clipy(infl(cap((ax,1.14,0),(ax,.88,.03),.052*b,.038*b),.016),.915,1.11),3,5)+both(ell((ax,1.14,-.02),(.05*b,.05,.05*b)),3,5),.015,metal=1)
            F.lay(M,both(clipy(infl(cap((lx,.5,.01),(lx,.1,-.01),.06*b,.04*b),.016),.14,.45),7,9)+both(ell((lx,.5,.045),(.052*b,.062,.04)),7,9),.015,metal=1)
        F.lay(T,both(clipy(infl(cap((lx,.5,.01),(lx,.08,-.01),.058*b,.042*b),.012),0,.34 if not f.get('armor') else .16),7,9)+both(infl(cap((lx,.05,-.04),(lx,.035,.15),.042,.034),.01),7,9),.02) if not f.get('naked') else None
        if f.get('straps'):F.lay(T,[(lambda p,g=infl(ell((0,1.3,0),(.185*b,.19,.125*b)),.03):np.maximum(g(p),np.abs(p[:,0]*.78+(p[:,1]-1.28)*.62)-.02),0),(lambda p,g=infl(ell((0,1.3,0),(.185*b,.19,.125*b)),.028):np.maximum(g(p),np.abs(-p[:,0]*.78+(p[:,1]-1.28)*.62)-.016),0)],.004)
        if f.get('pouch'):F.lay(T,[(box((.15*b,.95,.06),(.03,.045,.035),.015),0),(box((-.155*b,.95,.05),(.026,.04,.032),.015),0)],.01)
    if f.get('stitch'):
        F.lay(0x2a1410,[(chain([(.14,1.36,.16),(.02,1.2,.25),(-.12,1.05,.25)],.01,.01),0)]+[(cap((.1-i*.045+.03,1.33-i*.052+.02,.19+.012*min(i,3)),(.1-i*.045-.03,1.33-i*.052-.02,.19+.012*min(i,3)),.0095),0) for i in range(5)],.006)
    if f.get('bands'):
        F.L[0]['d']=lambda p:.009*np.sign(np.sin(p[:,1]*78+np.sin(p[:,0]*9+p[:,2]*7)*2.2))*.6;F.L[0]['pat']=lambda p,c:c*(.72+.28*np.sign(np.sin(p[:,1]*78+np.sin(p[:,0]*9+p[:,2]*7)*2.2)))[:,None]
    if f.get('spikes'):
        for i in range(6):
            y=1.0+i*.09;F.blade((0,y,-.13*b),(0,y+.07,-.13*b-.2+abs(i-3)*.025),.035,.03,0,0x1c1216,.6)
        for s in(1,-1):
            for i in range(3):F.blade((s*(ax-.04+i*.045),1.48-i*.02,0),(s*(ax-.02+i*.09),1.66-i*.05,-.03),.028,.028,4 if s>0 else 2,0x1c1216,.6)
    if f.get('cape') is not None:
        def cp(p):
            t=np.clip((1.5-p[:,1])/1.25,0,1);w=(.2+.16*t)*b;z=-.155*b-.07*t-.05*t*t+.022*t*np.sin(p[:,0]*24)+.05*np.abs(p[:,0])*(1-t)*2;ed=.05*np.abs(np.sin(p[:,0]*21))
            return np.maximum(np.maximum(np.abs(p[:,2]-z)*.75-.011,np.abs(p[:,0])-w),np.maximum(p[:,1]-1.5,.27+ed-p[:,1]))
        F.lay(f['cape'],[(cp,lambda p:[(0,np.clip((p[:,1]-1.38)/.12,0,1)),(10,np.clip(1-np.abs(p[:,1]-1.1)/.4,0,1)),(11,np.clip((.98-p[:,1])/.4,0,1))])],.01,dye=1,pat=lambda p,c:c*(1-.45*np.clip((.55-p[:,1])/.3,0,1))[:,None])
        F.lay(M,both(ell((.15*b,1.49,.03),(.035,.035,.03)),0,0),.01,metal=1)
    # ---- armes (main droite = os 3, à -x) ----
    w=f.get('wp');hx=-ax;hz=.075;hy2=.79
    if w=='claw':
        for s,bn in((1,5),(-1,3)):
            if not f.get('beast'):F.lay(M,[(box((s*ax,.85,.055),(.045*b,.04,.028),.01),bn)],.01,metal=1)
            for i in(-1,0,1):
                L=.17 if f.get('beast') else .36;F.blade((s*ax+i*.027,.80,.085),(s*ax+i*.036,.76 if f.get('beast') else .72,.085+L),.011,.007,bn,0x2c261c if f.get('beast') else 0xc4d0e0,0 if f.get('beast') else 1,up=(0,1,0))
    if w in('sword','great'):
        L=.62 if w=='sword' else 1.15;wd=.03 if w=='sword' else .062;col=0xff7a28 if f.get('lava') else 0x9a9a94 if w=='sword' else 0xb4bccb
        F.lay(M,[(cap((hx-.1*(1+(w=='great'))*.8,hy2,hz+.1),(hx+.1*(1+(w=='great'))*.8,hy2,hz+.1),.018),3),(cap((hx,hy2,hz-.13),(hx,hy2,hz+.09),.017),3),(ell((hx,hy2,hz-.15),(.028,.028,.028)),3)],.01,metal=1);F.blade((hx,hy2,hz+.1),(hx,hy2,hz+.1+L),wd,.012,3,col,1 if not f.get('lava') else 0,.9 if f.get('lava') else 0)
    if w=='axe':
        F.lay(0x4a2e18,[(cap((hx,hy2,hz-.2),(hx,hy2,hz+.52),.019),3)],.01)
        F.tri([(hx+.012,hy2+.02,hz+.36),(hx+.012,hy2+.02,hz+.5),(hx,hy2+.21,hz+.56),(hx,hy2+.24,hz+.42),(hx,hy2+.2,hz+.29),(hx-.012,hy2+.02,hz+.36),(hx-.012,hy2+.02,hz+.5)],[[0,1,2],[0,2,3],[0,3,4],[5,6,2],[5,2,3],[5,3,4],[0,5,4],[1,6,2]],3,0xa8aaa8,1)
    if w=='maul':F.lay(0x4a2e18,[(cap((hx,hy2,hz-.25),(hx,hy2,hz+.6),.024),3)],.01);F.lay(0x4c4c56,[(box((hx,hy2,hz+.66),(.095,.14,.095),.02),3)],.01,metal=.8);F.lay(M,[(box((hx,hy2+s*.12,hz+.66),(.105,.018,.105),.008),3) for s in(1,-1)],.004,metal=1)
    if w=='staff':
        F.lay(0x3c2818,[(chain([(hx,.12,hz),(hx+.01,.8,hz),(hx-.01,1.35,hz+.01),(hx+.02,1.62,hz)],.017,.02),3)],.01);F.lay(M,[(chain([(hx+.02,1.6,hz),(hx+.1,1.68,hz),(hx+.1,1.82,hz),(hx+.03,1.9,hz)],.016,.007),3),(chain([(hx+.02,1.6,hz),(hx-.07,1.68,hz),(hx-.08,1.82,hz),(hx-.02,1.9,hz)],.016,.007),3)],.01,metal=1);F.orb((hx+.01,1.75,hz),.055,3,f.get('orb',0xffffff))
    if w=='bow':F.lay(0x5c3a1c,[(chain([(ax,.79+math.sin(a)*.5,hz+.12-(1-math.cos(a))*.42) for a in np.linspace(-1.25,1.25,11)],.017,.017),5)],.01);F.blade((ax,.32,hz-.17),(ax,1.27,hz-.17),.004,.004,5,0xd8d0b8,0)
    xm=ax+.2 if not f.get('spikes') else ax+.28;zf=1.45 if w=='great' else .95 if w in('sword','maul','axe') else .55
    zf=min(zf,.85) if w not in('great',) else .5
    return F,((-xm-.05,-.02,-.45 if f.get('cape') is not None else -.34),(xm+.05,2.32 if H in('mitre','bighorns') else 2.02 if w=='staff' or H in('crown','horns') else 1.93,.86 if w in('maul','axe') else .34))
def spider(c1,c2,mark,q):
    F=Fig();sg=[(s,i) for i in range(4) for s in(1,-1)]
    pat=lambda p,c:c*(1-np.clip(nz(p,15),0,.6))[:,None]+hexc(mark)[None]*(np.clip(np.sin(p[:,2]*26)*np.cos(p[:,0]*14)-.45,0,1)*(p[:,1]>.45))[:,None]*1.3
    F.lay(c1,[(ell((0,.5,-.43),(.33,.29,.42)),0),(ell((0,.42,-.82),(.07,.06,.08)),0)],.08,pat=pat,disp=lambda p:.012*nz(p,34)+.004*np.sin(p[:,2]*120))
    F.lay(c2,[(ell((0,.4,.12),(.2,.14,.25)),0),(ell((0,.42,.3),(.13,.11,.11)),0),(cap((0,.42,-.08),(0,.42,.0),.08,.1),0)],.06,disp=lambda p:.006*nz(p,40))
    F.lay(c2,[(chain([(s*.06,.38,.36),(s*.09,.3,.46),(s*.06,.18,.47)],.045,.028),0) for s in(1,-1)]+[(chain([(s*.11,.38,.32),(s*.2,.36,.5),(s*.17,.2,.62)],.03,.016),0) for s in(1,-1)],.02)
    for s in(1,-1):F.blade((s*.06,.2,.47),(s*.035,.03,.42),.024,.02,0,0x1a1008,.4)
    for x,y,r in((.045,.47,.028),(.1,.47,.02),(.075,.52,.017),(.03,.53,.016)):
        for s in(1,-1):F.orb((s*x,y,.385-abs(x)*.25),r,0,0xc850ff if q else 0xff3820)
    for n,(s,i) in enumerate(sg):
        a=(i-1.5)*.42;d=A((s*math.cos(a),0,-math.sin(a)*1.0));o=A((s*.12,.4,.18-i*.17));K=o+d*.36+A((0,.34,0));T=o+d*.72+A((0,.0,0));E=o+d*.98;E[1]=.015
        F.lay(c2,[(cap(o,K,.036,.03),n+1),(cap(K,T,.03,.022),n+1),(cap(T,E,.021,.007),n+1),(ell(K,(.04,.04,.04)),n+1)],.015,pat=lambda p,c:c*(1+.5*np.sin(p[:,1]*50))[:,None])
    if q:
        for i in range(11):x=math.sin(i*2.1)*.2;z=-.25-i*.045;F.blade((x,.72,z),(x*1.7,1.0+.05*math.sin(i),z-.1),.028,.028,0,0xd8c8a0,0)
        F.lay(0xb08848,[(ring((0,.5,.22),.13,.13,.018),0)],.01,metal=1)
        for i in range(5):a=(i-2)*.5;F.blade((math.sin(a)*.12,.5,.24),(math.sin(a)*.2,.78-abs(i-2)*.05,.22),.018,.014,0,0xc8a058,1)
    return F,((-1.16,-.01,-1.0),(1.16,1.08 if q else .86,.72))
def beetle(c1,c2,q,gl):
    F=Fig();gr=lambda p:np.where(np.abs(p[:,0])<.012,.014,0)+.006*np.sin(np.abs(p[:,0])*75)*(p[:,1]>.45)
    F.lay(c1,[(clipy(ell((0,.38,-.22),(.38,.36,.56)),.3),0)],.03,metal=.75,disp=gr,pat=(lambda p,c:c+hexc(gl)[None]*(np.clip(1-np.abs(np.sin(np.abs(p[:,0])*37+p[:,2]*3)*1)*6,0,1)*(p[:,1]>.5)*.5)[:,None]))
    F.lay(c2,[(ell((0,.32,-.2),(.33,.16,.5)),0),(ell((0,.38,.34),(.26,.2,.18)),0),(ell((0,.34,.54),(.16,.13,.13)),0)],.05,metal=.4,disp=lambda p:.006*nz(p,30))
    for s in(1,-1):F.lay(c2,[(chain([(s*.1,.3,.62),(s*.2,.3,.76),(s*.17,.3,.92),(s*.05,.3,1.0)],.04,.01),0)],.02,metal=.6);F.orb((s*.11,.41,.62),.035,0,gl)
    if q:
        F.lay(c1,[(chain([(0,.5,.45),(0,.72,.62),(0,.95,.66),(0,1.1,.58)],.075,.012),0)],.02,metal=.7)
        for s in(1,-1):
            for i in range(4):F.blade((s*.27,.55,.15-i*.2),(s*.52,.92-i*.05,.05-i*.22),.05,.05,0,0xd0b890,0)
    n=0
    for i in range(3):
        for s in(1,-1):
            a=(i-1)*.42;d=A((s*math.cos(a),0,-math.sin(a)));o=A((s*.2,.32,.18-i*.17));K=o+d*.3+A((0,.16,0));E=o+d*.62;E[1]=.02;n+=1
            F.lay(c2,[(cap(o,K,.05,.042),n),(cap(K,E,.042,.012),n)],.015,metal=.5);F.blade(K,K+d*.02+A((0,.1,0)),.02,.02,n,c1,.5)
    return F,((-.95,-.01,-.82),(.95,1.14 if q else .8,1.04))
FORMS=dict(
 heros=dict(skin=0xc08a68,cloth=0x23222c,metal=0x6c7488,trim=0x4a1c18,head='hood',mask=0x6e1a16,wp='claw',cape=0x5a1412,armor=1,straps=1,pouch=1),
 os=dict(skin=0xcfc3a0,cloth=0x4a3a2a,metal=0x7a6a55,trim=0x3a2a1a,head='skull',wp='sword',thin=1,eye=0xff5020),
 osarc=dict(skin=0xc4b896,cloth=0x36402e,metal=0x6a5a45,trim=0x2a3020,head='skull',wp='bow',thin=1,eye=0xffb020),
 goule=dict(skin=0x74825e,cloth=0x3c2c26,metal=0x8a8a70,trim=0x3a2a22,head='bald',wp='claw',beast=1,jaw=1,spots=1,naked=1,eye=0xffe060),
 colosse=dict(skin=0x9c7664,cloth=0x4c3428,metal=0x5c5c64,trim=0x2c1c14,head='bald',wp='maul',bulk=1.5,belly=1,stitch=1,spots=1,jaw=1,naked=1,eye=0xff3020),
 mage=dict(skin=0xa89880,cloth=0x5c1a20,metal=0xb08840,trim=0xa07c38,head='hood',wp='staff',robe=1,eye=0xff8030,orb=0xff7020),
 mageb=dict(skin=0x7a9c94,cloth=0x184452,metal=0x70a8a8,trim=0x5c9c9c,head='hood',wp='staff',robe=1,eye=0x60e0ff,orb=0x60d0ff),
 magef=dict(skin=0x7a4030,cloth=0x281616,metal=0xc06020,trim=0xa84c18,head='horns',wp='staff',robe=1,eye=0xffa030,orb=0xff6010),
 pillard=dict(skin=0x8a5a3c,cloth=0xa08054,metal=0x9c8c60,trim=0x6a2c1c,head='wrap',wp='axe',straps=1,pouch=1,eye=0xfff0c0),
 momie=dict(skin=0xb8a47c,cloth=0x8c7a54,metal=0x8a7a50,trim=0x7a6a48,head='bald',wp='none',bulk=1.1,bands=1,naked=1,eye=0x80ff60),
 noye=dict(skin=0x5c8a84,cloth=0x243634,metal=0x5c6c60,trim=0x203028,head='bald',wp='sword',jaw=1,spots=1,armor=1,eye=0x80ffff),
 spectre=dict(skin=0xa8d8e8,cloth=0x88b8d0,metal=0xc0e8ff,trim=0x88c0e0,head='hood',wp='none',robe=1,ghost=1,eye=0xffffff),
 cornu=dict(skin=0xa83c28,cloth=0x3a1c14,metal=0x5a4a44,trim=0x2a1008,head='horns',wp='claw',beast=1,jaw=1,naked=1,eye=0xffe040),
 maitre=dict(skin=0x6a3a2c,cloth=0x2c2020,metal=0x7a5a44,trim=0x7c3410,head='horns',wp='maul',bulk=1.35,jaw=1,armor=1,eye=0xff8020),
 roi=dict(skin=0xd8d0b8,cloth=0x3a2038,metal=0xa08848,trim=0xa88444,head='crown',wp='great',thin=1,bulk=1.25,cape=0x401828,armor=1,eye=0x60ff90),
 hiero=dict(skin=0x7ab0a8,cloth=0x143c4a,metal=0xb89c58,trim=0xb89c58,head='mitre',wp='staff',robe=1,cape=0x0c2c34,eye=0x80f0ff,orb=0x80e0ff),
 azgaroth=dict(skin=0x7a2a1c,cloth=0x2a1410,metal=0x34303a,trim=0x5a2010,head='bighorns',wp='great',bulk=1.5,cape=0x2a0a06,eye=0xffd040,lava=1,armor=1,spikes=1,jaw=1),
 odile=dict(skin=0xd0a080,cloth=0x35506a,metal=0xb0a070,trim=0xa88c50,head='hair',wp='none',robe=1),
 brann=dict(skin=0xb88060,cloth=0x5a3a20,metal=0x707078,trim=0x3a2414,head='beard',wp='maul',bulk=1.25,straps=1,pouch=1),
 garde=dict(skin=0xb88a68,cloth=0x2c3c5c,metal=0x8c96a8,trim=0x2a2018,head='wrap',wp='great',bulk=1.08,cape=0x243454,armor=1),
)
BIG={'heros':9000,'roi':9000,'hiero':9000,'azgaroth':10000,'reine':8000,'enfoui':8000}
if __name__=='__main__':
    only=sys.argv[2:];out={}
    for n,f in FORMS.items():
        if only and n not in only:continue
        F,(lo,hi)=person(f);b=f.get('bulk',1);out[n]=build(n,F,lo,hi,.0105 if b<1.2 else .012,BIG.get(n,5200))
    for n in('heros','roi','azgaroth','garde'): # capes seules, pour les corps venus de Tripo
        if only and 'cape_'+n not in only:continue
        F,(lo,hi)=person({**FORMS[n],**({'bulk':.74} if n=='heros' else {})});F.L=[l for l in F.L if getattr(l['p'][0][0],'__name__','')=='cp'];F.hard=[];out['cape_'+n]=build('cape_'+n,F,lo,hi,.012,1400)
    B={'araignee':spider(0x5a2a20,0x3a1c18,0xc87030,0),'araigneev':spider(0x3c5a28,0x26361a,0xb0d040,0),'reine':spider(0x4a2050,0x2a1430,0xd050c0,1),'scarabee':beetle(0x2c4a78,0x1a2030,0,0x60b0ff),'enfoui':beetle(0x5a4a40,0x2c2428,1,0x80e0ff)}
    for n,(F,(lo,hi)) in B.items():
        if only and n not in only:continue
        out[n]=build(n,F,lo,hi,.017,BIG.get(n,4200))
    open(sys.argv[1],'w').write('/* VALMORNE — créatures sculptées (généré par sculpt/creatures.py avec Blender) : position u16x3, normale i8x3, couleur u8x3, métal/lueur/teinture u8x3, os u8x2, poids u8, faces u16x3 */\nconst MODELS={\n'+',\n'.join(f'{k}:{json.dumps(v,separators=(",",":"))}' for k,v in out.items())+'\n};\n')
