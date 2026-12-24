/* Studsarenan i Sagoriket (Sagoskogen, Djungelriket, Havsriket, Molnriket, Julriket, Godisriket och Målarriket): belöningen efter sista svarsporten.
   Djuret flyger runt i en bubbla. Varje studs utan att landa ökar kombon, sex i rad ger superläge, och varje värld har egna studsare och en egen specialare.
   Laddas efter plattform.js och använder spelets egna P, LV, IN, ctx, T och hjälpfunktioner i index.html. */
const ARENA_INFO={
  skog:{tips:"Svamparna växer när du studsar på dem. Till slut säger det poff!",grav:.72,b:[[5,8],[8,5],[11.5,3.2],[15,5],[18,8],[11.5,8.6]]},
  hav:{tips:"Studsa på bubblorna som stiger från botten!",grav:.56,b:[[5,6.3],[9,3.8],[12.5,6.8],[16,3.8],[20,6.3]]},
  moln:{tips:"Vindarna lyfter dig högt upp i himlen!",grav:.56,b:[[5,4.2],[9.5,7],[12.5,3.4],[15.5,7],[20,4.2]]},
  jul:{tips:"Fånga paketen som faller från himlen!",grav:.72,b:[[4.5,6.4],[8.5,4.4],[12.5,7],[16.5,4.4],[20.5,6.4]]},
  godis:{tips:"Hela golvet är gelé. Studsa på!",grav:.72,b:[[4.5,5],[8.5,7.4],[12.5,4],[16.5,7.4],[20.5,5]]},
  djungel:{tips:"Ta tag i lianerna och sväng dig genom djungeln!",grav:.72,b:[[4,7.5],[9,7.8],[12.5,4],[16,7.8],[21,7.5]]},
  malar:{tips:"Varje studs stänker färg. Måla hela tavlan!",grav:.68,b:[[4.5,7.4],[8.5,4],[12.5,7.2],[16.5,4],[20.5,7.4]]}};
const ARENA_FARG=["#FF5E9C","#FFD84D","#4CC9F0","#7CF0B1","#C77DFF","#FF8A3D"],ARENA_LUGN=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* Myntfigurer i rutor kring arenans mitt (12.5, 5.6) */
const ARENA_FIGURER=[
  ()=>Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2;return[12.5+16*Math.sin(a)**3*.44,5.2-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.245];}), // hjärta
  ()=>Array.from({length:26},(_,i)=>[2.5+i*.8,5.6+Math.sin(i*.62)*3.1]), // våg
  ()=>{const u=[];for(let i=0;i<5;i++){const h=k=>{const a=k*Math.PI/5-Math.PI/2,r=k%2?1.75:4.3;return[12.5+Math.cos(a)*r*1.5,5.7+Math.sin(a)*r];};for(const k of [i*2,i*2+1]){const [x,y]=h(k),[x2,y2]=h(k+1);for(let j=0;j<3;j++)u.push([x+(x2-x)*j/3,y+(y2-y)*j/3]);}}return u;}, // stjärna
  ()=>Array.from({length:28},(_,i)=>{const a=i*.55,r=1+i*.125;return[12.5+Math.cos(a)*r*1.9,5.6+Math.sin(a)*r*.86];}), // snurra
  ()=>[[4,3],[4,4],[4,5],[4.6,6],[5.5,5],[6.4,6],[7,5],[7,4],[7,3],[11,3],[10.2,4],[10.2,5],[11,6],[12.5,6.4],[14,6],[14.8,5],[14.8,4],[14,3],[12.5,2.6],[18,3],[18,4],[18,5],[18.6,6],[19.5,5],[20.4,6],[21,5],[21,4],[21,3]]]; // WOW
