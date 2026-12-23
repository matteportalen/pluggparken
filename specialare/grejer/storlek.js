/* Storleksresan: steglös zoom från en atom till hela universum. Allt ligger i samma rymd i sina riktiga mått.
   Varje sak har längden m (meter) och en ritare rita(x,u) med mitten i origo, där u är bildpunkter per meter. */
(function(){
const {lugn,ram,dra,reglage,glid,rr,pling}=GX,P2=Math.PI*2,kl=(v,a,b)=>Math.max(a,Math.min(b,v));
const bilder={},hamta=(s,f)=>{if(bilder[s])return bilder[s];const i=new Image();i.onload=()=>{i.klar=true;MPGrej.storlek.nu&&MPGrej.storlek.nu()};i.src=s;return bilder[s]=i};
/* foto där sträckan a–b i bilden är m meter lång; cirkel: bara en rund del av bilden */
const foto=(s,m,a,b,o={})=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);let mjuk=null;const tona=i=>{const c=document.createElement("canvas"),w=c.width=i.width,h=c.height=i.height,q=c.getContext("2d");q.drawImage(i,0,0);q.globalCompositeOperation="destination-in";q.translate(w/2,h/2);q.scale(w/2,h/2);const g=q.createRadialGradient(0,0,.8,0,0,1);g.addColorStop(0,"#000");g.addColorStop(1,"rgba(0,0,0,0)");q.fillStyle=g;q.fillRect(-1,-1,2,2);return c};return{s,rita(x,u,A){const i=hamta(s);if(!i.klar)return;const k=m*u/L,mx=o.mitt?o.mitt[0]:i.width/2,my=o.mitt?o.mitt[1]:i.height/2;x.save();x.scale(k,k);x.translate(-mx,-my);
  if(o.cirkel){x.beginPath();x.arc(mx,my,o.cirkel,0,P2);x.clip()}else if(!o.ljus){rr(x,0,0,i.width,i.height,i.width*.04);x.clip()}if(o.ljus)x.globalCompositeOperation="lighter";x.drawImage(o.ljus?mjuk||(mjuk=tona(i)):i,0,0);x.restore();
  if(o.linje){x.save();x.scale(k,k);x.translate(-mx,-my);const n=[-(b[1]-a[1])/L,(b[0]-a[0])/L],e=16;x.strokeStyle="#ffd86b";x.lineWidth=kl(3/k,0,12);x.beginPath();x.moveTo(...a);x.lineTo(...b);for(const p of[a,b]){x.moveTo(p[0]-n[0]*e,p[1]-n[1]*e);x.lineTo(p[0]+n[0]*e,p[1]+n[1]*e)}x.stroke();x.restore()}}}};
/* siluett ur en svart svg, färgad ljus; h = höjd i meter */
const sil=(s,m,led)=>{let c=null;return{s,rita(x,u){const i=hamta(s);if(!i.klar)return;if(!c){const h=700,w=h*i.width/i.height;c=document.createElement("canvas");c.width=w;c.height=h;const q=c.getContext("2d");q.drawImage(i,0,0,w,h);q.globalCompositeOperation="source-in";const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,"#fff");g.addColorStop(1,"#b9cdf5");q.fillStyle=g;q.fillRect(0,0,w,h)}
  const k=m*u/(led==="b"?c.width:c.height);x.drawImage(c,-c.width*k/2,-c.height*k/2,c.width*k,c.height*k)}}};
