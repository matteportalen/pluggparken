/* Handstil: bokstävernas penndrag (MPGlyfer). Egna ritningar, inget kopierat.
   Koordinater: överlinje y=0, mittlinje y=50, baslinje y=100, nedre linje y=150. Ringar och prickar över bokstaven har negativt y.
   Ett penndrag är en lista med punkter [x,y], eller {dot:[x,y]} för en prick. Stilarna: "tryck" (tryckbokstäver) och "skrift" (skrivstil, lutande med utgångssvep).
   MPGlyfer.get(stil,tecken) ger penndragen, MPGlyfer.GROUPS grupperna, MPGlyfer.PRE förövningarna. */
window.MPGlyfer=(()=>{
const D=Math.PI/180;
const arc=(cx,cy,rx,ry,a0,a1)=>{const n=Math.max(6,Math.ceil(Math.abs(a1-a0)/9)),p=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D;p.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)]);}return p;};
const L=(...c)=>{const p=[];for(let i=0;i<c.length;i+=2)p.push([c[i],c[i+1]]);return p;};
const J=(...parts)=>{const o=[];parts.forEach(pt=>pt.forEach((q,i)=>{const l=o[o.length-1];if(i===0&&l&&Math.hypot(l[0]-q[0],l[1]-q[1])<2)return;o.push(q);}));return o;};
const dot=(x,y)=>({dot:[x,y]});
const CR=(P,n)=>{n=n||8;const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(d=>.5*((2*p1[d])+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3)));}}o.push(P[P.length-1].slice());return o;};   // jämn kurva genom punkterna
const S=(w,h,y0)=>J(arc(w/2,y0+h*.25,w*.47,h*.25,-30,-270),arc(w/2,y0+h*.75,w*.5,h*.25,-90,150));
const bowl=(x,y0)=>J(L(x,y0,x+24,y0),arc(x+24,y0+26,26,26,-90,90),L(x+24,y0+52,x,y0+52));
// Äkta droppform i ett mjukt svep för a, d, g, q (spetsen uppe vid stapeln) och b, p (mjuk uppgång från stapeln)
const DROP_L=()=>CR([[36,52],[25,50],[12,56],[2,72],[3,90],[14,100],[27,96],[34,82],[36,64],[36,52]],6);
const DROP_R=()=>CR([[0,74],[3,60],[12,51],[24,52],[34,64],[35,82],[26,97],[13,100],[4,95],[0,88]],6);

/* ---------- tryckbokstäver, stora ---------- */
const CAP={
A:()=>[L(35,0,0,100),L(35,0,70,100),L(11,68,59,68)],
B:()=>[L(0,0,0,100),J(L(0,0,28,0),arc(28,25,26,25,-90,90),L(28,50,0,50,30,50),arc(30,75,28,25,-90,90),L(30,100,0,100))],
C:()=>[arc(30,50,30,50,-42,-318)],
D:()=>[L(0,0,0,100),J(L(0,0,22,0),arc(22,50,34,50,-90,90),L(22,100,0,100))],
E:()=>[J(L(0,0,0,100),L(0,100,48,100)),L(0,0,48,0),L(0,50,40,50)],   // som ett L, sedan övre och mittre strecket
F:()=>[L(0,0,0,100),L(0,0,48,0),L(0,50,40,50)],
G:()=>[arc(30,50,30,50,-42,-335),L(34,54,58,54,58,98)],   // 1: C-bågen moturs, 2: tvärstreck höger + ner till baslinjen
H:()=>[L(0,0,0,100),L(60,0,60,100),L(0,50,60,50)],
I:()=>[L(0,0,0,100)],
J:()=>[J(L(36,0,36,72),arc(18,72,18,28,0,170))],
K:()=>[L(0,0,0,100),L(56,0,2,52,58,100)],   // två rörelser: stammen, sedan armen och benet i ett drag
L:()=>[J(L(0,0,0,100),L(0,100,44,100))],
M:()=>[L(10,0,0,100),L(10,0,42,100,74,0,84,100)],   // 1: vänster ben ner, 2: ner till baslinjen, upp och ner höger ben
N:()=>[L(0,0,0,100),L(0,0,62,100,62,0)],   // 1: vänster stapel ner, 2: snett ner och rakt upp
O:()=>[arc(30,50,30,50,-90,-450)],
P:()=>[L(0,0,0,100),bowl(0,0)],
Q:()=>[arc(30,50,30,50,-90,-450),L(40,74,62,102)],
R:()=>[L(0,0,0,100),J(bowl(0,0),L(0,52,22,52,56,100))],
S:()=>[S(52,100,0)],
T:()=>[L(32,0,32,100),L(0,0,64,0)],   // 1: stammen ner, 2: taket vänster → höger
U:()=>[J(L(0,0,0,64),arc(30,64,30,36,180,0),L(60,64,60,0))],
V:()=>[L(0,0,32,100,64,0)],
W:()=>[L(0,0,22,100,44,0,66,100,88,0)],   // mittspetsen ända upp till överlinjen
X:()=>[L(60,0,0,100),L(0,0,60,100)],   // 1: höger→vänster, 2: vänster→höger
Y:()=>[L(0,0,30,52,60,0),L(30,52,30,100)],   // 1: V:et i ett drag, 2: stammen rakt ner
Z:()=>[L(0,0,54,0,0,100,54,100)],
};
CAP["Å"]=()=>[...CAP.A(),arc(35,-20,11,11,-90,-450)];
CAP["Ä"]=()=>[...CAP.A(),dot(22,-16),dot(48,-16)];
CAP["Ö"]=()=>[...CAP.O(),dot(20,-16),dot(40,-16)];

