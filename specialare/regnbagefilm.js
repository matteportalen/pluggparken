/* Så blir en regnbåge: film av riktiga foton (omgjord dec 2026). Byggs med fotofilm.js. Röst: ../ljud/regnbage/ (ElevenLabs, Tommy), manus i manus/regnbage-manus.txt. */
(function(){
window.MPRegnbageFilm=MPFotoFilm.gor({ljud:"regnbage",prefix:"regnbage-",farg:"#ffe07a",
 meta:{hud:"PLUGGPARKEN · SPECIALARE · FILM",titel:"Så blir en regnbåge",under:"Ljus, regn och färger · ca 1 minut",igen:"↻ Se filmen igen",slutRubrik:"Tack för att du har följt med",slutText:"Nästa gång det regnar och solen skiner vet du var du ska titta. Filmen bygger på riktiga foton ur Wikimedia Commons."},
 KR:{dubbel:"Bild: Nicholas · CC BY 2.0 · Wikimedia Commons",hastar:"Bild: Barry Marsh · Public domain · Wikimedia Commons",droppar:"Bild: Till Krech · CC BY 2.0 · Wikimedia Commons",prisma:"Bild: Kelvinsong · CC0 · Wikimedia Commons",vag:"Bild: Calvin Chou · CC0 · Wikimedia Commons",halv:"Bild: Jim Evans · CC BY-SA 4.0 · Wikimedia Commons",hel:"Bild: Jakob Owens · CC0 · Wikimedia Commons",spegel:"Bild: XdTAGCLAN · CC BY 4.0 · Wikimedia Commons",flyg:"Bild: Steve Kaufman · CC BY-SA 3.0 · Wikimedia Commons"},
 scener:[
 {k:"Inledning",cap:["Sol och regn på samma gång, och plötsligt en båge i alla färger. Det här är berättelsen om regnbågen."],
  bild:[{n:"dubbel",k:[1.6,.5,.55,1.03,.5,.45],m:[1.4,.5,.55,1.02,.45,.5]}],lag:[["titel",{vid:.62,t:"Så blir en regnbåge",u:"Ljus, regn och färger"}]]},
 {k:"01 · Regn och sol",cap:["För en regnbåge behövs två saker samtidigt: regndroppar i luften och sol som lyser på dem."],
  bild:[{n:"hastar",k:[1.05,.5,.5,1.35,.35,.5],m:[1.02,.3,.5,1.15,.35,.5]}],
  lag:[["pek",{n:"hastar",vid:.42,p:[.32,.4],t:"regndroppar i luften",dx:-.24,dy:-.16,m:[0,-.34]}],["pek",{n:"hastar",vid:.68,p:[.47,.82],t:"solen lyser bakom fotografen",dx:.3,dy:-.3,m:[.1,-.24]}]]},
 {k:"02 · Droppen böjer ljuset",cap:["Solljuset går in i en regndroppe, böjs, studsar på insidan och går ut igen."],
  bild:[{n:"droppar",mork:.62,k:[1.2,.5,.5,1.7,.5,.45],m:[1.1,.5,.5,1.5,.5,.45]}],rita:droppe},
 {k:"03 · Färgerna skiljs åt",cap:["Varje färg böjs lite olika mycket. Därför delas det vita ljuset upp i röd, orange, gul, grön, blå och violett."],
  bild:[{n:"prisma",k:[1.05,.5,.5,1.3,.35,.42],m:[1.05,.4,.5,1.2,.32,.5]}],rita:farger,
  lag:[["pek",{n:"prisma",vid:.06,till:.42,p:[.76,.42],t:"vitt ljus in i glaset",dx:.06,dy:.22,m:[0,.3]}]]},
 {k:"04 · Solen i ryggen",cap:["För att se en regnbåge måste du ha solen bakom dig och regnet framför dig."],
  bild:[{n:"vag",k:[1.3,.47,.75,1.04,.5,.55],m:[1.25,.47,.7,1.05,.46,.5]}],rita:ryggen},
 {k:"05 · En hel cirkel",cap:["En regnbåge är egentligen en hel cirkel. Från marken ser vi bara den övre halvan.","Från ett flygplan kan man ibland se hela."],
  bild:[{n:"halv",k:[1.3,.5,.3,1.03,.5,.38],m:[1.2,.35,.4,1.02,.5,.45]},{n:"hel",nm:"flyg",vid:.98,k:[1.3,.5,.3,1.02,.5,.5],m:[1.3,.55,.45,1.02,.5,.6]}],
  lag:[["pek",{n:"flyg",vid:1.35,p:[.7,.93],t:"cirkeln fortsätter runt",dx:0,dy:-.2,m:[-.1,-.2]}]]},
 {k:"06 · Din egen regnbåge",cap:["Ingen ser exakt samma regnbåge som du. Din regnbåge beror på var just du står."],
  bild:[{n:"spegel",k:[1.05,.5,.5,1.3,.5,.55],m:[1.02,.55,.5,1.2,.45,.55]}],
  lag:[["pek",{n:"spegel",vid:.45,p:[.34,.61],t:"de som är här ser en annan båge",dx:.04,dy:-.26,m:[.1,-.34]}]]}
 ]});
const TAU=Math.PI*2,F6=[["röd","#ff4b3e"],["orange","#ff9a2e"],["gul","#ffe14a"],["grön","#46d070"],["blå","#4a8dff"],["violett","#a463ff"]];
/* strålen genom droppen räknas ut med brytningslagen; skillnaden mellan färgerna är förstorad så att den syns */
function droppe(t,h){const x=h.x,Y=h.yta(),R=Math.min(Y.w*(h.port?.3:.19),Y.h*.27),CX=Y.w*(h.port?.6:.6),CY=Y.h*(h.port?.42:.38),b=.86,i=Math.asin(b),A=Math.PI+i;
 x.save();let g=x.createRadialGradient(CX-R*.35,CY-R*.4,R*.05,CX,CY,R);g.addColorStop(0,"rgba(214,240,255,.5)");g.addColorStop(.6,"rgba(96,164,216,.3)");g.addColorStop(1,"rgba(170,220,255,.55)");x.fillStyle=g;x.beginPath();x.arc(CX,CY,R,0,TAU);x.fill();x.strokeStyle="rgba(225,245,255,.9)";x.lineWidth=2.5;x.stroke();
 const p=a=>[CX+Math.cos(a)*R,CY+Math.sin(a)*R],a=p(A),L=Y.w,k0=h.lugn?1:h.sm((t-h.T(.02))/(h.T(.22)-h.T(.02))),dra=(P,q,k,c,w)=>{if(k<=0)return;x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...P);x.lineTo(P[0]+(q[0]-P[0])*k,P[1]+(q[1]-P[1])*k);x.stroke();};
 x.lineCap="round";x.shadowColor="rgba(255,250,220,.8)";x.shadowBlur=12;dra([0,a[1]],a,k0,"#fffbe6",Math.max(5,R*.06));x.shadowBlur=0;x.globalCompositeOperation="lighter";
 const steg=(v,z)=>h.lugn?1:h.sm((t-h.T(v))/(h.T(z)-h.T(v)));
 F6.forEach(([,c],j)=>{const n=1.315+j*.013,r=Math.asin(b/n),B=p(A+Math.PI-2*r),C=p(A+2*(Math.PI-2*r)),ut=Math.PI+2*i-4*r,w=Math.max(2,R*.021);dra(a,B,steg(.28,.42),c,w);dra(B,C,steg(.5,.64),c,w);dra(C,[C[0]+Math.cos(ut)*L,C[1]+Math.sin(ut)*L],steg(.72,.9),c,w*1.25);});x.restore();
 const sz=Math.max(13,h.s*.03),M=p(A+Math.PI-2*Math.asin(b/1.34)),U=p(A+2*(Math.PI-2*Math.asin(b/1.34))),e=(s,X,Y,v)=>h.etikett(s,X,Y,h.sm((t-h.T(v))/.5),sz,1);
 e("solljus",Y.w*(h.port?.17:.2),a[1]-sz*1.7,.06);e("böjs",a[0]-sz*(h.port?.6:1.4),a[1]-sz*1.7,.26);e("studsar",M[0]+sz*(h.port?0:3.4),M[1]+(h.port?-sz*1.9:0),.44);e("ut igen",U[0]+sz*4,U[1]+sz*1.2,.68);}
function farger(t,h){const x=h.x,s=h.s,z=h.port?h.W*.075:s*.062,X=h.port?h.W*.62:h.W*.78,Y0=h.H*(h.port?.2:.17);{const al=h.sm((t-h.T(.46))/.5);x.save();x.globalAlpha=al*.78;x.fillStyle="#050b18";x.beginPath();const a=[X-z*1.3,Y0-z*1.15,z*5.4,z*8.7];x.roundRect?x.roundRect(...a,z*.4):x.rect(...a);x.fill();x.restore();}F6.forEach(([n,c],i)=>{const al=h.sm((t-h.T(.5+i*.075))/.4);if(al<=0)return;const y=Y0+i*z*1.35;x.save();x.globalAlpha=al;x.fillStyle=c;x.shadowColor="rgba(0,0,0,.8)";x.shadowBlur=9;x.font=h.FX.serif(700,z);x.textAlign="left";x.fillText(n,X,y);x.shadowBlur=0;x.beginPath();x.arc(X-z*.62,y-z*.3,z*.24,0,TAU);x.fill();x.restore();});}
function ryggen(t,h){const P=h.P,x=h.x;if(!P)return;const s=h.s,Y=h.yta(),sz=Math.max(13,s*.03),a=h.sm((t-h.T(.36))/.8),b=h.sm((t-h.T(.68))/.8),X=P.X(.47),SY=Y.h*(h.port?.98:.8);if(a>0){const g=x.createRadialGradient(X,SY+s*.2,0,X,SY+s*.2,s*.55);g.addColorStop(0,`rgba(255,214,110,${.62*a})`);g.addColorStop(1,"rgba(255,214,110,0)");x.fillStyle=g;x.fillRect(0,0,h.W,h.H);
  x.save();x.lineCap="round";x.strokeStyle=`rgba(255,226,140,${.9*a})`;x.lineWidth=s*.007;(h.port?[-1,1]:[-1,0,1]).forEach(i=>{const u=h.lugn?.5:(t*.5)%1,x0=X+i*s*(h.port?.3:.17),y0=SY-s*.02-u*s*.05;x.beginPath();x.moveTo(x0,y0);x.lineTo(x0,y0-s*.1);x.moveTo(x0-s*.016,y0-s*.08);x.lineTo(x0,y0-s*.1);x.lineTo(x0+s*.016,y0-s*.08);x.stroke();});x.restore();h.etikett("solen bakom dig",X+(h.port?0:s*.36),SY-s*(h.port?-.01:.05),a,sz,1);}
 h.etikett("regnet framför dig",P.X(.5),P.Y(.42),b,sz,1);}
})();