function startaArena(sp,returX,returY,prov){
  const vid=sp.vid,info=ARENA_INFO[vid],cols=25,grid=[],bt=bonusTema(vid),ratt=sp.portar.filter(p=>p.open&&p.forsta).length;
  for(let r=0;r<ROWS;r++)grid.push(Array(cols).fill(r>=11?"#":"."));for(let r=0;r<ROWS;r++){grid[r][0]="W";grid[r][cols-1]="W";}
  const A={vid,prov,p:0,kombo:0,basta:0,super:0,superNasta:6,text:[],spar:[],mynt:[],figur:Math.floor(Math.random()*5),figurer:0,klocka:null,klockT:6,klockor:0,bubblor:[],bubT:0,paket:[],pakT:2,stank:[],malat:new Set(),tid:20+5*(prov?3:ratt),slut:false,t:0,hopT:0,ljus:0,
    b:info.b.map(([x,y],i)=>({x0:x*T,y0:y*T,x:x*T,y:y*T,r:vid==="skog"?31:35,r0:vid==="skog"?31:35,i,hit:0,c:ARENA_FARG[i%6],n:0}))};
  // världens egen himmel och mark, men utan vattnets simning
  LV={V:Object.assign({},sp.V,{id:"flipper",flipper:true,gravMult:info.grav,vatten:false,havArena:vid==="hav",tema:bt.tema,temaKey:"f_"+vid,fart:1}),
    vid,nr:sp.nr,grid,cols,w:cols*T,h:ROWS*T,flipper:true,arena:A,sparad:sp,returX,returY,tidKvar:99,blixtVit:.4,skak:.35,
    bumpers:[],mynt:[],stjarnor:[],fiender:[],dekor:[],spikar:[],portar:[],mal:null,returPortal:null,
    fjadrar:vid==="godis"?[]:[{x:2,y:10,ut:0},{x:12,y:10,ut:0},{x:22,y:10,ut:0}],lianer:vid==="djungel"?[{x:7*T,len:4.2*T,fas:0,ang:0},{x:18*T,len:4.2*T,fas:2,ang:0}]:[],
    plankor:[],minor:[],strommar:[],vindar:[],blixtar:[],nat:[],boost:[],snobollar:[],lasrar:[],portaler:[],gele:[],kola:[],kanoner:[],superStuds:[],pumpor:[],felKo:[]};
  arenaFigur(A);P.x=2.5*T;P.y=8*T;P.vx=360;P.vy=-720;P.studsFri=true;P.glitter=2.8;P.lian=null;cam=0;
  glitterSkur(P.x,P.y-30,36);L().fanfare&&L().fanfare();tips(`${bt.namn}-studsarena! ${info.tips}`,3600);}
function arenaFigur(A){const f=ARENA_FIGURER[A.figur++%ARENA_FIGURER.length]();A.mynt=f.filter(([x,y])=>!A.b.some(b=>Math.hypot(b.x0-x*T,b.y0-y*T)<b.r0+20)).map(([x,y],i)=>({x:x*T,y:y*T,t:-i*.03}));}
/* Kombotonen: en femtonsskala som klättrar ett steg för varje studs */
function arenaTon(n){if(!window.Ljud||!Ljud.on)return;const a=musikCtx();if(!a)return;const s=[0,2,4,7,9],m=60+s[n%5]+12*Math.min(3,Math.floor(n/5)),t=a.currentTime;
  [[m,.13,"triangle"],[m+12,.05,"sine"]].forEach(([q,v,typ])=>{const o=a.createOscillator(),g=a.createGain();o.type=typ;o.frequency.value=440*Math.pow(2,(q-69)/12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.34);});}
function arenaPoang(A,p,x,y){p*=A.super>0?2:1;A.p+=p;if(x!=null&&A.text.length<12)A.text.push({x,y,s:"+"+p,t:0});}
// samma studsare räknas högst två gånger i rad och samma fjäder en gång, så att man måste röra sig
function arenaStuds(A,x,y,p=20,fran=null,max=2){if(fran&&fran===A.sist){if(++A.sistN>max){L().hop&&L().hop();return;}}else{A.sist=fran;A.sistN=1;}
  A.kombo++;A.basta=Math.max(A.basta,A.kombo);arenaPoang(A,p*Math.min(10,A.kombo),x,y-46);arenaTon(A.kombo-1);
  if(A.kombo>=A.superNasta&&A.super<=0){A.super=6;A.superNasta=A.kombo+12;LV.skak=ARENA_LUGN?0:.3;glitterSkur(P.x,P.y-30,ARENA_LUGN?12:46);L().fanfare&&L().fanfare();tips("SUPERLÄGE! Dubbla poäng!",2000);}}