/* ---------- tryckbokstäver, små ---------- */
const LOW={
a:()=>[J(DROP_L(),L(36,52,36,100))],
b:()=>[J(L(0,0,0,100),L(0,100,0,74),DROP_R())],
c:()=>[arc(20,75,19,25,-42,-318)],
d:()=>[J(DROP_L(),L(36,52,36,0),L(36,0,36,100))],
e:()=>[J(L(2,74,36,74),arc(19,75,18,25,-3,-320))],
f:()=>[J(arc(32,22,12,22,-40,-180),L(20,22,20,100)),L(4,50,36,50)],
g:()=>[J(DROP_L(),L(36,52,36,126),arc(18,126,18,24,0,150))],
h:()=>[J(L(0,0,0,100),L(0,100,0,70),arc(18,70,18,20,-180,0),L(36,70,36,100))],
i:()=>[L(4,50,4,100),dot(4,28)],
j:()=>[J(L(4,50,4,126),arc(-6,126,10,24,0,145)),dot(4,28)],
k:()=>[L(0,0,0,100),L(36,50,2,76,38,100)],
l:()=>[L(0,0,0,100)],
m:()=>[J(L(0,50,0,100),L(0,100,0,70),arc(15,70,15,20,-180,0),L(30,70,30,100),L(30,100,30,70),arc(45,70,15,20,-180,0),L(60,70,60,100))],
n:()=>[J(L(0,50,0,100),L(0,100,0,70),arc(18,70,18,20,-180,0),L(36,70,36,100))],
o:()=>[arc(18,75,18,25,-90,-450)],
p:()=>[J(L(0,50,0,150),L(0,150,0,74),DROP_R())],
q:()=>[J(DROP_L(),L(36,52,36,150))],
r:()=>[J(L(0,50,0,100),L(0,100,0,70),arc(16,70,16,20,-180,-55))],
s:()=>[S(34,50,50)],
t:()=>[J(L(12,20,12,86),arc(26,86,14,14,180,60)),L(0,50,30,50)],
u:()=>[J(L(0,50,0,80),arc(18,80,18,20,180,0),L(36,80,36,50),L(36,50,36,100))],
v:()=>[L(0,50,20,100,40,50)],
w:()=>[L(0,50,14,100,28,50,42,100,56,50)],   // mittspetsen ända upp till mittlinjen
x:()=>[L(38,50,0,100),L(0,50,38,100)],   // 1: höger→vänster, 2: vänster→höger
y:()=>[L(0,50,20,100),L(38,50,10,150)],
z:()=>[L(0,50,36,50,0,100,36,100)],
};
LOW["å"]=()=>[...LOW.a(),arc(18,32,8.5,8.5,-90,-450)];
LOW["ä"]=()=>[...LOW.a(),dot(10,36),dot(26,36)];
LOW["ö"]=()=>[...LOW.o(),dot(10,36),dot(26,36)];

/* ---------- skrivstil: sammanhängande. Varje liten bokstav är ETT penndrag med ingångssvep (från baslinjen eller mittlinjen)
   och utgångssvep, så att bokstäverna hänger ihop i ord; prickar, tvärstreck och ringar läggs till efteråt (pennan lyfts).
   Funktionen får höjden där föregående bokstav slutade (100 = baslinjen, ~52 = uppe vid mittlinjen) och ritar ingången därifrån.
   Första versionen, ska granskas av läraren. ---------- */
