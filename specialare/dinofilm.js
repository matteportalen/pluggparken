/* Dinosaurierna: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/dinosaurier/ (ElevenLabs, Tommy), manus i manus/dinosaurier-manus.txt. */
(function(){
window.MPDinoFilm=MPFotoFilm.gor({ljud:"dinosaurier",prefix:"dinosaurier-",farg:"#ffb45e",
 meta:{mat:"djungel",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Dinosaurierna",under:"Jordens jättar · ca 1,5 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Dinosaurierna är borta, men du kan se deras släktingar om du tittar på en fågel. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{skalle:"Bild: Josh Grenier · CC BY 2.0 · Wikimedia Commons",rex:"Bild: Erik Drost · CC BY 2.0 · Wikimedia Commons",spar:"Bild: Britoca · CC BY-SA 4.0 · Wikimedia Commons",lang:"Bild: Dosseman · CC BY-SA 4.0 · Wikimedia Commons",liten:"Bild: MatthiasKabel · CC BY 2.5 · Wikimedia Commons",agg:"Bild: Gary Todd · CC0 · Wikimedia Commons",bo:"Bild: Chepry (Andrzej Barabasz) · CC BY-SA 4.0 · Wikimedia Commons",karta:"Bild: NASA Blue Marble (beskuren och omräknad) · Public domain · Wikimedia Commons",4:"Illustration: Donald E. Davis / NASA · Public domain · Wikimedia Commons",urfagel:"Bild: Emily Willoughby · CC BY-SA 4.0 · Wikimedia Commons",kasuar:"Bild: Paul IJsendoorn · CC BY 2.0 · Wikimedia Commons",hona:"Bild: Tsaag Valren · CC BY-SA 4.0 · Wikimedia Commons",ben:"Bild: James St. John · CC BY 2.0 · Wikimedia Commons",grav:"Bild: UNED · CC BY 2.0 · Wikimedia Commons",hals:"Bild: Axel Mauruszat · fri med namn · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["De var jordens jättar i över hundra miljoner år. Det här är berättelsen om dinosaurierna."],
  bild:[{n:"skalle",k:[1.75,.3,.55,1.05,.45,.5],m:[1.5,.28,.55,1.02,.42,.5]}],fx:["damm"],lag:[["titel",{vid:.62,t:"Dinosaurierna",u:"Jordens jättar"}]]},
 {k:"01 · Mycket länge",cap:["Dinosaurierna levde på jorden i ungefär 165 miljoner år.","Människan har bara funnits i några hundratusen år. Dinosaurierna var här mycket, mycket längre."],
  bild:[{n:"rex",k:[1.05,.5,.45,1.45,.72,.4],m:[1.02,.6,.5,1.25,.75,.42]},{n:"spar",vid:.97,mork:.35,k:[1.4,.6,.55,1.05,.5,.5],m:[1.2,.65,.55,1.02,.55,.5]}],fx:["damm"],
  lag:[["tal",{vid:.3,till:.94,fran:0,mal:165,e:"miljoner år",u:"så länge levde dinosaurierna",x:.05,v:1,y:.24,my:.55,s:.9}],["pek",{n:"spar",vid:1.06,till:1.3,p:[.26,.63],t:"fotspår av en jättelik växtätare",dx:.16,dy:-.2,m:[.3,-.2]}],["staplar",{vid:1.34,rader:[["Dinosaurierna",165,"ca 165 miljoner år"],["Människan",.3,"ca 0,3 miljoner år"]],y:.2,my:.42}]]},
 {k:"02 · Alla storlekar",cap:["Dinosaurier fanns i alla storlekar. Vissa var stora som flera bussar efter varandra.","Andra var små som en kyckling, och sprang omkring mellan jättarnas ben."],
  bild:[{n:"lang",nm:"hals",k:[1.35,.3,.4,1.02,.5,.42],m:[1.5,.75,.2,1.02,.5,.55]},{n:"liten",vid:.98,k:[1.05,.5,.45,1.3,.35,.4],m:[1.02,.5,.5,1.12,.42,.5],hel:1}],
  lag:[["matt",{n:"lang",vid:.42,till:.95,a:[.08,.27],b:[.92,.27],t:"ungefär 26 meter",delar:2,del:"en buss"}],["pek",{n:"hals",vid:.45,till:.95,p:[.78,.06],t:"huvudet, 13 meter upp",dx:-.2,dy:.12,m:[-.3,.16]}],["pek",{n:"liten",vid:1.12,p:[.1,.15],t:"Compsognathus",dx:.2,dy:-.02,m:[.3,-.16]}],["tal",{vid:1.4,t:"1 meter",u:"från nos till svans",x:.94,y:.24,my:.57,s:.85}]]},
 {k:"03 · Ägg",cap:["Alla dinosaurier kläcktes ur ägg, precis som fåglar och krokodiler gör i dag.","Mammorna lade äggen i bon, och vissa kan ha vaktat dem tills ungarna kläcktes."],
  bild:[{n:"agg",k:[1.7,.42,.3,1.05,.5,.5],m:[1.3,.42,.4,1.02,.48,.5]},{n:"bo",vid:.98,k:[1.05,.5,.5,1.9,.78,.52],m:[1.02,.55,.5,1.6,.77,.5]}],
  lag:[["pek",{n:"agg",vid:.45,till:.95,p:[.57,.4],t:"riktiga ägg, förstenade",dx:.26,dy:-.18,m:[-.05,-.34]}],["pek",{n:"bo",vid:1.35,p:[.79,.46],t:"en unge på väg ut",dx:-.02,dy:-.3,m:[-.15,-.3]}],["pek",{n:"bo",vid:1.08,till:1.33,p:[.5,.17],t:"modell av ett bo",dx:.3,dy:-.02,m:[0,-.16]}]]},
 {k:"04 · Asteroiden",cap:["För ungefär 66 miljoner år sedan slog en jättelik asteroid ner vid dagens Mexiko.","Det blev mörkt och kallt, klimatet förändrades, och de flesta dinosaurier dog ut."],
  bild:[{n:"karta",k:[1.05,.5,.5,2.1,.55,.6],m:[1.02,.5,.5,1.8,.55,.6]},{n:"4",vid:.98,k:[1.45,.5,.6,1.05,.5,.45],m:[1.2,.5,.55,1.02,.5,.5]}],fx:["glod"],rita:nedslag,
  lag:[["tal",{vid:.12,till:.94,t:"66",e:"miljoner år",u:"sedan",x:.94,y:.24,my:.57,s:.85}],["pek",{n:"4",vid:1.2,p:[.5,.46],t:"en målning av hur det kan ha sett ut",dx:.1,dy:.2,m:[0,.28]}]]},
 {k:"05 · De finns kvar",cap:["Men några små dinosaurier överlevde, och de blev fåglar.","En höna är alltså en slags dinosaurie."],
  bild:[{n:"urfagel",k:[1.3,.5,.4,1.02,.5,.45],m:[1.2,.5,.45,1.02,.5,.5]},{n:"kasuar",vid:.6,k:[1.02,.55,.45,1.25,.7,.42],m:[1.02,.72,.5,1.15,.72,.45]},{n:"hona",vid:.99,k:[1.1,.4,.45,1.4,.3,.42],m:[1.02,.35,.5,1.25,.33,.45]}],
  lag:[["pek",{n:"urfagel",vid:.12,till:.57,p:[.42,.3],t:"urfågeln hade fjädrar",dx:.34,dy:-.1,m:[.12,-.24]}],["pek",{n:"kasuar",vid:.7,till:.97,p:[.72,.2],t:"kasuar, en fågel som lever i dag",dx:-.36,dy:.04,m:[0,.5]}]]},
 {k:"06 · Fossil",cap:["Allt det här vet vi tack vare fossil: ben och avtryck som har blivit till sten under miljoner år.","Forskare gräver fram dem och lär sig mer, år efter år."],
  bild:[{n:"ben",k:[1.8,.35,.25,1.05,.5,.42],m:[1.5,.4,.3,1.02,.4,.5]},{n:"grav",vid:.98,k:[1.7,.2,.35,1.03,.5,.5],m:[1.3,.22,.45,1.02,.3,.5]}],fx:["damm"],
  lag:[["pek",{n:"ben",vid:.35,till:.95,p:[.3,.22],t:"en rad ryggben, kvar i berget",dx:.3,dy:.2,m:[.15,.34]}],["pek",{n:"grav",vid:1.15,p:[.17,.31],t:"en forskare gräver",dx:.12,dy:-.2,m:[.2,-.2]}],["pek",{n:"grav",vid:1.45,p:[.62,.68],t:"en växtätare, 160 miljoner år gammal",dx:.1,dy:-.34,m:[.1,.3]}]]}
 ]});
/* kartan: lon −118…−66, lat 5…38 (Mercator). Kratern under Yucatán är ungefär 180 km bred. */
const merc=b=>Math.log(Math.tan(Math.PI/4+b*Math.PI/360)),PK=(lo,la)=>[(lo+118)/52,(merc(38)-merc(la))/(merc(38)-merc(5))];
function nedslag(t,h){const P=h.P,x=h.x;if(!P||P.n!=="karta")return;const[u,v]=PK(-89.5,21.3),X=P.X(u),Y=P.Y(v),t0=h.T(.5),q=t-t0,s=h.s;if(Y>h.yta().h)return;
 if(!h.lugn&&q<0&&q>-.9){const k=1+q/.9,a=X+(1-k)*s*.9,b=Y-(1-k)*s*.8;x.save();x.lineCap="round";const g=x.createLinearGradient(a+s*.22,b-s*.2,a,b);g.addColorStop(0,"rgba(255,170,90,0)");g.addColorStop(1,"rgba(255,236,200,.95)");x.strokeStyle=g;x.lineWidth=s*.014;x.beginPath();x.moveTo(a+s*.22,b-s*.2);x.lineTo(a,b);x.stroke();x.restore();h.FX.glow(a,b,s*.05,"rgba(255,230,180,.95)");}
 if(q<0)return;const R=(P.X(PK(-88.64,21.3)[0])-X);h.FX.glow(X,Y,s*(.1+.22*Math.exp(-q*1.6)),`rgba(255,190,110,${.45+.5*Math.exp(-q*1.6)})`);
 x.save();for(let i=0;i<3;i++){const k=(q-.25*i)/2.4;if(k<=0||k>=1||h.lugn)continue;x.globalAlpha=(1-k)*.8;x.strokeStyle="#ffd9a0";x.lineWidth=3*(1-k)+.6;x.beginPath();x.arc(X,Y,R+s*.5*k,0,Math.PI*2);x.stroke();}
 x.globalAlpha=h.sm(q/.8);x.strokeStyle="#ffb45e";x.lineWidth=2.5;x.setLineDash([6,5]);x.beginPath();x.arc(X,Y,R,0,Math.PI*2);x.stroke();x.restore();
 const al=h.sm((q-.7)/.6);h.etikett("kratern, 180 km bred",X,Y+R+s*.05,al,Math.max(12,s*.027),1);}
})();
