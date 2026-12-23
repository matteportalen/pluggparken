/* Kontinentaldrift: Tidsresan, Uppdrag och Pussla Pangaea. Globen ligger i glob.js. Beslut och källor: docs/kontinentdrift.md */
import {start,vec,lonlat,lugn} from "./glob.js?v=1";
const $=id=>document.getElementById(id),KEY="mattespel-kontinentdrift-v1",P=$("panel");
const data=(()=>{try{return Object.assign({stars:{}},JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){return{stars:{}}}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}},ljud=(n,...a)=>{try{Ljud[n](...a)}catch(e){}};
const SV=[15,59],NIV=[null,{n:"Tidsresan",t:"Dra i tiden. Följ Sverige, eller en egen plats, 500 miljoner år bakåt.",b:"tid"},{n:"Uppdrag",t:"Leta, gissa och mät på globen.",b:"uppdrag"},{n:"Pussla Pangaea",t:"Skjut ihop kontinenterna som de satt en gång.",b:"pussel"}];
const stjH=n=>[1,2,3].map(i=>i<=n?"★":'<span class="off">★</span>').join("");
let G=null,L=0,stada=null,lopnr=0;
function show(id){document.querySelectorAll(".screen").forEach(s=>s.hidden=s.id!==id);scrollTo(0,0);window.MPS&&MPS.visa(id)}
window.hem=()=>{stoppa();L=0;$("niv").innerHTML=[1,2,3].map(l=>`<button data-l="${l}"><img src="bilder/${NIV[l].b}.webp" alt="" width="640" height="400"><span><b>${NIV[l].n}</b><small>${NIV[l].t}</small>${l>1?`<i aria-label="${data.stars[l]||0} av 3 stjärnor">${stjH(data.stars[l]||0)}</i>`:""}</span></button>`).join("");show("home")};
$("niv").onclick=e=>{const b=e.target.closest("[data-l]");if(b)starta(+b.dataset.l)};
function stoppa(){lopnr++;if(stada){stada();stada=null}if(G){G.rensa();G.granser(false);G.ekvator(true)}P.onclick=P.oninput=null}
const topp=()=>{const h=$("game").getBoundingClientRect().top+scrollY;document.documentElement.style.setProperty("--top",h+"px")};addEventListener("resize",()=>L&&topp());
async function starta(l){stoppa();L=l;const nr=lopnr;P.innerHTML="";$("era").innerHTML="";show("game");topp();
  if(!G){const la=$("laddar");la.hidden=false;la.textContent="Laddar jorden …";try{G=await start($("glob"));}catch(e){console.warn(e);la.innerHTML=`Globen gick inte att starta. Kontrollera nätet.<button class="b">Försök igen</button>`;la.querySelector("button").onclick=()=>starta(l);$("glob").querySelectorAll("canvas,.namn").forEach(x=>x.remove());return}la.hidden=true;window.__kd.G=G}
  if(nr!==lopnr)return;[0,tidsresan,uppdrag,pussel][l]()}
window.starta=starta;
function slut(l,st,txt){data.stars[l]=Math.max(data.stars[l]||0,st);save();stoppa();$("rStj").innerHTML=stjH(st);$("rRub").textContent=st===3?"Perfekt!":st===2?"Bra jobbat!":"Bra kämpat!";$("rTxt").textContent=txt;$("rIgen").onclick=()=>starta(l);show("result");if(st===3){ljud("fanfare");konfetti()}else ljud("chime")}
$("rHome").onclick=()=>hem();

/* ---------- gemensamt ---------- */
const ar=t=>t<1?"I dag":`${Math.round(t)} miljoner år sedan`;
const grad=la=>{const a=Math.round(Math.abs(la));return a<4?"vid ekvatorn":`${a} grader ${la>0?"norr":"söder"} om ekvatorn`};
const klimat=la=>{const a=Math.abs(la);return a<15?"Där är det varmt året om.":a<33?"Så långt från ekvatorn är det ofta varmt och torrt.":a<58?"Så långt från ekvatorn finns sommar och vinter.":"Så nära polen är det kallt på vintern."};
const ERA=[{t:500,n:"Kambrium",r:"Livet finns i havet",x:"På land växer nästan ingenting. Sverige ligger på södra halvklotet, långt från där det är i dag."},
 {t:450,n:"Ordovicium",r:"Sverige under havet",x:"Ett grunt hav täcker stora delar av Sverige. Kalkstenen på Öland kommer från den här tiden."},
 {t:420,n:"Silur",r:"Korallrev på Gotland",x:"Sverige ligger nära ekvatorn. I det varma havet växer reven som i dag är Gotland."},
 {t:300,n:"Karbon",r:"Nästan ihop",x:"Kontinenterna trycks samman. Stora träskskogar blir till stenkol."},
 {t:250,n:"Perm och trias",r:"Pangaea",x:"Nästan allt land sitter ihop i en jättekontinent, Pangaea."},
 {t:200,n:"Trias och jura",r:"Pangaea spricker",x:"Mellan Nordamerika och Afrika spricker marken. Dinosaurier går på båda sidor."},
 {t:150,n:"Jura",r:"Ett smalt Atlanten",x:"Havet har runnit in i sprickan. Atlanten växer några centimeter om året."},
 {t:100,n:"Krita",r:"Indien är en ö",x:"Sydamerika har släppt från Afrika. Indien är på väg norrut över havet."},
 {t:50,n:"Paleogen",r:"Indien når Asien",x:"Indien närmar sig Asien i hög fart. När de möts pressas Himalaya upp."},
 {t:0,n:"Nutid",r:"Jorden i dag",x:"Kontinenterna rör sig fortfarande, ungefär lika fort som naglar växer."}];
const era=t=>ERA.reduce((b,e)=>Math.abs(e.t-t)<Math.abs(b.t-t)?e:b);
const rubrik=(a,b)=>{$("era").innerHTML=`<b>${a}</b><span>${b||""}</span>`};
const tidsreg=(utan,min=500)=>`<div class="tid ${utan?"utan":""}">${utan?"":`<button data-k="spela" aria-label="Spela upp">▶</button>`}<input type="range" id="sl" min="0" max="${min}" step="1" value="0" aria-label="Tid"><div class="skala"><span>${min} miljoner år sedan</span><span>i dag</span></div></div>`;
const synkSl=()=>{const s=$("sl");if(s){const m=+s.max;if(+s.value!==Math.round(m-G.T))s.value=m-G.T;s.setAttribute("aria-valuetext",ar(G.T))}};

/* ---------- 1. Tidsresan ---------- */
const BER_V=1;
const BERS=[
 {t:250,kam:[5,-5,3.5],rep:[["s0-1","Nu reser vi 250 miljoner år tillbaka i tiden. Titta på jorden. Alla kontinenter sitter ihop i en enda jättestor kontinent. Den heter Pangaea."],["s0-2","Runt Pangaea finns ett enda jättehav. Här kan man gå torrskodd från Afrika till Sydamerika."]]},
 {t:220,kam:[-10,8,3.1],rep:[["s1-1","Nu har det gått 30 miljoner år. Pangaea börjar spricka, mellan Nordamerika och Afrika. De första dinosaurierna har just dykt upp."]]},
 {t:170,kam:[-15,15,3.1],rep:[["s2-1","Sprickan blir bredare, och havet rinner in. Det är början på Atlanten. Nordamerika glider bort från Afrika, väldigt, väldigt långsamt."]]},
 {t:100,kam:[25,-25,3.5],rep:[["s3-1","Nu har Sydamerika också lossnat från Afrika. Titta på Indien. Det har slitit sig loss och är på väg norrut över havet, som en jättelik ö. Dinosaurierna lever fortfarande."]]},
 {t:42,kam:[78,18,2.9],rep:[["s4-1","Krasch! Indien krockar med Asien. Marken veckas och pressas uppåt, och bergen Himalaya börjar växa. Där finns i dag världens högsta berg."]]},
 {t:42,kam:[130,-52,3.2],rep:[["s4-2","Samtidigt lossnar Australien från Antarktis och börjar sin resa norrut."]]},
 {t:0,kam:[-20,25,3.5],rep:[["s5-1","Och så här ser jorden ut i dag. Men resan är inte slut. Kontinenterna rör sig fortfarande, några centimeter om året. Ungefär lika fort som dina naglar växer."]]},
 {t:0,kam:[70,-2,3.5],pilar:1,rep:[["s6-1","Vad händer nu? Forskarna tror att Australien fortsätter norrut och en dag krockar med Asien. Afrika trycker mot Europa, och Medelhavet kan försvinna. I Östafrika spricker marken, och där kan det bli ett nytt hav."],["s6-2","Och om 200 miljoner år? Kanske sitter alla kontinenter ihop igen, i en ny jättekontinent. Hur den ser ut vet ingen säkert. Forskarna gissar olika. Kanske blir det du som tar reda på det."]]}];
function tidsresan(){let nal=null,plats=SV,namn="Sverige",gr=false,ber=null,sist=null;
  P.innerHTML=`${tidsreg()}<div class="hopp" id="hopp">${ERA.map(e=>`<button data-t="${e.t}" aria-label="${ar(e.t)}">${e.t||"I dag"}</button>`).join("")}</div>
   <div class="under" id="under" aria-live="polite" hidden></div><div class="kort fast" id="info"></div><div class="kort" id="pl"></div>
   <div class="knappar"><button class="b" data-k="ber">▶ Berätta</button><button class="b vit" data-k="hopp" hidden>Nästa</button><button class="b vit" data-k="gr" aria-pressed="false">Plattgränser</button></div>
   <div class="forkl" id="forkl" hidden><span><i style="--f:#ff7a3c"></i>Plattorna glider isär och ny havsbotten bildas</span><span><i style="--f:#4FA9D8"></i>En platta dyker ner under en annan</span></div>`;
  const knapp=()=>P.querySelector("[data-k=spela]"),satt=(lo,la,n)=>{G.tabort(nal);plats=[lo,la];namn=n;nal=G.satt({lon:lo,lat:la,namn:n})};
  const ut=()=>{const t=G.T,e=era(t);synkSl();rubrik(ar(t),e.n);if(sist!==e){sist=e;$("info").innerHTML=`<b class="r">${e.r}</b>${e.x}`;P.querySelectorAll("#hopp button").forEach(b=>{const v=+b.dataset.t===e.t;b.classList.toggle("v",v);if(v){const h=$("hopp");h.scrollTo({left:b.offsetLeft-h.offsetLeft-h.clientWidth/2+b.offsetWidth/2,behavior:lugn()?"auto":"smooth"})}})}
    const l=G.lag(...plats);if(l)$("pl").innerHTML=`<b class="r">${namn}</b>${t<1?"Ligger":"Låg"} ${grad(l[1])}. ${t<1?"Tryck på en annan plats på land om du vill följa den.":klimat(l[1])}`;const k=knapp();if(k){k.textContent=G.gar?"⏸":"▶";k.setAttribute("aria-label",G.gar?"Pausa":"Spela upp")}};
  const berSluta=()=>{if(!ber)return;const b=ber;ber=null;clearTimeout(b.tm);if(b.a){b.a.onended=b.a.onerror=null;b.a.pause()}G.suddaSpar();$("under").hidden=true;$("info").hidden=$("pl").hidden=false;P.querySelector("[data-k=ber]").textContent="▶ Berätta";P.querySelector("[data-k=hopp]").hidden=true;G.stopp();ut()};
  const berSteg=i=>{const b=ber;if(!b)return;clearTimeout(b.tm);if(b.a){b.a.onended=b.a.onerror=null;b.a.pause();b.a=null}if(i>=BERS.length)return berSluta();b.i=i;const s=BERS[i];G.suddaSpar();
    if(s.pilar){G.pil([133,-24],[132,-3],0xffd84d);G.pil([14,14],[14,34],0xffd84d);G.pil([40,2],[52,0],0xffd84d);G.spricka([[39,14],[38,8],[36,2],[35,-6],[35,-14]],0xff5a5a)}
    const ms=i===0?1800:Math.abs(G.T-s.t)<1?1000:3000;G.ga(s.t,ms);G.kam(...s.kam,ms);$("under").textContent="";b.tm=setTimeout(()=>las(i,0),lugn()?300:ms+200)};
  const las=(i,j)=>{const b=ber;if(!b||b.i!==i)return;const s=BERS[i];if(j>=s.rep.length){b.tm=setTimeout(()=>berSteg(i+1),700);return}const[id,txt]=s.rep[j];$("under").textContent=txt;
    const vidare=()=>{if(ber===b&&b.i===i){b.a=null;b.tm=setTimeout(()=>las(i,j+1),450)}},ur=()=>{b.tm=setTimeout(vidare,Math.max(3000,txt.split(" ").length*420))};
    if(window.Ljud&&Ljud.on){const a=new Audio("../ljud/kontinentdrift/"+id+".mp3?v="+BER_V);b.a=a;const fel=()=>{if(b.a===a){b.a=null;ur()}};a.onended=vidare;a.onerror=fel;a.play().catch(fel)}else ur()};
  G.vidT=ut;G.vidTryck=(l,b)=>{if(ber)return;if(!b)return;satt(b.lon,b.lat,"Din plats");ljud("pip");sist=null;ut()};
  P.oninput=e=>{if(e.target.id==="sl"){berSluta();G.settT(500-+e.target.value)}};
  P.onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;if(b.dataset.t){berSluta();ljud("pip");G.ga(+b.dataset.t,1500,ut)}
    if(k==="spela"){berSluta();if(G.gar){G.stopp();ut();return}if(G.T<1)G.settT(500);G.ga(0,G.T*52,ut,true);ut()}
    if(k==="ber"){if(ber)berSluta();else{ber={i:-1,tm:0,a:null};$("under").hidden=false;$("info").hidden=$("pl").hidden=true;b.textContent="Sluta berätta";P.querySelector("[data-k=hopp]").hidden=false;berSteg(0)}}
    if(k==="hopp"&&ber)berSteg(ber.i+1);
    if(k==="gr"){gr=!gr;b.setAttribute("aria-pressed",gr);b.classList.toggle("pa",gr);$("forkl").hidden=!gr;G.granser(gr).catch(()=>{$("forkl").hidden=false;$("forkl").textContent="Plattgränserna gick inte att ladda."})}};
  satt(...SV,"Sverige");G.settT(0);G.kam(15,32,3.6);G.rulla=false;stada=()=>{if(ber)berSluta();G.vidT=null};window.__kd.ber=()=>ber}

