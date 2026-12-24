/* Pyramiderna: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/pyramiderna/ (ElevenLabs, Malin), manus i manus/pyramiderna-manus.txt. */
(function(){
window.MPPyramidFilm=MPFotoFilm.gor({ljud:"pyramiderna",prefix:"pyramid-",farg:"#ffd27a",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",mat:"pyramid",titel:"Pyramiderna",under:"Byggda för hand · ca 1,5 minut",slutText:"Tänk vad människor kan bygga tillsammans. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{natt:"Foto: Waelfouda · CC BY-SA 4.0 · Wikimedia Commons",hel:"Foto: Douwe C. van der Zee · CC BY-SA 4.0 · Wikimedia Commons",block:"Foto: Olaf Tausch · CC BY 3.0 · Wikimedia Commons",slade:"Avritad målning ur Djehutihoteps grav (J. G. Wilkinson) · Public domain · Wikimedia Commons",malning:"Foto: Djehouty (målning i en grav i Giza) · CC BY-SA 4.0 · Wikimedia Commons",manniskor:"Foto: Institute for the Study of the Ancient World · CC BY 2.0 · Wikimedia Commons",kista:"Foto: W. H. Goodyear m.fl. (kungens kammare) · fritt foto · Wikimedia Commons",ovan:"Satellitbild: Sentinel Hub / Airbus · CC BY 2.0 · Wikimedia Commons",yta:"Foto: Djehouty (Chefrenpyramiden) · CC BY-SA 4.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Den byggdes för hand, av över 2 miljoner stenblock. Och den står kvar, efter 4 500 år. Det här är den stora pyramiden i Giza."],
  bild:[{n:"natt",k:[2.1,.78,.42,1.04,.5,.5],m:[1.7,.8,.45,1.05,.62,.5]}],fx:["damm","stjarnor"],lag:[["titel",{vid:.64,t:"Pyramiderna",u:"Byggda för hand"}]]},
 {k:"01 · Högst i världen",cap:["Den heter Cheopspyramiden. När den byggdes fanns det fortfarande mammutar på jorden.","I nästan 4 000 år var den världens högsta byggnad, 146 meter hög."],
  bild:[{n:"hel",hel:1,k:[1.7,.5,.3,1.02,.5,.5],m:[1.45,.5,.4,1.02,.5,.5]}],fx:["damm"],
  lag:[["matt",{vid:1.35,a:[.49,.83],b:[.49,.06],t:"146 meter från början",sida:-1}]]},
 {k:"02 · Tunga block",cap:["Titta hur stora blocken är. Många av dem väger mer än en bil.","De drogs på slädar. En gammal målning visar hur man hällde vatten på sanden framför släden. Då gled den mycket lättare."],
  bild:[{n:"block",k:[2.1,.42,.7,1.1,.5,.5],m:[1.6,.42,.7,1.05,.45,.5]},{n:"slade",vid:.97,hel:1,k:[1.05,.55,.5,2.3,.35,.6],m:[1.05,.5,.5,2.1,.32,.6]}],
  lag:[["pek",{n:"block",vid:.3,till:.94,p:[.54,.53],t:"människor",dx:.3,dy:-.22,m:[.2,.1]}],["pek",{n:"slade",vid:1.5,p:[.335,.65],t:"häller vatten",dx:.24,dy:.16,m:[.14,.26]}]]},
 {k:"03 · Vilka byggde?",cap:["Vilka byggde den? Inte slavar, som många tror. Forskare har hittat arbetarnas egen by, med bagerier, och gravar där de begravdes med respekt."],
  bild:[{n:"malning",k:[1.06,.5,.45,1.5,.35,.5],m:[1.05,.35,.5,1.4,.4,.5]}],fx:["damm"],lag:[["pek",{vid:.12,till:.6,p:[.42,.52],t:"arbetare, målade i en grav i Giza",dx:.2,dy:-.26,m:[.0,-.3]}]]},
 {k:"04 · Kungens kammare",cap:["Pyramiden var en grav åt kungen, farao Cheops. Man trodde att han skulle leva vidare efter döden.","Längst in finns ett rum med en tom stenkista. Vart kungen tog vägen vet ingen."],
  bild:[{n:"manniskor",k:[1.05,.45,.5,2.3,.39,.33],m:[1.05,.45,.5,2,.39,.33]},{n:"kista",vid:.96,k:[1.1,.5,.55,1.4,.5,.6],m:[1.02,.5,.55,1.2,.5,.6]}],fx:["damm"],rita:(t,h)=>fackla(t,h),
  lag:[["pek",{n:"manniskor",vid:.4,till:.94,p:[.39,.34],t:"ingången",dx:.24,dy:-.1,m:[.12,-.2]}],["pek",{n:"kista",vid:1.3,p:[.5,.7],t:"kungens kista",dx:.3,dy:-.3,m:[.1,.28]}]]},
 {k:"05 · Rakt mot norr",cap:["Sidorna pekar nästan exakt mot norr, söder, öster och väster. Utan kompass! Troligen använde de stjärnorna eller solen."],
  bild:[{n:"ovan",k:[1.3,.5,.4,2.3,.555,.215],m:[1.4,.5,.4,2.2,.555,.25]}],rita:(t,h)=>kompass(t,h)},
 {k:"06 · Vit och glänsande",cap:["Från början var pyramiden täckt av slät, vit sten, som glänste i solen. Den togs senare och användes till hus i Kairo."],
  bild:[{n:"yta",k:[1.05,.5,.5,1.8,.5,.36],m:[1.02,.48,.5,1.6,.49,.4]}],rita:(t,h)=>glans(t,h),lag:[["pek",{vid:.42,p:[.5,.29],t:"lite slät sten sitter kvar på grannpyramiden",dx:.3,dy:-.1,m:[0,.42]}]]}
 ]});
