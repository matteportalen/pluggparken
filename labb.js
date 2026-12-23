/* Delat skelett för labben (kontinentdrift, flytasjunka med flera): startkort, stjärnor, resultat och konfetti. Utseendet ligger i labb.css.
   Sidan har sektionerna #home (med #niv), #game (med #panel) och #result samt duken #fx. */
export const $=id=>document.getElementById(id);
export const lugn=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ljud=(n,...a)=>{try{Ljud[n](...a)}catch(e){}};
export const stj=n=>[1,2,3].map(i=>i<=n?"★":'<span class="off">★</span>').join("");
export const tal=(n,d=0)=>n.toLocaleString("sv-SE",{minimumFractionDigits:d,maximumFractionDigits:d});
/* niv: [{n:namn, t:text, b:bildnamn i bilder/, fri:1 om nivån saknar stjärnor}] */
export function labb({nyckel,niv,starta,stopp}){
  const data=(()=>{try{return Object.assign({stars:{}},JSON.parse(localStorage.getItem(nyckel)||"{}"))}catch(e){return{stars:{}}}})();
  const save=()=>{try{localStorage.setItem(nyckel,JSON.stringify(data))}catch(e){}};
  const visa=id=>{document.querySelectorAll(".screen").forEach(s=>s.hidden=s.id!==id);scrollTo(0,0);window.MPS&&MPS.visa(id);if(id==="game")topp()};
  const topp=()=>{if(!$("game").hidden)document.documentElement.style.setProperty("--top",$("game").getBoundingClientRect().top+scrollY+"px")};addEventListener("resize",topp);
  const hem=()=>{stopp();$("niv").innerHTML=niv.map((o,i)=>{const l=i+1,s=data.stars[l]||0;return`<button data-l="${l}"><img src="bilder/${o.b}.webp" alt="" width="640" height="400"><span><b>${o.n}</b><small>${o.t}</small>${o.fri?"":`<i aria-label="${s} av 3 stjärnor">${stj(s)}</i>`}</span></button>`}).join("");visa("home")};
  window.hem=hem;window.starta=starta;$("niv").onclick=e=>{const b=e.target.closest("[data-l]");if(b)starta(+b.dataset.l)};$("rHome").onclick=()=>hem();
  const slut=(l,s,txt)=>{data.stars[l]=Math.max(data.stars[l]||0,s);save();stopp();$("rStj").innerHTML=stj(s);$("rRub").textContent=s===3?"Perfekt!":s===2?"Bra jobbat!":"Bra kämpat!";$("rTxt").textContent=txt;$("rIgen").onclick=()=>starta(l);visa("result");if(s===3){ljud("fanfare");konfetti()}else ljud("chime")};
  return{data,save,visa,hem,slut}}
export function konfetti(){if(lugn())return;const f=["#3D8BFD","#FF9F43","#2BB673","#FFC93C","#7B61FF","#FF6B6B"],c=$("fx"),x=c.getContext("2d"),d=devicePixelRatio||1,W=innerWidth,H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);c.hidden=false;
  const p=Array.from({length:150},(_,i)=>({x:W/2+(Math.random()-.5)*120,y:H*.3,u:(Math.random()-.5)*16,v:-Math.random()*15-4,r:Math.random()*7+5,c:f[i%6],a:Math.random()*6,w:(Math.random()-.5)*.4}));let t=0;(function g(){x.clearRect(0,0,W,H);p.forEach(q=>{q.v+=.45;q.x+=q.u;q.y+=q.v;q.a+=q.w;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.c;x.fillRect(-q.r/2,-q.r/4,q.r,q.r/2);x.restore()});if(++t<150)requestAnimationFrame(g);else c.hidden=true})()}
