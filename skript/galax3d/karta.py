"""Räknar fram kartan över Vintergatan sedd uppifrån (en modell, inget foto): python3 karta.py <utmapp> [storlek]
   vintergatan.jpg = ljuset (stjärnor, gas, rosa stjärnfabriker), vintergatan-stoft.jpg = stoftet som skymmer.
   Kartan går från -1,08 till 1,08 galaxradier (radie = 15,3 kpc = 50 000 ljusår). Solen ligger på +x, 8,15 kpc från mitten.
   Armarnas lägen vid solen efter Reid m.fl. 2019 (avrundade): Norma, Scutum-Centaurus, Sagittarius, Orion (den lilla armen vi bor i), Perseus."""
import sys,math
import numpy as np
from PIL import Image
UT=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 2048
rnd=np.random.default_rng(7);g=np.linspace(-1.08,1.08,N,dtype='f4');X,Y=np.meshgrid(g,g);R=np.hypot(X,Y)+1e-4;T=np.arctan2(Y,X);LR=np.log(R)
def brus(p,q,s,fro):
    """mjukt 3D-brus, -1..1"""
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
PIT=math.tan(math.radians(12.2));KPC=1/15.3
# spiralkoordinater: PH är konstant längs en arm, så bruset dras ut längs armarna
W1=fbm(X*3+7,Y*3+3,X*0+.5,11,4);W2=fbm(X*9+7,Y*9+3,X*0+.5,21,4)
PH=T+LR/PIT+W1*.42+W2*.26+fbm(X*22+7,Y*22+3,X*0+.5,25,4)*.12
C,S=np.cos(PH),np.sin(PH);qx,qy=X+W2*.030,Y+fbm(X*9+17,Y*9+13,X*0+.5,27,4)*.030;iv=np.clip((R-.16)/.22,0,1);tra=.55*iv*fbm(C*1.3+40,S*1.3+40,LR*13+40,31,6)+(1.1-.5*iv)*fbm(qx*13+40,qy*13+40,X*0+.2,33,6)
fil=.5*iv*fbm(C*2.1+40,S*2.1+40,LR*17+40,41,6,True)+(.95-.45*iv)*fbm(qx*11+40,qy*11+40,X*0+.7,45,6,True);floc=fbm(X*34+50,Y*34+50,X*0+.3,51,4)
def arm(r0,bredd,ljus,r1,r2,t1=None,t2=None):
    """arm som korsar linjen mot solen vid r0 kpc. Ger (styrka, avstånd tvärs armen i bredder, + = utåt)"""
    ph0=math.log(r0*KPC)/PIT;d=(PH-ph0+math.pi)%(2*math.pi)-math.pi;tv=d*PIT/math.sqrt(1+PIT*PIT)*R  # avstånd vinkelrätt mot armen
    b=bredd*(.55+R*1.0);u=tv/b;m=np.clip((R-r1)/.07,0,1)*np.clip((r2-R)/.16,0,1)
    if t1 is not None:
        m=m*np.clip((T-t1)/.35,0,1)*np.clip((t2-T)/.35,0,1)
    return ljus*m,u
A=[arm(5.0,.036,1.0,.25,1.0),arm(10.0,.037,1.0,.25,1.02),arm(6.7,.030,.62,.27,.95),arm(4.0,.030,.60,.25,.98),arm(8.3,.021,.52,.40,.66,-1.0,.95)]
ARM=0;STO=0;BLA=0
for m,u in A:
    bred=np.exp(-.5*(u/1.5)**2);kant=np.exp(-.5*((u-.25)/.75)**2);ARM=ARM+m*bred;BLA=BLA+m*kant;STO=STO+m*(np.exp(-.5*((u+.95)/.36)**2)+.35*np.exp(-.5*((u-.75)/.28)**2))
