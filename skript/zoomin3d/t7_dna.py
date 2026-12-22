"""Tagning 7: DNA, varje kula är en atom (75,8–97 s). Enhet: nm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(2);DIM=(.010,.012,.040,1);SF={k:sfar(k) for k in(1,2,3,4)};NB=150;D=[];LU=-24
BF={'A':(.12,.78,.34),'T':(.95,.20,.20),'C':(.10,.42,.98),'G':(1.,.70,.07)};RY=[(.86,.88,1.),(1.,.62,.80)]
ORD=''.join(rs.choice(list('ATCG'),2*NB+1));PARA=dict(A='T',T='A',C='G',G='C')
hexa=np.array([[math.cos(a),math.sin(a)] for a in np.arange(6)*np.pi/3])*.140
fem=np.array([[.235,.085],[.31,-.035],[.215,-.125]])
MALP=[None]
for i in range(-NB,NB+1):
    y=i*.332;f=i*2*np.pi/10.5;sub=3 if abs(i)<16 else (2 if abs(i)<45 else 1)
    for sd in(0,1):
        g=f+(0 if sd==0 else 2.45);g2=g+np.pi/10.5;u2=np.array([math.cos(g2),math.sin(g2)]);u=np.array([math.cos(g),math.sin(g)]);v=np.array([-u[1],u[0]])
        def lagg(rad,tan,dy,r,c):
            p=np.array([(u*rad+v*tan)[0],y+dy,(u*rad+v*tan)[1]]);S_,F_=SF[sub];D.append((S_*r+p,F_,{'farg':np.array(c)}));return p
        cc=RY[sd];s_=1 if sd==0 else -1
        lagg(1.0,.0,.10*s_,.135,(1.,.55,.16));lagg(1.11,.06,.13*s_,.105,(1,.30,.24));lagg(1.02,-.13,.12*s_,.105,(1,.30,.24));lagg(.93,.10,.02*s_,.105,(1,.30,.24))
        for rr,tt,dd in((.86,.02,-.06),(.80,.13,-.10),(.72,.06,-.02),(.74,-.08,-.05),(.90,-.08,-.14)):p=lagg(rr,tt,dd*s_,.125,cc)
        for rr,dd,cl in((.97,.166,(1.,.55,.16)),(.88,.12,cc),(.90,.23,(1,.30,.24))):
            S_,F_=SF[sub];D.append((S_*.118+np.array([u2[0]*rr,y+dd,u2[1]*rr]),F_,{'farg':np.array(cl)}))
        if i==0 and sd==0:MALP[0]=p
        b=ORD[i+NB] if sd==0 else PARA[ORD[i+NB]];w=np.array([math.cos(f+0),math.sin(f+0)]);
        other=np.array([math.cos(f+(2.45 if sd==0 else 0)),math.sin(f+(2.45 if sd==0 else 0))]);ax=other*.62-u*.62;ax/=np.linalg.norm(ax);tv=np.array([-ax[1],ax[0]])
        stor=b in'AG';o0=u*.60;ring=[(h_[0]+(.30 if stor else .17),h_[1]) for h_ in hexa]+([(.30-q[0]+.02,q[1]) for q in fem] if stor else [])
        for a_,b_ in ring:
            p2=o0+ax*a_+tv*b_;S_,F_=SF[sub];D.append((S_*.118+np.array([p2[0],y+.03*s_,p2[1]]),F_,{'farg':np.array(BF[b])}))
c,q,a=slaihop(D);z=Mat('atomer');fa=z.attr('farg','Color');z.p(Base_Color=fa,Roughness=.27,Subsurface_Weight=.35,Subsurface_Scale=.05,Coat_Weight=.45,Coat_Roughness=.12,Emission_Color=fa,Emission_Strength=.05);z.dimma(bsdf(z),DIM,1);DNA=mesh('dna',c,q,z,a)
m=Mat('vatten');m.p(Base_Color=(.45,.65,1,1),Roughness=.2,Emission_Color=(.25,.45,1,1),Emission_Strength=.35);m.dimma(bsdf(m),DIM,1);O=mesh('v',*SF[2],m);O.location=(0,0,-1e4);VA=[]
for _ in range(420):
    p=np.array([rs.uniform(-34,34),rs.uniform(-9,30),rs.uniform(-20,20)])
    if math.hypot(p[1],p[2]*.9+p[0]*.40)<1.9 or (p[1]<-3 and abs(p[2])<3):continue
    VA.append((kopia(O,p,sc=rs.uniform(.03,.09)),p,rs.uniform(0,6.28,3)))
area((-9,-12,14),(0,0,0),5,5200,(1,.92,.86));area((13,-5,-6),(0,0,0),7,2100,(.42,.60,1));area((-2,13,9),(0,0,0),8,5200,(.85,.5,1));himmel(DIM[:3])
VR=kurva((75.8,0),(77.4,.02),(92,5.6),(94.0,5.95),(97,5.95));BAS=Matrix.Rotation(R(-LU),3,'Y')@Matrix.Rotation(R(-90),3,'Z')
p=MALP[0];FAS=math.atan2(p[2],p[0])  # vrid så att målatomen står mot kameran när rotationen stannat
def M_(t):return BAS@Matrix.Rotation(-(VR(t)-VR(97))+(FAS-R(180)) ,3,'Y')
def bast():
    b=None
    for k in range(720):
        r=BAS@Matrix.Rotation(k*math.pi/360,3,'Y');v=(r@Vector(p)).y
        if b is None or v<b[0]:b=(v,k*math.pi/360)
    return b[1]
F0=bast()
def M_(t):return BAS@Matrix.Rotation(F0+(VR(97)-VR(t)),3,'Y')
BR=kurva((75.8,math.log(74)),(77.6,math.log(23)),(80,math.log(11.5)),(92.2,math.log(9.4)),(94.4,math.log(3.6)),(95.6,math.log(1.45)),(97,math.log(.46)))
def pose(t):
    r=M_(t);DNA.rotation_euler=r.to_euler();s['dimdjup']=float(np.interp(t,[75.8,80,97],[95,27,20]));q=SM(91.5,94.6,t);b=math.exp(BR(t))
    for o,p_,f in VA:o.location=p_+.28*np.sin(np.array([.9,.7,.8])*t+f)
    kamera((r@Vector(MALP[0]))*q,-90,8*math.sin((t-76)*.2)*(1-SM(90,94,t)),b,osk=.013,fokus=1-.05*(1-q))
    return {'bredd':b*1e-9,'pkt':{'ner':tuple(r@Vector((0,2.6,0))),'upp':tuple(r@Vector((0,-2.6,0)))}}
kor(pose,'t7',expo=.1)
