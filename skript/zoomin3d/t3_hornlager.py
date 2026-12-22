"""Tagning 3: hornlagret, döda platta hudceller (32,8–42,4 s). Enhet: µm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(3);VAR=[]
z=Mat('fjall');oi=z.n.new('ShaderNodeObjectInfo').outputs['Random'];b=z.mix(oi,(.80,.56,.42,1),(.97,.82,.69,1));b=z.mix(z.M('MULTIPLY',z.M('SUBTRACT',z.noise(.12,5),.42),2.4,True),b,(.84,.55,.41,1))
h=z.M('ADD',z.noise(.10,6),z.M('MULTIPLY',z.noise(.55,4),.35));nn=z.bump(h,1.5,.9);z.p(Base_Color=b,Normal=nn,Roughness=.46,Coat_Weight=.12,Coat_Roughness=.35)
tl=z.n.new('ShaderNodeBsdfTranslucent');tl.inputs[0].default_value=(1,.66,.50,1);z.L(nn,tl.inputs['Normal']);z.yta(z.blanda(.5,bsdf(z),tl.outputs[0]))
nr,na=9,48
for v in range(9):
    ang=np.arange(na)/na*2*np.pi;k=rs.randint(5,8);h0=np.sort((np.arange(k)+rs.uniform(-.22,.22,k))/k*2*np.pi);R0=rs.uniform(.86,1.1,k)*.88
    # avrundad månghörning: mjukt minimum av kantavstånd
    ds=np.array([np.where(np.cos(ang-a)>.05,r/np.maximum(np.cos(ang-a),.05),9) for a,r in zip(h0,R0)]);rad=(ds**-9).sum(0)**(-1/9)
    rr=np.linspace(0,1,nr)**.75;U=[]
    for sida in (1,-1):
        X=rr[:,None]*rad*np.cos(ang)*24;Y=rr[:,None]*rad*np.sin(ang)*24;Z=sida*.55*np.sqrt(np.clip(1-rr[:,None]**5,0,1))*np.ones(na);U.append(np.stack([X,Y,Z],-1))
    c=np.concatenate(U).reshape(-1,3);c[:,2]+=2.6*(fbm(c[:,0]*.05+v*7+50,c[:,1]*.05+50,3,v)-.5)*2+(np.hypot(c[:,0],c[:,1])/24)**3*rs.uniform(-.6,1.9);f=rutnat(nr,na,True);f=np.concatenate([f,f[:,::-1]+nr*na])
    o=mesh('fj%d'%v,c,f,z);o.location=(0,0,-1e5);VAR.append(o)
def yta(x,y):return 95*(fbm(x/420+9,y/420+9,3,5)-.5)+16*(fbm(x/90+9,y/90+9,2,8)-.5)
FJ=[];sp=30
for lag in range(3):
    n=46 if lag==0 else (30 if lag==1 else 14)
    for i in range(-n,n+1):
        for j in range(-n,n+1):
            x=(i+.5*(j%2)+rs.uniform(-.3,.3)+lag*.37)*sp;y=(j*.87+rs.uniform(-.3,.3)+lag*.21)*sp
            if y<-520:continue
            r0=math.hypot(x,y);lyft=lag==0 and rs.rand()<.085 and r0>26
            k=kopia(VAR[rs.randint(9)],(x,y,float(yta(np.array(x),np.array(y)))-lag*3.6+rs.uniform(-1.2,1.2)),(rs.normal(0,.05),rs.normal(0,.05),rs.uniform(0,6.28)),rs.uniform(.84,1.18))
            if lyft:k.rotation_euler=(rs.normal(0,.36),rs.normal(0,.36),rs.uniform(0,6.28));k.location.z+=7
            if r0<330:FJ.append((k,np.array(k.location),np.array(k.rotation_euler),lyft,rs.uniform(0,6.28),lag))
FL=[]
for i in range(22):
    p=np.array([rs.uniform(-330,330),rs.uniform(-160,420),rs.uniform(45,210)]);k=kopia(VAR[rs.randint(9)],p,rs.uniform(0,6.28,3),rs.uniform(.5,1));FL.append((k,p,rs.uniform(0,6.28,3),rs.uniform(-.25,.25,3),np.array([rs.uniform(3,9),rs.uniform(-3,3),rs.uniform(1,5)])))
g=Mat('grund').p(Base_Color=(.62,.20,.14,1),Roughness=.6);G=np.linspace(-1500,1500,90);X,Y=np.meshgrid(G,G+700);mesh('grund',np.stack([X,Y,yta(X,Y)-15],-1).reshape(-1,3),rutnat(90,90),g)
area((-520,700,260),(0,60,0),260,1.5e7,(1,.80,.60));area((480,-260,460),(0,60,0),500,6.5e6,(.92,.90,1));area((160,820,120),(0,200,0),200,2.6e6,(1,.55,.34));himmel((.05,.028,.022))
BR=kurva((32.8,math.log(2000)),(34.2,math.log(720)),(35.8,math.log(330)),(39.6,math.log(265)),(41.2,math.log(170)),(42.4,math.log(100)))
EL=kurva((32.8,44),(34.2,48),(36,27),(39.2,25),(41,52),(42.4,66))
z0=float(yta(np.array(0.),np.array(0.)))
def pose(t):
    sp_=SM(40.3,42.6,t)
    for k,p,r,ly,fa,lag in FJ:
        d=math.hypot(p[0],p[1]);w=sp_*max(0,1-d/330)**1.2;q=p.copy()
        if w>0:
            ut=np.array([p[0],p[1],0])/(d+4);q+=ut*w*150*(1-.18*lag)+np.array([0,0,w*70*(1-.3*lag)])
        if ly:q=q+np.array([0,0,1.2*math.sin(t*1.3+fa)])
        k.location=q;k.rotation_euler=(r[0]+(.07*math.sin(t*1.2+fa) if ly else 0)-w*1.1*p[1]/(d+4),r[1]+w*1.1*p[0]/(d+4),r[2])
    for k,p,r,w,v in FL:k.location=p+v*(t-37)*1.8;k.rotation_euler=r+w*(t-37)*1.6
    b=math.exp(BR(t));kamera((0,0,z0-6*sp_),-90+8*math.sin((t-36)*.16),EL(t),b,osk=.013)
    return {'bredd':b*1e-6,'pkt':{'fjall':tuple(FJ_L.location),'m1':(-20,-6,z0+2),'m2':(20,-6,z0+2)}}
FJ_L=min([f for f in FJ if f[3]],key=lambda f:abs(f[1][0]-75)+abs(f[1][1]-30))[0]
kor(pose,'t3')