const bez=(a,b,c,n)=>{n=n||7;const p=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push([u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]);}return p;};
const EN=(tx,ty,fy)=>{fy=fy||100;return fy>=90?bez([-12,fy],[-12+(tx+12)*.3,ty+(fy-ty)*.25],[tx,ty]):bez([-12,fy],[(tx-12)/2,fy+2],[tx,ty]);};
const TL=(x,y)=>bez([x,y],[x+6,y-1],[x+12,y-6]);
const ASC=(fy)=>J(EN(10,8,fy),arc(5,8,5,8,0,-180));            // ingång upp till en smal ögla överst (b d f h k l)
const SK=.24;   // klassisk skrivstilslutning (~13,5°)
const CURB={
a:fy=>({b:J(bez([-12,fy||100],[5,Math.min(fy||100,56)],[33,52],12),CR([[33,52],[20,52],[7,60],[3,78],[8,95],[23,100],[36,90],[39,71],[39,55],[41,52],[42,58],[41,76],[41,95]],8),TL(41,95)),x:[]}),   // rundad sluten oval och liten mjuk vändning till nedstrecket
b:fy=>({b:J(ASC(fy),L(0,8,0,82),bez([0,82],[1,98],[14,98],8),bez([14,98],[34,98],[34,72],10),bez([34,72],[33,58],[15,51],10),bez([15,51],[22,60],[32,58],8),bez([32,58],[38,54],[44,55],10)),x:[]}),   // efter lärarens foto: magen öppen uppe, liten ögla, utgång från x-höjd
c:fy=>({b:J(bez([-12,fy||100],[-14,Math.min(fy||100,44)],[30,52],10),arc(21,75,21,25,-60,-270),TL(21,100)),x:[]}),   // ingången utanför bokstaven, över toppen
d:fy=>({b:J(EN(37,59,fy),arc(22,75,20,25,-30,-360),L(42,75,48,8),arc(45,8,3,8,0,-180),L(42,8,42,95),TL(42,95)),x:[]}),   // runda ccw, rakt upp till taket utan stopp, ner längs samma sida
e:fy=>({b:J(bez([-12,fy||100],[8,fy&&fy<75?fy+6:82],[29,70],12),CR([[29,70],[36,62],[32,53],[22,52],[10,60],[5,76],[10,92],[24,100],[39,94]],10),TL(39,94)),x:[]}),   // liten rund ögla; ingång och ögla möts utan glapp
f:fy=>({b:J(ASC(fy),L(0,8,2,70,5,118),bez([5,118],[5,146],[-8,148]),bez([-8,148],[-18,148],[-12,130]),bez([-12,130],[-2,112],[14,102]),L(14,102,34,98)),x:[L(-12,52,22,52)]}),
g:fy=>({b:J(EN(32,54,fy),arc(22,75,20,25,-62,-392),L(41,63,41,122),arc(25,122,16,26,0,150),L(11,135,20,112,40,100,52,98)),x:[]}),
h:fy=>({b:J(ASC(fy),L(0,8,0,100),CR([[0,100],[5,74],[15,52],[27,52],[34,68],[34,95]],8),TL(34,95)),x:[]}),
i:fy=>({b:J(EN(3,54,fy),L(3,54,3,95),TL(3,95)),x:[dot(6,30)]}),
j:fy=>({b:J(EN(4,54,fy),L(4,54,4,122),arc(-6,122,10,26,0,150),L(-14,135,-8,112,10,100,24,98)),x:[dot(7,30)]}),
k:fy=>({b:J(ASC(fy),L(0,8,0,100),CR([[0,100],[4,76],[16,56],[30,52],[36,60],[28,72],[10,77],[22,82],[34,96]],8),TL(34,96)),x:[]}),
l:fy=>({b:J(ASC(fy),L(0,8,0,95),TL(0,95)),x:[]}),
m:fy=>({b:J(EN(4,58,fy),CR([[4,58],[11,50],[17,58],[16,80],[14,100]],6),CR([[14,100],[18,74],[26,52],[35,54],[37,72],[35,100]],6),CR([[35,100],[39,74],[47,52],[56,54],[58,72],[57,95]],6),TL(57,95)),x:[]}),
n:fy=>({b:J(EN(4,58,fy),CR([[4,58],[11,50],[17,58],[16,80],[14,100]],6),CR([[14,100],[19,74],[28,52],[38,54],[40,72],[39,95]],6),TL(39,95)),x:[]}),
o:fy=>({b:J(EN(22,50,fy),arc(22,75,22,25,-90,-450),CR([[22,50],[29,49],[38,50],[45,52]],8)),x:[]}),
p:fy=>({b:J(EN(6,52,fy),L(6,52,4,148),L(4,148,8,82),CR([[8,82],[14,56],[26,50],[38,58],[40,78],[31,96],[17,99],[12,92]],8),CR([[12,92],[22,100],[36,97]],6),TL(36,97)),x:[]}),
q:fy=>({b:J(EN(34,56,fy),arc(21,75,19,25,-48,-385),L(40,62,38,148),CR([[38,148],[44,126],[52,104],[58,96]],8)),x:[]}),
r:fy=>{const mid=fy&&fy<75,low=fy&&fy>=75&&fy<100,m=mid?-14:low?-16:0,sh=P=>P.map(q=>[q[0]+m,q[1]]);
  const lead=mid?[[-12,fy],[-6,fy+2],[0,fy+8],[8,65]]:low?[[-12,fy],[-3,fy-(fy-64)*.4]]:[[-12,100],[-1.7,91.8],[11.7,77.5]];
  const A=sh([[25.2,64.1],[29,60.5],[32,57],[33.5,54.5],[32,52.5],[29.5,53.5],[28,57],[27.3,61.5],[28.5,66.5],[33,68.8],[40,69.3],[47,67.5],[54,64.4]]);
  const B=sh([[54,64.4],[50,70],[46,76.3],[41.5,82.5],[38.5,89.3],[38.5,95],[41.5,99.8],[46,101.3],[51,99.8],[60,93.3],[68,85.8]]);
  return{b:J(CR([...lead,...A],6),CR(B,6)),x:[]};},   // 1 diagonal, 2 minimal ögla motsols, 3 hylla, bågen; jämna avstånd: r flyttas närmare föregående bokstav, mjuk u-böj efter x-höjdsbokstav
s:fy=>({b:J(EN(22,50,fy),CR([[22,50],[25,58],[33,73],[32,89],[20,100],[7,96],[4,86],[11,83],[22,94],[34,97]],8),TL(34,97)),x:[]}),
t:fy=>({b:J(EN(10,20,fy),L(10,20,10,92),TL(10,92)),x:[L(-4,50,26,50)]}),
u:fy=>({b:J(EN(4,52,fy),CR([[4,52],[3,78],[11,98],[24,97],[34,78],[38,52]],8),CR([[38,52],[36,78],[38,95]],6),TL(38,95)),x:[]}),
v:fy=>({b:J(EN(6,58,fy),CR([[6,58],[11,50],[16,58],[16,80],[22,98],[33,96],[41,76],[45,52]],8),CR([[45,52],[40,56],[46,60],[56,56]],6)),x:[]}),
w:fy=>({b:J(EN(6,58,fy),CR([[6,58],[10,50],[15,58],[14,82],[21,98],[31,94],[37,74],[39,54],[38,78],[45,98],[55,94],[62,74],[65,52]],8),CR([[65,52],[60,56],[66,60],[76,56]],6)),x:[]}),
x:fy=>({b:J(EN(4,58,fy),CR([[4,58],[11,51],[19,62],[28,88],[36,98]],8),TL(36,98)),x:[CR([[40,52],[26,74],[6,98]],8)]}),
y:fy=>({b:J(EN(4,52,fy),CR([[4,52],[3,78],[11,96],[24,95],[34,76],[38,52]],8),L(38,52,35,122),arc(21,122,14,26,0,155),CR([[8,134],[16,114],[34,102],[46,96]],6)),x:[]}),
z:fy=>({b:J(EN(4,56,fy),CR([[4,56],[16,50],[32,53],[18,76],[6,96]],8),CR([[6,96],[22,94],[30,108],[24,132],[12,144],[2,134],[6,118],[22,104],[40,96]],8)),x:[]}),
};
CURB["å"]=fy=>{const r=CURB.a(fy);r.x=[arc(22,32,9,9,-90,-450)];return r;};
CURB["ä"]=fy=>{const r=CURB.a(fy);r.x=[dot(12,36),dot(32,36)];return r;};
CURB["ö"]=fy=>{const r=CURB.o(fy);r.x=[dot(12,36),dot(32,36)];return r;};
/* Versaler efter lärarens skrivstilsblad: tunna ingångssvep, smala
   stamöglor och böjda avslut. Koordinaterna är före gemensam lutning.
   Separata tvärstreck behålls som egna penndrag. Gemenerna ändras inte. */
