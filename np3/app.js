/* Nationella prov: sidorna och provmotorn. Uppgifterna finns i uppgifter.js och övningsproven i prov.js.
   Samma motor kör den dolda sidan gamla-prov/ (GAMLA), där gamla.js har de riktiga proven. */
"use strict";
const $=s=>document.querySelector(s),app=$("#app");
const LS={las(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},spara(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* np3-resultat {nyckel:{r,t,d}} (nycklar "prov1-C", "blandat", "ova-tid"; gamla prov: "2019-C", "gammalt-blandat"; äldre: "ova-C")
   np3-omraden {område:{r,t,s:[senaste, 1 = rätt direkt]}} och {"f:färdighet":{r,t,s,v,d}}, v = behöver övas (se fardigheter.js)
   np3-pagar {nyckel: omgång}, påbörjade omgångar på den här enheten
   np3-svar och np3-rit skrivs inte längre, men gamla svar och ritningar läses */
const RES="np3-resultat",OMK="np3-omraden",PAG="np3-pagar",SED="np3-sedda",LAGE="np3-lage";
const AR=Object.keys(PROV).map(Number).sort((a,b)=>GAMLA?b-a:a-b);
const nyckel=(y,b)=>(GAMLA?"":"prov")+y+"-"+b,delAv=k=>[k.replace("prov","").split("-")[0],k.split("-")[1]]; /* "prov1-B" och "2019-B" */
const provNamn=k=>{const[y,b]=delAv(k);return`${GAMLA?y:"Övningsprov "+y} · ${PROV[y][b]}`};
const BLANDAT=GAMLA?"gammalt-blandat":"blandat",STARTNAMN=GAMLA?"Gamla nationella prov":"Nationella prov",PROVNAMN=GAMLA?"Gamla prov":"Övningsprov";
/* Båda sidorna delar np3-pagar. Var och en visar bara sina egna omgångar. */
const harHemma=o=>o.ids.some(id=>!id.startsWith("g:"))===GAMLA&&o.ids.every(hamta);
const hamta=id=>{if(!id.startsWith("g:"))return BANK[id];const[,o,s,n]=id.split(":");return OMR[o]&&OMR[o][3][s]?nyUppgift(o,s,+n):null};
const nyttFro=()=>Math.floor(Math.random()*2**31);
const barnSjalv=q=>q.fields.every(f=>f.k==="self");
let K=null; /* omgången som körs */
let lage=localStorage.getItem(LAGE)==="prov"?"prov":"ova";

/* ---------- ljud, läsa upp, konfetti ---------- */
const lj=n=>{try{window.Ljud&&Ljud[n]&&Ljud[n]()}catch(e){}};
let rost=null;const hittaRost=()=>{try{rost=speechSynthesis.getVoices().find(v=>/^sv/i.test(v.lang))||null}catch(e){}};
if("speechSynthesis"in window){hittaRost();speechSynthesis.onvoiceschanged=hittaRost}
function las(el){
  if(!("speechSynthesis"in window))return toast("Uppläsning fungerar inte i den här webbläsaren.");
  if(speechSynthesis.speaking){speechSynthesis.cancel();return}
  hittaRost();if(!rost&&speechSynthesis.getVoices().length)return toast("Den här enheten har ingen svensk röst för uppläsning.");
  const c=el.cloneNode(true);c.querySelectorAll(".tips,.facit,svg,textarea,.palett,.stapknapp,.knuff,.pm,.moln+*>.x,.egenupp").forEach(x=>x.remove());
  c.querySelectorAll(".frac").forEach(x=>x.replaceWith(x.children[0].textContent+" delat med "+x.children[1].textContent));
  c.querySelectorAll("input,select").forEach(x=>x.replaceWith(" … "));c.querySelectorAll("p,li,br,button,.sub,td,th,.moln span,.kort span,.exempel").forEach(x=>x.append(". "));
  const t=c.textContent.replace(/·/g," gånger ").replace(/−/g," minus ").replace(/=/g," är lika med ").replace(/</g," är mindre än ").replace(/>/g," är större än ").replace(/(\d+)\.(\d\d)\b/g,"$1 $2").replace(/\bkr\b/g,"kronor").replace(/\bcm\b/g,"centimeter").replace(/\bdl\b/g,"deciliter").replace(/\s+/g," ").replace(/([.?!])(\s*\.)+/g,"$1");
  const u=new SpeechSynthesisUtterance(t);u.lang="sv-SE";if(rost)u.voice=rost;u.rate=.9;speechSynthesis.speak(u);
}
const tyst=()=>{try{speechSynthesis.cancel()}catch(e){}};
let tT;function toast(t){const e=$("#toast");e.textContent=t;e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,3200)}
function konfetti(){lj("fanfare");if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const c=$("#fx"),x=c.getContext("2d"),d=devicePixelRatio||1,W=innerWidth,H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);c.hidden=false;
  const p=Array.from({length:130},()=>({x:W/2+(Math.random()-.5)*160,y:H*.3,vx:(Math.random()-.5)*16,vy:-Math.random()*14-4,r:Math.random()*7+5,c:["#2456D6","#FFD84D","#1E9E5E","#EA5547","#F3B7D2"][Math.floor(Math.random()*5)],a:Math.random()*6,v:(Math.random()-.5)*.4})),t0=performance.now();
  (function f(n){x.clearRect(0,0,W,H);p.forEach(q=>{q.vy+=.45;q.vx*=.99;q.x+=q.vx;q.y+=q.vy;q.a+=q.v;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.c;x.fillRect(-q.r/2,-q.r/4,q.r,q.r/2);x.restore()});if(n-t0<2600)requestAnimationFrame(f);else c.hidden=true})(t0)}

/* ---------- omgångar ---------- */
function sparaOmgang(){
  if(!K)return;const a=LS.las(PAG,{});
  if(K.klar)delete a[K.nyckel];
  else{const s={};K.ids.forEach((id,i)=>{const q=K.q[i];s[i]=(K.svar[i]||[]).map((x,j)=>q.fields[j].k==="self"?null:x)}); /* förklaringar i fri text sparas inte */
    a[K.nyckel]={typ:K.typ,nyckel:K.nyckel,namn:K.namn,lage:K.lage,ids:K.ids,svar:s,res:K.res,fel1:K.fel1,av:K.av,upp:K.upp,kan:K.kan,fard:K.fard,i:K.i,omr:K.omr,n:K.n,d:Date.now()}}
  const l=Object.entries(a).sort((x,y)=>y[1].d-x[1].d).slice(0,8);LS.spara(PAG,Object.fromEntries(l));
}
/* res[i] = rättad (lista per fält), fel1[i] = blev fel första gången, av[i] = uppgift i som kommer tillbaka från plats av[i] */
function nyOmgang(o){K={svar:{},res:{},fel1:{},av:{},upp:{},kan:[],i:0,lage,klar:false,...o};K.n=K.n||K.ids.length;K.q=K.ids.map(hamta);if(K.q.some(q=>!q)){K=null;return false}K.ids.forEach((_,i)=>K.svar[i]=K.svar[i]||K.q[i].fields.map(()=>null));return true}
function starta(o){nyOmgang(o);sparaOmgang();ga("#/kor")}
function fortsatt(k){const a=LS.las(PAG,{})[k];if(a&&nyOmgang(a)){ga("#/kor");return true}return false}
/* Svar som eleven skrev på den gamla sidan (np3-svar, före dec 2026) */
function gammaltSvar(k){const a=(LS.las("np3-svar",{})[k]||{}).a;if(!GAMLA||!a||!EXAMS[k])return null;const s={};let n=0;Object.entries(a).forEach(([p,v])=>{const[qi,fi]=p.split(":").map(Number),q=EXAMS[k][qi];if(!q||q.ny||!q.fields[fi]||q.fields[fi].k==="self"||tomt(v))return;const f=q.fields[fi];(s[qi]=s[qi]||q.fields.map(()=>null))[fi]=["mc","sel"].includes(f.k)?+v:v;n++});return n?s:null}
function startaProv(k,om){const l=EXAMS[k];const o={typ:"prov",nyckel:k,namn:provNamn(k),ids:l.map(q=>q.id)};if(om)o.svar=gammaltSvar(k)||{};starta(o)}