function arenaMynt(A,x,y,n){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;A.mynt.push({x:Math.max(1.6*T,Math.min((LV.cols-1.6)*T,x+Math.cos(a)*1.5*T)),y:Math.max(1.2*T,Math.min(10*T,y+Math.sin(a)*1.5*T)),t:0});}}
/* Körs varje steg efter fysiken i uppdatera(). Ger true när rundan är slut. */
function arenaSteg(dt){const A=LV.arena,v=A.vid,tt=A.t+=dt,px=P.x,py=P.y-32;A.tid-=dt;if(A.tid<=0){arenaSlut(A);return true;}
  P.rot=(P.rot||0)+P.vx*dt*.012;A.super=Math.max(0,A.super-dt);A.hopT=Math.max(0,A.hopT-dt);
  if(A.super>0)P.glitter=Math.max(P.glitter||0,.1);A.spar.push([px,py]);if(A.spar.length>18)A.spar.shift();
  if(P.y<146&&P.vy<0){P.y=146;P.vy=60;}
  // fjädrar räknas som studs, golvet studsar mjukt men bryter kombon
  LV.fjadrar.forEach(f=>{if(f.ut>.33&&!f.rak){f.rak=true;arenaStuds(A,P.x,P.y-20,10,f,1);}if(f.ut<=0)f.rak=false;});
  if(P.mark){const raddad=v==="godis"&&A.sist!=="gele";A.sist="gele";if(!raddad){if(A.kombo>=5)A.text.push({x:P.x,y:P.y-90,s:`Kombo ${A.kombo}!`,t:0});A.kombo=0;A.superNasta=6;}P.mark=false;P.hopp=1;P.studsFri=true;P.vy=v==="godis"?-1180:-820;if(v==="godis"){A.gele={x:P.x,t:.5};L().hop&&L().hop();gnistor(P.x,11*T,"#FF9CC9",8);}}
  // studsarna rör sig på världens eget sätt
  A.b.forEach(b=>{b.hit=Math.max(0,b.hit-dt);
    if(v==="moln")b.x=b.x0+Math.sin(tt*.9+b.i*1.3)*T*.9;else if(v==="jul"){const a=Math.sin(tt*1.5+b.i)*.3,l=b.y0;b.x=b.x0+Math.sin(a)*l*.55;b.y=Math.cos(a)*l;}else if(v==="hav")b.y=b.y0+Math.sin(tt*1.4+b.i)*T*.35;
    if(P.lian)return;const dx=px-b.x,dy=py-b.y,d=Math.hypot(dx,dy)||1;if(d>=b.r+25||b.hit>.15)return;
    const nx=dx/d,ny=dy/d,k=A.super>0?1.12:1;b.hit=.32;b.n++;P.x+=nx*(b.r+25-d);P.vx=nx*560*k;P.vy=Math.min(-520,ny*860)*k;P.studsFri=true;P.hopp=1;P.glitter=Math.max(P.glitter||0,.5);if(!ARENA_LUGN)LV.skak=Math.max(LV.skak,.1);
    arenaStuds(A,b.x,b.y,20,b);for(let i=0;i<9;i++)PAR.push({x:b.x+nx*b.r,y:b.y+ny*b.r,vx:nx*160+(Math.random()-.5)*260,vy:ny*160+(Math.random()-.5)*260,t:0,liv:.5,f:b.c,stj:true});
    if(v==="skog"){b.r=Math.min(48,b.r+5);if(b.n>=4){b.n=0;b.r=b.r0;arenaMynt(A,b.x,b.y-10,7);glitterSkur(b.x,b.y,22);arenaPoang(A,200);tips("POFF!",900);L().pop&&L().pop();}}
    if(v==="malar")arenaStank(A,b.x+nx*1.2*T,b.y+ny*1.2*T,b.c);});
  if(v==="hav"){A.bubT-=dt;if(A.bubT<=0){A.bubT=.55;A.bubblor.push({x:(2+Math.random()*21)*T,y:10.8*T,r:20+Math.random()*12,f:Math.random()*6});}
    A.bubblor.forEach(b=>{b.y-=105*dt;b.x+=Math.sin(tt*2+b.f)*22*dt;if(Math.hypot(px-b.x,py-b.y)<b.r+30&&P.vy>-250){b.bort=1;P.vy=-700;P.studsFri=true;P.hopp=1;arenaStuds(A,b.x,b.y,10);bubblor(b.x,b.y,8,1);}if(b.y<T)b.bort=1;});A.bubblor=A.bubblor.filter(b=>!b.bort);}
  if(v==="moln"&&ARENA_VIND.some(x=>Math.abs(px-x*T)<T*.8)&&py>2.4*T){P.vy=Math.max(-760,P.vy-3900*dt);P.studsFri=true;P.hopp=1;}
  if(v==="jul"){A.pakT-=dt;if(A.pakT<=0){A.pakT=3.2;A.paket.push({x:(3+Math.random()*19)*T,y:-30,c:ARENA_FARG[Math.floor(Math.random()*6)],f:Math.random()*6});}
    A.paket.forEach(k=>{k.y+=125*dt;k.x+=Math.sin(tt*1.6+k.f)*30*dt;if(Math.hypot(px-k.x,py-k.y)<58){k.bort=1;arenaStuds(A,k.x,k.y,30);P.vy=Math.min(P.vy,-560);P.studsFri=true;arenaMynt(A,k.x,k.y,6);glitterSkur(k.x,k.y,18);}if(k.y>10.7*T)k.bort=1;});A.paket=A.paket.filter(k=>!k.bort);}
  if(v==="djungel"){if(P.lian&&!A.lian)arenaStuds(A,P.x,P.y,20,P.lian,1);A.lian=P.lian;}
  // mynten: superläget drar dem till sig, och en ny figur kommer när alla är tagna
  A.mynt.forEach(m=>{m.t+=dt;if(m.t<.12)return;const dx=px-m.x,dy=py-m.y,d=Math.hypot(dx,dy);if(A.super>0&&d<3.4*T&&d>5){m.x+=dx/d*620*dt;m.y+=dy/d*620*dt;}if(d<56){m.tagen=true;arenaPoang(A,10);A.ljus=.25;L().pop&&L().pop();gnistor(m.x,m.y,"#FFD84D",5);}});
  A.mynt=A.mynt.filter(m=>!m.tagen);if(!A.mynt.length){A.figurer++;arenaPoang(A,500);A.tid+=3;arenaFigur(A);glitterSkur(P.x,P.y-30,30);tips("Alla mynten! 3 sekunder till!",1500);L().magic&&L().magic();}
  // klockor ger mer tid, högst fyra per runda
  if(A.klocka){const k=A.klocka;k.t+=dt;if(Math.hypot(px-k.x,py-k.y)<62){A.tid+=3;A.klocka=null;A.klockT=7;A.text.push({x:k.x,y:k.y-30,s:"+3 sekunder",t:0});glitterSkur(k.x,k.y,16);L().magic&&L().magic();}else if(k.t>8){A.klocka=null;A.klockT=3;}}
  else if(A.klockor<4&&(A.klockT-=dt)<=0){A.klockor++;let x,y,n=0;do{x=(3+Math.random()*19)*T;y=(2+Math.random()*6)*T;}while(n++<20&&A.b.some(b=>Math.hypot(b.x-x,b.y-y)<100));A.klocka={x,y,t:0};}
  A.text.forEach(q=>q.t+=dt);A.text=A.text.filter(q=>q.t<.95);if(A.gele&&(A.gele.t-=dt)<=0)A.gele=null;return false;}
