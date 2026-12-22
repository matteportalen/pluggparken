"""Tagning 6: tråden rullas upp, DNA runt proteinkulor (69,8–77,6 s). Enhet: nm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(8);DIM=(.022,.018,.085,1);A1=(.30,.50,1.);A2=(1.,.46,.74)
def dubbel(P,r=.95,tj=.36,fas=0,k=7,steg=3.4):
    T,N,B=ram(P);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];f=l/steg*2*np.pi+fas;D=[]
    for o,c in((0,A1),(2.4,A2)):
        Q=P+(np.cos(f+o)[:,None]*N+np.sin(f+o)[:,None]*B)*r;co,q=ror(Q,tj,k);D.append((co,q,{'farg':np.array(c)}))
    a=P+(np.cos(f)[:,None]*N+np.sin(f)[:,None]*B)*r;b=P+(np.cos(f+2.4)[:,None]*N+np.sin(f+2.4)[:,None]*B)*r;st=max(1,int(round(.68/(l[1]-l[0]+1e-9))))
    for i in range(0,len(P),st):
        co,q=ror(np.stack([a[i],(a[i]+b[i])/2,b[i]]),.16,5);D.append((co,q,{'farg':np.array((.92,.88,1.))}))
    return D
# en nukleosom
h=np.linspace(0,1,470);an=h*1.70*2*np.pi-.35*np.pi;W=np.stack([4.25*np.cos(an),4.25*np.sin(an),(h-.5)*4.9],1);D=dubbel(W,k=9)
S3,F3=sfar(3);HI=[(.98,.72,.40),(.95,.55,.45),(.62,.85,.62),(.98,.84,.55)]
for i in range(8):
    a=i%4*np.pi/2+.4+(i//4)*.75;p=np.array([1.75*np.cos(a),1.75*np.sin(a),(i//4-.5)*2.7]);d=1+.42*(fbm(S3[:,0]*2.2+i*5+20,S3[:,1]*2.2+S3[:,2]*1.7+20,4,i)-.5);D.append((S3*(1.95*d)[:,None]+p,F3,{'farg':np.array(HI[i%4])}))
c,q,a=slaihop(D);z=Mat('nk');fa=z.attr('farg','Color');z.p(Base_Color=fa,Roughness=.34,Normal=z.bump(z.noise(1.6,4),.25,.7),Subsurface_Weight=.5,Subsurface_Scale=.7,Coat_Weight=.35,Emission_Color=fa,Emission_Strength=.07);z.dimma(bsdf(z),DIM,1)
NK0=mesh('nk',c,q,z,a);NK0.location=(0,0,-1e5);IN,UT_=W[0],W[-1];tI=(W[1]-W[0]);tI/=np.linalg.norm(tI);tU=(W[-1]-W[-2]);tU/=np.linalg.norm(tU)
NN=1500;J=np.arange(-NN,NN+1);LO=20;nk=[kopia(NK0) for _ in J];JX=rs.uniform(-1,1,(len(J),3));DN=mesh('dna',c[:3],np.array([[0,1,2]]),z);G=[None]
# tätt packat: en spiral av nukleosomer (6 per varv) som själv ligger i en grövre spiral
fl=J*1.9/241*2*np.pi;KP=np.stack([J*1.9/241*36,38*np.cos(fl),38*np.sin(fl)],1);ut=np.stack([0*fl,np.cos(fl),np.sin(fl)],1);g6=J*2*np.pi/6.3
TAT=KP+(np.cos(g6)[:,None]*ut+np.sin(g6)[:,None]*np.array([1.,0,0]))*10.5+JX*1.6;TAT[:,1:]-=TAT[NN,1:]
AJ=np.abs(J);FR=1-SM(11,30,AJ);SG=np.sign(J+.5);LAGD=np.stack([(J+.5)*22,np.where(J%2,8.,-8.)+JX[:,1]*4,JX[:,2]*9],1)
RT=np.stack([g6+JX[:,0]*.5,1.2+JX[:,1]*.5,fl],1);RL=np.stack([np.where(J%2,1.2,-1.)+JX[:,0]*.4,.3+JX[:,1]*.4,np.pi*(J%2)+.3+JX[:,2]*.6],1)
def lage(t):
    u=SM(70.7,75.2,t);w=FR*SM(0,1,np.clip(u*1.6-.6*(1-FR),0,1));P=TAT*(1-w)[:,None]+LAGD*w[:,None];P[:,0]+=SG*(1-FR)*u*190;return P,RT*(1-w)[:,None]+RL*w[:,None]
bg=Mat('bakgrund');fb=bg.attr('farg','Color');vo=bg.n.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=.075;bg.L(bg.obj(),vo.inputs['Vector']);bg.p(Base_Color=fb,Roughness=.4,Normal=bg.bump(bg.M('MULTIPLY',vo.outputs['Distance'],-1),7,1),Emission_Color=fb,Emission_Strength=.10);bg.dimma(bsdf(bg),(.030,.018,.095,1),2.2);D=[]
for i in range(20):
    a=rs.uniform(0,6.28);p0=np.array([rs.uniform(-420,420),rs.uniform(230,800),rs.uniform(-260,260)]);h=np.linspace(-1,1,120)[:,None];v=np.array([math.cos(a),rs.uniform(-.4,.4),math.sin(a)]);k=rs.normal(size=3)*110;co,q=ror(p0+h*v*700+np.sin(h*4+i)*k+np.cos(h*2.3+i)*k[::-1],52,20);D.append((co,q,{'farg':np.array([(.42,.16,.95),(.85,.20,.72),(.16,.36,.98),(.10,.62,.85)][i%4])}))
c,q,a=slaihop(D);mesh('bak',c,q,bg,a)
def pose(t):
    P,E_=lage(min(t,75.4));M={}
    for i,o in enumerate(nk):o.location=P[i];o.rotation_euler=E_[i]
    D=[]
    for j in range(-LO,LO+1):M[j]=np.array(Euler(E_[j+NN],'XYZ').to_matrix())
    for j in range(-LO,LO):
        i=j+NN;a=P[i]+M[j]@UT_;b=P[i+1]+M[j+1]@IN;l=np.linalg.norm(b-a);d=l*.42+2;p1=a+M[j]@tU*d;p2=b-M[j+1]@tI*d;m=max(16,int(l*(5 if abs(j)<4 else 2.6)));h=np.linspace(0,1,m)[:,None];C=(1-h)**3*a+3*h*(1-h)**2*p1+3*h*h*(1-h)*p2+h**3*b;D+=dubbel(C,k=10 if abs(j)<4 else 6)
        if j==0:G[0]=C
    c,q,a=slaihop(D);gam=DN.data;x=mesh('x',c,q,z,a);DN.data=x.data;bpy.data.objects.remove(x);bpy.data.meshes.remove(gam)
    s['dimdjup']=float(np.interp(t,[69.8,72,75,77.6],[900,480,230,120]));b=math.exp(BR(t));q=SM(71,75.2,t);L=G[0];mm=L[len(L)//2];TG=L[len(L)//2+1]-L[len(L)//2-1]
    rl=math.degrees(math.atan2(TG[2],TG[0]));rl=(rl+90)%180-90
    kamera(mm*q,-90+16*(1-SM(70,75,t)),14*(1-SM(70,75.5,t)),b,osk=.012,roll=(rl+24)*SM(74.4,76.6,t)+0)
    k=P[NN] if P[NN][2]>P[NN+1][2] else P[NN+1];return {'bredd':b*1e-9,'pkt':{'kula':tuple(k)}}
area((-160,-190,260),(0,0,0),110,1.35e6,(1,.88,.95));area((220,-60,-120),(0,0,0),130,5.5e5,(.45,.60,1));area((30,230,160),(0,0,0),150,1.1e6,(1,.5,.8));himmel(DIM[:3])
BR=kurva((69.8,math.log(900)),(71.6,math.log(290)),(73.2,math.log(135)),(75.2,math.log(92)),(76.4,math.log(48)),(77.6,math.log(23)))
kor(pose,'t6',expo=.3)
