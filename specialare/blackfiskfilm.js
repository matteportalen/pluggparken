/* Bläckfisken: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/blackfisk/ (ElevenLabs, Tommy), manus i manus/blackfisk-manus.txt. */
(function(){
window.MPBlackfiskFilm=MPFotoFilm.gor({ljud:"blackfisk",prefix:"blackfisk-",farg:"#8fe3ff",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",mat:"havet",titel:"Bläckfisken",under:"Havets smartaste armar · ca 1,5 minut",slutText:"Havets smartaste armar vinkar hej då. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{1:"Foto: H. Zell · CC BY-SA 3.0 · Wikimedia Commons",2:"Foto: Victor Micallef · CC BY-SA 4.0 · Wikimedia Commons",4:"Antik kruka med bläckfisk, The Met · CC0 · Wikimedia Commons",
  rod:"Foto: Bill Abbott · CC BY-SA 2.0 · Wikimedia Commons",simmar:"Foto: cello caruso-turiello · CC BY 4.0 · Wikimedia Commons",armar:"Foto: Famartin · CC BY-SA 4.0 · Wikimedia Commons",mork:"Foto: Ahmed Abdul Rahman · CC BY-SA 4.0 · Wikimedia Commons",gomd:"Foto: wingwatcher48 · CC0 · Wikimedia Commons",flaska:"Foto: Christian Gloor · CC BY 2.0 · Wikimedia Commons",snacka:"Foto: Christian Gloor · CC BY 2.0 · Wikimedia Commons",hud:"Foto: Kirt L. Onthank · CC BY-SA 3.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Åtta armar. Tre hjärtan. Blått blod. Det låter som en utomjording, men den bor i havet. Det här är bläckfisken."],
  bild:[{n:"rod",k:[2.3,.6,.36,1.06,.5,.5],m:[1.9,.6,.4,1.02,.6,.5]}],fx:["plankton"],lag:[["titel",{vid:.7,t:"Bläckfisken",u:"Havets smartaste armar"}]]},
 {k:"01 · Tre hjärtan",cap:["Två av hjärtana pumpar blod genom gälarna. Det tredje pumpar ut blodet i resten av kroppen.","Blodet är blått, eftersom det innehåller koppar i stället för järn."],
  bild:[{n:"simmar",k:[1.05,.55,.45,1.4,.5,.45],m:[1.05,.5,.45,1.3,.55,.45]}],fx:["bubblor","stralar"],rita:(t,h)=>puls(t,h),
  lag:[["tal",{vid:.05,till:.95,t:"3",e:"hjärtan",x:.94,y:.24,my:.55}],["tal",{vid:1.1,t:"Blått blod",u:"koppar i stället för järn",s:.7,x:.94,y:.24,my:.55}]]},
 {k:"02 · Sugkopparna",cap:["Titta på sugkopparna. Det kan finnas över 200 på varje arm. Med dem kan bläckfisken både känna och smaka.","Och de flesta nervcellerna sitter inte i huvudet, utan ute i armarna."],
  bild:[{n:"1",k:[1.9,.4,.5,1.1,.5,.5],m:[1.5,.4,.5,1.05,.5,.5]},{n:"armar",vid:.97,k:[1.05,.5,.45,1.35,.45,.45],m:[1.02,.5,.5,1.25,.5,.5]}],fx:["plankton"],rita:(t,h)=>nerver(t,h),
  lag:[["tal",{vid:.2,till:.92,fran:0,mal:200,e:"sugkoppar",u:"och fler, på varje arm",x:.94,y:.26,my:.54}]]},
 {k:"03 · Kamouflage",cap:["Ögat ser bra, nästan som ditt. Men pupillen är ett streck.","På ungefär en sekund kan huden byta färg och mönster. Då försvinner den, mitt framför ögonen på dig."],
  bild:[{n:"2",k:[1.05,.4,.45,1.6,.28,.4],m:[1.05,.4,.45,1.5,.34,.42]},{n:"mork",vid:.97,k:[1.05,.5,.45,1.15,.5,.45],m:[1.02,.48,.5,1.08,.48,.5]},{n:"gomd",vid:1.42,k:[1.15,.5,.55,1.35,.5,.6],m:[1.02,.5,.5,1.2,.5,.55]}],
  lag:[["pek",{n:"gomd",vid:1.8,p:[.42,.49],t:"här är den!",dx:.3,dy:-.2,m:[.1,-.3]}]]},
 {k:"04 · Smart och mjuk",cap:["Den är smart också. Bläckfiskar har öppnat burkar, hittat ut ur labyrinter och rymt från sina akvarier.","Kroppen har inga ben. Därför kan den pressa sig igenom hål som ser alldeles för små ut."],
  bild:[{n:"snacka",k:[1.7,.62,.4,1.05,.5,.5],m:[1.3,.6,.45,1.02,.55,.5]},{n:"flaska",vid:.97,k:[1.02,.5,.5,1.7,.5,.5],m:[1.02,.5,.5,1.4,.5,.5]}],fx:["plankton"],
  lag:[["pek",{n:"snacka",vid:.4,till:.94,p:[.55,.28],t:"en snäcka som hus",dx:.3,dy:-.06,m:[-.05,-.22]}],["tal",{vid:1.25,t:"0 ben",u:"inte ett enda i kroppen",x:.05,v:1,y:.24,my:.55}]]},
 {k:"05 · Bläcket",cap:["Blir den rädd sprutar den ut ett moln av mörkt bläck, och skjuter iväg som en raket."],
  bild:[{n:"hud",k:[1.45,.45,.55,1.1,.5,.5],m:[1.3,.42,.55,1.05,.45,.5]}],fx:["bubblor"],rita:(t,h)=>black(t,h),lag:[["pek",{vid:.12,till:.9,p:[.42,.64],t:"sprutar ut vattnet",dx:-.28,dy:.06,m:[.16,.2]}]]},
 {k:"06 · Älskad länge",cap:["Människor har älskat bläckfiskar länge. Den här krukan är över 3 000 år gammal, och titta vem som är målad på den."],
  bild:[{n:"4",k:[1.02,.5,.5,1.35,.5,.45],m:[1.02,.5,.5,1.25,.5,.45]}],fx:["damm"],lag:[["tal",{vid:.32,fran:0,mal:3000,e:"år",u:"och lite till",x:.94,y:.24,my:.55}]]}
 ]});