const C=(...p)=>CR(p,10);
const CAPC={
A:()=>[C([-12,100],[0,96],[15,65],[30,24],[42,0],[43,26],[43,76],[48,98],[60,96],[69,88]),C([2,63],[24,66],[52,61])],
B:()=>[C([4,9],[12,0],[18,8],[14,40],[8,80],[0,100],[-9,97],[-4,89],[15,96],[38,94],[51,78],[49,61],[35,51],[15,52],[31,47],[46,30],[46,13],[35,2],[18,3])],
C:()=>[C([48,18],[43,2],[28,0],[9,14],[-1,43],[-2,76],[8,97],[28,100],[47,83])],
D:()=>[C([-8,98],[3,91],[12,64],[20,25],[20,3],[12,0],[9,10],[21,7],[43,5],[60,21],[63,51],[52,83],[30,99],[4,97],[-5,88])],
E:()=>[C([43,15],[37,1],[20,0],[6,13],[4,32],[16,47],[30,48],[17,46],[0,57],[-7,77],[0,95],[21,100],[43,85]),C([10,-12],[19,-20],[18,-5],[9,14])],
F:()=>[C([-8,16],[4,3],[24,5],[48,3],[58,-3]),C([30,5],[28,35],[20,75],[9,97],[-4,99],[-9,88],[-1,82],[12,89]),C([2,52],[24,48],[44,48])],
G:()=>[C([48,14],[39,0],[22,3],[4,24],[-2,53],[3,78],[20,88],[40,78],[49,53],[42,94],[34,130],[23,144],[11,140],[13,123],[33,106],[51,94])],
H:()=>[C([-9,17],[4,1],[12,4],[10,35],[2,79],[-5,100]),C([44,1],[51,0],[47,28],[39,67],[35,91],[41,99],[53,89]),C([-2,67],[13,53],[34,50],[49,40])],
I:()=>[C([-3,7],[12,2],[31,3],[41,0]),C([24,3],[20,42],[10,82],[0,98],[-11,98],[-14,88],[-7,82],[2,90],[13,98],[29,96])],
J:()=>[C([4,8],[22,2],[44,3],[52,0]),C([35,3],[29,48],[20,98],[10,132],[-2,145],[-12,138],[-10,120],[6,102],[29,91])],
K:()=>[C([-8,13],[5,1],[12,6],[8,40],[-1,100]),C([55,2],[43,3],[28,25],[6,56],[23,48],[33,55],[36,76],[44,97],[57,96],[66,87])],
L:()=>[C([-3,46],[15,32],[28,13],[25,0],[14,2],[7,23],[5,56],[-2,87],[-14,98],[-20,90],[-10,85],[10,93],[35,99],[54,88])],
M:()=>[C([-14,98],[-3,96],[7,73],[20,29],[30,1],[29,32],[24,94],[46,53],[69,0],[67,42],[62,91],[69,98],[80,87])],
N:()=>[C([-12,98],[-1,95],[9,68],[20,19],[24,1],[31,30],[47,97],[54,62],[66,18],[75,1],[85,6])],
O:()=>[C([35,5],[21,0],[5,12],[-2,41],[-2,73],[9,96],[28,100],[44,84],[53,54],[52,23],[39,5],[24,7],[19,23],[29,31],[44,23])],
P:()=>[C([-7,98],[3,86],[12,45],[19,8],[15,0],[8,7],[20,4],[42,4],[54,19],[49,40],[30,52],[12,49])],
Q:()=>[C([35,5],[20,0],[4,16],[-3,48],[0,80],[14,98],[33,96],[48,72],[53,39],[47,14],[35,5]),C([11,88],[19,76],[29,87],[42,103],[57,103],[65,93])],
R:()=>[C([-7,98],[3,86],[12,45],[19,8],[15,0],[8,7],[20,4],[42,4],[54,19],[49,40],[30,52],[12,49]),C([18,51],[31,57],[37,80],[47,97],[60,94],[68,85])],
S:()=>[C([43,15],[35,1],[20,0],[7,12],[10,33],[29,52],[39,73],[32,94],[12,100],[-4,89],[-8,72],[-2,66])],
T:()=>[C([-8,14],[3,2],[24,5],[48,2],[58,-3]),C([30,5],[27,41],[17,82],[7,98],[-5,97],[-9,88])],
U:()=>[C([-8,11],[6,2],[13,6],[8,37],[1,72],[1,92],[13,100],[29,90],[40,62],[53,2],[46,42],[39,81],[41,98],[54,93],[63,83])],
V:()=>[C([-8,11],[6,2],[15,7],[17,36],[18,77],[24,99],[40,79],[55,46],[65,15],[61,1],[52,7],[55,20],[69,19])],
W:()=>[C([-8,11],[5,2],[13,8],[14,42],[17,98],[34,69],[49,25],[46,65],[49,99],[68,71],[86,28],[87,4],[78,1],[74,11],[83,20],[96,16])],
X:()=>[C([-8,9],[6,1],[18,9],[28,43],[40,86],[49,98],[62,91]),C([60,3],[49,6],[31,38],[12,79],[-1,98],[-13,96])],
Y:()=>[C([-8,11],[5,2],[13,7],[8,38],[2,70],[8,89],[23,89],[39,62],[53,2],[43,57],[30,111],[18,140],[6,145],[-4,135],[3,117],[23,102],[48,93])],
Z:()=>[C([-5,16],[7,3],[25,5],[49,3],[39,23],[19,58],[0,91],[-10,98],[11,97],[36,100],[52,88]),C([0,53],[20,50],[35,52])],
};
CAPC["Å"]=()=>[...CAPC.A(),arc(40,-20,9,9,-90,-450)];
CAPC["Ä"]=()=>[...CAPC.A(),dot(27,-16),dot(49,-16)];
CAPC["Ö"]=()=>[...CAPC.O(),dot(20,-16),dot(44,-16)];
const shear=(strokes,k)=>strokes.map(s=>s.dot?{dot:[s.dot[0]+(100-s.dot[1])*k,s.dot[1]]}:s.map(p=>[p[0]+(100-p[1])*k,p[1]]));

