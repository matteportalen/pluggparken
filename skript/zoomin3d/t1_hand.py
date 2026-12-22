"""Tagning 1: handen (0–27,8 s). Enhet: cm. Handen: Human Base Meshes (Blender Studio, Dan Ulrich, CC0)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
d=np.load(HAR+'/hand.npz');P,Q,fs=d['P'].astype('f8'),d['Q'],d['fs']
k=(P[Q][:,:,1]>-30).all(1);Q=Q[k];fs=fs[k];u,inv=np.unique(Q,return_inverse=True);P=P[u];Q=inv.reshape(-1,4)
C=P[Q].mean(1);sets=lambda *n:np.isin(fs,n)
fn=np.cross(P[Q[:,2]]-P[Q[:,0]],P[Q[:,3]]-P[Q[:,1]]);N=np.zeros_like(P)
for j in range(4):np.add.at(N,Q[:,j],fn)
N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
if (N*(P-P.mean(0))).sum()<0:N=-N
def vm(*n):
    v=np.zeros(len(P));c=np.zeros(len(P));np.add.at(v,Q.ravel(),np.repeat(sets(*n)*1.,4));np.add.at(c,Q.ravel(),1);return v/np.maximum(c,1)
nail=(vm(67,71,75,79,83)>.6)*1.;ce=lambda n:C[sets(n)].mean(0)
fing=[(64,65,66,67),(68,69,70,71),(72,73,74,75),(76,77,78,79),(80,81,82,83)]
led=np.zeros(len(P));axl=P[:,1].copy();rod=np.zeros(len(P))
for f in fing:
    A,B,D=[ce(x) for x in f[:3]];mask=vm(*f[:3])>0
    for p,q in ((A,B),(B,D)):
        ax=(q-p)/np.linalg.norm(q-p);t=((P-(p+q)/2)@ax);g=np.exp(-(t/.36)**2)*mask*SM(.0,.5,N[:,2]);up=g>led;led=np.maximum(led,g);axl=np.where(up,t,axl)
    ax=(B-A)/np.linalg.norm(B-A);rod=np.maximum(rod,.8*np.exp(-(np.linalg.norm(P-(A-ax*2),axis=1)/1.3)**2));rod=np.maximum(rod,.75*np.exp(-(np.linalg.norm(P-ce(f[3]),axis=1)/1.0)**2))
rod=np.maximum(rod,led*.8)
V=[[(1.9,-15),(1.5,-10),(2.2,-7),(1.3,-4.5),(1.5,-2)],[(2.2,-7),(3.3,-5),(3.4,-2.2)],[(-1.6,-14),(-1.0,-9.5),(-1.6,-6.5),(-1.2,-3.6),(-1.4,-1.8)],[(1.5,-10),(.1,-8.2),(-1.6,-6.5)]]
vein=np.zeros(len(P))
for L_ in V:
    L_=np.array(L_,float)
    for _ in range(3):
        m=[L_[0]]
        for i in range(len(L_)-1):m+=[.75*L_[i]+.25*L_[i+1],.25*L_[i]+.75*L_[i+1]]
        L_=np.array(m+[L_[-1]])
    xy=P[:,:2]+.10*np.stack([np.sin(P[:,1]*2.3),np.sin(P[:,0]*3.1)],1);dm=np.full(len(P),9.)
    for p,q in zip(L_[:-1],L_[1:]):
        e=q-p;t=np.clip(((xy-p)@e)/(e@e),0,1);dm=np.minimum(dm,np.linalg.norm(xy-p-t[:,None]*e,axis=1))
    vein=np.maximum(vein,np.exp(-(dm/.21)**2)*SM(.45,.85,N[:,2])*SM(-1.6,-4.2,P[:,1])*(.55+.45*np.sin(P[:,1]*.9+P[:,0])))
P=P+N*(vein*.06)[:,None]
# hud
z=Mat('hud');A=z.attr;M=z.M
wv=z.n.new('ShaderNodeVectorMath');wv.operation='MULTIPLY_ADD';z.L(z.noise(3,3,ut='Color'),wv.inputs[0]);wv.inputs[1].default_value=(.12,)*3;z.L(z.obj(),wv.inputs[2])
def vor(sc,wd,st):
    mp=z.n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=st;z.L(wv.outputs[0],mp.inputs[0]);q=z.n.new('ShaderNodeTexVoronoi');q.feature='DISTANCE_TO_EDGE';q.inputs['Scale'].default_value=sc;z.L(mp.outputs[0],q.inputs['Vector']);return M('DIVIDE',q.outputs[0],wd,True)
f1=vor(7.5,.17,(1,1.25,1));f2=vor(19,.2,(1.2,1,1));f3=vor(62,.2,(1,1.1,1));hud=M('SUBTRACT',1,A('nagel'),True)
cx=z.n.new('ShaderNodeSeparateXYZ');z.L(z.obj(),cx.inputs[0]);cb=z.n.new('ShaderNodeCombineXYZ');z.L(M('MULTIPLY',cx.outputs[0],.55),cb.inputs[0]);z.L(M('MULTIPLY',A('axel'),5.2),cb.inputs[1]);z.L(M('MULTIPLY',cx.outputs[2],.4),cb.inputs[2])
veck=M('MULTIPLY',M('POWER',M('SUBTRACT',1,M('MULTIPLY',M('ABSOLUTE',M('SUBTRACT',z.noise(1,3,cb.outputs[0],dist=.5),.5)),9),True),1.6),A('led'))
b=z.mix(M('MULTIPLY',M('SUBTRACT',z.noise(.9,5),.3),1.6,True),(.60,.315,.205,1),(.76,.47,.335,1))
b=z.mix(M('MULTIPLY',A('rod'),.6),b,(.62,.20,.13,1));b=z.mix(M('MULTIPLY',A('adra'),.38),b,(.40,.33,.33,1));b=z.mix(M('MULTIPLY',M('SUBTRACT',1,f1),.24),b,(.40,.13,.08,1));b=z.mix(M('MULTIPLY',veck,.6),b,(.33,.10,.065,1))
b=z.mix(M('MULTIPLY',M('SUBTRACT',z.noise(6.5,2),.69),6,True),b,(.36,.16,.09,1));b=z.mix(A('nagel'),b,(.76,.43,.34,1))
h=M('ADD',M('MULTIPLY',f1,.0065),M('MULTIPLY',f2,.0036));h=M('ADD',h,M('MULTIPLY',f3,.0009));h=M('SUBTRACT',h,M('MULTIPLY',veck,.045));h=M('ADD',h,M('MULTIPLY',z.noise(45,4),.003));h=M('MULTIPLY',h,hud)
ro=z.n.new('ShaderNodeMix');z.L(A('nagel'),ro.inputs[0]);z.L(M('ADD',.40,M('MULTIPLY',z.noise(9,4),.22)),ro.inputs[2]);ro.inputs[3].default_value=.33
z.p(Base_Color=b,Normal=z.bump(h),Roughness=ro.outputs[0],Subsurface_Weight=1,Subsurface_Radius=(1,.33,.17),Subsurface_Scale=.13,Coat_Weight=M('MULTIPLY',A('nagel'),.12))
o=mesh('hand',P,Q,z,{'nagel':nail,'led':led,'axel':axl,'rod':rod,'adra':vein});sb=o.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=1
# hårstrån
rs=np.random.RandomState(7);dens=np.where((P[:,1]<-2.5)&(N[:,2]>.15),SM(-1,-13,P[:,1])*.9+.1,0)*(.45+.55*SM(2,-4,P[:,0]))
for f in (68,72,76):dens=np.maximum(dens,(vm(f)>.5)*(N[:,2]>.5)*.16)
idx=rs.choice(len(P),1900,p=dens/dens.sum());cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=1;HP=[]
for i in idx:
    nn=N[i];y=np.array([-.55+rs.normal(0,.3),.75,0]);y-=nn*(y@nn);y/=np.linalg.norm(y)+1e-9;ln=rs.uniform(.3,1.0)*(.6 if P[i,1]>-4 else 1);sp=cu.splines.new('POLY');sp.points.add(7);p=P[i]-nn*.02;e=rs.uniform(.45,.95)
    for j in range(8):
        t=j/7;HP.append(p);sp.points[j].radius=.0036*(1-t)**.6+.0004;an=e*(1-.75*t);p=p+(y*math.cos(an)+nn*math.sin(an))*ln/7
HP=np.array(HP);hm=Mat('har').p(Base_Color=(.20,.09,.04,1),Roughness=.35);cu.materials.append(hm.m);ho=bpy.data.objects.new('h',cu);s.collection.objects.link(ho);ho.parent=o
# fingrarna rör sig: varje led vrider allt bortom sig, med mjuk övergång
LED=[]
for f in fing[:4]:
    A_,B_,D_=[ce(x) for x in f[:3]];ax=(B_-A_)/np.linalg.norm(B_-A_)
    LED.append((f,[(A_-ax*1.6,ax,1.),((A_+B_)/2,ax,1.15),((B_+D_)/2,(D_-B_)/np.linalg.norm(D_-B_),.7)],(A_+D_)/2,ax))
def tillhor(X):
    # vilket finger en punkt hör till: närmaste fingeraxel
    D=np.stack([np.linalg.norm((X-c)-np.outer((X-c)@a,a),axis=1) for _,_,c,a in LED],1);return D
def boj(X,vink):
    D=tillhor(X);n=D.argmin(1);Y=X.copy();W=[np.where(n==i,1.,0) for i in range(4)]
    for i,(f,leder,c,a) in enumerate(LED):
        m=W[i]>0;Z=Y[m]
        for (p0,ax,g) in reversed(leder):
            t=(X[m]-p0)@ax;wg=SM(-.55,.55,t)*g*vink[i]
            sid=np.cross(ax,[0,0,1.]);sid/=np.linalg.norm(sid);v=Z-p0;cs,sn=np.cos(wg)[:,None],np.sin(wg)[:,None]
            Z=np.where((t>-.55)[:,None],p0+v*cs+np.cross(sid,v)*sn+np.outer(v@sid,sid)*(1-cs),Z)
        Y[m]=Z
    return Y
area((-14,20,17),(0,0,0),6,26000,(1,.76,.54));area((22,-6,14),(0,0,0),16,3000,(.55,.72,1));area((14,22,-4),(2,0,0),8,9000,(1,.52,.30));himmel((.060,.030,.020),(.008,.011,.018))
MITT=np.array([.45,-5.2]);j=np.argmin(np.linalg.norm(P[:,:2]-MITT,axis=1)+(N[:,2]<.5)*99);PKT=P[j]
BR=kurva((0,math.log(34)),(8.2,math.log(27.5)),(20,math.log(24)),(23.4,math.log(17)),(26,math.log(3.2)),(27.8,math.log(.95)))
FL=kurva((0,0),(22.5,0),(26.2,1),(28,1));sista=[None]
def pose(t):
    ls=1-SM(17,22,t);v=[-ls*(.16+.13*math.sin(t*.95+i*.55)) + .10*ls for i in range(4)];ky=tuple(round(q,4) for q in v)
    if ky!=sista[0]:
        o.data.vertices.foreach_set('co',boj(P,v).astype('f4').ravel());o.data.update();cu.splines.foreach_get if 0 else None
        Y=boj(HP,v)
        for a,sp in enumerate(cu.splines):sp.points.foreach_set('co',np.c_[Y[a*8:a*8+8],np.ones(8)].astype('f4').ravel())
        cu.update_tag();sista[0]=ky
    a=1-SM(2,23,t);M_=Matrix.Rotation(R(8+5*a),3,'X')@Matrix.Rotation(R(-9*a),3,'Y')@Matrix.Rotation(R(-62+7*a),3,'Z');o.rotation_euler=M_.to_euler()
    q=min(max(FL(t),0),1);m=Vector((-1.2,-.3,0)).lerp(M_@Vector(PKT),q);bw=math.exp(BR(t))
    kamera(m,-90,48.4-4*q,bw,osk=.004+.010*q)
    return {'bredd':bw/100,'pkt':{'v':M_@Vector((-4.4,-1.2,0)),'h':M_@Vector((4.6,-1.2,0))}}
kor(pose,'t1')
