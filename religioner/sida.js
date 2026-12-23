import{$,labb,runda,stjarnor as stjN,las,ljud,lugn}from"../labb.js?v=2";
import{rummen,RUM,KAM,MAL}from"./rum.js?v=1";
import{TRO,FRAGOR,FELPACK,PAR}from"./texter.js?v=1";
const TEST=location.search.includes("test"),ALLA=Object.keys(TRO),ANT=ALLA.reduce((n,r)=>n+Object.keys(TRO[r].sak).length,0);
const NIV=[{n:"Stig in",t:"",b:"n-stigin"},{n:"Guiden",t:"Besökarna undrar. Hitta rätt sak i rummet.",b:"n-guiden"},{n:"Packa upp",t:"Kartongerna har blandats. Vad hör hemma här?",b:"n-packa"},{n:"Samma men olika",t:"Vad liknar varandra, och vad skiljer?",b:"n-samma"}];
const bl=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const bild=(r,id,alt="")=>`<img src="bilder/s-${r}-${id}.webp" alt="${alt}" width="300" height="300" draggable="false">`;
/* mjuka bindestreck så att långa namn delas rätt på små kort */
const mj=n=>n.replace(/(Buddha|Ljus|Predik|Offer|Tvagnings|Tempel|Gong|Meditations|Dharma|Blomster|Arati|Tora)(?=[a-zåäö]{4})/,"$1\u00AD");
const P=$("panel"),V=$("bord"),N=$("namn"),GL=$("glob");let G=null,R=null,tid=[],vidSak=null,lage="",prickar={},mark=null;
const om=(f,ms)=>tid.push(setTimeout(f,lugn()?Math.min(ms,40):ms));
const D={get f(){return lab.data.funna||(lab.data.funna=[])},ny(k){if(!this.f.includes(k)){this.f.push(k);/* stjärnor för en tredjedel, två tredjedelar och allt */const n=new Set(this.f).size/ANT,t=lab.data.stars;t[1]=Math.max(t[1]||0,Math.floor(n*3+1e-9));lab.save();return true}}};
const nivText=()=>{const n=new Set(D.f).size;NIV[0].t=n?`Du har upptäckt ${n} av ${ANT} saker.`:`Gå in i fem rum. ${ANT} saker att upptäcka.`};
const lab=labb({nyckel:"mattespel-religioner-v1",niv:NIV,starta,stopp});
function stopp(){tid.forEach(clearTimeout);tid=[];R&&R.stang();R=null;vidSak=null;lage="";mark=null;las.tyst();G&&G.stopp();P.onclick=null;V.onclick=null;V.hidden=true;V.innerHTML="";N.innerHTML="";prickar={};$("hela").hidden=true;$("era").innerHTML="";nivText()}
function starta(l){stopp();P.innerHTML="";lab.visa("game");lage=l;if(l===4){GL.hidden=true;V.hidden=false;samma();return}
  GL.hidden=false;const kor=()=>{if(lage!==l)return;G.start();[0,stigIn,guiden,packa][l]()};if(G)kor();else{$("laddar").hidden=false;setTimeout(()=>{try{G=rummen(GL);G.vidTryck=tryck;G.vidRita=rita}catch(e){$("laddar").textContent="3D fungerar inte i den här webbläsaren. Prova delen Samma men olika.";return}$("laddar").hidden=true;kor()},60)}}
/* tryck i rummet: små saker går före den stora de ligger på */
function tryck(ray,ev){if(!vidSak)return;const q=G.cv.getBoundingClientRect(),x=ev.clientX-q.left,y=ev.clientY-q.top,S=G.sak();let b=null;const nar=(ids,m)=>{let q=null;for(const id of ids)if(S[id]&&S[id].visible){const p=G.punkt(G.stalle(id)),d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;q=id}}return q};
  b=nar(Object.keys(S),16);if(!b){const L=Object.values(S).filter(o=>o.visible),h=ray.intersectObjects(L,true).find(h=>h.object.visible&&!h.object.isSprite);if(h){let o=h.object;while(o&&!o.userData.id)o=o.parent;b=o&&o.userData.id}if(b==="bima")b=nar(["yad","tora"],26)||b}
  if(!b)b=nar(Object.keys(S),34);if(b)vidSak(b)}