/* ---------- siffror ---------- */
const rot=(strokes)=>strokes.map(st=>st.dot?{dot:[50-st.dot[0],100-st.dot[1]]}:st.map(p=>[50-p[0],100-p[1]]).reverse());
const NUM={
"0":()=>[arc(26,50,26,50,-90,-450)],
"1":()=>[L(8,18,24,0,24,100)],
"2":()=>[J(CR([[4,24],[12,6],[28,0],[44,10],[47,28],[38,52],[20,76],[2,100]],8),L(2,100,50,100))],
"3":()=>[J(arc(24,25,22,25,-150,90),arc(24,75,26,25,-90,150))],
"4":()=>[L(0,0,0,60,50,60),L(38,0,38,100)],
"5":()=>[J(L(7,0,7,52),arc(24,72,24,28,-135,150)),L(7,0,46,0)],   // 1: lodrätt ner + runda böjen, 2: taket vänster → höger sist
"6":()=>[CR([[42,4],[22,12],[8,34],[2,64],[5,88],[20,100],[38,94],[46,76],[40,56],[24,48],[10,56],[3,70]],8)],   // mjuk rygg ner och droppformad ögla moturs
"7":()=>[L(0,0,50,0,16,100)],
"8":()=>[J(arc(25,26,21,26,-90,-270),arc(25,77,25,25,-90,270),arc(25,26,21,26,90,-90))],
"9":()=>[J(CR([[46,12],[34,2],[16,4],[4,18],[4,38],[16,52],[34,50],[43,36],[46,20],[46,12]],6),L(46,12,46,100))],   // äkta droppform moturs, sedan rakt ner
};

