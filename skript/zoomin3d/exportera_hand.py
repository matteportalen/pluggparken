"""Handen till den direktritade filmen: hand.npz -> film/zoomin3d/hand.bin (python3 med numpy, från repots rot).
   Samma hand, ådror, rodnad, hårstrån och fingerrörelser som t1_hand.py. Rörelsen sparas som P + D1*v + D2*v*v per finger.
   Handen: Human Base Meshes (Blender Studio, Dan Ulrich, CC0)."""
import numpy as np,json,os
H=os.path.dirname(os.path.abspath(__file__));d=np.load(H+'/hand.npz');P,Q,fs=d['P'].astype('f8'),d['Q'],d['fs']
def SM(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
k=(P[Q][:,:,1]>-30).all(1);Q=Q[k];fs=fs[k];u,inv=np.unique(Q,return_inverse=True);P=P[u];Q=inv.reshape(-1,4)
def norm(P):
    fn=np.cross(P[Q[:,2]]-P[Q[:,0]],P[Q[:,3]]-P[Q[:,1]]);N=np.zeros_like(P)
    for j in range(4):np.add.at(N,Q[:,j],fn)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
C=P[Q].mean(1);sets=lambda *n:np.isin(fs,n);N=norm(P);SG=1
if (N*(P-P.mean(0))).sum()<0:N=-N;SG=-1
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
V=[[(1.9,-15),(1.5,-10),(2.2,-7),(1.3,-4.5),(1.5,-2)],[(2.2,-7),(3.3,-5),(3.4,-2.2)],[(-1.6,-14),(-1.0,-9.5),(-1.6,-6.5),(-1.2,-3.6),(-1.4,-1.8)],[(1.5,-10),(.1,-8.2),(-1.6,-6.5)]];vein=np.zeros(len(P))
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
P=P+N*(vein*.06)[:,None];N=norm(P)*SG
rs=np.random.RandomState(7);dens=np.where((P[:,1]<-2.5)&(N[:,2]>.15),SM(-1,-13,P[:,1])*.9+.1,0)*(.45+.55*SM(2,-4,P[:,0]))
for f in (68,72,76):dens=np.maximum(dens,(vm(f)>.5)*(N[:,2]>.5)*.16)
idx=rs.choice(len(P),1900,p=dens/dens.sum());HP=[]
for i in idx:
    nn=N[i];y=np.array([-.55+rs.normal(0,.3),.75,0]);y-=nn*(y@nn);y/=np.linalg.norm(y)+1e-9;ln=rs.uniform(.3,1.0)*(.6 if P[i,1]>-4 else 1);p=P[i]-nn*.02;e=rs.uniform(.45,.95)
    for j in range(8):
        t=j/7;HP.append(p);an=e*(1-.75*t);p=p+(y*np.cos(an)+nn*np.sin(an))*ln/7
HP=np.array(HP);LED=[]
for f in fing[:4]:
    A_,B_,D_=[ce(x) for x in f[:3]];ax=(B_-A_)/np.linalg.norm(B_-A_);LED.append(([(A_-ax*1.6,ax,1.),((A_+B_)/2,ax,1.15),((B_+D_)/2,(D_-B_)/np.linalg.norm(D_-B_),.7)],(A_+D_)/2,ax))
def finger(X):return np.stack([np.linalg.norm((X-c)-np.outer((X-c)@a,a),axis=1) for _,c,a in LED],1).argmin(1)
def boj(X,v):
    n=finger(X);Y=X.copy()
    for i,(leder,c,a) in enumerate(LED):
        m=n==i;Z=Y[m]
        for p0,ax,g in reversed(leder):
            t=(X[m]-p0)@ax;wg=SM(-.55,.55,t)*g*v;sid=np.cross(ax,[0,0,1.]);sid/=np.linalg.norm(sid);w=Z-p0;cs,sn=np.cos(wg)[:,None],np.sin(wg)[:,None]
            Z=np.where((t>-.55)[:,None],p0+w*cs+np.cross(sid,w)*sn+np.outer(w@sid,sid)*(1-cs),Z)
        Y[m]=Z
    return Y
def ror(X):a,b=boj(X,.15),boj(X,-.15);return (a-b)/.3,(a+b-2*X)/(2*.0225)
D1,D2=ror(P);E1,_=ror(HP);DN=(norm(boj(P,.15))-norm(boj(P,-.15)))*SG/.3
MITT=np.array([.45,-5.2]);j=np.argmin(np.linalg.norm(P[:,:2]-MITT,axis=1)+(N[:,2]<.5)*99)
bl=[];hd={'n':len(P),'q':len(Q),'h':len(idx),'pkt':P[j].tolist(),'d':[]};o=0
def lagg(namn,a,typ,sk):
    global o;b=np.clip(np.round(np.asarray(a)*sk),-32767 if typ=='i2' else -127 if typ=='i1' else 0,{'i2':32767,'i1':127,'u1':255,'u2':65535}[typ]).astype(typ).tobytes();b+=b'\0'*(-len(b)%4);hd['d'].append([namn,typ,sk,o,np.asarray(a).size]);bl.append(b);o+=len(b)
lagg('P',P,'i2',900);lagg('N',N,'i1',127);lagg('D1',D1,'i2',1500);lagg('D2',D2,'i2',1500);lagg('DN',DN,'i1',30);lagg('F',finger(P),'u1',1);lagg('A',np.stack([nail,led,rod,vein],1),'u1',255);lagg('X',np.where(led>.02,axl,0),'i2',900);lagg('I',Q,'u2',1);lagg('H',HP,'i2',900);lagg('HD',E1,'i2',1500);lagg('HF',finger(HP),'u1',1)
j=json.dumps(hd).encode();j+=b' '*(-len(j)%4);open(H+'/../../film/zoomin3d/hand.bin','wb').write(np.uint32(len(j)).tobytes()+j+b''.join(bl));print(hd['n'],hd['q'],os.path.getsize(H+'/../../film/zoomin3d/hand.bin')//1024,'kB',np.abs(P).max(),np.abs(D1).max(),np.abs(D2).max())
