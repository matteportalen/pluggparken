/* Fotofilm: byggsats för filmer av riktiga foton (dec 2026). Fotot fyller hela duken och kameran rör sig i det, med ljus,
   partiklar, stora siffror, mätlinjer och pekare ovanpå. Kräver ../svarthal.js, filmlib.js och filmfx.js.
   MPFotoFilm.gor({ljud,prefix,meta,KR,scener}) → {start(host,o)}. En scen:
   {k:"01 · Rubrik", cap:["replik 1","replik 2"], fx:["bubblor"], efter:1.2,
    bild:[{n:"1", vid:0, k:[zoom,x,y, zoom,x,y], m:[samma, för stående skärm], hel:1}], lag:[["tal",{…}],…], rita(t,h){}}
   En scen utan foto har bild:[] och ritar allt i rita(t,h); kalla:"1" visar källan ändå.
   Tider (vid, till) skrivs som replik + andel: 0 = replik 1 börjar, 1.5 = mitt i replik 2. x och y är punkter i fotot (0–1) som kameran siktar på.
   luta = fotot kränger så många radianer under scenen (Vasa). Pekare följer inte med.
   nm = annat foto på stående skärm.  hel:1 = på stående skärm visas fotots hela bredd (för breda foton där allt behövs). */
(function(){
const ROOT=(()=>{try{return new URL("./",document.currentScript.src).href;}catch(e){return "/specialare/";}})(),TAU=Math.PI*2;
const LUGN=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){return false;}};
window.MPFotoFilm={gor(F){
  /* nominella tider ur textens längd, sedan de uppmätta ur rosttid.js om de finns */
  const nom=F.scener.map(s=>{let t=0;const cap=s.cap.map(q=>{const r=[t,q];t+=Math.max(2.2,q.length/15)+.5;return r;});return{k:s.k,d:t+.4,cap,efter:s.efter};});
  return{F,start(host,o){
    const SC=MPSvartHal.rostTid(nom,window.MPRostTid&&MPRostTid[F.ljud]).map(s=>({k:s.k,d:s.d,cap:s.cap,efter:s.efter}));
    const t0=performance.now();let lib=null;
    const vanta=()=>{if(!lib||performance.now()-t0>6000)return false;const b=F.scener[0].bild[0];return !!b&&!lib.ok(lib.img(b.n));};
    return MPSvartHal.start(host,Object.assign({},o||{},{def:{SC,meta:F.meta,ljud:F.ljud,vanta,scenes:E=>{const r=scener(E,F,SC);lib=r.L;return r.S;}}}));
  }};
}};