const glod=(x,r,st)=>{const g=x.createRadialGradient(0,0,0,0,0,r);st.forEach(([a,c])=>g.addColorStop(a,c));x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,P2);x.fill()};
const atom={rita(x,u){const r=.55e-10*u;glod(x,r,[[0,"rgba(190,235,255,.95)"],[.25,"rgba(90,190,255,.62)"],[.65,"rgba(60,130,255,.22)"],[1,"rgba(60,130,255,0)"]]);x.fillStyle="#ffb35c";x.beginPath();x.arc(0,0,Math.max(1.2,r*.012),0,P2);x.fill()}};
const dna={rita(x,u){const b=1e-9*u,L=8e-9*u,n=64;x.save();x.rotate(-.5);x.lineCap="round";for(let i=0;i<n;i++){const t=i/n,y=(t-.5)*L,a=t*P2*2.35,X=Math.sin(a)*b;if(i%2===0){x.strokeStyle=["#ff9d6b","#7fd1a2","#ffd86b","#8fb6ff"][(i/2)%4];x.lineWidth=Math.max(.6,b*.13);x.beginPath();x.moveTo(-X,y);x.lineTo(X,y);x.stroke()}}
  for(const s of[1,-1]){x.strokeStyle=s>0?"#d9e6ff":"#8fa9dd";x.lineWidth=Math.max(1,b*.3);x.beginPath();for(let i=0;i<=n;i++){const t=i/n,y=(t-.5)*L,X=s*Math.sin(t*P2*2.35)*b;i?x.lineTo(X,y):x.moveTo(X,y)}x.stroke()}x.restore()}};
const blod={rita(x,u){const r=3.8e-6*u;glod(x,r,[[0,"#8e1f23"],[.35,"#a8282c"],[.62,"#e05550"],[.86,"#cf3b3b"],[1,"#8a1b20"]])}};
/* planet ur en platt karta */
const klot=(s,m)=>{let c=null;return{s,rita(x,u){const i=hamta(s);if(!i.klar)return;if(!c){const N=360,k=document.createElement("canvas");k.width=1024;k.height=512;const q=k.getContext("2d");q.drawImage(i,0,0,1024,512);const D=q.getImageData(0,0,1024,512).data;c=document.createElement("canvas");c.width=c.height=N;const y=c.getContext("2d"),I=y.createImageData(N,N);
   for(let b=0;b<N;b++)for(let a=0;a<N;a++){const X=(a+.5)/N*2-1,Y=(b+.5)/N*2-1,R=X*X+Y*Y;if(R>1)continue;const Z=Math.sqrt(1-R),lo=Math.atan2(X,Z)+3.6,la=Math.asin(Y),o=((Math.floor((lo/P2+1)%1*1024))+Math.floor((la/Math.PI+.5)*511)*1024)*4,l=.25+.85*Math.max(0,X*-.45+Y*-.3+Z*.84),p=(b*N+a)*4;I.data[p]=D[o]*l;I.data[p+1]=D[o+1]*l;I.data[p+2]=D[o+2]*l;I.data[p+3]=255*Math.min(1,(1-Math.sqrt(R))*N/2)}y.putImageData(I,0,0)}
  const d=m*u;x.drawImage(c,-d/2,-d/2,d,d)}}};
