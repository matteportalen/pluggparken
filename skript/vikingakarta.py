# Vikingaresans karta: Natural Earth (public domain) -> LAEA Europa (EPSG:3035)
import json,numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from pyproj import Transformer
from scipy import ndimage as nd
from shapely.geometry import shape,LineString
Image.MAX_IMAGE_PIXELS=None
import os,sys
O=(sys.argv[1] if len(sys.argv)>1 else 'ne').rstrip('/')+'/'  # mapp med Natural Earth-filerna
REPO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','vikingatiden','')
X0,Y1,K,W,H=2520,5330,1.25,3520,2640   # km vänster, km överst, km per pixel
T=Transformer.from_crs(4326,3035,always_xy=True);TI=Transformer.from_crs(3035,4326,always_xy=True)
def px(lon,lat):
    x,y=T.transform(lon,lat);return((x/1000-X0)/K,(Y1-y/1000)/K)
# raster
import glob
r=Image.open(glob.glob(O+'hyp/**/*.tif',recursive=True)[0]);RW,RH=r.size;print(RW,RH)
gx,gy=np.meshgrid(np.arange(W)+.5,np.arange(H)+.5)
lon,lat=TI.transform((X0+gx*K)*1000,(Y1-gy*K)*1000)
u=(lon+180)/360*RW-.5;v=(90-lat)/180*RH-.5
bx=(int(u.min())-3,int(v.min())-3,int(u.max())+4,int(v.max())+4);src=np.asarray(r.crop(bx).convert('RGB')).astype(np.float32)
img=np.stack([nd.map_coordinates(src[...,c],[v-bx[1],u-bx[0]],order=1,mode='nearest') for c in range(3)],-1)
# land som polygoner, dubbel upplösning
S=2
def ritaP(d,geom,f,h=None):
    for p in (geom.geoms if geom.geom_type=='MultiPolygon' else [geom]):
        def q(r):
            a=np.array(r.coords);x,y=T.transform(a[:,0],a[:,1]);return[((i/1000-X0)/K*S,(Y1-j/1000)/K*S) for i,j in zip(x,y)]
        e=q(p.exterior)
        if not np.isfinite(np.array(e)).all():continue
        d.polygon(e,fill=f)
        for i in p.interiors:d.polygon(q(i),fill=255-f if h is None else h)
from shapely.geometry import box
clip=box(-45,30,75,80)
L=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(L)
for f in('ne_10m_land','ne_10m_minor_islands'):
    for x in json.load(open(O+f+'.json'))['features']:
        g=shape(x['geometry']).buffer(0).intersection(clip)
        if g.is_empty:continue
        for p in (g.geoms if hasattr(g,'geoms') else [g]):
            if p.geom_type=='Polygon':ritaP(d,p,255)
lakes=Image.new('L',(W*S,H*S),0);dl=ImageDraw.Draw(lakes);dam=Image.new('L',(W*S,H*S),0);dd=ImageDraw.Draw(dam)
for x in json.load(open(O+'ne_10m_lakes.json'))['features']:
    g=shape(x['geometry']).buffer(0).intersection(clip)
    if g.is_empty:continue
    res='eserv' in (x['properties'].get('featurecla') or '')
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type=='Polygon':ritaP(dd if res else dl,p,255)
def linje(D,pts,b,f):
    q=[tuple(c*S for c in px(*p)) for p in pts];D.line(q,fill=f,width=int(b*S),joint='curve')
    for c in(q[0],q[-1]):r=b*S/2;D.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r],fill=f)
# vatten som är för smala på kartan (ritas bredare än i verkligheten)
SUND={'mälaren':[(18.9,59.2),(18.45,59.33),(18.05,59.33),(17.8,59.36),(17.62,59.32)],'södertälje':[(17.6,59.3),(17.62,59.18),(17.7,58.95),(17.8,58.75)],
 'öresund':[(12.55,56.2),(12.66,56.03),(12.72,55.9),(12.75,55.6),(12.7,55.35)],'schlei':[(9.62,54.53),(9.85,54.62),(10.05,54.68),(10.3,54.7)],
 'humber':[(-1.0,53.93),(-1.05,53.78),(-.85,53.7),(-.4,53.72),(0.0,53.62),(.4,53.6)],'bosporen':[(28.97,40.95),(29.02,41.08),(29.1,41.2),(29.2,41.4)],
 'weichsel':[(19.45,54.1),(19.6,54.3),(19.75,54.45),(19.7,54.62)],'neva':[(29.7,59.97),(30.3,59.93),(30.7,59.8),(31.05,59.95),(31.3,60.1)]}