/* Blandat prov av egna uppgifter: sorter som inte varit med på länge först, aldrig samma sort två gånger om det går. */
const sorter=o=>{const sedda=LS.las(SED,[]),ny=x=>{const i=sedda.indexOf(x);return i<0?1e9:i};return shuf(Object.keys(OMR[o][3]).map(s=>o+":"+s)).sort((a,b)=>ny(b)-ny(a))};
const minnsSedda=ids=>{const m=[...new Set(ids.map(x=>x.replace(/^g:(\w+:\w+):.*/,"$1")))];LS.spara(SED,[...m,...LS.las(SED,[]).filter(x=>!m.includes(x))].slice(0,600))};
function valjEget(n,omr){
  const grupp={};omr.forEach(o=>grupp[o]=sorter(o));
  const tur=shuf(omr.flatMap(o=>["rakna","prob"].includes(o)?[o,o]:[o])),val=[];let tomma=0;
  for(let k=0;val.length<n&&tomma<tur.length;k++){const x=grupp[tur[k%tur.length]].shift();if(!x){tomma++;continue}tomma=0;val.push(x)}
  return shuf(val).map(x=>`g:${x}:${nyttFro()}`);
}
function valjBlandat(n,omr){
  if(!GAMLA)return valjEget(n,omr);
  const sedda=new Set(LS.las(SED,[])),lik=new Set(),val=[],grupp={};
  omr.forEach(o=>{const a=shuf(Object.values(BANK).filter(q=>q.omr===o&&!barnSjalv(q)));grupp[o]=[...a.filter(q=>!sedda.has(q.id)),...a.filter(q=>sedda.has(q.id))]});
  /* ta från områdena i tur och ordning, räknehändelser och problemlösning lite oftare, precis som i proven */
  const tur=shuf(omr.flatMap(o=>["rakna","prob"].includes(o)?[o,o]:[o]));let tomma=0;
  for(let k=0;val.length<n&&tomma<tur.length;k++){const g=grupp[tur[k%tur.length]];let q;while((q=g.shift())&&q.lik&&lik.has(q.lik));if(!q){tomma++;continue}tomma=0;if(q.lik)lik.add(q.lik);val.push(q.id)}
  return shuf(val);
}
function valjNya(n,omr){
  const per={},ut=[],tur=shuf(omr);omr.forEach(o=>per[o]=sorter(o));
  for(let k=0;ut.length<n;k++){const o=tur[k%tur.length];if(!per[o].length)per[o]=sorter(o);ut.push(`g:${per[o].shift()}:${nyttFro()}`)}
  return shuf(ut);
}
const startaBlandat=(n,omr)=>{fro(nyttFro());const ids=valjBlandat(n,omr);minnsSedda(ids);starta({typ:"blandat",nyckel:BLANDAT,namn:"Blandat prov",omr,ids})};
/* Åtta uppgifter på en enda färdighet, det eleven inte sett på längst först */
function startaFard(id){
  fro(nyttFro());const F=FARD[id],sedda=LS.las(SED,[]),nr=x=>{const i=sedda.indexOf(x);return i<0?1e9:i},l=shuf(F.sorter).sort((a,b)=>nr(b)-nr(a)),ids=Array.from({length:8},(_,i)=>`g:${l[i%l.length]}:${nyttFro()}`);
  minnsSedda(ids);starta({typ:"ova",nyckel:"ova-f-"+id,namn:F.namn,omr:[...new Set(l.map(x=>x.split(":")[0]))],fard:id,ids,lage:"ova"});
}
const startaOva=(omr)=>{fro(nyttFro());const en=omr.length===1,ids=valjNya(8,omr);minnsSedda(ids);starta({typ:"ova",nyckel:en?"ova-"+omr[0]:"ova-allt",namn:en?OMR[omr[0]][0]:omr.length===OMRN.length?"Blandad övning":"Övning",omr,ids,lage:"ova"})};

/* ---------- små byggdelar ---------- */
const datum=d=>new Date(d).toLocaleDateString("sv-SE",{day:"numeric",month:"long"});
const lapp=(k,kort)=>{const r=LS.las(RES,{})[k];return r&&r.t?`<span class="lapp${r.r===r.t?" full":""}">${r.r===r.t?"⭐ ":""}${kort?"":"Senast "}${r.r} av ${r.t}</span>`:""};
const omrStat=o=>{const s=LS.las(OMK,{})[o];const a=s&&s.s||[];return a.length?{r:a.reduce((x,y)=>x+y,0),t:a.length}:null};
const prickar=o=>{const s=(LS.las(OMK,{})[o]||{}).s||[];return s.length?`<span class="prickar" role="img" aria-label="${s.filter(x=>x).length} av de senaste ${s.length} rätt">${s.slice(-10).map(x=>`<i class="${x?"j":""}"></i>`).join("")}</span>`:""};
const tillbaka=(h,t)=>`<a class="bak" href="${h}">← ${t}</a>`;
const lagesval=()=>`<div class="lage" role="radiogroup" aria-label="Hur vill du göra?"><button type="button" role="radio" data-lage="ova" aria-checked="${lage==="ova"}"><b>Öva</b><span>Se direkt om det blev rätt. Det du missar kommer tillbaka.</span></button><button type="button" role="radio" data-lage="prov" aria-checked="${lage==="prov"}"><b>Som på riktigt</b><span>Gör hela provet först. Rättas när du lämnar in.</span></button></div>`;
/* ---------- det här behöver du öva på ----------
   En färdighet hamnar här när minst 2 av de 4 senaste blev fel på första försöket, och försvinner efter 3 rätt i rad. */
const FMIN=2,FAV=4,FRAD=3;
function bokforFard(q,ok){
  const id=GAMLA?null:FARDAV[q.omr+":"+q.sort];if(!id)return;
  const a=LS.las(OMK,{}),o=a["f:"+id]||{r:0,t:0,s:[]};o.t++;if(ok)o.r++;o.s=[...(o.s||[]),ok?1:0].slice(-10);o.d=Date.now();
  if(o.v&&o.s.length>=FRAD&&o.s.slice(-FRAD).every(Boolean)){delete o.v;if(!K.kan.includes(id))K.kan.push(id)}
  else if(!ok&&o.s.slice(-FAV).filter(x=>!x).length>=FMIN){o.v=1;K.kan=K.kan.filter(x=>x!==id)}
  a["f:"+id]=o;LS.spara(OMK,a);
}
function svaga(){
  if(GAMLA)return[];const a=LS.las(OMK,{}),fel=o=>(o.s||[]).slice(-FAV).filter(x=>!x).length;
  return Object.keys(FARD).filter(id=>a["f:"+id]&&a["f:"+id].v).sort((x,y)=>fel(a["f:"+y])-fel(a["f:"+x])||(a["f:"+y].d||0)-(a["f:"+x].d||0)).slice(0,3);
}
const gemen=t=>t[0].toLowerCase()+t.slice(1);
function ovaMer(){
  const l=svaga();return l.length?`<section class="ovamer"><h2>Öva mer på</h2><div>${l.map(id=>`<div class="ovakort"><button type="button" data-fard="${id}"><i>${OMR[FARD[id].sorter[0].split(":")[0]][1]}</i><b>${FARD[id].namn}</b><span aria-hidden="true">→</span></button>${FARDLANK[id]?`<a href="../${FARDLANK[id][0]}">Eller öva i ${FARDLANK[id][1]} ${FARDLANK[id][2]}</a>`:""}</div>`).join("")}</div></section>`:"";
}
const kanNu=()=>(K.kan||[]).map(id=>`<p class="kannu">⭐ Nu går det bra med ${gemen(FARD[id].namn)}!</p>`).join("");

