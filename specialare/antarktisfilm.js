/* Antarktis: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/antarktis/ (ElevenLabs, Tommy), manus i manus/antarktis-manus.txt. */
(function(){
window.MPAntarktisFilm=MPFotoFilm.gor({ljud:"antarktis",prefix:"antarktis-",farg:"#9fe4ff",
 meta:{mat:"vind",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Antarktis",under:"Jordens kallaste plats · ca 1 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Antarktis är en av jordens sista stora vildmarker. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{isberg:"Bild: Liam Quinn · CC BY-SA 2.0 · Wikimedia Commons",jorden:"Bild: NASA Blue Marble (beskuren och omräknad) · Public domain · Wikimedia Commons",iskant:"Bild: NOAA Photo Library · Public domain · Wikimedia Commons",karna:"Bild: Kendrick15435 · CC BY-SA 4.0 · Wikimedia Commons",vostok:"Bild: NSF/Josh Landis · Public domain · Wikimedia Commons",pingvin:"Bild: Christopher Michel · CC BY 2.0 · Wikimedia Commons",sal:"Bild: Godot13 · CC BY-SA 4.0 · Wikimedia Commons",koloni:"Bild: Denis Luyten · Public domain · Wikimedia Commons",pol:"Bild: Christopher Michel · CC BY 4.0 · Wikimedia Commons",sken:"Bild: Chris Danals/NSF · Public domain · Wikimedia Commons",halo:"Bild: Christopher Michel · CC BY 2.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Längst ner på jorden finns en kontinent som är nästan helt täckt av is. Det här är berättelsen om Antarktis."],
  bild:[{n:"isberg",k:[1.7,.55,.5,1.05,.5,.45],m:[1.3,.55,.5,1.02,.5,.5]}],fx:["sno"],lag:[["titel",{vid:.62,t:"Antarktis",u:"Jordens kallaste plats"}]]},
 {k:"01 · Mest is",cap:["Antarktis är en kontinent längst ner på jorden, där nästan allt är täckt av is."],
  bild:[{n:"jorden",hel:1,k:[1.02,.5,.5,2.3,.52,.58],m:[1.45,.5,.5,2.6,.52,.58]}],fx:["stjarnor"],lag:[["pek",{vid:.2,till:.6,p:[.56,.55],t:"Antarktis",dx:.3,dy:-.16,m:[.1,-.34]}],["pek",{vid:.62,p:[.515,.53],t:"Sydpolen",dx:.28,dy:-.2,m:[.1,-.3]}]]},
 {k:"02 · Tjock is",cap:["Isen är i genomsnitt över två kilometer tjock.","På vissa ställen är den nästan fem kilometer."],
  bild:[{n:"iskant",k:[1.6,.4,.5,1.1,.5,.5],m:[1.35,.45,.5,1.05,.5,.5]},{n:"karna",vid:.96,k:[1.05,.45,.5,1.25,.5,.55],m:[1.02,.45,.5,1.15,.5,.5]}],
  lag:[["tal",{vid:.3,till:.93,t:"2",e:"kilometer",u:"i genomsnitt",x:.94,y:.24,my:.56}],["staplar",{vid:1.15,rader:[["Tjockaste isen",4.8,"nästan 5 km"],["Sveriges högsta berg",2.1,"2,1 km"]],y:.16,my:.42}],["pek",{n:"karna",vid:1.35,p:[.7,.7],t:"en borr som hämtar upp gammal is",dx:-.2,dy:-.12,m:[-.25,-.3]}]]},
 {k:"03 · Jordens kallaste",cap:["Den lägsta temperaturen som någonsin har mätts på jorden, ungefär minus 89 grader, mättes i Antarktis."],
  bild:[{n:"vostok",k:[1.05,.5,.45,1.35,.4,.5],m:[1.05,.4,.5,1.25,.35,.5]}],fx:["storm"],rita:(t,h)=>frost(t,h),lag:[["tal",{vid:.34,fran:0,mal:-89,e:"grader",u:"på forskningsstationen Vostok 1983",x:.94,y:.24,my:.56,dur:2.6}]]},
 {k:"04 · Djuren",cap:["Pingviner bor där, och många andra djur lever i havet runt omkring.","Men inga isbjörnar. De bor i Arktis, längst upp."],
  bild:[{n:"pingvin",k:[1.6,.7,.4,1.05,.5,.5],m:[1.3,.7,.45,1.02,.68,.5]},{n:"sal",vid:.45,k:[1.1,.5,.5,1.45,.62,.5],m:[1.05,.52,.5,1.2,.6,.5]},{n:"koloni",mork:.24,vid:.98,k:[1.5,.5,.6,1.05,.5,.5],m:[1.3,.5,.55,1.05,.5,.5]}],fx:["sno"],
  lag:[["pek",{n:"sal",vid:.6,till:.95,p:[.7,.52],t:"leopardsäl",dx:.16,dy:-.24,m:[-.05,.28]}],["tal",{vid:1.12,t:"0 isbjörnar",u:"bara pingviner så långt man ser",x:.94,y:.24,my:.55,s:.75}]]},
 {k:"05 · Ingen bor där",cap:["Det finns inga människor som bor där hela livet, bara forskare som stannar i några månader eller ett år."],
  bild:[{n:"pol",k:[1.05,.5,.5,1.35,.4,.6],m:[1.05,.4,.5,1.25,.38,.55]},{n:"sken",vid:.52,k:[1.1,.4,.5,1.3,.55,.45],m:[1.05,.45,.5,1.2,.6,.5]}],rita:(t,h)=>norrsken(t,h),
  lag:[["pek",{n:"pol",vid:.2,till:.5,p:[.23,.76],t:"forskare",dx:-.04,dy:-.3,m:[.0,-.3]}],["pek",{n:"sken",vid:.62,p:[.5,.36],t:"sydsken över Sydpolen",dx:.26,dy:-.1,m:[-.05,-.24]}]]},
 {k:"06 · Fred och forskning",cap:["Länder har kommit överens om att Antarktis ska användas för fred och forskning."],
  bild:[{n:"halo",k:[2.1,.52,.72,1.05,.5,.5],m:[1.7,.55,.7,1.05,.55,.5]}],fx:["sno"],lag:[["pek",{vid:.15,till:.55,p:[.44,.75],t:"flaggor från olika länder",dx:-.1,dy:-.22,m:[0,-.3]}],["tal",{vid:.58,t:"1959",u:"skrevs avtalet under",x:.94,y:.24,my:.57}]]}
 ]});
/* frosten kryper in från kanterna */
function frost(t,h){const k=h.sm((t-h.T(.25))/4),Y=h.yta();if(k<=0)return;const R=h.FX.srand(4);for(let i=0;i<46;i++){const e=i%4,q=R(),d=R()*.1*k,X=e<2?q*Y.w:(e===2?d*Y.w:Y.w*(1-d)),Z=e===0?d*Y.h:e===1?Y.h*(1-d*.6):q*Y.h;h.FX.glow(X,Z,h.s*(.05+R()*.13)*k,`rgba(215,240,255,${.34*k})`,1);}}
/* sydskenet böljar i fotot */
function norrsken(t,h){const P=h.P;if(!P||P.n!=="sken"||h.lugn)return;for(let i=0;i<16;i++){const f=i/15,u=.05+f*.6,v=.06+f*.55,a=.5+.5*Math.sin(t*1.3-i*.7);h.FX.glow(P.X(u),P.Y(v)+Math.sin(t*.8+i*.5)*h.s*.012,h.s*.11,`rgba(110,255,160,${.17*a})`);}}
})();