const AU=1.496e11,solsys={rita(x,u){for(const[a,c]of[[.39,"#c9b7a0"],[.72,"#ffd9a0"],[1,"#7fb4ff"],[1.52,"#ff8d65"],[5.2,"#e8c49a"],[9.6,"#f0d9a4"],[19.2,"#9fe3e8"],[30.1,"#7c9bff"]]){const r=a*AU*u;if(r<1||r>9000)continue;x.strokeStyle=c;x.lineWidth=1.5;x.globalAlpha*=.8;x.beginPath();x.arc(0,0,r,0,P2);x.stroke();x.globalAlpha/=.8;x.fillStyle=c;x.beginPath();x.arc(r*Math.cos(a*2.1),r*Math.sin(a*2.1),3.4,0,P2);x.fill()}const s=Math.max(5,1.39e9*u);glod(x,s*2.2,[[0,"#fff6d8"],[.35,"#ffc94d"],[1,"rgba(255,150,30,0)"]])}};
const tva=(m,a,b,na,nb)=>({rita(x,u){const L=m*u/2;x.strokeStyle="rgba(255,216,107,.85)";x.setLineDash([5,7]);x.lineWidth=1.6;x.beginPath();x.moveTo(-L,0);x.lineTo(L,0);x.stroke();x.setLineDash([]);if(L<30)return;for(const[k,f,n]of[[-1,a,na],[1,b,nb]]){if(!f)continue;x.save();x.translate(k*L,0);f(x,u,L);x.restore();x.fillStyle="#fff";x.font="600 14px Inter,sans-serif";x.textAlign="center";x.fillText(n,k*L,k<0?-Math.max(24,Math.min(60,L*.2)):Math.max(28,Math.min(70,L*.2))+8)}}});
const stj=c=>x=>glod(x,15,[[0,"#fff"],[.3,c],[1,"rgba(0,0,0,0)"]]);
const VG="bilder/storlek-14.jpg",AG="../ovriga/solsystemet/foton/andromeda.jpg";
const galax=(s,m,br)=>{const f=()=>{const i=hamta(s);return i};return(x,u)=>{const i=f();if(!i.klar)return;const w=m*u/br;x.globalCompositeOperation="lighter";x.drawImage(i,-w/2,-w*i.height/i.width/2,w,w*i.height/i.width)}};
const LY=9.461e15;
const L=[
 {n:"En atom",m:1.1e-10,r:atom,t:"En väteatom, den minsta som finns. Nästan hela atomen är tomrum runt en pytteliten kärna. Bilden är ritad."},
 {n:"DNA",m:2e-9,v:9e-9,r:dna,t:"Spiralen som bär ritningen till dig. Den är två nanometer bred och så lång att den från en enda cell skulle bli två meter. Bilden är ritad."},
 {n:"Ett virus",m:1e-7,r:foto("bilder/storlek-2.jpg",1e-7,[162,550],[362,550],{mitt:[262,550],cirkel:122}),t:"Ett coronavirus. Det är mindre än en bakterie och syns bara i ett elektronmikroskop."},
 {n:"En bakterie",m:2.2e-6,v:5e-6,r:foto("bilder/storlek-3.jpg",2.2e-6,[458,108],[555,322],{linje:1}),t:"Kolibakterier. Ungefär femhundra i rad blir en millimeter."},
 {n:"En röd blodkropp",m:7.6e-6,r:blod,t:"Den bär syre i ditt blod. I en droppe blod finns miljontals. Bilden är ritad."},
 {n:"Ett hårstrå",m:5.8e-5,v:1.1e-4,r:foto("bilder/storlek-4.jpg",5.8e-5,[450,246],[450,654],{linje:1}),t:"Tjockleken på ett hårstrå, uppmätt i mikroskopbilden. Det tunna strået ovanför är ull. Tunnare än så här är svårt att se med bara ögonen."},
 {n:"En myra",m:8e-3,v:1.6e-2,r:foto("bilder/storlek-5.jpg",8e-3,[592,345],[312,596],{linje:1,mitt:[470,470],cirkel:400}),t:"Knappt en centimeter. En myra kan bära saker som väger flera gånger mer än den själv."},
 {n:"En mus",m:.09,r:sil("../gissastorlek/bilder/ph-mus.svg",.09,"b"),t:"En husmus är ungefär nio centimeter lång, utan svansen."},
 {n:"Du",m:1.3,r:sil("../gissastorlek/bilder/ph-person.svg",1.3),t:"Ungefär en meter och trettio centimeter. Här börjar resan. Åt vilket håll vill du?"},
 {n:"En giraff",m:5,r:sil("../gissastorlek/bilder/ph-giraff.svg",5),t:"Världens högsta djur. Den kan titta in genom fönstret på andra våningen."},
 {n:"En blåval",m:28,r:sil("../gissastorlek/bilder/ph-blaval.svg",28,"b"),t:"Det största djur som någonsin har levt, så vitt man vet. De största blir runt 30 meter."},
 {n:"Eiffeltornet",m:330,r:sil("../gissastorlek/bilder/cm-eiffel.svg",330),t:"330 meter högt med antennen. Det står i Paris."},
 {n:"Mount Everest",m:8849,v:13000,r:foto("bilder/everest-1.jpg",8849,[450,738],[450,60],{}),t:"8 849 meter över havet. Så högt flyger också passagerarplan ibland."},
 {n:"Sverige på längden",m:1.572e6,r:{rita(x,u){const h=1.572e6*u;x.strokeStyle="#ffd86b";x.lineWidth=2;x.beginPath();x.moveTo(-h/2,0);x.lineTo(h/2,0);for(const k of[-1,1]){x.moveTo(k*h/2,-9);x.lineTo(k*h/2,9)}x.stroke();if(h>200){x.fillStyle="#fff";x.font="600 14px Inter,sans-serif";x.textAlign="center";x.fillText("Smygehuk",-h/2,30);x.fillText("Treriksröset",h/2,30)}}},t:"1 572 kilometer från Smygehuk i söder till Treriksröset i norr."},
 {n:"Månen",m:3.474e6,r:foto("bilder/manen-1.jpg",3.474e6,[78,434],[820,434],{mitt:[449,434],cirkel:371}),t:"Månen är drygt en fjärdedel så bred som jorden. Sverige är nästan hälften så långt som månen är bred."},
 {n:"Jorden",m:1.2742e7,r:foto("bilder/dygn-1.jpg",1.2742e7,[62,452],[838,452],{mitt:[450,452],cirkel:390}),t:"12 742 kilometer tvärs igenom."},
 {n:"Jupiter",m:1.398e8,r:klot("../ovriga/solsystemet/bilder/2k_jupiter.jpg",1.398e8),t:"Solsystemets största planet. Elva jordklot får plats i rad tvärs över den."},
 {n:"Solen",m:1.392e9,r:foto("bilder/storlek-10.jpg",1.392e9,[95,450],[805,450],{ljus:1,mitt:[450,450]}),t:"Mer än en miljon jordklot ryms inuti solen. Solen är vit, men den här bilden visar ett ljus som ögat inte kan se."},
 {n:"Betelgeuse",m:1.1e12,r:foto("bilder/storlek-11.jpg",1.1e12,[262,440],[632,440],{ljus:1,mitt:[447,440]}),t:"En röd superjätte. Om den låg där solen ligger skulle Mars bana hamna inuti stjärnan."},
 {n:"Solsystemet",m:9e12,r:solsys,t:"Från ena sidan av Neptunus bana till den andra. Banorna är ritade i rätt storlek, men solen och planeterna är förstorade, annars syns de inte."},
 {n:"Till närmaste stjärnan",m:4.02e16,r:tva(4.02e16,stj("#ffe9a8"),stj("#ff9d7a"),"Solen","Proxima Centauri"),t:"4,2 ljusår. Mellan solsystemet och närmaste stjärna finns nästan ingenting. Det var därför det blev så tomt på vägen hit."},
 {n:"Vintergatan",m:9.5e20,r:foto(VG,9.5e20,[165,450],[740,450],{ljus:1,mitt:[450,450]}),t:"Vår galax, med hundratals miljarder stjärnor. Ljuset behöver 100 000 år för att ta sig tvärs över. Ingen har fotograferat den utifrån, så bilden är ritad efter mätningar."},
 {n:"Till Andromedagalaxen",m:2.4e22,r:tva(2.4e22,null,galax(AG,1.4e21,.9),"","Andromeda"),t:"Två och en halv miljon ljusår. Ljuset du ser därifrån i kväll började sin resa innan det fanns människor som vi."},
 {n:"Laniakea",m:5e24,r:foto("bilder/rl-laniakea.jpg",5e24,[60,225],[860,225],{ljus:1}),t:"Vår superhop, med ungefär hundratusen galaxer. Namnet är hawaiiska och betyder ofantlig himmel."},
 {n:"Det observerbara universum",m:8.8e26,r:foto("bilder/rl-natet.jpg",8.8e26,[0,450],[900,450],{mitt:[450,450],cirkel:450}),t:"Allt som ljuset har hunnit nå oss från: 93 miljarder ljusår tvärs över. Vad som finns utanför vet ingen. Bilden är en datorberäkning av trådarna som galaxerna ligger i. Den visar egentligen bara en liten bit av universum."}
];
const UPP=[
 {q:"Hitta något som är större än ett virus men mindre än ett hårstrå.",ok:o=>o.m>1.2e-7&&o.m<5e-5,tips:"Zooma ut lite från viruset.",r:"Rätt! Både bakterier och blodkroppar passar där emellan."},
 {q:"Hitta något som är ungefär tusen gånger längre än en myra.",ok:o=>o.n==="En giraff",tips:"En myra är knappt en centimeter. Tusen sådana blir åtta meter.",r:"Rätt! Giraffen är fem meter, och det är det närmaste som finns här."},
 {q:"Hitta en himlakropp som är större än jorden men mindre än solen.",ok:o=>o.n==="Jupiter",tips:"Det är en planet.",r:"Rätt! Jupiter är elva gånger bredare än jorden, och solen är tio gånger bredare än Jupiter."},
 {q:"Hitta stjärnan som är störst.",ok:o=>o.n==="Betelgeuse",tips:"Fortsätt förbi solen.",r:"Rätt! Nästan 800 solar får plats i rad tvärs över Betelgeuse."},
 {q:"Hitta det minsta som du kan se med bara ögonen.",ok:o=>o.n==="Ett hårstrå",tips:"Du har många av dem på huvudet.",r:"Rätt! Allt som är mindre än ett hårstrå på resan behöver ett mikroskop."},
 {q:"Hitta något som ljuset behöver 100 000 år för att ta sig tvärs över.",ok:o=>o.n==="Vintergatan",tips:"Där bor vi, med alla stjärnor du kan se på natten.",r:"Rätt! Ljuset är det snabbaste som finns, och ändå tar det så lång tid."}
];
const upphojd=p=>(p<0?"⁻":"")+String(Math.abs(p)).split("").map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");
const fmt=m=>{const f=(v,s=2)=>v.toLocaleString("sv-SE",{maximumSignificantDigits:s});if(m<9e-7)return f(m*1e9)+" nanometer";if(m<1e-2)return f(m*1e3)+" millimeter";if(m<1)return f(m*100)+" centimeter";if(m<1e4)return f(m,4)+" meter";if(m<1e9)return f(m/1e3,5)+" kilometer";if(m<9e14){const k=m/1e3;return k>=1e9?f(k/1e9)+" miljarder kilometer":f(k/1e6)+" miljoner kilometer"}const y=m/LY;return y>=9.5e8?f(y/1e9)+" miljarder ljusår":y>=9.5e5?f(y/1e6)+" miljoner ljusår":f(y)+" ljusår"};
const ord=r=>{const f=v=>v.toLocaleString("sv-SE",{maximumSignificantDigits:2});for(const[u,n]of[[1e24,"kvadriljoner"],[1e18,"triljoner"],[1e15,"biljarder"],[1e12,"biljoner"],[1e9,"miljarder"],[1e6,"miljoner"]])if(r>=u)return f(r/u)+" "+n;return f(r)};
const LO=-10.6,HI=27.35,FARG=[[-10.6,[38,16,64]],[-7,[10,46,62]],[-4,[16,52,44]],[-1,[44,60,70]],[1,[38,84,142]],[4,[30,68,130]],[6.4,[8,14,34]],[14,[5,7,18]],[27.4,[16,8,34]]];
const bak=z=>{let i=0;while(i<FARG.length-2&&z>FARG[i+1][0])i++;const[a,A]=FARG[i],[b,B]=FARG[i+1],t=kl((z-a)/(b-a),0,1);return A.map((v,k)=>Math.round(v+(B[k]-v)*t))};
/* var allt ligger: varje sak läggs bredvid de mindre, så att de krymper in mot kanten */
let kant=0;L.forEach((o,i)=>{const v=o.v||o.m;o.x=/^Till /.test(o.n)?L[i-1].x+v/2:kant+v*.62;kant=o.x+v*.6});
const STJ=Array.from({length:170},(_,i)=>[(i*.61803)%1,(i*.7549+.13)%1,.5+((i*37)%10)/9]);

