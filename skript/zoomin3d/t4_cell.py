"""Tagning 4: levande celler och en hudcell (41,0–60,4 s). Enhet: µm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(11);DIM=(.085,.018,.032,1)
# packade celler: varje cell är ett mjukt snitt av planen mot grannarna
SP=33.;CP=[np.zeros(3)]
for i in range(-5,6):
    for j in range(-5,6):
        for k in range(-3,3):
            p=np.array([(i+.5*(j%2)+.5*(k%2))*SP,(j*.87+.29*(k%2))*SP,k*.80*SP])
            if np.linalg.norm(p)>8:CP.append(p+rs.uniform(-4,4,3))
CP=np.array(CP);sc,sf=sfar(5);sc3,sf3=sfar(4);S3,F3=sfar(3);S2,F2=sfar(2)
def cellform(i,co,krymp=.9,bul=1.2):
    d=np.linalg.norm(CP-CP[i],axis=1);G=[g for g in np.argsort(d)[1:17]];r=np.full(len(co),0.)
    for g in G:
        v=CP[g]-CP[i];l=np.linalg.norm(v);c=co@(v/l);r+=np.where(c>.02,np.maximum((l/2-krymp)/np.maximum(c,.02),1),1e6)**-10.
    r+=(23.)**-10.;r=r**-.1;n=fbm(co[:,0]*2+co[:,2]*1.3+i*3+20,co[:,1]*2-co[:,2]+20,3,i%7);return co*(r+bul*(n-.5))[:,None]
az0,el0=-90,30
def syn(c):  # celler mellan kameran och mitten tas bort
    v=np.array([math.cos(R(el0))*math.cos(R(az0)),math.cos(R(el0))*math.sin(R(az0)),math.sin(R(el0))]);a=c@v;return a>6 and np.linalg.norm(c-v*a)<a*.45+27
mem=Mat('membran');f=mem.facing(.35);f2=mem.M('POWER',f,1.7);nb=mem.bump(mem.noise(.5,5),.6,.6)
mem.p(Base_Color=(1,.62,.52,1),Roughness=.16,Normal=nb,Specular_IOR_Level=.8,Emission_Color=(1,.36,.27,1),Emission_Strength=.10)
mem.dimma(mem.blanda(mem.M('ADD',mem.M('MULTIPLY',f2,.62),.035,True),mem.klar(),bsdf(mem)),DIM,1)
mem2=Mat('membranC');g=mem2.M('POWER',mem2.facing(.3),2.2);mem2.p(Base_Color=(1,.74,.62,1),Roughness=.10,Normal=mem2.bump(mem2.noise(.7,5),.5,.5),Specular_IOR_Level=1,Emission_Color=(1,.5,.38,1),Emission_Strength=.22);mem2.yta(mem2.blanda(mem2.M('ADD',mem2.M('MULTIPLY',g,.8),.02,True),mem2.klar(),bsdf(mem2)))
def karnmat(n,dim):
    z=Mat(n);v=z.n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=1.9;z.L(z.obj(),v.inputs['Vector']);por=z.M('DIVIDE',v.outputs['Distance'],.17,True);h=z.M('ADD',z.M('MULTIPLY',por,.16),z.M('MULTIPLY',z.noise(.6,4),.5))
    b=z.mix(z.noise(.35,4),(.20,.07,.46,1),(.52,.25,.80,1));b=z.mix(por,(.10,.02,.24,1),b);z.p(Base_Color=b,Normal=z.bump(h,1,.8),Roughness=.32,Subsurface_Weight=.7,Subsurface_Radius=(.6,.3,1),Subsurface_Scale=1.6,Coat_Weight=.3,Coat_Roughness=.2,Emission_Color=(.35,.12,.75,1),Emission_Strength=.10)
    return z.dimma(bsdf(z),DIM,1) if dim else z
kn=karnmat('karna',False);knd=karnmat('karnaD',True)
def mitomat(n,dim):
    z=Mat(n);w=z.n.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=1.15;w.inputs['Distortion'].default_value=2.6;w.inputs['Detail'].default_value=1;z.L(z.obj(),w.inputs['Vector']);b=z.mix(w.outputs['Fac'],(.86,.20,.035,1),(1,.52,.16,1))
    z.p(Base_Color=b,Normal=z.bump(w.outputs['Fac'],.13,1),Roughness=.3,Subsurface_Weight=.6,Subsurface_Radius=(1,.4,.1),Subsurface_Scale=.4,Coat_Weight=.3,Emission_Color=(1,.28,.05,1),Emission_Strength=.10);return z.dimma(bsdf(z),DIM,1) if dim else z
mi=mitomat('mito',False);mid=mitomat('mitoD',True)
def enkel(n,c,em=.08,ro=.3):
    z=Mat(n);z.p(Base_Color=(*c,1),Roughness=ro,Subsurface_Weight=.5,Subsurface_Scale=.2,Coat_Weight=.4,Emission_Color=(*c,1),Emission_Strength=em);return z
def mito(v):
    L=rs.uniform(3,5.2);n=22;t=np.linspace(-1,1,n);b=rs.uniform(-.9,.9);P=np.stack([t*L/2,b*(t*t-.4),.25*np.sin(t*2+v)],1);co,q=ror(P,.72*np.sqrt(np.clip(1-np.abs(t)**5,.0004,1)),18);return co,q
MITO=[mito(v) for v in range(5)];MO=[];MOD=[]
for v,(c,q) in enumerate(MITO):
    a=mesh('m%d'%v,c,q,mi);a.location=(0,0,-1e4);MO.append(a);a=mesh('md%d'%v,c,q,mid);a.location=(0,0,-1e4);MOD.append(a)
kd=sc3.copy();kd=kd*(1+.05*(fbm(sc3[:,0]*2+9,sc3[:,1]*2+sc3[:,2]*2+9,3,2)-.5))[:,None];KD=mesh('kd',kd*6,sf3,knd);KD.location=(0,0,-1e4)
for i in range(1,len(CP)):
    if syn(CP[i]) or CP[i][2]>47:continue
    mesh('cell',cellform(i,sc3,.55)+CP[i],sf3,mem);kopia(KD,CP[i]+rs.uniform(-2,2,3),rs.uniform(0,6,3),rs.uniform(.85,1.05))
    for _ in range(9):
        v=rs.normal(size=3);v/=np.linalg.norm(v);kopia(MOD[rs.randint(5)],CP[i]+v*rs.uniform(8.5,12.5),rs.uniform(0,6,3),rs.uniform(.8,1.2))
CELL=mesh('cellC',cellform(0,sc,.7,1.0),sf,mem2)
KPOS=np.array([-1.2,.6,.3]);KR=5.6;KN=mesh('karnaC',kd*KR,sf3,kn);KN.location=KPOS
# endoplasmatiskt nätverk: vågiga veck i skal runt kärnan
D=[];RI=[]
for k in range(6):
    n,m=70,120;a=np.linspace(-1.25,1.25,m)+rs.uniform(-.12,.12);b=np.linspace(-.62,.72,n);A,B=np.meshgrid(a,b);r=KR+1.0+k*.62+.20*np.sin(A*9+k*1.9)+.17*np.sin(B*11+k*2.3)+.25*(fbm(A*3+9+k,B*3+9,2,k)-.5);r=r+1.2*(np.abs(A)/1.25)**6*.4
    az=A+.45;p=np.stack([r*np.cos(B)*np.cos(az),r*np.cos(B)*np.sin(az)-1.2,r*np.sin(B)],-1).reshape(-1,3)+KPOS;q=rutnat(n,m);hol=fbm(A*6+30+k,B*6+30,2,40+k).ravel();q=q[(hol[q].mean(1)<.60)];D.append((p,q,{}))
    for i in rs.randint(0,len(p),260):RI.append(p[i]*1.0+rs.normal(0,.05,3))
c,q,_=slaihop(D);er=Mat('er');er.p(Base_Color=(.92,.30,.46,1),Roughness=.28,Subsurface_Weight=.0,Coat_Weight=.4,Emission_Color=(1,.22,.40,1),Emission_Strength=.13);er.yta(er.blanda(er.M('ADD',er.M('MULTIPLY',er.facing(.5),.45),.45,True),er.klar(),bsdf(er)));ERo=mesh('er',c,q,er)
c,q,_=slaihop([(S2*.105+p,F2,{}) for p in RI]);mesh('ribo',c,q,enkel('ribo',(.98,.72,.60),.12))
# golgi, blåsor, små proteiner, cellskelett
D=[]
for k in range(6):
    n=26;t=np.linspace(-1,1,n);u=np.linspace(-1,1,14);T,U=np.meshgrid(t,u);L=3.5-abs(k-2.5)*.45;U=U*np.sqrt(np.clip(1-T**4,.02,1));th=.075*np.sqrt(np.clip(1-T**6,0,1))*np.sqrt(np.clip(1-np.linspace(-1,1,14)[:,None]**6,0,1))
    for sg in(1,-1):
        p=np.stack([T*L*.5,U*.95,k*.46+.75*(T*T)+.10*np.sin(T*5+k)+sg*th],-1).reshape(-1,3);q=rutnat(14,n);D.append((p,q if sg>0 else q[:,::-1],{}))
c,q,_=slaihop(D);go=mesh('golgi',c,q,enkel('golgi',(1,.70,.20),.12));go.location=(-7.4,-6.2,-1.5);go.rotation_euler=(.42,-.55,.25);go.scale=(1.45,1.45,1.25)
def ute(p):return np.linalg.norm(p-KPOS)>KR+.7 and np.linalg.norm(p)<15.2
VE=[]
for typ,(nn,rr,c) in enumerate(((60,(.16,.42),(.10,.75,.70)),(34,(.2,.5),(1,.83,.40)),(700,(.05,.10),(1,.80,.72)))):
    m=enkel('ve%d'%typ,c,.16);O=mesh('v%d'%typ,S3 if typ<2 else S2,F3 if typ<2 else F2,m);O.location=(0,0,-1e4)
    for _ in range(nn):
        while 1:
            p=rs.uniform(-15,15,3)
            if ute(p):break
        VE.append((kopia(O,p,sc=rs.uniform(*rr)),p,rs.uniform(0,6.28,3)))
MI=[];fast=[(5.0,-9.0,2.6),(-9.6,-3.0,4.6),(8.6,-6.8,-3.6),(-4.6,-10.2,-1.0),(1.2,-10.2,-5.6)]
for i in range(30):
    while 1:
        p=np.array(fast[i]) if i<len(fast) else rs.uniform(-15,15,3)
        if i<len(fast) or (ute(p) and np.linalg.norm(p-KPOS)>KR+3.5 and all(np.linalg.norm(p-q[1])>2.6 for q in MI)):break
    MI.append((kopia(MO[rs.randint(5)],p,rs.uniform(0,6,3),rs.uniform(.9,1.25)),p,rs.uniform(0,6.28,3)))
D=[]
for _ in range(46):
    a,b=rs.normal(size=3),rs.normal(size=3);a*=12.5/np.linalg.norm(a);b*=12.5/np.linalg.norm(b);t=np.linspace(0,1,22)[:,None];m=(a+b)/2;l=np.linalg.norm(m)+1e-6;m=m/l*max(l,10.5)*1.4;P=(1-t)**2*a+2*t*(1-t)*m+t*t*b;c,q=ror(P,.022,5);D.append((c,q,{}))
c,q,_=slaihop(D);mesh('skelett',c,q,enkel('skel',(.95,.86,.80),.10))
area((-26,-14,34),(0,0,0),10,2.6e4,(1,.86,.74));area((30,-10,-6),(0,0,0),14,8e3,(1,.42,.40));area((-6,36,16),(0,0,0),16,3.4e4,(1,.62,.42));area((6,-40,20),(0,0,0),20,8e3,(.75,.80,1));himmel(DIM[:3])
BR=kurva((41,math.log(230)),(42.4,math.log(118)),(45,math.log(47)),(50,math.log(42)),(56.6,math.log(38)),(58.6,math.log(19)),(60.4,math.log(8.2)))
EL=kurva((41,58),(42.4,48),(45.5,26),(56,22),(60.4,18));FO=kurva((41,0),(55,0),(58.4,1),(60.4,1))
MAL=KPOS+np.array([.35,-.96,.32])*KR*.98
def pose(t):
    s['dimdjup']=float(np.interp(t,[41,43,45,60],[250,150,95,95]));vb=1+0*t
    CELL.scale=(1+.008*math.sin(t*1.3),1+.008*math.sin(t*1.1+1),1+.010*math.sin(t*.9+2));q=min(max(FO(t),0),1);lugn=1-SM(57,59,t)
    KN.rotation_euler=(0,0,.05*math.sin(t*.4)*lugn)
    for o,p,f in VE:o.location=p+.32*np.sin(np.array([.9,.7,.8])*t+f)
    for o,p,f in MI:o.location=p+.22*np.sin(np.array([.45,.55,.4])*t+f)
    b=math.exp(BR(t));m=np.array([0,0,0])*(1-q)+MAL*q;kamera(m,-90+(t-50)*.9*(1-q),EL(t),b,osk=.006+.006*q,fokus=1-.14*(1-q)*SM(42,45,t))
    return {'bredd':b*1e-6,'pkt':{'karna':KPOS+np.array([-2.2,-4.6,2.6]),'mito':tuple(MI[0][0].location),'mem':(12.3,-4,9.3),'m1':(-15,-2,-12.5),'m2':(15,-2,-12.5)}}
kor(pose,'t4',genomsk=40,expo=-.45)
