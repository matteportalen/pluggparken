"""Tagning 10: inuti en proton, tre kvarkar och gluonerna (129–147,6 s). Enhet: 0,1 fm. En modell, ingen har sett en kvark."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(9);himmel((.010,.003,.004));RP=8.6;S5,F5=sfar(5);S3,F3=sfar(3);S4,F4=sfar(4)
s['vrid']=0.;s['skal']=1.
def vl(z,k):
    a=z.n.new('ShaderNodeAttribute');a.attribute_type='VIEW_LAYER';a.attribute_name=k;return a.outputs['Fac']
def n4(z,sc,det,di,off=0):
    q=z.n.new('ShaderNodeTexNoise');q.noise_dimensions='4D';q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Distortion'].default_value=di;z.L(z.obj(),q.inputs['Vector']);z.L(z.M('ADD',vl(z,'vrid'),off),q.inputs['W']);return q.outputs['Fac']
# skalet: ogenomskinligt utifrån, sedan glas
z=Mat('skal');q=n4(z,.18,5,1.4);tr=z.M('POWER',z.M('SUBTRACT',1,z.M('ABSOLUTE',z.M('MULTIPLY',z.M('SUBTRACT',q,.5),4.2)),True),3);fr=z.M('POWER',z.facing(.5),2.2)
z.p(Base_Color=z.mix(q,(.55,.03,.02,1),(1,.22,.10,1)),Roughness=.2,Coat_Weight=.6,Coat_Roughness=.08,Emission_Color=(1,.22,.07,1),Emission_Strength=z.M('ADD',.06,z.M('ADD',z.M('MULTIPLY',tr,.38),z.M('MULTIPLY',fr,.42))))
z.yta(z.blanda(z.M('MAXIMUM',vl(z,'skal'),z.M('ADD',z.M('MULTIPLY',fr,.62),z.M('MULTIPLY',tr,.05)),True),z.klar(),bsdf(z)));SK=mesh('skal',S5*RP,F5,z)
# gluonfältet: svagt lysande trådar i volymen
v=Mat('falt');t1=v.M('POWER',v.M('SUBTRACT',1,v.M('ABSOLUTE',v.M('MULTIPLY',v.M('SUBTRACT',n4(v,.26,5,1.8),.5),4.6)),True),4);ge=v.obj();ln=v.n.new('ShaderNodeVectorMath');ln.operation='LENGTH';v.L(ge,ln.inputs[0]);kant=v.M('SUBTRACT',1,v.M('POWER',v.M('DIVIDE',ln.outputs['Value'],RP,True),4),True)
fg=v.mix(v.M('MULTIPLY',v.M('SUBTRACT',n4(v,.12,2,0,9),.35),3.2,True),(1,.16,.09,1),(.55,.18,1,1));e=v.n.new('ShaderNodeEmission');v.L(fg,e.inputs[0]);v.L(v.M('MULTIPLY',v.M('MULTIPLY',t1,kant),v.M('MULTIPLY',v.M('SUBTRACT',1,vl(v,'skal'),True),.075)),e.inputs[1]);v.L(e.outputs[0],v.ut.inputs['Volume'])
for l in list(v.T.links):
    if l.to_socket==v.ut.inputs['Surface']:v.T.links.remove(l)
mesh('falt',S4*RP*.985,F4,v)
def kv(namn,a,g):
    z=Mat(namn);q=n4(z,1.1,4,1.5);z.p(Base_Color=(*a,1),Roughness=.16,Subsurface_Weight=.7,Subsurface_Scale=.6,Coat_Weight=.8,Coat_Roughness=.05,Emission_Color=(*g,1),Emission_Strength=z.M('ADD',.10,z.M('ADD',z.M('MULTIPLY',q,.3),z.M('MULTIPLY',z.M('POWER',z.facing(.5),2),.8))));return z
mu=kv('u',(1,.42,.04),(1,.34,.02));md=kv('d',(.02,.48,.85),(.02,.45,1));QK=[mesh('q%d'%i,S4*1.22,F4,mu if i<2 else md) for i in range(3)]
gl=Mat('gluon');fa=gl.attr('farg','Color');gl.yta(gl.emis(fa,4.2));GL=mesh('gluon',np.zeros((3,3)),np.array([[0,1,2]]),gl)
m=Mat('par');fo=m.n.new('ShaderNodeObjectInfo').outputs['Random'];m.yta(m.emis(m.mix(fo,(1,.35,.12,1),(.45,.35,1,1)),7));O=mesh('g',S3,F3,m);O.location=(0,0,-1e6);PA=[]
for _ in range(130):
    a=rs.normal(size=3);a/=np.linalg.norm(a);PA.append((kopia(O),a*RP*.93*rs.uniform(.15,1)**.4,rs.uniform(0,6.28),rs.uniform(.03,.075)))
area((-60,-80,90),(0,0,0),34,1.5e5,(1,.93,.88));area((80,-40,-50),(0,0,0),46,6e4,(.45,.62,1));area((20,95,55),(0,0,0),46,1.8e5,(1,.62,.42))
def hue(h):
    h=h%1;return np.array([max(0,1-3*min(abs(h-c),1-abs(h-c))) for c in(0,1/3,2/3)])**.8
def kvark(t):
    P=[]
    for i in range(3):
        a=t*.42+i*2*np.pi/3;r=RP*(.49+.07*math.sin(t*1.3+i*2.1));u=np.array([math.cos(a),math.sin(a)*.42+.10*math.sin(t*.9+i),math.sin(a)*.86]);P.append(u*r+.35*np.sin(np.array([1.9,1.5,2.2])*t+i*1.7))
    return P
BR=kurva((129,math.log(52)),(130.8,math.log(22.5)),(132.4,math.log(21)),(147.6,math.log(18.6)))
def pose(t):
    s['vrid']=t*.24;s['skal']=float(1-SM(130.5,132.6,t));P=kvark(t);D=[]
    for o,p in zip(QK,P):o.location=p
    for i in range(3):
        a,b=P[i],P[(i+1)%3];h=np.linspace(0,1,260)[:,None];d=(b-a)/np.linalg.norm(b-a);n1=np.cross(d,[.1,.95,.2]);n1/=np.linalg.norm(n1);n2=np.cross(d,n1);mit=(a+b)/2;bu=mit/ (np.linalg.norm(mit)+1e-6)*-.9
        am=.52*np.sin(np.pi*h)**.5*(1+.22*np.sin(h*9-t*3+i));f=h*2*np.pi*11-t*5.5;C=a+(b-a)*h+bu*np.sin(np.pi*h)+(n1*np.cos(f)+n2*np.sin(f))*am;co,q=ror(C,.085,8);g=np.repeat(np.array([hue(x*.55+i/3-t*.22) for x in h[:,0]]),8,0);D.append((co,q,{'farg':g*.85+.12}))
    c,q,a=slaihop(D);gam=GL.data;x=mesh('x',c,q,gl,a);GL.data=x.data;bpy.data.objects.remove(x);bpy.data.meshes.remove(gam)
    for o,p,f,r in PA:o.location=p+.5*np.sin(np.array([1.1,.9,1.3])*t+f);o.scale=(r*max(0,math.sin(t*1.7+f*3))*(1-s['skal']),)*3
    b=math.exp(BR(t));kamera((0,0,0),-90+7*math.sin((t-131)*.13)*SM(130.8,134,t),6*math.sin((t-131)*.17),b,osk=.006,fokus=1-.05)
    return {'bredd':b*1e-16,'pkt':{'u':tuple(P[0]),'d':tuple(P[2]),'gl':tuple(P[0]*.5+P[1]*.5),'m1':(-RP,0,-RP*1.08),'m2':(RP,0,-RP*1.08)}}
s.cycles.volume_step_rate=1.5;s.cycles.volume_max_steps=128
kor(pose,'t10',genomsk=16,expo=-.2)
