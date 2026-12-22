"""Tagning 8: kolatomen, elektronmolnet och tomrummet (95,2–113,6 s). Enhet: pm. Molnet är lysande volym."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
rs=np.random.RandomState(6);himmel((.0025,.003,.008))
z=Mat('moln');n,L,M=z.n,z.L,z.M;s['styrka']=1.;s['gran']=1.;s['vrid']=0.
def vl(k):
    a=n.new('ShaderNodeAttribute');a.attribute_type='VIEW_LAYER';a.attribute_name=k;return a.outputs['Fac']
geo=n.new('ShaderNodeNewGeometry').outputs['Position']
def br(sc,det,dist,ut='Fac',off=0):
    q=n.new('ShaderNodeTexNoise');q.noise_dimensions='4D';q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Distortion'].default_value=dist;L(geo,q.inputs['Vector']);L(M('ADD',vl('vrid'),off),q.inputs['W']);return q.outputs[ut]
wv=n.new('ShaderNodeVectorMath');wv.operation='SUBTRACT';L(br(.012,2,0,'Color'),wv.inputs[0]);wv.inputs[1].default_value=(.5,.5,.5);w2=n.new('ShaderNodeVectorMath');w2.operation='SCALE';L(wv.outputs[0],w2.inputs[0]);w2.inputs[3].default_value=46;w3=n.new('ShaderNodeVectorMath');w3.operation='ADD';L(geo,w3.inputs[0]);L(w2.outputs[0],w3.inputs[1])
trad=M('POWER',M('SUBTRACT',1,M('ABSOLUTE',M('MULTIPLY',M('SUBTRACT',br(.017,5,2.2),.5),5.2)),True),3.2);puff=br(.017,4,.6,off=7)
def lang(c):
    q=n.new('ShaderNodeVectorMath');q.operation='DISTANCE';L(w3.outputs[0],q.inputs[0]);q.inputs[1].default_value=c;return q.outputs['Value']
def skal(r,r0,b):return M('EXPONENT',M('MULTIPLY',M('POWER',M('DIVIDE',M('SUBTRACT',r,r0),b),2),-1))
def atom(c,inre,yttre,st,grann=False):
    r=lang(c);yt=M('MULTIPLY',skal(r,66,25),M('ADD',M('MULTIPLY',trad,2.6),M('MULTIPLY',puff,.10)));ka=skal(r,0,17);sy=M('MULTIPLY',skal(r,74,42),.05)
    e=M('MULTIPLY',M('ADD',yt,sy),st);k=M('MULTIPLY',ka,st*2.2)
    if grann:e=M('MULTIPLY',e,vl('gran'));k=M('MULTIPLY',k,vl('gran'))
    A=n.new('ShaderNodeVectorMath');A.operation='SCALE';A.inputs[0].default_value=yttre;L(e,A.inputs[3]);B=n.new('ShaderNodeVectorMath');B.operation='SCALE';B.inputs[0].default_value=inre;L(k,B.inputs[3]);C=n.new('ShaderNodeVectorMath');C.operation='ADD';L(A.outputs[0],C.inputs[0]);L(B.outputs[0],C.inputs[1]);return C.outputs[0]
GR=[(-185,70,95),(150,110,120),(-120,60,-160),(205,40,-75),(-70,250,235),(-260,220,-40),(270,250,120)];BL=(.07,.22,1.);GN=(.14,.78,.24)
F=[atom((0,0,0),(1,.86,.52),(1.,.58,.07),1.)]+[atom(g,(.55,.75,1.),BL if i%3!=1 else GN,.8,True) for i,g in enumerate(GR)]
ack=F[0]
for g in F[1:]:
    q=n.new('ShaderNodeVectorMath');q.operation='ADD';L(ack,q.inputs[0]);L(g,q.inputs[1]);ack=q.outputs[0]
em=n.new('ShaderNodeEmission');L(ack,em.inputs[0]);L(M('MULTIPLY',vl('styrka'),.0085),em.inputs[1]);L(em.outputs[0],z.ut.inputs['Volume'])
for l in list(z.T.links):
    if l.to_socket==z.ut.inputs['Surface']:z.T.links.remove(l)
c=np.array([[x,y,q] for x in(-460,460) for y in(-560,460) for q in(-330,330)],float);mesh('ruta',c,[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]],z).data.shade_flat()
S3,F3=sfar(3)
def glod(n_,farg,st):
    m=Mat(n_);m.yta(m.emis((*farg,1),st));return m
EL_=[]
for i in range(6):
    o=mesh('e%d'%i,S3,F3,glod('e%d'%i,(.72,.88,1),34));a=rs.normal(size=3);a/=np.linalg.norm(a);b=np.cross(a,[.3,.5,.8]);b/=np.linalg.norm(b);EL_.append((o,b,np.cross(a,b),(26 if i<2 else rs.uniform(56,82)),rs.uniform(.9,1.5)*(1 if i%2 else -1),rs.uniform(0,6.28)))
KA=mesh('karna',S3,F3,glod('ka',(1,.80,.48),26))
BR=kurva((95.2,math.log(2000)),(96.6,math.log(640)),(98.6,math.log(395)),(109.2,math.log(318)),(110.6,math.log(180)),(111.6,math.log(22)),(112.4,math.log(.62)),(113.6,math.log(.0385)))
def pose(t):
    b=math.exp(BR(t));s['vrid']=t*.16;s['gran']=float(np.interp(t,[96,98.5,109,110.6],[1,.75,.55,0]));s['styrka']=float(min(1,(b/230)**1.5)) if b<230 else float(np.interp(b,[318,640,2000],[1,.8,.45]))
    for o,u,v,r,w_,f in EL_:
        a=(t-95)*w_*1.3+f;r2=r*(1+.13*math.sin(t*1.7+f));o.location=(u*math.cos(a)+v*math.sin(a))*r2;o.scale=(b*.0032,)*3
    d=b*LINS/36;KA.scale=(max(b*.0034,.0027),)*3
    kamera((0,0,0),-90+10*math.sin((t-103)*.10),9*math.sin((t-96)*.17)*(1-SM(108,111,t)),b,osk=.0015);return {'bredd':b*1e-12,'pkt':{'karna':(0,0,0),'moln':(-52,-10,-40),'m1':(-85,0,-108),'m2':(85,0,-108)}}
s.cycles.volume_step_rate=1.6;s.cycles.volume_max_steps=110
kor(pose,'t8')