function pagaende(){
  const a=LS.las(PAG,{}),r=LS.las(RES,{}),l=Object.values(a).filter(harHemma).sort((x,y)=>y.d-x.d).slice(0,3).map(o=>{const g=o.lage==="prov"?Object.values(o.svar).filter(v=>v&&v.some(x=>!tomt(x))).length:Object.keys(o.res).filter(i=>i<o.n).length;return`<div class="forts"><button type="button" data-forts="${o.nyckel}"><span class="fi">▶</span><span><b>${o.namn}</b><small>${g} av ${o.n} uppgifter gjorda</small></span></button><button type="button" class="bort" data-bort="${o.nyckel}" aria-label="Ta bort ${o.namn}">✕</button></div>`});
  if(l.length<3)Object.entries(LS.las("np3-svar",{})).filter(([k])=>!a[k]&&!(r[k]&&r[k].v2)&&gammaltSvar(k)).sort((x,y)=>(y[1].t||0)-(x[1].t||0)).slice(0,3-l.length).forEach(([k])=>l.push(`<div class="forts"><button type="button" data-gammal="${k}"><span class="fi">▶</span><span><b>${provNamn(k)}</b><small>Du har svarat på några uppgifter</small></span></button></div>`));
  return l.length?`<section class="fsekt"><h2>Fortsätt där du var</h2><div class="fortsatt">${l.join("")}</div></section>`:"";
}

/* ---------- sidor ---------- */
const S1={};
const KORTB=[["#FFE98A","apple","Tal"],["#CFE6FA","house","Former"],["#DDF0CF","leaf","Mönster"],["#FBD9E7","strawberry","Problem"],["#E5DAF7","star","Chans"]];
S1.hem=()=>{
  if(GAMLA){app.innerHTML=`<div class="hem"><header class="topp"><h1>Gamla nationella prov</h1><p>Matematik, årskurs 3</p></header>${pagaende()}
  <p class="mer mitten"><a href="#/prov">📄 Gör ett gammalt prov</a><a href="#/blandat">🎲 Blandat prov av gamla uppgifter</a><a href="../">← Nationella prov</a></p>
  <p class="kalla">Proven för ${AR[AR.length-1]}–${AR[0]} kommer från <b>Skolverket</b> och är gjorda av PRIM-gruppen vid Stockholms universitet. Text och bilder är deras. Facit är skrivet här och jämfört med de officiella bedömningsanvisningarna.</p></div>`;return}
  app.innerHTML=`<div class="hem"><header class="topp"><h1>Nationella prov</h1><p>Matematik, årskurs 3</p></header>
  ${pagaende()}${ovaMer()}
  <div class="val3">
    <a class="stor3" href="#/prov"><span class="bildruta a"><i class="blad">C</i><i class="blad">D</i><i class="blad">B</i></span><b>Gör ett övningsprov</b><span>Fyra prov med sex delprov var, upplagda som de riktiga.</span></a>
    <a class="stor3" href="#/blandat"><span class="bildruta b">${KORTB.map(([c,b,n])=>`<i style="--c:${c}">${ST(b,"")}<em>${n}</em></i>`).join("")}</span><b>Blandat prov</b><span>Ett nytt prov varje gång. Välj hur långt och vad som ska vara med.</span></a>
    <a class="stor3" href="#/ova"><span class="bildruta c">${clockSVG(P([3,8,10]),P([0,15,30]))}${kort([4,7,2])}<span class="cc">${ST("apple","")}${ST("apple","")}<b>= 10</b></span></span><b>Öva på ett område</b><span>Välj det du vill bli bättre på. Nya uppgifter varje gång.</span></a>
  </div>
  <p class="kalla">Alla uppgifter är gjorda för Pluggparken och övar samma saker som de nationella proven. De riktiga proven som har släppts finns hos <a href="https://www.su.se/enheter/prim-gruppen/nationella-prov/arskurs-3" target="_blank" rel="noopener">PRIM-gruppen vid Stockholms universitet</a>.</p></div>`;
};
S1.prov=()=>{
  app.innerHTML=`<div class="smal bred">${tillbaka("#/",STARTNAMN)}<h1>${PROVNAMN}</h1><p class="ing">Välj ett delprov.${GAMLA?"":" Ett helt prov är alla sex delproven. Gör gärna ett om dagen."}</p>
  ${AR.map(y=>`<section class="ar"><h2>${GAMLA?y:"Prov "+y}</h2><div>${Object.entries(PROV[y]).map(([b,n])=>{const k=nyckel(y,b);return`<a href="#/prov/${k}"><i>${b}</i><span><b>${n}</b><small>${EXAMS[k].length} uppgifter</small></span>${lapp(k,1)}</a>`}).join("")}</div></section>`).join("")}</div>`;
};
S1.delprov=k=>{
  const[y,b]=delAv(k),l=EXAMS[k],om=[...new Set(l.map(q=>q.omr))],s=[...new Set(l.map(q=>q.sida))],pag=LS.las(PAG,{})[k];
  app.innerHTML=`<div class="smal">${tillbaka("#/prov",PROVNAMN)}<h1>${PROV[y][b]}</h1><p class="ing">${GAMLA?`Delprov ${b}, ${y}`:`Övningsprov ${y}, delprov ${b}`} · ${l.length} uppgifter ${lapp(k)}</p>
  ${GAMLA?`<div class="omslag">${s.slice(0,3).map(x=>`<img src="sidor/${k}-${x}.jpg" alt="Sida ${x} i provet">`).join("")}</div>`:""}
  <p class="taggar">${om.map(o=>`<span>${OMR[o][1]} ${OMR[o][0]}</span>`).join("")}</p>
  ${lagesval()}
  <button class="kn stor" data-start="${k}">${pag?"Börja om från början":"Starta"}</button>${pag?`<button class="kn stor vit" data-forts="${k}">Fortsätt på uppgift ${pag.i+1}</button>`:""}
  <p class="mer">${GAMLA?`<a href="#/sidor/${k}">📄 Se hela provet</a><a href="prov/${k}.pdf" target="_blank" rel="noopener">🖨️ Öppna som PDF</a>`:`<button type="button" class="lank" data-skrivprov="${k}">🖨️ Skriv ut provet med facit</button>`}</p></div>`;
};
let bl={n:12,omr:new Set(OMRN)};
S1.blandat=()=>{
  const rita=()=>{const alla=bl.omr.size===OMRN.length,mx=GAMLA?new Set(Object.values(BANK).filter(q=>bl.omr.has(q.omr)&&!barnSjalv(q)).map(q=>q.lik||q.id)).size:[...bl.omr].reduce((n,o)=>n+Object.keys(OMR[o][3]).length,0);
  app.innerHTML=`<div class="smal">${tillbaka("#/",STARTNAMN)}<h1>Blandat prov</h1><p class="ing">${GAMLA?`Riktiga uppgifter från ${AR[AR.length-1]}–${AR[0]}.`:"Nya uppgifter varje gång."} Samma sorts uppgift kommer aldrig två gånger i ett prov. ${lapp(BLANDAT)}</p>
  <h2>Hur långt?</h2><div class="langd" role="radiogroup">${[[6,"Kort"],[12,"Mellan"],[20,"Långt"]].map(([n,t])=>`<button type="button" role="radio" data-n="${n}" aria-checked="${bl.n===n}"><b>${t}</b><span>${Math.min(n,mx)} uppgifter</span></button>`).join("")}</div>
  <h2>Vad ska vara med? <button type="button" class="lank" data-alla>${alla?"Ta bort alla":"Välj alla"}</button></h2><div class="omrval">${OMRN.map(o=>`<button type="button" role="checkbox" aria-checked="${bl.omr.has(o)}" data-omr="${o}">${OMR[o][1]} ${OMR[o][0]}</button>`).join("")}</div>
  <h2>Hur vill du göra?</h2>${lagesval()}
  <button class="kn stor" data-blandat ${bl.omr.size?"":"disabled"}>${bl.omr.size?"Lotta ett prov":"Välj minst ett område"}</button>
  <p class="mer"><button type="button" class="lank" data-skriv="blandat" ${bl.omr.size?"":"disabled"}>🖨️ Skriv ut ett blandat prov</button></p></div>`};
  rita();app.onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.n){bl.n=+d.n;rita()}else if("alla"in d){bl.omr=new Set(bl.omr.size===OMRN.length?[]:OMRN);rita()}else if(d.omr){bl.omr.has(d.omr)?bl.omr.delete(d.omr):bl.omr.add(d.omr);rita()}
    else if("blandat"in d)startaBlandat(bl.n,OMRN.filter(o=>bl.omr.has(o)));else if(d.skriv){fro(nyttFro());skrivUt("Blandat prov",valjBlandat(bl.n,OMRN.filter(o=>bl.omr.has(o))).map(hamta))}else return;e.stopPropagation()};
};
S1.ova=()=>{
  const st=OMRN.map(o=>[o,omrStat(o)]).filter(x=>x[1]&&x[1].t>=4).sort((a,b)=>a[1].r/a[1].t-b[1].r/b[1].t),sv=st[0]&&st[0][1].r/st[0][1].t<.8?st[0][0]:null;
  app.innerHTML=`<div class="smal bred">${tillbaka("#/","Nationella prov")}<h1>Öva på ett område</h1><p class="ing">8 nya uppgifter varje gång. Du ser direkt om det blev rätt.</p>
  <div class="omrlista">${OMRN.map(o=>`<button type="button" data-ova="${o}" class="${o===sv?"tips1":""}"><i>${OMR[o][1]}</i><span><b>${OMR[o][0]}</b><small>${o===sv?"Den här kan du öva mer på":OMR[o][2]}</small>${prickar(o)}</span></button>`).join("")}<button type="button" data-ova="allt" class="allt"><i>🎲</i><span><b>Lite av allt</b><small>Uppgifter från alla områden</small></span></button></div>
  <h2>På papper</h2><p class="ing">Skriv ut nya uppgifter med facit på sista sidan.</p><div class="utskrift"><select class="in" id="uomr" aria-label="Område">${OMRN.map(o=>`<option value="${o}">${OMR[o][0]}</option>`).join("")}<option value="allt">Lite av allt</option></select><button type="button" class="kn vit" data-skriv="ova">🖨️ Skriv ut 8 uppgifter</button></div></div>`;
};
/* Hela provsidorna. Det eleven ritade på den gamla sidan visas ovanpå. */
S1.sidor=k=>{
  const[y,b]=delAv(k),s=[...new Set(EXAMS[k].map(q=>q.sida))],r=(LS.las("np3-rit",{})[k]||{}).r||{};
  app.innerHTML=`<div class="smal bred">${tillbaka("#/prov/"+k,PROV[y][b])}<h1>Hela provet</h1><p class="ing">Delprov ${b}, ${y}. <a href="prov/${k}.pdf" target="_blank" rel="noopener">Öppna som PDF för att skriva ut</a></p>${s.map(x=>`<div class="helsida"><img src="sidor/${k}-${x}.jpg" width="900" height="1273" loading="lazy" alt="Sida ${x}">${r[x]&&r[x].length?`<canvas data-sid="${x}" width="900" height="1273"></canvas>`:""}</div>`).join("")}</div>`;
  app.querySelectorAll("canvas[data-sid]").forEach(c=>{const x=c.getContext("2d");r[c.dataset.sid].forEach(d=>ritaStreck(x,d,900,1273))});
};
function ritaStreck(x,d,W,H){if(!d.p||!d.p.length)return;x.save();x.globalCompositeOperation=d.e?"destination-out":"source-over";x.strokeStyle=d.c||"#1D2B53";x.lineWidth=(d.w||3);x.lineCap=x.lineJoin="round";x.beginPath();d.p.forEach((q,i)=>i?x.lineTo(q[0]*W,q[1]*H):x.moveTo(q[0]*W,q[1]*H));if(d.p.length===1)x.lineTo(d.p[0][0]*W+.1,d.p[0][1]*H);x.stroke();x.restore()}

