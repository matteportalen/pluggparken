/* Vikingarna: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/vikingar/ (ElevenLabs, Malin), manus i manus/vikingar-manus.txt. */
(function(){
window.MPVikingFilm=MPFotoFilm.gor({ljud:"vikingar",prefix:"vikingar-",farg:"#ffc76b",
 meta:{mat:"vagor",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Vikingarna",under:"Längre än någon trodde · ca 1,5 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Vikingarna var både bönder, handlare och äventyrare. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{oseberg:"Bild: Petter Ulleland · CC BY-SA 4.0 · Wikimedia Commons",smed:"Bild: Holger Ellgaard · CC BY-SA 4.0 · Wikimedia Commons",skinn:"Bild: Holger Ellgaard · CC BY-SA 4.0 · Wikimedia Commons",skepp:"Bild: Colgill · CC BY-SA 4.0 · Wikimedia Commons",segel:"Bild: Odd Roar Aalborg · CC BY-SA 4.0 · Wikimedia Commons",aror:"Bild: Wolfmann · CC BY-SA 4.0 · Wikimedia Commons",karta:"Bild: NASA Blue Marble (beskuren och omräknad) · Public domain · Wikimedia Commons",hus:"Bild: Michel Rathwell · CC BY 2.0 · Wikimedia Commons",hjalm:"Bild: Bjoertvedt · CC BY-SA 4.0 · Wikimedia Commons",opera:"Bild: Gösta Florman · Public domain · Wikimedia Commons",runa:"Bild: Berig · CC BY 2.5 · Wikimedia Commons",runa2:"Bild: David Haskiya · CC BY-SA 4.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["De seglade över hav och floder i smala skepp, och de nådde längre än någon trodde. Det här är berättelsen om vikingarna."],
  bild:[{n:"oseberg",k:[2.1,.78,.2,1.05,.5,.5],m:[1.6,.8,.35,1.03,.72,.5]}],fx:["damm"],lag:[["titel",{vid:.66,t:"Vikingarna",u:"Längre än någon trodde"}]]},
 {k:"01 · För tusen år sedan",cap:["Vikingatiden varade från ungefär år 800 till 1050. Det är för ungefär tusen år sedan.","Då fanns det inga bilar, inga tåg och inga flygplan. Man tog sig fram till fots, till häst eller med skepp."],
  bild:[{n:"smed",k:[1.1,.6,.5,1.45,.75,.42],m:[1.05,.55,.5,1.3,.6,.45]},{n:"skinn",vid:.97,k:[1.5,.55,.45,1.05,.5,.5],m:[1.3,.5,.45,1.02,.45,.5]}],fx:["glod"],
  lag:[["tal",{vid:.18,till:.62,t:"800–1050",u:"vikingatiden",x:.94,y:.24,my:.55,s:.85}],["pek",{n:"smed",vid:.66,till:.94,p:[.6,.62],t:"blåsbälgar",dx:.24,dy:-.1,m:[-.2,-.12]}],["pek",{n:"skinn",vid:1.2,p:[.18,.3],t:"så kunde kläderna se ut",dx:.18,dy:.3,m:[.1,.4]}]]},
 {k:"02 · Långskeppen",cap:["Vikingarna seglade i långskepp, smala och snabba skepp som var byggda av trä.","De hade ett stort segel och rader av åror, och de kunde gå både på havet och högt upp i floder."],
  bild:[{n:"skepp",k:[1.6,.48,.6,1.02,.5,.55],m:[1.3,.48,.55,1.02,.48,.5]},{n:"segel",vid:.98,k:[1.5,.45,.55,1.05,.5,.52],m:[1.15,.45,.55,1.02,.48,.5]},{n:"aror",vid:1.4,k:[1.5,.75,.4,1.05,.5,.5],m:[1.3,.8,.5,1.02,.6,.5]}],
  lag:[["pek",{n:"skepp",vid:.4,till:.95,p:[.36,.62],t:"tunna plankor av trä",dx:-.2,dy:-.22,m:[-.1,-.3]}],["pek",{n:"segel",vid:1.12,till:1.38,p:[.45,.55],t:"seglet",dx:.3,dy:-.2,m:[.26,-.14]}],["pek",{n:"aror",vid:1.52,p:[.4,.67],t:"åror",dx:-.02,dy:.2,m:[.14,.26]}]]},
 {k:"03 · Österut och västerut",cap:["Svenska vikingar reste mest österut, mot dagens Ryssland och Ukraina, ofta längs stora floder.","Danska och norska vikingar reste i stället västerut, till England, Irland, Island och Grönland."],
  bild:[{n:"karta",k:[1.7,.72,.35,2.1,.8,.5],m:[1.02,.78,.5,1.12,.82,.5]},{n:"karta",vid:.985,k:[2,.6,.35,1.35,.42,.35],m:[1,.47,.5,1,.33,.5]}],rita:(t,h)=>resor(t,h,0)},
 {k:"04 · Leif Eriksson",cap:["Leif Eriksson seglade ännu längre västerut, och han nådde Nordamerika omkring år 1000.","Det var nästan 500 år innan Columbus kom dit."],
  bild:[{n:"karta",k:[1.7,.35,.35,1.5,.16,.42],m:[1.05,.34,.5,1.05,.17,.5]},{n:"hus",vid:.96,k:[1.05,.5,.5,1.35,.48,.45],m:[1.02,.5,.5,1.25,.48,.48]}],rita:(t,h)=>resor(t,h,1),
  lag:[["pek",{n:"hus",vid:1.12,p:[.47,.36],t:"så här kan husen ha sett ut, på Newfoundland",dx:-.16,dy:-.12,m:[0,-.2]}],["tal",{vid:1.4,fran:0,mal:500,e:"år",u:"före Columbus",x:.94,y:.24,my:.57,dur:1.2}]]},
 {k:"05 · Inga horn",cap:["Och hjälmarna då? Vikingarna hade inga horn på hjälmarna.","Det är något som kom från teaterkläder på 1800-talet, långt efter vikingatiden."],
  bild:[{n:"hjalm",k:[1.25,.5,.36,1.02,.5,.3],m:[1.15,.5,.5,1.02,.5,.5]},{n:"opera",vid:.97,k:[1.05,.45,.3,1.25,.42,.2],m:[1.05,.45,.45,1.3,.42,.3]}],
  lag:[["pek",{n:"hjalm",vid:.35,till:.95,p:[.5,.2],t:"en äkta vikingahjälm, utan horn",dx:.24,dy:-.02,m:[0,.6]}],["pek",{n:"opera",vid:1.25,p:[.42,.12],t:"operakläder från 1890-talet",dx:.3,dy:.08,m:[.15,.44]}]]},
 {k:"06 · Runstenar",cap:["Vi vet mycket om vikingarna tack vare runstenar, stenar med ristade tecken som berättar om människor som levde då.","Bara i Sverige finns det tusentals runstenar, och många står kvar än i dag."],
  bild:[{n:"runa",k:[1.05,.45,.6,1.7,.4,.68],m:[1.02,.45,.5,1.6,.42,.58]},{n:"runa2",vid:.985,k:[1.5,.5,.5,1.05,.5,.5],m:[1.35,.5,.5,1.05,.48,.5]}],fx:["damm"],
  lag:[["pek",{n:"runa",vid:.4,till:.96,p:[.28,.6],t:"runorna ristades i en slinga",dx:.36,dy:-.24,m:[.14,-.34]}],["tal",{vid:1.3,t:"Tusentals",u:"runstenar bara i Sverige",x:.94,y:.24,my:.57,s:.8}]]}
 ]});
/* kartan: lon −65…50, lat 34…68 (Mercator) */
const merc=b=>Math.log(Math.tan(Math.PI/4+b*Math.PI/360)),PK=(lo,la)=>[(lo+65)/115,(merc(68)-merc(la))/(merc(68)-merc(34))];
const VAG=[[[[17.6,59.3],[22,59.4],[28,59.9],[31.5,60],[31.3,58.5],[31.5,55.2],[30.5,50.5],[34.5,47.5],[31,45.5],[29,41.1]],.12,.8,"#ffc76b"],[[[31.5,60],[36,59.6],[40,57.6],[45,56],[49,55]],.4,.85,"#ffc76b"],
 [[[10,56],[6,55.5],[2,54.5],[-.5,53.8]],1.1,1.35,"#8fd8ff"],[[[5,60.3],[-1,60.3],[-4.5,58.8],[-6.3,55.5],[-6.2,53.4]],1.18,1.5,"#8fd8ff"],[[[5,60.4],[-3,61.5],[-7,62],[-14,63.5],[-21.5,64]],1.35,1.75,"#8fd8ff"],[[[-22,64.1],[-30,63],[-40,59.8],[-46,60.8]],1.6,1.95,"#8fd8ff"]];
const ORT=[["Birka",17.6,59.3,.1,0],["Novgorod",31.3,58.5,.35,0],["Kiev",30.5,50.5,.55,0],["Konstantinopel",29,41.1,.78,0],["England",-1,53,1.33,1],["Irland",-7.6,53.2,1.48,1],["Island",-19,65,1.72,1],["Grönland",-45.5,61.6,1.88,1]];
function resor(t,h,leif){const P=h.P;if(!P||P.n!=="karta")return;const pt=q=>{const[u,v]=PK(q[0],q[1]);return[P.X(u),P.Y(v)];},sz=Math.max(12,h.s*.026);
 const dra=(A,a,b,c)=>{const k=h.lugn?1:Math.min(1,Math.max(0,(t-h.T(a))/(h.T(b)-h.T(a))));if(k>0)h.FX.trace(h.FX.curve(A.map(pt),10),k,c,2.6);},ort=(n,lo,la,v)=>{const al=h.sm((t-h.T(v))/.6);if(al<=0)return;const[X,Y]=pt([lo,la]);if(X<34||X>h.W-34||Y>h.yta().h)return;h.FX.glow(X,Y,h.s*.022,`rgba(255,240,200,${al})`);h.etikett(n,X,Y-h.s*.04,al,sz,1);};
 if(leif){dra([[-46,60.8],[-52,62],[-58,60],[-59,56],[-55.6,51.6]],.18,.75,"#8fd8ff");ort("Grönland",-45.5,61.6,.08);ort("Newfoundland",-55.6,51.6,.7);return;}
 const v=t>h.T(.985);VAG.forEach(q=>{if((q[1]>=1)===v)dra(...q);});ORT.forEach(o=>{if((o[4]===1)===v)ort(o[0],o[1],o[2],o[3]);});if(v)ort("Norge",7,60.8,1.05);}
})();