function get(stil,ch){
  if(/\d/.test(ch))return stil==="skrift"?shear(NUM[ch](),SK):NUM[ch]();
  const up=ch!==ch.toLowerCase()||ch==="Å"||ch==="Ä"||ch==="Ö";
  if(stil==="skrift"){if(up)return shear(CAPC[ch](),SK);const r=CURB[ch](100);return shear([r.b,...r.x],SK);}
  return up?CAP[ch]():LOW[ch]();
}

/* ---------- förövningar (samma för båda stilarna) ---------- */
const PRE={
p1:()=>[L(0,0,0,100)],
p2:()=>[L(0,50,240,50)],
p3:()=>Array.from({length:6},(_,i)=>L(i*40,0,i*40+40,100)),
p4:()=>Array.from({length:6},(_,i)=>L(i*40+40,0,i*40,100)),
p5:()=>[arc(35,50,35,50,-90,-450)],
p6:()=>[J(...Array.from({length:6},(_,i)=>arc(22+i*44,100,22,45,-180,0)))],
p7:()=>[Array.from({length:151},(_,i)=>[i*2,75-24*Math.sin(i/150*10*Math.PI)])],
p8:()=>[L(...Array.from({length:15},(_,i)=>[i*22,i%2?10:90]).flat())],
p9:()=>[Array.from({length:150},(_,i)=>{const t=i/150*4*2*Math.PI;return[11*t-28*Math.sin(t),52-28*Math.cos(t)];})],
p10:()=>[J(...Array.from({length:5},(_,i)=>arc(25+i*50,30,25,55,180,0)))],
p11:()=>[Array.from({length:140},(_,i)=>{const t=i/140*3;const a=t*2*Math.PI,r=3+14*t;return[50+r*Math.cos(a),50+r*Math.sin(a)];})],
p12:()=>[L(0,10,70,90),L(70,10,0,90)],
p13:()=>[L(0,15,80,15,80,90,0,90,0,15)],
p14:()=>[L(35,5,0,95,70,95,35,5)],
p15:()=>Array.from({length:10},(_,i)=>dot(i*30,50)),
p16:()=>Array.from({length:10},(_,i)=>L(i*28,10,i*28,92)),
};
const PRENAMN=[["p1","Lodrät linje"],["p2","Vågrät linje"],["p3","Snett från vänster"],["p4","Snett från höger"],["p5","Cirkel"],["p6","Bågar"],["p7","Våg"],["p8","Sicksack"],["p9","Öglor"],["p10","Hängbågar"],["p11","Spiral"],["p12","Kryss"],["p13","Fyrkant"],["p14","Triangel"],["p15","Prickar"],["p16","Streck på rad"]];

const par=(...t)=>t.map(c=>({id:c+c.toLowerCase(),u:c,l:c.toLowerCase()}));
const GROUPS=[
 {id:"g0",n:"Förövningar",sub:"Linjer, vågor, sicksack, öglor och former innan bokstäverna",pre:true,items:PRENAMN.map(([id,label])=>({id,label,pre:true}))},
 {id:"g1",n:"Raka streck",sub:"Bokstäver som mest är streck",items:par("I","L","T","H","E","F")},
 {id:"g2",n:"Runda bokstäver",sub:"Bokstäver med runda former",items:par("O","C","S","G","Q","A","D")},
 {id:"g3",n:"Bågar och hakar",sub:"Bokstäver med bågar, bukter och ben",items:par("B","P","R","N","M","U","J")},
 {id:"g4",n:"Snedstreck",sub:"Bokstäver med sneda streck",items:par("V","W","X","Y","Z","K")},
 {id:"g5",n:"Ringar och prickar",sub:"Å, Ä och Ö",items:par("Å","Ä","Ö")},
 {id:"g6",n:"Siffror",sub:"0 till 9",items:"0123456789".split("").map(c=>({id:"n"+c,one:true,ch:c}))}
];
/* ---------- gemensamt för sidan och utskriftsbladen: punkter med jämna avstånd, ord i rad ---------- */
const dst=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function resample(pts,step){const out=[pts[0]];let carry=0;
  for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],d=dst(a,b);if(!d)continue;let t=step-carry;
    while(t<=d){out.push([a[0]+(b[0]-a[0])*t/d,a[1]+(b[1]-a[1])*t/d]);t+=step;}carry=d-(t-step);}
  const l=out[out.length-1],e=pts[pts.length-1];if(dst(l,e)>.8)out.push(e.slice());return out;}