function scener(E,F,SC){
  const {cl,lerp,font}=E,namn=[...new Set((F.extra||[]).concat(F.scener.flatMap(s=>s.bild.flatMap(b=>b.nm?[b.n,b.nm]:[b.n]))))];
  const L=MPFilmLib.make(E,{ROOT,prefix:F.prefix,names:namn,KR:F.KR}),FX=MPFilmFX.make(E,L),{sm,serif,glow,srand}=FX,lugn=LUGN();
  const c=()=>E.x,port=()=>E.W<E.H*.9,yta=()=>port()?{x:0,y:0,w:E.W,h:E.H*.66}:{x:0,y:0,w:E.W,h:E.H};
  /* mörkret runt om bakas en gång per storlek */
  let slo=null,sk="";const sloja=()=>{const W=Math.round(E.W/2),H=Math.round(E.H/2),k=W+"x"+H;if(k===sk)return slo;sk=k;slo=document.createElement("canvas");slo.width=W;slo.height=H;const g=slo.getContext("2d");let q;
    if(port()){q=g.createLinearGradient(0,0,0,H);[[0,.5],[.1,.08],[.44,0],[.6,.55],[.68,.93],[1,.97]].forEach(([p,a])=>q.addColorStop(p,`rgba(3,7,16,${a})`));g.fillStyle=q;g.fillRect(0,0,W,H);}
    else{q=g.createLinearGradient(0,0,0,H);[[0,.42],[.16,.04],[.5,0],[.72,.42],[1,.92]].forEach(([p,a])=>q.addColorStop(p,`rgba(3,7,16,${a})`));g.fillStyle=q;g.fillRect(0,0,W,H);
      q=g.createRadialGradient(W*.55,H*.42,H*.35,W*.5,H*.45,W*.72);q.addColorStop(0,"rgba(3,7,16,0)");q.addColorStop(1,"rgba(3,7,16,.62)");g.fillStyle=q;g.fillRect(0,0,W,H);
      q=g.createRadialGradient(W*.12,H*.86,0,W*.12,H*.86,W*.42);q.addColorStop(0,"rgba(3,7,16,.6)");q.addColorStop(1,"rgba(3,7,16,0)");g.fillStyle=q;g.fillRect(0,0,W,H);}
    return slo;};
  const LITEN=new WeakMap(),liten=im=>{let q=LITEN.get(im);if(q)return q;q=document.createElement("canvas");q.width=24;q.height=24;q.getContext("2d").drawImage(im,0,0,24,24);LITEN.set(im,q);return q;};

  /* ett foto med kameran på väg från k[0..2] till k[3..5]; ger en funktion som räknar om punkter i fotot till skärmen */
  function foto(b,p,al){const x=c(),nm=port()&&b.nm||b.n,im=L.img(nm);if(!L.ok(im)||al<=0)return null;const iw=im.naturalWidth,ih=im.naturalHeight,Y=yta(),po=port();
    const K=(po&&b.m)||b.k||[1.02,.5,.5,1.14,.5,.5],e=lugn?.6:lerp(p,sm(p),.55),z=Math.exp(lerp(Math.log(K[0]),Math.log(K[3]),e)),fx=lerp(K[1],K[4],e),fy=lerp(K[2],K[5],e);
    const hel=po&&b.hel,sc=(hel?Y.w/iw:Math.max(Y.w/iw,Y.h/ih))*z,my=po?Y.h*.48:Y.h*.44;let ox=Y.w/2-fx*iw*sc,oy=my-fy*ih*sc;
    ox=Math.min(0,Math.max(Y.w-iw*sc,ox));if(ih*sc>=Y.h)oy=Math.min(0,Math.max(Y.h-ih*sc,oy));else oy=Math.max(E.H*.07,Math.min(Y.h*.94-ih*sc,my-ih*sc/2));
    const lu=b.luta&&!lugn?b.luta*Math.pow(p,1.6)+Math.sin(p*14)*.012*(1-p):0;
    x.save();x.globalAlpha=al;x.beginPath();x.rect(0,0,E.W,E.H);x.clip();
    if(po){x.imageSmoothingQuality="low";x.drawImage(liten(im),-E.W*.2,-E.H*.05,E.W*1.4,E.H*1.1);x.fillStyle="rgba(3,7,16,.5)";x.fillRect(0,0,E.W,E.H);x.imageSmoothingQuality="high";}
    if(b.luta){/* fotot kränger, förstorat så att hörnen inte syns */x.save();const g=1+Math.abs(b.luta)*1.7;x.translate(Y.w/2,my);x.rotate(lu);x.scale(g,g);x.drawImage(im,ox-Y.w/2,oy-my,iw*sc,ih*sc);x.restore();}
    else x.drawImage(im,ox,oy,iw*sc,ih*sc);
    if(ih*sc<Y.h*.93){/* mjuka kanter mot det mörka */const f=Math.min(46,ih*sc*.16);for(const [a,z] of [[oy-1,oy+f],[oy+ih*sc+1,oy+ih*sc-f]]){const g=x.createLinearGradient(0,a,0,z);g.addColorStop(0,"rgba(5,10,20,.95)");g.addColorStop(1,"rgba(5,10,20,0)");x.fillStyle=g;x.fillRect(0,Math.min(a,z),E.W,Math.abs(z-a));}}
    if(b.mork){x.fillStyle=`rgba(3,7,16,${b.mork})`;x.fillRect(0,0,E.W,E.H);}
    x.restore();return{X:v=>ox+v*iw*sc,Y:v=>oy+v*ih*sc,sc,n:nm};}

  /* ---- partiklar och ljus ---- */
  const PF={
    bubblor(t,al){const x=c(),R=srand(17),Y=yta();x.save();for(let i=0;i<34;i++){const z=R(),q=R(),f=R(),y=1.05-((q+t*(.03+z*.07))%1.1),r=(1+z*z*5)*Math.min(1.4,E.H/700),px=f*Y.w+Math.sin(t*(1+z)+i)*8*z,py=y*Y.h;x.globalAlpha=al*(.15+z*.4);x.strokeStyle="#d8f3ff";x.lineWidth=1;x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();x.globalAlpha*=1.2;x.fillStyle="#fff";x.beginPath();x.arc(px-r*.35,py-r*.35,r*.22,0,TAU);x.fill();}x.restore();},
    plankton(t,al){const R=srand(23),Y=yta();for(let i=0;i<60;i++){const z=R(),px=((R()+t*.008*(z+.3))%1)*Y.w,py=((R()+Math.sin(t*.25+i)*.012)%1)*Y.h;glow(px,py,1.5+z*4.5,`rgba(190,235,255,${al*(.12+z*.38)})`);}},
    stralar(t,al){const x=c(),Y=yta();x.save();x.globalCompositeOperation="lighter";for(let i=0;i<5;i++){const bx=Y.w*(.08+.21*i)+Math.sin(t*.22+i*1.7)*Y.w*.05,w=Y.w*(.05+.03*Math.sin(i*2.3)),a=al*(.09+.05*Math.sin(t*.6+i*2));const g=x.createLinearGradient(0,0,0,Y.h*.85);g.addColorStop(0,`rgba(150,215,255,${a})`);g.addColorStop(1,"rgba(150,215,255,0)");x.fillStyle=g;x.beginPath();x.moveTo(bx-w*.4,0);x.lineTo(bx+w*.4,0);x.lineTo(bx+w*2+Y.w*.08,Y.h*.85);x.lineTo(bx-w+Y.w*.08,Y.h*.85);x.fill();}x.restore();},
    damm(t,al){const R=srand(31),Y=yta();for(let i=0;i<46;i++){const z=R(),px=((R()+t*.012*(z+.4))%1)*Y.w,py=((R()-t*.006*(z+.2)+9)%1)*Y.h;glow(px,py,1.2+z*4,`rgba(255,226,170,${al*(.1+z*.36)*(.6+.4*Math.sin(t+i))})`);}},
    glod(t,al){const R=srand(43),Y=yta();for(let i=0;i<40;i++){const z=R(),q=(R()+t*(.05+z*.08))%1,px=R()*Y.w+Math.sin(t*2+i)*14*z;glow(px,Y.h*(1-q),1.5+z*4,`rgba(255,${120+z*90|0},60,${al*(1-q)*.8})`);}},
    sno(t,al){FX.snow(yta(),t,70,.09,.75*al);},
    storm(t,al){FX.snow(yta(),t,130,.34,.8*al);},
    regn(t,al){const x=c(),R=srand(5),Y=yta();x.save();x.strokeStyle="rgba(200,220,240,.5)";x.lineWidth=1;x.globalAlpha=al*.7;x.beginPath();for(let i=0;i<110;i++){const z=.5+R()*.5,px=((R()-t*.12*z+20)%1)*Y.w*1.1,py=((R()+t*1.5*z)%1)*Y.h;x.moveTo(px,py);x.lineTo(px-3*z,py+16*z);}x.stroke();x.restore();},
    stjarnor(t,al){const x=c(),R=srand(9),Y=yta();x.save();x.fillStyle="#fff";for(let i=0;i<70;i++){x.globalAlpha=al*(.15+R()*.55)*(.6+.4*Math.sin(t*(1+R())+i));x.fillRect(R()*Y.w,R()*Y.h,1.4,1.4);}x.restore();}
  };

  /* ---- lager ovanpå fotot. q = sekunder sedan lagret började, al = synlighet ---- */
  const bas=()=>Math.min(E.W*(port()?1:.62),E.H*(port()?.6:1));
  const skugga=(x,s)=>{x.shadowColor="rgba(0,0,0,.85)";x.shadowBlur=s;};
  const LAG={
    /* stort tal: {fran,till2,dec,t:"30",e:"meter",u:"så lång …",x,y,mx,my}. Räknar upp om fran finns. */
    tal(o,q,al){const x=c(),po=port(),s=bas(),sz=s*(po?.2:.17)*(o.s||1);let v=o.t;if(o.mal!=null){const n=lerp(o.fran||0,o.mal,lugn?1:sm(q/(o.dur||1.6)));v=n.toLocaleString("sv-SE",{maximumFractionDigits:o.dec||0,minimumFractionDigits:o.dec||0});}
      x.save();x.globalAlpha=al;x.textAlign="left";const f1=serif(700,sz),f2=font(700,sz*.34);x.font=f1;const w1=x.measureText(o.mal!=null?o.mal.toLocaleString("sv-SE",{maximumFractionDigits:o.dec||0}):v).width;x.font=f2;const w2=o.e?x.measureText(o.e).width+sz*.16:0;let fu=sz*.235;x.font=font(600,fu);let wu=o.u?x.measureText(o.u).width:0;const mx=E.W*.9;if(wu>mx){fu*=mx/wu;wu=mx;}
      const w=Math.max(w1+w2,wu);let X=po?E.W*(o.mx==null?.5:o.mx)-w/2:E.W*(o.x==null?.94:o.x)-(o.v?0:w);X=cl(X,E.W*.05,E.W*.95-w);const Y0=E.H*(po?(o.my==null?.5:o.my):(o.y==null?.3:o.y))+(lugn?0:(1-sm(q/.7))*sz*.25);
      skugga(x,sz*.3);x.fillStyle="#fff";x.font=f1;x.fillText(v,X,Y0);if(o.e){x.font=f2;x.fillStyle=F.farg||"#ffd86b";x.fillText(o.e,X+w1+sz*.16,Y0);}if(o.u){x.font=font(600,fu);x.fillStyle="rgba(255,255,255,.92)";x.fillText(o.u,X,Y0+fu*1.55);}
      x.shadowBlur=0;x.fillStyle=F.farg||"#ffd86b";x.fillRect(X,Y0+(o.u?fu*2.1:sz*.22),w*sm((q-.3)/1),2);x.restore();},
    /* mätlinje mellan två punkter i fotot: {n,a:[x,y],b:[x,y],t:"30 meter",delar:3,del:"buss"} */
    matt(o,q,al,P){if(!P||(o.n&&P.n!==o.n))return;const x=c(),k=lugn?1:sm(q/1.3),oa=port()&&o.am||o.a,ob=port()&&o.bm||o.b,a=[P.X(oa[0]),P.Y(oa[1])],b=[P.X(ob[0]),P.Y(ob[1])],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*9,ny=dx/l*9,e=[a[0]+dx*k,a[1]+dy*k],col=F.farg||"#ffd86b";
      x.save();x.globalAlpha=al;skugga(x,8);x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();x.moveTo(a[0]+nx,a[1]+ny);x.lineTo(a[0]-nx,a[1]-ny);x.moveTo(...a);x.lineTo(...e);x.moveTo(e[0]+nx,e[1]+ny);x.lineTo(e[0]-nx,e[1]-ny);
      if(o.delar)for(let i=1;i<o.delar;i++)if(k>i/o.delar){const px=a[0]+dx*i/o.delar,py=a[1]+dy*i/o.delar;x.moveTo(px+nx*.7,py+ny*.7);x.lineTo(px-nx*.7,py-ny*.7);}x.stroke();x.restore();
      const sz=Math.max(12,Math.min(20,bas()*.03)),sid=o.sida||1;if(o.delar&&o.del)for(let i=0;i<o.delar;i++){const f=(i+.5)/o.delar,v=al*sm((k-f)/.12);if(v>0)etikett(o.del,a[0]+dx*f+nx*2.6*sid,a[1]+dy*f+ny*2.6*sid,v,sz*.85);}
      if(o.t)etikett(o.t,a[0]+dx*.5-nx*2.8*sid,a[1]+dy*.5-ny*2.8*sid,al*sm((q-.7)/.6),sz*1.1,1);},
    /* pekare: {n,p:[x,y],t:"text",dx,dy} (dx,dy = lappens läge från punkten, i andelar av skärmens kortsida) */
    pek(o,q,al,P){if(!P||(o.n&&P.n!==o.n))return;const x=c(),px=P.X(o.p[0]),py=P.Y(o.p[1]),s=bas(),D=(port()&&o.m)||[o.dx==null?.16:o.dx,o.dy==null?-.14:o.dy],k=lugn?1:sm(q/.7),sz=Math.max(12,Math.min(20,s*.03));if(px<0||px>E.W||py<0||py>E.H)return;let tx=px+D[0]*s,ty=py+D[1]*s;x.save();x.font=font(700,sz);const w=x.measureText(o.t).width/2+sz;tx=cl(tx,w+8,E.W-w-8);ty=Math.max(ty,E.H*(port()?.1:.075));
      x.globalAlpha=al;skugga(x,6);x.strokeStyle=F.farg||"#ffd86b";x.lineWidth=2;const r=7+(lugn?0:2*Math.sin(q*3));x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();const d=Math.hypot(tx-px,ty-py)||1;x.beginPath();x.moveTo(px+(tx-px)/d*r,py+(ty-py)/d*r);x.lineTo(lerp(px,tx,k),lerp(py,ty,k));x.stroke();x.restore();etikett(o.t,tx,ty,al*sm((q-.35)/.5),sz,1);},
    /* titel med ljussvep (första scenen) */
    titel(o,q,al){const x=c();x.save();x.globalAlpha=al;FX.titleSweep(q,{x:0,y:0,w:E.W,h:E.H},o.t,o.u,F.farg,E.H*(port()?.5:(o.y||.56)),.1);x.restore();},
    /* staplar för jämförelser: {rader:[["Blåval",150,"150 ton"],…],y,my} */
    staplar(o,q,al){const x=c(),po=port(),w=po?E.W*.84:Math.min(E.W*.42,560),X=po?E.W*.08:E.W*.95-w,h=Math.max(20,Math.min(34,E.H*.04)),mx=Math.max(...o.rader.map(r=>r[1]));let y=E.H*(po?(o.my||.36):(o.y||.2));x.save();x.globalAlpha=al*.72;x.fillStyle="#050b18";x.beginPath();x.roundRect?x.roundRect(X-16,y-h*1.2,w+32,o.rader.length*h*2.15+h*.7,14):x.rect(X-16,y-h*1.2,w+32,o.rader.length*h*2.15+h*.7);x.fill();
      o.rader.forEach((r,i)=>{const k=lugn?1:sm((q-.25-i*.45)/1);x.globalAlpha=al;let z=h*.6;x.font=font(700,z);const wt=x.measureText(r[0]+"  "+r[2]).width;if(wt>w)x.font=font(700,z*w/wt);x.fillStyle="#fff";x.textAlign="left";x.fillText(r[0],X,y);x.textAlign="right";x.fillStyle=i?"rgba(255,255,255,.85)":(F.farg||"#ffd86b");x.fillText(r[2],X+w,y);x.fillStyle="rgba(255,255,255,.14)";x.fillRect(X,y+h*.3,w,h*.5);x.fillStyle=i?"#8fb8e8":(F.farg||"#ffd86b");x.fillRect(X,y+h*.3,Math.max(3,w*r[1]/mx*k),h*.5);y+=h*2.15;});x.restore();}
  };
  function etikett(t,px,py,al,sz,stark){if(al<=0)return;const x=c();x.save();x.globalAlpha=al;x.font=font(700,sz);const w=x.measureText(t).width+sz*1.1,h=sz*1.75;px=cl(px,w/2+6,E.W-w/2-6);x.fillStyle=stark?"rgba(5,11,24,.86)":"rgba(5,11,24,.6)";x.beginPath();x.roundRect?x.roundRect(px-w/2,py-h/2,w,h,h/2):x.rect(px-w/2,py-h/2,w,h);x.fill();if(stark){x.strokeStyle=F.farg||"#ffd86b";x.lineWidth=1.5;x.stroke();}x.fillStyle="#fff";x.textAlign="center";x.textBaseline="middle";x.fillText(t,px,py+sz*.04);x.restore();}

  const S=F.scener.map((s,i)=>{const C=SC[i],st=C.cap.map(q=>q[0]).concat(C.d);
    const T=v=>{const j=Math.min(Math.floor(v),st.length-2);return lerp(st[j],st[j+1],v-j);};
    const B=s.bild.map((b,j)=>({b,a:T(b.vid||0),z:s.bild[j+1]?T(s.bild[j+1].vid):C.d})),LG=(s.lag||[]).map(([typ,o])=>({typ,o,a:T(o.vid||0)+(o.vid?0:.5),z:o.till==null?C.d+9:T(o.till)}));
    return(t)=>{const x=c();x.fillStyle="#030710";x.fillRect(0,0,E.W,E.H);let P=null,cr=null;
      B.forEach((q,j)=>{if(t<q.a||t>q.z+.9)return;const in0=j?.9:(i?.7:1.4),al=sm((t-q.a)/in0);const R=foto(q.b,cl((t-q.a)/(q.z-q.a+.9),0,1),al);if(R&&(al>.5||!P)){P=R;cr=R.n;}});
      (s.fx||[]).forEach(f=>PF[f](t,sm(t/1.5)));x.drawImage(sloja(),0,0,E.W,E.H);
      const h={x,t,E,L,FX,P,T,LAG,PF,etikett,foto,yta,port:port(),W:E.W,H:E.H,s:bas(),sm,lugn};
      if(s.rita)s.rita(t,h);
      LG.forEach(l=>{if(t<l.a||t>l.z+.5)return;LAG[l.typ](l.o,t-l.a,sm((t-l.a)/.5)*(1-sm((t-l.z)/.5)),P);});
      const kr=F.KR[cr||s.kalla];if(kr){if(port()){x.save();x.globalAlpha=.6;let z=11;x.font=font(600,z);const w=x.measureText(kr).width,m=E.W-84;if(w>m){z=Math.max(8,z*m/w);x.font=font(600,z);}x.fillStyle="#fff";x.textAlign="left";x.shadowColor="#000";x.shadowBlur=4;x.fillText(kr,22,E.H*.075);x.restore();}else L.cred(cr||s.kalla,.62);}
      if(i&&t<.7){x.fillStyle=`rgba(3,7,16,${1-sm(t/.7)})`;x.fillRect(0,0,E.W,E.H);}};});
  return{S,L};
}
})();
