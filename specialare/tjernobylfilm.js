/* Tjernobyl: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/tjernobyl/ (ElevenLabs, Malin), manus i manus/tjernobyl-manus.txt. */
(function(){
window.MPTjernobylFilm=MPFotoFilm.gor({ljud:"tjernobyl",prefix:"tjernobyl-",farg:"#ffd86b",
 meta:{mat:"klockor",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Tjernobyl",under:"Olyckan som förändrade Europa · ca 2 minuter",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Tjernobyl lärde världen mycket om säkerhet. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{oppet:"Bild: Adam Jones · CC BY-SA 2.0 · Wikimedia Commons",verk:"Bild: Cs szabo · CC BY-SA 3.0 · Wikimedia Commons",stad:"Bild: Omar David Sandoval Sida · CC BY-SA 4.0 · Wikimedia Commons",kontroll:"Bild: IAEA Imagebank · CC BY-SA 2.0 · Wikimedia Commons",kvall:"Bild: IAEA Imagebank · CC BY-SA 2.0 · Wikimedia Commons",karta:"Bild: NASA Blue Marble (beskuren och omräknad) · Public domain · Wikimedia Commons",forsmark:"Bild: Dennis140 · Public domain · Wikimedia Commons",infart:"Bild: Holger Ellgaard · CC BY-SA 4.0 · Wikimedia Commons",hus:"Bild: Omar David Sandoval Sida · CC BY-SA 4.0 · Wikimedia Commons",lund:"Bild: Tiia Monto · CC BY-SA 3.0 · Wikimedia Commons",betong:"Bild: Firef7y · CC BY-SA 3.0 · Wikimedia Commons",bygge:"Bild: Tiia Monto · CC BY-SA 3.0 · Wikimedia Commons",valv:"Bild: Eamonn Butler · CC BY 2.0 · Wikimedia Commons",hastar:"Bild: Xopc · CC BY-SA 2.5 · Wikimedia Commons",matare:"Bild: ArticCynda · CC BY-SA 4.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["En olycka som förändrade Europa. Det här är berättelsen om Tjernobyl."],
  bild:[{n:"oppet",k:[1.5,.75,.4,1.05,.5,.45],m:[1.2,.8,.45,1.02,.7,.5]}],lag:[["titel",{vid:.55,t:"Tjernobyl",u:"26 april 1986"}]]},
 {k:"01 · Kraftverket",cap:["Vid staden Tjernobyl, i dagens Ukraina, fanns ett stort kärnkraftverk med fyra reaktorer. Det drevs av Sovjetunionen.","Den närmaste staden, Pripjat, byggdes för kraftverkets arbetare och deras familjer."],
  bild:[{n:"verk",k:[1.05,.5,.5,1.6,.62,.48],m:[1.05,.45,.5,1.3,.7,.48]},{n:"stad",vid:.985,k:[1.6,.6,.6,1.05,.5,.5],m:[1.4,.6,.55,1.02,.45,.5]}],
  lag:[["pek",{n:"verk",vid:.45,till:.96,p:[.69,.52],t:"reaktor 4",dx:-.2,dy:-.2,m:[-.2,-.24]}],["pek",{n:"stad",vid:1.3,p:[.47,.36],t:"Pripjat, i dag övervuxen av skog",dx:.2,dy:-.16,m:[0,-.24]}]]},
 {k:"02 · Natten",cap:["Natten till den 26 april 1986 gick något fel under ett test i reaktor 4.","Det blev två explosioner och en stor brand."],
  bild:[{n:"kontroll",mork:.2,k:[1.05,.5,.5,1.4,.35,.55],m:[1.02,.6,.5,1.25,.4,.5]},{n:"kvall",vid:.97,mork:.4,k:[1.05,.5,.5,1.3,.5,.6],m:[1.02,.5,.5,1.2,.5,.55]}],rita:brand,
  lag:[["pek",{n:"kontroll",vid:.12,till:.5,p:[.44,.62],t:"så såg kontrollrummen ut (reaktor 3)",dx:.3,dy:-.14,m:[.1,-.3]}],["tal",{vid:.54,till:.95,t:"01.23",u:"på natten, den 26 april",x:.94,y:.24,my:.57,s:.9}],["pek",{n:"kvall",vid:1.3,p:[.62,.6],t:"reaktor 4, fotad många år senare",dx:.16,dy:-.24,m:[-.05,.2]}]]},
 {k:"03 · Molnet",cap:["Radioaktiva ämnen släpptes ut. Molnet spreds med vinden över stora delar av Europa."],
  bild:[{n:"karta",mork:.1,k:[1.7,.66,.66,1.03,.5,.57],m:[1.5,.7,.6,1.02,.52,.5]}],rita:(t,h)=>moln(t,h)},
 {k:"04 · Sverige märkte det",cap:["Två dagar senare larmade mätare på kärnkraftverket Forsmark i Sverige.","Först trodde man att läckan fanns på det egna kraftverket. Då förstod man att något hade hänt, innan Sovjetunionen berättade det."],
  bild:[{n:"forsmark",k:[1.05,.5,.4,1.35,.55,.38],m:[1.02,.55,.5,1.2,.58,.42]},{n:"infart",vid:.97,k:[1.05,.5,.45,1.35,.42,.4],m:[1.02,.55,.5,1.25,.45,.45]}],
  lag:[["tal",{vid:.25,till:.94,t:"2 dagar",u:"efter olyckan",x:.05,v:1,y:.24,my:.57,s:.85}],["tal",{vid:1.25,till:1.9,fran:0,mal:1200,e:"km",u:"mellan Tjernobyl och Forsmark",v:1,x:.05,y:.24,my:.57,s:.85}]]},
 {k:"05 · Pripjat tömdes",cap:["Staden Pripjat tömdes på invånare, ungefär 50 000 människor. Över tusen bussar körde dem därifrån.","Totalt flyttades hundratusentals människor."],
  bild:[{n:"hus",k:[1.4,.5,.6,1.05,.5,.5],m:[1.2,.5,.55,1.02,.5,.5]},{n:"lund",vid:.98,k:[1.02,.5,.4,1.25,.5,.35],m:[1.02,.5,.5,1.12,.48,.45]}],
  lag:[["tal",{vid:.28,till:.95,fran:0,mal:50000,e:"människor",u:"fick lämna sina hem",x:.94,y:.22,my:.55,s:.85}],["pek",{n:"lund",vid:1.15,p:[.52,.34],t:"pariserhjulet i den tomma staden",dx:.4,dy:-.06,m:[0,.4]}]]},
 {k:"06 · Skyddet",cap:["Reaktorn täcktes först med betong. Sedan 2016 flyttades ett jättelikt stålvalv över den, över hundra meter högt."],
  bild:[{n:"betong",k:[1.4,.4,.45,1.05,.5,.5],m:[1.25,.4,.45,1.02,.45,.5]},{n:"bygge",vid:.36,k:[1.3,.5,.45,1.05,.5,.5],m:[1.15,.5,.5,1.02,.5,.5]},{n:"valv",vid:.62,k:[1.2,.4,.45,1.02,.5,.5],m:[1.1,.3,.5,1.02,.32,.5]}],
  lag:[["pek",{n:"betong",vid:.08,till:.34,p:[.32,.42],t:"skyddet av betong och stål",dx:.2,dy:-.2,m:[.15,-.3]}],["pek",{n:"bygge",vid:.42,till:.6,p:[.36,.4],t:"valvet byggs, 2013",dx:-.16,dy:-.16,m:[.1,-.24]}],["matt",{n:"valv",vid:.72,a:[.15,.2],b:[.15,.7],t:"108 meter",sida:-1}]]},
 {k:"07 · Naturen",cap:["I zonen runt kraftverket bor nästan inga människor. Där lever nu vargar, rådjur och vildhästar.","Men ämnen finns kvar i marken, så området är fortfarande avspärrat."],
  bild:[{n:"hastar",k:[1.05,.5,.5,1.4,.5,.55],m:[1.02,.42,.5,1.15,.6,.5]},{n:"matare",vid:.98,k:[1.05,.5,.5,1.18,.4,.6],m:[1.05,.4,.5,1.2,.36,.6]}],
  lag:[["pek",{n:"hastar",vid:.5,till:.95,p:[.5,.5],t:"vildhästar i zonen",dx:.2,dy:-.26,m:[.1,-.34]}],["pek",{n:"matare",vid:1.2,p:[.35,.85],t:"en mätare visar strålningen i trädet",dx:.3,dy:-.44,m:[.1,-.5]}]]}
 ]});
/* kartan: lon −12…48, lat 42…68 (Mercator). Molnet är förenklat efter vindarna 26 april–början av maj 1986. */
const merc=b=>Math.log(Math.tan(Math.PI/4+b*Math.PI/360)),PK=(lo,la)=>[(lo+12)/60,(merc(68)-merc(la))/(merc(68)-merc(42))],TJ=[30.1,51.4];
const VIND=[[[TJ,[27,53.6],[23.5,56.5],[19.5,59.6],[16,61.6],[13,63.5]],.12,.55],[[TJ,[28,50.2],[23,49.6],[17,49],[12,48.4],[8,47.4]],.36,.8],[[TJ,[29.5,48.5],[26.5,46],[23.5,43.8]],.5,.86],[[TJ,[33,52.8],[37,53.5]],.25,.6],[[[12,48.4],[6,49.5],[1,52],[-3,54.5]],.68,.98]];
const STAD=[["Forsmark",18.2,60.4,.46],["Tyskland",10,51,.72],["Storbritannien",-2,53.2,.93],["Rumänien",25,45.8,.76]];
function moln(t,h){const P=h.P;if(!P||P.n!=="karta")return;const pt=q=>{const[u,v]=PK(q[0],q[1]);return[P.X(u),P.Y(v)];},s=h.s,sz=Math.max(12,s*.026),Y0=h.yta().h;
 VIND.forEach(([A,a,b],j)=>{const C=h.FX.curve(A.map(pt),9),k=h.lugn?1:Math.min(1,Math.max(0,(t-h.T(a))/(h.T(b)-h.T(a)))),n=Math.floor(C.length*k);for(let i=0;i<n;i+=2){const f=i/C.length,d=Math.sin(i*2.1+j*3+(h.lugn?0:t*.5))*s*.02;h.FX.glow(C[i][0]+d,C[i][1]+Math.cos(i*1.7+j)*s*.018,s*(.045+.075*f),`rgba(255,196,84,${.3*(1-f*.45)})`);}});
 const lapp=(n,lo,la,v,g)=>{const al=h.sm((t-h.T(v))/.6);if(al<=0)return;const[X,Y]=pt([lo,la]);if(X<26||X>h.W-26||Y>Y0*(h.port?.98:.8)||Y<h.H*.1)return;h.FX.glow(X,Y,s*.02,`rgba(255,250,225,${al})`);h.etikett(n,X,Y+s*g,al,sz,1);};
 lapp("Tjernobyl",TJ[0],TJ[1],.02,.045);STAD.forEach(q=>lapp(q[0],q[1],q[2],q[3],-.04));}
function brand(t,h){const P=h.P;if(!P||P.n!=="kvall")return;const X=P.X(.6),Y=P.Y(.6),s=h.s,f=h.lugn?1:.86+.09*Math.sin(t*5)+.05*Math.sin(t*11.3),al=h.sm((t-h.T(1.12))/1.2);h.FX.glow(X,Y,s*.3,`rgba(255,110,40,${.34*al*f})`);h.FX.glow(X,Y,s*.11,`rgba(255,190,110,${.42*al*f})`);}
})();