/* ett tecken: {S:[{pts}|{dot}], minx, maxx, w} med x från 0 */
function prepare(strokes,step){const S=[];let mn=1e9,mx=-1e9;
  const acc=p=>{mn=Math.min(mn,p[0]);mx=Math.max(mx,p[0]);};
  strokes.forEach(s=>{if(s.dot){S.push({dot:s.dot.slice()});acc(s.dot);}else{const pts=resample(s,step||2.5);pts.forEach(acc);S.push({pts});}});
  S.forEach(s=>{if(s.dot)s.dot[0]-=mn;else s.pts.forEach(p=>p[0]-=mn);});return{S,w:mx-mn};}
/* ett ord: bokstäverna efter varandra, x från 0. Skrivstil: små bokstäver hakas ihop i ett enda penndrag, prickar och tvärstreck kommer sist. */
function word(text,stil,step){
  if(stil==="skrift")return wordCursive(text,step);
  const out=[];let cur=0;const GAP=16;
  [...text].forEach(c=>{if(c===" "){cur+=34;return;}const g=prepare(get(stil,c),step);
    if(c==="j"&&cur>0)cur=Math.max(0,cur-16);
    g.S.forEach(st=>{if(st.dot)st.dot[0]+=cur;else st.pts.forEach(p=>p[0]+=cur);out.push(st);});cur+=g.w+GAP;});
  return{S:out,w:Math.max(0,cur-GAP)};}
function wordCursive(text,step){
  const raw=[],extras=[],K=SK;let path=null,exit=null,cursor=0;
  const flush=()=>{if(path){raw.push(path);cursor=Math.max(cursor,exit[0]+8);path=null;exit=null;}};
  const sh=(p)=>[p[0]+(100-p[1])*K,p[1]];
  [...text].forEach(c=>{
    if(c===" "){flush();cursor+=34;return;}
    const up=c!==c.toLowerCase();
    if(up){flush();const g=prepare(get("skrift",c),step);
      g.S.forEach(st=>{if(st.dot)st.dot[0]+=cursor;else st.pts.forEach(p=>p[0]+=cursor);raw.push(st.dot?{dot:st.dot}:st.pts);});cursor+=g.w+14;return;}
    const fy=exit?exit[1]:100,r=CURB[c](fy),b=r.b.map(sh),ox=exit?exit[0]-b[0][0]:cursor+12;
    const pl=b.map(p=>[p[0]+ox,p[1]]);
    if(path){
      // Möt exakt i föregående pennslut även efter lutning. Mjuka de första
      // 10 enheterna efter höga avslut med båda streckens tangentriktning.
      if(fy<75&&path.length>1){let j=1;while(j<pl.length-1&&dst(pl[0],pl[j])<10)j++;
        const a=path[path.length-1],prev=path[path.length-2],z=pl[j],next=pl[Math.min(j+1,pl.length-1)],len=dst(a,z),u=dst(a,prev)||1,v=dst(z,next)||1;
        const c1=[a[0]+(a[0]-prev[0])/u*len/3,a[1]+(a[1]-prev[1])/u*len/3],c2=[z[0]-(next[0]-z[0])/v*len/3,z[1]-(next[1]-z[1])/v*len/3];
        const bridge=[];for(let k=1;k<=10;k++){const t=k/10,q=1-t;bridge.push([0,1].map(d=>q*q*q*a[d]+3*q*q*t*c1[d]+3*q*t*t*c2[d]+t*t*t*z[d]));}
        path=path.concat(bridge,pl.slice(j+1));
      }else path=path.concat(pl.slice(1));
    }else path=pl;exit=pl[pl.length-1];
    r.x.forEach(x=>extras.push(x.dot?{dot:[sh(x.dot)[0]+ox,x.dot[1]]}:x.map(sh).map(p=>[p[0]+ox,p[1]])));});
  flush();raw.push(...extras);
  /* jämna avstånd och flytta så att ordet börjar vid x = 0 */
  const S=[];let mn=1e9,mx=-1e9;
  raw.forEach(s=>{if(s.dot){S.push({dot:s.dot.slice()});mn=Math.min(mn,s.dot[0]);mx=Math.max(mx,s.dot[0]);}else{const pts=resample(s,step||2.5);pts.forEach(p=>{mn=Math.min(mn,p[0]);mx=Math.max(mx,p[0]);});S.push({pts});}});
  S.forEach(s=>{if(s.dot)s.dot[0]-=mn;else s.pts.forEach(p=>p[0]-=mn);});
  return{S,w:mx-mn};}