for p in SUND.values():linje(d,p,5,0)
L=np.asarray(L).astype(np.float32)/255;lk=np.asarray(lakes).astype(np.float32)/255;dm=np.asarray(dam)>0
ner=lambda a:a.reshape(H,S,W,S).mean((1,3))
land=ner(L);ilm=Image.new('L',(W*S,H*S),0);ImageDraw.Draw(ilm).polygon([tuple(c*S for c in px(*q)) for q in[(31.05,58.35),(31.2,58.45),(31.45,58.42),(31.65,58.25),(31.5,58.12),(31.2,58.12)]],fill=255);lk=np.maximum(lk,np.asarray(ilm.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)/255);sjo=ner(lk)*land;damm=ner(dm.astype(np.float32))>0
# landfärg: fyll i där rastret är vatten
rr,gg,bb=img[...,0],img[...,1],img[...,2];vat=(bb>rr+26)&(bb>gg+2)
dalig=vat|(land<.98)|nd.binary_dilation(damm,iterations=2)
idx=nd.distance_transform_edt(dalig,return_distances=False,return_indices=True)
lf=img[idx[0],idx[1]];sm=np.stack([nd.gaussian_filter(lf[...,c],2.2) for c in range(3)],-1);lf=np.where(dalig[...,None],sm,lf)
g=lf.mean(-1,keepdims=True);lf=g+(lf-g)*1.18;lf=(lf-128)*1.06+124;lf*=np.array([1.05,1.0,.86])
# hav: ljust vid kusten, djupare längre ut
ut=nd.distance_transform_edt(land<.5);t=1-np.exp(-ut/62);t=nd.gaussian_filter(t,3)
A=np.array([150,212,222.]);B=np.array([72,150,192.]);C=np.array([38,104,158.])
t2=np.clip(ut/330,0,1)[...,None]**.8;hav=(A+(B-A)*t[...,None]);hav=hav+(C-hav)*t2*.8
rng=np.random.default_rng(3);n=sum(nd.zoom(rng.normal(size=(H//s+2,W//s+2)),s,order=1)[:H,:W]*w for s,w in((160,3),(60,2)));hav+=n[...,None]
sjof=np.array([112,184,206.])
ut_=hav*(1-land[...,None])+lf*land[...,None];ut_=ut_*(1-sjo[...,None])+sjof*sjo[...,None]
torr=land*(1-sjo)
# skum och strandlinje
kant=nd.gaussian_filter(torr,.8);e=np.hypot(nd.sobel(kant,0),nd.sobel(kant,1))/4;e=np.clip(e*2.6,0,1)[...,None]
skum=np.clip(1-np.abs(ut-3.5)/2.2,0,1)[...,None]*.28;ut_=ut_*(1-skum)+np.array([235,250,250.])*skum
ut_=ut_*(1-e*.62)+np.array([58,72,60.])*e*.62
im=Image.fromarray(np.clip(ut_,0,255).astype(np.uint8))
# floder som går att segla på
def spline(p,n=10):
    p=np.array([px(*q) for q in p]);P=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,e=P[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3))
    o.append(P[-2]);return np.array(o)
FLOD={'volchov':[(32.33,60.25),(32.34,60.14),(32.3,59.997),(32.0,59.75),(32.02,59.47),(31.75,59.2),(31.55,58.9),(31.3,58.65),(31.29,58.49)],
 'lovat':[(31.29,58.49),(31.33,58.3),(31.35,58.1),(31.6,57.85),(31.35,57.5),(31.1,57.15),(30.65,56.8),(30.53,56.34),(30.6,56.0),(30.75,55.7),(30.72,55.42),(31.1,55.15),(31.5,54.95),(31.87,54.78)],
 'dnepr':[(31.87,54.78),(31.3,54.6),(30.6,54.55),(30.4,54.25),(30.33,53.9),(30.1,53.5),(30.1,53.1),(30.05,52.7),(30.6,52.35),(30.8,52.0),(30.65,51.6),(30.55,51.2),(30.52,50.8),(30.52,50.45),(30.75,50.1),(31.35,49.85),(31.9,49.5),(32.6,49.25),(33.3,49.05),(33.9,48.8),(34.6,48.55),(35.05,48.45),(35.15,48.1),(35.1,47.8),(34.7,47.5),(34.1,47.45),(33.6,47.1),(33.3,46.8),(32.7,46.63),(32.2,46.53),(31.6,46.5),(31.3,46.3)],
 'volga':[(32.33,60.25),(32.8,60.45),(33.6,60.75),(34.4,60.95),(35.1,60.95),(35.7,60.9),(36.4,60.85),(37.0,60.55),(37.5,60.2),(38.0,60.0),(38.2,59.6),(38.35,59.1),(38.5,58.5),(38.75,58.1),(39.8,57.65),(40.9,57.75),(41.9,57.5),(42.6,57.3),(43.2,56.8),(44.0,56.32),(45.0,56.1),(46.0,56.12),(47.2,56.13),(48.3,55.85),(48.95,55.6),(49.1,55.2),(49.06,54.98)]}
SM={k:spline(v) for k,v in FLOD.items()}
big=im.resize((W*2,H*2),Image.LANCZOS);D=ImageDraw.Draw(big)
for b,f in((15,(70,92,84)),(11,(112,184,206))):
    for P in SM.values():D.line([tuple(q*2) for q in P],fill=f,width=b,joint='curve')
im=big.resize((W,H),Image.LANCZOS)
import os;os.makedirs(REPO+'karta',exist_ok=True)
im.save(REPO+'karta/karta.webp',quality=74,method=6);im.save(O+'karta.png')
# mask för vattnet, 2,5 km per pixel
vatten=(land<.5);lb,nn=nd.label(vatten);x,y=px(19.5,58);vatten=lb==lb[int(y),int(x)]
x,y=px(33,43.5);vatten|=lb==lb[int(y),int(x)];x,y=px(31.5,60.8);l2,_=nd.label((sjo>.5));lad=l2==l2[int(y),int(x)];vatten|=lad
m=vatten.reshape(H//2,2,W//2,2).mean((1,3))>=.5;Image.fromarray((m*255).astype(np.uint8)).convert('1').save(REPO+'karta/vatten.png',optimize=True)
json.dump({'X0':X0,'Y1':Y1,'K':K,'W':W,'H':H,'flod':{k:[[round(a,1),round(b,1)] for a,b in v] for k,v in SM.items()}},open(O+'flod.json','w'))
HAMN=dict(birka=(17.545,59.335),paviken=(18.1,57.44),hedeby=(9.565,54.491),kaupang=(10.1,59.03),jorvik=(-1.08,53.96),dublin=(-6.26,53.345),island=(-21.94,64.147),truso=(19.45,54.06),ladoga=(32.3,59.997),holmgard=(31.29,58.49),gnezdovo=(31.87,54.78),konugard=(30.52,50.45),miklagard=(28.98,41.01),bulgar=(49.06,54.98))
print({k:[round(c) for c in px(*v)] for k,v in HAMN.items()});print(os.path.getsize(REPO+'karta/karta.webp'),os.path.getsize(REPO+'karta/vatten.png'))

# seglingsmasken: ta bort småöar till havs och gör vattnet en ruta bredare, så att skeppet inte fastnar
M=np.asarray(Image.open(REPO+'karta/vatten.png').convert('L'))>127;l,_=nd.label(~M);st=np.bincount(l.ravel());bort=st<45;bort[0]=False;atta=np.ones((3,3))
w,_=nd.label(M,atta);hav=(np.bincount(w.ravel())>3000)[w]&M;M=nd.binary_dilation(hav|(bort[l]&nd.binary_dilation(hav,iterations=8)),atta);w,_=nd.label(M,atta);M=(np.bincount(w.ravel())>3000)[w]&M
Image.fromarray((M*255).astype(np.uint8)).convert('1').save(REPO+'karta/vatten.png',optimize=True)
json.dump(json.load(open(O+'flod.json'))['flod'],open(O+'floder.json','w'),separators=(',',':'))  # klistras in i floder.js

