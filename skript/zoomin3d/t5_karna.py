"""Tagning 5: inne i cellkärnan, trådarna av DNA (58,8–71,6 s). Enhet: µm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(5);DIM=(.050,.016,.115,1)
PAL=[(.42,.16,.95),(.85,.20,.72),(.16,.36,.98),(.10,.62,.85),(.95,.34,.50),(.60,.40,1.),(.30,.22,.80)]
def mjuk(P,n):
    for _ in range(n):P=np.concatenate([P[:1],(P[:-2]+2*P[1:-1]+P[2:])/4,P[-1:]])
    return P
def fin(P,k):
    x=np.linspace(0,1,len(P));y=np.linspace(0,1,len(P)*k);from_=np.stack([np.interp(y,x,P[:,i]) for i in range(3)],1);return mjuk(from_,k*3)
D=[]
for i in range(120):
    c=rs.normal(size=3);c*=(rs.uniform(1.3**3,6.2**3)**(1/3))/np.linalg.norm(c);c[1]=abs(c[1])*.9-.5;p=c.copy();v=rs.normal(size=3);L=[]
    for _ in range(150):
        v=v*.72+rs.normal(size=3)*.6-(p-c)*.42
        if p[1]<.55 and math.hypot(p[0],p[2])<.8:v+=np.array([0,1.2,0])
        v*=1/np.linalg.norm(v)*.23;p=p+v;L.append(p);v=v/.23
    P=fin(mjuk(np.array(L),2),4);n=len(P);r=.062*(1+.16*np.sin(np.arange(n)*.9)+.10*np.sin(np.arange(n)*2.3+i));co,q=ror(P,r,9);D.append((co,q,{'farg':np.array(PAL[i%7])*rs.uniform(.75,1.1)}))
# tråden vi dyker in i går genom origo
t=np.linspace(-1,1,90);P=np.stack([t*5.2,.10*np.sin(t*7)+t*t*1.2,-t*2.1+.35*np.sin(t*5.5)],1);P-=P[45]*0+np.array([np.interp(0,t,P[:,k]) for k in range(3)]);P=fin(P,34);n=len(P);co,q=ror(P,.056*(1+.07*np.sin(np.arange(n)*.21)+.05*np.sin(np.arange(n)*.083)),40);D.append((co,q,{'farg':np.array((.26,.42,1.))}))
c,q,a=slaihop(D);z=Mat('trad');fa=z.attr('farg','Color');vo=z.n.new('ShaderNodeTexVoronoi');vo.feature='SMOOTH_F1';vo.inputs['Scale'].default_value=62;z.L(z.obj(),vo.inputs['Vector']);h=z.M('SUBTRACT',z.noise(11,4),z.M('MULTIPLY',vo.outputs['Distance'],1.3));b=z.mix(z.noise(3,3),fa,(.95,.80,1,1));b=z.mix(.35,fa,b)
z.p(Base_Color=b,Normal=z.bump(h,.02,1),Roughness=.33,Subsurface_Weight=.6,Subsurface_Radius=(.7,.4,1),Subsurface_Scale=.05,Coat_Weight=.35,Emission_Color=fa,Emission_Strength=.10);z.dimma(bsdf(z),DIM,1);mesh('tradar',c,q,z,a)
S2,F2=sfar(2);m=Mat('prot');m.p(Base_Color=(.75,.70,1,1),Roughness=.3,Emission_Color=(.5,.4,1,1),Emission_Strength=.25);m.dimma(bsdf(m),DIM,1);O=mesh('p',S2,F2,m);O.location=(0,0,-1e3);PR=[]
for _ in range(420):
    p=np.array([rs.uniform(-4,4),rs.uniform(-4.2,5),rs.uniform(-2.6,2.6)])*rs.uniform(.15,1);PR.append((kopia(O,p,sc=rs.uniform(.008,.030)),p,rs.uniform(0,6.28,3)))
area((-5,-6,8),(0,0,0),3,1500,(1,.86,1));area((7,-2,-4),(0,0,0),4,620,(.45,.55,1));area((1,7,5),(0,0,0),5,1300,(1,.45,.75));himmel(DIM[:3])
BR=kurva((58.8,math.log(17)),(60.4,math.log(8.2)),(62.4,math.log(5.4)),(67.2,math.log(4.3)),(69.2,math.log(1.9)),(70.2,math.log(.72)),(71.6,math.log(.29)))
# proteiner som ligger i kamerans väg in krymper bort i tid, annars fyller de hela bilden i ett par rutor (ett lila blink)
VAG=[]
for o,p,f in PR:
    q=p+.09*np.sin(np.array([.8,.6,.7])*70.1+f)
    if q[1]<-.15 and math.hypot(q[0],q[2])<o.scale[0]*1.6+.03:VAG.append((o,o.scale[0]));print('i vägen',np.round(q,3),round(o.scale[0],3),flush=True)
def pose(t):
    for o,r in VAG:o.scale=[r*(1-float(SM(68.6,69.3,t)))+1e-5]*3
    s['dimdjup']=float(np.interp(t,[58.8,62,68,70,71.6],[13,8.4,7.6,3.2,2.4]));b=math.exp(BR(t));lugn=1-SM(67.5,69.5,t)
    for o,p,f in PR:o.location=p+.09*np.sin(np.array([.8,.6,.7])*t+f)
    kamera((0,0,0),-90+((t-59)*1.7*1.0-14)*lugn,20*lugn,b,osk=.011)
    return {'bredd':b*1e-6,'pkt':{'trad':(-1.15,-.02,.50)}}
kor(pose,'t5',expo=-.25)
