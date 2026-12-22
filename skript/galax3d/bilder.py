"""Räknar fram bilderna till 3D-resans övriga stationer (modeller, inga foton): python3 bilder.py <utmapp> <namn ...>
   namn: andromeda triangulum magellan orion plejad galaxer cmb. Vintergatan görs av karta.py."""
import sys,math
import numpy as np
from PIL import Image
UT=sys.argv[1]
def brus(p,q,s,fro):
    G=np.random.default_rng(fro).random((32,32,32),dtype='f4');o=[]
    for a in(p,q,s):
        i=np.floor(a).astype('i4');f=(a-i).astype('f4');o.append((i&31,(i+1)&31,f*f*(3-2*f)))
    (x0,x1,u),(y0,y1,v),(z0,z1,w)=o;L=lambda a,b,t:a+(b-a)*t
    return L(L(L(G[x0,y0,z0],G[x1,y0,z0],u),L(G[x0,y1,z0],G[x1,y1,z0],u),v),L(L(G[x0,y0,z1],G[x1,y0,z1],u),L(G[x0,y1,z1],G[x1,y1,z1],u),v),w)*2-1
def fbm(p,q,s,fro,n=5,as_=False):
    v=0;a=1;t=0
    for i in range(n):
        b=brus(p,q,s,fro+i);v=v+a*((1-2*np.abs(b)) if as_ else b);t+=a;a*=.55;p,q,s=p*2.03+9.1,q*2.03+3.7,s*2.03+5.3
    return v/t
mix=lambda c,k:np.stack([k*q for q in c],-1)
def natet(N,m=1.):
    g=np.linspace(-m,m,N,dtype='f4');X,Y=np.meshgrid(g,g);return X,Y,np.hypot(X,Y)+1e-4,np.arctan2(Y,X)
def rot(n,E,k=1.8,q=88):Image.fromarray((255*np.sqrt(np.clip(E/k,0,1))+.5).astype('u1')).save(f'{UT}/{n}.jpg',quality=q,subsampling=0)
def prickar(E,p,n,smin,smax,farg,st,fro):
    r=np.random.default_rng(fro);N=E.shape[0];p=np.clip(p,0,None).ravel().astype('f8');p/=p.sum()
    for i in r.choice(p.size,n,p=p):
        y,x=divmod(int(i),N);s=(smin+(smax-smin)*r.random()**3)*N/2048;k=int(s*4)+2;y0,y1,x0,x1=max(0,y-k),min(N,y+k+1),max(0,x-k),min(N,x+k+1);yy,xx=np.mgrid[y0:y1,x0:x1]
        E[y0:y1,x0:x1]+=np.exp(-((yy-y)**2+(xx-x)**2)/(2*s*s))[...,None]*np.array(farg)*st*(.4+.8*r.random())
