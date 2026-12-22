"""Tagning 2: hudens yta (26,6–34,2 s). Enhet: mm."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bas import *
def voro(x,y,k,j=.8):
    ix,iy=np.floor(x),np.floor(y);b=np.full(x.shape,9.);bx=np.zeros_like(x);by=np.zeros_like(x);idv=np.zeros_like(x);pts=[]
    for a in range(-2,3):
        for c in range(-2,3):
            px=ix+a+.5+j*(rnd(ix+a,iy+c,k)-.5)-x;py=iy+c+.5+j*(rnd(ix+a,iy+c,k+9)-.5)-y;d=px*px+py*py;pts.append((px,py));m=d<b;b=np.where(m,d,b);bx=np.where(m,px,bx);by=np.where(m,py,by);idv=np.where(m,rnd(ix+a,iy+c,k+5),idv)
    e=np.full(x.shape,9.)
    for px,py in pts:
        dx,dy=px-bx,py-by;l=np.sqrt(dx*dx+dy*dy);e=np.where(l>1e-4,np.minimum(e,(.5*(px+bx)*dx+.5*(py+by)*dy)/np.maximum(l,1e-4)),e)
    return e,idv
N=1300;u=np.linspace(-1,1,N);g=lambda a,b:np.sinh(u*b)/np.sinh(b)*a
X,Y=np.meshgrid(g(26,2.2),g(26,2.2)+4)
def H(X,Y):
    wx=X+.7*(fbm(X*.9,Y*.9,3,3)-.5);wy=Y+.7*(fbm(X*.9,Y*.9,3,17)-.5)
    e1,_=voro(wx*.95+wy*.35,wy*1.25-wx*.2,1);e2,_=voro(wx*2.9,wy*3.3,31);e3,i3=voro(wx*9,wy*10,51,.9);p=lambda e,w:1-np.exp(-(e/w)**1.3)
    h=.072*p(e1,.12)+.025*np.sqrt(np.clip(e1,0,1))+.030*p(e2,.10)+.008*p(e3,.16)+.010*(i3-.5)*p(e3,.2)
    return h+.45*(fbm(X*.22,Y*.22,2,70)-.5)+.02*(fbm(X*7,Y*7,3,80)-.5),e1,e2
Z,e1,e2=H(X,Y);rs=np.random.RandomState(4)
har=[(-1.55,3.1),(1.9,4.6),(-3.2,6.2),(3.9,7.5),(.4,8.6),(-1.9,10.2),(2.4,11.2),(-5,9.4),(5.6,10.6),(-3.9,12.8),(.8,13.2),(-5.6,3.5),(5.4,3.2),(-3.6,.2),(3.4,.4),(-7.5,6.5),(8,6),(0.6,-2),(-6.5,-1.5),(6.5,-1.2),(-8,12),(7.6,13.5),(-1,16.5),(4,17)]
for hx,hy in har:
    d=np.sqrt((X-hx)**2+(Y-hy)**2);Z=Z-.28*np.exp(-(d/.11)**2)+.10*np.exp(-((d-.24)/.13)**2)
for _ in range(110):
    hx,hy=rs.uniform(-9,9),rs.uniform(-3,16);d=np.sqrt((X-hx)**2+(Y-hy)**2);Z=Z-.09*np.exp(-(d/.06)**2)
z=Mat('hud');b=z.mix(z.M('MULTIPLY',z.M('SUBTRACT',z.attr('flack'),.3),2.6,True),(.64,.33,.215,1),(.80,.50,.365,1));b=z.mix(z.M('MULTIPLY',z.attr('fara'),.5),b,(.46,.16,.10,1));n1=z.noise(26,6)
h=z.M('ADD',z.M('MULTIPLY',n1,.35),z.M('MULTIPLY',z.noise(120,4),.10))
z.p(Base_Color=b,Normal=z.bump(h,.02,1),Roughness=z.M('ADD',.38,z.M('MULTIPLY',n1,.3)),Subsurface_Weight=.9,Subsurface_Radius=(1,.32,.16),Subsurface_Scale=.28,Coat_Weight=.05,Coat_Roughness=.25)
mesh('hud',np.stack([X,Y,Z],-1).reshape(-1,3),rutnat(N,N),z,{'fara':np.clip(np.exp(-e1/.10)+.35*np.exp(-e2/.08),0,1).ravel(),'flack':np.clip(fbm(X*.6,Y*.6,4,90),0,1).ravel()})
hm=Mat('har').p(Base_Color=(.11,.045,.018,1),Roughness=.32,Coat_Weight=.4);HA=[]
for k,(hx,hy) in enumerate(har):
    cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=5;sp=cu.splines.new('POLY');K=36;sp.points.add(K-1)
    ln=rs.uniform(4.5,7);dr=rs.uniform(-.5,.35)+1.15;z0=float(H(np.array([hx]),np.array([hy]))[0][0])-.35;x=y=0;zz=0;el=1.15
    for j in range(K):
        t=j/(K-1);sp.points[j].co=(x,y,zz,1);sp.points[j].radius=.050*(1-t)**.55+.002;st=ln/K;e=el*(1-t*.95);x+=math.cos(e)*math.cos(dr)*st;y+=math.cos(e)*math.sin(dr)*st;zz+=math.sin(e)*st;dr+=.012*math.sin(k)
    cu.materials.append(hm.m);ho=bpy.data.objects.new('h',cu);ho.location=(hx,hy,z0);s.collection.objects.link(ho);HA.append(ho)
area((-10,15,5.5),(0,4,0),3,4600,(1,.74,.50));area((9,-4,12),(0,4,0),9,1500,(.86,.88,1));area((3,20,3),(0,8,0),5,900,(1,.55,.35));himmel((.045,.026,.022))
BR=kurva((26.6,math.log(24)),(27.8,math.log(9.5)),(29.4,math.log(6.6)),(32,math.log(5.4)),(33.1,math.log(1.55)),(34.2,math.log(.72)))
EL=kurva((26.6,46),(27.6,42),(29.6,21),(31.8,19),(33.3,46),(34.2,58));MY=kurva((26.6,3.6),(29.4,3.9),(32,4.2),(33.4,4.05),(34.2,4.05))
MX=0.15;MZ=float(H(np.array([MX]),np.array([4.05]))[0][0])
def pose(t):
    for i,h in enumerate(HA):h.rotation_euler=(.035*math.sin(t*1.1+i*1.7),.03*math.sin(t*.8+i),0)
    b=math.exp(BR(t));kamera((MX,MY(t),MZ),-90+3*math.sin(t*.25),EL(t),b,osk=.014)
    hx,hy=har[0];hx2,hy2=har[1];return {'bredd':b/1000,'pkt':{'har':(hx+.06,hy+.35,float(H(np.array([hx]),np.array([hy]))[0][0])+.9),'fara':(1.05,2.75,0.05)}}
kor(pose,'t2')