SKIVA=np.exp(-R/.27)*np.clip((1.03-R)/.35,0,1)**1.3
klump=np.clip(.62+1.9*tra+.5*floc,.04,3);strim=np.clip(.35+1.7*fil,0,1.8)
# staven: 27 grader från linjen mot solen, halva längden 5 kpc
a=math.radians(-27);bx=X*math.cos(a)+Y*math.sin(a);by=-X*math.sin(a)+Y*math.cos(a)
STAV=np.exp(-((np.abs(bx)/.27)**3.2+(np.abs(by)/.062)**1.9));KNOPP=np.exp(-.5*((np.abs(bx)-.285)**2/.028**2+by**2/.05**2))
mix=lambda c,k:np.stack([k*q for q in c],-1)
E=mix((1.0,.82,.60),SKIVA*(.55+.45*np.exp(-R/.2))*1.2*(.50+.42*tra))+mix((1.0,.78,.50),STAV*.95+KNOPP*.22)
prof=np.exp(-R/.52)*1.05
E+=mix((.95,.88,.84),ARM*prof*klump*.55)+mix((1.0,.95,.90),np.clip(BLA,0,1.3)**3*prof*np.clip(klump-.8,0,2)*.9)+mix((.50,.69,1.0),BLA*prof*klump*(.35+strim)*1.75)
# unga stjärnhopar och rosa stjärnfabriker längs armarna
p=(BLA*np.clip(R/.3,0,1)*np.exp(-R/.6)*np.clip(tra+.35,0,1)).ravel().astype('f8');p/=p.sum()
def prick(n,smin,smax,farg,st):
    global E
    for i in rnd.choice(p.size,n,p=p):
        y,x=divmod(int(i),N);s=(smin+(smax-smin)*rnd.random()**3)*N/2048;k=int(s*4)+2;y0,y1,x0,x1=max(0,y-k),min(N,y+k+1),max(0,x-k),min(N,x+k+1);yy,xx=np.mgrid[y0:y1,x0:x1];d=(yy-y)**2+(xx-x)**2
        E[y0:y1,x0:x1]+=np.exp(-d/(2*s*s))[...,None]*np.array(farg)*st*(.4+.8*rnd.random())
prick(9000,.7,2.2,(.70,.84,1.0),.75);prick(1000,1.4,6.0,(1.0,.22,.40),.62);prick(260,1.0,2.4,(1.,.75,.8),.8)
inr=np.exp(-R/.40)*np.clip((R-.05)/.16,0,1)
D=STO*(.10+1.5*strim)*np.exp(-R/.75)*1.25+inr*np.clip(fil*2.6-.25,0,1.3)*.9+np.clip(ARM,0,1)*np.exp(-R/.7)*np.clip(fil*2.4-.35,0,1)*.7+.10*np.exp(-R/.5)
# stoftstråk längs stavens framkant
D+=np.exp(-.5*((by-np.sign(bx)*.030+W2*.03)/.009)**2)*np.clip((.29-np.abs(bx))/.05,0,1)*np.clip((np.abs(bx)-.03)/.05,0,1)*.9*strim
D=np.clip(D*(1-STAV*.35),0,2)
kant=np.clip((1.05-R)/.10,0,1);E=np.clip(E*kant[...,None],0,4);D*=kant
Image.fromarray((255*np.sqrt(np.clip(E/1.8,0,1))+.5).astype('u1')).save(UT+'/vintergatan.jpg',quality=90,subsampling=0)
Image.fromarray((255*np.sqrt(np.clip(D/2,0,1))+.5).astype('u1')).resize((N//2,N//2),Image.LANCZOS).save(UT+'/vintergatan-stoft.jpg',quality=86)
# en snabb förhandsbild rakt uppifrån
V=E*np.exp(-np.stack([D*1.0,D*1.45,D*2.0],-1));Image.fromarray((255*(1-np.exp(-V*2.2))**(1/1.6)).astype('u1')).resize((1100,1100),Image.LANCZOS).save(UT+'/prov.png')
