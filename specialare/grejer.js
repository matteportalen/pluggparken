/* Interaktiva specialare. Varje grej: {id,titel,kat,e,c,beskr,start(host,ut)}.
   start ritar i host och returnerar en funktion som städar när man går därifrån. */
var GREJER=[];
(function(){
const el=(t,a,h)=>{const e=document.createElement(t);if(a)for(const k in a){if(k==="class")e.className=a[k];else if(k==="style")e.style.cssText=a[k];else e.setAttribute(k,a[k]);}if(h!=null)e.innerHTML=h;return e;};

/* Delarna ligger i grejer/<id>.js och laddas först när de öppnas. */
const V=1,hamtat={};
const skript=f=>hamtat[f]||(hamtat[f]=new Promise((ja,nej)=>{const e=document.createElement("script");e.src="grejer/"+f+".js?v="+V;e.onload=ja;e.onerror=()=>{delete hamtat[f];e.remove();nej()};document.head.appendChild(e)}));
const stil=()=>hamtat.stil||(hamtat.stil=new Promise(ja=>{const e=document.createElement("link");e.rel="stylesheet";e.href="grejer/gx.css?v="+V;e.onload=e.onerror=ja;document.head.appendChild(e)}));
const lat=id=>host=>{let stada=null,borta=false;const gv=document.getElementById("gv");
  const ladda=()=>{host.innerHTML='<p class="gx-vanta">Laddar …</p>';Promise.all([stil(),skript("gx")]).then(()=>skript(id)).then(()=>{if(borta)return;host.classList.add("gx-in");gv.classList.add("gx-pa");stada=MPGrej[id](host)})
    .catch(e=>{if(borta)return;console.warn(e);host.innerHTML='<p class="gx-vanta">Det gick inte att ladda. Kontrollera nätet.<br><br><button class="k">Försök igen</button></p>';host.querySelector("button").onclick=ladda})};
  ladda();return()=>{borta=true;host.classList.remove("gx-in");gv.classList.remove("gx-pa");if(stada)stada()}};

/* ---------- Storleksresan ---------- */
GREJER.push({id:"storlek",titel:"Storleksresan",kat:"Rymden",e:"🔭",c:"#3F51B5",mork:true,beskr:"Zooma steglöst från en atom till hela universum.",start:lat("storlek")});

/* ---------- Illusioner ---------- */
GREJER.push({id:"optiska",titel:"Optiska illusioner",kat:"Hjärnan",e:"👁️",c:"#D14B8F",mork:true,beskr:"Ställ in, mät hur fel du hade och ta isär illusionen.",start:lat("optiska")});

/* ---------- Inuti ett svart hål (film, motorn i ../svarthal.js) ---------- */
GREJER.push({id:"svarthal",titel:"Inuti ett svart hål",kat:"Rymden",e:"🕳️",c:"#FF7A2F",mork:true,beskr:"En film i sju steg: flykthastighet, händelsehorisonten och vad som händer med den som faller in.",start(host){
  if(!window.MPSvartHal){host.innerHTML='<p style="padding:30px">Filmen kunde inte laddas.</p>';return()=>{};}
  return MPSvartHal.start(host,{});}});

/* ---------- Pengar i skala ---------- */
GREJER.push({id:"pengar",titel:"Pengar i skala",kat:"Tal",e:"💰",c:"#2E8B57",mork:true,beskr:"Hur hög blir en stapel med en miljard kronor? Gissa och bygg den i 3D.",start:lat("pengar")});

/* ---------- Spirograf och kalejdoskop (helskärm) ---------- */
GREJER.push({id:"ritloop",titel:"Oändlig ritloop",kat:"Skapa",e:"🌀",c:"#7E57C2",mork:true,beskr:"Rulla kugghjul som ritar mönster, eller rita med speglar.",start:lat("ritloop")});

/* ---------- Hitta den udda ---------- */
GREJER.push({id:"udda",titel:"Hitta den udda",kat:"Hjärnan",e:"🔍",c:"#E08A00",mork:true,beskr:"Alla är lika utom en. Hur liten skillnad kan du se?",start:lat("udda")});

/* ---------- Hitta djuret ---------- */
GREJER.push({id:"djuret",titel:"Hitta djuret",kat:"Hjärnan",e:"🐆",c:"#546E7A",mork:true,beskr:"Mästare på att gömma sig. Zooma in och leta, och se knepet de använder.",start:lat("djuret")});

/* ---------- Tiden går ---------- */
GREJER.push({id:"tid",titel:"Hur lång är 10 sekunder?",kat:"Hjärnan",e:"⏱️",c:"#00897B",mork:true,beskr:"Prova din inre klocka i lugn, i stress och med en uppgift.",start:lat("tid")});
})();