/* ---------- mönster på rad för utskrift (motorik): gen(bredd) ger penndrag över hela raden ---------- */
const MON=[
 {id:"vag",n:"Vågor",gen:w=>[Array.from({length:Math.floor(w/3)+1},(_,i)=>[i*3,52+30*Math.sin(i*3/80*2*Math.PI)])]},
 {id:"sicksack",n:"Sicksack",gen:w=>{const p=[];for(let x=0,k=0;x<=w;x+=28,k++)p.push([x,k%2?15:88]);return[p];}},
 {id:"oglor",n:"Öglor",gen:w=>[Array.from({length:Math.floor(w/1.6)},(_,i)=>{const t=i/ (w/1.6)*(w/14);return[14*t-28*Math.sin(t),52-28*Math.cos(t)];})]},
 {id:"hangbagar",n:"Hängande bågar",gen:w=>{const a=[];for(let x=0;x+60<=w;x+=60)a.push(arc(x+30,30,30,55,180,0));return[J(...a)];}},
 {id:"bagarupp",n:"Bågar uppåt",gen:w=>{const a=[];for(let x=0;x+60<=w;x+=60)a.push(arc(x+30,92,30,55,-180,0));return[J(...a)];}},
 {id:"cirklar",n:"Cirklar",gen:w=>{const a=[];for(let x=0;x+66<=w;x+=66)a.push(arc(x+30,52,30,40,-90,-450));return a;}},
 {id:"streck",n:"Raka streck",gen:w=>{const a=[];for(let x=10;x<=w-10;x+=36)a.push(L(x,12,x,92));return a;}},
 {id:"snedstreck",n:"Snedstreck",gen:w=>{const a=[];for(let x=0;x+24<=w;x+=34)a.push(L(x,92,x+22,12));return a;}},
 {id:"kryss",n:"Kryss",gen:w=>{const a=[];for(let x=0;x+50<=w;x+=66){a.push(L(x,12,x+44,92));a.push(L(x+44,12,x,92));}return a;}},
 {id:"fyrkanter",n:"Fyrkanter",gen:w=>{const a=[];for(let x=0;x+66<=w;x+=84)a.push(L(x,18,x+62,18,x+62,88,x,88,x,18));return a;}},
];
/* ---------- ordlistor att öva på (bara bokstäver, högst 14 tecken) ---------- */
const ORD=[
["Första orden","jag och det är en på har med kan vi du han hon"],
["Veckodagar","måndag tisdag onsdag torsdag fredag lördag söndag"],
["Månader","januari februari mars april maj juni juli augusti september oktober november december"],
["Tid","dag natt morgon kväll idag igår imorgon vår sommar höst vinter"],
["Färger","röd blå gul grön vit svart rosa lila orange brun grå"],
["Siffror som ord","noll ett två tre fyra fem sex sju åtta nio tio"],
["Husdjur","katt hund kanin hamster fisk häst ko gris get får höna"],
["Vilda djur","räv varg björn älg hare ekorre igelkott lo orm groda"],
["Fåglar","uggla svan gås anka kråka mås örn talgoxe"],
["Havet","val haj säl krabba sjöstjärna delfin bläckfisk fisk"],
["Mat","bröd ost mjölk smör ägg korv pasta ris soppa"],
["Frukt och grönt","äpple päron banan apelsin citron morot gurka tomat potatis"],
["Kläder","tröja byxor jacka mössa sko strumpa halsduk vante kjol"],
["Kroppen","huvud öga öra näsa mun arm hand ben fot mage"],
["Familjen","mamma pappa syster bror farmor mormor farfar morfar barn"],
["Skolan","penna sudd bok lärare skola bänk tavla rast klass"],
["Vädret","sol regn snö vind moln åska dimma"],
["Hemma","säng stol bord lampa dörr fönster soffa kök badrum"],
["Fordon","bil buss cykel tåg båt flygplan lastbil traktor"],
["Natur","skog sjö berg träd blomma sten gräs äng bäck"],
["Yrken","läkare lärare brandman polis bagare bonde pilot kock"],
["Lek och sport","boll fotboll hoppa springa simma gunga rutschkana kull"],
["Rymden","sol måne stjärna planet raket jorden rymd"],
["Känslor","glad ledsen arg trött rädd stolt snäll"],
["Verb","springa hoppa läsa skriva måla leka sova äta dricka rita"],
["Ord med å, ä och ö","båt råd gård äpple älg väg öga öppna höst björn"],
["Skrivstil: korta ord","om av ut in ur så nu på vi du jo ni en ha se","s"],
["Skrivstil: runda bokstäver (a, o, d, g, c, e)","sol ros dag god mod lada odla gädda cola glad grad ordna","s"],
["Skrivstil: bågar (m, n, h, r, u)","mun hem hus mur ruta nu hummer människa munnen minut","s"],
["Skrivstil: öglor (l, b, h, k, f)","lila bil bok hal kul fel flik blomma klocka bläck","s"],
["Skrivstil: bokstäver som går under raden (g, j, p, y)","gul jag yxa pipa gryta pyjamas jordgubbe hjärta","s"],
["Skrivstil: spetsiga bokstäver (v, w, x, z, k)","vit vår väg vaken xylofon zebra kex kaktus vacker vinter","s"],
["Skrivstil: dubbla bokstäver","katt mamma pappa boll gubbe bubbla kanna tallrik tomma","s"],
["Skrivstil: namn (stor bokstav först)","Anna Elsa Mia Alma Ella Maja Sara Emil Oskar Hugo Liam Noah Filip Ali","s"],
].map(([n,l,s])=>({n,w:l.split(" "),sk:!!s}));
return{get,GROUPS,PRE,CAP,LOW,CURB,prepare,word,resample,ORD,MON};
})();
