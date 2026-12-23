/* Vikingatiden: startvyn, Runskrivaren och resans slut. Själva resan ligger i resa.js. */
import{$,ljud,stj,konfetti,las}from"../labb.js?v=2";
import{RESOR,VAROR,HAMNAR}from"./varor.js?v=1";
import{ladda,starta as resa,stopp,koppla,sparad,sparkarta,datum,prov}from"./resa.js?v=1";
import{RUNOR,RUN,tillRunor,runaSvg,runsten}from"./runor.js?v=1";
const KEY="mattespel-vikingatiden-v1";
/* Sparade data läses om varje gång, för resa.js skriver i samma nyckel */
const las_=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||"{}")||{};d.stars=d.stars||{};return d}catch(e){return{stars:{}}}};
const andra=f=>{try{const d=las_();f(d);localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
const visa=id=>{document.querySelectorAll(".screen").forEach(s=>s.hidden=s.id!==id);scrollTo(0,0);window.MPS&&MPS.visa(id);if(id==="game")topp()};
const topp=()=>{if(!$("game").hidden)document.documentElement.style.setProperty("--top",$("game").getBoundingClientRect().top+scrollY+"px")};addEventListener("resize",topp);
let nu=null;
const kort=(l,b,n,t,x="")=>`<button data-l="${l}"><img src="bilder/${b}.webp" alt="" width="640" height="400"><span><b>${n}</b><small>${t}</small>${x}</span></button>`;
function hem(){stopp();las.tyst();const d=las_();
  $("niv").innerHTML=RESOR.map(r=>{const s=d.stars[r.id]||0,p=sparad(r.id);return kort(r.id,r.bild,r.n,r.t,p?`<i class="pagar">Pågår: ${datum(p.dag)}</i>`:r.fri?(d.rekord?`<i class="pagar">Rekord: ${d.rekord} silver</i>`:""):`<i aria-label="${s} av 3 stjärnor">${stj(s)}</i>`)}).join("");
  $("mer").innerHTML=kort(2,"runor","Runskrivaren","Skriv ditt namn med runor och rista det i sten.")+kort(3,"film","Se filmen","En kort film om vikingarna, i Specialare.");visa("home")}
window.hem=hem;$("rHome").onclick=hem;$("rIgen").onclick=()=>starta(nu);
$("niv").onclick=$("mer").onclick=e=>{const b=e.target.closest("[data-l]");if(!b)return;const l=b.dataset.l;if(l==="3")location.href="../specialare/#v/vikingar";else if(l==="2")runor();else starta(l)};
async function starta(id){nu=id;visa("game");$("hamn").hidden=true;$("ruta").hidden=true;$("tips").hidden=false;$("tips").textContent="Rullar ut kartan …";try{await ladda()}catch(e){$("tips").textContent="Kartan gick inte att ladda. Kolla nätet och försök igen.";return}
  if($("game").hidden||nu!==id)return;$("tips").hidden=true;$("lagg").hidden=true;topp();resa(id,hem,slut,sparad(id))}
koppla();
/* ---------- resans slut ---------- */
const VAG={island:"väster till Island",miklagard:"öster till Miklagård",bulgar:"öster till Bulgar",dublin:"väster till Dublin",jorvik:"väster till Jorvik",konugard:"öster till Könugård",gnezdovo:"öster till Gårdarike",holmgard:"öster till Holmgård",ladoga:"öster till Ladoga",hedeby:"söder till Hedeby",kaupang:"väster till Kaupang",truso:"söder till Truso",paviken:"söder till Gotland"};
function slut(r){const f=r.upp.fri;let rek=false;andra(d=>{if(f){rek=r.vinst>(d.rekord||0);if(rek)d.rekord=r.vinst}else d.stars[r.id]=Math.max(d.stars[r.id]||0,r.st)});
  $("rStj").innerHTML=f?"":stj(r.st);$("rRub").textContent=f?(rek?"Nytt rekord!":"Välkommen hem!"):r.st===3?"Vilken resa!":"Välkommen hem till Birka!";
  $("rTxt").textContent=r.vinst>0?`Du tjänade ${r.vinst} silver på ${r.dagar} dagar.`:r.vinst<0?`Den här gången förlorade du ${-r.vinst} silver. Så kunde det gå för riktiga vikingar också.`:"Du kom hem med lika mycket som du hade från början.";
  const a=r.affar,h=r.besok.length-1;$("rLista").innerHTML=r.krav.map(k=>`<li class="${k[1]?"":"nej"}">${k[0]}</li>`).join("")+(f?`<li>Du besökte ${h} ${h===1?"hamn":"hamnar"}${r.over?"":" och hann hem före vintern"}</li>`:"")+(a?`<li class="f">Bästa affären: ${VAROR[a.v].n.toLowerCase()}. Du köpte för ${a.l} silver och sålde för ${a.p} i ${HAMNAR[a.h].n}. Därför reste man så långt.</li>`:"");
  visa("result");sparkarta($("rKarta"),r.spar,r.besok);const mal=Object.keys(VAG).find(k=>r.besok.includes(k));const rista=rit=>{const n=$("rNamn").value.trim()||"skepparen",t=`${n} for ${VAG[mal]||"ut på havet"} och kom hem`;$("rMinne").innerHTML=runsten(t,{rit});$("rMtext").textContent=`”${t[0].toUpperCase()+t.slice(1)}”`};
  $("rNamn").value="";$("rNamn").oninput=()=>rista(false);rista(true);if(r.st===3||rek){ljud("fanfare");konfetti()}else ljud("chime")}
/* ---------- Runskrivaren ---------- */
const ORD=["sol","hus","båt","fisk","tor","skepp","hav","korn","gård","bröd","silver","orm","is","järn"];let ord="";
const INFO="Runorna är 16 tecken. Vi har 29 bokstäver, så flera bokstäver delar på samma runa. Tryck på en runa för att se vad den heter.";
function nyttOrd(){let o;do o=ORD[Math.floor(Math.random()*ORD.length)];while(o===ord);ord=o;$("tRad").innerHTML=tillRunor(o).map(x=>runaSvg(x[1])).join("");$("tIn").value=""}
function runor(){visa("runor");$("rIn").value="";$("rInfo").textContent=INFO;$("tSvar").textContent="";$("rTab").innerHTML=RUNOR.map(r=>`<div>${runaSvg(r[0])}${r[1].toUpperCase()}</div>`).join("");nyttOrd();rad(true)}
function rad(rit){const v=$("rIn").value,t=tillRunor(v);$("rRad").innerHTML=(t.length?t:tillRunor("vikingar")).map(([b,r])=>`<button class="runa" data-r="${r}" aria-label="${b.toUpperCase()}">${runaSvg(r)}<small>${b.toUpperCase()}</small></button>`).join("");$("rSten").innerHTML=runsten(t.length?v:"vikingar",{rit})}
$("rIn").oninput=()=>rad(false);$("rRista").onclick=()=>{rad(true);ljud("clonk");$("rSten").scrollIntoView({block:"nearest"})};$("rSkriv").onclick=()=>print();
$("rRad").onclick=e=>{const b=e.target.closest("[data-r]");if(!b)return;document.querySelectorAll(".runa.valt").forEach(x=>x.classList.remove("valt"));b.classList.add("valt");const r=RUN[b.dataset.r];$("rInfo").innerHTML=`Runan heter <b>${r[2]}</b> och används för <b>${r[1]}</b>.`;ljud("pop",1)};
$("tForm").onsubmit=e=>{e.preventDefault();const s=$("tSvar"),k=t=>tillRunor(t).map(x=>x[1]).join();if(!$("tIn").value.trim())return;if(k($("tIn").value)===k(ord)){s.innerHTML=`<b>Rätt!</b> Där stod ${ord}. Här kommer ett nytt.`;s.style.color="";ljud("ok");nyttOrd()}else{s.textContent="Inte riktigt. Jämför runorna med tabellen längre ner, en i taget.";ljud("bad")}};
window.__resa=prov;hem();
