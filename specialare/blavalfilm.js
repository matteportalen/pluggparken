/* Blåvalen: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/blaval/ (ElevenLabs, Tommy), manus i manus/blaval-manus.txt. */
(function(){
window.MPBlavalFilm=MPFotoFilm.gor({ljud:"blaval",prefix:"blaval-",farg:"#8fe3ff",
 meta:{mat:"havet",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Blåvalen",under:"Det tyngsta djuret som har funnits · ca 1,5 minut",slutRubrik:"Tack för att du har följt med",slutText:"Någonstans därute simmar den just nu. Filmen bygger på riktiga foton ur Wikimedia Commons.",igen:"↻ Se filmen igen"},
 KR:{"3b":"Foto: NOAA Fisheries (vridet och beskuret) · Public domain · Wikimedia Commons",1:"Foto: AWeith · CC BY-SA 4.0 · Wikimedia Commons",3:"Foto: NOAA Fisheries · Public domain · Wikimedia Commons",4:"Foto: James St. John · CC BY 2.0 · Wikimedia Commons",5:"Foto: Jamie Hall (krill) · Public domain · Wikimedia Commons",par:"Foto: National Marine Sanctuaries (NOAA) · Public domain · Wikimedia Commons",station:"Foto: Hannes Grobe (gammal valstation på Sydgeorgien) · CC BY 4.0 · Wikimedia Commons",6:"Foto: Fred Benko / NOAA · Public domain · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Det tyngsta djur som vi vet har funnits är ingen dinosaurie. Det lever nu, ute i havet. Det här är blåvalen."],
  bild:[{n:"6",k:[1.7,.5,.55,1.05,.5,.5],m:[1.35,.6,.5,1,.55,.5]}],fx:["regn"],lag:[["titel",{vid:.52,t:"Blåvalen",u:"Det tyngsta djuret som har funnits"}]]},
 {k:"01 · Jättestor",cap:["Den kan bli runt 30 meter lång. Tre bussar på rad, ungefär.","Och den kan väga 150 ton. Det är lika mycket som 25 elefanter."],
  bild:[{n:"3b",nm:"3",k:[1.0,.5,.44,1.12,.52,.46],m:[1.02,.5,.5,1.06,.5,.48]}],fx:["bubblor","stralar"],
  lag:[["matt",{vid:.12,till:1,a:[.14,.57],b:[.915,.57],am:[.33,.93],bm:[.82,.05],sida:-1,t:"30 meter",delar:3,del:"buss"}],["tal",{vid:1.12,fran:0,mal:150,e:"ton",u:"lika mycket som 25 elefanter",x:.94,y:.22,my:.52}]]},
 {k:"02 · Hjärtat",cap:["Hjärtat hos en stor blåval väger runt 180 kilo. När valen dyker kan det slå så lite som några få gånger i minuten."],
  bild:[{n:"3b",nm:"3",k:[1.7,.6,.46,2.3,.66,.46],m:[1.9,.66,.32,2.3,.68,.28]}],fx:["plankton"],rita:(t,h)=>hjarta(t,h),
  lag:[["tal",{vid:.14,mal:180,e:"kilo",u:"så mycket väger hjärtat",x:.94,y:.2,my:.53}]]},
 {k:"03 · Krill",cap:["Men vad äter en sådan jätte? Krill! Små kräftdjur, ungefär så långa som ditt lillfinger.","Valen öppnar gapet, sväljer ett helt stim, och silar sedan ut vattnet. En enda dag kan den äta flera ton."],
  bild:[{n:"5",k:[1.9,.5,.4,1.1,.55,.5],m:[1.5,.5,.4,1.05,.5,.5]}],fx:["plankton","bubblor"],lag:[["pek",{vid:.45,till:1,p:[.37,.42],t:"krill, 5–6 cm",dx:.2,dy:-.2,m:[.12,.22]}]]},
 {k:"04 · Skelettet",cap:["Titta på skelettet. De två långa bågarna är underkäken. Det är några av de största benen som finns hos något djur."],
  bild:[{n:"4",k:[1.55,.7,.3,1.02,.45,.5],m:[1.2,.7,.4,1,.32,.5]}],fx:["damm"],lag:[["pek",{vid:.32,p:[.22,.63],t:"underkäken",dx:-.02,dy:-.3,m:[.2,-.2]}],["pek",{vid:.4,p:[.42,.62],t:"underkäken",dx:.24,dy:-.12,m:[.1,.2]}]]},
 {k:"05 · Sången",cap:["Blåvalen sjunger också. Tonerna är så djupa att du knappt kan höra dem. Men en annan val kan höra dem många mil bort."],
  bild:[{n:"par",k:[1.05,.45,.55,1.2,.45,.5],m:[1.02,.42,.5,1.15,.45,.5]}],rita:(t,h)=>sang(t,h)},
 {k:"06 · Skyddad",cap:["För hundra år sedan jagades blåvalarna tills de nästan var slut. År 1966 förbjöds jakten, och nu blir de sakta fler."],
  bild:[{n:"station",k:[1.35,.4,.6,1.1,.5,.5],m:[1.15,.35,.5,1.02,.45,.5]},{n:"1",vid:.56,k:[1.4,.4,.6,1.05,.5,.5]}],lag:[["pek",{n:"station",vid:.12,till:.52,p:[.62,.45],t:"övergiven valstation",dx:.1,dy:-.2,m:[-.1,-.25]}],["tal",{vid:.58,t:"1966",u:"jakten förbjuds",x:.94,y:.3,my:.52}]]}
 ]});
/* hjärtslag: ett dunkande sken och ringar, sex slag i minuten är för långsamt att se på, så det slår var tredje sekund */
function hjarta(t,h){const P=h.P;if(!P)return;const X=P.X(h.port?.64:.66),Y=P.Y(h.port?.32:.44),q=(t%3),s=h.s;h.FX.glow(X,Y,s*(.1+.05*Math.exp(-q*4)),`rgba(255,90,90,${.35+.5*Math.exp(-q*3)})`);if(!h.lugn)for(let i=0;i<2;i++){const k=(q-i*.28)/1.6;if(k>0&&k<1)h.FX.ring(X,Y,s*(.05+k*.3),(1-k)*.7,"#ff8f8f",2);}}
function sang(t,h){const P=h.P;if(!P)return;const X=P.X(.48),Y=P.Y(.86),D=Math.hypot(h.W,h.H),al=h.sm((t-1)/2);for(let i=0;i<7;i++){const k=((h.lugn?.5:t*.07)+i/7)%1;h.FX.ring(X,Y,D*k*.9,al*(1-k)*.6,"#8fe3ff",1+3*(1-k));}}
})();