/* ---------- 2. Uppdrag ---------- */
const avst=(a,b)=>vec(...a).angleTo(vec(...b))*180/Math.PI;
/* hur fort Atlanten växer, räknat ur modellen: avståndet mellan två platser i dag och för 10 miljoner år sedan, i cm per år */
const fart=()=>(avst(G.lag(-75,45,0),G.lag(10,50,0))-avst(G.lag(-75,45,10),G.lag(10,50,10)))*111.2e5/1e7;
const UPP=[
 {typ:"tid",q:"När låg Sverige vid ekvatorn?",h:"Dra i tiden tills Sverige ligger på den gula streckade linjen.",fran:200,kam:[15,10,3.5],nalar:[[...SV,"Sverige"]],folj:1,ok:t=>Math.abs(G.lag(...SV,t)[1])<=7,fel:t=>`Då låg Sverige ${grad(G.lag(...SV,t)[1])}.${G.lag(...SV,t)[1]>0?" Leta längre bak i tiden.":" Leta närmare i dag."}`,facit:()=>{let b=400,m=99;for(let t=300;t<=440;t+=5){const l=Math.abs(G.lag(...SV,t)[1]);if(l<m){m=l;b=t}}return b},rätt:"Sverige har rest från södra halvklotet, över ekvatorn och hela vägen hit. Därför kan man hitta fossil av koraller på Gotland."},
 {typ:"plats",q:"Fossil av reptilen Mesosaurus finns i Brasilien. Var finns de mer?",h:"Den levde i vatten nära kusten och kunde inte simma över ett världshav. Tryck på platsen du tror på.",t:0,kam:[-15,-15,3.4],nalar:[[-51,-26,"Mesosaurus"]],ok:(l,b)=>b&&b.lon>10&&b.lon<34&&b.lat<-16&&b.lat>-36,fel:"Där har ingen hittat den. Vilken kust passar ihop med Sydamerikas?",svar:[21,-28,"Mesosaurus"],visa:280,visaKam:[-15,-45,3],rätt:"Samma djur finns i södra Afrika. När Mesosaurus levde satt länderna ihop, och platserna låg nära varandra."},
 {typ:"tid",q:"När krockade Indien med Asien?",h:"Dra i tiden och titta på när landmassorna möts.",fran:120,kam:[78,8,3],nalar:[[78,20,"Indien"]],ok:t=>t>=30&&t<=62,fel:t=>t>62?"Då är det fortfarande hav emellan. Gå närmare i dag.":"Då sitter de redan ihop. Gå lite längre bak.",facit:()=>45,rätt:"För ungefär 50 miljoner år sedan började krocken. Kanterna veckades och blev Himalaya, och bergen växer fortfarande."},
 {typ:"plats",q:"Bergen Appalacherna i USA är delar av en längre bergskedja. Var fortsätter den?",h:"Bergarterna är lika gamla på andra sidan havet. Tryck på platsen du tror på.",t:0,kam:[-35,45,3.3],nalar:[[-76,41,"Appalacherna","#ff9f43"]],ok:(l,b)=>b&&((b.lon>-11&&b.lon<21&&b.lat>51&&b.lat<72)||(b.lon>-14&&b.lon<0&&b.lat>27&&b.lat<36)),fel:"Inte där. Tänk bort Atlanten och följ bergen åt nordost.",svar:[-4,57,"Skottland","#ff9f43"],svar2:[8,61,"Norge","#ff9f43"],visa:300,visaKam:[-5,12,2.9],rätt:"Kedjan fortsätter genom Skottland och Norge, och en gren finns i Marocko. Atlanten delade den långt senare."},
 {typ:"plats",q:"Var låg Sverige för 300 miljoner år sedan?",h:"Det här är jorden då. Vrid globen och tryck där du tror att Sverige är.",t:300,kam:[20,0,3.5],nalar:[],ok:l=>avst(l,G.lag(...SV,300))<14,fel:l=>avst(l,G.lag(...SV,300))<32?"Inte riktigt, men du är nära.":"Inte där. Leta efter Skandinaviens form.",svar:[...SV,"Sverige"],vag:[0,300],rätt:()=>`Sverige låg ${grad(G.lag(...SV,300)[1])}. Den gula linjen visar vägen hit.`},
 {typ:"fart",q:"Hur mycket bredare blir Atlanten på tio år?",h:"Dra till din gissning.",t:0,kam:[-35,35,3.3],nalar:[[-75,45,""],[10,50,""]],pilar:1,rätt:()=>`Ungefär ${Math.round(fart()*10)} centimeter på tio år. Det är långsamt, men på 100 miljoner år blir det ${Math.round(fart()*1e8/1e5/100)*100} kilometer.`}];