/* uppläsning med enhetens egen svenska röst, bara när eleven trycker på 🔊 */
let rost=null;export const las=t=>{const S=window.speechSynthesis;if(!S)return;S.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,""));u.lang="sv-SE";rost=rost||S.getVoices().find(v=>/^sv/i.test(v.lang));if(rost)u.voice=rost;u.rate=.9;S.speak(u)};
las.kan="speechSynthesis"in window;las.tyst=()=>{try{speechSynthesis.cancel()}catch(e){}};
/* En runda uppdrag. klart(ok, första försöket?) avslutar ett uppdrag utan svarsknapp (sätt knapp:null). upp: [{q, h, extra:html, knapp, start(), svar() -> {ok,t} (får vara asynkron), ratt: text eller funktion, facit()}].
   Fel förklaras. Efter tre fel visas facit, och missade uppdrag kommer tillbaka sist i rundan. slut(rätt på första försöket, antal) */
export function runda({P,upp,slut,vid}){let ko=upp.map((u,i)=>({i,om:false})),nr=0,fors=0,klar=false,upptagen=false,dod=false,u=null;const res=[];
  const prick=()=>`<p class="steg" aria-label="Uppdrag ${Math.min(nr+1,ko.length)} av ${ko.length}">${ko.map((k,j)=>`<i class="${j<nr?(k.ok?"ok":"f"):j===nr&&!klar?"nu":""}"></i>`).join("")}</p>`;
  const visa=()=>{u=upp[ko[nr].i];fors=0;klar=false;P.innerHTML=`${prick()}<div class="rub"><h2>${u.q}</h2>${las.kan?`<button type="button" class="hor" data-las aria-label="Läs upp">🔊</button>`:""}</div><div class="kort" id="hj" role="status">${u.h}</div>${u.extra||""}<div class="knappar ner"><button class="b" data-r="svara"${u.knapp===null?" hidden":""}>${u.knapp||"Klar"}</button><button class="b" data-r="nasta" hidden>Nästa</button></div>`;P.scrollTop=0;vid&&vid(u);u.start&&u.start()};
  const sag=(t,kl="")=>{const h=$("hj");if(h){h.className="kort "+kl;h.innerHTML=t;h.scrollIntoView({block:"nearest"})}};
  const klart=(ok,forst=true)=>{if(klar||dod)return;las.tyst();klar=true;const k=ko[nr],f=ok&&forst&&fors===0;k.ok=f;if(!k.om)res[k.i]=f;if(!f&&!k.om)ko.push({i:k.i,om:true});ljud(ok?"ok":"chime");nr++;if(!ok&&u.facit)u.facit();sag(`<b class="r">${ok?"Rätt!":u.felrub||"Så här kan man göra"}</b>${typeof u.ratt==="function"?u.ratt():u.ratt}`,ok?"ok":"");P.querySelector(".steg").outerHTML=prick();P.querySelector("[data-r=svara]").hidden=true;const n=P.querySelector("[data-r=nasta]");n.hidden=false;n.textContent=nr>=ko.length?"Se resultatet":"Nästa";n.focus({preventScroll:true})};
  const tryck=async e=>{if(e.target.closest("[data-las]")){las(u.q+". "+$("hj").innerText);return}const b=e.target.closest("[data-r]");if(!b||upptagen||dod)return;if(b.dataset.r==="nasta"){if(nr>=ko.length)slut(res.filter(Boolean).length,upp.length);else visa();return}
    upptagen=true;b.disabled=true;let s;try{s=await u.svar()}finally{upptagen=false;b.disabled=false}if(dod||!s)return;if(s.ok)return klart(true);fors++;ljud("bad");if(fors>=3)return klart(false);sag(s.t,"fel")};
  P.addEventListener("click",tryck);visa();
  return{sag,klart,stang(){dod=true;las.tyst();P.removeEventListener("click",tryck)},get u(){return u},get nr(){return nr},get ko(){return ko},get klar(){return klar},get upptagen(){return upptagen}}}
export const stjarnor=(n,av)=>n>=av-1?3:n>=av/2?2:1;