def spiral(namn,N,armar,pit,ring,guld,bla,fro,stoft,flock,bula):
    """tätt lindad skiva (Andromeda) eller flockig (Triangulum)"""
    X,Y,R,T=natet(N,1.08);LR=np.log(R);W=fbm(X*3+7,Y*3+3,X*0+.5,fro,4);W2=fbm(X*10+7,Y*10+3,X*0+.5,fro+10,4);P=math.tan(math.radians(pit))
    PH=armar*(T+LR/P)+W*(.6+flock)+W2*(.4+flock*.6);iv=np.clip((R-.12)/.22,0,1);qx,qy=X+W2*.03,Y+W*.03
    tra=.5*iv*fbm(np.cos(PH/armar)*1.5+40,np.sin(PH/armar)*1.5+40,LR*14+40,fro+20,6)+.7*fbm(qx*13+40,qy*13+40,X*0+.2,fro+30,6);fil=.5*iv*fbm(np.cos(PH/armar)*2.2+40,np.sin(PH/armar)*2.2+40,LR*18+40,fro+40,6,True)+.6*fbm(qx*12+40,qy*12+40,X*0+.7,fro+50,6,True)
    klump=np.clip(.65+1.9*tra,.04,3);strim=np.clip(.35+1.7*fil,0,1.8);arm=np.clip(np.cos(PH)*.5+.5,0,1)**(2.2)*iv;rg=np.exp(-.5*((R-ring)/.10)**2);kant=np.clip((1.04-R)/.25,0,1)
    skiva=np.exp(-R/.30)*kant;E=mix((1.,.82,.60),skiva*(.6+.35*tra)*guld*1.5+bula*np.exp(-R/.05)*.8)
    B=arm*(np.exp(-R/.5)+.8*rg)*klump*kant;E+=mix((.95,.86,.76),B*.5*min(1,bla+.15))+mix((.48,.68,1.),B*(.35+strim)*1.5*bla)
    prickar(E,B*np.clip(tra+.3,0,1),int(6000*(N/2048)),.8,2.4,(.70,.84,1.),.75,fro);prickar(E,B*np.clip(tra+.2,0,1),int(700*(N/2048)),1.6,6,(1.,.22,.40),.6,fro+1)
    D=stoft*(np.clip(np.cos(PH+1.3)*.5+.5,0,1)**3*iv*(.15+1.4*strim)*np.exp(-R/.8)*1.2+rg*np.clip(fil*2.4-.2,0,1.2)*.8+iv*np.clip(fil*2.4-.3,0,1.2)*np.exp(-R/.5)*.7)*kant
    rot(namn,E*kant[...,None]**.3);Image.fromarray((255*np.sqrt(np.clip(D/2,0,1))+.5).astype('u1')).resize((N//2,N//2),Image.LANCZOS).save(f'{UT}/{namn}-stoft.jpg',quality=85)
def magellan():
    N=640
    for n,fro,ax,ay,vr in(('magellan-stora',301,.62,.44,.35),('magellan-lilla',340,.50,.26,-.7)):
        X,Y,R,T=natet(N);x=X*math.cos(vr)+Y*math.sin(vr);y=-X*math.sin(vr)+Y*math.cos(vr);w=fbm(X*3+5,Y*3+5,X*0+.4,fro,5);f=fbm(X*7+w+5,Y*7-w+5,X*0+.8,fro+9,6);d=np.hypot(x/ax,y/ay)+w*.45
        kr=np.exp(-d**2*2.2)*np.clip((1-R)/.3,0,1);bar=np.exp(-((x/(ax*.75))**2*2+((y+.05)/(ay*.28))**2*2))*np.clip((1-R)/.3,0,1);k=np.clip(.55+1.6*f,.05,2.5)
        E=mix((1.,.86,.72),bar*(.6+.4*k)*.75+kr*.16)+mix((.55,.72,1.),kr*k*.42);prickar(E,kr*k,1500,1.6,4.6,(.8,.88,1.),.8,fro);prickar(E,kr*np.clip(f+.1,0,1),60,8,34,(1.,.22,.42),.55,fro+2)
        if n.endswith('stora'):yy,xx=np.mgrid[0:N,0:N];r=np.hypot(xx-N*.30,yy-N*.38);E+=mix((1.,.35,.5),np.exp(-(r/20)**2)*1.2*(.6+k*.4)) # Tarantelnebulosan
        rot(n,E,1.4)
def orion():
    N=1024;X,Y,R,T=natet(N);w=fbm(X*1.8+5,Y*1.8+5,X*0+.3,401,5);w2=fbm(X*1.8+15,Y*1.8+9,X*0+.6,411,5);a,b=X+w*.42,Y+w2*.42
    f=fbm(a*3+5,b*3+5,X*0+.1,421,7);v=fbm(a*4+9,b*4+2,X*0+.9,431,7,True);d=fbm(a*2.6+3,b*2.6+8,X*0+.5,441,7,True);ut=np.clip((1-R)/.45,0,1)**1.5
    c=np.hypot(X+.04,(Y+.02)*1.15);inre=np.exp(-(c/.30)**1.5);yttre=np.exp(-((R+w*.35)/.62)**2.4);veck=np.clip(.25+1.6*v,0,2)**1.4
    E=mix((1.,.26,.44),yttre*veck*np.clip(.6+f,.1,2)*.75)+mix((.62,.30,1.),yttre*np.clip(.2+1.5*f,0,2)*.32)+mix((.25,.80,.85),inre*np.clip(.4+1.4*f,0,2)*.42)+mix((1.,.86,.74),np.exp(-(c/.12)**1.4)*(.5+.6*np.clip(v+.4,0,1.5))*.42)
    # den mörka viken och stoftet som skymmer
    vik=np.exp(-(((X-.30)*.9+(Y+.20)*.5)/.16)**2-(((Y+.20)*.9-(X-.30)*.5)/.42)**2);D=np.clip(d*2.6-.1,0,2)*np.clip(c/.25,0,1)*.9+vik*(1.6+w*1.5)
    E=E*np.exp(-np.stack([D*.9,D*1.3,D*1.7],-1))*ut[...,None];prickar(E,yttre*ut,420,1.4,4,(.85,.9,1.),.9,450)
    rot('orion',E,.62)
def plejad():
    N=768;X,Y,R,T=natet(N);w=fbm(X*2+5,Y*2+5,X*0+.3,501,5);v=fbm((X*.8+Y*.6)*3+w+9,(Y*.8-X*.6)*14+w*3+3,X*0+.2,511,6,True);E=0
    for x,y,s in((-.16,.02,.20),(.10,-.10,.17),(.22,.16,.19),(-.30,-.18,.13),(.0,.24,.13),(.42,-.02,.11),(-.38,.16,.10)):
        d=np.clip(np.hypot(X-x,Y-y)+w*.05,0,9);E=E+np.exp(-(d/s)**1.15)
    rot('plejad',mix((.28,.50,1.),E*np.clip(.35+1.1*v,.05,2)*np.clip((1-R)/.4,0,1)*.75),1.5)
def galaxer():
    """4 x 4 små galaxer: spiraler sedda snett, elliptiska och linsformade. Används för varje ljusprick i hoparna"""
    C=192;A=np.zeros((C*4,C*4,3),'f4');r=np.random.default_rng(9)
    for i in range(16):
        X,Y,_,_=natet(C);v=r.random()*3.14;x=X*math.cos(v)+Y*math.sin(v);y=-X*math.sin(v)+Y*math.cos(v);el=i%16 in(1,4,7,9,12,14);k=r.uniform(.55,.95) if el else r.uniform(.28,.95);y=y/k;R=np.hypot(x,y)+1e-3;T=np.arctan2(y,x);kant=np.clip((.98-np.hypot(X,Y))/.35,0,1)
        if el:E=mix((1.,.80,.58),np.exp(-R/.13)*1.5+np.exp(-R/.34)*.18)
        else:
            f=fbm(x*7+i*3+20,y*7+20,X*0+.3,600+i,5);a=np.clip(np.cos(2*(T+np.log(R)/math.tan(math.radians(r.uniform(14,24))))+f*1.6)*.5+.5,0,1)**2;E=mix((1.,.82,.60),np.exp(-R/.075)*1.5+np.exp(-R/.26)*.24)+mix((.52,.72,1.),a*np.exp(-R/.34)*np.clip(R/.15,0,1)*np.clip(.8+1.6*f,.1,2)*1.05)
            if k<.5:E*=(1-.75*np.exp(-((y-.12)/.10)**2)*np.exp(-(x/.55)**2))[...,None]
        A[i//4*C:i//4*C+C,i%4*C:i%4*C+C]=E*kant[...,None]
    rot('galaxer',A,1.3,90)
def cmb():
    W,H=1536,768;la=np.linspace(-math.pi,math.pi,W,endpoint=False,dtype='f4');be=np.linspace(math.pi/2,-math.pi/2,H,dtype='f4');la,be=np.meshgrid(la,be);x,y,z=np.cos(be)*np.cos(la),np.sin(be),np.cos(be)*np.sin(la)
    v=.55*brus(x*3+8,y*3+8,z*3+8,701)+.8*brus(x*9+12,y*9+12,z*9+12,702)+1.0*brus(x*15+16,y*15+16,z*15+16,705)+.7*brus(x*31+40,y*31+40,z*31+40,703)+.35*brus(x*62+70,y*62+70,z*62+70,704);v=(v-v.mean())/v.std();t=np.clip(v/4.4+.5,0,1)
    P=np.array([(0,.05,.0,.02,.30),(.25,.05,.25,.75,1),(.45,.35,.72,.95,1)]);xp=[0,.2,.38,.5,.62,.8,1.];fr=[(.02,.06,.32),(.05,.25,.75),(.35,.72,.95),(.95,.90,.72),(1.,.66,.20),(.90,.25,.06),(.42,.04,.03)]
    Image.fromarray((255*np.stack([np.interp(t,xp,[f[k] for f in fr]) for k in range(3)],-1)).astype('u1')).save(UT+'/cmb.jpg',quality=85)
G={'andromeda':lambda:spiral('andromeda',1536,2,8.5,.55,1.55,.30,101,1.9,.75,1.6),'triangulum':lambda:spiral('triangulum',1024,2,26,.35,.45,1.05,201,.45,1.1,.15),'magellan':magellan,'orion':orion,'plejad':plejad,'galaxer':galaxer,'cmb':cmb}
for n in sys.argv[2:]:G[n]()