/* ---------- provmotorn ---------- */
const ST_=i=>{ /* status för siffran högst upp */
  if(K.res[i])return K.res[i].every(x=>x!==false)?K.fel1[i]?"sen":"ratt":"fel";
  return(K.svar[i]||[]).some((x,j)=>!tomt(x)&&(K.q[i].fields[j].k!=="sten"||x.some(Boolean)))?"gjord":""};
S1.kor=()=>{
  if(!K){const a=Object.values(LS.las(PAG,{})).filter(harHemma).sort((x,y)=>y.d-x.d)[0];if(!a||!nyOmgang(a)){ersatt("#/");return}}
  if(K.klar){ersatt("#/resultat");return}
  app.innerHTML=`<div class="kor"><div class="kortopp"><button type="button" class="rund" data-ut aria-label="Spara och avsluta">✕</button><div class="kornamn"><b>${K.namn}</b><span>${K.lage==="prov"?"Som på riktigt":"Öva"}</span></div><nav class="nummer" aria-label="Uppgifter"></nav><button type="button" class="rund verk" data-verktyg aria-label="Kladdpapper och uppställning" aria-expanded="false">✏️</button></div>
  <div class="korkropp"><main class="papper" id="papper"></main><aside class="verktyg" id="verktyg"></aside></div>
  <div class="korbotten"><div class="knappsats" hidden></div><div class="knapprad"></div></div></div>`;
  byggVerktyg();visaUppgift();new ResizeObserver(matBotten).observe($(".korbotten"));
};
const lossa=(rot)=>{rot.onpointerdown=rot.oninput=rot.onchange=null;rot.onclick=e=>{const s=e.target.closest("[data-sida]");if(s){const[x,y,a]=s.dataset.sida.split(","),g=s.closest("svg").querySelector(".lin");g.removeAttribute("hidden");g.setAttribute("transform",`translate(${x} ${y}) rotate(${a})`);g.classList.toggle("upp",Math.abs(a)>91)}}};
function ritaNummer(){
  const n=$(".nummer");if(!n)return;const fri=K.lage==="prov";
  n.innerHTML=K.ids.map((_,i)=>`<button type="button" class="${ST_(i)}${i===K.i?" nu":""}${i>=K.n?" igen":""}" data-ga="${i}" ${fri||K.res[i]||i<=K.i?"":"disabled"} aria-label="Uppgift ${i+1}${i===K.i?", du är här":""}">${i>=K.n?"↻":i+1}</button>`).join("");
  const a=n.querySelector(".nu");if(a)n.scrollTo({left:a.offsetLeft-n.clientWidth/2+24,behavior:"auto"});
}
let forsok=0;
function visaUppgift(){
  tyst();gomSats();forsok=0;const i=K.i,q=K.q[i],v=K.svar[i],p=$("#papper"),klar=K.lage==="ova"&&K.res[i];
  const igen=K.av[i]!=null,kall=q.prov?`${q.prov.slice(0,4)}, delprov ${q.prov[5]}, uppgift ${q.nr}`:"";
  p.className="papper"+(q.html.length>1800?" lang":"");
  p.innerHTML=`<div class="phuv"><span class="unr">${igen?"↻":i+1}</span><span class="okall">${igen?"<b>En gång till</b> ":""}${OMR[q.omr][1]} ${OMR[q.omr][0]}${kall?` <small>${kall}</small>`:""}</span><button type="button" class="rund las" data-las aria-label="Läs upp uppgiften">🔊</button></div><div class="uppg" id="uppg">${ritaUppgift(q,v,klar?{las:true,res:K.res[i]}:null)}</div><div class="facit" id="facit" aria-live="polite" hidden></div>`;
  laggUpp($("#uppg"),i,klar);
  if(klar){lossa($("#uppg"));visaFacit(q,K.res[i])}
  else{kopplaFalt($("#uppg"),q,v,j=>{sparaSnart();ritaNummer();if(K.lage==="ova"){const e=$("#uppg").querySelector(`[data-falt="${j}"].fel,input.fel[data-f="${j}"],select.fel[data-f="${j}"]`);e&&e.classList.remove("fel")}knappar()});
    if(!PEK){const f=p.querySelector(q.fields[0]&&q.fields[0].k==="col"?`[data-sv="${String(q.fields[0].a).length>=String(q.fields[0].x).length?String(q.fields[0].a).length-1:String(q.fields[0].x).length-1}"]`:"input.in");f&&f.focus({preventScroll:true})}}
  ritaNummer();knappar();verktygNy();window.scrollTo(0,0);p.classList.remove("in1");void p.offsetWidth;p.classList.add("in1");
}
let sT;const sparaSnart=()=>{clearTimeout(sT);sT=setTimeout(sparaOmgang,300)};
const svarat=i=>K.svar[i].some((x,j)=>!tomt(x)&&rattas(K.q[i].fields[j]));
function knappar(){
  const r=$(".knapprad");if(!r)return;const i=K.i,sist=i===K.ids.length-1,q=K.q[i];
  if(K.lage==="prov"){r.innerHTML=`<button type="button" class="kn vit" data-forra ${i?"":"disabled"}>←<span> Förra</span></button>${sist?`<button type="button" class="kn" data-lamna>Lämna in</button>`:`<button type="button" class="kn" data-nasta>Nästa →</button>`}`;return}
  if(K.res[i]){r.innerHTML=`<button type="button" class="kn gron" data-nasta>${sist?"Se resultatet":"Nästa →"}</button>`;return}
  if(barnSjalv(q)){r.innerHTML=`<button type="button" class="kn" data-jamfor>Jämför med ett exempel</button>`;return}
  r.innerHTML=`${forsok?`<button type="button" class="kn vit" data-visa>Visa svaret</button>`:""}<button type="button" class="kn" data-ratta ${svarat(i)?"":"disabled"}>${forsok?"Rätta igen":"Rätta"}</button>`;
}
function visaFacit(q,res){
  const f=$("#facit"),s=q.fields.some(x=>x.k==="self"),b=barnSjalv(q),ok=res.every(x=>x!==false);f.hidden=false;f.className="facit "+(b?"info":ok?"ratt":"fel");
  f.innerHTML=`<b>${b?"Jämför ditt svar med exemplet":ok?P(["Rätt!","Snyggt!","Precis!","Bra räknat!"]):"Så här kan du tänka"}</b><div>${q.facit}</div>${s&&!b?"<p><small>Jämför din förklaring med den här.</small></p>":""}`;
}
function ratta(slut){
  const i=K.i,q=K.q[i],r=gradeQ(q,K.svar[i]),ok=r.every(x=>x!==false);gomSats();
  if(ok||slut){
    if(!ok||forsok)K.fel1[i]=1;K.res[i]=r;
    const h=$("#uppg");h.innerHTML=ritaUppgift(q,K.svar[i],{las:true,res:r});laggUpp(h,i,true);lossa(h);visaFacit(q,r);if(ok&&!barnSjalv(q))lj("ok");
    if(!barnSjalv(q)&&K.fel1[i]&&K.av[i]==null)laggTillbaka(i);
    if(K.av[i]==null&&!barnSjalv(q)){bokfor(q.omr,!K.fel1[i]);bokforFard(q,!K.fel1[i])}
    ritaNummer();knappar();sparaOmgang();$("#facit").scrollIntoView({block:"nearest",behavior:"smooth"});const n=$(".knapprad .kn");n&&!PEK&&n.focus({preventScroll:true});
  }else{
    forsok++;K.fel1[i]=1;lj("bad");
    /* markera det som är fel, det som är rätt får stå kvar */
    r.forEach((x,j)=>{const e=$("#uppg").querySelector(`[data-falt="${j}"]`)||$("#uppg").querySelector(`[data-f="${j}"]`);if(!e||x===null)return;e.classList.remove("ratt","fel");e.classList.add(x?"ratt":"fel")});
    const t=r.filter(x=>x===false).length,tm=r.some((x,j)=>x===false&&tomt(K.svar[i][j])),f=$("#facit");f.hidden=false;f.className="facit nastan";
    f.innerHTML=`<b>Inte riktigt än</b><div>${tm?"Det saknas svar på något ställe. ":""}${r.filter(x=>x!==null).length>1&&!q.check?`Titta på ${t===1?"det rosa stället":"de rosa ställena"} och försök igen.`:tips(q)}</div>`;
    knappar();sparaOmgang();f.scrollIntoView({block:"nearest",behavior:"smooth"});
  }
}
const TIPS={tal:"Titta på hundratalen, tiotalen och entalen var för sig.",rakna:"Läs en gång till. Blir det fler eller färre? Är det lika många i varje?",huvud:"Räkna en gång till. Det ska bli lika mycket på båda sidor om likhetstecknet.",stall:"Börja med entalen. Glöm inte minnessiffran eller växlingen.",tid:"Tänk på klockan i steg: först till hel timme, sedan resten.",geo:"Titta på figuren en gång till och mät eller räkna varje del.",prob:"Rita eller skriv vad du vet. Ta ett steg i taget.",monst:"Leta efter det som upprepas.",data:"Läs av rad för rad och jämför med frågan."};
const tips=q=>TIPS[q.omr]+" Försök igen.";
/* Fel uppgifter kommer tillbaka i slutet. Nya uppgifter kommer tillbaka som en liknande med andra tal. */
function laggTillbaka(i){const q=K.q[i],id=q.fro!=null?`g:${q.omr}:${q.sort}:${nyttFro()}`:q.id,n=K.ids.length;K.ids.push(id);K.q.push(hamta(id));K.svar[n]=K.q[n].fields.map(()=>null);K.av[n]=i}
function bokfor(omr,ok){const a=LS.las(OMK,{}),o=a[omr]||{r:0,t:0,s:[]};o.t++;if(ok)o.r++;o.s=[...(o.s||[]),ok?1:0].slice(-20);a[omr]=o;LS.spara(OMK,a)}
function lamnaIn(){
  const t=K.ids.map((_,i)=>i).filter(i=>!barnSjalv(K.q[i])&&!svarat(i));
  if(t.length&&!K.fragat){K.fragat=true;const r=$(".knapprad");r.innerHTML=`<p class="fraga">${t.length===1?"En uppgift":t.length+" uppgifter"} saknar svar: ${t.map(i=>i+1).join(", ")}.</p><button type="button" class="kn vit" data-ga="${t[0]}">Gå till ${t[0]+1}</button><button type="button" class="kn" data-lamna>Lämna in ändå</button>`;return}
  K.ids.forEach((_,i)=>{K.res[i]=gradeQ(K.q[i],K.svar[i]);if(!barnSjalv(K.q[i])){if(K.res[i].includes(false))K.fel1[i]=1;bokfor(K.q[i].omr,!K.fel1[i]);if(svarat(i))bokforFard(K.q[i],!K.fel1[i])}});avsluta();
}
function avsluta(){
  K.klar=true;const m=[...Array(K.n).keys()].filter(i=>!barnSjalv(K.q[i])),r=m.filter(i=>!K.fel1[i]).length;K.r=r;K.t=m.length;
  const a=LS.las(RES,{}),f=a[K.nyckel];K.rekord=!!(f&&f.t&&r/m.length>f.r/f.t);a[K.nyckel]={r,t:m.length,d:Date.now(),v2:1};LS.spara(RES,a);sparaOmgang();K.ny=true;ersatt("#/resultat");
}
S1.resultat=()=>{
  if(!K||!K.klar){ersatt("#/");return}
  const m=[...Array(K.n).keys()],per={};m.forEach(i=>{if(barnSjalv(K.q[i]))return;const o=per[K.q[i].omr]=per[K.q[i].omr]||[0,0];o[1]++;if(!K.fel1[i])o[0]++});
  const om=Object.entries(per).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]),alla=K.r===K.t,and=K.r/K.t;
  app.innerHTML=`<div class="smal"><div class="betyg"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="b0"/><circle cx="60" cy="60" r="50" class="b1" stroke-dasharray="${(and*314.2).toFixed(1)} 315"/></svg><div><b>${K.r}</b><span>av ${K.t}</span></div></div>
  <h1 class="mitt">${alla?"Alla rätt!":and>=.8?"Riktigt bra!":and>=.5?"Bra jobbat!":"Bra att du övar!"}</h1><p class="ing mitt">${K.namn}. ${K.r} av ${K.t} uppgifter rätt${K.lage==="ova"?" på första försöket":""}.${K.rekord&&!alla?" Bättre än förra gången!":""}</p>
  ${kanNu()}${ovaMer()}<h2>Så gick det</h2><div class="omrres">${om.map(([o,[r,t]])=>`<div><span class="or1">${OMR[o][1]} <b>${OMR[o][0]}</b></span><span class="stapel1"><i style="width:${r/t*100}%"></i></span><span class="or2">${r} av ${t}</span>${r<t?`<button type="button" class="kn liten" data-ova="${o}">Öva mer</button>`:`<span class="ok1">✓</span>`}</div>`).join("")}</div>
  <h2>Alla uppgifter</h2><p class="ing">Tryck på en uppgift för att se svaret.</p><div class="gen">${m.map(i=>`<details><summary class="${barnSjalv(K.q[i])?"":K.fel1[i]?"fel":"ratt"}"><i>${barnSjalv(K.q[i])?"💬":K.fel1[i]?"✗":"✓"}</i><span>${i+1}. ${OMR[K.q[i].omr][0]}</span></summary><div class="papper" data-gen="${i}"></div></details>`).join("")}</div>
  <div class="slutkn">${K.typ==="prov"?`<button type="button" class="kn vit" data-start="${K.nyckel}">Gör provet igen</button>`:K.typ==="blandat"?`<button type="button" class="kn" data-igen>Lotta ett nytt prov</button>`:`<button type="button" class="kn" data-igen>8 nya uppgifter</button>`}<a class="kn vit" href="#/">Till startsidan</a></div></div>`;
  app.querySelectorAll("details").forEach(d=>d.ontoggle=()=>{const e=d.querySelector("[data-gen]");if(!d.open||e.innerHTML)return;const i=+e.dataset.gen,q=K.q[i];e.innerHTML=`<div class="uppg">${ritaUppgift(q,K.svar[i],{las:true,res:K.res[i]})}</div><div class="facit info"><b>Facit</b><div>${q.facit}</div></div>`;laggUpp(e.querySelector(".uppg"),i,true);lossa(e.querySelector(".uppg"))});
  if(K.ny){K.ny=false;try{window.MPS?MPS.visa("result"):window.MPMynt&&MPMynt.runda()}catch(e){}if(alla||K.rekord)konfetti();else lj("magic")}
};

