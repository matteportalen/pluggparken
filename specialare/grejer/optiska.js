/* Optiska illusioner. Först ställer eleven in det som ska vara lika, sedan mäts felet och illusionen tas isär. */
(function(){
const {lugn,siff,ram,duk,dra,reglage,glid,rr}=GX,P2=Math.PI*2,BL="#1D2B53",ROD="#D92D32",OR="#F07B22";
const lerp=(a,b,t)=>a+(b-a)*t,kl=(v,a,b)=>Math.max(a,Math.min(b,v));
const linje=(x,...p)=>{x.beginPath();for(let i=0;i<p.length;i+=2)i?x.lineTo(p[i],p[i+1]):x.moveTo(p[i],p[i+1]);x.stroke()};
const ring=(x,a,b,r)=>{x.beginPath();x.arc(a,b,r,0,P2)};
const streck=(x,f)=>{x.save();x.strokeStyle=ROD;x.lineWidth=2.2;x.setLineDash([6,5]);x.lineCap="butt";f();x.restore()};
const gra=g=>{g=Math.round(g);return`rgb(${g},${g},${g})`};

/* Ställ in: rita(x,v,f,p,svar). v är elevens inställning (1 = lika), f hur mycket av det som lurar som är kvar, p egna mått i Bygg en egen.
   vag är åt vilket håll de flesta har fel. Ritytan är 400 × 300 med mitten i origo. */
const STALL=[
{id:"linjer",n:"Pilarna",fraga:"Dra den nedre linjen tills den är lika lång som den övre.",reg:"Nedre linjen",vag:-1,ord:["för kort","för lång"],isar:"Pilspetsar",
 varfor:"När de små strecken viker utåt ser linjen längre ut, och när de viker inåt ser den kortare ut. Forskarna är inte helt överens om varför. En idé är att hjärnan tolkar spetsarna som hörn i ett rum. En annan är att ögat mäter hela figuren och inte bara linjen.",
 p:{a:34,b:45},par:[["a","Pilspetsarnas längd",8,52,1],["b","Pilspetsarnas vinkel",20,80,1]],greppa:(X)=>Math.abs(X)/90,
 rita(x,v,f,p,svar){x.lineCap="round";x.lineWidth=6;x.strokeStyle=BL;const a=p.a*f,c=Math.cos(p.b*Math.PI/180)*a,s=Math.sin(p.b*Math.PI/180)*a,L=90,M=90*v;
  linje(x,-L,-58,L,-58);if(f>.02)for(const k of[-1,1])linje(x,k*(L-c),-58-s,k*L,-58,k*(L-c),-58+s);
  linje(x,-M,58,M,58);if(f>.02)for(const k of[-1,1])linje(x,k*(M+c),58-s,k*M,58,k*(M+c),58+s);
  if(svar)streck(x,()=>{linje(x,-L,-100,-L,105);linje(x,L,-100,L,105)});else for(const k of[-1,1]){x.fillStyle=OR;ring(x,k*M,58,9);x.fill()}}},
{id:"cirklar",n:"Cirklarna",fraga:"Dra i den högra orange cirkeln tills den är lika stor som den vänstra.",reg:"Högra cirkeln",vag:-1,ord:["för liten","för stor"],isar:"Grannarna",
 varfor:"Hjärnan jämför med det som ligger bredvid. Bland stora grannar ser cirkeln liten ut, och bland små grannar ser den stor ut.",
 p:{a:30,b:6},par:[["a","De stora grannarnas storlek",12,34,1],["b","Antal stora grannar",3,8,1]],greppa:(X,Y)=>Math.hypot(X-112,Y)/23,
 rita(x,v,f,p,svar){const q=1-f;x.fillStyle="#8D9CCB";x.globalAlpha=kl(f*1.6,0,1);for(let i=0;i<p.b;i++){const t=i*P2/p.b-Math.PI/2,d=66+q*70;ring(x,-98+Math.cos(t)*d,Math.sin(t)*d,p.a);x.fill()}
  for(let i=0;i<8;i++){const t=i*P2/8,d=43+q*70;ring(x,112+Math.cos(t)*d,Math.sin(t)*d,9);x.fill()}x.globalAlpha=1;x.fillStyle=OR;ring(x,-98,0,23);x.fill();ring(x,112,0,23*v);x.fill();
  if(svar)streck(x,()=>{ring(x,112,0,23);x.stroke();linje(x,-98,-23,112,-23);linje(x,-98,23,112,23)})}},
{id:"ralsen",n:"Rälsen",fraga:"Dra i den nedre bjälken tills den är lika lång som den övre.",reg:"Nedre bjälken",vag:1,ord:["för kort","för lång"],isar:"Spåret smalnar av",
 varfor:"Spåret ser ut att försvinna långt bort. Den övre bjälken verkar därför ligga längre bort, och då räknar hjärnan med att den måste vara större.",
 p:{a:80,b:9},par:[["a","Hur mycket spåret smalnar av",0,95,1],["b","Antal slipers",0,14,1]],greppa:(X)=>Math.abs(X)/48,
 rita(x,v,f,p,svar){const smal=p.a/100*f,Y=t=>-140+280*Math.pow(t,lerp(1,1.7,smal)),hb=t=>lerp(lerp(120,8,smal),lerp(120,172,smal),(Y(t)+140)/280);
  x.strokeStyle="#A88B6A";for(let i=0;i<=p.b;i++){if(!p.b)break;const t=(i+.4)/(p.b+1),h=hb(t);x.lineWidth=lerp(7,3+14*t,smal);linje(x,-h*1.12,Y(t),h*1.12,Y(t))}
  x.fillStyle="#53607F";const kant=k=>{const w0=lerp(5,1.6,smal),w1=lerp(5,9,smal);x.beginPath();x.moveTo(k*hb(0)-w0,-140);x.lineTo(k*hb(0)+w0,-140);x.lineTo(k*hb(1)+w1,140);x.lineTo(k*hb(1)-w1,140);x.fill()};kant(-1);kant(1);
  x.lineCap="butt";x.lineWidth=13;x.strokeStyle=ROD;linje(x,-48,-78,48,-78);x.strokeStyle="#2F57E8";linje(x,-48*v,82,48*v,82);
  if(svar)streck(x,()=>{x.strokeStyle="#111";linje(x,-48,-110,-48,120);linje(x,48,-110,48,120)})}},
{id:"tornet",n:"Tornet",fraga:"Dra i toppen tills tornet är lika högt som marken är bred.",reg:"Tornets höjd",vag:-1,ord:["för lågt","för högt"],isar:"Tornet står mitt på",isarT:"Flytta tornet till kanten",
 varfor:"En lodrät linje ser oftast längre ut än en vågrät. Det blir extra tydligt när den delar den vågräta linjen på mitten. Flytta tornet till kanten och jämför igen.",
 p:{a:50,b:7},par:[["a","Var tornet står",0,50,1],["b","Hur tjocka strecken är",3,22,1]],greppa:(X,Y)=>(110-Y)/170,
 rita(x,v,f,p,svar){const X=-85+170*p.a/100*f;x.lineCap="butt";x.strokeStyle=BL;x.lineWidth=p.b;linje(x,-85,110,85,110);linje(x,X,110,X,110-170*v);if(!svar){x.fillStyle=OR;ring(x,X,110-170*v,10);x.fill()}
  if(svar)streck(x,()=>{linje(x,-85,110,-85,-60);linje(x,-85,-60,85,-60);linje(x,85,-60,85,110)})}},
{id:"gratt",n:"De grå rutorna",fraga:"Ställ in den högra rutan så att den får samma grå färg som den vänstra.",reg:"Högra rutans färg",vag:1,ord:["för mörk","för ljus"],isar:"Bakgrundens skillnad",min:.62,max:1.55,
 varfor:"Ögat mäter inte hur mycket ljus som kommer, utan hur en yta skiljer sig från det som finns runt omkring. Mot mörkt ser grått ljust ut, och mot ljust ser samma gråa mörkt ut.",
 p:{a:100,b:36},par:[["a","Skillnad i bakgrunden",0,100,1],["b","Rutornas storlek",16,60,1]],greppa:(X,Y)=>1.08-Y/260,full:true,
 rita(x,v,f,p,svar,R){const k=p.a/100*f,g=x.createLinearGradient(-200,0,200,0);g.addColorStop(.12,gra(lerp(128,22,k)));g.addColorStop(.88,gra(lerp(128,240,k)));x.fillStyle=g;x.fillRect(-R.w/2,-R.h/2,R.w,R.h);
  if(svar){x.fillStyle=gra(128);x.fillRect(-105,-9,210,18)}x.fillStyle=gra(128);x.fillRect(-105-p.b,-p.b,p.b*2,p.b*2);x.fillStyle=gra(kl(128*v,0,255));x.fillRect(105-p.b,-p.b,p.b*2,p.b*2)}}
];

/* Utforska: egna knappar och reglage. S är tillståndet, k(x) ger rutans innehåll. */
const vagSin=(x,a,b,c,d,am,w)=>{x.beginPath();const n=60;for(let i=0;i<=n;i++){const t=i/n,X=lerp(a,c,t),Y=lerp(b,d,t),o=Math.sin(t*w*P2)*am;i?x.lineTo(X+(b===d?0:o),Y+(b===d?o:0)):x.moveTo(X+(b===d?0:o),Y+(b===d?o:0))}x.stroke()};
const TR=(()=>{const A=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k],w=[215,-197],r=[118,26],h=[0,84],G="#d3d4d7",D="#85868b",V="#fff",F=[
  [[[455,111],[927,218],[927,551],[809,525],[809,441],[691,415],[691,331],[573,305],[573,221],[455,195]],G],
  [[[122,282],[240,308],[240,392],[358,418],[358,502],[476,528],[476,612],[594,638],[594,722],[122,615]],G],
  [[[122,282],[337,85],[455,111],[240,308]],V],[[[240,308],[455,111],[455,195],[240,392]],D]];
  for(let k=0;k<4;k++){const a=A([240,392],A(r,h),k),b=A(a,w),c=A(b,r),d=A(a,r);F.push([[a,b,c,d],V]);if(k<3)F.push([[d,c,A(c,h),A(d,h)],D])}return F})();
/* schackbrädet: i åt höger nedåt, j åt vänster nedåt */
const BP=(i,j)=>[(i-j)*30,-88+(i+j)*15],BA=[1,1],BB=[2,3];
const rutan=(x,i,j)=>{const a=BP(i,j),b=BP(i+1,j),c=BP(i+1,j+1),d=BP(i,j+1);x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(...c);x.lineTo(...d);x.closePath()};
const FLAGGA=(x,a,b)=>{x.fillStyle=a;x.fillRect(-120,-75,240,150);x.fillStyle=b;x.fillRect(-120,-15,240,30);x.fillRect(-45,-75,30,150)};
const KLOT=(()=>{const L=[];for(let i=0;i<220;i++){const y=1-(i+.5)/110,r=Math.sqrt(1-y*y),t=i*2.39996;L.push([Math.cos(t)*r,y,Math.sin(t)*r])}return L})();
const UTF=[
{id:"kafe",n:"Kafémuren",fraga:"Lutar de grå linjerna?",S:()=>({f:1,l:0}),
 rita(x,s){for(let y=0;y<7;y++){const o=[0,.5,1,.5,0,.5,1][y]*23*s.f;for(let k=-6;k<7;k++){x.fillStyle=(k&1)?"#14192b":"#fff";x.fillRect(k*46+o-20,y*38-133,46,38)}}
  x.fillStyle="#8b8f98";for(let y=0;y<=7;y++)x.fillRect(-300,y*38-135,600,4);if(s.l){x.fillStyle=ROD;for(let y=0;y<=7;y++)x.fillRect(-300,y*38-134.2,600,2.4)}},klipp:[-192,-135,384,270],
 ctl:s=>reglage("f","Skjut raderna i sidled",0,1,.01,s.f)+`<button class="b" data-v="l" aria-pressed="${!!s.l}">Lägg på en linjal</button>`,
 varfor:"Alla linjer är raka och parallella. När svarta och vita rutor ligger förskjutna på var sin sida om en grå linje gissar ögat på små lutningar, och hjärnan lägger ihop dem till en sned linje. Skjut raderna rakt under varandra så försvinner det."},
{id:"skuggan",n:"Skuggan",fraga:"Vilken ruta är mörkast, A eller B? Dra loss ruta A och lägg den på B.",S:()=>({t:1,X:0,Y:0}),
 rita(x,s){const M=107,Lj=165,K=M/Lj;x.save();
  if(s.t>0){x.globalAlpha=s.t;for(let i=0;i<6;i++)for(let j=0;j<6;j++){rutan(x,i,j);x.fillStyle=gra((i+j)&1?Lj:M);x.fill();x.strokeStyle=x.fillStyle;x.lineWidth=.6;x.stroke()}
   /* brädans kant */
   const a=BP(0,6),b=BP(6,6),c=BP(6,0);x.fillStyle="#6d5b45";x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(b[0],b[1]+16);x.lineTo(a[0],a[1]+16);x.fill();x.fillStyle="#8a7356";x.beginPath();x.moveTo(...b);x.lineTo(...c);x.lineTo(c[0],c[1]+16);x.lineTo(b[0],b[1]+16);x.fill();
   /* skugga med mjuk kant: flera lager som tillsammans blir exakt K inne i skuggan */
   x.save();x.beginPath();x.moveTo(...BP(0,0));x.lineTo(...BP(6,0));x.lineTo(...BP(6,6));x.lineTo(...BP(0,6));x.closePath();x.clip();const n=14,al=1-Math.pow(K,1/n);
   for(let k=0;k<n;k++){const w=1.02+.62*k/n,nx=-.848,ny=-.53,q=(t,g)=>BP(4.2-t+nx*g*w,1.2+1.6*t+ny*g*w);x.fillStyle=`rgba(0,0,0,${al})`;x.globalAlpha=1;x.beginPath();x.moveTo(...q(0,1));x.lineTo(...q(4,1));x.lineTo(...q(4,-1));x.lineTo(...q(0,-1));const m=BP(4.2,1.2);x.closePath();x.moveTo(m[0]+w*42,m[1]);x.ellipse(m[0],m[1],w*42,w*21,0,0,P2,true);x.fill("nonzero")}x.restore();x.globalAlpha=s.t;
   /* cylindern */
   const m=BP(4.2,1.2),g=x.createLinearGradient(m[0]-38,0,m[0]+38,0);g.addColorStop(0,"#1f6b46");g.addColorStop(.7,"#63c08c");g.addColorStop(1,"#3f9a69");x.fillStyle=g;x.beginPath();x.ellipse(m[0],m[1],38,19,0,0,Math.PI);x.lineTo(m[0]-38,m[1]-78);x.ellipse(m[0],m[1]-78,38,19,0,Math.PI,0,true);x.closePath();x.fill();x.fillStyle="#8fdcb0";x.beginPath();x.ellipse(m[0],m[1]-78,38,19,0,0,P2);x.fill()}
  x.globalAlpha=1;for(const [i,j] of[BA,BB]){rutan(x,i,j);x.fillStyle=gra(M);x.fill()}
  const lb=(i,j,t,dx=0,dy=0)=>{const c=BP(i+.5,j+.5);x.font="700 15px Inter,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle=t==="A"?"#fff":"#111";x.fillText(t,c[0]+dx,c[1]+dy)};lb(...BB,"B");
  x.save();x.translate(s.X,s.Y);rutan(x,...BA);x.fillStyle=gra(M);x.fill();if(s.X||s.Y){x.strokeStyle="#ffd86b";x.lineWidth=1.6;x.stroke()}lb(...BA,"A");x.restore();x.restore()},
 dra(X,Y,typ,s){const c=BP(BA[0]+.5,BA[1]+.5);if(typ==="ner")s.g=Math.hypot(X-c[0]-s.X,(Y-c[1]-s.Y)*1.4)<46?[X-s.X,Y-s.Y]:null;else if(typ==="dra"&&s.g){s.X=kl(X-s.g[0],-170,170);s.Y=kl(Y-s.g[1],-90,170)}else if(typ==="upp"&&s.g){s.g=null;const d=BP(BB[0]+.5,BB[1]+.5);if(Math.hypot(s.X-d[0]+c[0],s.Y-d[1]+c[1])<20){s.X=d[0]-c[0];s.Y=d[1]-c[1];s.traff=1}}},
 ctl:s=>reglage("t","Brädet runt omkring",0,1,.01,s.t)+`<button class="b" data-v="flytta">Flytta A till B åt mig</button>`,
 knapp(k,s,nu){if(k==="flytta"){const c=BP(BA[0]+.5,BA[1]+.5),d=BP(BB[0]+.5,BB[1]+.5);glid(0,1,900,t=>{s.X=(d[0]-c[0])*t;s.Y=(d[1]-c[1])*t;nu()})}},
 varfor:"Rutorna har exakt samma grå färg. Hjärnan ser skuggan från cylindern och räknar bort den: B måste vara en ljus ruta som bara råkar ligga i skugga. Oftast är det till stor hjälp, för då känner du igen färger även när ljuset ändras."},
{id:"trappan",n:"Trappan",fraga:"Står trappan på golvet, eller hänger den i taket? Vrid på bilden!",S:()=>({v:0}),
 rita(x,s){x.save();x.rotate(s.v*Math.PI/180);x.scale(.3,.3);x.translate(-530,-420);x.lineJoin="round";x.strokeStyle="#14192b";x.lineWidth=3.5;for(const[p,f]of TR){x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fillStyle=f;x.fill();x.stroke()}x.restore()},
 dra(X,Y,typ,s){const a=Math.atan2(Y,X)*180/Math.PI;if(typ==="ner")s.g=a-s.v;else if(typ==="dra")s.v=((a-s.g)%360+360)%360},
 ctl:s=>reglage("v","Vrid",0,360,1,s.v)+`<button class="b" data-v="vand">Vänd upp och ner</button>`,enhet:{v:v=>Math.round(v)+"°"},
 knapp(k,s,nu){if(k==="vand"){const a=s.v;glid(a,a+180,900,v=>{s.v=v%360;nu()})}},
 varfor:"Båda stämmer. Teckningen har inga ledtrådar om vad som är närmast, så hjärnan måste gissa, och den gissar helst på en trappa som man kan gå i. När du vrider bilden hoppar gissningen över till den andra trappan."},
{id:"snurror",n:"Snurrorna",fraga:"Bilden är helt stilla. Vad händer när du låter blicken vandra?",S:()=>({o:1}),
 rita(x,s){const F=s.o?["#111","#2747c9","#fff","#ffd21f"]:["#111","#2747c9","#111","#ffd21f"];const D=[[-134,-68],[0,-68],[134,-68],[-67,50],[67,50],[-201,50],[201,50],[-134,168],[0,168],[134,168],[-67,-186],[67,-186],[-201,-186],[201,-186]];
  x.fillStyle="#8f9d5c";x.fillRect(-900,-900,1800,1800);D.forEach(([a,b],q)=>{for(let r=0;r<6;r++){const y=64*Math.pow(.74,r),i=64*Math.pow(.74,r+1),n=24,dir=(q%2?1:-1);for(let k=0;k<n;k++){const bas=(k+(r%2)*.5)*P2/n;let u=0;const del=[.3,.2,.3,.2];for(let c=0;c<4;c++){const a0=bas+dir*u*P2/n;u+=del[c];const a1=bas+dir*u*P2/n;x.fillStyle=F[c];x.beginPath();x.arc(a,b,y,a0,a1,dir<0);x.arc(a,b,i,a1,a0,dir>0);x.fill()}}}x.fillStyle="#111";ring(x,a,b,64*Math.pow(.74,6)+1);x.fill()})},full:true,
 ctl:s=>`<div class="gx-kn"><button class="b ${s.o?"pa":""}" data-v="o:1" aria-pressed="${!!s.o}">Rätt ordning</button><button class="b ${s.o?"":"pa"}" data-v="o:0" aria-pressed="${!s.o}">Byt vitt mot svart</button></div><p class="gx-kalla">Blir du yr? Titta bort en stund.</p>`,
 varfor:"Ingenting rör sig. I utkanten av synfältet hinner ögat olika fort med starka och svaga skillnader mellan ljust och mörkt. När färgerna ligger i ordningen svart, blå, vit, gul kan hjärnan ta det för rörelse. Stirra på en enda snurra så stannar den. Alla ser inte effekten."},
{id:"flaggan",n:"Den osynliga flaggan",fraga:"Titta på pricken i 20 sekunder. Vilken flagga dyker upp sedan?",S:()=>({l:0,t:0}),
 rita(x,s){x.fillStyle=s.l===2?"#fff":"#F4F1EA";x.fillRect(-900,-900,1800,1800);if(s.l<2)FLAGGA(x,"#FF9A3D","#1A2CFF");x.fillStyle="#111";ring(x,-30,0,4);x.fill();if(s.l===1){x.strokeStyle="#111";x.lineWidth=5;x.beginPath();x.arc(0,112,15,-Math.PI/2,-Math.PI/2+P2*Math.min(1,s.t/20));x.stroke()}},full:true,
 tick(s,dt){if(s.l===1){s.t+=dt;if(s.t>=20){s.l=2;return"bygg"}return"mer"}},
 ctl:s=>s.l===1?`<p class="gx-t">Håll blicken på den svarta pricken. Ringen visar hur lång tid som är kvar.</p><button class="b" data-v="l:0">Avbryt</button>`:s.l===2?`<p class="gx-t">Titta kvar på pricken och blinka några gånger. Vad ser du?</p><button class="b" data-v="om">Gör om</button>`:`<button class="b vit" data-v="om">Starta 20 sekunder</button>`,
 knapp(k,s){if(k==="om"){s.l=1;s.t=0}},
 varfor:"De flesta ser den svenska flaggan i blått och gult. När ögat tittar länge på orange tröttnar det på just den färgen. På vitt papper saknas då orange, och kvar blir motsatsen: blått. Samma sak gör blått till gult."},
{id:"klotet",n:"Klotet",fraga:"Åt vilket håll snurrar klotet? Kan du få det att byta?",S:()=>({d:0,a:0,g:!lugn()}),
 rita(x,s){x.fillStyle="#0b1020";x.fillRect(-900,-900,1800,1800);const c=Math.cos(s.a),n=Math.sin(s.a);for(const[a,b,z]of KLOT){const X=a*c+z*n,Z=z*c-a*n,ljus=lerp(.92,.14+.86*(Z+1)/2,s.d),r=lerp(3,1.4+3.4*(Z+1)/2,s.d);x.fillStyle=`rgba(255,226,140,${ljus})`;ring(x,X*118,b*118,r);x.fill()}},full:true,
 tick(s,dt){if(s.g){s.a+=dt*.9;return"mer"}},
 ctl:s=>reglage("d","Visa vad som är nära",0,1,.01,s.d)+`<button class="b" data-v="g">${s.g?"Stanna":"Snurra"}</button>`,
 varfor:"Prickarna är bara platta prickar som glider åt höger och vänster. Hjärnan bygger ett klot av dem, men bilden säger inte vilka som är framför. Därför kan klotet snurra åt båda hållen, och ibland byter det av sig självt. Prova att bestämma dig för att det snurrar åt andra hållet. När de nära prickarna blir större och ljusare finns bara ett svar kvar."},
{id:"rutnatet",n:"Rutnätet",fraga:"Ser du grå prickar i korsningarna? Försök titta rakt på en!",S:()=>({v:0}),
 rita(x,s){x.fillStyle="#10131f";x.fillRect(-900,-900,1800,1800);x.strokeStyle="#fff";x.lineWidth=11;x.lineCap="butt";for(let i=-10;i<=10;i++){vagSin(x,i*46,-460,i*46,460,s.v*7,20);vagSin(x,-460,i*46,460,i*46,s.v*7,20)}},full:true,
 ctl:s=>reglage("v","Gör linjerna vågiga",0,1,.01,s.v),
 varfor:"Det finns inga prickar. Länge trodde forskarna att de visste varför: att celler i ögat jämför med sina grannar. Men när linjerna görs vågiga försvinner prickarna för de flesta, trots att korsningarna är kvar. Den gamla förklaringen räcker alltså inte."},
{id:"jagaren",n:"Den gröna pricken",fraga:"Titta på krysset i mitten en stund. Vad händer med de rosa prickarna?",S:()=>({g:false,t:0}),
 rita(x,s){x.fillStyle="#c9c9c9";x.fillRect(-900,-900,1800,1800);const bort=s.g?Math.floor(s.t/.11)%12:-1;for(let i=0;i<12;i++){if(i===bort)continue;const t=i*P2/12-Math.PI/2,X=Math.cos(t)*104,Y=Math.sin(t)*104,g=x.createRadialGradient(X,Y,0,X,Y,24);g.addColorStop(0,"rgba(226,110,214,.8)");g.addColorStop(.45,"rgba(226,110,214,.5)");g.addColorStop(1,"rgba(226,110,214,0)");x.fillStyle=g;ring(x,X,Y,24);x.fill()}x.strokeStyle="#111";x.lineWidth=3.4;linje(x,-9,0,9,0);linje(x,0,-9,0,9)},full:true,
 tick(s,dt){if(s.g){s.t+=dt;return"mer"}},ctl:s=>`<button class="b vit" data-v="g">${s.g?"Stanna":"Starta"}</button>`,
 varfor:"Den enda rörelsen är en lucka som flyttar sig runt. Där en rosa prick försvinner ser ögat motsatsen till rosa, alltså grönt. Håller du blicken helt stilla kan de rosa prickarna försvinna, för hjärnan slutar bry sig om det som aldrig ändras."}
];
const ALLA=[...STALL.map(d=>({...d,typ:"stall"})),...UTF.map(d=>({...d,typ:"utf"}))];

MPGrej.optiska=function(host){
  let R=null,mini=[],res={},gjort=new Set(),kedja=[];
  const stang=()=>{R&&R.stang();R=null;mini.forEach(m=>m.stang());mini=[]};
  /* rutans mitt och skala */
  const yta=(x,W,H,f)=>{const u=Math.min(W/400,H/300);x.save();x.translate(W/2,H/2);x.scale(u,u);f(u,{w:W/u,h:H/u});x.restore();return u};
  const papper=(x,W,H)=>{x.fillStyle="#F4F1EA";x.fillRect(0,0,W,H)};
  function malaU(x,W,H,d,s){papper(x,W,H);yta(x,W,H,(u,r)=>{if(d.klipp){x.beginPath();x.rect(...d.klipp);x.clip()}d.rita(x,s,r)})}
  function start(){stang();host.innerHTML=`<div class="gx-val"><h2>Lura din egen hjärna</h2><p>Ställ in, mät felet och ta sedan isär illusionen för att se vad som lurade dig.</p><div class="gx-rut">${ALLA.map((d,i)=>`<button data-i="${i}"><canvas></canvas><b>${d.n}</b><small class="${d.id in res?"r":""}">${d.id in res?"Du hade "+siff(Math.abs(res[d.id]))+" % fel":gjort.has(d.id)?"Utforskad":d.typ==="stall"?"Ställ in och mät":"Utforska"}</small></button>`).join("")}<button data-i="egen"><canvas></canvas><b>Bygg en egen</b><small>Lura en kompis</small></button></div></div>`;
    host.querySelectorAll(".gx-rut button").forEach(b=>{const cv=b.querySelector("canvas"),d=ALLA[b.dataset.i];mini.push(duk(cv,(x,W,H)=>{if(!d){papper(x,W,H);yta(x,W,H,()=>STALL[0].rita(x,1,1,{a:50,b:28},false));return}
      if(d.typ==="stall"){papper(x,W,H);yta(x,W,H,(u,r)=>d.rita(x,1,1,d.p,true&&false,r))}else malaU(x,W,H,d,d.S())},cv));b.onclick=()=>d?oppna(ALLA.indexOf(d)):egen()});host.querySelector(".gx-val").scrollTop=start.sk||0}
  const nav=i=>`<div class="gx-kn ner"><button class="b" data-k="alla">Alla illusioner</button><button class="b" data-k="nasta">Nästa</button></div>`;
  const kopplaNav=i=>{R.$("[data-k=alla]").onclick=start;R.$("[data-k=nasta]").onclick=()=>i+1<ALLA.length?oppna(i+1):start()};
  function oppna(i){const v=host.querySelector(".gx-val");if(v)start.sk=v.scrollTop;stang();const d=ALLA[i];d.typ==="stall"?stall(d,d.p,i):utforska(d,i)}

  /* Ställ in, mät och ta isär. klar: egen illusion som testas på en kompis */
  function stall(d,p,i,klar){
    const mi=d.min||.55,ma=d.max||1.5;let v=kl(1+(Math.random()<.5?-1:1)*(.26+Math.random()*.12),mi,ma),f=1,svar=false;
    R=ram(host,{label:d.n+". "+d.fraga,rita(x,W,H){papper(x,W,H);yta(x,W,H,(u,r)=>d.rita(x,v,f,p,svar,r))}});
    const satt=n=>{v=kl(n,mi,ma);const r=R.$("[data-r=v]");if(r)r.value=v;R.nu()};
    let g0=null;dra(R.cv,(X,Y,typ)=>{if(svar)return;const u=Math.min(R.W/400,R.H/300),q=d.greppa((X-R.W/2)/u,(Y-R.H/2)/u);if(typ==="ner")g0=[q,v];else if(typ==="dra"&&g0)satt(g0[1]+q-g0[0]);else if(typ==="upp")g0=null});
    R.cv.onkeydown=e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(s&&!svar){e.preventDefault();e.stopPropagation();satt(v+s*.01)}};
    R.p.innerHTML=`<p class="gx-kick">${klar?"Kompisens tur":d.n}</p><h2>${d.fraga}</h2><div class="gx-t">Lita på ögonen. Ingen linjal, inga fingrar!</div>${reglage("v",d.reg,mi,ma,.002,v,true)}<button class="b vit" data-k="klar">Nu är de lika</button>${klar?"":nav(i)}`;
    if(!klar)kopplaNav(i);R.$("[data-r=v]").oninput=e=>satt(+e.target.value);R.$$("[data-steg]").forEach(b=>b.onclick=()=>satt(v+.008*+b.dataset.steg.split(":")[1]));
    R.$("[data-k=klar]").onclick=()=>{const fel=(v-1)*100,ab=Math.abs(fel);svar=true;if(!klar){res[d.id]=ab;gjort.add(d.id)}
      const med=Math.sign(fel)===d.vag,txt=ab<1.5?"Nästan exakt lika! De flesta blir lurade här.":`Du gjorde ${d.id==="tornet"?"det":"den"} ${siff(ab)} procent ${d.ord[fel>0?1:0]}.`;
      R.p.innerHTML=`<p class="gx-kick">${klar?"Så gick det":d.n}</p><div class="gx-stor">${siff(ab)} % fel</div><div class="gx-t"><p>${txt} ${ab<1.5?"":med?(klar?"Illusionen fungerade!":"Så brukar det bli. Hjärnan lurade dig."):"De flesta har fel åt andra hållet."}</p>${klar?"":`<p>${d.varfor}</p>`}</div>
       ${reglage("f",d.isarT||d.isar,0,1,.01,1)}<div class="gx-kn"><button class="b" data-k="om">${klar?"En kompis till":"Prova igen"}</button><button class="b" data-k="lika">Gör dem exakt lika</button></div>${klar?`<div class="gx-kn ner"><button class="b" data-k="bygg">Tillbaka till bygget</button></div>`:nav(i)}`;
      if(d.isarT){const r=R.$("[data-r=f]");r.value=0;r.oninput=()=>{f=1-r.value;R.nu()}}else R.$("[data-r=f]").oninput=e=>{f=+e.target.value;R.nu()};
      R.$("[data-k=lika]").onclick=()=>glid(v,1,600,n=>{v=n;R&&R.nu()});R.$("[data-k=om]").onclick=()=>{stang();stall(d,p,i,klar)};
      if(klar){klar(fel*d.vag);R.$("[data-k=bygg]").onclick=()=>{stang();egen(d.id,p)}}else kopplaNav(i);R.p.scrollTop=0;R.nu()};
    R.nu()}

  function utforska(d,i){
    const s=d.S();let visa=false;gjort.add(d.id);
    R=ram(host,{label:d.n+". "+d.fraga,rita(x,W,H,dt){const t=d.tick&&d.tick(s,dt);malaU(x,W,H,d,s);if(t==="bygg")bygg();if(t==="mer")R.nu()}});
    if(d.dra)dra(R.cv,(X,Y,typ)=>{if(typ==="over")return;const u=Math.min(R.W/400,R.H/300);d.dra((X-R.W/2)/u,(Y-R.H/2)/u,typ,s);const r=R.$("[data-r=v]");if(r){r.value=s.v;ut()}R.nu()});
    const ut=()=>R.$$("[data-o]").forEach(o=>{const f=d.enhet&&d.enhet[o.dataset.o];o.textContent=f?f(s[o.dataset.o]):""});
    function bygg(){R.p.innerHTML=`<p class="gx-kick">${d.n}</p><h2>${d.fraga}</h2><div class="gx-ctl gx-p" style="overflow:visible;padding:0">${d.ctl(s)}</div>${visa?`<div class="gx-ruta">${d.varfor}</div>`:`<button class="b vit" data-k="varfor">Vad är det som händer?</button>`}${nav(i)}`;kopplaNav(i);ut();
      if(!visa)R.$("[data-k=varfor]").onclick=()=>{visa=true;bygg()};R.$$("[data-r]").forEach(r=>r.oninput=()=>{s[r.dataset.r]=+r.value;ut();R.nu()});
      R.$$("[data-v]").forEach(b=>b.onclick=()=>{const[k,w]=b.dataset.v.split(":");if(w!==undefined)s[k]=+w;else if(d.knapp&&!(k in s))d.knapp(k,s,()=>{const r=R&&R.$("[data-r=v]");if(r){r.value=s.v;ut()}R&&R.nu()});else s[k]=!s[k];bygg();R.nu()})}
    bygg();R.nu()}

  /* Bygg en egen: eleven bestämmer hur illusionen ser ut och testar den på en kompis */
  function egen(id=STALL[0].id,p0){stang();const d=STALL.find(q=>q.id===id),p={...(p0||d.p)};
    R=ram(host,{label:"Din egen illusion",rita(x,W,H){papper(x,W,H);yta(x,W,H,(u,r)=>d.rita(x,1,1,p,false,r))}});
    const bast=kedja.length?Math.max(...kedja.map(k=>k[1])):0;
    R.p.innerHTML=`<p class="gx-kick">Bygg en egen</p><h2>Hur mycket kan du lura en kompis?</h2><div class="gx-kn">${STALL.map(q=>`<button class="b ${q===d?"pa":""}" data-t="${q.id}" aria-pressed="${q===d}">${q.n}</button>`).join("")}</div>${d.par.map(q=>reglage(q[0],q[1],q[2],q[3],q[4],p[q[0]])).join("")}
     ${kedja.length?`<div class="gx-ruta">Senast: ${siff(Math.abs(kedja[kedja.length-1][1]))} % fel${kedja[kedja.length-1][1]<0?" åt andra hållet":""}. Bäst hittills: ${siff(Math.max(0,bast))} %.</div>`:`<div class="gx-t">Nu är de exakt lika. Dra i reglagen tills det inte ser ut så.</div>`}<div class="gx-kn ner"><button class="b" data-k="alla">Alla illusioner</button><button class="b vit" data-k="test">Testa på en kompis</button></div>`;
    R.$("[data-k=alla]").onclick=start;R.$$("[data-t]").forEach(b=>b.onclick=()=>egen(b.dataset.t));R.$$("[data-r]").forEach(r=>r.oninput=()=>{p[r.dataset.r]=+r.value;R.nu()});
    R.$("[data-k=test]").onclick=()=>{stang();stall(d,p,0,fel=>kedja.push([d.id,fel]))}}
  start();const T={ALLA,oppna,egen,start};window.__optiska=T;
  return()=>{stang();delete window.__optiska};
};
})();
