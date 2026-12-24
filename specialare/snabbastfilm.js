/* Snabbaste djuren: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/snabbast/ (ElevenLabs, Tommy), manus i manus/snabbast-manus.txt. */
(function(){
window.MPSnabbastFilm=MPFotoFilm.gor({ljud:"snabbast",prefix:"snabbast-",farg:"#ffd35a",extra:["falk"],
 meta:{mat:"vind",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Snabbaste djuren",under:"En tävling · ca 1,5 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Naturen är full av rekord. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{blick:"Bild: Sevenstxrsquid · CC BY-SA 4.0 · Wikimedia Commons",falk:"Bild: Kytabu · CC BY-SA 4.0 · Wikimedia Commons",dyk:"Bild: Andy Reago & Chrissy McClarren · CC BY 2.0 · Wikimedia Commons",gepard:"Bild: Charles Barilleaux · CC BY 2.0 · Wikimedia Commons",segelfisk:"Bild: 出羽雀台 · CC BY-SA 4.0 · Wikimedia Commons",sengang:"Bild: Urak-Tou · CC BY 4.0 · Wikimedia Commons",bolt:"Bild: Fernando Frazão/Agência Brasil · CC BY 3.0 · Wikimedia Commons",gepard2:"Bild: Malene Thyssen · CC BY-SA 3.0 · Wikimedia Commons",ur:"Bild: Ansgar Koreng · CC BY-SA 4.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Vem är snabbast av alla? Här är en tävling mellan jordens snabbaste djur."],
  bild:[{n:"blick",k:[2.1,.26,.32,1.05,.45,.45],m:[1.5,.25,.38,1.05,.3,.5]}],fx:["damm"],lag:[["titel",{vid:.42,t:"Snabbaste djuren",u:"En tävling"}]]},
 {k:"01 · Pilgrimsfalken",cap:["Snabbast i världen är pilgrimsfalken. När den störtdyker efter en fågel kan den komma upp i över 300 kilometer i timmen."],
  bild:[{n:"falk",k:[1.05,.5,.45,1.4,.5,.45],m:[1.02,.5,.5,1.3,.52,.48]},{n:"dyk",vid:.38,luta:-.3,k:[1.0,.5,.5,1.12,.42,.5],m:[1,.55,.5,1.12,.52,.5]}],rita:(t,h)=>fart(t,h,"dyk",1.9,1),
  lag:[["tal",{vid:.55,fran:0,mal:300,e:"km/h",u:"i en störtdykning",x:.94,y:.24,my:.57,dur:2.2}]]},
 {k:"02 · Geparden",cap:["Snabbast på marken är geparden, upp till ungefär 100 kilometer i timmen. Men bara i korta sprintar."],
  bild:[{n:"gepard",k:[1.05,.35,.45,1.3,.6,.42],m:[1,.58,.5,1,.68,.5]}],rita:(t,h)=>fart(t,h,"gepard",0,.8),
  lag:[["tal",{vid:.3,fran:0,mal:100,e:"km/h",u:"snabbast på marken",x:.05,v:1,y:.2,my:.57,dur:2}]]},
 {k:"03 · Seglarfisken",cap:["Seglarfisken är en av de snabbaste fiskarna, kanske runt 100 kilometer i timmen. Den är svår att mäta."],
  bild:[{n:"segelfisk",k:[1.05,.55,.5,1.4,.65,.45],m:[1.02,.65,.5,1.2,.7,.45]}],fx:["bubblor"],
  lag:[["pek",{vid:.14,p:[.82,.24],t:"ryggfenan är som ett segel",dx:-.36,dy:-.08,m:[-.2,-.2]}],["tal",{vid:.48,t:"ca 100",e:"km/h",u:"svårt att mäta",x:.05,v:1,y:.3,my:.57}]]},
 {k:"04 · Långsam och snabb",cap:["Trädsengångaren rör sig sakta och sover mycket. Den spar energi på det sättet.","Den snabbaste människan har sprungit ungefär 44 kilometer i timmen, men bara en liten stund."],
  bild:[{n:"sengang",k:[1.05,.5,.45,1.25,.55,.4],m:[1.02,.55,.5,1.15,.6,.45]},{n:"bolt",vid:.97,k:[1.12,.45,.2,1.28,.4,.16],m:[1.02,.5,.4,1.15,.5,.32]}],rita:(t,h)=>fart(t,h,"bolt",0,.5),
  lag:[["tal",{vid:.2,till:.93,t:"ca 0,2",e:"km/h",u:"i trädet",x:.05,v:1,y:.24,my:.57}],["tal",{vid:1.25,fran:0,mal:44,e:"km/h",u:"Usain Bolt, 100 meter",x:.05,v:1,y:.24,my:.57,dur:1.6}]]},
 {k:"05 · Tävlingen",cap:["Så här ser tävlingen ut om alla fick tävla sida vid sida. Pilgrimsfalken är långt före de andra."],efter:1.6,bild:[],rita:(t,h)=>lopp(t,h)},
 {k:"06 · Räkna ut",cap:["En gepard som springer 100 kilometer i timmen tar ungefär 36 sekunder på sig för en kilometer.","Kan du springa en kilometer så fort? Den snabbaste människan behöver mer än två minuter."],
  bild:[{n:"gepard2",k:[1.05,.4,.5,1.3,.62,.48],m:[1,.6,.5,1.05,.68,.5]},{n:"ur",vid:.97,k:[1.05,.5,.5,1.3,.4,.5],m:[1.02,.6,.5,1.25,.6,.5]}],rita:(t,h)=>fart(t,h,"gepard2",0,.6),
  lag:[["tal",{vid:.45,till:.94,fran:0,mal:36,e:"sekunder",u:"för en kilometer",x:.05,v:1,y:.24,my:.57,dur:2}],["tal",{vid:1.35,t:"över 2",e:"minuter",u:"världens snabbaste människa",x:.05,v:1,y:.24,my:.57}]]}
 ]});
/* fartstreck som sveper förbi; vinkel i radianer */
function fart(t,h,n,v,al){const P=h.P;if(!P||P.n!==n||h.lugn)return;const x=h.x,R=h.FX.srand(12),Y=h.yta(),D=Math.hypot(Y.w,Y.h);x.save();x.beginPath();x.rect(0,0,Y.w,Y.h);x.clip();x.translate(Y.w/2,Y.h/2);x.rotate(v);x.lineCap="round";for(let i=0;i<34;i++){const z=R(),y=(R()-.5)*D,q=((R()-t*(1.1+z*1.4))%1+1)%1,X=(q-.5)*D*1.4,l=h.s*(.12+z*.3),g=x.createLinearGradient(X,0,X+l,0);if(Math.abs(y)<h.s*.1)continue;g.addColorStop(0,`rgba(255,255,255,${al*(.12+z*.3)})`);g.addColorStop(1,"rgba(255,255,255,0)");x.strokeStyle=g;x.lineWidth=1+z*2.4;x.beginPath();x.moveTo(X,y);x.lineTo(X+l,y);x.stroke();}x.restore();}
/* loppet: fem banor, rätt fart i förhållande till varandra */
const LOPP=[["falk",300,"Pilgrimsfalk",.5,.42,.42],["gepard",100,"Gepard",.72,.38,.5],["segelfisk",100,"Seglarfisk",.68,.36,.55],["bolt",44,"Människa",.6,.15,.42],["sengang",.2,"Sengångare",.62,.24,.42]];
function lopp(t,h){const x=h.x,Y=h.yta(),n=LOPP.length,y0=Y.h*(h.port?.14:.1),bh=(Y.h*(h.port?.97:.7)-y0)/n,x0=h.W*(h.port?.1:.07),x1=h.W*(h.port?.9:.94),r=Math.min(bh*.4,h.s*.075),g=x.createLinearGradient(0,0,0,Y.h);g.addColorStop(0,"#0d2a4a");g.addColorStop(1,"#071426");x.save();x.fillStyle=g;x.fillRect(0,0,h.W,h.H);
 const st=.9,d=Math.max(3,h.T(.92)-st),q=Math.max(0,Math.min(1.35,(t-st)/d));
 LOPP.forEach(([b,v,namn,cx,cy,w],i)=>{const y=y0+bh*(i+.5);x.fillStyle=i%2?"rgba(255,255,255,.045)":"rgba(255,255,255,.085)";x.fillRect(0,y-bh/2,h.W,bh);const k=Math.min(1,(h.lugn?1:q)*v/300),X=x0+r+(x1-x0-2*r)*k;
  if(k>.02){const s=x.createLinearGradient(x0,0,X,0);s.addColorStop(0,"rgba(255,211,90,0)");s.addColorStop(1,"rgba(255,211,90,.42)");x.fillStyle=s;x.fillRect(x0,y-r*.28,X-x0,r*.56);}
  const im=h.L.img(b);x.save();x.beginPath();x.arc(X,y,r,0,7);x.fillStyle="#24476d";x.fill();x.clip();if(h.L.ok(im)){const S=2*r/(Math.min(im.naturalWidth,im.naturalHeight)*w*1.15),W=im.naturalWidth*S,H=im.naturalHeight*S;const L=Math.min(X-r,Math.max(X+r-W,X-cx*W)),T=Math.min(y-r,Math.max(y+r-H,y-cy*H));x.drawImage(im,L,T,W,H);}x.restore();h.FX.ring(X,y,r,1,i?"#cfe2ff":"#ffd35a",2.5);
  const sz=Math.max(12,Math.min(19,h.s*.028)),hog=X+r+h.s*.34<h.W;x.font=h.E.font(700,sz);x.textAlign=hog?"left":"right";x.fillStyle="#fff";const tx=hog?X+r+10:X-r-12;x.shadowColor="#000";x.shadowBlur=6;x.fillText(namn,tx,y-2);x.font=h.E.font(600,sz*.85);x.fillStyle="#ffd35a";x.fillText((v<1?"0,2":i===0?"300":"ca "+v)+" km/h",tx,y+sz*1.05);x.shadowBlur=0;});
 x.strokeStyle="rgba(255,255,255,.6)";x.setLineDash([8,8]);x.lineWidth=3;x.beginPath();x.moveTo(x1,y0);x.lineTo(x1,y0+bh*n);x.stroke();x.restore();}
})();