/* tre pulsslag i kroppen, blå när rösten berättar om blodet */
function puls(t,h){const P=h.P;if(!P)return;const b=h.sm((t-h.T(1.05))/1),al=h.sm((t-1)/1);[[.45,.3],[.52,.4],[.6,.33]].forEach(([x,y],i)=>{const q=(t*(h.lugn?0:.9)+i*.18)%1;h.FX.glow(P.X(x),P.Y(y),h.s*(.07+.05*Math.exp(-q*5)),b>.5?`rgba(70,150,255,${al*(.3+.6*Math.exp(-q*4))})`:`rgba(255,90,100,${al*(.3+.6*Math.exp(-q*4))})`);if(!h.lugn)h.FX.ring(P.X(x),P.Y(y),h.s*(.04+q*.14),al*(1-q)*.6,b>.5?"#7fc0ff":"#ff9aa0",2);});}
/* nervsignaler som löper ut i armarna */
function nerver(t,h){const P=h.P;if(!P||P.n!=="armar")return;const al=h.sm((t-h.T(1.1))/1);if(al<=0)return;[[[.58,.38],[.42,.52],[.28,.62],[.03,.74]],[[.55,.32],[.45,.22],[.37,.08]],[[.6,.45],[.62,.66],[.64,.92]],[[.66,.42],[.74,.4],[.84,.42]],[[.64,.34],[.7,.26],[.72,.16]]].forEach((A,a)=>{for(let i=0;i<6;i++){const q=((h.lugn?.4:t*.45)+i/6+a*.13)%1,f=q*(A.length-1),j=Math.min(A.length-2,f|0),u=f-j;h.FX.glow(P.X(A[j][0]+(A[j+1][0]-A[j][0])*u),P.Y(A[j][1]+(A[j+1][1]-A[j][1])*u),h.s*.02,`rgba(255,220,130,${al*(1-q*.5)})`);}});}
/* bläckmolnet väller ut ur sifonen */
function black(t,h){const P=h.P;if(!P)return;const q=t-h.T(.3);if(q<=0)return;const R=h.FX.srand(8);for(let i=0;i<60;i++){const a=R(),b=R(),c=R(),d=q-i*.05;if(d<=0)continue;const k=h.lugn?.7:1-Math.exp(-d*.55),v=-.35+(a-.5)*1.7;h.FX.glow(P.X(.42)-Math.cos(v)*k*h.s*(.1+b*1.1),P.Y(.64)+Math.sin(v)*k*h.s*(.1+b*.75),h.s*(.05+k*(.14+c*.2)),`rgba(8,5,14,${.5*Math.min(1,d*2)})`,1);}}
})();
