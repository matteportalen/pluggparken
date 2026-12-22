"""Tagning 9: atomkärnan, sex protoner och sex neutroner (112,4–130,8 s). Enhet: fm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(4);himmel((.0025,.003,.008));g=(1+5**.5)/2;V=np.array([(0,a,b*g) for a in(-1,1) for b in(-1,1)]+[(a,b*g,0) for a in(-1,1) for b in(-1,1)]+[(b*g,0,a) for a in(-1,1) for b in(-1,1)],float);V/=np.linalg.norm(V[0]);RK=1.92
PRO=[0,3,5,6,9,10];S5,F5=sfar(5);NU=[]
def nmat(namn,a,b,gl):
    z=Mat(namn);q=z.n.new('ShaderNodeTexNoise');q.noise_dimensions='4D';q.inputs['Scale'].default_value=1.5;q.inputs['Detail'].default_value=5;q.inputs['Distortion'].default_value=1.4;z.L(z.obj(),q.inputs['Vector']);w_=z.n.new('ShaderNodeAttribute');w_.attribute_type='VIEW_LAYER';w_.attribute_name='vrid';z.L(w_.outputs['Fac'],q.inputs['W'])
    tr=z.M('POWER',z.M('SUBTRACT',1,z.M('ABSOLUTE',z.M('MULTIPLY',z.M('SUBTRACT',q.outputs['Fac'],.5),4.2)),True),3);bas_=z.mix(q.outputs['Fac'],(*a,1),(*b,1));fr=z.M('POWER',z.facing(.5),2.2)
    z.p(Base_Color=bas_,Roughness=.20,Subsurface_Weight=.8,Subsurface_Radius=(1,.4,.3) if gl[0]>gl[2] else (.4,.6,1),Subsurface_Scale=.45,Coat_Weight=.6,Coat_Roughness=.08,Emission_Color=(*gl,1),Emission_Strength=z.M('ADD',.05,z.M('ADD',z.M('MULTIPLY',tr,.38),z.M('MULTIPLY',fr,.42))));return z
s['vrid']=0.;mp=nmat('proton',(.55,.03,.02),(1,.22,.10),(1,.22,.07));mn=nmat('neutron',(.10,.16,.30),(.48,.60,.80),(.24,.48,1.))
KN=bpy.data.objects.new('karna',None);s.collection.objects.link(KN);MP=mesh('p',S5,F5,mp);MN=mesh('n',S5,F5,mn);MP.location=MN.location=(0,0,-1e6)
for i,v in enumerate(V):
    o=kopia(MP if i in PRO else MN,v*RK,rs.uniform(0,6,3),1.13);o.parent=KN;NU.append((o,v*RK,rs.uniform(0,6.28,3)))
# gloria: svag lysande volym runt kärnan
h=Mat('gloria');ge=h.n.new('ShaderNodeNewGeometry').outputs['Position'];ln=h.n.new('ShaderNodeVectorMath');ln.operation='LENGTH';h.L(ge,ln.inputs[0]);st=h.n.new('ShaderNodeAttribute');st.attribute_type='VIEW_LAYER';st.attribute_name='glo';s['glo']=1.
e=h.n.new('ShaderNodeEmission');e.inputs[0].default_value=(1,.34,.10,1);h.L(h.M('MULTIPLY',h.M('EXPONENT',h.M('MULTIPLY',ln.outputs['Value'],-.62)),h.M('MULTIPLY',st.outputs['Fac'],.42)),e.inputs[1]);h.L(e.outputs[0],h.ut.inputs['Volume'])
for l in list(h.T.links):
    if l.to_socket==h.ut.inputs['Surface']:h.T.links.remove(l)
mesh('gl',S5*13,F5,h);m=Mat('gnist');m.yta(m.emis((1,.62,.30,1),7));S2,F2=sfar(2);O=mesh('g',S2,F2,m);O.location=(0,0,-1e6);GN=[]
for _ in range(150):
    a=rs.normal(size=3);a/=np.linalg.norm(a);GN.append((kopia(O,sc=rs.uniform(.012,.034)),a,rs.uniform(3.4,11),rs.uniform(0,6.28)))
P=mesh('prick',S2,F2,(lambda q:(q.yta(q.emis((1,.80,.48,1),26)),q)[1])(Mat('prick')))
area((-9,-12,13),(0,0,0),5,3000,(1,.93,.88));area((12,-6,-7),(0,0,0),7,1300,(.45,.62,1));area((3,14,8),(0,0,0),7,3600,(1,.62,.42))
VR=kurva((112,0),(127,4.9),(128.8,5.15),(131,5.15));MALI=PRO[2]
def M_(t):return Matrix.Rotation(R(F0),3,'X')@Matrix.Rotation(R(F1)+VR(t)-VR(131),3,'Z')
b_=None
for f0 in range(-60,61,4):
    for f1 in range(0,360,5):
        y=(Matrix.Rotation(R(f0),3,'X')@Matrix.Rotation(R(f1),3,'Z')@Vector(V[MALI])).y
        if b_ is None or y<b_[0]:b_=(y,f0,f1)
F0,F1=b_[1],b_[2]
BR=kurva((112.4,math.log(620)),(113.6,math.log(38.5)),(115.2,math.log(12.6)),(127.2,math.log(10.4)),(129,math.log(5.2)),(130.8,math.log(2.25)))
def pose(t):
    b=math.exp(BR(t));r=M_(t);KN.rotation_euler=r.to_euler();s['vrid']=t*.22;s['glo']=float(np.interp(b,[2,10,40,600],[.12,.42,1.1,3]));lu=1-SM(127,129.4,t)
    for o,p,f in NU:o.location=p*(1+.030*math.sin(t*2.6+f[0])*lu)+.05*np.sin(np.array([2.1,1.8,2.4])*t+f)*lu
    for o,a,rr,f in GN:
        q=(rr+.35*(t-112))%11+2.9;c_,s_=math.cos(t*.12+f*.1),math.sin(t*.12+f*.1);o.location=(a[0]*q*c_-a[1]*q*s_,a[0]*q*s_+a[1]*q*c_,a[2]*q)
    P.scale=(b*.0034,)*3;P.location=(0,0,0) if b>120 else (0,0,-1e6)
    q=SM(126.8,129.2,t);kamera((r@Vector(V[MALI]*RK))*q,-90,6*math.sin((t-113)*.22)*lu,b,osk=.010,fokus=1-.13*(1-q))
    W=[(r@Vector(p),i in PRO) for i,(o,p,f) in enumerate(NU)];fr=lambda pr,sg:min([w for w,x in W if x==pr],key=lambda w:w.y+.5*sg*w.x+(.6*abs(w.z)))
    ps=sorted([w for w,x in W if x],key=lambda w:w.y)[:4];pk={'proton':tuple(fr(True,1)),'neutron':tuple(fr(False,-1))}
    for i,w in enumerate(ps):pk['+%d'%i]=(w.x,w.y-1.05,w.z)
    return {'bredd':b*1e-15,'pkt':pk}
s.cycles.volume_step_rate=2;s.cycles.volume_max_steps=128
kor(pose,'t9',expo=-.2)
