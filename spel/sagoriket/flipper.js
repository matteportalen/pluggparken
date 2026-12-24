/* Flipperbordet i Sagoriket: belöningen efter sista svarsporten. Egen fysik med fasta tidssteg, inga bibliotek.
   MPFlipper.nytt({vid,tema,c,kulor,rek,ljud,klar}) ger ett bord med steg(dt,IN), rita(ctx,W,H,dpr,bilder), peka(id,sida), slapp(id), knuffa().
   Måtten är bordets egna: 520 × 900, spelplanen x 20–460 och skjutrännan till höger. Bordet är spegelvänt kring x = 240. */
window.MPFlipper=(()=>{
const BW=520,BH=900,R=11,GR=900,H=1/480,VMAX=1500,TID=120;
const RANG=["Lärling","Vandrare","Stigfinnare","Riddare","Trollkarl","Drakryttare","Sagomästare"];
const UPPDRAG=[
  {typ:"studs",n:6,txt:"Träffa studsarna"},{typ:"ramp",n:1,txt:"Skjut upp kulan i en ramp"},{typ:"tavla",n:3,txt:"Fäll de tre tavlorna"},
  {typ:"kammare",n:1,txt:"Skjut in kulan i skattkammaren"},{typ:"snurra",n:15,txt:"Få fart på snurran"},{typ:"ramp",n:3,txt:"Skjut ramper"},{typ:"saga",n:4,txt:"Tänd bokstäverna S A G A"}];
const lugn=matchMedia("(prefers-reduced-motion:reduce)").matches;
const sp=x=>480-x; // spegling
/* ---------- Banan: väggar som streck med tjocklek ---------- */
const V=[];const vagg=(p,o={})=>{for(let i=0;i<p.length-1;i++)V.push(Object.assign({x1:p[i][0],y1:p[i][1],x2:p[i+1][0],y2:p[i+1][1],r:3,e:.35},o));};
const bada=(p,o)=>{vagg(p,o);vagg(p.map(([x,y])=>[sp(x),y]),o);};
const RAMPV=[[98,452],[90,350],[84,290],[92,262],[108,262],[126,300],[136,350],[146,452]],GUID=[[62,694],[62,752],[150,799]],SLING=[[97,650],[97,727],[146,755]];
const HUS=[[196,424],[196,386],[240,360],[284,386],[284,424]],POST=[156,198,240,282,324];
vagg([[462,262],[462,BH]]);bada(RAMPV);bada(GUID);bada(SLING.slice(0,2));bada(SLING.slice(1));vagg(HUS);
POST.forEach(x=>vagg([[x,122],[x,156]],{r:4,e:.5}));
vagg([[20,556],[52,612]],{ner:true});vagg([[460,556],[428,612]],{ner:true}); // fällor som bara stoppar kulor på väg ner
vagg([[462,262],[500,222]],{grind:true});
vagg([SLING[0],SLING[2]],{sling:0,r:4});vagg([SLING[0],SLING[2]].map(([x,y])=>[sp(x),y]),{sling:1,r:4});
/* Rampernas väg: mjuk kurva upp, runt och ner till spelarens spak */
function kurva(p){const ut=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];
  for(let k=0;k<14;k++){const t=k/14,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);ut.push({x:f(0),y:f(1)});}}
  const l=p[p.length-1];ut.push({x:l[0],y:l[1]});let s=0;ut.forEach((q,i)=>{if(i)s+=Math.hypot(q.x-ut[i-1].x,q.y-ut[i-1].y);q.s=s;});return ut;}
const VAG0=[[122,446],[113,370],[107,300],[92,240],[62,226],[42,262],[40,380],[42,540],[52,630],[79,692]];
const VAG=[kurva(VAG0),kurva(VAG0.map(([x,y])=>[sp(x),y]))];
const paVag=(v,s)=>{let i=1;while(i<v.length-1&&v[i].s<s)i++;const a=v[i-1],b=v[i],d=b.s-a.s||1,t=Math.max(0,Math.min(1,(s-a.s)/d));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,dx:(b.x-a.x)/d,dy:(b.y-a.y)/d};};
const BUMP=[{x:185,y:226,r:26},{x:295,y:226,r:26},{x:240,y:302,r:26}];