const ARENA_VIND=[7.2,17.8];
function arenaStank(A,x,y,c){const f=[];for(let i=0;i<9;i++){const a=Math.random()*6.283,d=(.5+Math.random()*1.4)*T;f.push([Math.cos(a)*d,Math.sin(a)*d,6+Math.random()*20]);}A.stank.push({x,y,c,f,r:T*(.95+Math.random()*.35)});if(A.stank.length>70)A.stank.shift();
  for(let q=1;q<LV.cols-1;q++)for(let r=0;r<11;r++)if(Math.hypot((q+.5)*T-x,(r+.5)*T-y)<2.1*T)A.malat.add(q*20+r);
  if(arenaProcent(A)>=90){A.malat.clear();A.stank.length=0;arenaPoang(A,1000,P.x,P.y-60);A.tid+=3;glitterSkur(P.x,P.y-30,50);L().fanfare&&L().fanfare();tips("Hela tavlan är målad! 3 sekunder till!",2000);}}
const arenaProcent=A=>Math.round(A.malat.size/((LV.cols-2)*11)*100);
function arenaSlut(A){A.slut=true;A.tid=0;const gammal=((data.arena||{})[A.vid]||0),rekord=A.p>gammal;
  if(!A.prov){P.poang+=Math.min(400,Math.round(A.p/20));data.arena=Object.assign({},data.arena,{[A.vid]:Math.max(gammal,A.p)});save();}
  L().fanfare&&L().fanfare();$("tips").hidden=true;$("fRub").textContent=rekord?"Nytt rekord! 🎉":"Bra studsat!";
  $("fTxt").innerHTML=`<b style="font-size:2rem">${A.p.toLocaleString("sv-SE")}</b><br>Längsta kombo: <b>${A.basta}</b>${A.vid==="malar"?`. Målat: <b>${arenaProcent(A)} %</b>`:""}<br><span class="info">${A.prov?"Provspel: inget sparas.":`Rekord här: ${Math.max(gammal,A.p).toLocaleString("sv-SE")}. Spela om banan för att få studsa igen. Varje port du klarar på första försöket ger 5 sekunder till.`}</span>`;
  $("flipRuta").hidden=false;}