function fackla(t,h){const P=h.P;if(!P||P.n!=="kista")return;const a=h.sm((t-h.T(1))/1.2)*(h.lugn?.3:.26+.05*Math.sin(t*7)+.04*Math.sin(t*11.3));const x=h.x;x.save();x.globalCompositeOperation="multiply";x.fillStyle="#d79a5c";x.fillRect(0,0,h.W,h.H);x.restore();h.FX.glow(P.X(.3),P.Y(.5),h.s*.7,`rgba(255,170,80,${a})`);}
/* väderstreck runt den stora pyramiden, norr är uppåt i satellitbilden */
function kompass(t,h){const P=h.P;if(!P)return;const q=t-h.T(.18),X=P.X(.55),Y=P.Y(.235),r=(P.X(.62)-P.X(.55))*1.02,x=h.x;[["N",0,-1],["S",0,1],["Ö",1,0],["V",-1,0]].forEach(([n,a,b],i)=>{const k=h.lugn?1:h.sm((q-i*.55)/.8);if(q<i*.55)return;x.save();x.globalAlpha=k;x.strokeStyle="#ffd27a";x.lineWidth=2.5;x.shadowColor="#000";x.shadowBlur=8;x.beginPath();x.moveTo(X+a*r*.82,Y+b*r*.82);x.lineTo(X+a*r*(.82+.25*k),Y+b*r*(.82+.25*k));x.stroke();x.restore();h.etikett(n,X+a*r*1.22,Y+b*r*1.22,k,Math.max(15,h.s*.035),1);});}
function glans(t,h){const P=h.P;if(!P)return;const a=h.sm((t-.8)/1)*(1-h.sm((t-h.T(.4))/1));if(a<=0)return;const x=h.x;x.save();x.beginPath();x.moveTo(P.X(.482),P.Y(.234));x.lineTo(P.X(.838),P.Y(.752));x.lineTo(P.X(.168),P.Y(.752));x.closePath();x.clip();x.globalAlpha=a*.74;x.fillStyle="#fbf3e2";x.fillRect(0,0,h.W,h.H);const sx=P.X(.15)+((h.lugn?.5:(t*.32)%1.2))*(P.X(.75)-P.X(.15)),g=x.createLinearGradient(sx-h.s*.16,0,sx+h.s*.16,h.s*.1);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,1)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,h.W,h.H);x.restore();h.FX.glow(P.X(.484),P.Y(.24),h.s*.07,`rgba(255,250,225,${a*.8})`);}
})();
