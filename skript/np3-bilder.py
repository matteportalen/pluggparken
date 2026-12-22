"""Klipper ut illustrationerna ur de gamla provens PDF:er till np3/bilder/ (webp).
Kör: python3 skript/np3-bilder.py  (kräver pdftoppm och Pillow)
Koordinaterna är mätta på provsidan i 660 enheters bredd, med 30/34 enheter avskurna till vänster/upptill."""
import subprocess, tempfile, os
from PIL import Image, ImageChops
ROT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','np3')
K={ # namn: (prov, sida, x0,y0,x1,y1)
'troj':('2019-B',7,75,95,140,232),'kaniner':('2019-C',3,428,290,582,372),
'undulat':('2019-C',4,472,40,535,160),'marsvin':('2019-C',4,432,545,532,612),
'brunkanin':('2019-C',5,445,30,550,118),'nova':('2019-D',4,110,340,180,522),
'kalender1':('2019-D',4,445,582,550,712),'glas':('2019-D',5,75,45,210,172),
'fagelfro':('2019-D',6,443,42,550,150),'akvarietom':('2019-D',6,78,384,220,474),'hink10':('2019-D',6,464,490,540,582),
'fiskar':('2019-E',3,465,86,585,184),'ben':('2019-E',4,465,42,540,142),'kaninhopp':('2019-E',5,76,34,362,190),
'akvarium':('2019-E',6,444,60,582,160),
'ekv6':('2019-G',5,77,42,277,201),'fisk':('2019-G',5,118,284,174,316),'mus':('2019-G',5,116,342,176,376),'katt':('2019-G',5,108,402,181,449),
'ekv7':('2019-G',5,77,513,322,672),'papegoja':('2019-G',5,85,738,118,800),
'ekv8':('2019-G',6,77,42,306,212),'apple':('2019-G',6,128,298,162,336),'morot':('2019-G',6,117,372,174,410),'benikon':('2019-G',6,116,448,174,484),
'rastbod':('2020-B',3,335,124,480,264),'sport':('2020-B',4,365,496,586,752),
'langdhopp':('2020-B',5,384,522,576,642),'rodboll':('2020-C',3,505,560,554,612),'tips':('2020-C',4,470,543,556,690),
'pennor':('2020-C',5,486,74,544,172),'hylla':('2020-D',3,232,108,524,202),
'bokhylla':('2020-E',3,460,40,558,132),'fotboll':('2020-E',4,488,380,560,444),'lada16':('2020-E',5,408,378,526,464),'hopprep':('2020-E',6,452,494,572,564),
'pil':('2020-G',3,400,48,572,220),'bolltavla':('2020-G',4,84,38,424,226),'vagen':('2020-G',5,75,76,577,206),
'pizza1':('2020-G',5,476,466,564,550),'pizza2':('2020-G',5,476,566,564,642),'pizza3':('2020-G',5,476,664,564,714),'pizza4':('2020-G',5,476,731,564,810),
'spade':('2020-G',6,118,238,174,292),'kratta':('2020-G',6,95,308,200,342),'hink':('2020-G',6,124,360,172,412),'flagga':('2020-G',6,424,540,560,716),
'boll':('2021-B',6,154,210,179,235),'krona':('2021-B',6,434,116,459,142),'blomma':('2021-B',6,318,177,348,205),'ballong':('2021-B',6,212,82,232,110),
'ekv21':('2021-B',7,77,41,304,211),'banan':('2021-B',7,114,446,172,482),
'gosedjur':('2021-C',3,483,600,552,674),'ask':('2021-C',4,490,40,560,94),
'vaskor':('2021-D',2,90,78,436,412),'tag':('2021-D',3,86,116,542,324),
'ryggsack':('2021-D',6,103,126,186,214),'tofflor':('2021-D',6,228,98,294,164),'gem':('2021-D',6,332,150,416,186),'biljett':('2021-D',6,93,236,180,294),'juice':('2021-D',6,232,268,290,366),'bok':('2021-D',6,338,221,416,292),
'vagar':('2021-D',7,84,36,588,170),'far':('2021-E',3,466,50,562,132),'plommon':('2021-E',5,518,328,584,396),'sten':('2021-F',2,136,142,167,166),
'ko':('2021-G',2,86,78,434,242),'springer':('2021-G',4,455,34,572,166),'blomlada':('2021-G',6,86,117,342,292),'papper':('2021-G',6,84,536,476,690),
'klubbor':('2022-B',6,80,99,352,196),'pasar':('2022-B',6,98,452,386,582),'amfotboll':('2022-C',4,84,46,516,177),'tennis':('2022-C',4,84,330,516,432),
'troj2':('2022-D',4,228,330,302,416),'kalender5':('2022-D',4,444,516,536,628),'vattenflaska':('2022-D',5,464,56,532,190),
'simmare':('2022-E',4,434,464,550,518),'tavla3':('2022-E',5,424,146,572,304),'kon':('2022-E',5,460,403,536,510),
# 2023 och framåt: hela sidans mått, ingenting avskuret
'kotte':('2023-B',4,286,132,315,170),'lov1':('2023-B',4,126,117,159,180),'lov2':('2023-B',4,126,438,165,499),'lov3':('2023-B',4,126,765,178,824),'pinne':('2023-B',4,126,704,198,742),
'filt1':('2023-C',3,135,149,398,346),'regn':('2023-C',3,424,146,610,281),'filt2':('2023-C',3,138,509,404,697),
'stega':('2023-D',5,472,89,593,212),'skor1':('2023-D',5,149,204,624,262),'skor2':('2023-D',5,149,425,624,514),'sudd':('2023-D',6,115,119,619,267),
'larv':('2023-D',7,404,84,544,163),'lupp':('2023-D',7,118,352,516,567),
'blommor':('2023-E',4,530,471,620,557),'larv2':('2023-E',5,451,131,594,189),'ladaluppar':('2023-E',5,473,536,584,631),'fika':('2023-E',6,400,142,634,228),
'stickor':('2023-G',3,415,77,500,148),'kfagel':('2023-G',3,490,149,568,214),'kmyra':('2023-G',3,490,228,570,288),'krav':('2023-G',3,474,300,586,360),'kspindel':('2023-G',3,491,369,571,444)}
DPI=300
def main():
    ut=os.path.join(ROT,'bilder');os.makedirs(ut,exist_ok=True);cache={};tot=0
    with tempfile.TemporaryDirectory() as t:
        for n,(p,s,x0,y0,x1,y1) in K.items():
            if (p,s) not in cache:
                f=f'{t}/{p}-{s}';subprocess.run(['pdftoppm','-r',str(DPI),'-f',str(s),'-l',str(s),'-singlefile','-png',f'{ROT}/prov/{p}.pdf',f],check=True)
                cache[p,s]=Image.open(f+'.png').convert('RGB')
            im=cache[p,s];k=im.width/660;ox,oy=(0,0) if p>='2023' else (30,34)
            b=im.crop([int(v*k) for v in (x0+ox,y0+oy,x1+ox,y1+oy)])
            if n=='skor1':b.paste('white',(int(b.width*.45),0,b.width,int(b.height*.3)))
            d=ImageChops.difference(b,Image.new('RGB',b.size,'white')).convert('L').point(lambda v:255 if v>14 else 0)
            bb=d.getbbox()
            if bb:b=b.crop((max(0,bb[0]-3),max(0,bb[1]-3),min(b.width,bb[2]+3),min(b.height,bb[3]+3)))
            if b.width>900:b=b.resize((900,round(b.height*900/b.width)),Image.LANCZOS)
            f=f'{ut}/{n}.webp';b.save(f,quality=84,method=6);tot+=os.path.getsize(f)
    print(len(K),'bilder',tot//1024,'kB')
if __name__=='__main__':main()