const cmT=c=>c>=1e5?`${(c/1e5).toLocaleString("sv-SE",{maximumSignificantDigits:2})} km`:c>=100?`${(c/100).toLocaleString("sv-SE",{maximumSignificantDigits:2})} m`:`${c.toLocaleString("sv-SE",{maximumSignificantDigits:2})} cm`;
function uppdrag(){let ko=UPP.map((u,i)=>({i,om:false})),nr=0,res=UPP.map(()=>null),fors=0,klar=false,u=null,mark=null,tm=0;
  const prick=()=>`<p class="steg" aria-label="Uppdrag ${Math.min(nr+1,ko.length)} av ${ko.length}">${ko.map((k,j)=>`<i class="${j<nr?(k.ok?"ok":"f"):j===nr?"nu":""}"></i>`).join("")}</p>`;
  const nasta=()=>{if(nr>=ko.length){const n=res.filter(Boolean).length;return slut(2,n>=5?3:n>=3?2:1,`Du klarade ${n} av ${UPP.length} uppdrag på första försöket.`)}visa()};
  function visa(){clearTimeout(tm);u=UPP[ko[nr].i];fors=0;klar=false;mark=null;G.rensa();G.vidT=null;u.nalar.forEach(([lo,la,n,f])=>G.satt({lon:lo,lat:la,namn:n,farg:f}));G.kam(...u.kam,900);
    P.innerHTML=`${prick()}<h2>${u.q}</h2>${u.typ==="tid"?tidsreg(true):""}${u.typ==="fart"?`<div class="varde" id="v"></div><div class="tid utan"><input type="range" id="fa" min="-1" max="6" step=".05" value="3.5" aria-label="Min gissning"><div class="skala"><span>1 millimeter</span><span>10 kilometer</span></div></div>`:""}<div class="kort" id="hj" role="status">${u.h}</div>
      <div class="knappar ner">${u.typ==="plats"?"":`<button class="b" data-k="svara">${u.typ==="tid"?"Här är det!":"Det gissar jag"}</button>`}<button class="b" data-k="nasta" hidden>Nästa</button></div>`;
    if(u.typ==="tid"){G.settT(u.fran);G.vidT=()=>{synkSl();const l=u.folj&&G.lag(...SV);rubrik(ar(G.T),l?`Sverige: ${grad(l[1])}`:"");if(u.folj&&!klar){const[lo]=l;G.kam(lo,G.lag(...SV)[1]*.45,3.6)}};G.vidT()}else{G.settT(u.t);rubrik(ar(u.t),"")}
    if(u.pilar){G.pil([-45,42],[-62,42],0xffd84d);G.pil([-20,46],[-3,46],0xffd84d)}
    if(u.typ==="fart")vF();G.vidTryck=u.typ==="plats"?(l,b)=>{if(klar)return;G.tabort(mark);mark=G.satt({lon:l[0],lat:l[1],fast:1,farg:"#fff",kl:"liten"});prova(u.ok(l,b),typeof u.fel==="function"?u.fel(l):u.fel)}:null}
  const vF=()=>{$("v").textContent=cmT(Math.pow(10,+$("fa").value))};
  function prova(ok,fel){if(klar)return;const h=$("hj");if(ok){klart(true);return}fors++;ljud("bad");if(fors>=3){klart(false);return}h.className="kort fel";h.textContent=fel}
  function klart(ok){klar=true;const k=ko[nr],forsta=ok&&fors===0;k.ok=forsta;if(!k.om)res[k.i]=forsta;if(!forsta&&!k.om)ko.push({i:k.i,om:true});ljud(ok?"ok":"chime");nr++;const h=$("hj");h.className="kort "+(ok?"ok":"");h.innerHTML=`<b class="r">${ok?"Rätt!":"Så här var det"}</b>${typeof u.rätt==="function"?u.rätt():u.rätt}`;
    P.querySelector(".steg").outerHTML=prick();const s=P.querySelector("[data-k=svara]");if(s)s.hidden=true;const n=P.querySelector("[data-k=nasta]");n.hidden=false;n.textContent=nr>=ko.length?"Se resultatet":"Nästa";n.focus({preventScroll:true});const sl=$("sl")||$("fa");if(sl)sl.disabled=true;
    if(u.typ==="tid"&&!ok)G.ga(u.facit(),1500);if(u.typ==="fart"&&!ok){$("fa").value=Math.log10(fart()*10);vF()}
    if(u.typ==="plats"){G.tabort(mark);[u.svar,u.svar2].forEach(s=>s&&G.satt({lon:s[0],lat:s[1],namn:s[2],farg:s[3]}));if(u.vag){G.vag(u.svar[0],u.svar[1],...u.vag);const l=G.lag(...SV);G.kam(l[0],l[1]*.6+12,3.4,1200)}if(u.visa){const v=lopnr;tm=setTimeout(()=>{if(v!==lopnr)return;G.vidT=()=>rubrik(ar(G.T),"");G.ga(u.visa,3200);G.kam(...u.visaKam,3200)},700)}}}
  P.oninput=e=>{if(e.target.id==="sl"&&!klar)G.settT(500-+e.target.value);if(e.target.id==="fa")vF()};
  P.onclick=e=>{const k=e.target.closest("[data-k]");if(!k)return;if(k.dataset.k==="nasta")nasta();else if(u.typ==="tid")prova(u.ok(G.T),u.fel(G.T));else{const c=Math.pow(10,+$("fa").value),r=fart()*10;prova(c>r/3&&c<r*3,c>r?"Det är för mycket. Tänk på hur fort naglar växer.":"Det är för lite. Tänk på hur fort naglar växer.")}};
  stada=()=>{clearTimeout(tm);G.vidT=null};window.__kd.upp={UPP,get u(){return u},get nr(){return nr},get ko(){return ko},fart};visa()}