MPGrej.storlek=function(host){
  let z=Math.log10(1.3),mal=null,av=null,nu=-1,resa=false,U=null,vantar=null;
  const R=ram(host,{label:"Saker i rätt storlek, från en atom till universum. Zooma med reglaget.",rita});MPGrej.storlek.nu=()=>R.nu();
  const vy=o=>Math.max(o.m,(o.v||0)*.62),iz=o=>Math.log10(vy(o));
  /* kamerans mitt: exakt på varje sak, och däremellan rät linje i förhållande till hur stort fönstret är */
  function mitt(V){let i=0;while(i<L.length-2&&V>vy(L[i+1]))i++;const a=L[i],b=L[i+1],t=kl((V-vy(a))/(vy(b)-vy(a)),0,1);return a.x+(b.x-a.x)*t}
  const narmast=()=>{let b=0,d=9;L.forEach((o,i)=>{const q=Math.abs(iz(o)-z);if(q<d){d=q;b=i}});return b};
  function rita(x,W,H,dt){
    if(mal!==null){const d=mal-z,s=lugn()?99:resa?.55:Math.max(3,Math.abs(d)*3.2);if(Math.abs(d)<=s*dt||lugn()){z=mal;mal=null}else z+=Math.sign(d)*s*dt;R.nu();synka()}
    else if(resa){vantar=(vantar||0)+dt;if(vantar>2.6){vantar=0;const i=narmast();if(i<L.length-1)mal=iz(L[i+1]);else{resa=false;panel()}}R.nu()}
    const V=Math.pow(10,z),liten=Math.min(W,H),u=liten*.56/V,c=mitt(V),hog=H>W*1.15,b=bak(z);
    const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.hypot(W,H)/1.7);g.addColorStop(0,`rgb(${b})`);g.addColorStop(1,`rgb(${b.map(v=>v*.35|0)})`);x.fillStyle=g;x.fillRect(0,0,W,H);
    const s=kl((z-6)/1.2,0,1)*(1-kl((z-20)/2,0,1));if(s>0){x.fillStyle="#fff";STJ.forEach(q=>{x.globalAlpha=s*q[2]*.55;x.fillRect(q[0]*W,q[1]*H,q[2]*1.5,q[2]*1.5)});x.globalAlpha=1}
    const namn=[];
    L.forEach((o,i)=>{const v=(o.v||o.m)*u;if(v<1.6||v>liten*26)return;let px=(o.x-c)*u,X=W/2+(hog?0:px),Y=H/2-(hog?px:0);const r=v/2;if(X+r*1.4<0||X-r*1.4>W||Y+r*1.4<0||Y-r*1.4>H)return;
      const al=kl((v-1.6)/6,0,1)*kl(1-(v-liten*1.5)/(liten*6),0,1);if(al<=.01)return;x.save();x.globalAlpha=al;x.translate(X,Y);o.r.rita(x,u,al);x.restore();
      if(v>6&&v<liten*1.6)namn.push([o,X,Y,r,i])});
    /* namnen: den som är i mitten först, och inga som krockar */
    const tagna=[];const n=narmast();namn.sort((a,b)=>Math.abs(a[4]-n)-Math.abs(b[4]-n)).forEach(([o,X,Y,r,i])=>{x.font=`600 ${i===n?17:14}px Inter,sans-serif`;const w=x.measureText(o.n).width/2+9,h=i===n?16:13,ty=kl(Y+Math.min(r,liten*.36)+24,20,H-64),tx=kl(X,w+4,W-w-4);if(tagna.some(t=>Math.abs(t[0]-tx)<t[2]+w&&Math.abs(t[1]-ty)<t[3]+h))return;tagna.push([tx,ty,w,h]);x.globalAlpha=i===n?1:.78;x.fillStyle="rgba(4,8,18,.62)";rr(x,tx-w,ty-h,w*2,h*2,8);x.fill();x.fillStyle=i===n?"#ffd86b":"#fff";x.textAlign="center";x.textBaseline="middle";x.fillText(o.n,tx,ty+1);x.textBaseline="alphabetic";x.globalAlpha=1});
    if(!namn.length){x.fillStyle="rgba(255,255,255,.7)";x.font="600 17px Inter,sans-serif";x.textAlign="center";x.fillText(z>6?"Här är det nästan bara tomrum. Fortsätt!":"Här finns inget på vår resa. Fortsätt!",W/2,H/2)}
    /* skalstreck */
    const e=liten*.4/u>LY*.9?LY:1,m=Math.pow(10,Math.floor(Math.log10(liten*.4/u/e)+1e-9))*e,w=m*u,st=fmt(m*1.0000001);x.font="600 14px Inter,sans-serif";x.fillStyle="rgba(4,8,18,.6)";rr(x,8,H-50,Math.max(w,x.measureText(st).width)+16,42,8);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(16,H-22);x.lineTo(16,H-14);x.lineTo(16+w,H-14);x.lineTo(16+w,H-22);x.stroke();x.fillStyle="#fff";x.font="600 14px Inter,sans-serif";x.textAlign="left";x.fillText(st,16,H-30);
  }
  const jmf=m=>{const r=m/1.3;return r>1.4?`Måttet är ${ord(r)} gånger din längd.`:r<.7?`Din längd är ${ord(1/r)} gånger så stor.`:"Lika stort som du."};
  const kalla=o=>{const f=o.r.s;if(!f)return"";const n=f.split("/").pop(),A=typeof BILDER!=="undefined"?Object.values(BILDER).flat():[],b=A.find(q=>q.f===n);if(b)return`<a href="${b.s}" target="_blank" rel="noopener">${b.k}</a>`;if(/ph-/.test(n))return"Siluett: PhyloPic";if(/eiffel/.test(n))return"Siluett: Wikimedia Commons, CC0";if(/jupiter/.test(n))return"Bild: Solar System Scope, CC BY 4.0";if(/laniakea/.test(n))return`<a href="https://commons.wikimedia.org/wiki/File:Laniakea_with_Galaktika.jpg" target="_blank" rel="noopener">Bild: Ivanov · CC BY-SA 4.0 · Wikimedia Commons</a>`;if(/natet/.test(n))return`<a href="https://commons.wikimedia.org/wiki/File:Laniakea-2.jpg" target="_blank" rel="noopener">Bild: Tsaghkyan · CC BY-SA 4.0 · Wikimedia Commons</a>`;return""};
  function panel(){nu=-1;const u=U&&U.i<UPP.length?UPP[U.i]:null;
    R.p.classList.add('gx-fast');R.p.innerHTML=`<label class="gx-sl"><span>Zooma</span><output></output><span class="rad"><button type="button" class="b" data-k="in" aria-label="Till något mindre">−</button><input type="range" data-r="z" min="${LO}" max="${HI}" step=".01" value="${z}" aria-label="Zooma från litet till stort"><button type="button" class="b" data-k="ut" aria-label="Till något större">+</button></span></label>`+(U?u?`<p class="gx-kick">Uppdrag ${U.i+1} av ${UPP.length}</p><h2>${u.q}</h2><div class="gx-ruta ${U.kl||""}" ${U.tx?"":"hidden"}>${U.tx||""}</div>`:`<h2>Alla uppdrag klara!</h2><div class="gx-t">Du har rest genom allt som är känt, från det minsta till det största.</div>`:"")
     +`<${U?"div class='gx-t'":"h2"} data-n></${U?"div":"h2"}><div class="gx-stor" data-m></div><div class="gx-t" data-t ${U?"hidden":""}></div>
     <div class="gx-kn">${U?(u?(U.kl==="ok"?`<button class="b vit" data-k="nasta">Nästa</button>`:`<button class="b vit" data-k="har">Det är den här!</button><button class="b" data-k="tips">Tips</button>`):`<button class="b" data-k="omigen">Gör om uppdragen</button>`)+`<button class="b" data-k="slut">Utforska fritt</button>`:`<button class="b vit" data-k="res">${resa?"Pausa":"Res genom allt"}</button><button class="b" data-k="upp">Uppdrag</button>`}</div><div class="gx-kalla" data-c></div>`;
    synka()}
  function synka(){const i=narmast(),o=L[i],r=R.$("[data-r=z]");if(r&&document.activeElement!==r)r.value=z;else if(r&&mal!==null)r.value=z;if(i===nu)return;nu=i;if(!R.$("[data-n]"))return;R.$("[data-n]").textContent=U?"Du är vid: "+o.n:o.n;R.$("[data-m]").textContent=fmt(o.m);if(U)R.$("[data-m]").hidden=true;R.$("[data-t]").innerHTML=`<p>${o.t}</p><p>${o.n==="Du"?"Tio upphöjt till noll är en meter.":jmf(o.m)} ${o.n==="Du"?"":`Storleken är ungefär 10${upphojd(Math.round(Math.log10(o.m)))} meter.`}</p>`;R.$("[data-c]").innerHTML=kalla(o);r&&r.setAttribute("aria-valuetext",o.n+", "+fmt(o.m))}
  const till=v=>{mal=kl(v,LO,HI);R.nu()},stopp=()=>{if(resa){resa=false;panel()}mal=null};
  R.p.oninput=e=>{if(e.target.dataset.r==="z"){const v=+e.target.value;stopp();z=v;synka();R.nu()}};
  R.p.onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;const k=b.dataset.k,i=narmast();
    if(k==="in"||k==="ut"){if(resa){resa=false;panel()}const bas=mal!==null?L.reduce((a,o,j)=>Math.abs(iz(o)-mal)<Math.abs(iz(L[a])-mal)?j:a,0):i;till(iz(L[kl(bas+(k==="ut"?1:-1),0,L.length-1)]))}
    if(k==="res"){resa=!resa;vantar=9;if(resa&&i===L.length-1){z=iz(L[0]);vantar=0}mal=null;panel();R.nu()}
    if(k==="upp"||k==="omigen"){resa=false;U={i:0};panel()}if(k==="slut"){U=null;panel()}
    if(k==="tips"){U.kl="";U.tx=UPP[U.i].tips;panel()}
    if(k==="har"){const o=L[i],ja=UPP[U.i].ok(o);pling(ja);U.kl=ja?"ok":"fel";U.tx=ja?UPP[U.i].r:`${o.n} är ${fmt(o.m)}. Det stämmer inte in. Leta vidare!`;panel()}
    if(k==="nasta"){U={i:U.i+1};if(U.i===UPP.length)try{Ljud.fanfare()}catch(_){}panel()}};
  /* fingrar: dra uppåt eller nedåt zoomar, nyp med två, tryck på en sak för att åka dit */
  const F=new Map();let g0=null;const avst=()=>{const[a,b]=[...F.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  R.cv.addEventListener("pointerdown",e=>{F.set(e.pointerId,[e.clientX,e.clientY]);try{R.cv.setPointerCapture(e.pointerId)}catch(_){}g0={y:e.clientY,x:e.clientX,z,d:F.size===2?avst():0,flytt:0}});
  R.cv.addEventListener("pointermove",e=>{if(!F.has(e.pointerId)||!g0)return;F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size===2){stopp();z=kl(g0.z-Math.log10(avst()/g0.d)*2.2,LO,HI);g0.flytt=99}else if(F.size===1){g0.flytt=Math.max(g0.flytt,Math.hypot(e.clientY-g0.y,e.clientX-g0.x));if(g0.flytt<8)return;stopp();z=kl(g0.z+(g0.y-e.clientY)/R.H*7,LO,HI)}synka();R.nu()});
  const slapp=e=>{if(!F.delete(e.pointerId))return;if(F.size){g0={y:[...F.values()][0][1],x:0,z,d:0,flytt:99};return}if(g0&&g0.flytt<8&&e.type==="pointerup"){const b=R.cv.getBoundingClientRect(),X=e.clientX-b.left-R.W/2,Y=e.clientY-b.top-R.H/2,V=Math.pow(10,z),u=Math.min(R.W,R.H)*.56/V,c=mitt(V),hog=R.H>R.W*1.15,q=hog?-Y:X,p=hog?X:Y;const t=L.filter(o=>{const r=Math.max(16,(o.v||o.m)*u/2);return Math.abs((o.x-c)*u-q)<r&&Math.abs(p)<r}).sort((a,b)=>a.m-b.m)[0];if(t){if(resa){resa=false;panel()}till(iz(t))}}g0=null};
  R.cv.addEventListener("pointerup",slapp);R.cv.addEventListener("pointercancel",slapp);
  R.cv.addEventListener("wheel",e=>{e.preventDefault();stopp();z=kl(z+Math.sign(e.deltaY)*Math.min(60,Math.abs(e.deltaY))*.0022,LO,HI);synka();R.nu()},{passive:false});
  const tg=e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!s||e.target.type==="range")return;const b=R.$(`[data-k=${s>0?"ut":"in"}]`);b&&b.click()};document.addEventListener("keydown",tg);
  /* hämta alla bilder i förväg så att resan inte hackar */
  L.forEach(o=>o.r.s&&hamta(o.r.s));hamta(VG);hamta(AG);panel();
  window.__storlek={L,UPP,satt(v){z=v;mal=null;synka();R.nu()},get z(){return z},iz};
  return()=>{document.removeEventListener("keydown",tg);R.stang();delete window.__storlek;MPGrej.storlek.nu=null};
};
})();
