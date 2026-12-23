/* Kopplar en 3D-film till filmmotorn (svarthal.js). 3D-bilden ligger i en egen duk bakom filmens duk och räknas ut ur filmens klocka,
   så att röst, paus, fart och scenknappar fungerar som i alla filmer. Rutor och text ritas ovanpå, skarpt.
   MPFilm3D(E,{fil:"svarthal3d.js",v:"1",reserv:[...],over:[...]}) ger filmens scener.
   reserv = de ritade 2D-scenerna, som visas utan WebGL 2 eller när datorn inte hinner. over[i](t,k,h) = det som ritas ovanpå scen i.
   h: {P(namn) skärmpunkt för en punkt i 3D, tx, tg, pek, ruta, tona, port, W, H, S}. Prova reserven med ?film3d=nej, tvinga 3D utan grafikkort med ?film3d=ja. */
(function(){
const ROOT=new URL("./",document.currentScript.src).href,VAL=(location.href.match(/film3d=(ja|nej)/)||[])[1];
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
window.MPFilm3D=function(E,o){
  const DUK=E.x.canvas,far=DUK.parentNode;let Z=null,lage=VAL==="nej"?"nej":"laddar",klart=0,duk=null,q=1,snitt=16.7,lag=0,forra=0,fT=-1,sistI=-1,vyT=0;const fodd=performance.now(),vy={x:0,y:0,mx:0,my:0,drar:false};
  const stada=()=>{try{Z&&Z.bort();}catch(e){}Z=null;if(duk)duk.remove();duk=null;};
  const ge=varfor=>{if(lage==="nej")return;console.warn("Filmen ritas i 2D i stället ("+varfor+")");lage="nej";stada();};
  (async()=>{await null;if(lage==="nej")return;
    const p=document.createElement("canvas").getContext("webgl2");if(!p)return ge("ingen WebGL 2");
    const di=p.getExtension("WEBGL_debug_renderer_info"),namn=di?String(p.getParameter(di.UNMASKED_RENDERER_WEBGL)):"",le=p.getExtension("WEBGL_lose_context");if(le)le.loseContext();
    if(VAL!=="ja"&&/swiftshader|llvmpipe|basic render|software/i.test(namn))return ge("inget grafikkort");
    duk=document.createElement("canvas");duk.setAttribute("aria-hidden","true");duk.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden";far.insertBefore(duk,DUK);
    duk.addEventListener("webglcontextlost",()=>{if(E.levande()&&Z)ge("grafiken gav upp");});
    const m=await import(ROOT+o.fil+"?v="+(o.v||1));if(!duk)return;const z=await m.start(duk,ROOT,vy);
    for(let i=0;i<z.antal;i++){if(!duk)return z.bort();const t0=performance.now();await z.forbered(i);if(VAL==="ja")console.info("scen",i,Math.round(performance.now()-t0),"ms",z.info&&z.info());klart=(i+1)/z.antal;await new Promise(r=>setTimeout(r,12));}
    if(!duk||!E.levande())return z.bort();Z=z;q=Math.min(1.25,Math.max(1,window.devicePixelRatio||1))*(z.kvalitet||1);lage="klar";
  })().catch(e=>{console.error(e);ge(e);});
  setTimeout(()=>{if(lage==="laddar"&&VAL!=="ja")ge("laddade för länge");},30000);
  const vakt=setInterval(()=>{if(!E.levande()){clearInterval(vakt);lage="nej";stada();}},1500);
  // dra i bilden för att titta runt: blicken glider sedan tillbaka
  DUK.style.touchAction="none";
  DUK.addEventListener("pointerdown",e=>{if(lage!=="klar")return;vy.drar=true;vy.px=e.clientX;vy.py=e.clientY;try{DUK.setPointerCapture(e.pointerId);}catch(x){}DUK.style.cursor="grabbing";});
  DUK.addEventListener("pointermove",e=>{if(!vy.drar)return;const k=3.6/Math.max(500,E.W);vy.mx=cl(vy.mx-(e.clientX-vy.px)*k,-2.6,2.6);vy.my=cl(vy.my+(e.clientY-vy.py)*k*.7,-.8,.8);vy.px=e.clientX;vy.py=e.clientY;});
  const slapp=()=>{if(vy.drar){vy.drar=false;vyT=performance.now();DUK.style.cursor="grab";}};DUK.addEventListener("pointerup",slapp);DUK.addEventListener("pointercancel",slapp);
  E.vanta=()=>lage==="laddar";
  const x=E.x,F=(w,s)=>E.font(w||600,s||12);
  const h={get W(){return E.W;},get H(){return E.H;},get port(){return E.W<E.H*.9;},get S(){return Math.min(E.W,E.H*.8);},get q(){return q;},x,cl,vis:(t,a,b)=>Math.min(cl((t-a)/.7),b==null?1:cl((b-t)/.6)),
    tx(t,px,py,col,al,s,w){x.font=F(w,s);x.textAlign=al||"left";x.lineJoin="round";x.strokeStyle="rgba(3,6,14,.78)";x.lineWidth=3.5;x.strokeText(t,px,py);x.fillStyle=col||"rgba(255,255,255,.95)";x.fillText(t,px,py);},
    tg(t,px,py,col,al){h.tx(t.toUpperCase(),px,py,col||"#7fd6ff",al,11.5,700);},
    tona(a,f){if(a<=.01)return;x.save();x.globalAlpha*=a;f();x.restore();},
    P(n){const p=Z&&Z.punkt(n);return p&&[p[0]*E.W,p[1]*E.H];},
    // etikett med streck till en punkt i 3D. dx,dy i procent av bildens kortaste sida. Etiketten hålls inom skärmen
    pek(n,t,dx,dy,col,under){const p=typeof n==="string"?h.P(n):n;if(!p||p[0]<-20||p[0]>E.W+20||p[1]<0||p[1]>E.H)return;const s=h.S/100,z=h.port?13:Math.max(13,h.S*.022);x.font=F(700,z);const tw=Math.max(x.measureText(t).width,under?x.measureText(under).width*.92:0),v=dx<0;let lx=p[0]+dx*s,ly=cl(p[1]+dy*s,58,E.H*(h.port?.62:.78));if(v)lx=Math.max(lx,tw+16);else lx=Math.min(lx,E.W-tw-16);
      x.strokeStyle="rgba(3,6,14,.6)";x.lineWidth=4;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(lx,ly);x.stroke();x.strokeStyle=col||"#fff";x.lineWidth=1.5;x.stroke();x.fillStyle=col||"#fff";x.beginPath();x.arc(p[0],p[1],3.5,0,Math.PI*2);x.fill();
      h.tx(t,lx+(v?-7:7),ly+4,col||"#fff",v?"right":"left",z,700);if(under)h.tx(under,lx+(v?-7:7),ly+21,"rgba(255,255,255,.88)",v?"right":"left",z*.9,600);},
    ruta(px,py,w,hh){x.fillStyle="rgba(5,9,20,.66)";x.strokeStyle="rgba(255,255,255,.2)";x.lineWidth=1;x.beginPath();x.roundRect(px,py,w,hh,12);x.fill();x.stroke();}};
  function rita(i,t){const nu=performance.now(),dt=nu-forra;forra=nu;if(i!==sistI){sistI=i;lag=0;snitt=17;}
    // skärpan sänks steg för steg om datorn inte hinner
    if(VAL!=="ja"&&dt<400&&t!==fT){snitt+=(dt-snitt)*.08;lag=snitt>24?lag+dt:Math.max(0,lag-dt*.5);if(lag>900){if(q>.42){q=Math.max(.42,q*(snitt>40?.7:.84));lag=0;snitt=17;}else if(snitt>70&&lag>6000){ge("för långsamt");return false;}}}fT=t;
    if(!vy.drar&&nu-vyT>2400){const k=1-Math.exp(-Math.min(dt,60)/1000);vy.mx-=vy.mx*k;vy.my-=vy.my*k;}const g=1-Math.exp(-Math.min(dt,60)/110);vy.x+=(vy.mx-vy.x)*g;vy.y+=(vy.my-vy.y)*g;if(Math.abs(vy.x)+Math.abs(vy.y)<.001&&!vy.drar)vy.x=vy.y=0;
    Z.rita(i,t,Math.round(E.W*q),Math.round(E.H*q));if(duk.style.visibility!=="visible")duk.style.visibility="visible";x.clearRect(0,0,E.W,E.H);return true;}
  return o.reserv.map((f,i)=>(t,k)=>{const W=E.W,H=E.H;
    if(lage==="laddar"){x.fillStyle="#04060c";x.fillRect(0,0,W,H);if(document.querySelector(".sh-start"))return;const b=Math.min(220,W*.5),my=H*.42;h.tx("Bygger 3D-bilden …",W/2,my-16,"rgba(255,255,255,.85)","center",14);x.fillStyle="rgba(255,255,255,.16)";x.fillRect(W/2-b/2,my,b,5);x.fillStyle="#ffd86b";x.fillRect(W/2-b/2,my,b*Math.max(.05,klart),5);return;}
    if(lage!=="klar"||!rita(i,t)){f(t,k);return;}
    // mörk ton bakom texten
    let g=x.createLinearGradient(0,H*(h.port?.62:.6),0,H);g.addColorStop(0,"rgba(3,5,11,0)");g.addColorStop(.5,"rgba(3,5,11,.5)");g.addColorStop(1,"rgba(3,5,11,.9)");x.fillStyle=g;x.fillRect(0,H*.55,W,H*.45);
    if(o.over[i]){x.save();o.over[i](t,k,h);x.restore();}});
};
})();
