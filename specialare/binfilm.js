/* Bin och honung: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/bin/ (ElevenLabs, Tommy), manus i manus/bin-manus.txt. */
(function(){
window.MPBinFilm=MPFotoFilm.gor({ljud:"bin",prefix:"bin-",farg:"#ffd04d",
 meta:{mat:"tradgarden",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Bin och honung",under:"Små bin, stort jobb · ca 1 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Små bin gör stora saker för oss alla. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{flyg:"Bild: Bernd Thaller · CC BY 2.0 · Wikimedia Commons",svarm:"Bild: Waugsberg · CC BY-SA 3.0 · Wikimedia Commons",kupa:"Bild: U.S. Geological Survey · Public domain · Wikimedia Commons",drottning:"Bild: Levi Asay · CC BY-SA 3.0 · Wikimedia Commons",ljus:"Bild: Rajatyadavjaora · CC BY-SA 4.0 · Wikimedia Commons",falt:"Bild: Akbor777 · CC BY 4.0 · Wikimedia Commons",honung:"Bild: Dalibor Titera · CC BY 4.0 · Wikimedia Commons",lavendel:"Bild: Paul van de Velde · CC BY 2.0 · Wikimedia Commons",pollen:"Bild: Jasper Shide · CC0 · Wikimedia Commons",solhatt:"Bild: Mythtikant · Public domain · Wikimedia Commons",maskros:"Bild: Mr. Lvíčátko · CC BY 4.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Ett litet bi gör ett stort jobb. Det här är berättelsen om bin och honung."],
  bild:[{n:"flyg",k:[2.3,.72,.52,1.05,.55,.5],m:[1.7,.72,.52,1.05,.66,.5]}],fx:["damm"],lag:[["titel",{vid:.42,t:"Bin och honung",u:"Små bin, stort jobb"}]]},
 {k:"01 · Ett stort samhälle",cap:["I en bikupa kan det bo 20 000 till 60 000 bin.","De jobbar tillsammans som en enda stor familj."],
  bild:[{n:"svarm",k:[1.6,.7,.4,1.05,.55,.5],m:[1.4,.7,.4,1.05,.6,.5]},{n:"kupa",vid:.96,k:[1.05,.5,.5,1.5,.45,.5],m:[1.02,.45,.5,1.35,.45,.5]}],
  lag:[["tal",{vid:.35,till:.94,fran:20000,mal:60000,e:"bin",u:"i en enda kupa",x:.94,y:.26,my:.53}]]},
 {k:"02 · En drottning",cap:["I varje kupa finns en drottning som lägger ägg, ibland över tusen om dagen."],
  bild:[{n:"drottning",k:[1.02,.5,.5,2.1,.47,.38],m:[1.02,.5,.5,1.8,.47,.38]}],
  lag:[["pek",{vid:.24,p:[.472,.39],t:"drottningen",dx:-.26,dy:-.12,m:[-.18,-.24]}],["tal",{vid:.55,fran:0,mal:1000,e:"ägg",u:"och ibland fler, varje dag",x:.94,y:.26,my:.56}]]},
 {k:"03 · Dansen",cap:["När ett bi hittar blommor dansar det inne i kupan.","Dansens riktning och längd visar de andra var maten finns."],
  bild:[{n:"ljus",mork:.5,k:[1.05,.5,.5,1.3,.52,.5],m:[1.02,.5,.5,1.25,.52,.5]},{n:"falt",vid:.97,k:[1.7,.3,.6,1.08,.5,.45],m:[1.02,.45,.5,1,.585,.5]}],rita:(t,h)=>dans(t,h),
  lag:[["pek",{n:"falt",vid:1.45,p:[.42,.66],t:"kuporna",dx:-.2,dy:-.3,m:[.04,.24]}],["pek",{n:"falt",vid:1.6,p:[.75,.56],t:"blommorna",dx:.05,dy:-.2,m:[-.02,-.25]}]]},
 {k:"04 · Honung",cap:["Bina gör honung av nektar från blommor.","Ett enda bi gör bara ungefär en tolftedels tesked under hela sitt liv."],
  bild:[{n:"honung",k:[1.05,.5,.5,1.6,.25,.7],m:[1.05,.4,.5,1.5,.25,.65]},{n:"lavendel",vid:.97,k:[1.7,.27,.4,1.05,.5,.5],m:[1.6,.27,.4,1.1,.35,.45]}],fx:["damm"],rita:(t,h)=>sked(t,h),
  lag:[["pek",{n:"honung",vid:.3,till:.94,p:[.23,.75],t:"en cell som inte är stängd än",dx:.34,dy:-.14,m:[.2,-.24]}],["tal",{vid:1.3,t:"1/12",e:"tesked",u:"under hela livet",x:.94,y:.26,my:.55}]]},
 {k:"05 · Bina hjälper oss",cap:["Bin för över pollen mellan blommor. Utan dem skulle många frukter och grönsaker inte bli till."],
  bild:[{n:"pollen",k:[1.05,.5,.5,1.8,.72,.55],m:[1.02,.55,.5,1.5,.72,.52]}],fx:["damm"],
  lag:[["pek",{vid:.22,p:[.79,.58],t:"en boll av pollen på benet",dx:-.12,dy:-.3,m:[-.2,.3]}]]},
 {k:"06 · Hjälp bina",cap:["Du kan hjälpa bin genom att plantera blommor och inte klippa gräsmattan så ofta."],
  bild:[{n:"solhatt",k:[1.05,.5,.35,1.3,.5,.3],m:[1.02,.5,.5,1.12,.5,.45]},{n:"maskros",vid:.55,k:[1.5,.5,.5,1.1,.5,.5],m:[1.35,.5,.5,1.05,.5,.5]}],
  lag:[["pek",{n:"solhatt",vid:.2,till:.52,p:[.52,.2],t:"plantera blommor",dx:.34,dy:.1,m:[.1,.5]}],["pek",{n:"maskros",vid:.68,p:[.72,.5],t:"låt maskrosen stå kvar",dx:.2,dy:-.24,m:[-.05,-.34]}]]}
 ]});
/* dansen: biet går i en åtta med ett rakt streck i mitten, som i en riktig vaggdans */
function dans(t,h){const P=h.P;if(!P)return;
 if(P.n==="ljus"){const cx=h.W*(h.port?.5:.6),cy=h.yta().h*(h.port?.5:.42),R=h.s*.17,L=R*1.5,N=[];
  const v=u=>{u=((u%1)+1)%1;const s=u<.5?1:-1,w=(u%.5)*2;if(w<.4)return[0,-L/2+L*w/.4,1];const a=(w-.4)/.6*Math.PI;return[s*R*.95*Math.sin(a),Math.cos(a)*L/2,0];};
  const al=h.sm((t-.8)/1);for(let i=0;i<=80;i++){const q=v(i/80);N.push([cx+q[0],cy-q[1]]);}
  const x=h.x;x.save();x.globalAlpha=al*.9;x.strokeStyle="#fff2c0";x.lineWidth=3.5;x.shadowColor="#000";x.shadowBlur=8;x.setLineDash([9,9]);x.beginPath();N.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke();x.restore();
  const k=h.lugn?.1:t*.22;for(let i=0;i<12;i++){const q=v(k-i*.012),w=q[2]&&!h.lugn?Math.sin(t*26-i)*h.s*.012:0;h.FX.glow(cx+q[0]+w,cy-q[1],h.s*(.075-i*.004),`rgba(255,215,90,${al*(1-i/13)*.8})`);}}
 else{const q=t-h.T(1.15);if(q<=0)return;const A=[[.42,.66],[.52,.5],[.64,.48],[.75,.56]].map(p=>[P.X(p[0]),P.Y(p[1])]);h.FX.trace(h.FX.curve(A,12),h.lugn?1:h.sm(q/1.6),"#ffd04d",2.5);}}
/* en sked som fylls till en tolftedel */
function sked(t,h){const P=h.P;if(!P||P.n!=="lavendel")return;const q=h.sm((t-h.T(1.25))/.8);if(q<=0)return;const x=h.x,s=h.s,cx=h.W*(h.port?.5:.6),cy=h.yta().h*(h.port?.62:.62),a=s*.13,b=s*.08;x.save();x.globalAlpha=q;x.shadowColor="rgba(0,0,0,.7)";x.shadowBlur=14;x.fillStyle="#dfe6ee";x.beginPath();x.ellipse(cx,cy,a*1.14,b*1.18,0,0,7);x.fill();x.beginPath();x.roundRect?x.roundRect(cx+a,cy-s*.012,s*.34,s*.024,s*.012):x.rect(cx+a,cy-s*.012,s*.34,s*.024);x.fill();x.shadowBlur=0;x.fillStyle="#8e9aab";x.beginPath();x.ellipse(cx,cy,a,b,0,0,7);x.fill();
 const k=h.sm((t-h.T(1.4))/1.2);x.fillStyle="#f6a81c";x.beginPath();x.ellipse(cx-a*.05,cy+b*.1,a*.3*k,b*.3*k,0,0,7);x.fill();x.fillStyle="rgba(255,240,190,.9)";x.beginPath();x.ellipse(cx-a*.13,cy,a*.07*k,b*.06*k,0,0,7);x.fill();x.restore();}
})();