/* prickar: knappar ovanpå sakerna. I Guiden syns de bara för tangentbord */
function satPrickar(r,tysta){N.innerHTML="";prickar={};for(const id in RUM[r].sak){const b=document.createElement("button");b.type="button";b.className="prick"+(tysta?" tyst":"")+(!tysta&&D.f.includes(r+"."+id)?" sett":"");b.setAttribute("aria-label",TRO[r].sak[id][0]);b.onclick=()=>vidSak&&vidSak(id);N.append(b);prickar[id]=b}}
function rita(){const w=GL.clientWidth,h=GL.clientHeight;for(const id in prickar){const s=G.sak()[id],p=G.punkt(G.stalle(id)),b=prickar[id],syns=s&&s.visible&&p[2]&&p[0]>4&&p[0]<w-4&&p[1]>4&&p[1]<h-4;b.style.visibility=syns?"":"hidden";b.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`}
  if(mark&&mark.el){const p=G.punkt(G.topp(mark.id));mark.el.style.transform=`translate(${Math.max(70,Math.min(w-70,p[0])).toFixed(1)}px,${Math.max(46,p[1]).toFixed(1)}px)`}}
function pil(id,t){N.querySelectorAll(".skylt").forEach(e=>e.remove());mark=null;if(!id)return;const e=document.createElement("div");e.className="skylt";e.innerHTML=`<b>${t}</b>`;N.append(e);mark={id,el:e}}
/* så långt bak att hela rummets bredd syns, vilken form fönstret än har */
const bak=()=>{const t=Math.tan(G.C.fov*Math.PI/360)*G.C.aspect,z=Math.max(15,Math.min(26,1.6+5.85/t)),k=(z-MAL[2])/(KAM[2]-MAL[2]);return[0,MAL[1]+(KAM[1]-MAL[1])*k*(1+Math.max(0,k-1)*1.500),z]};
const hela=(ms=700)=>{$("hela").hidden=true;G.flyg(bak(),MAL,ms)};addEventListener("resize",()=>{if(G&&lage&&lage<4&&$("hela").hidden)setTimeout(()=>G.flyg(bak(),MAL,0),60)});$("hela").onclick=()=>{hela();pil(null)};
function nara(id){const v=G.stalle(id),o=RUM[G.rum()].sak[id],d=3.6+o.h*1.350;const y=o.p[1]+o.h*.45;G.flyg([o.p[0]*.72,y+1.300+d*.18,v.z+d],[o.p[0],y,v.z],900);$("hela").hidden=false}
const klang=(id)=>{const t=RUM[G.rum()].sak[id].gor;try{if(t==="klocka")ljud("glod","bell");else if(t==="orgel")orgel();else if(t==="kran"||t==="vatten")ljud("whoosh");else ljud("magic")}catch(e){}};
/* fyra ackord på orgeln, i webbläsaren */
let ac=null;function orgel(){if(window.Ljud&&Ljud.on===false)return;try{if(localStorage.getItem("matteportalen-ljud")==="av")return}catch(e){}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=ac||new A();ac.resume();const t0=ac.currentTime+.03;[[262,330,392],[349,440,523],[392,494,587],[262,392,523]].forEach((a,i)=>a.forEach(f=>[1,2,4].forEach((k,j)=>{const o=ac.createOscillator(),g=ac.createGain(),t=t0+i*.6,s=i===3?1.300:.62;o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime([.05,.025,.01][j],t+.04);g.gain.setValueAtTime([.05,.025,.01][j],t+s-.1);g.gain.linearRampToValueAtTime(0,t+s);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+s+.05)})))}
/* ---------- 1. Stig in ---------- */
function stigIn(){let r=null,vald=null;const flikar=()=>`<div class="flikar" role="group" aria-label="Välj rum">${ALLA.map(k=>`<button type="button" data-rum="${k}" class="${k===r?"pa":""}" aria-pressed="${k===r}">${TRO[k].n}</button>`).join("")}</div>`;
  const antal=()=>Object.keys(TRO[r].sak).filter(id=>D.f.includes(r+"."+id)).length;
  const rad=()=>{const n=antal(),m=Object.keys(TRO[r].sak).length;return`<p class="fynd"><span style="--p:${n/m*100}%"></span><b>${n} av ${m} saker</b></p>`};
  const visa=()=>{const T=TRO[r],s=vald&&T.sak[vald];P.innerHTML=flikar()+`<div class="rub"><h2>${s?s[0]:T.r}</h2>${las.kan?'<button type="button" class="hor" data-las aria-label="Läs upp">🔊</button>':""}</div>`+(s?`<div class="kort" id="hj" role="status"><b class="r">${s[1]}</b>${s[2]}</div>${s[3]?`<div class="knappar"><button type="button" class="b" data-gor>${s[3]}</button></div>`:""}`:`<div class="kort" id="hj" role="status"><b class="r">Titta närmare</b>Tryck på en vit prick. ${T.v}</div>`)+rad();P.scrollTop=0;const f=P.querySelector('.flikar'),a=f.querySelector('.pa');f.scrollLeft=a.offsetLeft-f.offsetLeft-60};
  const ga=k=>{r=k;vald=null;las.tyst();G.visa(r);satPrickar(r);hela(0);$("era").innerHTML=`<b>${TRO[r].n}</b>`;visa()};
  vidSak=id=>{vald=id;las.tyst();for(const k in prickar)prickar[k].classList.toggle("vald",k===id);prickar[id].classList.add("sett");nara(id);const ny=D.ny(r+"."+id);visa();ljud(ny?"ok":"tick");if(ny&&antal()===Object.keys(TRO[r].sak).length){ljud("fanfare");P.insertAdjacentHTML("beforeend",`<div class="kort ok"><b class="r">Du har upptäckt allt här!</b>${new Set(D.f).size>=ANT?"Nu har du sett alla fem rummen. Prova att vara guide.":"Gå vidare till nästa rum."}</div>`)}};
  P.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.rum)ga(b.dataset.rum);else if("las"in b.dataset){const s=vald&&TRO[r].sak[vald];las(s?`${s[0]}. ${s[1]} ${s[2]}`:$("hj").innerText)}else if("gor"in b.dataset){G.gor(vald);klang(vald)}};
  $("hela").onclick=()=>{hela();vald=null;for(const k in prickar)prickar[k].classList.remove("vald");visa()};
  const n=ALLA.find(k=>Object.keys(TRO[k].sak).some(id=>!D.f.includes(k+"."+id)));ga(n||ALLA[0]);if(TEST)window.SP={G,ga,D,get r(){return r}}}
/* ---------- 2. Guiden ---------- */
function guiden(){$("hela").onclick=()=>hela();const val=bl(ALLA).flatMap(r=>bl(FRAGOR.filter(f=>f[0]===r)).slice(0,2));let u=null,fel=0;
  const upp=val.map(f=>({f,q:`”${f[2]}”`,h:`Du är guide i ${TRO[f[0]].n.toLowerCase()}. Tryck på rätt sak i rummet.`,knapp:null,
    start(){u=f;fel=0;pil(null);if(G.rum()!==f[0])G.visa(f[0]);satPrickar(f[0],true);$("era").innerHTML=`<b>${TRO[f[0]].n}</b>`;hela(0)},
    facit(){},ratt:()=>{const s=TRO[f[0]].sak[f[1]];return`<b>${s[0]}.</b> ${s[2]}`},felrub:"Här är den"}));
  vidSak=id=>{if(!R||R.klar)return;const s=TRO[u[0]].sak[id];if(id===u[1]){nara(id);pil(id,s[0]);G.sak()[id].userData.pop=0;if(RUM[u[0]].sak[id].gor&&!["arati","ljus"].includes(id))G.gor(id);R.klart(true,fel===0);return}
    fel++;pil(id,s[0]);if(fel>=3){ljud("bad");nara(u[1]);pil(u[1],TRO[u[0]].sak[u[1]][0]);R.klart(false);return}ljud("bad");R.sag(`<b class="r">Det där är ${s[0].toLowerCase().replace("ganesha","Ganesha")}</b>${s[1]} Leta vidare.`,"fel")};
  R=runda({P,upp,slut:(n,av)=>lab.slut(2,stjN(n,av),`${n} av ${av} besökare fick rätt svar direkt.`)});if(TEST)window.SP={G,R,u:()=>u}}
/* ---------- 3. Packa upp ---------- */
function packa(){vidSak=null;$("hela").onclick=()=>hela();let fel=0,kvar=0,rum=null;
  const upp=bl(ALLA).map(r=>{const egna=bl(Object.keys(RUM[r].sak).filter(id=>id!=="girlang"&&id!=="bima")).slice(0,5),andra=bl(FELPACK[r]).slice(0,3),L=bl([...egna.map(id=>r+"."+id),...andra]);
    return{q:`Packa upp i ${TRO[r].n.toLowerCase()}`,h:"Fem av sakerna hör hemma här. Tryck på dem så ställs de på plats.",knapp:null,extra:`<div class="lada">${L.map(k=>{const[a,b]=k.split(".");return`<button type="button" data-k="${k}">${bild(a,b)}<span>${mj(TRO[a].sak[b][0])}</span></button>`}).join("")}</div>`,
     start(){rum=r;fel=0;kvar=5;N.innerHTML="";prickar={};mark=null;G.visa(r,egna);hela(0);$("era").innerHTML=`<b>${TRO[r].n}</b><span>5 saker saknas</span>`},ratt:()=>TRO[r].v,felrub:"Nu är allt på plats"}});
  P.onclick=e=>{const b=e.target.closest("[data-k]");if(!b||!R||R.klar||b.disabled)return;const[a,id]=b.dataset.k.split("."),s=TRO[a].sak[id];b.disabled=true;
    if(a===rum){b.classList.add("ja");G.satt(id);pil(id,s[0]);kvar--;$("era").innerHTML=`<b>${TRO[rum].n}</b><span>${kvar?kvar+(kvar===1?" sak":" saker")+" saknas":"Allt på plats"}</span>`;if(!kvar){pil(null);R.klart(true,fel<=1)}else{ljud("ok");R.sag(`<b class="r">Den hör hemma här</b>${s[1]}`,"ok")}}
    else{fel++;b.classList.add("nej");ljud("bad");R.sag(`<b class="r">${s[0]} hör hemma i ${TRO[a].n.toLowerCase()}</b>${s[1]}`,"fel")}};
  R=runda({P,upp,slut:(n,av)=>lab.slut(3,stjN(n,av),`${n} av ${av} rum packade du upp med högst ett misstag.`)});if(TEST)window.SP={G,R,rum:()=>rum}}
/* ---------- 4. Samma men olika ---------- */
function samma(){let u=null,vald=null,fel=0,kvar=0;
  const kortet=k=>{if(k.startsWith("t:"))return`<button type="button" class="ko text" data-k="${k}">${u.text[+k.slice(2)]}</button>`;const[a,b]=k.split(".");return`<button type="button" class="ko" data-k="${k}">${bild(a,b)}<span>${mj(TRO[a].sak[b][0])}</span></button>`};
  const upp=PAR.map(p=>({q:p.q,h:p.h+" Tryck först på ett kort och sedan på rutan.",knapp:null,extra:'<div class="lada" id="lada"></div>',
    start(){u=p;vald=null;fel=0;if(p.kol){const L=p.rad.flatMap(([,s])=>s.map((id,i)=>p.kol[i]+"."+id));kvar=L.length;V.innerHTML=`<div class="rut k${p.kol.length}" style="--k:${p.kol.length}">${p.kol.map(k=>`<div class="kol"><img src="bilder/r-${k}.webp" alt="" width="480" height="300"><b>${TRO[k].n}</b></div>`).join("")}${p.rad.map(([t,s])=>`<h3>${t}</h3>${s.map((id,i)=>`<button type="button" class="ruta" data-r="${p.kol[i]}.${id}" aria-label="${t}, ${TRO[p.kol[i]].n}"></button>`).join("")}`).join("")}</div>`;$("lada").innerHTML=bl(L).map(kortet).join("")}
      else{kvar=p.sak.length;V.innerHTML=`<div class="par">${p.sak.map((k,i)=>{const[a,b]=k.split(".");return`<div>${bild(a,b)}<b>${TRO[a].sak[b][0]}</b><small>${TRO[a].n}</small><button type="button" class="ruta" data-r="t:${i}" aria-label="Betydelse för ${TRO[a].sak[b][0]}"></button></div>`}).join("")}</div>`;$("lada").classList.add("rader");$("lada").innerHTML=bl(p.text.map((_,i)=>"t:"+i)).map(kortet).join("")}},ratt:()=>p.e}));
  const valj=k=>{vald=k;P.querySelectorAll(".ko").forEach(b=>b.classList.toggle("vald",b.dataset.k===k));V.classList.toggle("vantar",!!k)};
  P.onclick=e=>{const b=e.target.closest(".ko");if(!b||!R||R.klar)return;valj(vald===b.dataset.k?null:b.dataset.k);ljud("tick")};
  V.onclick=e=>{const c=e.target.closest(".ruta");if(!c||!R||R.klar||c.classList.contains("full"))return;if(!vald){R.sag("Tryck först på ett kort. Sedan väljer du rutan.");return}
    if(c.dataset.r===vald){const b=P.querySelector(`.ko[data-k="${vald}"]`);c.innerHTML=b.innerHTML;c.classList.add("full");b.remove();valj(null);if(!--kvar)R.klart(true,fel<=1);else{ljud("ok");R.sag("Rätt ruta! Ta nästa kort.","ok")}return}
    fel++;ljud("bad");c.classList.remove("miss");void c.offsetWidth;c.classList.add("miss");if(vald.startsWith("t:")){const[a,b]=u.sak[+c.dataset.r.slice(2)].split(".");R.sag(`<b class="r">Inte den</b>${TRO[a].sak[b][0]}: ${TRO[a].sak[b][1]}`,"fel")}
    else{const[a,id]=vald.split("."),[a2]=c.dataset.r.split("."),s=TRO[a].sak[id];R.sag(a===a2?`<b class="r">Rätt rum, men fel rad</b>${s[0]}: ${s[1]}`:`<b class="r">Fel rum</b>${s[0]} finns i ${TRO[a].n.toLowerCase()}. ${s[1]}`,"fel")}valj(null)};
  R=runda({P,upp,slut:(n,av)=>lab.slut(4,stjN(n,av),`${n} av ${av} jämförelser med högst ett misstag.`)});if(TEST)window.SP={R,u:()=>u}}
nivText();lab.hem();