/* ---------- knappsats (pekskärm) ---------- */
let mal=null;
function visaSats(el){
  const s=$(".knappsats");if(!s||!PEK)return;mal=el;const f="fri"in el.dataset?null:K.q[K.i].fields[+el.dataset.f],t=f&&f.k==="time";
  s.innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-k="${n}">${n}</button>`).join("")+`<button type="button" data-k="x" aria-label="Sudda">⌫</button><button type="button" data-k="0">0</button><button type="button" data-k="ok" class="ok">OK</button>`+(t?`<button type="button" data-k="." class="kolon" aria-label="Punkt mellan timmar och minuter">10<b>.</b>20 &ensp;Tryck för punkt</button>`:"");
  s.hidden=false;app.querySelectorAll(".pekad").forEach(x=>x.classList.remove("pekad"));el.classList.add("pekad");
  const fri="fri"in el.dataset;document.body.classList.add("sats");document.body.classList.toggle("satsfri",fri);matBotten();
  if(!fri)setTimeout(()=>visaOvanfor(el),40);
}
/* Sidan får alltid lika mycket luft nederst som knappsatsen är hög, annars går det inte att skrolla fram svaret */
function matBotten(){const b=$(".korbotten");if(b)document.documentElement.style.setProperty("--botten",b.offsetHeight+"px")}
/* Hela uppställningen ska synas ovanför knappsatsen om den får plats, annars rutan man skriver i */
function visaOvanfor(el){
  if(!el.isConnected||!$(".korbotten"))return;const upp=$(".kortopp").getBoundingClientRect().bottom+8,ner=$(".korbotten").getBoundingClientRect().top-12,t=el.closest("table.stall");
  let r=el.getBoundingClientRect();if(t){const q=t.getBoundingClientRect();if(q.height<=ner-upp)r=q}
  const d=r.bottom>ner?r.bottom-ner:r.top<upp?r.top-upp:0;if(d)scrollBy({top:d,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
}
function gomSats(){const s=$(".knappsats");if(s)s.hidden=true;document.body.classList.remove("sats","satsfri");matBotten();app.querySelectorAll(".pekad").forEach(x=>x.classList.remove("pekad"));mal=null}
function tryck(k){
  if(!mal||!mal.isConnected)return gomSats();const siff=mal.classList.contains("siff");
  if(k==="ok"&&mal.dataset.u)return uppNasta(mal);
  if(k==="ok"){const a=[...$("#papper").querySelectorAll("input.in:not(.txt):not([disabled])")],n=a.slice(a.indexOf(mal)+1).find(x=>!x.value);if(!siff&&n)n.focus();else{mal.blur();gomSats()}return}
  const m=mal;if(k==="x")m.value=siff?"":m.value.slice(0,-1);else if(siff)m.value=m.classList.contains("mk")&&m.value.length===1?m.value+k:k;else if(m.value.length<8){const f=K.q[K.i].fields[+m.dataset.f];m.value+=k;if(f&&f.k==="time"&&/^\d{3}$/.test(m.value)&&k!==".")m.value=m.value.slice(0,2)+"."+m.value.slice(2)}
  m.dispatchEvent(new Event("input",{bubbles:true}));
}

/* ---------- kladdpapper och uppställning ---------- */
const kladd={};let penna="#1D2B53",flik="kladd";
function byggVerktyg(){
  const v=$("#verktyg");v.innerHTML=`<div class="vflik" role="tablist"><button type="button" role="tab" data-flik="kladd">✏️ Kladda</button><button type="button" role="tab" data-flik="upp">🧮 Ställ upp</button><button type="button" class="rund vstang" data-verktyg aria-label="Stäng">✕</button></div>
  <div class="vkladd"><canvas id="kladd"></canvas><div class="vpenn">${[["#1D2B53","Mörk"],["#2456D6","Blå"],["#D8392F","Röd"]].map(([c,n])=>`<button type="button" data-penna="${c}" style="--c:${c}" aria-label="${n} penna"></button>`).join("")}<button type="button" data-penna="sudd" aria-label="Suddgummi" class="t">Sudd</button><button type="button" data-angra class="t">Ångra</button><button type="button" data-rensa class="t">Rensa</button></div></div>
  <div class="vupp"><table class="stall fri"></table><div class="vpenn"><button type="button" class="t" data-op>Byt till −</button><button type="button" class="t" data-nyupp>Töm</button></div><p>Skriv talen i rutorna. Börja räkna med entalen.</p></div>`;
  const c=$("#kladd");let d=null;const pkt=e=>{const r=c.getBoundingClientRect();return[+((e.clientX-r.left)/r.width).toFixed(4),+((e.clientY-r.top)/r.height).toFixed(4)]};
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);d={c:penna==="sudd"?"#000":penna,e:penna==="sudd"?1:0,w:penna==="sudd"?26:3,p:[pkt(e)]};(kladd[K.i]=kladd[K.i]||[]).push(d);ritaKladd()};
  c.onpointermove=e=>{if(d){d.p.push(pkt(e));ritaKladd()}};c.onpointerup=c.onpointercancel=()=>{d=null};
  new ResizeObserver(()=>{if(c.isConnected)ritaKladd()}).observe(c);friUpp("+");visaFlik();
}
function ritaKladd(){const c=$("#kladd");if(!c||!K)return;const r=c.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;const W=Math.round(r.width*d),H=Math.round(r.height*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext("2d");x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,r.width,r.height);(kladd[K.i]||[]).forEach(s=>ritaStreck(x,s,r.width,r.height))}
function friUpp(op){const c=(cl,n)=>`<td><input class="siff ${cl}" data-fri maxlength="${cl==="sv"?1:2}" inputmode="${PEK?"none":"numeric"}" autocomplete="off" aria-label="${n}"></td>`,rad=(cl,n)=>[3,2,1,0].map(()=>c(cl,n)).join("");$(".stall.fri").dataset.op=op;$(".stall.fri").innerHTML=`<tr><td></td>${rad("mk","Minnessiffra")}</tr><tr><td></td>${rad("tl","Första talet")}</tr><tr class="ln"><td>${op}</td>${rad("tl","Andra talet")}</tr><tr><td>=</td>${rad("sv","Svar")}</tr>`;$("button[data-op]").textContent="Byt till "+(op==="+"?"−":"+")}
function visaFlik(){$("#verktyg").dataset.flik=flik;document.querySelectorAll("[data-flik][role]").forEach(b=>b.setAttribute("aria-selected",b.dataset.flik===flik));document.querySelectorAll("[data-penna]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.penna===penna));ritaKladd()}
function verktygNy(){if($(".stall.fri"))friUpp($(".stall.fri").dataset.op||"+");ritaKladd()}

/* ---------- Ställ upp i uppgiften ----------
   Finns vid alla uppgifter där man ska göra en beräkning, även multiplikation och division, så att den inte avslöjar räknesättet.
   Steg 1: eleven väljer + eller − och skriver talen. Steg 2: räknar. Svaret följer med till svarsrutan.
   K.upp[i] = {o: öppen, op, a, b: talen, r: 1 i steg 2, m: minnessiffror, x: strukna, s: svarets siffror} */
const harUpp=q=>q.fields.length===1&&q.fields[0].k==="num"&&/Gör en beräkning|skriftlig räknemetod/.test(q.html);
const UW=3,UN=["Hundratal","Tiotal","Ental"];
function uppHTML(u,las){
  const pad=t=>t.padStart(UW," ").split(""),ruta=(cl,rad,j,v,namn)=>`<td><input class="siff ${cl}" data-u="${rad}" data-j="${j}" value="${v===" "?"":esc(v||"")}" ${las?"disabled":""} inputmode="${PEK?"none":"numeric"}" autocomplete="off" aria-label="${namn}, ${UN[j].toLowerCase()}"></td>`;
  const tal=(rad,t,namn)=>pad(t).map((d,j)=>ruta("",rad,j,d,namn)).join(""),mk=u.m.map((d,j)=>ruta("mk","m",j,d,"Minnessiffra")).join(""),op=u.op||"";
  if(las||u.r)return`<table class="stall"><tr><td></td>${mk}</tr><tr><td></td>${pad(u.a).map((d,j)=>`<td><button type="button" class="stryk${u.x[j]?" pa":""}" ${las||op==="+"||d===" "?"disabled":""} data-ux="${j}" aria-label="${d===" "?"":op==="+"?d:"Stryk siffran "+d}">${d}</button></td>`).join("")}</tr><tr class="ln"><td>${op}</td>${pad(u.b).map(d=>`<td>${d}</td>`).join("")}</tr><tr><td>=</td>${u.s.map((d,j)=>ruta("","s",j,d,"Svar i uppställningen")).join("")}</tr></table>${las?"":`<div class="uval"><button type="button" class="t" data-uandra>Ändra talen</button></div>`}`;
  return`<div class="uval" role="group" aria-label="Räknesätt">${["+","−"].map(x=>`<button type="button" class="t" data-uop="${x}" aria-pressed="${op===x}" aria-label="${x==="+"?"Addition":"Subtraktion"}">${x}</button>`).join("")}</div><table class="stall"><tr><td></td>${tal("a",u.a,"Första talet")}</tr><tr class="ln"><td>${op}</td>${tal("b",u.b,"Andra talet")}</tr></table><div class="uval"><button type="button" class="t mork" data-urakna ${helt(u.a)&&helt(u.b)&&op?"":"disabled"}>Räkna</button></div>`;
}
function laggUpp(rot,i,las){
  const q=K.q[i],u=K.upp[i];if(!harUpp(q)||las&&!(u&&u.r))return;
  const e=document.createElement("div");e.className="egenupp";e.innerHTML=las?uppHTML(u,true):`<button type="button" class="t uppkn" data-uoppna aria-expanded="${!!(u&&u.o)}">🧮 <span></span></button><div class="uyta"></div>`;
  rot.querySelector(".svar").before(e);if(!las)ritaUpp();
}
function ritaUpp(){const u=K.upp[K.i],e=$("#uppg .egenupp");if(!e)return;const o=!!(u&&u.o);e.querySelector(".uppkn span").textContent=o?"Göm uppställningen":"Ställ upp";e.querySelector(".uppkn").setAttribute("aria-expanded",o);e.querySelector(".uyta").innerHTML=o?uppHTML(u,false):""}
const uRuta=(rad,j=UW-1)=>$(`#uppg [data-u="${rad}"][data-j="${j}"]`);
function uppNasta(el){
  const u=K.upp[K.i],rad=el.dataset.u;
  if((rad==="a"||rad==="b")&&u[rad]&&!helt(u[rad])){uRuta(rad,UW-u[rad].length+u[rad].indexOf(" ")).focus();return} /* en ruta mitt i talet är tom */
  if(rad==="a"&&u.a){uRuta("b").focus();return}
  if(rad==="b"&&helt(u.a)&&helt(u.b)&&u.op){uppRakna();return}
  el.blur();gomSats();
}
function uppRakna(){const u=K.upp[K.i];u.r=1;ritaUpp();sparaSnart();uRuta("s").focus()}
/* Svaret följer med till svarsrutan när siffrorna sitter ihop, till exempel "163" men inte "1 3" */
function uppSvar(){
  const u=K.upp[K.i],t=u.s.map(x=>x||" ").join("").trim();if(/ /.test(t))return;
  const e=$("#uppg .svar input");e.value=t?String(+t):"";e.dispatchEvent(new Event("input",{bubbles:true}));
}
function uppKlick(d){
  const i=K.i;let u=K.upp[i];
  if("uoppna"in d){if(!u)u=K.upp[i]={o:0,op:"",a:"",b:"",r:0,m:["","",""],x:[0,0,0],s:["","",""]};u.o=u.o?0:1;gomSats();ritaUpp();if(u.o){const e=$("#uppg .egenupp"),y=e.getBoundingClientRect();if(y.bottom>$(".korbotten").getBoundingClientRect().top)e.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}}
  else if(d.uop){u.op=d.uop;ritaUpp();if(!u.a)uRuta("a").focus();else if(!u.b)uRuta("b").focus()}
  else if("urakna"in d)return uppRakna();
  else if("uandra"in d){u.r=0;u.m=["","",""];u.x=[0,0,0];const fanns=u.s.some(Boolean);u.s=["","",""];ritaUpp();if(fanns)uppSvar();uRuta("a").focus()}
  else if(d.ux!=null){u.x[d.ux]=u.x[d.ux]?0:1;$(`#uppg [data-ux="${d.ux}"]`).classList.toggle("pa")}
  sparaSnart();
}
/* Siffran stannar i rutan man valt, och markören går sedan till nästa tomma ruta åt höger. Står man på entalen och
   fortsätter skriva flyttas det man skrev nyss ett steg åt vänster: 5 och sedan 1 blir 51.
   Talet sparas som text där mellanslag är tomma rutor: "5 " är en femma på tiotalet. */
let fyller=false;
const helt=t=>/^\d+$/.test(t);
function talIn(c,j,t){
  const n=c.length-1,g=[...t.padStart(c.length," ")],ny=c[j].value.slice(-1);let nu=j;
  if(ny&&!/\d/.test(ny))c[j].value=g[j].trim();
  else if(ny){if(j===n&&fyller&&g[n]!==" "){if(g[0]===" "){g.shift();g.push(ny)}}else g[j]=ny;fyller=j===n;if(j<n&&g[j+1]===" ")nu=j+1}
  else if(j===n&&fyller){g.pop();g.unshift(" ")}
  else g[j]=" ";
  g.forEach((d,k)=>c[k].value=d.trim());if(nu!==j)c[nu].focus();
  return g.join("").trimStart();
}
function uppSkriv(t){
  const u=K.upp[K.i],rad=t.dataset.u,j=+t.dataset.j,v=t.value.replace(/\D/g,"");
  if(rad==="m"){t.value=u.m[j]=v.slice(0,2)}
  else if(rad==="s"){t.value=u.s[j]=v.slice(-1);uppSvar();if(t.value&&j&&!u.s[j-1])uRuta("s",j-1).focus()}
  else{u[rad]=talIn([0,1,2].map(k=>uRuta(rad,k)),j,u[rad]);$("#uppg [data-urakna]").disabled=!(helt(u.a)&&helt(u.b)&&u.op)}
  sparaSnart();
}

/* ---------- utskrift ---------- */
function skrivUt(namn,l){
  $("#print").innerHTML=`<header><h1>${namn}</h1><p>Namn: ${streck(14)}</p></header>${l.map((q,i)=>`<section><b class="pn">${i+1}</b><div class="uppg">${pappersUppgift(q)}</div></section>`).join("")}<div class="pfacit"><h1>Facit: ${namn}</h1>${l.map((q,i)=>`<div><b>${i+1}</b><div>${q.facit}</div></div>`).join("")}<p class="pfot">pluggparken.se · Nationella prov, matematik åk 3${l.some(q=>q.prov)?" · Gamla uppgifter: Skolverket / PRIM-gruppen":""}</p></div>`;
  const b=[...$("#print").querySelectorAll("img")].map(x=>x.complete?0:new Promise(r=>x.onload=x.onerror=r));Promise.all(b).then(()=>window.print());
}

/* ---------- navigering ---------- */
const ga=h=>{if(location.hash===h)visa();else location.hash=h},ersatt=h=>{history.replaceState(null,"",h);visa()};
function visa(){
  const h=location.hash.replace(/^#\/?/,"").split("/");tyst();app.onclick=null;$("#print").innerHTML="";
  let s=h[0]||"hem",a=h[1];
  if(s==="ova"&&GAMLA){location.href="../#/ova"+(a?"/"+a:"");return}
  if(s==="ova"&&a&&OMR[a]){history.replaceState(null,"","#/ova");startaOva([a]);return} /* direktlänk #/ova/tid */
  if(s==="prov"&&a)s=EXAMS[a]?"delprov":"prov";if(s==="sidor"&&!(GAMLA&&EXAMS[a]))s="prov";if(!S1[s])s="hem";
  if(s!=="resultat"&&s!=="kor"&&K&&K.klar)K=null;
  document.body.classList.toggle("korlage",s==="kor");document.body.classList.remove("verkoppen");S1[s](a);
  if(s!=="kor")window.scrollTo(0,0);document.title=(s==="delprov"?provNamn(a)+" – ":"")+STARTNAMN+" åk 3 – Pluggparken";
}
addEventListener("hashchange",()=>{sparaOmgang();visa()});
addEventListener("pagehide",()=>{if(K&&!K.klar)sparaOmgang()});
document.addEventListener("click",e=>{
  const b=e.target.closest("button,[data-ova]");if(!b||b.disabled||!app.contains(b))return;const d=b.dataset;
  if(d.lage){lage=d.lage;try{localStorage.setItem(LAGE,lage)}catch(x){}app.querySelectorAll("[data-lage]").forEach(x=>x.setAttribute("aria-checked",x===b));return}
  if(d.start)return startaProv(d.start,false);if(d.gammal){return startaProv(d.gammal,true)}
  if(d.forts)return void fortsatt(d.forts);
  if(d.bort){const a=LS.las(PAG,{});delete a[d.bort];LS.spara(PAG,a);if(K&&K.nyckel===d.bort)K=null;return S1.hem()}
  if(d.skrivprov)return skrivUt(provNamn(d.skrivprov)+" · Delprov "+delAv(d.skrivprov)[1],EXAMS[d.skrivprov].map(q=>hamta(q.id)));
  if(d.ova&&GAMLA){location.href="../#/ova"+(d.ova==="allt"?"":"/"+d.ova);return}
  if(d.fard)return startaFard(d.fard);
  if(d.ova)return startaOva(d.ova==="allt"?OMRN:[d.ova]);
  if(d.skriv==="ova"){const o=$("#uomr").value;fro(nyttFro());return skrivUt(o==="allt"?"Lite av allt":OMR[o][0],valjNya(8,o==="allt"?OMRN:[o]).map(hamta))}
  if("igen"in d)return K.typ==="blandat"?(lage=K.lage,startaBlandat(K.n,K.omr)):K.fard?startaFard(K.fard):startaOva(K.omr);
  if(!K||K.klar)return;
  if("uoppna"in d||d.uop||"urakna"in d||"uandra"in d||d.ux!=null)return uppKlick(d);
  if("las"in d)return las($("#uppg"));
  if("ut"in d){sparaOmgang();const t=K.typ;K=null;return ga(t==="prov"?"#/prov":"#/")}
  if(d.ga!=null){K.i=+d.ga;K.fragat=false;sparaOmgang();return visaUppgift()}
  if("forra"in d){K.i--;sparaOmgang();return visaUppgift()}
  if("nasta"in d){if(K.i===K.ids.length-1)return avsluta();K.i++;if(K.lage==="ova")while(K.i<K.ids.length-1&&K.res[K.i])K.i++;sparaOmgang();return visaUppgift()}
  if("lamna"in d)return lamnaIn();
  if("ratta"in d)return ratta(false);if("visa"in d)return ratta(true);if("jamfor"in d)return ratta(true);
  if("verktyg"in d){const o=document.body.classList.toggle("verkoppen");$("[data-verktyg]").setAttribute("aria-expanded",o);gomSats();return ritaKladd()}
  if(d.flik){flik=d.flik;return visaFlik()}
  if(d.penna){penna=d.penna;return visaFlik()}
  if("angra"in d){(kladd[K.i]||[]).pop();return ritaKladd()}if("rensa"in d){kladd[K.i]=[];return ritaKladd()}
  if("op"in d)return friUpp($(".stall.fri").dataset.op==="+"?"−":"+");if("nyupp"in d)return friUpp($(".stall.fri").dataset.op);
});
/* OK stänger knappsatsen redan när fingret går ner. Då kan Rätta hamna under fingret, så det trycket får inte räknas en gång till. */
let okNed=false;
document.addEventListener("click",e=>{if(!okNed)return;okNed=false;if(!e.target.closest("[data-k]")){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("pointerdown",e=>{const k=e.target.closest("[data-k]");okNed=!!k&&k.dataset.k==="ok";if(k){e.preventDefault();k.classList.add("ner");setTimeout(()=>k.classList.remove("ner"),110);tryck(k.dataset.k)}});
/* siffran markeras, så att en ny siffra alltid ersätter den gamla */
document.addEventListener("focusin",e=>{const s=e.target;if(!PEK&&s.matches(".siff"))setTimeout(()=>document.activeElement===s&&s.select(),0)});
document.addEventListener("click",e=>{if(!PEK&&e.target.matches(".siff"))e.target.select()});
document.addEventListener("focusin",e=>{if(e.target.matches(".kor input:not(.txt)"))visaSats(e.target);else if(e.target.matches("textarea,input,select"))gomSats()});
document.addEventListener("focusin",()=>{fyller=false});
document.addEventListener("pointerdown",e=>{if(e.target.matches(".siff"))fyller=false});
document.addEventListener("input",e=>{const t=e.target;if(t.dataset.u)return uppSkriv(t);if(!t.matches("[data-fri]"))return;const r=t.closest("tr"),a=[...r.querySelectorAll("input")],i=a.indexOf(t);
  if(t.classList.contains("tl")){r.dataset.n=talIn(a,i,r.dataset.n||"");return}
  t.value=t.value.replace(/\D/g,"");if(t.classList.contains("sv")){t.value=t.value.slice(-1);if(t.value)a[i-1]&&!a[i-1].value&&a[i-1].focus()}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.u){e.preventDefault();return uppNasta(e.target)}if(e.key!=="Enter"||!K||K.klar||!document.body.classList.contains("korlage")||e.target.matches("button,textarea,select"))return;
  const a=[...$("#papper").querySelectorAll("input.in:not([disabled])")],n=a[a.indexOf(e.target)+1];if(e.target.matches("input.in")&&n&&!n.value){n.focus();return}const b=$(".knapprad .kn:last-child");if(b&&!b.disabled){e.preventDefault();b.click()}});
if(K===null)visa();