const arenaHud=A=>`<span>🚀 ${Math.max(0,Math.ceil(A.tid))} s</span> <span>${A.p.toLocaleString("sv-SE")} p</span>${A.vid==="malar"?` <span>🎨 ${arenaProcent(A)} %</span>`:""}${A.kombo>=2?` <span>🔥×${A.kombo}</span>`:""}`;
/* ---------- Ritning ---------- */
let ARENA_BUF=null;
function arenaHimmel(W,H){const A=LV.arena;ctx.setTransform(1,0,0,1,0,0);if(A.super<=0)return;
  // strålarna ritas i en liten buffert och skalas upp, så att det inte hackar på skärmar med många pixlar
  const w=Math.max(120,Math.round(W/8)),h=Math.max(80,Math.round(H/8));if(!ARENA_BUF||ARENA_BUF.width!==w||ARENA_BUF.height!==h){ARENA_BUF=document.createElement("canvas");ARENA_BUF.width=w;ARENA_BUF.height=h;}
  const c=ARENA_BUF.getContext("2d"),a=Math.min(1,A.super,(6-A.super)*3+.2),R=Math.hypot(w,h),v=ARENA_LUGN?0:A.t*.5;c.clearRect(0,0,w,h);c.fillStyle="rgba(40,10,90,.45)";c.fillRect(0,0,w,h);c.globalAlpha=.26;
  for(let i=0;i<12;i++){c.fillStyle=ARENA_FARG[i%6];c.beginPath();c.moveTo(w/2,h*.45);c.arc(w/2,h*.45,R,v+i*Math.PI/6,v+(i+.55)*Math.PI/6);c.fill();}c.globalAlpha=1;
  ctx.globalAlpha=a;ctx.drawImage(ARENA_BUF,0,0,W,H);ctx.globalAlpha=1;}
