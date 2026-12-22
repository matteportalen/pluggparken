"""Sätter ihop tagningarna till film/zoomin-data.json och färdiga bilder (python3 med Pillow och numpy).
   python3 montera.py <utmapp med t1..t10> <färdiga bilder> <bredd> <datafil> [steg]
   Övergångarna: nästa nivå växer fram ur bildens mitt medan båda zoomar lika fort. Tillbakaresan = hela filmen baklänges."""
import sys,os,json,glob,math
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
IN,UT,BR,DATA=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4];STEG=int(sys.argv[5]) if len(sys.argv)>5 else 1
FPS=24;HO=BR*9//16;TV=147.2;TB=6.6;SLUT=158.2
OV=[('t1','t2',26.75,27.75),('t2','t3',33.1,34.1),('t3','t4',41.25,42.35),('t4','t5',59.1,60.35),('t5','t6',70.0,71.4),('t6','t7',76.2,77.5),('t7','t8',95.4,96.9),('t8','t9',112.45,113.5),('t9','t10',129.3,130.6)]
D={}
for i in range(1,11):
    k='t%d'%i;D[k]={}
    for j in glob.glob(f'{IN}/{k}/data-*.json'):D[k].update({int(a):b for a,b in json.load(open(j)).items()})
FK={k:np.array(sorted(v)) for k,v in D.items()}
def nara(k,f):
    a=FK[k];return int(a[np.abs(a-f).argmin()])  # miniatyrer har bara var fjärde bild
yy,xx=np.mgrid[0:HO,0:BR];RAD=np.hypot((xx-BR*.56)/BR,(yy-HO*.5)/BR)/.62
def sm(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def bild(k,f,zoom=1.):
    m=Image.open(f'{IN}/{k}/{nara(k,f):05d}.jpg').convert('RGB')
    if abs(zoom-1)>.004:
        w,h=m.size;cx,cy=w*.56,h*.5;m=m.transform((w,h),Image.AFFINE,(1/zoom,0,cx-cx/zoom,0,1/zoom,cy-cy/zoom),Image.BICUBIC)
    return m.resize((BR,HO),Image.LANCZOS) if m.size!=(BR,HO) else m
def lage(f):
    t=f/FPS;k='t1'
    for a,b,x,y in OV:
        if x<=t<=y:return a,b,(t-x)/(y-x)
        if t>y:k=b
    return k,None,0
def bredd(f):
    a,b,u=lage(f);l=math.log(D[a][nara(a,f)]['b'])
    return l if not b else l*(1-u)+math.log(D[b][nara(b,f)]['b'])*u
def ruta(f):
    a,b,u=lage(f)
    if not b:return bild(a,f)
    # båda skalas till samma bildbredd, så att zoomen inte hoppar
    L=bredd(f);za=math.exp(math.log(D[a][nara(a,f)]['b'])-L);zb=math.exp(math.log(D[b][nara(b,f)]['b'])-L);A=np.asarray(bild(a,f,max(za,1.)),'f4')
    # den som skulle krympas får inga tomma kanter (minst 1)
    B=np.asarray(bild(b,f,max(zb,1.)),'f4');w=sm(sm(u)*1.9-RAD*.9)[...,None];return Image.fromarray((A*(1-w)+B*w+.5).clip(0,255).astype('u1'))
os.makedirs(UT,exist_ok=True);F=[f for f in range(0,round(SLUT*FPS)) ]
FR=[f for f in range(0,round(TV*FPS))]
Lb={f:bredd(f) for f in FR if f%STEG==0};lz=np.array([Lb[f] for f in sorted(Lb)]);fz=np.array(sorted(Lb))
def ease(u):u=min(max(u,0),1);return 4*u**3 if u<.5 else 1-(-2*u+2)**3/2
def kalla(f):
    """vilken bild i framåtfilmen som visas i ruta f (tillbakaresan går baklänges med jämn fart i storlek)"""
    if f<round(TV*FPS):return f
    u=ease((f/FPS-TV)/TB);T0=round(8.2*FPS);# jämn blandning av tid och storlek: annars står bilden still där kameran stått still
    L=lz[-1]+(lz[0]-lz[-1])*u;g=np.maximum.accumulate(lz[::-1])[::-1]+(-fz*2e-5);return int(np.interp(-L,-g,fz)) if u<1 else 0
def gor(f):
    fil=f'{UT}/{f:05d}.jpg'
    if os.path.exists(fil):return
    k=kalla(f);k=k//STEG*STEG;ruta(k).save(fil,quality=95,subsampling=0)
with ThreadPoolExecutor(6) as e:list(e.map(gor,F[::STEG]))
# data till spelaren: bildbredd (log10 meter) och etiketternas punkter, 6 gånger i sekunden
H=4;b=[round(lz[np.searchsorted(fz,min(kalla(f)//STEG*STEG,fz[-1]))]/math.log(10),3) for f in range(0,round((TV+TB)*FPS)+1,H)]
W={'t1':(2,16),'t2':(28.5,32.2),'t3':(35,39.4),'t4':(45,56.8),'t5':(61,67),'t6':(73.4,76.3),'t8':(98,109.4),'t9':(114.5,127),'t10':(132.2,147.2)};P={}
for k,(x,y) in W.items():
    r=[f for f in range(round(x*FPS),round(y*FPS),H) ]
    if r:
        for n in D[k][nara(k,r[0])]['p']:P[k+'.'+n]={'t':round(r[0]/FPS,3),'p':[q for f in r for q in [round(v,3) for v in D[k][nara(k,f)]['p'][n]]]}
json.dump({'hz':FPS/H,'b':b,'p':P},open(DATA,'w'),separators=(',',':'));print('klart',len(F[::STEG]),'rutor',os.path.getsize(DATA)//1024,'kB')
