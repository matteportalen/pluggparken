/* Gemensam grund för övningar med nivåer: startskärm, rundor, knappsats, brickor, rättning, stjärnor och uppläsning.
   Används av talverkstan/, huvudrakning/, raknehandelser/, kalendern/, chansen/ och kluringar/. Utseendet ligger i ovning.css.
   Ovning.start({titel, ingress, nyckel, ikon, nivaer:[{id, namn, ex, c, antal, ny(i)}]}), id:n byts aldrig (stjärnorna sparas på dem).
   ny(i) ger en uppgift:
     id        text som skiljer uppgiften från andra i rundan
     fraga     instruktionen (html); las = det som läses upp, om det inte är frågan
     html      scenen, text eller funktion(G). ⟦0⟧ = sifferruta 0, ⟨0⟩ = plats 0 för en bricka
     ratt      rätta tal till sifferrutorna
     brickor   [{v, h, etikett}] att lägga på platserna; platser = antal; auto = bricka hamnar på första tomma plats (av brickans egna, pl:[…], om den har sådana);
               flera = en plats rymmer flera brickor; ordning = rätt värde per plats
     tryck(d,G)  körs när något med data-d trycks i scenen
     tom(G)    text om eleven inte är färdig, annars tomt
     kolla(G)  true eller false (förval: jämför med ratt eller ordning)
     tips(G)   ledtråd efter första felet; visa(G) lägger in rätt svar efter andra felet
     forkl     förklaring när det är klart (text eller funktion(G)); efter(el,G) körs efter varje ritning
     steg      nästa steg i samma uppgift, visas när det här är rätt */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const ljud=n=>{try{window.Ljud&&Ljud[n]&&Ljud[n]();}catch(e){}};
const text=v=>typeof v==="function"?v(G):v||"";
let O,data,G=null,toastT;
const spara=()=>{try{localStorage.setItem(O.nyckel,JSON.stringify(data));}catch(e){}};
const stj=n=>`<span class="stars" aria-label="${n} av 3 stjärnor">${[1,2,3].map(i=>i<=n?"★":'<span class="off">★</span>').join("")}</span>`;
function show(id){document.querySelectorAll(".screen").forEach(s=>s.hidden=s.id!==id);scrollTo(0,0);if(window.MPS)MPS.visa(id);}
function toast(m){const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600);}

function hem(){G=null;$("toast").hidden=true;if("speechSynthesis" in window)speechSynthesis.cancel();
  const L=O.nivaer,sum=L.reduce((s,l)=>s+(data.stars[l.id]||0),0),n=L.find(l=>(data.stars[l.id]||0)<3)||L[0];
  $("lvProg").textContent=`⭐ ${sum} / ${L.length*3}`;
  $("cta").innerHTML=`<span class="cta-pl" aria-hidden="true">▶</span><span class="cta-tx"><span class="cta-k">${sum?"Fortsätt":"Börja här"} · Nivå ${L.indexOf(n)+1}</span><span class="cta-m">${n.namn}</span></span><span class="cta-ch" aria-hidden="true">›</span>`;
  $("cta").onclick=()=>starta(n.id);
  $("levels").innerHTML=L.map((l,i)=>{const s=data.stars[l.id]||0;return`<button type="button" class="lv${s===3?" done":l===n?" next":""}" data-l="${l.id}" style="--c:${l.c}"><span class="nr">${i+1}</span>${stj(s)}<span class="ex">${l.ex}</span><b>${l.namn}</b></button>`;}).join("");
  show("home");}

function starta(id){const L=O.nivaer.find(l=>String(l.id)===String(id));if(!L)return;const antal=L.antal||6,u=[],sett=new Set();
  for(let i=0,n=0;u.length<antal;n++){const x=L.ny(i);if(sett.has(x.id)&&n<200)continue;sett.add(x.id);u.push(x);i++;}
  G={L,antal,kv:u,i:0,fel:0,klara:0,igen:0};show("game");nasta();}
function nasta(){if(G.i>=G.kv.length)return slut();
  G.missat=false;$("toast").hidden=true;$("dots").innerHTML=Array.from({length:G.antal},(_,i)=>`<i class="${i<G.klara?"done":i===G.klara?"on":""}"></i>`).join("");
  $("next").hidden=true;$("stage").className="stage";steg(G.kv[G.i]);if(G.kv[G.i].aterkommer)toast("Den här kommer tillbaka. Prova igen!");}
