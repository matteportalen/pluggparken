/* Prova själv i Specialare: det som delarna har gemensamt. MPGrej.<id>(host) startar en del och ger en funktion som städar. */
window.MPGrej=window.MPGrej||{};
(function(){
const lugn=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const tal=(v,d=0)=>v.toLocaleString("sv-SE",{maximumFractionDigits:d});
const siff=(v,s=2)=>v.toLocaleString("sv-SE",{maximumSignificantDigits:s});
/* en ram med duk och textruta; o: {label,rita(x,W,H)} */
function ram(host,o){
  host.innerHTML=`<div class="gx"><div class="gx-scen"><canvas tabindex="0" role="img" aria-label="${o.label}"></canvas></div><div class="gx-p"></div></div>`;
  const scen=host.querySelector(".gx-scen"),cv=scen.querySelector("canvas"),p=host.querySelector(".gx-p"),d=duk(cv,o.rita,scen);
  return Object.assign(d,{scen,cv,p,$:s=>p.querySelector(s),$$:s=>[...p.querySelectorAll(s)]});
}
/* duk som ritas om när något ändras (nu()) eller hela tiden (o.spela=true) */
function duk(cv,rita,mat){
  const x=cv.getContext("2d");let raf=0,dod=false;const d={x,W:1,H:1,spela:false,tid:0,
    nu(){if(!raf&&!dod)raf=requestAnimationFrame(bild)},stang(){dod=true;cancelAnimationFrame(raf);ro.disconnect()}};
  let sist=0;function bild(t){raf=0;if(dod)return;const dt=Math.min(.05,(t-sist)/1000||0);sist=t;d.tid+=dt;x.setTransform(d.dpr,0,0,d.dpr,0,0);x.clearRect(0,0,d.W,d.H);rita(x,d.W,d.H,dt);if(d.spela)d.nu()}
  const matt=()=>{const r=mat.getBoundingClientRect();if(r.width<2)return;d.dpr=Math.min(2,devicePixelRatio||1);d.W=r.width;d.H=r.height;cv.width=Math.round(d.W*d.dpr);cv.height=Math.round(d.H*d.dpr);if(d.vidMatt)d.vidMatt();d.nu()};
  const ro=new ResizeObserver(matt);ro.observe(mat);matt();return d;
}
/* dra med finger eller mus; f(x,y,typ,e) med typ ner, dra, upp */
function dra(cv,f){let id=null;const p=(e,t)=>{const r=cv.getBoundingClientRect();f(e.clientX-r.left,e.clientY-r.top,t,e)};
  cv.addEventListener("pointerdown",e=>{if(id!==null)return;id=e.pointerId;try{cv.setPointerCapture(id)}catch(_){}p(e,"ner")});
  cv.addEventListener("pointermove",e=>{if(e.pointerId===id)p(e,"dra");else if(id===null&&e.pointerType==="mouse")p(e,"over")});
  const upp=e=>{if(e.pointerId!==id)return;id=null;p(e,"upp")};cv.addEventListener("pointerup",upp);cv.addEventListener("pointercancel",upp)}
const reglage=(k,namn,min,max,steg,v,knappar)=>`<label class="gx-sl"><span>${namn}</span><output data-o="${k}"></output><span class="rad">${knappar?`<button type="button" class="b" data-steg="${k}:-1" aria-label="${namn}: mindre">−</button>`:""}<input type="range" data-r="${k}" min="${min}" max="${max}" step="${steg}" value="${v}" aria-label="${namn}">${knappar?`<button type="button" class="b" data-steg="${k}:1" aria-label="${namn}: större">+</button>`:""}</span></label>`;
/* mjuk rörelse från a till b */
function glid(a,b,ms,f,klar){if(lugn())ms=1;const t0=performance.now();let av=false;(function g(){if(av)return;const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;f(a+(b-a)*e,k);k<1?requestAnimationFrame(g):klar&&klar()})();return()=>{av=true}}
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const pling=(ok=true)=>{try{ok?Ljud.ok():Ljud.bad()}catch(e){}};
window.GX={lugn,tal,siff,ram,duk,dra,reglage,glid,rr,pling,V:document.currentScript.src.split("?")[1]||""};
})();