/* ---------- 3. Pussla Pangaea ---------- */
/* Bitarna i pusslet är hela kontinenter. Läget vid 200 miljoner år sedan är facit. De börjar där de ligger i dag, och Afrika står still. */
const BIT=[{n:"Sydamerika",f:"#ff8d5c",p:[-58,-10]},{n:"Nordamerika",f:"#ffd84d",p:[-98,45]},{n:"Eurasien",f:"#7fd1ff",p:[45,56]},{n:"Indien",f:"#ff8ae2",p:[78,20]},{n:"Antarktis",f:"#c9b8ff",p:[75,-78]},{n:"Australien",f:"#7ee0a0",p:[134,-25]}];
const LEDT=[{n:"Mesosaurus, en reptil",f:"#ff7a3c",p:[[-51,-26],[-56,-23],[-54,-31],[18,-26],[22,-30],[20,-32]]},{n:"Glossopteris, en växt",f:"#5de06a",p:[[-50,-29],[-66,-37],[27,-27],[30,-20],[46,-22],[79,21],[84,23],[148,-26],[150,-33],[117,-33],[160,-84],[70,-71]]},{n:"Samma gamla bergskedja",f:"#fff0b0",p:[[-84,35],[-79,38],[-74,42],[-69,46],[-57,49],[-8,54],[-4,57],[7,61],[14,65]]}];
/* vilken kontinent en bit av jordskorpan hör till, efter var den ligger i dag */
function kont(lo,la){if(la<-60)return 4;if(lo>66&&lo<94&&la>4&&la<29+(lo<76?6:0))return 3;if(lo>110&&la<-9||lo>129&&la<0||lo<-170&&la<0)return 5;if(lo<-30&&la<10&&la>-60)return 0;if(lo<-10&&la>=10&&!(lo>-26&&la>62&&la<67.5)||lo<-168&&la>50)return 1;if(lo>-20&&lo<61&&la<37&&!(la>31.5&&lo>30&&la>37)&&!(lo<0&&la>36)&&!(lo>45&&la>30)&&!(lo<30&&la>33&&lo>11))return -1;return 2}
function pussel(){const THREE=G.THREE,Q4=()=>new THREE.Quaternion(),M=G.P.medlem,FT=200;
  /* bitens största sammanhängande yta avgör kontinenten: medelpunkten av dess land */
  const hor=new Array(G.nG).fill(-1),sum=Array.from({length:G.nG},()=>({}));for(let la=-88;la<=88;la+=1)for(let lo=-179.5;lo<180;lo+=1){const b=G.bitVid(lo,la);if(b<0)continue;const k=kont(lo,la),w=Math.cos(la*Math.PI/180);sum[b][k]=(sum[b][k]||0)+w}
  sum.forEach((s,b)=>{const e=Object.entries(s).sort((x,y)=>y[1]-x[1])[0];if(e)hor[b]=+e[0]});
  const af=G.bitVid(25,-5),GQ=G.kvat(af,0).multiply(G.kvat(af,FT).invert());                         // allt visas så att Afrika ligger som i dag
  const S=BIT.map((o,i)=>{const b=G.bitVid(...o.p),m=GQ.clone().multiply(G.kvat(b,FT));const start=G.kvat(b,0).multiply(m.clone().invert());return{...o,i,b,q:start.clone(),start,m,klar:false,mitt:vec(...o.p).applyQuaternion(m)}});
  let vald=-1,hjalp=0,led=-1,nal=[],drag=null,tm=0,anim=null;
  const extra=(gi,q)=>{q.premultiply(GQ);const k=hor[gi];if(k>=0)q.premultiply(S[k].q)};
  const lyft=()=>{G.ofarga();for(let g=0;g<G.nG;g++){const k=hor[g];if(k>=0&&!S[k].klar)G.farga(g,S[k].f,k===vald?.012:.004);else if(k>=0&&k===vald)G.farga(g,null,.002)}};
  const kvar=()=>S.filter(s=>!s.klar).length;
  function panel(t,kl){P.innerHTML=`<h2>Skjut ihop kontinenterna mot Afrika</h2><div class="kort ${kl||""}" id="hj" role="status">${t||"Dra en färgad kontinent på globen. Så satt de ihop för 200 miljoner år sedan. Dra i havet för att vrida globen."}</div>
     <div class="pus">${S.map(s=>`<button data-b="${s.i}" class="${s.klar?"ok":s.i===vald?"v":""}" ${s.klar?"":`style="border-left:10px solid ${s.f}"`}>${s.n}</button>`).join("")}</div>
     ${vald>=0&&!S[vald].klar?`<div class="knappar"><button class="b vit" data-v="1" aria-label="Vrid ${S[vald].n} åt vänster">↺ Vrid</button><button class="b vit" data-v="-1" aria-label="Vrid ${S[vald].n} åt höger">Vrid ↻</button></div>`:""}
     ${led>=0?`<div class="forkl">${LEDT.slice(0,led+1).map(l=>`<span><i class="p" style="--f:${l.f}"></i>${l.n}</span>`).join("")}</div>`:""}
     <div class="knappar ner"><button class="b vit" data-k="led" ${led>=LEDT.length-1?"disabled":""}>${led<0?"Visa fossilen":"Ett spår till"}</button><button class="b vit" data-k="hjalp">Hjälp med en bit</button></div>`}
  const valj=(k,flytta)=>{if(S[k].klar)return;vald=k;lyft();panel(`${S[k].n} är vald. Dra den tills kusten passar mot sina grannar.`);if(flytta){const[lo,la]=lonlat(S[k].mitt.clone().applyQuaternion(S[k].q));G.kam(lo*.75+5,la*.8,3.6,700)}};
  /* två mått: hur långt bort biten är och hur mycket den är vriden */
  const matt=s=>({bort:s.mitt.clone().applyQuaternion(s.q).angleTo(s.mitt)*180/Math.PI,vinkel:2*Math.acos(Math.min(1,Math.abs(s.q.w)))*180/Math.PI});
  function paPlats(s,egen){s.klar=true;const a=s.q.clone(),t0=performance.now(),ms=lugn()?1:egen?380:1500;drag=null;anim=()=>{const u=Math.min(1,(performance.now()-t0)/ms),e=u*(2-u);s.q.copy(a).slerp(Q4(),e);G.lagg();if(u>=1){anim=null;s.q.identity();vald=-1;lyft();G.lagg();const n=kvar();
      if(!n){panel("Pangaea är hel!","ok");ljud("fanfare");G.kam(8,2,3.7,1200);const v=lopnr;tm=setTimeout(()=>{if(v===lopnr)slut(3,hjalp<=1?3:hjalp<=3?2:1,hjalp?`Du satte ihop Pangaea med ${hjalp} ${hjalp===1?"hjälp":"hjälpar"}.`:"Du satte ihop Pangaea helt själv.")},3200)}
      else{ljud("ok");panel(`${s.n} sitter på plats! ${n===1?"En bit kvar.":n+" bitar kvar."}`,"ok")}return false}return true};G.nu()}
  const kolla=s=>{const m=matt(s);if(m.bort<9&&m.vinkel<26){paPlats(s,true);return true}if(m.bort<14)panel(`Nära! ${m.vinkel>26?`Vrid ${s.n} lite också.`:"Skjut lite till."}`);return false};
  const vrid=(s,g)=>{const c=s.mitt.clone().applyQuaternion(s.q).normalize();s.q.premultiply(Q4().setFromAxisAngle(c,g*Math.PI/180));G.lagg()};
  G.settT(FT);G.extra=extra;G.vidBild=()=>anim?anim():false;lyft();G.kam(-22,8,3.9);G.ekvator(false);rubrik("Pangaea","för 200 miljoner år sedan");panel();
  /* fingret på en bit flyttar den, ett finger till vrider den, fingret på havet vrider globen */
  const F=new Map(),vinkel=()=>{const[a,b]=[...F.values()];return Math.atan2(b[1]-a[1],b[0]-a[0])};
  const ner=e=>{F.set(e.pointerId,[e.clientX,e.clientY]);if(drag){if(F.size===2){drag.v=vinkel();e.stopImmediatePropagation()}return}if(F.size>1)return;const v=G.under(e);let k=-1;const b=G.bitUnder(v);if(b)k=hor[b.b];if(k<0||S[k].klar||anim)return;e.stopImmediatePropagation();G.K.enabled=false;if(vald!==k)valj(k);drag={s:S[k],v0:v,id:e.pointerId};try{G.cv.setPointerCapture(e.pointerId)}catch(_){}};
  const ror=e=>{if(!F.has(e.pointerId))return;F.set(e.pointerId,[e.clientX,e.clientY]);if(!drag)return;e.stopImmediatePropagation();if(F.size===2){const n=vinkel();if(drag.v!==undefined)vrid(drag.s,-(n-drag.v)*180/Math.PI);drag.v=n;return}if(e.pointerId!==drag.id)return;const v=G.under(e);if(!v)return;drag.s.q.premultiply(Q4().setFromUnitVectors(drag.v0.clone().normalize(),v.clone().normalize()));drag.v0=v;G.lagg()};
  const upp=e=>{F.delete(e.pointerId);if(!drag)return;e.stopImmediatePropagation();if(e.pointerId===drag.id||!F.size){const s=drag.s;drag=null;G.K.enabled=true;kolla(s)}else drag.v=undefined};
  const hs=[["pointerdown",ner],["pointermove",ror],["pointerup",upp],["pointercancel",upp]];hs.forEach(([n,f])=>G.cv.parentNode.addEventListener(n,f,true));
  P.onclick=e=>{const b=e.target.closest("button");if(!b||anim)return;if(b.dataset.b)valj(+b.dataset.b,true);if(b.dataset.v&&vald>=0){vrid(S[vald],+b.dataset.v*10);if(!kolla(S[vald])){const v=P.querySelector(`[data-v="${b.dataset.v}"]`);v&&v.focus({preventScroll:true})}}
    if(b.dataset.k==="led"){led++;LEDT[led].p.forEach(([lo,la])=>nal.push(G.satt({lon:lo,lat:la,farg:LEDT[led].f,kl:"liten"})));panel(["Samma reptil har hittats på båda sidor om havet. Skjut ihop prickarna.","Samma växt har hittats på alla södra kontinenter.","Bergskedjan ska bli en enda lång linje."][led])}
    if(b.dataset.k==="hjalp"){const s=S[vald>=0&&!S[vald].klar?vald:S.findIndex(s=>!s.klar)];if(s){hjalp++;vald=s.i;lyft();const[lo,la]=lonlat(s.mitt);G.kam(lo*.6+6,la*.7,3.6,900);paPlats(s,false)}}};
  stada=()=>{clearTimeout(tm);anim=null;G.K.enabled=true;hs.forEach(([n,f])=>G.cv.parentNode.removeEventListener(n,f,true))};window.__kd.pus={S,hor,matt,kvar,get hjalp(){return hjalp}}}

function konfetti(){if(lugn())return;const f=["#3D8BFD","#FF9F43","#2BB673","#FFC93C","#7B61FF","#FF6B6B"],c=$("fx"),x=c.getContext("2d"),d=devicePixelRatio||1,W=innerWidth,H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);c.hidden=false;
  const p=Array.from({length:150},(_,i)=>({x:W/2+(Math.random()-.5)*120,y:H*.3,u:(Math.random()-.5)*16,v:-Math.random()*15-4,r:Math.random()*7+5,c:f[i%6],a:Math.random()*6,w:(Math.random()-.5)*.4}));let t=0;(function g(){x.clearRect(0,0,W,H);p.forEach(q=>{q.v+=.45;q.x+=q.u;q.y+=q.v;q.a+=q.w;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.c;x.fillRect(-q.r/2,-q.r/4,q.r,q.r/2);x.restore()});if(++t<150)requestAnimationFrame(g);else c.hidden=true})()}
window.__kd={G:null,starta,BERS,vec,lonlat};
hem();
