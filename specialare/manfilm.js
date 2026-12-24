/* Månen: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/manen/ (ElevenLabs, Tommy), manus i manus/manen-manus.txt.
   Faserna är fotot av fullmånen med en skugga som räknas ut, och baksidan är månklotet i klot.js. */
(function(){
window.MPManFilm=MPFotoFilm.gor({ljud:"manen",prefix:"manen-",farg:"#ffe3a0",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Månen",under:"Vår granne i rymden · ca 1,5 minut",slutRubrik:"Tack för att du har följt med",slutText:"Titta efter månen i kväll. Filmen bygger på riktiga foton, de flesta från NASA.",igen:"↻ Se filmen igen"},
 KR:{1:"Foto: Gregory H. Revera · CC BY-SA 3.0 · Wikimedia Commons","2b":"Bild: Pablo Carlos Budassi · CC BY-SA 4.0 · Wikimedia Commons",3:"Foto: Charlie Duke, NASA (Apollo 16, 1972) · Public domain",4:"Foto: NASA (övning på jorden) · Public domain",5:"Foto: NASA (Apollo 11) · Public domain",7:"Foto: NASA · Public domain · Wikimedia Commons",klot:"Månkarta: Solar System Scope · CC BY 4.0"},
 scener:[
 {k:"Inledning",cap:["Den har lyst över dinosaurier, vikingar och dig. Det här är månen."],bild:[{n:"1",k:[2.6,.42,.55,1.02,.5,.44],m:[1.9,.45,.55,.98,.5,.5]}],fx:["stjarnor"],lag:[["titel",{vid:.55,t:"Månen",u:"Vår granne i rymden",y:.6}]]},
 {k:"01 · Långt bort",cap:["Den ser nära ut, men det är den inte. När månen är som längst bort, får alla de andra planeterna plats mellan oss och den.","Det är ungefär 384 000 kilometer dit. Astronauterna åkte i 3 dygn."],
  bild:[{n:"2b",hel:1,k:[1.35,.2,.5,1.02,.5,.5],m:[1.9,.25,.5,1.12,.5,.5]}],fx:["stjarnor"],lag:[["tal",{vid:1.05,fran:0,mal:384000,e:"km",u:"så långt är det till månen",x:.94,y:.2,my:.56,s:.8}]]},
 {k:"02 · Där uppe",cap:["I juli 1969 landade Apollo 11. Neil Armstrong och Buzz Aldrin blev de första människorna på månen.","Där väger allt bara en sjättedel. Väger du 30 kilo hemma, känns det som 5."],
  bild:[{n:"3",k:[1.02,.4,.35,1.45,.55,.4],m:[1,.4,.4,1.25,.55,.4]},{n:"4",vid:1,k:[1.18,.5,.45,1.35,.55,.52],m:[1.12,.5,.5,1.3,.6,.52]}],
  lag:[["pek",{n:"3",vid:.5,till:.97,p:[.63,.3],t:"Apollo 16, tre år senare",dx:.2,dy:-.06,m:[-.05,.3]}],["staplar",{vid:1.38,rader:[["På jorden",30,"30 kg"],["På månen",5,"som 5 kg"]],y:.2,my:.5}]]},
 {k:"03 · Fotspåret",cap:["Här är ett av deras fotspår. Det ligger troligen kvar än i dag. På månen finns ingen vind och inget regn som suddar ut det."],bild:[{n:"5",k:[1.02,.5,.5,1.6,.58,.58],m:[1,.55,.5,1.35,.58,.55]}],fx:["damm"]},
 {k:"04 · Månens faser",cap:["Månen lyser inte själv. Det är solen som lyser på den. Ibland ser vi hela den upplysta sidan, ibland bara en skärva."],bild:[],kalla:"1",fx:["stjarnor"],rita:(t,h)=>fas(t,h)},
 {k:"05 · Baksidan",cap:["Vi ser alltid samma sida av månen. Baksidan såg ingen, förrän en rymdsond fotograferade den, år 1959."],bild:[],kalla:"klot",fx:["stjarnor"],rita:(t,h)=>baksida(t,h),lag:[["tal",{vid:.8,t:"1959",u:"första bilden av baksidan",x:.95,y:.24,my:.615,s:.62}]]},
 {k:"06 · Hemma",cap:["Och så här ser vi ut därifrån. På den lilla blå bollen finns alla länder, alla hav, och alla du känner."],bild:[{n:"7",k:[1.16,.5,.4,2.5,.49,.22],m:[1.16,.5,.4,2.1,.49,.24]}],fx:["stjarnor"],lag:[["pek",{vid:.32,p:[.52,.2],t:"alla du känner",dx:.24,dy:-.02,m:[.05,.3]}]]}
 ]});
function mittR(h){return h.port?[h.W/2,h.H*.3,Math.min(h.W*.4,h.H*.24)]:[h.W*.56,h.H*.4,h.H*.31];}
function fas(t,h){const im=h.L.img("1");if(!h.L.ok(im))return;const x=h.x,[X,Y,R]=mittR(h),k=h.lugn?.62:Math.min(1,Math.max(0,(t-1.5)/(h.T(.98)-1.5))),v=k*Math.PI*2,s=R/(im.naturalWidth*.4155);
 x.save();h.FX.glow(X,Y,R*1.7,`rgba(200,215,255,${.05+.2*(1-Math.cos(v+Math.PI))/2})`);x.beginPath();x.arc(X,Y,R,0,Math.PI*2);x.clip();x.drawImage(im,X-im.naturalWidth*.5*s,Y-im.naturalHeight*.507*s,im.naturalWidth*s,im.naturalHeight*s);
 /* v=0 fullmåne, π nymåne. Avtagande måne mörknar från höger, växande är mörk till vänster (som på norra halvklotet) */
 const av=v<Math.PI,sd=av?1:-1,xt=R*Math.cos(v)*sd,r=R*1.03;x.fillStyle="rgba(2,4,10,.95)";x.shadowColor="rgba(2,4,10,.95)";x.shadowBlur=R*.05;x.beginPath();
 for(let i=0;i<=40;i++){const q=-Math.PI/2+i/40*Math.PI;x.lineTo(X+sd*r*Math.cos(q),Y+r*Math.sin(q));}for(let i=40;i>=0;i--){const q=-Math.PI/2+i/40*Math.PI;x.lineTo(X+xt*1.03*Math.cos(q),Y+r*Math.sin(q));}x.fill();x.restore();
 const n=["Fullmåne","Avtagande måne","Halvmåne","Månskära","Nymåne","Månskära","Halvmåne","Växande måne","Fullmåne"][Math.round(k*8)];h.etikett(n,X,Y+R*1.2,h.sm((t-1.2)/.6),Math.max(14,h.s*.032),1);}
function baksida(t,h){const [X,Y,R]=mittR(h),a=h.T(.42),b=h.T(.8),k=h.sm((t-a)/(b-a));if(h.FX.sphere("manen",X,Y,R,h.lugn?(t>b?180:0):k*180,false))h.etikett(k<.5?"Sidan vi ser":"Baksidan",X,Y+R*1.2,h.sm((t-.8)/.6)*Math.min(1,Math.abs(k-.5)*6),Math.max(14,h.s*.032),1);}
})();
