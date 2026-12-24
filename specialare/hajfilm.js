/* Hajarna: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/hajar/ (ElevenLabs, Tommy), manus i manus/hajar-manus.txt. */
(function(){
window.MPHajFilm=MPFotoFilm.gor({ljud:"hajar",prefix:"hajar-",farg:"#7ff0dc",
 meta:{mat:"havet",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Hajarna",under:"Äldre än träden · ca 1,5 minut",slutRubrik:"Tack för att du har följt med",slutText:"Haven behöver sina hajar. Filmen bygger på riktiga foton ur Wikimedia Commons.",igen:"↻ Se filmen igen"},
 KR:{1:"Foto: Bernard Dupont · CC BY-SA 2.0 · Wikimedia Commons",3:"Foto: Zac Wolf · CC BY-SA 2.5 · Wikimedia Commons",4:"Foto: James St. John (rekonstruerad käke) · CC BY 2.0 · Wikimedia Commons",5:"Bild: Megalodontand och vithajständer · CC BY-SA 3.0 · Wikimedia Commons",6:"Foto: Marko Dimitrijevic · CC BY-SA 2.0 · Wikimedia Commons",fossil:"Foto: James St. John (Cladoselache) · CC BY 2.0 · Wikimedia Commons",egg:"Foto: devra from los osos · CC BY 2.0 · Wikimedia Commons",hammare:"Foto: Ryo Sato · CC BY-SA 2.0 · Wikimedia Commons",sandtiger:"Foto: MatthewHoobin · CC0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["De simmade i haven långt innan det fanns dinosaurier. Till och med innan det fanns träd. Det här är hajarna."],
  bild:[{n:"hammare",k:[1.6,.5,.45,1.08,.5,.45],m:[1.3,.5,.42,1.02,.5,.45]}],fx:["stralar","plankton"],lag:[["titel",{vid:.6,t:"Hajarna",u:"Äldre än träden"}]]},
 {k:"01 · En haj av sten",cap:["Så här såg en haj ut för över 360 miljoner år sedan. Den har blivit till sten. Känner du igen formen?"],
  bild:[{n:"fossil",hel:1,k:[1.7,.85,.55,1.03,.5,.5],m:[1.5,.8,.5,1.08,.5,.5]}],fx:["damm"],lag:[["tal",{vid:.16,till:.72,fran:0,mal:360,e:"miljoner år",u:"så gammalt är fossilet",x:.94,y:.24,my:.55}],["pek",{vid:.75,p:[.92,.52],t:"nosen",dx:-.1,dy:-.2,m:[-.1,-.2]}],["pek",{vid:.82,p:[.62,.2],t:"fena",dx:-.22,dy:.02,m:[-.25,0]}]]},
 {k:"02 · Små och stora",cap:["Det finns över 500 olika hajarter. De minsta får plats i dina händer.","Den största är valhajen. Den kan bli lika lång som en buss, men äter mest plankton och är ofarlig för oss."],
  bild:[{n:"sandtiger",k:[1.25,.55,.5,1.03,.6,.5],m:[1.15,.6,.5,1.02,.72,.5]},{n:"3",vid:.92,hel:1,k:[1.5,.66,.4,1.02,.55,.5],m:[1.9,.68,.42,1.25,.62,.55]}],fx:["bubblor","stralar"],
  lag:[["tal",{vid:.05,till:.6,fran:0,mal:500,e:"arter",u:"och fler hittas varje år",x:.94,y:.26,my:.54}],["matt",{n:"3",vid:1.28,a:[.37,.26],b:[.95,.17],t:"upp till 12 meter eller mer",sida:1}]]},
 {k:"03 · Tänderna",cap:["En haj får nya tänder hela livet. När en tand lossnar flyttar nästa fram. En del hajar gör av med tusentals tänder.","Den här jättetanden kommer från megalodon, en haj som dog ut för ungefär 3,5 miljoner år sedan. De små tänderna är från en vithaj."],
  bild:[{n:"4",k:[1.9,.45,.75,1.1,.5,.5],m:[1.4,.45,.6,1.05,.5,.5]},{n:"5",vid:.96,hel:1,k:[1.4,.4,.5,1.02,.5,.5],m:[1.2,.4,.5,1.02,.5,.5]}],
  lag:[["pek",{n:"4",vid:.3,till:.95,p:[.44,.86],t:"främsta raden",dx:.2,dy:.0,m:[.2,.1]}],["pek",{n:"4",vid:.42,till:.95,p:[.55,.3],t:"nästa tand väntar",dx:-.25,dy:-.12,m:[-.1,-.22]}],["pek",{n:"5",vid:1.12,p:[.3,.35],t:"megalodon",dx:-.1,dy:-.2,m:[-.1,-.28]}],["pek",{n:"5",vid:1.68,p:[.84,.6],t:"vithaj",dx:.08,dy:-.24,m:[-.05,.3]}]]},
 {k:"04 · Superkraften",cap:["Hammarhajens konstiga huvud är en superkraft. Det är fullt av sinnen som känner svag elektricitet. Så hittar den rockor som gömmer sig under sanden."],
  bild:[{n:"6",hel:1,k:[1.05,.55,.5,1.5,.47,.62],m:[1.15,.5,.55,1.35,.47,.6]}],fx:["bubblor"],rita:(t,h)=>el(t,h)},
 {k:"05 · Ägg eller ungar",cap:["En del hajar lägger ägg. Hornhajens ägg ser ut som en skruv, och kilas fast mellan stenar.","Men de flesta hajar föder levande ungar, som klarar sig själva från första stund."],
  bild:[{n:"egg",hel:1,mork:.12,k:[1.5,.45,.6,1.05,.5,.5],m:[1.35,.5,.52,1.1,.5,.5]},{n:"1",vid:.95,k:[1.1,.4,.5,1.35,.6,.45],m:[1,.4,.5,1.15,.6,.5]}],lag:[["pek",{n:"egg",vid:.4,till:.95,p:[.5,.55],t:"hornhajens ägg",dx:-.25,dy:-.2,m:[-.12,-.35]}]]},
 {k:"06 · Farliga?",cap:["Är hajar farliga? Väldigt sällan. Hajar dödar ungefär 10 människor om året, i hela världen. Människor dödar tiotals miljoner hajar.","Därför är många arter hotade i dag."],
  bild:[{n:"sandtiger",mork:.25,k:[1.7,.42,.5,1.35,.5,.5],m:[1.25,.42,.5,1.1,.5,.5]}],fx:["plankton"],
  lag:[["staplar",{vid:.4,rader:[["Hajar dödar",.00001,"ca 10 människor per år"],["Människor dödar",80,"tiotals miljoner hajar per år"]],y:.24,my:.44}]]}
 ]});
function el(t,h){const P=h.P;if(!P||P.n!=="6")return;const x=h.x,al=h.sm((t-2.6)/1.2);if(al<=0)return;const R=h.FX.srand(3),T=h.lugn?0:Math.floor(t*9);x.save();x.globalCompositeOperation="lighter";
 for(let i=0;i<9;i++){const fx=.18+i*.072,px=P.X(fx),py=P.Y(.565+.05*(i/8)),fl=.45+.55*Math.abs(Math.sin(t*3+i*1.7));h.FX.glow(px,py,h.s*.028,`rgba(140,240,255,${al*fl})`);}
 x.strokeStyle="#aef6ff";x.lineWidth=1.6;for(let k=0;k<3;k++){const r=h.FX.srand(11+k*7+T);x.globalAlpha=al*(.35+.5*r());x.beginPath();const a=.22+k*.24;let px=P.X(a),py=P.Y(.6);x.moveTo(px,py);for(let j=1;j<8;j++){px+=(r()-.5)*h.s*.05;py+=h.s*.028;x.lineTo(px,py);}x.stroke();}x.restore();}
})();
