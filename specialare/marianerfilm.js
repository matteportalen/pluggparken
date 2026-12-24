/* Det djupaste stället: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/marianer/ (ElevenLabs, Tommy), manus i manus/marianer-manus.txt. */
(function(){
window.MPMarianerFilm=MPFotoFilm.gor({ljud:"marianer",prefix:"marianer-",farg:"#7fe3ff",
 meta:{mat:"havet",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Det djupaste stället",under:"Ner i Marianergraven · ca 1,5 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Havets djup är fortfarande nästan outforskat. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{hav:"Bild: Richard Varcoe, Caladan Oceanic · CC BY-SA 4.0 · Wikimedia Commons",karta:"Bild: astrobob (beskuren) · CC BY-SA 4.0 · Wikimedia Commons",trieste:"Bild: U.S. Navy · Public domain · Wikimedia Commons",ubat:"Bild: Richard Varcoe, Caladan Oceanic · CC BY-SA 4.0 · Wikimedia Commons",everest:"Bild: Vyacheslav Argenberg · CC BY 4.0 · Wikimedia Commons",kula:"Bild: Z22 · CC BY-SA 4.0 · Wikimedia Commons",fonster:"Bild: Vlvescovo · CC BY-SA 4.0 · Wikimedia Commons",rakor:"Bild: Alan Jamieson · CC BY-SA 4.0 · Wikimedia Commons",fiskar:"Bild: OldMateWA · CC BY-SA 4.0 · Wikimedia Commons",strand:"Bild: Loranchet · CC BY 3.0 · Wikimedia Commons",7:"Bild: NOAA Okeanos Explorer · Public domain · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Det djupaste stället på jorden. Det här är berättelsen om Marianergraven."],
  bild:[{n:"hav",k:[1.02,.5,.4,1.6,.4,.6],m:[1.02,.42,.5,1.4,.4,.55]}],lag:[["titel",{vid:.45,t:"Det djupaste stället",u:"Marianergraven"}]]},
 {k:"01 · En spricka i havsbotten",cap:["Marianergraven ligger i Stilla havet. Det är en lång, djup spricka i havsbotten."],
  bild:[{n:"karta",k:[1.1,.4,.18,1.15,.5,.76],m:[1.1,.35,.35,1.3,.5,.66]}],rita:graven,
  lag:[["pek",{n:"karta",vid:.04,till:.3,p:[.3,.1],t:"Japan",dx:-.2,dy:.1,m:[0,.14]}],["pek",{n:"karta",vid:.68,p:[.41,.765],t:"djupaste stället",dx:-.02,dy:-.24,m:[-.1,-.26]}]]},
 {k:"02 · Nästan elva kilometer",cap:["På det djupaste stället är det ungefär 10 900 meter ner. Det är nästan elva kilometer.","Det är längre ner än ett flygplan flyger högt upp."],
  bild:[{n:"trieste",k:[1.5,.5,.55,1.05,.5,.5],m:[1.4,.52,.55,1.05,.5,.5]},{n:"ubat",vid:.98,mork:.35,k:[1.05,.5,.5,1.25,.45,.42],m:[1.02,.48,.5,1.12,.45,.5]}],
  lag:[["pek",{n:"trieste",vid:.05,till:.4,p:[.52,.58],t:"Trieste, först att nå botten, 1960",dx:.2,dy:-.26,m:[0,-.34]}],["tal",{vid:.42,till:.95,fran:0,mal:10900,e:"meter",u:"ner till botten",x:.94,y:.26,my:.57,dur:2.4}],["staplar",{vid:1.08,rader:[["Marianergraven",10.9,"10,9 km ner"],["Flygplan på resa",10,"ca 10 km upp"]],y:.2,my:.42}]]},
 {k:"03 · Större än Everest",cap:["Om man lade Mount Everest på botten, skulle det fortfarande vara mer än två kilometer vatten ovanför toppen."],
  bild:[{n:"everest",k:[1.5,.5,.45,1.02,.5,.3],m:[1.3,.5,.5,1.02,.5,.5]}],fx:["bubblor"],rita:dranker,
  lag:[["tal",{vid:.12,till:.4,t:"8 849 m",u:"Mount Everest, världens högsta berg",x:.94,y:.24,my:.55,s:.8}]]},
 {k:"04 · Enormt tryck",cap:["Där nere trycker vattnet över 1 000 gånger hårdare än på land.","Det är som om en elefant stod på ett frimärke."],
  bild:[{n:"kula",k:[1.05,.5,.5,2,.48,.55],m:[1.02,.5,.5,1.7,.48,.55]}],
  lag:[["pek",{n:"kula",vid:.05,till:.5,p:[.2,.35],t:"en förarkula av tjockt stål (modell)",dx:.02,dy:-.2,m:[.2,-.24]}],["tal",{vid:.55,t:"1 000",e:"gånger",u:"hårdare än på land",x:.94,y:.24,my:.57,s:.9}]]},
 {k:"05 · Kolsvart",cap:["Solljuset når inte ner. Det är kolsvart, och bara några grader varmt."],
  bild:[{n:"fonster",k:[1.02,.5,.35,1.2,.45,.5],m:[1.02,.5,.45,1.15,.48,.45]}],fx:["plankton"],rita:lampa,
  lag:[["pek",{n:"fonster",vid:.62,p:[.4,.42],t:"bergväggen på 10 800 meters djup, i lampornas sken",dx:.2,dy:-.2,m:[0,-.4]}]]},
 {k:"06 · Liv även här",cap:["Ändå lever det små räkliknande djur där nere. Liv finns nästan överallt."],
  bild:[{n:"rakor",k:[1.5,.5,.5,1.05,.5,.5],m:[1.2,.5,.5,1.05,.5,.5]},{n:"fiskar",vid:.62,k:[1.5,.42,.5,1.1,.5,.5],m:[1.3,.42,.5,1.05,.45,.5]}],fx:["plankton"],
  lag:[["pek",{n:"rakor",vid:.1,till:.6,p:[.62,.36],t:"märlkräftor på 6 700 meters djup",dx:.24,dy:-.2,m:[.05,-.3]}],["pek",{n:"fiskar",vid:.7,p:[.42,.42],t:"djuphavsfiskar i Indiska oceanen",dx:.26,dy:-.16,m:[.12,-.24]}]]},
 {k:"07 · Skräp",cap:["Men även här har forskare hittat skräp, till exempel en plastpåse på nästan elva kilometers djup."],
  bild:[{n:"strand",k:[1.3,.5,.75,1.15,.5,.72],m:[1.4,.5,.78,1.3,.5,.76]},{n:"7",vid:.42,k:[1.05,.5,.5,1.7,.44,.48],m:[1.02,.45,.5,1.5,.44,.48]}],fx:["plankton"],
  lag:[["pek",{n:"strand",vid:.06,till:.4,p:[.55,.72],t:"skräp på en strand",dx:.2,dy:-.26,m:[.1,-.34]}],["pek",{n:"7",vid:.52,p:[.43,.48],t:"en burk på botten av Karibiska havet",dx:.26,dy:-.16,m:[.12,-.24]}]]}
 ]});
/* gravens båge i djupkartan, uppmätt i bilden */
const GRAV=[[.42,.17],[.41,.28],[.44,.38],[.53,.47],[.59,.56],[.58,.66],[.5,.74],[.41,.77],[.36,.785]];
function graven(t,h){const P=h.P;if(!P||P.n!=="karta")return;const k=h.lugn?1:h.sm((t-h.T(.3))/(h.T(.66)-h.T(.3)));if(k<=0)return;const A=h.FX.curve(GRAV.slice(3).map(q=>[P.X(q[0]),P.Y(q[1])]),10);h.FX.trace(A,k,"#7fe3ff",3.4);h.etikett("Marianergraven",P.X(.58)+h.s*.17,P.Y(.66),h.sm((t-h.T(.42))/.6),Math.max(13,h.s*.032),1);}
/* havet stiger över Everest */
function dranker(t,h){const P=h.P,x=h.x;if(!P)return;const k=h.lugn?1:h.sm((t-h.T(.36))/(h.T(.6)-h.T(.36)));if(k<=0)return;const Y=h.yta(),y=Y.h*(1.05-k*.95),s=h.s;x.save();const g=x.createLinearGradient(0,y,0,Y.h);g.addColorStop(0,"rgba(30,140,200,.42)");g.addColorStop(1,"rgba(2,16,52,.8)");x.fillStyle=g;x.beginPath();x.moveTo(0,h.H);for(let i=0;i<=40;i++)x.lineTo(h.W*i/40,y+Math.sin(i*.7+t*1.6)*s*.006);x.lineTo(h.W,h.H);x.fill();x.strokeStyle="rgba(200,240,255,.85)";x.lineWidth=2;x.beginPath();for(let i=0;i<=40;i++)x[i?"lineTo":"moveTo"](h.W*i/40,y+Math.sin(i*.7+t*1.6)*s*.006);x.stroke();x.restore();
 const al=h.sm((t-h.T(.66))/.6);if(al<=0)return;const X=P.X(.5),T=P.Y(.195);x.save();x.globalAlpha=al;x.strokeStyle="#7fe3ff";x.lineWidth=2.5;x.shadowColor="#001";x.shadowBlur=6;x.beginPath();x.moveTo(X-9,y+4);x.lineTo(X+9,y+4);x.moveTo(X,y+4);x.lineTo(X,T);x.moveTo(X-9,T);x.lineTo(X+9,T);x.stroke();x.restore();h.etikett("2 kilometer vatten",X+s*(h.port?.29:.19),(y+T)/2,al,Math.max(14,s*.034),1);h.etikett("toppen",X,T+s*.045,al,Math.max(12,s*.026));}
/* mörkret, tills farkostens lampor tänds */
function lampa(t,h){const x=h.x,k=h.lugn?1:h.sm((t-h.T(.42))/1.4);if(k>=1)return;x.fillStyle=`rgba(1,3,10,${.97*(1-k)})`;x.fillRect(0,0,h.W,h.yta().h);}
})();