function arenaBakom(tt){const A=LV.arena,v=A.vid;
  A.stank.forEach(s=>{ctx.fillStyle=s.c;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);s.f.forEach(([x,y,r])=>{ctx.moveTo(s.x+x+r,s.y+y);ctx.arc(s.x+x,s.y+y,r,0,7);});ctx.fill("nonzero");ctx.globalAlpha=1;});
  if(v==="moln")ARENA_VIND.forEach(q=>{const x=q*T,w=T*1.6,g=ctx.createLinearGradient(0,0,0,11*T);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(255,255,255,.5)");ctx.fillStyle=g;ctx.fillRect(x-w/2,T,w,10*T);ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=4;ctx.lineCap="round";for(let i=0;i<8;i++){const y=11*T-((tt*260+i*86)%(10*T)),dx=((i*37)%5-2)*T*.28;ctx.beginPath();ctx.moveTo(x+dx-9,y+9);ctx.lineTo(x+dx,y);ctx.lineTo(x+dx+9,y+9);ctx.stroke();}});
  if(v==="godis"){const G=A.gele;ctx.fillStyle="#FF7EB6";ctx.strokeStyle="#C93A7F";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(T,11*T+24);for(let x=T;x<=(LV.cols-1)*T;x+=16){let y=11*T-10+Math.sin(tt*3+x*.03)*3;if(G){const d=(x-G.x)/70;y+=Math.exp(-d*d)*24*Math.sin(G.t*22)*G.t*2;}ctx.lineTo(x,y);}ctx.lineTo((LV.cols-1)*T,11*T+24);ctx.fill();ctx.stroke();ctx.fillStyle="rgba(255,255,255,.5)";for(let x=1.5*T;x<(LV.cols-1)*T;x+=T*1.1){ctx.beginPath();ctx.ellipse(x,11*T+3,15,4,0,0,7);ctx.fill();}}
  if(v==="jul")A.b.forEach(b=>{ctx.strokeStyle="#E8C46A";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(b.x0,-T);ctx.lineTo(b.x,b.y-b.r);ctx.stroke();});
  // regnbågsspåret
  if(A.super>0&&A.spar.length>2)for(let k=0;k<6;k++){ctx.strokeStyle=ARENA_FARG[k];ctx.lineWidth=9;ctx.lineCap=ctx.lineJoin="round";ctx.globalAlpha=.75;ctx.beginPath();A.spar.forEach(([x,y],i)=>i?ctx.lineTo(x,y+(k-2.5)*8):ctx.moveTo(x,y+(k-2.5)*8));ctx.stroke();}ctx.globalAlpha=1;}
function arenaRita(tt){const A=LV.arena;A.b.forEach(b=>arenaStudsare(A.vid,b,tt));
  A.bubblor.forEach(b=>{ctx.fillStyle="rgba(190,240,255,.3)";ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle="rgba(255,255,255,.85)";ctx.beginPath();ctx.ellipse(b.x-b.r*.35,b.y-b.r*.4,b.r*.26,b.r*.15,-.6,0,7);ctx.fill();});
  A.paket.forEach(k=>{ctx.save();ctx.translate(k.x,k.y);ctx.rotate(Math.sin(tt*2+k.f)*.2);ctx.strokeStyle="#FFF";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-22,-18);ctx.lineTo(-24,-52);ctx.moveTo(22,-18);ctx.lineTo(24,-52);ctx.stroke();ctx.fillStyle="#FFF";ctx.strokeStyle="#C92A3E";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-50,34,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle="#E5484D";ctx.beginPath();ctx.moveTo(-11,-50);ctx.quadraticCurveTo(-8,-76,0,-84);ctx.quadraticCurveTo(8,-76,11,-50);ctx.fill();
    ctx.fillStyle=k.c;ctx.strokeStyle="#1D2B53";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(-24,-20,48,42,6);ctx.fill();ctx.stroke();ctx.fillStyle="#FFF";ctx.fillRect(-5,-19,10,40);ctx.fillRect(-23,-5,46,9);ctx.restore();});
  A.mynt.forEach(m=>{if(m.t<0)return;const k=Math.min(1,m.t*5),sq=Math.max(.12,Math.abs(Math.cos(tt*3+m.x*.01)))*k,q=50;spr("coin_gold",m.x-q/2*sq,m.y-q/2*k,q*sq,q*k);});
  if(A.klocka){const k=A.klocka,s=1+Math.sin(tt*6)*.06;if(k.t<6||Math.floor(tt*8)%2){ctx.save();ctx.translate(k.x,k.y);ctx.scale(s,s);ctx.fillStyle="rgba(255,255,255,.35)";ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.fill();ctx.fillStyle="#FFF";ctx.strokeStyle="#3D5AFE";ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,27,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle="#1D2B53";ctx.lineWidth=4;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(0,0);ctx.lineTo(10,6);ctx.stroke();ctx.restore();}}}