function steg(u){G.u=u;G.v=(u.ratt||[]).map(()=>"");G.p=Array.from({length:u.platser||0},()=>u.flera?[]:null);G.valt=null;G.sel=0;G.forsok=0;G.klar=false;G.felv=null;G.felp=null;G.d={};
  if(u.init)u.init(G);fb("");$("fraga").innerHTML=text(u.fraga);$("pad").hidden=!u.ratt;$("klar").hidden=!!u.ratt;rita();}
function fb(m,cls){const f=$("feedback");f.innerHTML=m;f.className="feedback"+(cls?" "+cls:"");}

function brickaH(j){const b=G.u.brickor[j];return b.h!=null?b.h:b.v;}
function rita(){const u=G.u,s=$("stage");
  s.innerHTML=text(u.html).replace(/⟦(\d+)⟧/g,(_,i)=>{i=+i;const cl=G.klar?(G.visat?"visad":"ratt"):G.felv&&G.felv[i]?"fel":i===G.sel?"vald":"";return`<button type="button" class="ruta ${cl}" data-r="${i}" ${G.klar?"disabled":""} aria-label="Svarsruta${G.v[i]!==""?": "+G.v[i]:""}">${G.v[i]===""?"&nbsp;":G.v[i]}</button>`;})
   .replace(/⟨(\d+)⟩/g,(_,i)=>{i=+i;const p=G.p[i],har=u.flera?p.length:p!=null,cl=(har?" har":"")+(G.klar?(G.visat?" visad":" ratt"):G.felp&&G.felp[i]?" fel":"")+(G.valt!=null&&!G.klar?" tar":"");
     return u.flera?`<div class="plats flera${cl}" role="button" tabindex="0" data-p="${i}">${p.map(j=>`<button type="button" class="bricka" data-b="${j}" ${G.klar?"disabled":""}>${brickaH(j)}</button>`).join("")}</div>`
      :`<button type="button" class="plats${cl}" data-p="${i}" ${G.klar?"disabled":""} aria-label="Plats ${i+1}">${har?brickaH(p):"&nbsp;"}</button>`;});
  const ute=j=>u.flera?!G.p.some(p=>p.includes(j)):!G.p.includes(j);
  $("bricklada").hidden=!u.brickor||G.klar||!u.brickor.some((_,j)=>ute(j));
  if(u.brickor)$("bricklada").innerHTML=u.brickor.map((b,j)=>`<button type="button" class="bricka${G.valt===j?" vald":""}" data-b="${j}" ${ute(j)?"":"disabled"} ${b.etikett?`aria-label="${b.etikett}"`:""}>${brickaH(j)}</button>`).join("");
  if(u.efter)u.efter(s,G);}

function tryckBricka(j){const u=G.u;if(G.klar)return;G.felp=null;
  if(u.flera&&G.p.some(p=>p.includes(j))){G.p.forEach((p,i)=>G.p[i]=p.filter(x=>x!==j));rita();return;}
  if(u.auto){const pl=u.brickor[j].pl;let i=pl?pl.find(k=>G.p[k]==null):G.p.indexOf(null);if(pl&&i==null)i=pl[pl.length-1];if(i>=0){G.p[i]=j;ljud("klick");}}else G.valt=G.valt===j?null:j;rita();}
function tryckPlats(i){const u=G.u;if(G.klar)return;G.felp=null;
  if(G.valt!=null){if(u.flera)G.p[i].push(G.valt);else G.p[i]=G.valt;G.valt=null;}
  else if(!u.flera&&G.p[i]!=null)G.p[i]=null;
  else toast(u.auto?"Tryck på en bricka.":"Tryck först på en bricka och sedan på platsen.");
  rita();}
function tangent(k){const u=G&&G.u;if(!u||!u.ratt||G.klar)return;const i=G.sel;
  if(k==="ok"){const t=G.v.indexOf("");if(t>=0){if(G.v[i]===""){toast("Skriv ett tal i rutan.");}G.sel=t;rita();return;}kolla();return;}
  if(G.felv&&G.felv[i]){if(k!=="del")G.v[i]="";G.felv[i]=false;}
  G.v[i]=k==="del"?G.v[i].slice(0,-1):G.v[i].length<4?(G.v[i]==="0"?"":G.v[i])+k:G.v[i];rita();}

