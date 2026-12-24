/* Strålningsbältena: film av riktiga foton och egen grafik (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/vanallen/ (ElevenLabs, Tommy), manus i manus/vanallen-manus.txt. */
(function(){
window.MPVanAllenFilm=MPFotoFilm.gor({ljud:"vanallen",prefix:"vanallen-",farg:"#c9b6ff",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Strålningsbältena",under:"Osynliga ringar runt jorden · ca 1 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Osynliga ringar skyddar oss varje dag. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{jorden:"Bild: NASA/Apollo 17 (beskuren) · Public domain · Wikimedia Commons",start:"Bild: NASA Kennedy · CC BY-SA 2.0 · Wikimedia Commons",explorer:"Bild: NASA Kennedy · CC BY-SA 2.0 · Wikimedia Commons",tre:"Bild: NASA/JPL · Public domain · Wikimedia Commons",sol:"Bild: NASA Goddard/SDO · CC BY 2.0 · Wikimedia Commons",sollugn:"Bild: NASA Goddard/SDO (klotet: Solar System Scope, CC BY 4.0) · CC BY 2.0 · Wikimedia Commons",sond:"Bild: NASA (datorbild) · Public domain · Wikimedia Commons",promenad:"Bild: NASA · Public domain · Wikimedia Commons",orion:"Bild: NASA · Public domain · Wikimedia Commons",norrsken:"Bild: NASA Johnson Space Center · Public domain · Wikimedia Commons",klot:"Planetkartor: Solar System Scope · CC BY 4.0"},
 scener:[
 {k:"Inledning",cap:["Osynliga ringar av strålning runt jorden. Det här är berättelsen om Van Allen-bältena."],efter:1.6,bild:[{n:"jorden",mork:1}],rita:inledning,lag:[["titel",{vid:.45,y:.6,t:"Van Allen",u:"jordens osynliga strålningsbälten"}]]},
 {k:"01 · Två ringar",cap:["Runt jorden finns två stora ringar av laddade partiklar. De kallas Van Allen-bältena."],efter:1.6,bild:[],rita:ringar,kalla:"klot"},
 {k:"02 · Upptäckten",cap:["De upptäcktes 1958 av den amerikanska satelliten Explorer 1.","De är uppkallade efter forskaren James Van Allen."],bild:[{n:"start",k:[1.12,.5,.72,1,.5,.6],m:[1.02,.5,.5,1.12,.5,.5]},{n:"explorer",vid:.5,k:[1.0,.5,.5,1.12,.52,.5],m:[1.0,.5,.5,1.1,.5,.5],hel:1},{n:"tre",vid:.98,k:[1.05,.5,.4,1.2,.48,.45],m:[1.05,.5,.5,1.2,.48,.45]}],lag:[["tal",{vid:.1,till:.96,t:"1958",u:"USA:s första satellit",x:.94,y:.24,my:.17}],["pek",{n:"tre",vid:1.2,p:[.468,.61],t:"James Van Allen",dx:.17,dy:.09,m:[.02,.2]}]]},
 {k:"03 · Magnetfältet",cap:["Jordens magnetfält fångar partiklar från solen och håller dem kvar i bältena."],efter:1.6,bild:[{n:"sol",k:[1.02,.5,.5,1.25,.4,.45],m:[1.02,.35,.5,1.15,.33,.5]},{n:"sollugn",vid:.32,k:[1.06,.5,.36,1,.5,.32],m:[1.3,.64,.3,1.22,.62,.3]}],rita:fangst},
 {k:"04 · Strålning",cap:["Strålningen kan skada satelliter och astronauter.","Rymdskepp som ska förbi åker igenom bältena snabbt."],efter:1.6,bild:[{n:"sond",k:[1.03,.5,.5,1.2,.5,.5],m:[1.02,.5,.5,1.12,.5,.5]},{n:"promenad",vid:.52,k:[1.03,.5,.5,1.18,.6,.45],m:[1.02,.6,.5,1.12,.62,.5]},{n:"orion",vid:.98,k:[1.12,.45,.45,1.02,.5,.5],m:[1.12,.28,.55,1.03,.3,.5]}],rita:traffar},
 {k:"05 · Skyddet",cap:["Samma magnetfält skyddar också oss mot solens partiklar."],efter:1.6,bild:[{n:"norrsken",vid:.55,k:[1.03,.5,.5,1.15,.5,.5],m:[1.02,.5,.5,1.12,.5,.5]}],rita:skold,kalla:"klot"},
 {k:"06 · Hur stora?",cap:["Det inre bältet börjar ungefär 1 000 kilometer upp.","Det yttre når nästan 60 000 kilometer ut."],efter:1.6,bild:[],rita:matt,kalla:"klot",lag:[["tal",{vid:.2,till:.9,fran:0,mal:1000,e:"km",u:"upp till det inre bältet",x:.94,y:.2,my:.17,s:.8}],["tal",{vid:1.3,dur:2.1,fran:0,mal:60000,e:"km",u:"ut till yttre bältets kant",x:.94,y:.2,my:.17,s:.8}]]}
 ]});
const TAU=Math.PI*2,INRE="255,158,92",YTTRE="150,170,255";
/* Allt räknas i jordradier. Bältena ligger i rätt skala: inre 1 000–12 000 km upp, yttre 13 000–60 000 km upp (jordradien är 6 371 km). */
const KM=6371,B1=[1+1000/KM,1+12000/KM],B2=[1+13000/KM,1+60000/KM];
let PRT=null;
function partiklar(h){if(PRT)return PRT;const R=h.FX.srand(77);PRT=[];for(let i=0;i<1050;i++){const y=i%10<7?1:0,u=R(),L=y?B2[0]+.2+(B2[1]-B2[0]-.2)*Math.pow(u,2.1):B1[0]+.12+(B1[1]-B1[0]-.12)*Math.pow(u,.8),mx=Math.acos(Math.sqrt(Math.min(1,1.08/L)))*.62;
  PRT.push({y,L,f:R()*TAU,m:mx*(.25+.75*R()),p:R()*TAU,w:1.1+R()*1.6,d:(y?-1:1)*(.1+R()*.16),z:.5+R()});}return PRT;}
/* kamera: e = hur högt vi ser ringen uppifrån, r = lutning i bild */
function kam(o){const ce=Math.cos(o.e),se=Math.sin(o.e),cr=Math.cos(o.r||0),sr=Math.sin(o.r||0);return(X,Y,Z)=>{const sy=Y*ce-Z*se,dj=Z*ce+Y*se;return[o.cx+(X*cr+sy*sr)*o.R,o.cy-(sy*cr-X*sr)*o.R,dj,Math.hypot(X,sy)];};}
function punkt(L,la,f){const c=Math.cos(la),r=L*c*c;return[r*c*Math.cos(f),r*Math.sin(la),r*c*Math.sin(f)];}
/* bältenas partiklar; fram = de som ligger framför klotet */
function balten(t,h,o,fram){const K=o.K||(o.K=kam(o)),g=Math.max(1.7,Math.min(5,o.R*.055))*(o.g||1);for(const p of partiklar(h)){const a=p.y?o.a2:o.a1;if(a<=.01)continue;const q=K(...punkt(p.L,p.m*Math.sin(p.p+(h.lugn?0:t*p.w)),p.f+(h.lugn?0:t*p.d)));if((q[2]>=0)!==fram||(!fram&&q[3]<.97)||q[0]<-9||q[0]>h.W+9)continue;h.FX.glow(q[0],q[1],g*p.z*(1+q[2]*.03),`rgba(${p.y?YTTRE:INRE},${a*(fram?.95:.6)})`);}
  /* mjukt dis som ger ringarna volym */
  for(let i=0;i<108;i++)for(const y of i%2?[1]:[0,1]){const a=y?o.a2:o.a1,L=y?[4.5,6.6,8.7][i%3]:(i%4?1.75:2.35),q=K(...punkt(L,0,i/108*TAU));if(a<=.01||(q[2]>=0)!==fram||(!fram&&q[3]<.9))continue;h.FX.glow(q[0],q[1],o.R*(y?1.5:.5),`rgba(${y?"90,110,235":"255,120,60"},${a*(y?[.09,.07,.05][i%3]:.11)})`);}}
function klot(t,h,o){const x=h.x,r=o.R;h.FX.glow(o.cx,o.cy,r*1.45,"rgba(110,170,255,.42)");const n=r>120?480:300,v=Math.round(h.lugn?60:90-t*12)&1023,c=window.MPKlot&&MPKlot.planet("jorden",v,true,n);if(!c)return;x.save();x.translate(o.cx,o.cy);x.rotate(o.r||0);x.drawImage(c,-r,-r,r*2,r*2);x.restore();}
function allt(t,h,o){balten(t,h,o,false);klot(t,h,o);balten(t,h,o,true);}
const tx=h=>Math.max(13,Math.min(20,h.s*.032));
/* fältlinjer i flera plan runt klotet */
function linjer(h,o,Ls,n,al){const x=h.x,K=o.K||(o.K=kam(o));x.save();x.lineWidth=Math.max(1.3,h.s*.0026);for(const L of Ls){const l0=Math.acos(Math.sqrt(1/L));for(let j=0;j<n;j++){const f=j/n*TAU+(o.fv||0);let on=false,dj=K(...punkt(L,0,f))[2];x.strokeStyle=`rgba(170,205,255,${al*(dj>=-.01?.85:.35)})`;x.beginPath();for(let i=0;i<=36;i++){const q=K(...punkt(L,-l0+2*l0*i/36,f));if(q[2]<0&&q[3]<1){on=false;continue;}x[on?"lineTo":"moveTo"](q[0],q[1]);on=true;}x.stroke();}}x.restore();}
/* en partikel som skruvar sig längs en fältlinje mellan polerna */
function skruv(t,h,o,L,f,p,al,col){const K=o.K,x=h.x,l0=Math.acos(Math.sqrt(1/L))*.82,cf=Math.cos(f),sf=Math.sin(f),rz=l=>{const c=Math.cos(l),r=L*c*c;return[r*c,r*Math.sin(l)];},P=s=>{const la=l0*Math.sin(p+s*1.05),a=rz(la),b=rz(la+.01),dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,g=L*.085*(1-.6*Math.abs(la)/l0),v=s*24+p*5,u=Math.cos(v)*g,q=Math.sin(v)*g,ro=a[0]-dy/n*u;return K(ro*cf-sf*q,a[1]+dx/n*u,ro*sf+cf*q);};
  const s=h.lugn?p:t,N=110;x.save();x.globalCompositeOperation="lighter";x.lineCap="round";x.lineWidth=Math.max(1.6,h.s*.0034);let a=P(s);for(let i=1;i<N;i++){const b=P(s-i*.011);if(!(a[2]<0&&a[3]<1)){x.strokeStyle=`rgba(${col},${al*(1-i/N)*.95})`;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();}a=b;}x.restore();a=P(s);if(!(a[2]<0&&a[3]<1))h.FX.glow(a[0],a[1],h.s*.02,`rgba(255,240,210,${al})`);}
/* 0: ringarna tänds runt den riktiga jorden (Apollo 17:s foto, frilagt längs jordens kant) */
function inledning(t,h){h.PF.stjarnor(t,1);const im=h.L.img("jorden"),x=h.x,po=h.port,z=h.lugn?1:h.sm(t/h.T(.8)),r=(po?h.W*.3:h.H*.235)*(1.18-.18*z),cx=h.W*.5,cy=h.H*(po?.27:.29);if(!h.L.ok(im))return;
  const a=h.sm((t-h.T(.02))/1.3)*(h.lugn?1:.8+.2*Math.sin(t*2.4)),o={cx,cy,R:r,e:.24,r:-.16,a1:a,a2:a*.8};balten(t,h,o,false);h.FX.glow(cx,cy,r*1.35,"rgba(120,175,255,.4)");
  const k=im.naturalWidth/1280,q=568;x.save();x.beginPath();x.arc(cx,cy,r,0,TAU);x.clip();x.drawImage(im,(637.5-q)*k,(638-q)*k,q*2*k,q*2*k,cx-r,cy-r,r*2,r*2);const g=x.createRadialGradient(cx-r*.3,cy-r*.35,r*.4,cx,cy,r*1.02);g.addColorStop(0,"rgba(2,5,16,0)");g.addColorStop(1,"rgba(2,5,16,.6)");x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);x.restore();balten(t,h,o,true);}
/* 1: kameran backar från jorden tills båda ringarna syns */
function ringar(t,h){h.PF.stjarnor(t,1);const po=h.port,z=h.lugn?1:h.sm((t-h.T(.02))/(h.T(.62)-h.T(.02))),R1=po?h.W*.062:h.H*.088,R0=h.s*.3,R=Math.exp(Math.log(R0)+(Math.log(R1)-Math.log(R0))*z);
  const o={cx:h.W*.5,cy:h.H*(po?.37:.42),R,e:.36,r:po?-.32:-.2,a1:h.sm((t-h.T(.12))/.9),a2:h.sm((t-h.T(.25))/1)};allt(t,h,o);
  const K=o.K,s=tx(h),e1=h.sm((t-h.T(.5))/.5),e2=h.sm((t-h.T(.6))/.5);
  lapp(h,K(2.2,0,1.2),"inre bältet",po?[-.17,.3]:[-.2,.19],e1,INRE,s);lapp(h,K(5.2,0,-1),"yttre bältet",po?[.1,-.2]:[.2,-.2],e2,YTTRE,s);
  h.etikett("i verkligheten syns de inte",h.W*(po?.5:.82),h.H*(po?.6:.72),h.sm((t-h.T(.7))/.5),s);}
function lapp(h,p,t,d,a,col,sz){if(a<=0)return;const x=h.x,X=p[0]+d[0]*h.s,Y=p[1]+d[1]*h.s;x.save();x.globalAlpha=a;x.strokeStyle=`rgba(${col},1)`;x.lineWidth=2;x.shadowColor="#000";x.shadowBlur=5;x.beginPath();x.arc(p[0],p[1],5,0,TAU);x.moveTo(p[0],p[1]);x.lineTo(X,Y);x.stroke();x.restore();h.etikett(t,X,Y,a,sz,1);}
/* 3: solpartiklar flyger mot jorden, några fastnar och skruvar sig mellan polerna */
function fangst(t,h){if(t<h.T(.3))return;const x=h.x,po=h.port,W=h.W,H=h.H,k=h.sm((t-h.T(.33))/.8);
  const o={cx:W*(po?.64:.7),cy:H*(po?.27:.38),R:h.s*(po?.073:.09),e:.2,r:-.12};x.save();x.globalAlpha=k;o.fv=.45;linjer(h,o,[2.2,3.3,4.5],2,.8*k);klot(t,h,o);x.restore();
  const G=h.FX.srand(12);for(let i=0;i<90;i++){const u=h.lugn?G():(G()+t*(.16+G()*.1))%1,y0=G(),z=G(),x0=po?-.05*W:W*.02,y1=H*(po?.6:.8),X=x0+(W*1.02-x0)*u,Y=y1-(y1-H*(y0*(po?.62:.8)))*Math.min(1,.25+u*1.1),d=Math.hypot(X-o.cx,Y-o.cy)/(o.R*4.6);h.FX.glow(X,Y,h.s*(.006+.008*z),`rgba(255,206,110,${.9*k*Math.min(1,u*5)*Math.max(0,Math.min(1,(d-1)*3))})`);}
  for(let i=0;i<6;i++){const L=[4.5,3.3,3.3,4.5,2.2,2.2][i];skruv(t,h,o,L,.45+(i%2?Math.PI:0),i*2.3,h.sm((t-h.T(.4+i*.03))/.6),i%2?"255,190,110":"255,160,120");}
  h.etikett("fångade partiklar",o.cx,o.cy+o.R*2.9,h.sm((t-h.T(.52))/.5),tx(h),1);h.etikett("avstånd och storlek stämmer inte",W*(po?.5:.82),H*(po?.115:.79),h.sm((t-h.T(.45))/.5),Math.max(12.5,tx(h)*.8));}
/* 4: vita prickar i bilden, så ser det ut när strålning träffar en kamera i rymden; sedan rymdskeppets väg genom ringarna */
function traffar(t,h){const x=h.x,a=1-h.sm((t-h.T(.95))/.3);if(a>0){const T=h.lugn?9:Math.floor(t*14),G=h.FX.srand(100+T%97),n=44*h.sm((t-h.T(.15))/1),Y=h.yta();x.save();x.lineCap="round";for(let i=0;i<n;i++){const X=G()*Y.w,y=G()*Y.h,l=G()<.4?h.s*.05*G():0,v=G()*TAU;x.strokeStyle=`rgba(255,255,255,${a*(.5+.5*G())})`;x.lineWidth=1.4+G()*2.4;x.beginPath();x.moveTo(X,y);x.lineTo(X+Math.cos(v)*l+.1,y+Math.sin(v)*l);x.stroke();}x.restore();h.etikett("strålning kan ge vita blink i en kamera",h.W*(h.port?.5:.76),h.H*(h.port?.115:.12),(1-h.sm((t-h.T(.5))/.3))*h.sm((t-h.T(.12))/.5),tx(h)*(h.port?1:.9));}
  bana(t,h);}
function bana(t,h){const a=h.sm((t-h.T(1.08))/.5);if(a<=0)return;const x=h.x,po=h.port,w=po?h.W*.86:h.W*.4,H2=po?h.H*.25:h.H*.42,X=po?h.W*.07:h.W*.55,Y=po?h.H*.36:h.H*.13;x.save();x.globalAlpha=a;x.fillStyle="rgba(4,7,20,.84)";x.beginPath();x.roundRect?x.roundRect(X,Y,w,H2,16):x.rect(X,Y,w,H2);x.fill();x.clip();
  const o={cx:X+w*.3,cy:Y+H2*.56,R:w*.054,e:.2,r:-.1,a1:a,a2:a*.9,g:.9};allt(t,h,o);const q=h.lugn?1:h.sm((t-h.T(1.2))/(h.T(1.85)-h.T(1.2))),P=u=>[o.cx+o.R*(1+u*10.2),o.cy-o.R*(.35+Math.sin(u*1.5)*4.4)];x.globalAlpha=a;const L=[];for(let i=0;i<=40;i++)L.push(P(i/40));const e=h.FX.trace(L,q,"#ffffff",2.2,true);const z=tx(h);x.restore();h.etikett("rakt igenom på några timmar",X+w/2,Y+H2-z*1.25,a*h.sm((t-h.T(1.5))/.5),z,1);}
/* 5: solvinden rinner runt jordens magnetfält som vatten runt en sten */
function skold(t,h){const po=h.port,W=h.W,H=h.H;h.etikett("norrsken: några partiklar tar sig in",W*(po?.5:.62),H*(po?.4:.5),h.sm((t-h.T(.68))/.5),tx(h),1);const a=1-h.sm((t-h.T(.56))/.7);if(a<=0)return;const x=h.x,k=h.sm(t/.8);x.save();x.globalAlpha=a;h.PF.stjarnor(t,a);
  const o={cx:W*(po?.6:.58),cy:H*(po?.35:.41),R:h.s*.052,e:.1,r:-.12},A=h.s*(po?.33:.3),yv=(X,y0)=>{const s0=y0<0?-1:1,b=Math.abs(y0),br=(b+Math.sqrt(b*b+4*A*A))/2;if(X>=0)return s0*(br+.17*X*X/(X+A));let l=b,u=br;for(let i=0;i<13;i++){const m=(l+u)/2;if(m*(1-A*A/(X*X+m*m))<b)l=m;else u=m;}return s0*(l+u)/2;};
  h.FX.glow(0,o.cy,h.s*.6,`rgba(255,170,70,${.5*a})`);
  linjer(h,o,[2.2,3.4,4.7],3,.8*a*k);klot(t,h,o);
  const X0=-o.cx-20,X1=W-o.cx+20,G=h.FX.srand(21);x.globalCompositeOperation="lighter";x.lineCap="round";for(let i=0;i<210;i++){const y0=(G()*2-1)*H*.62,v=.22+G()*.12,u=((G()+(h.lugn?0:t*v))%1),z=.4+G()*.6,X=X0+(X1-X0)*u,d=h.s*.022;let px=o.cx+X,py=o.cy+yv(X,y0);if(py<-20||py>H*(po?.7:1.02))continue;x.lineWidth=1.3+z*1.4;for(let j=1;j<6;j++){const Q=X-j*d,qx=o.cx+Q,qy=o.cy+yv(Q,y0);x.strokeStyle=`rgba(255,200,95,${a*k*z*(1-j/6)*.8})`;x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();px=qx;py=qy;}h.FX.glow(o.cx+X,o.cy+yv(X,y0),h.s*.011*z+2,`rgba(255,225,150,${a*k*z})`);}
  /* gränsen där vinden böjer av */
  x.globalCompositeOperation="source-over";{x.beginPath();for(let i=-60;i<=60;i++){const X=-A+(X1+A)*Math.pow(Math.abs(i)/60,1.7),Y=Math.sign(i)*(X<0?Math.sqrt(Math.max(0,A*A-X*X)):A+.17*X*X/(X+A));x[i>-60?"lineTo":"moveTo"](o.cx+X,o.cy+Y);}x.strokeStyle=`rgba(140,190,255,${.22*a*k})`;x.lineWidth=h.s*.03;x.stroke();x.strokeStyle=`rgba(190,220,255,${.9*a*k})`;x.lineWidth=2;x.stroke();}
  x.restore();const z=tx(h);h.etikett("solvinden",W*(po?.17:.13),o.cy-(po?A*1.05:0)-(po?0:h.s*.02),a*h.sm((t-h.T(.12))/.5),z,1);h.etikett("magnetfältet böjer av den",o.cx+(po?-W*.1:W*.2),o.cy+(po?A*.72:A*.62),a*h.sm((t-h.T(.28))/.5),z,1);h.etikett("förenklad bild, jorden är ritad för stor",po?W*.5:o.cx+W*.2,po?H*.115:o.cy+A*.82,a*h.sm((t-h.T(.2))/.5),Math.max(12.5,z*.8));}
/* 6: rätt skala. Först nära jorden, sedan backar kameran tills det yttre bältet får plats */
function matt(t,h){h.PF.stjarnor(t,1);const x=h.x,po=h.port,W=h.W,H=h.H,z=h.lugn?(t<h.T(1)?0:1):h.sm((t-h.T(.88))/(h.T(1.5)-h.T(.88))),L=(a,b)=>a+(b-a)*z,R1=W*(po?.083:.07),R0=po?W*.62:H*.5;
  const R=Math.exp(L(Math.log(R0),Math.log(R1))),k0=(R-R1)/(R0-R1),o={cx:(po?W*.1:W*.17)+k0*(po?-W*.1:W*.05),cy:H*(po?.38:.42),R,e:.13,r:0};o.a1=h.sm((t-h.T(.1))/.8);o.a2=h.sm((t-h.T(.95))/.8);if(z<.02)o.g=.8;allt(t,h,o);
  const s=tx(h),X=km=>o.cx+R*(1+km/KM),y=o.cy,a1=h.sm((t-h.T(.2))/.5)*(1-h.sm((t-h.T(.9))/.4)),a2=h.sm((t-h.T(1.3))/.6);x.save();x.lineCap="round";x.shadowColor="#000";x.shadowBlur=6;
  const strecka=(x0,x1,a,col)=>{x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();x.moveTo(x0,y);x.lineTo(x1,y);for(const v of[x0,x1]){x.moveTo(v,y-10);x.lineTo(v,y+10);}x.stroke();};
  if(a1>0){strecka(X(0),X(1000),a1,"#fff");h.FX.glow(X(400),y-R*.22,9,`rgba(255,255,255,${a1})`);}
  if(a2>0){const q=h.lugn?1:h.sm((t-h.T(1.3))/(h.T(1.75)-h.T(1.3)));strecka(X(0),X(0)+(X(60000)-X(0))*q,a2,"#fff");
    for(let i=0;i<5;i++){const c=o.cx+R*(2+i*2),v=a2*h.sm((q*4.71-i)/.6);if(v<=0)continue;x.globalAlpha=v*.95;x.strokeStyle="#9fe0ff";x.lineWidth=2;x.setLineDash([5,5]);x.beginPath();if(i<4)x.arc(c,y,R,0,TAU);else{const m=Math.acos(1-.71*2);x.arc(c,y,R,Math.PI-m,Math.PI+m);}x.stroke();}x.setLineDash([]);}
  x.restore();
  if(a1>0){lapp(h,[X(1000),y,0],"här börjar det inre bältet",po?[.12,.26]:[.24,.16],a1,INRE,s);lapp(h,[X(400),y-R*.22,0],"rymdstationen, 400 km",po?[-.3,-.13]:[-.27,-.1],a1*h.sm((t-h.T(.4))/.5),"255,255,255",s);}
  h.etikett("nästan fem jordklot i rad",(X(0)+X(60000))/2,y+R*1+s*2.2,a2*h.sm((t-h.T(1.6))/.5),s,1);}
})();
