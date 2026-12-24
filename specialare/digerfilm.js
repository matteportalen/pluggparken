/* Digerdöden: film av riktiga foton och gamla bilder (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/digerdoden/ (ElevenLabs, Malin), manus i manus/digerdoden-manus.txt. Lugn och saklig ton. */
(function(){
window.MPDigerFilm=MPFotoFilm.gor({ljud:"digerdoden",prefix:"digerdoden-",farg:"#f0c987",
 meta:{mat:"klockor",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Digerdöden",under:"Sjukdomen som förändrade Europa · ca 1 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Tack vare forskning och medicin kan vi i dag bota sjukdomen. Filmen bygger på bilder ur Wikimedia Commons."},
 KR:{begrav:"Bild: Pierart dou Tielt, 1300-talet · Public domain · Wikimedia Commons",skepp:"Bild: Quinto Cenni · Public domain · Wikimedia Commons",karta:"Bild: NASA Blue Marble (beskuren och omräknad) · Public domain · Wikimedia Commons",bakterie:"Bild: CDC/Larry Stauffer · Public domain · Wikimedia Commons",loppa:"Bild: Daniel J. Drew · CC0 · Wikimedia Commons",ratta:"Bild: Davidvraju · CC0 · Wikimedia Commons",kors:"Bild: Wellcome Collection · CC BY 4.0 · Wikimedia Commons",arbete:"Bild: bokmålning från 1200-talet · Public domain · Wikimedia Commons",piller:"Bild: Maksym Kozlenko · CC BY-SA 4.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["För nästan 700 år sedan drabbades Europa av en sjukdom som förändrade världen. Det här är berättelsen om digerdöden."],
  bild:[{n:"begrav",k:[1.7,.75,.4,1.05,.5,.5],m:[1.35,.75,.45,1.05,.6,.5]}],fx:["damm"],lag:[["titel",{vid:.62,t:"Digerdöden",u:"Sjukdomen som förändrade Europa"}]]},
 {k:"01 · Från Asien",cap:["Digerdöden spreds över Europa på 1300-talet. Den kom med handelsvägar och skepp.","Den nådde Europa omkring år 1347."],efter:2.6,
  bild:[{n:"skepp",k:[1.6,.4,.55,1.05,.5,.5],m:[1.3,.4,.5,1.02,.45,.5]},{n:"karta",vid:.8,k:[1.35,.66,.62,1.12,.55,.5],m:[1.05,.55,.5,1,.52,.5]}],rita:(t,h)=>spridning(t,h,h.T(.86),1346.8,1350.6,6.2)},
 {k:"02 · Pest",cap:["Sjukdomen kallas pest. Bakterien spreds av loppor som levde på råttor och på människor."],
  bild:[{n:"bakterie",k:[1.02,.5,.5,1.35,.5,.45],m:[1.02,.5,.5,1.3,.5,.45]},{n:"loppa",vid:.36,k:[1.05,.6,.5,1.4,.62,.5],m:[1.02,.6,.5,1.25,.6,.5]},{n:"ratta",vid:.62,k:[1.3,.25,.6,1.05,.5,.5],m:[1.1,.25,.55,1.02,.35,.5]}],
  lag:[["pek",{n:"bakterie",vid:.1,till:.34,p:[.72,.38],t:"bakterien, förstorad",dx:.18,dy:.16,m:[-.15,.3]}],["pek",{n:"loppa",vid:.42,till:.6,p:[.55,.5],t:"en loppa, några millimeter",dx:-.34,dy:-.2,m:[-.05,.36]}],["pek",{n:"ratta",vid:.7,p:[.5,.46],t:"svartråtta",dx:.2,dy:-.2,m:[.0,-.24]}]]},
 {k:"03 · Många dog",cap:["Mellan en tredjedel och hälften av alla i Europa dog. Det var kanske 25 miljoner människor."],
  bild:[{n:"kors",mork:.42,k:[1.05,.5,.5,1.4,.5,.45],m:[1.02,.5,.5,1.25,.52,.45]}],fx:["damm"],rita:(t,h)=>ljus(t,h),lag:[["pek",{vid:.05,till:.3,p:[.6,.42],t:"små blykors från gravar i London",dx:-.2,dy:.26,m:[0,.32]}]]},
 {k:"04 · Världen förändrades",cap:["Efteråt var det brist på arbetare. De som levde kunde kräva bättre betalt, och samhället förändrades."],
  bild:[{n:"arbete",k:[1.05,.5,.16,1.12,.5,.82],m:[1.25,.5,.25,1.25,.5,.72]}],fx:["damm"]},
 {k:"05 · I dag",cap:["Digerdöden nådde Sverige omkring år 1350.","I dag kan pest botas med antibiotika."],
  bild:[{n:"karta",k:[1.6,.48,.3,2.5,.53,.2],m:[1.3,.52,.35,2.2,.53,.2]},{n:"piller",vid:.97,k:[1.05,.5,.5,1.3,.45,.45],m:[1.05,.45,.5,1.2,.42,.5]}],rita:(t,h)=>spridning(t,h,.2,1349,1350.8,h.T(.7))}
 ]});
/* kartan: lon −25…55, lat 30…64 (Mercator). Varje stad börjar glöda det år pesten nådde dit. */
const merc=b=>Math.log(Math.tan(Math.PI/4+b*Math.PI/360)),PK=(lo,la)=>[(lo+25)/80,(merc(64)-merc(la))/(merc(64)-merc(30))];
const STAD=[[29,41,1347.2,"Konstantinopel"],[35.4,45,1346.9],[15.6,38.2,1347.5,"Sicilien"],[5.4,43.3,1347.8],[24,38,1347.5],[31,31.2,1347.6],[11.2,43.8,1348],[2.2,41.4,1348.2],[2.3,48.8,1348.4,"Paris"],[-4,38,1348.5],[14,41,1348],[-.1,51.5,1348.7,"London"],[-1.5,47,1348.4],[7,51,1349.1],[16.4,48.2,1349.1],[-3,54.5,1349.2],[5.3,60.4,1349.4],[-7,53,1349],[10.7,53.9,1350],[12,49,1349.7],[18.3,57.6,1350,"Gotland"],[18,59.3,1350.2,"Stockholm"],[13.2,55.7,1350],[12,58,1350.1]];
function spridning(t,h,a,y0,y1,d){const P=h.P;if(!P||P.n!=="karta")return;const q=Math.min(1,Math.max(0,(t-a)/d)),y=h.lugn?y1:y0+(y1-y0)*q,sk=(P.X(1)-P.X(0));
 STAD.forEach(([lo,la,ar,n],i)=>{const k=Math.min(1,(y-ar)/1.1);if(k<=0)return;const [u,v]=PK(lo,la),X=P.X(u),Y=P.Y(v);if(Y>h.yta().h*(h.port?.9:.74))return;const p=h.lugn?1:.85+.15*Math.sin(t*2+i);h.FX.glow(X,Y,sk*(.012+.055*Math.sqrt(k)),`rgba(150,12,20,${.62*p})`,1);h.FX.glow(X,Y,sk*.012,`rgba(255,120,80,${.9*Math.min(1,k*4)})`);if(n&&(!h.port||!/Sicilien/.test(n)))h.etikett(n,X,Y-h.s*.035,Math.min(1,k*5),Math.max(11,h.s*.021));});
 const al=h.sm((t-a)/.6);if(al>0)h.LAG.tal({t:String(Math.min(1350,Math.floor(y))),x:.05,v:1,y:.24,my:.57},9,al);}
/* tio ljus, hälften slocknar långsamt */
function ljus(t,h){const x=h.x,n=10,w=h.port?h.W*.86:h.W*.5,x0=h.port?h.W*.07:h.W*.45,y=h.yta().h*(h.port?.86:.24),s=h.s,ut=[2,7,4,9,5];x.save();for(let i=0;i<n;i++){const X=x0+w*(i+.5)/n,j=ut.indexOf(i),al=h.sm((t-h.T(.3)-i*.06)/.5);let l=1;if(j>=0)l=1-h.sm((t-h.T(.46+j*.07))/.9)*(j<3?1:.8);x.globalAlpha=al*(.35+.65*l);x.fillStyle="#efe6d2";x.fillRect(X-s*.012,y,s*.024,s*.075);const f=h.lugn?1:1+.12*Math.sin(t*9+i*2);h.FX.glow(X,y-s*.018,s*.06*f,`rgba(255,190,90,${al*l*.75})`);h.FX.glow(X,y-s*.016,s*.02*f,`rgba(255,245,210,${al*l})`);}x.restore();
 const a=h.sm((t-h.T(.5))/.8);h.etikett("av tio människor dog tre till fem",x0+w/2,y+s*.12,a,Math.max(13,s*.026),1);}
})();
