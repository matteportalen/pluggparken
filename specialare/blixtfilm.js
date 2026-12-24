/* Åska och blixt: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/blixt/ (ElevenLabs, Tommy), manus i manus/blixt-manus.txt. */
(function(){
window.MPBlixtFilm=MPFotoFilm.gor({ljud:"blixt",prefix:"blixt-",farg:"#c9b6ff",
 meta:{mat:"slott",hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Åska och blixt",under:"Varmare än solens yta · ca 1 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Nästa gång det åskar vet du vad som händer. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{fyr:"Bild: Maxime Raynal · CC BY 2.0 · Wikimedia Commons",rymd:"Bild: NASA · Public domain · Wikimedia Commons",stad:"Bild: Postdlf · CC BY-SA 3.0 · Wikimedia Commons",mellan:"Bild: André Karwath · CC BY-SA 2.5 · Wikimedia Commons",slag:"Bild: Mathias Krumbholz · CC BY-SA 3.0 · Wikimedia Commons",gren:"Bild: Friedrich Haag · CC BY-SA 4.0 · Wikimedia Commons",mane:"Bild: Kevin Burkett · CC BY-SA 2.0 · Wikimedia Commons",falt:"Bild: Bob Hyatt, NWS · Public domain · Wikimedia Commons",langt:"Bild: smial · FAL · Wikimedia Commons",stam:"Bild: AnRo0002 · CC0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Det blixtrar, och en stund senare mullrar det. Det här är berättelsen om åska och blixt."],
  bild:[{n:"fyr",k:[1.7,.2,.55,1.03,.5,.5],m:[1.25,.2,.5,1.02,.32,.5]}],fx:["regn"],rita:(t,h)=>blink(t,h,[.8]),lag:[["titel",{vid:.6,t:"Åska och blixt",u:"Varmare än solens yta"}]]},
 {k:"01 · Åskmolnet",cap:["Inne i stora moln gnuggas isbitar och vattendroppar mot varandra. Då bildas elektricitet."],
  bild:[{n:"rymd",k:[1.03,.5,.5,1.35,.45,.5],m:[1.02,.35,.5,1.12,.45,.5]}],rita:laddning,
  lag:[["pek",{n:"rymd",vid:.06,till:.4,p:[.42,.42],t:"ett åskmoln från rymden",dx:.2,dy:-.2,m:[.1,-.3]}]]},
 {k:"02 · Blixten",cap:["När elektriciteten blir för stor hoppar den som en gnista, en blixt.","Den kan gå mellan moln eller ner till marken."],
  bild:[{n:"stad",k:[1.02,.45,.45,1.35,.32,.3],m:[1.02,.4,.5,1.25,.35,.4]},{n:"mellan",vid:.98,k:[1.05,.45,.4,1.25,.35,.32],m:[1.05,.35,.4,1.15,.38,.4]},{n:"slag",vid:1.55,k:[1.15,.45,.5,1.4,.42,.55],m:[1.1,.42,.5,1.3,.42,.55]}],rita:(t,h)=>blink(t,h,[.62,1.6]),
  lag:[["pek",{n:"mellan",vid:1.08,till:1.5,p:[.36,.33],t:"mellan molnen",dx:.24,dy:-.16,m:[.12,-.24]}],["pek",{n:"slag",vid:1.62,p:[.41,.7],t:"ner till marken",dx:.24,dy:-.12,m:[.2,-.3]}]]},
 {k:"03 · Varmare än solen",cap:["Luften runt en blixt blir ungefär 30 000 grader varm. Det är flera gånger varmare än solens yta."],
  bild:[{n:"gren",k:[1.05,.45,.4,1.6,.32,.3],m:[1.02,.35,.5,1.4,.35,.4]}],
  lag:[["tal",{vid:.12,till:.56,fran:0,mal:30000,e:"grader",x:.94,y:.27,my:.5}],["staplar",{vid:.6,rader:[["En blixt",30000,"ungefär 30 000 grader"],["Solens yta",5500,"ungefär 5 500 grader"],["Flytande lava",1200,"ungefär 1 200 grader"]],y:.2,my:.3}]]},
 {k:"04 · Åskan",cap:["Luften blir så het att den utvidgas explosionsartat. Det ger ett högt dån, åskan."],
  bild:[{n:"mane",k:[1.6,.48,.6,1.05,.5,.5],m:[1.4,.48,.6,1.03,.48,.5]}],rita:dan},
 {k:"05 · Räkna avståndet",cap:["Ljuset är snabbare än ljudet. Räkna sekunderna mellan blixt och dån.","Tre sekunder är ungefär en kilometer."],
  bild:[{n:"falt",k:[1.25,.66,.6,1.03,.5,.55],m:[1.2,.72,.55,1.05,.68,.5]}],rita:rakna},
 {k:"06 · Var säker",cap:["Gå inomhus när det åskar. Stå inte under ensamma höga träd."],
  bild:[{n:"langt",k:[1.05,.55,.7,1.5,.75,.8],m:[1.05,.7,.55,1.4,.72,.72]},{n:"stam",vid:.45,k:[1.25,.48,.5,1.05,.5,.42],m:[1.2,.45,.6,1.02,.45,.5]}],
  lag:[["pek",{n:"langt",vid:.06,till:.43,p:[.9,.86],t:"inomhus är du säker",dx:-.14,dy:-.24,m:[-.2,-.3]}],["pek",{n:"stam",vid:.52,p:[.44,.4],t:"en bok som träffades av blixten",dx:.3,dy:-.14,m:[.24,-.3]}]]}
 ]});
/* ett mjukt ljussken när blixten slår: ett enda per tillfälle, aldrig flimmer */
function blink(t,h,V){if(h.lugn)return;V.forEach(v=>{const q=t-h.T(v);if(q>0&&q<.9){h.x.fillStyle=`rgba(226,220,255,${.34*Math.exp(-q*5)})`;h.x.fillRect(0,0,h.W,h.H);}});}
/* laddningarna i molnet: plus högst upp, minus längst ner */
function laddning(t,h){const P=h.P,x=h.x;if(!P||P.n!=="rymd")return;const R=h.FX.srand(12),s=h.s;for(let i=0;i<26;i++){const plus=i%2===0,a=R(),b=R(),u=plus?.2+a*.5:.2+a*.5,v=plus?.39+b*.09:.6+b*.08,al=h.sm((t-h.T(.52+R()*.25))/.5);if(al<=0)continue;const m=h.lugn?0:Math.sin(t*2+i)*s*.006,X=P.X(u)+m,Y=P.Y(v)+m*.6,r=s*.017;h.FX.glow(X,Y,r*2.2,plus?`rgba(255,140,110,${.6*al})`:`rgba(110,160,255,${.75*al})`);x.save();x.globalAlpha=al;x.fillStyle=plus?"#d8472f":"#2f5fe0";x.beginPath();x.arc(X,Y,r,0,Math.PI*2);x.fill();x.strokeStyle="#fff";x.lineWidth=Math.max(1.6,r*.22);x.beginPath();x.moveTo(X-r*.5,Y);x.lineTo(X+r*.5,Y);if(plus){x.moveTo(X,Y-r*.5);x.lineTo(X,Y+r*.5);}x.stroke();x.restore();}}
/* ljudvågorna ut från blixten */
function dan(t,h){const P=h.P,x=h.x;if(!P)return;const X=P.X(.5),Y=P.Y(.68),s=h.s,t0=h.T(.3),D=2.6;blink(t,h,[.3]);x.save();for(let i=0;i<12;i++){const q=(t-t0-i*.55)/D;if(q<=0||q>=1)continue;x.globalAlpha=h.lugn?.4:(1-q)*.75;x.strokeStyle="#e4dcff";x.lineWidth=2+5*(1-q);x.beginPath();x.arc(X,Y,s*(.08+.72*q),0,Math.PI*2);x.stroke();}x.restore();
 const al=h.sm((t-h.T(.62))/.6),sz=h.port?h.W*.17:h.s*.15;if(al>0){x.save();x.globalAlpha=al;x.textAlign="center";x.fillStyle="#fff";x.shadowColor="rgba(20,8,50,.9)";x.shadowBlur=26;x.font=h.FX.serif(700,sz);const d=h.lugn?0:Math.sin(t*38)*2.4*Math.exp(-(t-h.T(.62))*1.2);x.fillText("BRAK!",h.W*(h.port?.5:.74)+d,h.H*(h.port?.28:.3));x.restore();}}
/* räkna sekunderna: ljudet går från nedslaget mot den som tittar */
function rakna(t,h){const P=h.P,x=h.x;if(!P)return;const X=P.X(.745),Y=P.Y(.73),s=h.s;blink(t,h,[.18]);const EX=h.W*(h.port?.2:.3),EY=h.yta().h*(h.port?.86:.66),t0=h.T(.42),q=(t-t0)/3,k=Math.min(1,Math.max(0,q)),a0=h.sm((t-h.T(.3))/.6);if(a0<=0)return;
 x.save();x.globalAlpha=a0*.9;x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;x.setLineDash([3,8]);x.beginPath();x.moveTo(X,Y);x.lineTo(EX,EY);x.stroke();x.restore();
 h.FX.glow(EX,EY,s*.03,`rgba(201,182,255,${a0})`);h.etikett("du",EX,EY+s*.05,a0,Math.max(13,s*.028),1);
 if(q>0){const px=X+(EX-X)*k,py=Y+(EY-Y)*k;if(k<1){x.save();x.strokeStyle="#e4dcff";for(let i=0;i<3;i++){x.globalAlpha=.9-.28*i;x.lineWidth=3.4-i;const v=Math.atan2(EY-Y,EX-X);x.beginPath();x.arc(px-Math.cos(v)*i*s*.026,py-Math.sin(v)*i*s*.026,s*.045,v-.7,v+.7);x.stroke();}x.restore();}
  const n=Math.min(3,Math.floor(q*3)+1),f=h.lugn?0:Math.exp(-((q*3)%1)*4)*(q<1?1:0),sz=(h.port?h.W*.3:s*.24)*(1+f*.12);x.save();x.textAlign="center";x.fillStyle="#fff";x.shadowColor="rgba(10,6,40,.9)";x.shadowBlur=24;x.font=h.FX.serif(700,sz);const TX=h.W*(h.port?.3:.5),TY=h.H*(h.port?.27:.33);x.fillText(String(n),TX,TY);x.restore();h.etikett(n===1?"sekund":"sekunder",TX,TY+s*.055,1,Math.max(13,s*.028));}
 const al=h.sm((t-h.T(1.35))/.6);if(al>0)h.etikett("ungefär 1 kilometer",(X+EX)/2,(Y+EY)/2+s*.05,al,Math.max(14,s*.034),1);}
})();