function arenaText(){LV.arena.text.forEach(q=>{ctx.globalAlpha=Math.min(1,(.95-q.t)*3);ctx.font='800 30px "Baloo 2",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=7;ctx.lineJoin="round";ctx.strokeStyle="#1D2B53";ctx.strokeText(q.s,q.x,q.y-q.t*50);ctx.fillStyle="#FFE680";ctx.fillText(q.s,q.x,q.y-q.t*50);});ctx.globalAlpha=1;}
/* Studsarna: föremål från varje värld, med mörk kontur så att de syns mot himlen */
function arenaStudsare(v,b,tt){const r=b.r,cirkel=(x,y,q,f,l)=>{ctx.beginPath();ctx.arc(x,y,q,0,7);if(f){ctx.fillStyle=f;ctx.fill();}if(l)ctx.stroke();},k=1+Math.sin(b.hit*20)*b.hit*.7;
  ctx.save();ctx.translate(b.x,b.y);if(b.hit>0)cirkel(0,0,r+14,"rgba(255,250,190,.6)");ctx.scale(k,2-k);ctx.strokeStyle="#1D2B53";ctx.lineWidth=4;ctx.lineJoin=ctx.lineCap="round";
  if(v==="skog"){const c=["#E5484D","#F28C28","#B45CE0"][b.i%3];ctx.fillStyle="#FFF3DC";ctx.beginPath();ctx.moveTo(-r*.34,r*.1);ctx.quadraticCurveTo(-r*.3,r*.6,-r*.45,r);ctx.quadraticCurveTo(0,r*1.18,r*.45,r);ctx.quadraticCurveTo(r*.3,r*.6,r*.34,r*.1);ctx.fill();ctx.stroke();
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-r*1.1,r*.22);ctx.bezierCurveTo(-r*1.1,-r*1.25,r*1.1,-r*1.25,r*1.1,r*.22);ctx.quadraticCurveTo(0,r*.5,-r*1.1,r*.22);ctx.fill();ctx.stroke();[[-.55,-.2,.19],[0,-.5,.23],[.58,-.18,.17],[.12,.08,.13]].forEach(([x,y,q])=>cirkel(x*r,y*r,q*r,"#FFF"));}
  else if(v==="hav"){cirkel(0,0,r+3,"rgba(150,230,255,.45)",1);ctx.fillStyle=["#FF8A5B","#FFD84D","#FF7EB3"][b.i%3];ctx.save();ctx.rotate(Math.sin(tt+b.i)*.3-Math.PI/2);ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.42:r*.9;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.closePath();ctx.lineWidth=11;ctx.strokeStyle="#1D2B53";ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle=ctx.fillStyle;ctx.stroke();ctx.fill();for(let i=0;i<5;i++)cirkel(Math.cos(i*Math.PI*.4)*r*.45,Math.sin(i*Math.PI*.4)*r*.45,3.5,"rgba(255,255,255,.75)");ctx.restore();ctx.fillStyle="rgba(255,255,255,.8)";ctx.beginPath();ctx.ellipse(-r*.5,-r*.6,r*.22,r*.12,-.7,0,7);ctx.fill();}
  else if(v==="moln"){if(b.i%2){["#F25A5A","#F7A13C","#F7DC4A","#5CCB6B","#4AA8F0","#9B6BE8"].forEach((f,i)=>cirkel(0,0,r+3-i*5.4,f,i===0));cirkel(0,0,r-29,"#FFF");}else{ctx.save();ctx.rotate(tt*.6);ctx.fillStyle="#FFB020";ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,q=i%2?r*.92:r*1.32;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();cirkel(0,0,r*.8,"#FFE24D");cirkel(-r*.25,-r*.28,r*.2,"rgba(255,255,255,.7)");}}
  else if(v==="jul"){ctx.fillStyle="#E8C46A";ctx.beginPath();ctx.roundRect(-8,-r-11,16,14,3);ctx.fill();ctx.stroke();const c=["#E5484D","#1E9E5E","#3D7BE0","#E8A92B","#B45CE0"][b.i%5];cirkel(0,0,r,c,1);ctx.save();ctx.beginPath();ctx.arc(0,0,r-2,0,7);ctx.clip();ctx.fillStyle="rgba(255,255,255,.85)";ctx.fillRect(-r,-7,r*2,14);ctx.fillStyle=c;for(let i=-3;i<=3;i++){stjarna(i*13,0,6,-Math.PI/2);}ctx.restore();ctx.fillStyle="rgba(255,255,255,.65)";ctx.beginPath();ctx.ellipse(-r*.4,-r*.5,r*.26,r*.14,-.7,0,7);ctx.fill();}
  else if(v==="godis"){if(b.i%2){cirkel(0,0,r+3,"#FFF",1);ctx.save();ctx.rotate(tt*1.2);for(let i=0;i<8;i++){ctx.fillStyle=i%2?"#FFF":["#FF5E9C","#2EC96B"][(b.i>>1)%2];ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(i*Math.PI/4+.5)*r*.6,Math.sin(i*Math.PI/4+.5)*r*.6,Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r);ctx.arc(0,0,r,i*Math.PI/4,(i+1)*Math.PI/4);ctx.quadraticCurveTo(Math.cos((i+1)*Math.PI/4+.5)*r*.6,Math.sin((i+1)*Math.PI/4+.5)*r*.6,0,0);ctx.fill();}ctx.restore();}
    else{cirkel(0,0,r+3,"#D99B52",1);ctx.fillStyle=["#FF9CC9","#8A5230","#7FD6F5"][(b.i>>1)%3];ctx.beginPath();for(let i=0;i<=36;i++){const a=i*Math.PI/18,q=r*(.88+.07*Math.sin(a*7));ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.fill();for(let i=0;i<14;i++){const a=i*2.4,q=r*(.5+.08*(i%4));ctx.save();ctx.translate(Math.cos(a)*q,Math.sin(a)*q);ctx.rotate(i);ctx.fillStyle=["#FFF","#FFD84D","#4CC9F0","#7CF0B1"][i%4];ctx.fillRect(-4,-1.8,8,3.6);ctx.restore();}cirkel(0,0,r*.28,"#FFE1EE",1);}}
  else if(v==="djungel"){ctx.save();ctx.rotate(Math.sin(tt*.8+b.i)*.2);ctx.fillStyle="#2E8B4F";for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2+.4);ctx.beginPath();ctx.ellipse(r*.95,0,r*.5,r*.24,0,0,7);ctx.fill();ctx.stroke();ctx.restore();}ctx.fillStyle=["#FF5E9C","#FF8A3D","#C77DFF"][b.i%3];for(let i=0;i<7;i++){ctx.save();ctx.rotate(i*Math.PI*2/7);ctx.beginPath();ctx.ellipse(r*.62,0,r*.44,r*.3,0,0,7);ctx.fill();ctx.lineWidth=3;ctx.stroke();ctx.restore();}ctx.restore();cirkel(0,0,r*.38,"#FFD84D",1);for(let i=0;i<6;i++)cirkel(Math.cos(i)*r*.2,Math.sin(i)*r*.2,2.5,"#B8860B");}
  else if(v==="is"){ctx.save();ctx.rotate(tt*.4+b.i);ctx.fillStyle="#BFEFFF";ctx.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,q=i%2?r*.72:r*1.15;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle="#4CA8E0";ctx.lineWidth=3;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*Math.PI/3)*r*.9,Math.sin(i*Math.PI/3)*r*.9);ctx.stroke();}ctx.restore();cirkel(0,0,r*.3,"#FFF");}
  else if(v==="rymd"){cirkel(0,0,r,["#FF8AB8","#FFD166","#7DE0FF"][b.i%3],1);ctx.fillStyle="rgba(40,20,90,.25)";[[-.3,.3,.2],[.35,.1,.15],[.05,-.45,.13]].forEach(([x,y,q])=>cirkel(x*r,y*r,q*r,"rgba(40,20,90,.28)"));ctx.strokeStyle="#FFF";ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,0,r*1.5,r*.36,-.3,-.2,Math.PI+.2);ctx.stroke();}
  else{ctx.fillStyle="#C9D0E4";cirkel(0,0,r+4,"#C9D0E4",1);cirkel(0,0,r-3,b.c,1);ctx.fillStyle=b.c;ctx.beginPath();ctx.moveTo(-r*.5,r*.7);ctx.quadraticCurveTo(-r*.5,r*1.5,-r*.3,r*1.45);ctx.quadraticCurveTo(-r*.14,r*1.4,-r*.15,r*1.1);ctx.quadraticCurveTo(0,r*1.05,r*.1,r*1.3);ctx.quadraticCurveTo(r*.3,r*1.3,r*.3,r*.8);ctx.fill();ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r*.5,tt*2+b.i,tt*2+b.i+2.4);ctx.stroke();}
  ctx.restore();}
