/* Rymdstationen ISS: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/iss/ (ElevenLabs, Tommy), manus i manus/iss-manus.txt. */
(function(){
window.MPIssFilm=MPFotoFilm.gor({ljud:"iss",prefix:"iss-",farg:"#8fd0ff",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",titel:"Rymdstationen ISS",under:"Ett hem i rymden · ca 1,5 minut",slutText:"Titta upp, och vinka! Filmen bygger på riktiga foton från NASA, ESA och Wikimedia Commons."},
 KR:{3:"Foto: ESA/Alexander Gerst · CC BY-SA 2.0 · Wikimedia Commons",5:"Foto: NASA · Public domain · Wikimedia Commons",6:"Foto: NASA · Public domain · Wikimedia Commons",forbi:"Foto: NASA (STS-135) · Public domain · Wikimedia Commons",europa:"Foto: ESA/Alexander Gerst · CC BY-SA 2.0 · Wikimedia Commons",hel:"Foto: NASA (Crew-5) · Public domain · Wikimedia Commons",prom:"Foto: NASA (STS-116) · Public domain · Wikimedia Commons",klipp:"Foto: NASA · Public domain · Wikimedia Commons",fonster:"Foto: NASA/Tracy Caldwell Dyson · Public domain · Wikimedia Commons",spring:"Foto: NASA · Public domain · Wikimedia Commons",fuglesang:"Foto: NASA · Public domain · Wikimedia Commons",wandt:"Foto: NASA/J. Moghbeli · Public domain · Wikimedia Commons",himmel:"Foto: Michael Seeley · CC BY 2.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Just nu flyger ett hem över våra huvuden, i 28 000 kilometer i timmen. Det här är rymdstationen ISS."],
  bild:[{n:"forbi",k:[2.1,.42,.5,1.04,.45,.5],m:[1.6,.4,.5,1.02,.42,.5]}],fx:["stjarnor"],lag:[["titel",{vid:.62,t:"Rymdstationen ISS",u:"Ett hem i rymden"}]]},
 {k:"01 · Ett varv på 90 minuter",cap:["Den flyger 400 kilometer upp. Ett varv runt jorden tar bara 90 minuter.","Därför kan astronauterna se ungefär 16 soluppgångar, varje dygn."],
  bild:[{n:"europa",k:[1.4,.35,.6,1.04,.5,.5],m:[1.2,.35,.55,1.02,.55,.5]},{n:"3",vid:.96,k:[1.1,.4,.5,1.4,.5,.5],m:[1.05,.4,.5,1.3,.5,.5]}],
  lag:[["tal",{vid:.06,till:.46,fran:0,mal:400,e:"km",u:"upp i luften",x:.05,v:1,y:.24,my:.55,dur:1}],["tal",{vid:.5,till:.94,fran:0,mal:90,e:"minuter",u:"ett varv runt jorden",x:.05,v:1,y:.24,my:.55,dur:1}],["tal",{vid:1.35,fran:0,mal:16,e:"soluppgångar",u:"varje dygn",x:.94,y:.24,my:.55,dur:1.8}]]},
 {k:"02 · Stor som en fotbollsplan",cap:["Stationen är ungefär lika stor som en fotbollsplan, och väger över 400 ton. Den byggdes ihop i rymden, bit för bit."],
  bild:[{n:"hel",hel:1,k:[1.25,.5,.45,1.02,.5,.48],m:[1.3,.5,.45,1.02,.5,.5]},{n:"prom",vid:.6,k:[1.7,.5,.65,1.08,.55,.5],m:[1.5,.55,.65,1.1,.6,.5]}],
  lag:[["matt",{n:"hel",vid:.12,till:.56,a:[.05,.12],b:[.93,.12],am:[.05,1.08],bm:[.93,1.08],t:"109 meter",sida:-1}],["pek",{n:"prom",vid:.7,p:[.46,.64],t:"astronaut",dx:-.2,dy:-.2,m:[-.14,-.25]}]]},
 {k:"03 · Allt svävar",cap:["Ombord svävar allt. Håret, maten och du själv. Man sover i en sovsäck som sitter fast i väggen.","Men tyngdkraften är inte borta. Stationen faller runt jorden hela tiden, och alla ombord faller med."],
  bild:[{n:"5",k:[1.5,.5,.35,1.05,.5,.5],m:[1.3,.5,.4,1.02,.5,.5]},{n:"fonster",vid:.97,k:[1.05,.5,.5,1.35,.5,.4],m:[1.02,.55,.5,1.2,.45,.5]}],fx:["damm"]},
 {k:"04 · Två timmars träning",cap:["När man svävar blir musklerna svaga. Därför tränar astronauterna ungefär två timmar varje dag."],
  bild:[{n:"spring",k:[1.7,.42,.45,1.5,.4,.45],m:[1.3,.42,.45,1.2,.42,.45]}],lag:[["tal",{vid:.35,t:"2 timmar",u:"träning varje dag",x:.94,y:.24,my:.6,s:.9}],["pek",{vid:.7,p:[.57,.63],t:"sprang ett maraton på löpbandet här",dx:.24,dy:.08,m:[-.3,.02]}]]},
 {k:"05 · Svenskar i rymden",cap:["Två svenskar har varit här: Christer Fuglesang och Marcus Wandt."],efter:1.6,
  bild:[{n:"fuglesang",k:[1.05,.5,.42,1.2,.5,.3],m:[1.02,.5,.4,1.12,.5,.35]},{n:"wandt",vid:.72,k:[1.05,.45,.45,1.45,.36,.36],m:[1.05,.38,.45,1.3,.34,.45]}],
  lag:[["pek",{n:"fuglesang",vid:.4,till:.7,p:[.52,.26],t:"Christer Fuglesang",dx:.32,dy:.1,m:[.0,.36]}],["pek",{n:"wandt",vid:.8,p:[.325,.42],t:"Marcus Wandt",dx:-.16,dy:.2,m:[0,.3]}]]},
 {k:"06 · Titta upp",cap:["Människor har bott här utan avbrott sedan år 2000. Det har alltså funnits folk i rymden i hela ditt liv.","Och du kan se stationen själv. Den ser ut som en stark stjärna, som glider över himlen på några minuter."],
  bild:[{n:"klipp",k:[1.35,.45,.45,1.05,.5,.5],m:[1.2,.45,.5,1.02,.45,.5]},{n:"himmel",vid:.98,k:[1.12,.45,.4,1.02,.5,.42],m:[1.02,.34,.5,1.05,.6,.5]}],rita:(t,h)=>spar(t,h),
  lag:[["tal",{vid:.2,till:.94,t:"År 2000",u:"flyttade de första in",x:.94,y:.24,my:.55,s:.9}],["pek",{n:"himmel",vid:1.72,p:[.655,.237],t:"rymdstationens ljusspår",dx:.06,dy:.2,m:[-.1,.25]}]]}
 ]});
/* stationen glider längs sitt eget ljusspår i fotot */
function spar(t,h){const P=h.P;if(!P||P.n!=="himmel")return;const q=(t-h.T(1.2))/(h.T(1.98)-h.T(1.2));if(q<=0)return;const A=[[.21,.438],[.29,.374],[.36,.336],[.45,.293],[.53,.266],[.6,.247],[.66,.236],[.72,.229],[.79,.226]],f=(h.lugn?.55:Math.min(1,q))*(A.length-1),j=Math.min(A.length-2,f|0),u=f-j,X=P.X(A[j][0]+(A[j+1][0]-A[j][0])*u),Y=P.Y(A[j][1]+(A[j+1][1]-A[j][1])*u);h.FX.glow(X,Y,h.s*.045,"rgba(190,225,255,.8)");h.FX.glow(X,Y,h.s*.016,"rgba(255,255,255,1)");}
})();