const varde=(i)=>{const p=G&&G.p[i];return p==null?null:G.u.brickor[p].v;};
function kolla(){const u=G.u;if(!u||G.klar)return;
  const tom=u.tom?u.tom(G):u.platser&&!u.flera&&G.p.includes(null)?"Lägg en bricka på varje plats först.":u.flera&&u.brickor.some((_,j)=>!G.p.some(p=>p.includes(j)))?"Lägg ut alla brickor först.":"";
  if(tom){toast(tom);return;}
  let ok;if(u.kolla)ok=u.kolla(G);
  else if(u.ratt){G.felv=u.ratt.map((r,i)=>+G.v[i]!==r);ok=!G.felv.some(Boolean);}
  else{G.felp=u.ordning.map((r,i)=>u.flera?G.p[i].some(j=>u.brickor[j].till!==i):varde(i)!==r);ok=!G.felp.some(Boolean);}
  if(ok){G.felv=G.felp=null;if(u.steg){ljud("ok");const f=text(u.forkl);steg(typeof u.steg==="function"?u.steg(G):u.steg);fb("Rätt! "+f,"ok");return;}fardig(false);return;}
  G.fel++;G.missat=true;G.forsok++;ljud("bad");
  if(G.forsok>=2){visaSvar();return;}
  if(G.felv)G.sel=Math.max(0,G.felv.indexOf(true));rita();fb(text(u.tips)||"Inte riktigt. Titta en gång till.","fel");}
function visaSvar(){const u=G.u;G.felv=G.felp=null;
  if(u.visa)u.visa(G);else if(u.ratt)G.v=u.ratt.map(String);
  else if(u.flera)G.p=u.ordning.map((_,i)=>u.brickor.map((b,j)=>b.till===i?j:-1).filter(j=>j>=0));
  else{const tagna=new Set();G.p=u.ordning.map(r=>{const j=u.brickor.findIndex((b,j)=>b.v===r&&!tagna.has(j));tagna.add(j);return j;});}
  if(u.steg){const f=text(u.forkl);steg(typeof u.steg==="function"?u.steg(G):u.steg);fb("Så här ska det vara. "+f,"fel");return;}
  fardig(true);}
function fardig(visat){const u=G.u;G.klar=true;G.visat=visat;rita();$("pad").hidden=$("klar").hidden=true;
  $("stage").classList.toggle("ok",!visat);const f=text(u.forkl);
  if(visat)fb("Så här är det: "+f,"fel");else{ljud(window.Ljud&&Ljud.chime?"chime":"ok");fb((G.missat?"Nu stämmer det! ":pick(["Rätt! ","Precis! ","Snyggt! "]))+f,"ok");}
  if(G.missat&&G.igen<3){G.igen++;G.kv.push(Object.assign({},G.kv[G.i],{aterkommer:true}));}else G.klara++;
  $("next").hidden=false;$("next").focus({preventScroll:true});
  const y=$("next").getBoundingClientRect();if(y.bottom>innerHeight)$("next").scrollIntoView({block:"end",behavior:reduced()?"auto":"smooth"});}

function slut(){$("toast").hidden=true;const st=G.fel===0?3:G.fel<=2?2:1,id=G.L.id,old=data.stars[id]||0;data.stars[id]=Math.max(old,st);data.played=(data.played||0)+1;spara();
  $("rTitle").textContent=st===3?"Alla rätt direkt!":"Bra jobbat!";$("rBig").innerHTML=stj(st);
  $("rSub").textContent=G.fel?`${G.antal} uppgifter. Du svarade fel ${G.fel} ${G.fel===1?"gång":"gånger"}.${st>old&&old?" Nytt rekord!":""}`:`${G.antal} uppgifter utan ett enda fel.`;
  show("result");if(st===3||st>old){ljud("fanfare");konfetti();}}

function lasUpp(){if(!G)return;if(!("speechSynthesis" in window))return toast("Uppläsning fungerar inte i den här webbläsaren.");
  const r=speechSynthesis.getVoices(),v=r.find(x=>/^sv/i.test(x.lang));if(!v&&r.length)return toast("Den här datorn har ingen svensk röst för uppläsning.");
  const e=document.createElement("div");e.innerHTML=G.u.las?text(G.u.las):text(G.u.fraga).replace(/<br>/g," ");
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(e.textContent.replace(/−/g," minus ").replace(/·/g," gånger "));u.lang="sv-SE";if(v)u.voice=v;u.rate=.9;speechSynthesis.speak(u);}