function nytt(o){
  const L=(n,...a)=>{const f=(o.ljud()||{})[n];if(f)f(...a);},C=o.c;
  const f={poang:0,kulor:o.kulor,rang:0,uppdrag:0,del:0,tid:TID,slut:false,bollar:[],gnist:[],text:[],skak:0,kolv:0,rekord:false};
  const bump=BUMP.map(b=>Object.assign({hit:0},b)),sling=[0,0],tavlor=[0,1,2].map(i=>({x1:201+i*27,x2:225+i*27,nere:false,hit:0})),saga=[false,false,false,false];
  const arm=[{px:152,py:808,a:.5,w:0,s:1},{px:328,py:808,a:.5,w:0,s:-1}]; // vinkeln räknas utåt från fästet, minus = uppslagen
  let radd=[true,true],snurr=0,snurrV=0,mult=1,oppningar=0,ack=0,tt=0,msg=null,forr={},tryckt=[0,0],laddar=false,kolvKalla=null,knuffar=[],tilt=0,nyT=0,resetT=0,slutT=0,extra=false,fingrar=new Map(),startad=false,sistaSagt=false,ned_=[0,0],super_=1,skott=false;
  const ny=(auto)=>{f.bollar.push({x:481,y:842,vx:0,vy:auto?-1380-Math.random()*120:0,rot:0,ranna:true,vantar:!auto,spar:auto?0:9,still:0,svans:[]});if(!auto){super_=Math.floor(Math.random()*4);skott=true;}};
  const sag=(t,s=1.9,stor=false)=>{msg={t,s,stor};};
  const poang=(p,x,y,visa)=>{p*=mult;f.poang+=p;if(visa!==false&&x!=null&&f.text.length<9)f.text.push({x,y,t:0,s:"+"+p});};
  const gnist=(x,y,n,c)=>{if(lugn)n=Math.ceil(n/3);for(let i=0;i<n&&f.gnist.length<130;i++){const a=Math.random()*6.283,v=60+Math.random()*220;f.gnist.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,liv:.35+Math.random()*.4,c:c||C[i%3]});}};
  const uppd=()=>UPPDRAG[f.uppdrag%UPPDRAG.length];
  function hand(typ,n=1){const u=uppd();if(u.typ!==typ||f.slut)return;f.del+=n;if(f.del<u.n)return;
    f.del=0;f.uppdrag++;f.rang=Math.min(RANG.length-1,f.uppdrag);poang(1000,240,520);gnist(240,480,40);L("fanfare");sag(f.uppdrag<RANG.length?`Uppdrag klart! Du är ${RANG[f.rang]}`:"Uppdrag klart!",2.4,true);
    const v=uppd();if(v.typ==="saga")saga.fill(false);if(v.typ==="tavla"&&tavlor.some(t=>t.nere))tavlor.forEach(t=>t.nere=false);}
  /* ---------- Fysik ---------- */
  function studs(b,cx,cy,rad,e,ytx=0,yty=0){const dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);if(d>=R+rad||d<1e-6)return null;
    const nx=dx/d,ny=dy/d;b.x=cx+nx*(R+rad);b.y=cy+ny*(R+rad);const vn=(b.vx-ytx)*nx+(b.vy-yty)*ny;
    if(vn<0){const k=vn>-60?1:1+e;b.vx-=k*vn*nx;b.vy-=k*vn*ny;}return{nx,ny,vn};}
  const nara=(b,x1,y1,x2,y2)=>{const vx=x2-x1,vy=y2-y1,t=Math.max(0,Math.min(1,((b.x-x1)*vx+(b.y-y1)*vy)/(vx*vx+vy*vy)));return[x1+vx*t,y1+vy*t,t];};
  function boll(b){
    if(b.fast>0){b.fast-=H;if(b.fast<=0){b.vx=(Math.random()<.5?-1:1)*(60+Math.random()*70);b.vy=420;b.y=434;b.x=240;resetT=.01;tavlor.forEach(t=>t.nere=false);L("shoot");}return;}
    if(b.vag!=null){const v=VAG[b.vag];let q=paVag(v,b.s);b.v+=GR*q.dy*H*(b.s<200?.9:1);if(b.s>240)b.v=Math.max(170,Math.min(620,b.v));b.s+=b.v*H;q=paVag(v,b.s);b.x=q.x;b.y=q.y;b.rot+=b.v*H/R;
      if(b.s<=0){b.vag=null;b.vx=0;b.vy=Math.max(120,-b.v);b.y=452+R;}
      else if(b.s>=v[v.length-1].s){const i=b.vag;b.vag=null;b.vx=0;b.vy=170;poang(500,b.x+(i?-40:40),650);L("chime");gnist(b.x,b.y,14);hand("ramp");}
      return;}
    if(b.vantar){b.y=842+f.kolv*22;return;}
    const y0=b.y;b.vy+=GR*H;b.vx*=.99985;b.vy*=.99985;const vf=Math.hypot(b.vx,b.vy);if(vf>VMAX){b.vx*=VMAX/vf;b.vy*=VMAX/vf;}
    b.x+=b.vx*H;b.y+=b.vy*H;b.rot+=b.vx*H/R;
    // ytterväggar och bågen
    if(b.y<260){const dx=b.x-260,dy=b.y-260,d=Math.hypot(dx,dy),m=240-R;if(d>m){const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x=260+nx*m;b.y=260+ny*m;if(vn>0){b.vx-=1.2*vn*nx;b.vy-=1.2*vn*ny;}}}
    else{if(b.x<20+R){b.x=20+R;b.vx=Math.abs(b.vx)*.45;}if(b.x>500-R){b.x=500-R;b.vx=-Math.abs(b.vx)*.45;}}
    if(b.ranna){if(b.x<448&&b.y<300)b.ranna=false;else if(b.y>842&&b.vy>0){b.y=842;b.vy=0;b.vx=0;b.vantar=true;return;}}
    for(const w of V){if((w.ner&&b.vy<=0)||(w.grind&&b.ranna))continue;if(b.y<Math.min(w.y1,w.y2)-18||b.y>Math.max(w.y1,w.y2)+18)continue;
      const [cx,cy]=nara(b,w.x1,w.y1,w.x2,w.y2),k=studs(b,cx,cy,w.r,w.e);
      if(k&&w.sling!=null&&k.vn<-70){const q=270+Math.random()*90;b.vx=k.nx*q;b.vy=k.ny*q;if(sling[w.sling]<=0){poang(20,null);L("pop");gnist(cx,cy,6);}sling[w.sling]=.16;}}
    for(const m of bump){const k=studs(b,m.x,m.y,m.r,.6);if(k){b.vx=k.nx*430+(Math.random()-.5)*30;b.vy=k.ny*430;if(m.hit<=0){m.hit=.22;poang(100,m.x,m.y-34);L("chime");gnist(m.x+k.nx*m.r,m.y+k.ny*m.r,8);if(!lugn)f.skak=Math.max(f.skak,.12);hand("studs");}}}
    if(b.y>400&&b.y<445)for(const t of tavlor)if(!t.nere){const [cx,cy]=nara(b,t.x1,424,t.x2,424),k=studs(b,cx,cy,5,.4);if(k&&k.vn<-40){t.nere=true;poang(150,cx,460);L("clonk");gnist(cx,430,9);hand("tavla");
      if(tavlor.every(x=>x.nere)){radd=[true,true];sag("Skattkammaren är öppen!");L("magic");}break;}}
    // skattkammaren
    if(tavlor.every(t=>t.nere)&&b.y<414&&b.y>368&&b.x>205&&b.x<275&&resetT<=0){b.fast=1.3;b.x=240;b.y=394;b.vx=b.vy=0;oppningar++;poang(1000,240,350);gnist(240,394,34,"#FFD84D");L("fanfare");
      if(oppningar%2===1&&f.bollar.length<3){sag("Dubbla kulor!",2.2,true);nyT=1.5;}else if(!extra){extra=true;f.kulor++;sag("Extra kula!",2.2,true);}else{poang(1500,240,330);sag("Skatten är din!",2,true);}hand("kammare");return;}
    // ramper: öppningen ligger vid y = 446
    for(const i of [0,1]){const mx=i?358:122;if(y0>446&&b.y<=446&&Math.abs(b.x-mx)<21&&b.vy<0){b.vag=i;b.s=.1;b.v=Math.hypot(b.vx,b.vy);L("whoosh");return;}}
    // snurran i vänstra banan, loopen i den högra
    if((y0-400)*(b.y-400)<=0&&y0!==b.y){if(b.x<92)snurrV=Math.max(snurrV,Math.abs(b.vy)/75);else if(b.x>388&&b.x<460&&b.vy<0){poang(200,424,380);L("pip");}}
    // S A G A
    if((y0-140)*(b.y-140)<=0&&y0!==b.y&&b.x>156&&b.x<324){const i=Math.floor((b.x-156)/42);if(skott&&i===super_){poang(1500,b.x,100);sag("Superskott!",1.6,true);L("magic");}skott=false;
      if(!saga[i]){saga[i]=true;poang(100,b.x,110);L("pip");gnist(b.x,140,6);hand("saga");if(saga.every(Boolean)){mult=Math.min(5,mult+1);sag(`S A G A! Alla poäng gånger ${mult}`,2,true);L("fanfare");saga.fill(false);}}}
    // spakarna: ytans egen fart följer med in i studsen, därför går det att sikta
    for(const a of arm){const ex=a.px+a.s*Math.cos(a.a)*68,ey=a.py+Math.sin(a.a)*68,[cx,cy,t]=nara(b,a.px,a.py,ex,ey),w=a.w*a.s,k=studs(b,cx,cy,10-4*t,a.w<-1?.25:.3,-w*(cy-a.py),w*(cx-a.px));if(k&&a.w<-1&&k.vn<-300&&a.sl<=0){a.sl=.15;L("hop");}}
    // räddarna i sidorännorna
    if(b.y>800&&b.vy>0){const i=b.x<60?0:b.x>420&&b.x<460?1:-1;if(i>=0&&radd[i]){radd[i]=false;b.x=i?442:38;b.vx=0;b.vy=-1250;L("shoot");gnist(b.x,b.y,16);sag("Räddad!",1.2);}}
    // fast någonstans (inte i en hållen spak): knuffa loss
    if((b.y<745||(!ned_[0]&&!ned_[1]))&&!b.ranna&&Math.hypot(b.vx,b.vy)<25){b.still+=H;if(b.still>1.2){b.still=0;b.vx=(b.x<240?1:-1)*(90+Math.random()*80);b.vy=-260;}}else b.still=0;
    if(b.spar>0&&!b.ranna)b.spar-=H;
    if(b.y>BH+20)b.borta=true;}
  function litet(IN){tt+=H;
    const ned=[tryckt[0]>0||IN.v||IN.u||[...fingrar.values()].includes("v"),tryckt[1]>0||IN.h||IN.u||[...fingrar.values()].includes("h")];tryckt=tryckt.map(x=>x-H);
    ned_=ned;arm.forEach((a,i)=>{const pa=ned[i]&&tilt<=0&&!f.dod,mal=pa?-.5:.5,forra=a.a;a.sl=Math.max(0,(a.sl||0)-H);a.a+=Math.sign(mal-a.a)*Math.min(Math.abs(mal-a.a),(pa?18:9)*H);a.w=(a.a-forra)/H;});
    if(nyT>0){nyT-=H;if(nyT<=0)ny(true);}if(resetT>0){resetT+=H;if(resetT>.5)resetT=0;}
    if(snurrV>0){const f0=Math.floor(snurr);snurr+=snurrV*H;snurrV-=(1.5+snurrV*.75)*H;if(Math.floor(snurr)>f0){poang(20,null);L("pip");hand("snurra");}}
    f.bollar.forEach(boll);
    for(let i=0;i<f.bollar.length;i++)for(let j=i+1;j<f.bollar.length;j++){const a=f.bollar[i],b=f.bollar[j];if(a.vag!=null||b.vag!=null||a.fast>0||b.fast>0||a.vantar||b.vantar)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<2*R&&d>0){const nx=dx/d,ny=dy/d,l=(2*R-d)/2;a.x-=nx*l;a.y-=ny*l;b.x+=nx*l;b.y+=ny*l;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){a.vx+=v*nx*.95;a.vy+=v*ny*.95;b.vx-=v*nx*.95;b.vy-=v*ny*.95;}}}
    const bort=f.bollar.filter(b=>b.borta);if(bort.length){f.bollar=f.bollar.filter(b=>!b.borta);
      if(!f.bollar.length&&nyT<=0){const b=bort[0];if(b.spar>0&&!f.dod){sag("Kulan får en ny chans!");L("magic");nyT=.5;}
        else{f.kulor--;mult=1;L("fall");if(f.kulor>0&&f.tid>0){sag(f.kulor===1?"Sista kulan!":`${f.kulor} kulor kvar`);radd=[true,true];ny(false);}else slut();}}}}
  function slut(){f.slut=true;slutT=0;f.kulor=0;f.rekord=f.poang>(o.rek||0);if(f.rekord&&f.poang>0){for(let i=0;i<4;i++)gnist(100+i*95,300+i%2*120,30);L("fanfare");}sag("Bra spelat!",9,true);}
  function knuffa(){if(f.slut||tilt>0||!f.bollar.some(b=>!b.vantar))return;knuffar=knuffar.filter(t=>tt-t<5);if(knuffar.length&&tt-knuffar[knuffar.length-1]<.35)return;knuffar.push(tt);
    if(knuffar.length>4){tilt=2.5;knuffar=[];sag("För många knuffar! Spakarna vilar.",2.5);L("bad");return;}
    const r=Math.random()<.5?-1:1;f.bollar.forEach(b=>{if(b.vag==null&&!b.vantar&&!(b.fast>0)&&!b.ranna){b.vx+=r*130;b.vy-=170;}});f.skak=lugn?0:.3;L("clonk");}
  f.knuffa=knuffa;f.vantar=()=>f.bollar.some(b=>b.vantar);
  f.peka=(id,sida)=>{fingrar.set(id,sida);tryckt[sida==="v"?0:1]=.07;bokstav(sida==="v"?-1:1);if(f.vantar()&&!laddar){laddar=true;kolvKalla=id;}};
  f.slapp=id=>{fingrar.delete(id);if(laddar&&kolvKalla===id)skjut();};
  f.slappAlla=()=>{fingrar.clear();laddar=false;f.kolv=0;};
  const bokstav=d=>{if(d<0)saga.push(saga.shift());else saga.unshift(saga.pop());};
  function skjut(){laddar=false;const b=f.bollar.find(b=>b.vantar);if(b){b.vantar=false;b.vy=-(1240+Math.max(.04,f.kolv)*300);b.y=842;startad=true;L("shoot");}f.kolv=0;}
  f.steg=(dt,IN)=>{
    // nya tryck på tangenterna (IN.xT är tryck som hann släppas mellan två bilder)
    const ny_=k=>{const n=(IN[k]&&!forr[k])||IN[k+"T"];IN[k+"T"]=false;forr[k]=!!IN[k];return n;};
    const v=ny_("v"),h=ny_("h"),u=ny_("u"),m=ny_("m");if(v||u){tryckt[0]=.07;if(v)bokstav(-1);}if(h||u){tryckt[1]=.07;if(h)bokstav(1);}
    if((m||u)&&f.vantar()&&!laddar){laddar=true;kolvKalla="t";}else if(m)knuffa();
    if(laddar){f.kolv=Math.min(1,f.kolv+dt/.9);if(kolvKalla==="t"&&!IN.m&&!IN.u)skjut();}
    if(tilt>0)tilt-=dt;
    if(!f.slut&&startad&&!f.vantar()){f.tid-=dt;if(f.tid<=0&&!sistaSagt){sistaSagt=true;f.kulor=1;sag("Tiden är slut: sista kulan!",2.2);}if(f.tid<-25&&!f.dod){f.dod=true;f.bollar.forEach(b=>b.spar=0);sag("Tiden är ute!");}}
    ack=Math.min(.05,ack+dt);while(ack>=H){ack-=H;if(!f.slut)litet(IN);}
    bump.forEach(b=>b.hit=Math.max(0,b.hit-dt));sling.forEach((s,i)=>sling[i]=Math.max(0,s-dt));f.skak=Math.max(0,f.skak-dt);
    f.gnist.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;});f.gnist=f.gnist.filter(p=>p.t<p.liv);f.text.forEach(p=>p.t+=dt);f.text=f.text.filter(p=>p.t<.9);
    f.bollar.forEach(b=>{b.svans.push([b.x,b.y]);if(b.svans.length>9)b.svans.shift();});
    if(msg){msg.s-=dt;if(msg.s<=0)msg=null;}
    if(f.slut){slutT+=dt;if(slutT>1.6&&!f.klar){f.klar=true;o.klar({poang:f.poang,rang:f.rang,uppdrag:f.uppdrag,rekord:f.rekord});}}};

  /* ---------- Ritning ---------- */
  let fast=null,ram=null,kamY=null;
  const linje=(c,p,b,s)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=b;c.strokeStyle=s;c.stroke();};
  const metall=(c,p,b=8)=>{c.lineCap=c.lineJoin="round";linje(c,p,b+4,"rgba(4,6,22,.75)");linje(c,p,b,"#8E9AC0");linje(c,p,b*.45,"#F2F6FF");};
  function platta(sc){const k=document.createElement("canvas");k.width=Math.ceil(BW*sc);k.height=Math.ceil(BH*sc);const c=k.getContext("2d");c.scale(sc,sc);
    // ramen
    c.beginPath();c.roundRect(0,0,BW,BH,26);const rg=c.createLinearGradient(0,0,BW,BH);rg.addColorStop(0,"#5B4A2C");rg.addColorStop(.5,"#2C2242");rg.addColorStop(1,"#6A5631");c.fillStyle=rg;c.fill();c.lineWidth=3;c.strokeStyle="#E8C46A";c.stroke();
    // spelplanen
    const plan=()=>{c.beginPath();c.moveTo(20,BH);c.lineTo(20,260);c.arc(260,260,240,Math.PI,0);c.lineTo(500,BH);c.closePath();};plan();c.save();c.clip();
    const g=c.createLinearGradient(0,0,0,BH);g.addColorStop(0,o.tema[0]);g.addColorStop(.45,o.tema[1]);g.addColorStop(1,o.tema[2]);c.fillStyle=g;c.fillRect(0,0,BW,BH);
    motiv(c,o.vid,C);const sk=c.createRadialGradient(240,430,180,240,430,560);sk.addColorStop(0,"rgba(0,0,0,0)");sk.addColorStop(1,"rgba(3,4,20,.62)");c.fillStyle=sk;c.fillRect(0,0,BW,BH);
    c.fillStyle="rgba(4,6,24,.55)";c.fillRect(464,262,36,BH);c.restore();plan();c.lineWidth=7;c.strokeStyle="#0A0C24";c.stroke();c.lineWidth=3.5;c.strokeStyle="#F2CF7A";c.stroke();
    // husets golv, rampernas kropp
    c.fillStyle="rgba(8,8,30,.8)";c.beginPath();HUS.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
    for(const s of [0,1]){const p=RAMPV.map(([x,y])=>[s?sp(x):x,y]);c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();const q=c.createLinearGradient(0,452,0,262);q.addColorStop(0,C[s]+"30");q.addColorStop(1,C[s]+"D0");c.fillStyle="#0B0D2A";c.fill();c.fillStyle=q;c.fill();metall(c,p,6);
      const gg=GUID.map(([x,y])=>[s?sp(x):x,y]);metall(c,gg,6);
      const t=SLING.map(([x,y])=>[s?sp(x):x,y]);c.beginPath();t.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle="#0B0D2A";c.fill();c.fillStyle=C[s]+"66";c.fill();metall(c,[t[0],t[1],t[2]],5);
      metall(c,[[s?460:20,556],[s?428:52,612]],4);}
    metall(c,HUS,7);metall(c,[[462,264],[462,BH]],6);metall(c,[[462,262],[498,224]],3);POST.forEach(x=>metall(c,[[x,122],[x,156]],6));
    // nedre plåten under spakarna
    c.beginPath();c.moveTo(60,BH);c.lineTo(150,846);c.lineTo(190,BH);c.closePath();c.fillStyle="rgba(10,10,34,.7)";c.fill();c.beginPath();c.moveTo(420,BH);c.lineTo(330,846);c.lineTo(290,BH);c.closePath();c.fill();return k;}
  function tradar(c,i){const v=VAG[i],u=v.filter(q=>q.s>190);c.lineCap="round";for(const d of [-9,9]){c.beginPath();u.forEach((q,j)=>{const a=u[Math.max(0,j-1)],b=u[Math.min(u.length-1,j+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1,x=q.x-(b.y-a.y)/l*d,y=q.y+(b.x-a.x)/l*d;j?c.lineTo(x,y):c.moveTo(x,y);});c.lineWidth=5;c.strokeStyle="rgba(5,6,24,.55)";c.stroke();c.lineWidth=2.6;c.strokeStyle=C[i];c.stroke();}}
  const pil=(c,x,y,pa,farg,vr=0)=>{c.save();c.translate(x,y);c.rotate(vr);c.beginPath();c.moveTo(0,-15);c.lineTo(12,6);c.lineTo(4.5,6);c.lineTo(4.5,15);c.lineTo(-4.5,15);c.lineTo(-4.5,6);c.lineTo(-12,6);c.closePath();const p=pa?(lugn?1:.6+.4*Math.sin(tt*9)):0;c.fillStyle=pa?farg:"rgba(255,255,255,.1)";c.globalAlpha=pa?.35+.65*p:1;if(pa){c.shadowColor=farg;c.shadowBlur=16;}c.fill();c.restore();};
  const txt=(c,s,x,y,st,farg,al="center",max)=>{c.font=`800 ${st}px "Baloo 2",sans-serif`;c.textAlign=al;c.textBaseline="middle";c.fillStyle=farg;if(max){let q=st;while(q>9&&c.measureText(s).width>max)c.font=`800 ${--q}px "Baloo 2",sans-serif`;}c.fillText(s,x,y);};
  function bord(c,bilder){const u=f.slut?"":uppd().typ;
    pil(c,122,486,u==="ramp",C[0],.06);pil(c,358,486,u==="ramp",C[1],-.06);pil(c,56,486,u==="snurra",C[2]);pil(c,424,486,false,C[2]);pil(c,240,470,u==="tavla"||u==="kammare",C[1]);
    // S A G A
    saga.forEach((p,i)=>{const x=177+i*42;c.beginPath();c.arc(x,140,14,0,7);c.fillStyle=p?"#FFD84D":"rgba(255,255,255,.12)";if(p){c.save();c.shadowColor="#FFD84D";c.shadowBlur=14;c.fill();c.restore();}else c.fill();
      if((skott&&i===super_||u==="saga"&&!p)&&(lugn||Math.sin(tt*9)>-.2)){c.lineWidth=3;c.strokeStyle=skott&&i===super_?"#7DF9FF":"#FFD84D";c.stroke();}txt(c,"SAGA"[i],x,141,18,p?"#3A2500":"rgba(255,255,255,.75)");});
    // rang: en lampa per klarat uppdrag i en båge mitt på bordet
    for(let i=0;i<7;i++){const v=Math.PI+(i+.5)*Math.PI/7,x=240+Math.cos(v)*86,y=668+Math.sin(v)*86,pa=i<f.uppdrag;c.beginPath();c.arc(x,y,9,0,7);c.fillStyle=pa?C[1]:"rgba(255,255,255,.12)";c.save();if(pa){c.shadowColor=C[1];c.shadowBlur=14;}c.fill();c.restore();c.lineWidth=1.5;c.strokeStyle="rgba(255,255,255,.35)";c.stroke();}
    txt(c,RANG[f.rang],240,640,21,"rgba(255,255,255,.92)","center",140);if(mult>1)txt(c,"×"+mult,240,668,24,"#FFD84D");
    // räddarna
    radd.forEach((p,i)=>{const x=i?441:39;pil(c,x,770,p,"#7CF0B1");});
    // tavlor och skattkammare
    const opp=tavlor.every(t=>t.nere);if(opp||resetT>0){const g=c.createRadialGradient(240,396,2,240,396,40);g.addColorStop(0,"#FFF6C8");g.addColorStop(.4,C[1]);g.addColorStop(1,"rgba(0,0,0,0)");c.save();c.globalAlpha=lugn?.9:.75+.25*Math.sin(tt*7);c.fillStyle=g;c.fillRect(200,364,80,58);c.restore();}
    c.beginPath();c.arc(240,396,15,0,7);c.fillStyle="#05061A";c.fill();c.lineWidth=3;c.strokeStyle=opp?"#FFD84D":"#5A648C";c.stroke();
    tavlor.forEach((t,i)=>{if(t.nere){c.fillStyle="rgba(255,255,255,.15)";c.fillRect(t.x1,422,24,3);return;}c.fillStyle="#0A0C24";c.beginPath();c.roundRect(t.x1-2,416,28,15,5);c.fill();c.fillStyle=C[i];c.beginPath();c.roundRect(t.x1,417,24,11,4);c.fill();c.fillStyle="rgba(255,255,255,.6)";c.fillRect(t.x1+4,419,16,2.5);});
    // snurran
    c.save();c.translate(56,400);const sv=Math.cos(snurr*Math.PI*2);c.strokeStyle="#DCE4FF";c.lineWidth=3;c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.stroke();c.scale(1,Math.max(.12,Math.abs(sv)));c.fillStyle=sv>0?C[2]:"#FFF";c.strokeStyle="#0A0C24";c.lineWidth=2;c.beginPath();c.roundRect(-25,-13,50,26,6);c.fill();c.stroke();c.fillStyle=sv>0?"#FFF":C[2];stj(c,0,0,9);c.restore();
    // slingor och studsare
    [0,1].forEach(s=>{const a=SLING[0],b=SLING[2],x=q=>s?sp(q):q,h=sling[s]>0?7:0;c.lineCap="round";c.beginPath();c.moveTo(x(a[0]),a[1]);c.quadraticCurveTo(x((a[0]+b[0])/2+h),(a[1]+b[1])/2-h,x(b[0]),b[1]);c.lineWidth=8;c.strokeStyle=h?"#FFF":C[s];c.stroke();});
    bump.forEach((b,i)=>{const im=bilder.b[i],k=1+b.hit*.8;c.save();c.translate(b.x,b.y);c.fillStyle="rgba(0,0,0,.35)";c.beginPath();c.ellipse(3,8,b.r+3,b.r,0,0,7);c.fill();if(b.hit>0||u==="studs"){c.fillStyle=b.hit>0?"rgba(255,245,170,.7)":`rgba(255,245,170,${lugn?.3:.2+.15*Math.sin(tt*7)})`;c.beginPath();c.arc(0,0,b.r+13,0,7);c.fill();}c.scale(k,k);
      if(im&&im.complete&&im.naturalWidth)c.drawImage(im,-b.r-5,-b.r-5,b.r*2+10,b.r*2+10);else{c.fillStyle=C[i];c.beginPath();c.arc(0,0,b.r,0,7);c.fill();c.fillStyle="#FFF";stj(c,0,0,14);}c.restore();});
    // kolven
    const ky=855+f.kolv*22;c.strokeStyle="#AEB9DA";c.lineWidth=3;c.beginPath();for(let y=ky+4,i=0;y<BH-4;y+=(BH-4-ky)/9,i++)c.lineTo(481+(i%2?9:-9),y);c.stroke();c.fillStyle=C[0];c.beginPath();c.roundRect(468,ky-3,26,9,4);c.fill();
    if(f.kolv>0){c.fillStyle="rgba(0,0,0,.5)";c.fillRect(470,560,22,240);const g=c.createLinearGradient(0,800,0,560);g.addColorStop(0,"#7CF0B1");g.addColorStop(.6,"#FFD84D");g.addColorStop(1,"#FF5E5E");c.fillStyle=g;c.fillRect(472,798-236*f.kolv,18,236*f.kolv);}
    const under=f.bollar.filter(b=>b.vag==null),over=f.bollar.filter(b=>b.vag!=null);under.forEach(b=>kula(c,b,bilder.djur));
    // spakarna
    arm.forEach(a=>{const ex=a.px+a.s*Math.cos(a.a)*68,ey=a.py+Math.sin(a.a)*68;const form=(d,s,oy=0)=>{const v=Math.atan2(ey-a.py,ex-a.px);c.beginPath();c.arc(a.px,a.py+oy,10+d,v+Math.PI/2,v-Math.PI/2);c.arc(ex,ey+oy,6+d,v-Math.PI/2,v+Math.PI/2);c.closePath();c.fillStyle=s;c.fill();};form(2,"rgba(0,0,0,.4)",5);form(2,"#0A0C24");form(0,tilt>0||f.dod?"#777E99":C[0]);form(-4,"rgba(255,255,255,.55)",-2);c.fillStyle="#FFF";c.beginPath();c.arc(a.px,a.py,4.5,0,7);c.fill();c.strokeStyle="#0A0C24";c.lineWidth=1.5;c.stroke();});
    tradar(c,0);tradar(c,1);over.forEach(b=>kula(c,b,bilder.djur,1.18));
    f.gnist.forEach(p=>{c.globalAlpha=1-p.t/p.liv;c.fillStyle=p.c;stj(c,p.x,p.y,6);});c.globalAlpha=1;
    f.text.forEach(p=>{c.globalAlpha=1-p.t/.9;c.lineWidth=4;c.strokeStyle="rgba(5,6,26,.8)";c.font='800 20px "Baloo 2",sans-serif';c.textAlign="center";c.strokeText(p.s,p.x,p.y-p.t*34);txt(c,p.s,p.x,p.y-p.t*34,20,"#FFF3B8");});c.globalAlpha=1;
    if(f.vantar()&&!laddar&&!f.slut)skylt(c,o.pek?"Håll fingret på skärmen och släpp":"Håll in mellanslag och släpp",startad?null:o.pek?"Tryck till vänster eller höger för spakarna":"Spakarna: ← och →");}
  function skylt(c,a,b){const h=b?74:44;c.fillStyle="rgba(8,10,36,.88)";c.strokeStyle="#FFD84D";c.lineWidth=2.5;c.beginPath();c.roundRect(60,520,360,h,14);c.fill();c.stroke();txt(c,a,240,543,21,"#FFF","center",340);if(b)txt(c,b,240,573,18,"#FFE9A6","center",340);}
  function kula(c,b,djur,k=1){if(!lugn)b.svans.forEach(([x,y],i)=>{c.globalAlpha=i/28;c.fillStyle="#FFF";c.beginPath();c.arc(x,y,R*(.35+i/16),0,7);c.fill();});c.globalAlpha=1;
    c.save();c.translate(b.x,b.y);c.scale(k,k);c.fillStyle="rgba(0,0,0,.4)";c.beginPath();c.ellipse(4,6*k,R,R*.9,0,0,7);c.fill();const g=c.createRadialGradient(-4,-5,1,0,0,R);g.addColorStop(0,"#FFF");g.addColorStop(.5,"#C9D3EE");g.addColorStop(1,"#6D7AA6");c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();
    if(djur&&djur.complete&&djur.naturalWidth){c.save();c.beginPath();c.arc(0,0,R-1.5,0,7);c.clip();c.rotate(b.rot);c.drawImage(djur,-R,-R*1.05,R*2,R*2.2);c.restore();}
    c.strokeStyle="#FFF";c.lineWidth=2;c.beginPath();c.arc(0,0,R-.5,0,7);c.stroke();c.fillStyle="rgba(255,255,255,.8)";c.beginPath();c.ellipse(-4,-5,3.6,2,-.6,0,7);c.fill();c.restore();}
  /* Resultattavlan: liggande till vänster om bordet, stående ovanför det */
  function tavla(c,x,y,w,h,sta){const u=uppd();c.save();c.fillStyle="#0B0A1E";c.strokeStyle="#E8C46A";c.lineWidth=3;c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.stroke();c.clip();c.fillStyle="rgba(255,170,60,.05)";for(let q=y+4;q<y+h;q+=5)c.fillRect(x,q,w,2);
    const p=f.poang.toLocaleString("sv-SE"),tid=f.vantar()&&!startad?TID:Math.max(0,Math.ceil(f.tid)),tds=`${Math.floor(tid/60)}:${String(tid%60).padStart(2,"0")}`,A="#FFB84D",prog=u.n>1?`${f.del} av ${u.n}`:"";
    if(sta){txt(c,p,x+14,y+h*.31,h*.42,A,"left",w*.6);txt(c,tds,x+w-14,y+h*.31,h*.3,f.tid<15?"#FF8A8A":"#FFE9C2","right");if(msg)txt(c,msg.t,x+w/2,y+h*.74,h*.27,"#FFF","center",w-24);else{txt(c,u.txt,x+14,y+h*.74,h*.25,"#FFE9C2","left",w-34-(prog?70:0));txt(c,prog,x+w-14,y+h*.74,h*.25,A,"right");}}
    else{const s=Math.min(1,h/250);txt(c,p,x+w/2,y+38*s,38*s,A,"center",w-24);txt(c,`Tid ${tds}`,x+w/2,y+74*s,18*s,f.tid<15?"#FF8A8A":"#FFE9C2");c.fillStyle="rgba(255,184,77,.35)";c.fillRect(x+16,y+94*s,w-32,2);
      const rad=(t,yy,st,col)=>{c.font=`800 ${st}px "Baloo 2",sans-serif`;const ord=t.split(" "),r=[""];ord.forEach(q=>{const n=(r[r.length-1]+" "+q).trim();if(c.measureText(n).width>w-26&&r[r.length-1])r.push(q);else r[r.length-1]=n;});r.forEach((q,i)=>txt(c,q,x+w/2,yy+i*st*1.15,st,col));return r.length;};
      txt(c,msg?"":"Uppdrag",x+w/2,y+112*s,15*s,A);rad(msg?msg.t:u.txt,y+138*s,21*s,"#FFF");if(!msg)txt(c,prog,x+w/2,y+192*s,20*s,A);txt(c,`Rekord ${Math.max(o.rek||0,f.poang).toLocaleString("sv-SE")}`,x+w/2,y+h-20*s,15*s,"#C9B58C","center",w-20);}
    c.restore();}
  f.rita=(c,W,Hh,dpr,bilder)=>{const w=W/dpr,h=Hh/dpr,lig=w>h*.95,topp=lig?8:62,tav=lig?0:Math.min(84,h*.1),hojd=h-topp-tav-(lig?8:70);let sc=Math.min((w-12)/BW,hojd/BH);const kam=lig&&sc<.62;if(kam)sc=Math.min((w-460)/BW,hojd/560);
    const tx=(w-BW*sc)/2,vis=hojd/sc;let ty=topp+tav+(lig?0:8);if(!kam&&!lig)ty+=(hojd-BH*sc)/2;if(!kam&&lig)ty=(h-BH*sc)/2;
    // kameran på låga skärmar följer den nedersta kulan i spel
    if(kam){const m=f.bollar.filter(b=>!b.vantar).reduce((a,b)=>Math.max(a,b.y),0)||BH,mal=Math.max(0,Math.min(BH-vis,m-vis*.55));kamY=kamY==null?mal:kamY+(mal-kamY)*.14;}
    const nyckel=(sc*dpr).toFixed(3);if(ram!==nyckel){ram=nyckel;fast=platta(sc*dpr);}
    const sx=f.skak>0?(Math.random()-.5)*18*f.skak:0,sy=f.skak>0?(Math.random()-.5)*18*f.skak:0;
    c.save();c.setTransform(dpr,0,0,dpr,0,0);if(kam){c.save();c.beginPath();c.rect(tx,topp,BW*sc,hojd);c.clip();ty=topp-kamY*sc;}
    c.save();c.translate(tx+sx,ty+sy);c.scale(sc,sc);c.drawImage(fast,0,0,BW,BH);bord(c,bilder);c.restore();if(kam)c.restore();
    if(lig){const tw=Math.min(280,tx-28);tavla(c,(tx-tw)/2,kam?62:Math.max(70,h*.2),tw,Math.min(kam?h-190:270,h-80),false);}else{const bw=Math.min(w-16,Math.max(BW*sc,340));tavla(c,(w-bw)/2,topp,bw,tav,true);}
    c.restore();f.plats={x:tx,y:ty,sc};};
  f.lage=()=>({arm,tavlor,saga,radd,mult,bump});ny(false);return f;}
function stj(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();}
/* ---------- Bordets målning: ett eget motiv för varje värld ---------- */
function motiv(c,vid,C){let s=vid.length*977+13;const r=()=>{s=(s*9301+49297)%233280;return s/233280;},ring=(x,y,q,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,q,0,7);c.fill();};
  const berg=(y,h,f,n=5)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,BH);for(let i=0;i<=n;i++){c.lineTo(i*BW/n-BW/n/2,y+r()*30);c.lineTo(i*BW/n,y-h*(.5+r()*.5));}c.lineTo(BW,BH);c.fill();};
  const glod=(x,y,q,f)=>{const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,f);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2);};
  if(vid==="oken"){glod(240,560,330,"rgba(255,190,70,.55)");ring(240,560,92,"rgba(255,216,110,.55)");
    for(let i=0;i<16;i++){c.save();c.translate(240,560);c.rotate(i*Math.PI/8);c.fillStyle="rgba(255,216,110,.13)";c.beginPath();c.moveTo(-12,-110);c.lineTo(12,-110);c.lineTo(34,-420);c.lineTo(-34,-420);c.fill();c.restore();}
    [[110,700,120],[360,690,150]].forEach(([x,y,h])=>{c.fillStyle="#A65E1E";c.beginPath();c.moveTo(x-h,y+40);c.lineTo(x,y-h);c.lineTo(x+h,y+40);c.fill();c.fillStyle="#7A4010";c.beginPath();c.moveTo(x,y-h);c.lineTo(x+h,y+40);c.lineTo(x+h*.25,y+40);c.fill();});
    [["#8A4A14",720],["#6B360D",770],["#4C2508",830]].forEach(([f,y],i)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,BH);c.lineTo(0,y);c.bezierCurveTo(140,y-50+i*20,240,y+50,BW,y-20);c.lineTo(BW,BH);c.fill();});}
  else if(vid==="is"){for(let i=0;i<4;i++){c.fillStyle=["rgba(124,240,177,.13)","rgba(125,249,255,.14)","rgba(199,125,255,.13)","rgba(125,249,255,.1)"][i];c.beginPath();c.moveTo(0,150+i*60);c.bezierCurveTo(140,40+i*70,300,300+i*40,BW,110+i*70);c.lineTo(BW,220+i*70);c.bezierCurveTo(300,390+i*40,160,150+i*70,0,260+i*60);c.fill();}
    berg(620,170,"#2A6FA3");berg(700,130,"#1D5587",6);berg(800,90,"#123C66",7);c.strokeStyle="rgba(224,247,255,.4)";for(let i=0;i<13;i++){const x=40+r()*400,y=60+r()*780,q=9+r()*18;c.lineWidth=2;for(let k=0;k<6;k++){const a=k*Math.PI/3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);const m=.6*q;c.moveTo(x+Math.cos(a)*m,y+Math.sin(a)*m);c.lineTo(x+Math.cos(a+.35)*q*.9,y+Math.sin(a+.35)*q*.9);c.moveTo(x+Math.cos(a)*m,y+Math.sin(a)*m);c.lineTo(x+Math.cos(a-.35)*q*.9,y+Math.sin(a-.35)*q*.9);c.stroke();}}}
  else if(vid==="spok"){glod(240,540,300,"rgba(255,190,90,.45)");ring(240,540,104,"rgba(255,226,150,.6)");ring(212,512,15,"rgba(200,150,80,.28)");ring(268,566,22,"rgba(200,150,80,.25)");
    c.fillStyle="#1B0B30";[[150,640,46,190],[205,600,60,230],[275,655,44,180]].forEach(([x,y,w,h])=>{c.fillRect(x,y,w,h);c.beginPath();c.moveTo(x-9,y);c.lineTo(x+w/2,y-66);c.lineTo(x+w+9,y);c.fill();});c.fillStyle="#FFB347";[[166,680],[228,650],[228,700],[292,690]].forEach(([x,y])=>{c.beginPath();c.roundRect(x,y,14,20,[7,7,0,0]);c.fill();});berg(790,40,"#12071F",8);
    c.fillStyle="#150824";[[120,430,1],[370,560,1.2],[330,400,.8],[80,540,.9]].forEach(([x,y,k])=>{c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(-12,-14,-30,-6);c.quadraticCurveTo(-20,0,-16,9);c.quadraticCurveTo(-8,3,0,12);c.quadraticCurveTo(8,3,16,9);c.quadraticCurveTo(20,0,30,-6);c.quadraticCurveTo(12,-14,0,4);c.fill();c.restore();});}
  else if(vid==="nyar"){for(let i=0;i<11;i++){const x=50+r()*380,y=70+r()*600,q=38+r()*70,f=C[i%3];for(let k=0;k<18;k++){const a=k*Math.PI/9;c.strokeStyle=f+"55";c.lineWidth=2.5;c.beginPath();c.moveTo(x+Math.cos(a)*q*.35,y+Math.sin(a)*q*.35);c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);c.stroke();ring(x+Math.cos(a)*q,y+Math.sin(a)*q,2.6,f+"AA");}}
    for(let i=0;i<13;i++){const x=i*42-8,h=70+r()*130;c.fillStyle=i%2?"#120F30":"#1C1746";c.fillRect(x,BH-60-h,44,h+60);c.fillStyle="rgba(255,216,110,.6)";for(let k=0;k<8;k++)if(r()>.4)c.fillRect(x+8+(k%2)*16,BH-46-h+Math.floor(k/2)*26,8,11);}}
  else if(vid==="uppfinn"){const kugg=(x,y,q,n,f)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<n*4;i++){const a=i*Math.PI/(n*2),k=i%4<2?q:q*.84;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}c.fill();c.globalCompositeOperation="source-over";ring(x,y,q*.6,"rgba(20,12,4,.35)");ring(x,y,q*.42,f);ring(x,y,q*.16,"rgba(20,12,4,.6)");};
    kugg(240,585,120,16,"#8A5A1E");kugg(100,470,74,12,"#6D4A20");kugg(385,470,82,12,"#75501F");kugg(95,730,88,14,"#5F4220");kugg(392,730,80,12,"#684820");kugg(240,120,100,16,"#5A3F1D");c.strokeStyle="rgba(56,189,248,.35)";c.lineWidth=9;c.beginPath();c.moveTo(20,300);c.lineTo(180,300);c.lineTo(180,520);c.moveTo(460,340);c.lineTo(310,340);c.lineTo(310,500);c.stroke();}
  else{for(let i=0;i<150;i++)ring(r()*BW,r()*BH,.6+r()*1.7,`rgba(255,255,255,${.3+r()*.6})`);glod(130,300,230,C[1]+"55");glod(370,640,260,C[0]+"44");
    const pl=(x,y,q,f1,f2,rg)=>{const g=c.createRadialGradient(x-q*.4,y-q*.4,q*.1,x,y,q);g.addColorStop(0,f1);g.addColorStop(1,f2);ring(x,y,q,g);if(rg){c.strokeStyle="rgba(255,230,170,.6)";c.lineWidth=8;c.beginPath();c.ellipse(x,y,q*1.65,q*.42,-.35,0,7);c.stroke();ring(x,y-q*.2,q*.93,"rgba(0,0,0,0)");}};
    pl(240,565,82,C[0],"#123A6B",true);pl(385,560,24,"#FFE680","#8A5A1E");pl(110,570,32,C[1],"#3B155C");pl(400,820,70,"#FF8A8A","#4A1238");}
  c.fillStyle="rgba(255,255,255,.55)";for(let i=0;i<40;i++)ring(30+r()*430,30+r()*820,.6+r()*1.3,"rgba(255,255,255,.45)");}
return{nytt,RANG,TID};
})();
