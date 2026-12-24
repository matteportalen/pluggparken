/* Vasa: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/vasa/ (ElevenLabs, Malin), manus i manus/vasa-manus.txt. */
(function(){
window.MPVasaFilm=MPFotoFilm.gor({ljud:"vasa",prefix:"vasa-",farg:"#ffcf6b",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",mat:"vagor",titel:"Vasa",under:"Skeppet som sjönk direkt · ca 1,5 minut",slutText:"En olycka blev till en skatt för hela världen. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{1:"Foto: Jules Verne Times Two · CC BY-SA 4.0 · Wikimedia Commons",5:"Pressfoto 14 maj 1961 · Public domain · Wikimedia Commons",sida:"Foto: Richard Mortel · CC BY 2.0 · Wikimedia Commons",kanon:"Foto: Andy Eick · CC BY 2.0 · Wikimedia Commons",farg:"Foto: Anneli Karlsson / Vasamuseet (modell) · CC BY 4.0 · Wikimedia Commons",snitt:"Foto: Murat Özsoy 1958 (modell) · CC BY-SA 4.0 · Wikimedia Commons",hall:"Foto: Hugh Llewelyn · CC BY-SA 2.0 · Wikimedia Commons",modell:"Foto: Hugh Llewelyn (modell) · CC BY-SA 2.0 · Wikimedia Commons",morker:"Foto: bynyalcin (på museet, ljusat) · CC BY 3.0 · Wikimedia Commons",huvuden:"Foto: Vasamuseet, 24 april 1961 · Public domain · Wikimedia Commons",1961:"Pressfoto 1961 · CC0 · Wikimedia Commons",labb:"Foto: Vasamuseet, 1961 · CC0 · Wikimedia Commons","for":"Foto: JavierKohen · CC BY-SA 3.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Hon skulle bli kungens mäktigaste skepp. Men hon hann bara segla i ungefär 20 minuter. Det här är berättelsen om Vasa."],
  bild:[{n:"sida",k:[1.7,.8,.35,1.04,.5,.5],m:[1.4,.85,.4,1.02,.6,.5]}],fx:["damm"],lag:[["titel",{vid:.66,t:"Vasa",u:"Skeppet som sjönk direkt"}]]},
 {k:"01 · Kungens skepp",cap:["Kung Gustav II Adolf ville ha ett skepp som skrämde alla fiender. Vasa fick 64 kanoner.","Och hon pryddes med hundratals träskulpturer, målade i starka färger."],
  bild:[{n:"kanon",k:[1.5,.75,.3,1.05,.5,.45],m:[1.25,.6,.4,1.02,.42,.5]},{n:"farg",vid:.96,k:[1.9,.78,.35,1.05,.6,.5],m:[1.6,.8,.35,1.02,.75,.5]}],fx:["damm"],
  lag:[["tal",{vid:.55,till:.92,fran:0,mal:64,e:"kanoner",x:.94,y:.24,my:.55,dur:1}],["pek",{n:"farg",vid:1.4,p:[.8,.36],t:"så här färgglad var hon",dx:-.42,dy:-.12,m:[-.2,.32]}]]},
 {k:"02 · Något var fel",cap:["Men något var fel. Skeppet var för smalt, och för tungt högt upp.","30 män fick springa fram och tillbaka över däcket, för att testa. Skeppet gungade så kraftigt att de fick sluta."],
  bild:[{n:"snitt",k:[1.05,.45,.5,1.3,.42,.45],m:[1.02,.42,.5,1.15,.42,.45]},{n:"hall",vid:.97,luta:.07,k:[1.05,.5,.6,1.15,.5,.6],m:[1.05,.45,.55,1.1,.5,.55]}],
  lag:[["pek",{n:"snitt",vid:.45,till:.94,p:[.14,.26],t:"tunga kanoner högt upp",dx:.3,dy:-.14,m:[.12,-.2]}],["matt",{n:"snitt",vid:.3,till:.94,a:[.17,.53],b:[.74,.53],t:"för smalt",sida:-1}],["tal",{vid:1.05,till:1.95,fran:0,mal:30,e:"män",u:"sprang från sida till sida",x:.94,y:.24,my:.55,dur:1}]]},
 {k:"03 · Den 10 augusti 1628",cap:["Ändå gav hon sig av, den 10 augusti 1628. Massor av människor stod och såg på.","Så kom en vindpust. Skeppet lutade, och vatten forsade in genom de öppna kanonluckorna. Hon sjönk, mitt framför alla."],
  bild:[{n:"modell",k:[1.6,.65,.45,1.2,.55,.68],m:[1.3,.6,.45,1.02,.6,.5]},{n:"modell",vid:.985,luta:.34,k:[1.2,.55,.68,1.1,.55,.6],m:[1.02,.6,.5,1.02,.6,.5]}],rita:(t,h)=>vatten(t,h),
  lag:[["tal",{vid:.25,till:.93,t:"1628",u:"den 10 augusti",x:.05,v:1,y:.24,my:.55}]]},
 {k:"04 · På botten",cap:["Där låg hon på botten i 333 år. I de flesta hav hade skeppsmask ätit upp träet. Men den trivs inte i Östersjön."],
  bild:[{n:"morker",k:[1.02,.5,.3,1.25,.5,.6],m:[1.05,.5,.3,1.2,.55,.5]}],fx:["bubblor","plankton","stralar"],rita:(t,h)=>djup(h),lag:[["tal",{vid:.08,fran:0,mal:333,e:"år",u:"i mörkret på Stockholms ström",x:.94,y:.24,my:.55,dur:2.2}]]},
 {k:"05 · Upp igen",cap:["År 1961 lyftes Vasa upp till ytan igen. Hela skeppet, nästan i ett stycke.","Sedan sprutades träet med ett slags vax i 17 år, för att det inte skulle spricka."],
  bild:[{n:"huvuden",k:[1.02,.4,.45,1.25,.35,.45],m:[1.02,.4,.5,1.15,.4,.5]},{n:"1961",vid:.52,k:[1.5,.5,.5,1.08,.5,.5],m:[1.3,.5,.55,1.06,.48,.5]},{n:"labb",vid:.98,k:[1.45,.45,.55,1.08,.5,.45],m:[1.3,.6,.5,1.08,.45,.5]}],
  lag:[["pek",{n:"huvuden",vid:.12,till:.5,p:[.2,.42],t:"skulpturer sticker upp först",dx:.2,dy:.22,m:[.15,.3]}],["tal",{vid:.55,till:.95,t:"1961",u:"efter 333 år",x:.94,y:.24,my:.55}],["tal",{vid:1.3,fran:0,mal:17,e:"år",u:"med vaxdusch",x:.94,y:.24,my:.57,dur:1}]]},
 {k:"06 · I dag",cap:["I dag står hon i ett eget museum i Stockholm. Nästan allt du ser där är äkta, 98 procent av skeppet."],
  bild:[{n:"for",k:[1.5,.55,.35,1.02,.5,.5],m:[1.25,.5,.4,1.02,.6,.5]}],fx:["damm"],lag:[["tal",{vid:.55,fran:0,mal:98,e:"procent",u:"är äkta",x:.94,y:.24,my:.55}]]}
 ]});
/* vattnet stiger framför skeppet när det kantrar */
function vatten(t,h){const k=h.sm((t-h.T(1.38))/(h.T(1.98)-h.T(1.38)));if(k<=0)return;const x=h.x,Y=h.yta(),y0=Y.h*(1.02-k*.86);x.save();const g=x.createLinearGradient(0,y0,0,h.H);g.addColorStop(0,"rgba(40,92,120,.72)");g.addColorStop(.35,"rgba(14,44,70,.88)");g.addColorStop(1,"rgba(3,10,22,.97)");x.fillStyle=g;x.beginPath();x.moveTo(0,h.H);for(let i=0;i<=40;i++){const X=i/40*h.W,w=h.lugn?0:1;x.lineTo(X,y0+w*(Math.sin(i*.55+t*2.1)*h.s*.012+Math.sin(i*.23-t*1.4)*h.s*.02));}x.lineTo(h.W,h.H);x.fill();x.restore();h.PF.bubblor(t,k*.9);}
function djup(h){const x=h.x;x.save();x.globalCompositeOperation="multiply";x.fillStyle="#6fb6cc";x.fillRect(0,0,h.W,h.H);x.restore();}
})();