function konfetti(){if(reduced())return;const cols=["#3D8BFD","#FF9F43","#2BB673","#FFC93C","#7B61FF","#FF6B6B"],c=$("fx"),x=c.getContext("2d"),d=devicePixelRatio||1,W=innerWidth,H=innerHeight;
  c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);c.hidden=false;
  const P=Array.from({length:150},()=>({x:W/2+(Math.random()-.5)*120,y:H*.3,vx:(Math.random()-.5)*16,vy:-Math.random()*15-4,r:Math.random()*7+5,c:pick(cols),a:Math.random()*6,va:(Math.random()-.5)*.4})),t0=performance.now();
  (function f(now){x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=.45;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore();});if(now-t0<2800)requestAnimationFrame(f);else c.hidden=true;})(t0);}

function start(o){O=o;data={stars:{}};try{data=Object.assign({stars:{}},JSON.parse(localStorage.getItem(o.nyckel)||"{}"));}catch(e){}
  $("ovning").innerHTML=`<section id="home" class="screen"><div class="hero"><div class="hbild" aria-hidden="true">${o.bild}</div><div><h1>${o.titel}</h1><p>${o.ingress}</p></div></div>
   <button class="cta" id="cta" type="button"></button><div class="sec-lbl"><span>Alla nivåer</span><span class="sec-pr" id="lvProg"></span></div><div class="levels" id="levels"></div></section>
  <section id="game" class="screen" hidden><div class="gtop"><button class="back" id="quit" type="button">← Avsluta</button><span class="dots" id="dots"></span><button class="spk" id="spk" type="button" aria-label="Läs upp">🔊</button></div>
   <p class="fraga" id="fraga"></p><div class="stage" id="stage"></div><div class="feedback" id="feedback" aria-live="polite"></div><div class="bricklada" id="bricklada" hidden></div>
   <button class="go" id="klar" type="button">Klar ✓</button><div class="pad" id="pad" hidden>${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-k="${n}">${n}</button>`).join("")}<button type="button" data-k="del" aria-label="Sudda">⌫</button><button type="button" data-k="0">0</button><button type="button" data-k="ok" class="okbtn">OK</button></div>
   <button class="go" id="next" type="button" hidden>Nästa ➜</button></section>
  <section id="result" class="screen result" hidden><h2 id="rTitle"></h2><div class="rbig" id="rBig"></div><p class="rsub" id="rSub"></p><button class="go" id="rAgain" type="button">Spela igen</button><button class="big" id="rHome" type="button">Välj en annan nivå</button></section>
  <div class="toast" id="toast" role="status" hidden></div><canvas id="fx" hidden></canvas>`;
  $("levels").onclick=e=>{const b=e.target.closest("[data-l]");if(b)starta(b.dataset.l);};
  $("quit").onclick=$("rHome").onclick=hem;$("rAgain").onclick=()=>starta(G.L.id);$("spk").onclick=lasUpp;$("klar").onclick=kolla;
  $("next").onclick=()=>{if(G){G.i++;nasta();}};
  $("pad").onclick=e=>{const b=e.target.closest("[data-k]");if(b)tangent(b.dataset.k);};
  $("bricklada").onclick=e=>{const b=e.target.closest("[data-b]");if(b)tryckBricka(+b.dataset.b);};
  $("stage").onclick=e=>{const b=e.target.closest("[data-r],[data-b],[data-p],[data-d]");if(!b||!G||G.klar)return;const d=b.dataset;
    if(d.r!=null){G.sel=+d.r;rita();}else if(d.b!=null&&G.valt==null)tryckBricka(+d.b);else if(d.p!=null||d.b!=null)tryckPlats(+(b.closest("[data-p]")).dataset.p);
    else{G.u.tryck(d.d,G);rita();}};
  document.addEventListener("keydown",e=>{if(!G||$("game").hidden||e.ctrlKey||e.metaKey)return;
    if(e.target.matches&&e.target.matches("[role=button]")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.target.click();return;}
    if(!G.u.ratt||G.klar)return;
    if(/^[0-9]$/.test(e.key))tangent(e.key);else if(e.key==="Backspace"){e.preventDefault();tangent("del");}else if(e.key==="Enter"&&!(e.target.closest&&e.target.closest("#quit,#spk,a"))){e.preventDefault();tangent("ok");}});
  if("speechSynthesis" in window)speechSynthesis.getVoices();
  hem();}
window.Ovning={start,rnd,pick,shuffle,varde,toast,reduced,get G(){return G;},_test:{kolla,tangent,rita}};
})();
