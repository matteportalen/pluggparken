/* Nationella prov: svarsfälten på skärmen och på papper.
   ritaFalt(fd, i, v) ger html. kopplaFalt(rot, q, v, andrat) gör dem interaktiva. v är listan med svar och ändras på plats. */
"use strict";
const PEK=matchMedia("(pointer:coarse)").matches;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const arFarg=x=>x in FARG;
const tecken=f=>f.opts.every(x=>x.length<2);
const symb=x=>arFarg(x)?`<i class="farg" style="background:${FARG[x]}"></i>`:x;
const ren=s=>String(s).replace(/<img[^>]*bilder\/pizza(\d)[^>]*>/g,"pizzabit $1").replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,"$1 delat med $2").replace(/<[^>]+>/g,"").trim();

/* ---------- ritning ---------- */
const NL={W:520,x:(f,v)=>30+(v-f.min)/(f.max-f.min)*450};
function linjeSVG(f,v,vald){
  let s=`<svg class="fig linje" viewBox="0 0 ${NL.W} 128" role="group" aria-label="Tallinje från ${f.min} till ${f.max}"><rect class="yta" width="${NL.W}" height="128" fill="transparent"/><path d="M8 84H504M500 77L513 84L500 91" fill="none" stroke="#1D2B53" stroke-width="2.4"/>`;
  for(let t=f.min;t<=f.max;t+=f.step){const b=f.big.includes(t),x=NL.x(f,t);s+=`<line x1="${x}" x2="${x}" y1="${b?72:77}" y2="${b?96:91}" stroke="#1D2B53" stroke-width="${b?2.6:1.6}"/>`;if(b)s+=`<text x="${x}" y="120" text-anchor="middle" font-size="22" fill="#1D2B53">${t}</text>`}
  f.tal.forEach((n,i)=>{if(v[i]==null)return;const x=NL.x(f,v[i]);s+=`<g class="nal${vald===i?" vald":""}" data-t="${i}"><line x1="${x}" x2="${x}" y1="44" y2="84" stroke-width="3"/><circle cx="${x}" cy="84" r="4"/><rect x="${x-23}" y="8" width="46" height="36" rx="9"/><text x="${x}" y="33" text-anchor="middle" font-size="21" font-weight="700">${n}</text></g>`});
  return s+"</svg>";
}
function stapSVG(f,v){
  const n=f.lab.length,K=n>5?66:78,W=46+n*K,H=300,y0=250,y=t=>y0-t/f.max*230;let s=`<svg class="fig stapel" viewBox="0 0 ${W} ${H}" role="img" aria-label="Stapeldiagram">`;
  for(let t=0;t<=f.max;t+=f.rut)s+=`<line x1="38" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="${t?"#C9D5EA":"#1D2B53"}" stroke-width="${t?1.2:2}"/><text x="31" y="${y(t)+5}" text-anchor="end" font-size="15" fill="#1D2B53">${t}</text>`;
  if(f.snap<f.rut)for(let t=f.snap;t<=f.max;t+=f.snap)if(t%f.rut)s+=`<line x1="38" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="#E6ECF6"/>`;
  f.lab.forEach((l,i)=>{const fast=f.fast[i]!=null,h=fast?f.fast[i]:v[i]||0,x=38+i*K+(K-40)/2;
    s+=`<g ${fast?"":`class="dra" data-s="${i}"`}><rect x="${38+i*K}" y="0" width="${K}" height="${y0}" fill="transparent"/><rect x="${x}" y="${y(h)}" width="40" height="${y0-y(h)}" fill="${fast?"#9FB3D6":"#3D7BE8"}" stroke="#1D2B53" stroke-width="1.6"/>${fast?"":`<rect x="${x-5}" y="${y(h)-7}" width="50" height="14" rx="7" fill="#FFD84D" stroke="#1D2B53" stroke-width="1.6"/>`}</g><text x="${38+i*K+K/2}" y="272" text-anchor="middle" font-size="${n>5?12.5:15}" fill="#1D2B53">${l}</text>`});
  return s+"</svg>";
}
const KV={p:([x,y])=>[150+(x+y)*22,120+(y-x)*22]};
function kvalSVG(v){
  let g="";for(let i=-12;i<=12;i++)g+=`<path d="M${150+i*44-300} ${98-300}l600 600M${150+i*44+300} ${98-300}l-600 600" />`;
  const P2=(v||[]).map(s=>s.split(",").map(Number)),L0=[[0,0],[2,0]];let s=`<svg class="fig kval" viewBox="0 0 300 240" style="max-width:420px" role="group" aria-label="Rutnät att rita på"><g stroke="#C4CFE2" fill="none">${g}</g>`;
  if(P2.length===2){const[a,b]=P2,d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);const[o1,o2]=d(a,L0[1])+d(b,L0[0])<=d(b,L0[1])+d(a,L0[0])?[a,b]:[b,a];s+=`<polygon points="${[L0[0],L0[1],o1,o2].map(p=>KV.p(p).join(",")).join(" ")}" fill="#3D7BE8" fill-opacity=".18" stroke="#3D7BE8" stroke-width="3"/>`}
  const A=KV.p(L0[0]),B=KV.p(L0[1]);s+=`<path d="M${A}L${B}" stroke="#1D2B53" stroke-width="4" stroke-linecap="round"/>`;
  for(let x=-4;x<=6;x++)for(let y=-5;y<=5;y++){const[X,Y]=KV.p([x,y]);if(X<8||X>292||Y<8||Y>232)continue;const on=(v||[]).includes(x+","+y);s+=`<g data-p="${x},${y}"><circle cx="${X}" cy="${Y}" r="17" fill="transparent"/><circle cx="${X}" cy="${Y}" r="${on?7:2.6}" fill="${on?"#3D7BE8":"#8FA3C4"}"/></g>`}
  return s+"</svg>";
}
function rutHTML(f,v,vald,las){
  const pa={};(v||[]).forEach(s=>{const[x,y,t]=s.split(",");pa[x+","+y]=t});let h="";
  for(let y=f.h-1;y>=0;y--){if(f.ax)h+=`<b>${y+1}</b>`;for(let x=0;x<f.w;x++){const c=x+","+y,g=f.given.includes(c),t=pa[c],n=f.ax?"ABCDEFGH"[x]+(y+1):`rad ${f.h-y}, kolumn ${x+1}`;
    h+=`<button type="button" data-r="${c}" ${g||las?"disabled":""} class="${g?"g":""}${t?" pa":""}${f.lod===x?" lod":""}${f.vag===y+1?" vag":""}" aria-label="Ruta ${n}${t||g?", ifylld":""}">${t&&f.pal.length>1?t:""}</button>`}}
  if(f.ax)h+="<b></b>"+[..."ABCDEFGH"].slice(0,f.w).map(x=>`<b>${x}</b>`).join("");
  return`<div class="rutor${f.ax?" ax":""}" style="--w:${f.w}">${h}</div>`+(las||f.pal.length<2?"":`<div class="palett">${f.pal.map((x,k)=>`<button type="button" data-verk="${k}" class="${vald===k?"akt":""}" aria-pressed="${vald===k}">${x}<span>${f.namn[k]}</span></button>`).join("")}</div>`);
}
function vridHTML(f,v,las){
  const a=v==null?45:+v,r=-a*Math.PI/180,X=78*Math.cos(r),Y=78*Math.sin(r);
  return`<div class="vrid"><div class="vridbild">${f.bild}${las==="papper"?"":`<svg viewBox="0 0 160 160" aria-hidden="true"><line x1="${(80-X).toFixed(1)}" y1="${(80-Y).toFixed(1)}" x2="${(80+X).toFixed(1)}" y2="${(80+Y).toFixed(1)}" stroke="#D8392F" stroke-width="3.5" stroke-linecap="round" ${v==null?'stroke-dasharray="7 8"':""}/></svg>`}</div>${las?"":`<div class="pm"><button type="button" data-vrid="15" aria-label="Vrid linjen åt vänster">↺</button><button type="button" data-vrid="-15" aria-label="Vrid linjen åt höger">↻</button></div>`}</div>`;
}
function slotsHTML(f,i,v,akt,las){
  const c=j=>{const g=f.given[j]!=null,x=g?f.given[j]:v[j];return`<button type="button" class="ruta${g?" given":""}${arFarg(x)?" fargad":""}${!las&&akt===j?" akt":""}" data-c="${j}" ${g||las?"disabled":""} ${arFarg(x)?`style="background:${FARG[x]}"`:""} aria-label="${x==null||x===""?"tom ruta":esc(ren(x))||"ifylld ruta"}">${x==null||arFarg(x)?"":x}</button>`};
  const n=f.a.length,ix=[...Array(n).keys()];let h;
  if(f.form==="para")h=`<div class="parlista">${f.lab.map((l,j)=>`<div class="parrad"><span>${l}</span>${c(j)}</div>`).join("")}</div>`;
  else if(f.form==="ring")h=`<div class="ring ${f.oval||""}">${ix.map(j=>{const a=j/n*2*Math.PI-Math.PI/2;return`<span style="left:${(50+42*Math.cos(a)).toFixed(2)}%;top:${(50+41*Math.sin(a)).toFixed(2)}%">${c(j)}</span>`}).join("")}</div>`;
  else if(f.form==="torn"){let k=0;h=`<div class="torn">${f.rader.map(r=>`<div>${Array.from({length:r},()=>c(k++)).join("")}</div>`).join("")}</div>`}
  else{const g=f.grp||n,d=[];for(let k=0;k<n;k+=g)d.push(ix.slice(k,k+g));h=`<div class="remsa ${f.form}">${d.map((a,k)=>`<div class="grupp"${f.farg?` style="background:${f.farg}"`:""}>${a.map(c).join("")}${f.under?`<b>${f.under[k]}</b>`:""}</div>`).join("")}</div>`}
  if(las)return h;
  return h+`<div class="palett" aria-label="Välj vad du ska lägga i den markerade rutan">${f.pal.map((x,k)=>`<button type="button" data-pal="${k}" class="${arFarg(x)?"pf":""}">${symb(x)}${arFarg(x)?`<span>${x}</span>`:""}</button>`).join("")}<button type="button" data-pal="x" class="sudd" aria-label="Sudda">⌫</button></div>`;
}
const PARF=["#FFE45C","#A9D8F5","#F6BFD8","#BFE5B0","#E0CBF5"];
function parHTML(f,v,vald,las){
  const nr={};let k=0;f.items.forEach((_,i)=>{const j=v[i];if(j!=null&&!(i in nr)){nr[i]=nr[j]=k++}});
  return`<div class="parrut">${f.items.map((x,i)=>`<button type="button" data-par="${i}" ${las?"disabled":""} class="${vald===i?"akt":""}" ${i in nr?`style="background:${PARF[nr[i]]}"`:""}>${x}${i in nr?`<b>${nr[i]+1}</b>`:""}</button>`).join("")}</div>`;
}
function stenHTML(v,las){
  const s=v||[0,0,0];return`<div class="stenlada">${["Hundratal","Tiotal","Ental"].map((n,i)=>`<div><b>${n}</b><div class="hog">${BRICKA.repeat(s[i])}</div>${las?"":`<div class="pm"><button type="button" data-sten="${i},-1" aria-label="Ta bort en ${BRICKORD} från ${n.toLowerCase()}">−</button><button type="button" data-sten="${i},1" aria-label="Lägg en ${BRICKORD} i ${n.toLowerCase()}">+</button></div>`}</div>`).join("")}</div>`;
}
function colHTML(f,i,v,mk,las){
  const w=Math.max(String(f.x).length,String(f.y).length,String(f.a).length),A=digitsArr(f.x,w),B=digitsArr(f.y,w),V=String(v||"").padStart(w," ").slice(-w);
  const c=(j,typ,x)=>`<td><input class="siff ${typ}" ${las?"disabled":""} data-f="${i}" data-${typ}="${j}" value="${x===" "?"":esc(x)}" maxlength="${typ==="mk"?2:1}" inputmode="${PEK?"none":"numeric"}" autocomplete="off" aria-label="${typ==="mk"?"Minnessiffra":"Svar"}, ${["ental","tiotal","hundratal","tusental"][w-1-j]}"></td>`;
  return`<table class="stall"><tr><td></td>${A.map((_,j)=>c(j,"mk",(mk||[])[j]||"")).join("")}</tr><tr><td></td>${A.map((d,j)=>`<td><button type="button" class="stryk${(mk||[])["s"+j]?" pa":""}" ${las||f.op==="+"||d==null?"disabled":""} data-stryk="${j}" aria-label="${d==null?"":f.op==="+"?d:"Stryk siffran "+d}">${d==null?"":d}</button></td>`).join("")}</tr><tr class="ln"><td>${f.op==="+"?"+":"−"}</td>${B.map(d=>`<td>${d==null?"":d}</td>`).join("")}</tr><tr><td>=</td>${A.map((_,j)=>c(j,"sv",V[j])).join("")}</tr></table>`;
}
function ritaFalt(f,i,v,o){
  o=o||{};const las=o.las?"disabled":"",kl=o.ratt===true?" ratt":o.ratt===false?" fel":"";let h;
  switch(f.k){
    case"num":case"free":case"time":return`<input class="in${kl}" data-f="${i}" ${las} style="width:${f.w*.72+1.3}em" value="${esc(v)}" inputmode="${PEK?"none":"numeric"}" autocomplete="off" placeholder="${f.k==="time"?"":""}" aria-label="${f.k==="time"?"Skriv klockslag, till exempel 10.20":"Skriv svar"}">`;
    case"txt":return`<input class="in txt${kl}" data-f="${i}" ${las} style="width:${f.w*.72+1.3}em" value="${esc(v)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Skriv svar">`;
    case"sel":return`<select class="in${kl}" data-f="${i}" ${las} aria-label="Välj"><option value="">${tecken(f)?"?":"Välj"}</option>${f.opts.map((x,k)=>`<option value="${k}" ${v!=null&&v!==""&&+v===k?"selected":""}>${esc(x)}</option>`).join("")}</select>`;
    case"mc":h=`<span class="val ${f.layout||""}" role="radiogroup">${f.opts.map((x,k)=>`<button type="button" role="radio" ${las} aria-checked="${v===k}" data-mc="${k}">${x}</button>`).join("")}</span>`;break;
    case"multi":h=`<span class="val flera" role="group" aria-label="Du kan välja flera">${f.opts.map((x,k)=>`<button type="button" role="checkbox" ${las} aria-checked="${(v||[]).includes(k)}" data-mu="${k}">${x}</button>`).join("")}</span>`;break;
    case"slots":h=slotsHTML(f,i,v||[],o.akt,o.las);break;
    case"line":h=`<div class="lyta">${linjeSVG(f,v||[],o.vald)}</div>`+(o.las?"":`<div class="talbricka">${f.tal.map((n,k)=>`<button type="button" data-tal="${k}" class="${o.vald===k?"akt":""}${v&&v[k]!=null?" lagd":""}">${n}</button>`).join("")}<span class="knuff"><button type="button" data-knuff="-1" aria-label="Flytta ett steg åt vänster">◀</button><button type="button" data-knuff="1" aria-label="Flytta ett steg åt höger">▶</button></span></div>`);break;
    case"stap":h=stapSVG(f,v||[])+(o.las?"":`<div class="stapknapp" style="padding-left:${(38/(46+f.lab.length*(f.lab.length>5?66:78))*100).toFixed(1)}%">${f.lab.map((l,k)=>f.fast[k]!=null?"<span></span>":`<span><button type="button" data-stap="${k},1" aria-label="Högre: ${l}">▲</button><button type="button" data-stap="${k},-1" aria-label="Lägre: ${l}">▼</button></span>`).join("")}</div>`);break;
    case"sten":h=stenHTML(v,o.las);break;
    case"par":h=parHTML(f,v||[],o.vald,o.las);break;
    case"kval":h=kvalSVG(v);break;
    case"rut":h=rutHTML(f,v,o.verk||0,o.las);break;
    case"vrid":h=vridHTML(f,v,o.las);break;
    case"col":h=colHTML(f,i,v,o.mk,o.las);break;
    case"self":h=`<textarea data-f="${i}" ${las} rows="3" placeholder="${esc(f.ph)}" aria-label="Skriv din förklaring">${esc(v)}</textarea>`;break;
  }
  return`<div class="falt f-${f.k}${kl}" data-falt="${i}">${h}</div>`;
}
const ritaUppgift=(q,v,o)=>q.html.replace(/@@(\d+)@@/g,(_,i)=>ritaFalt(q.fields[i],+i,v[i],o?{...o,ratt:o.res?o.res[i]:undefined}:null));

/* ---------- interaktion ---------- */
function kopplaFalt(rot,q,v,andrat){
  const st=q.fields.map(f=>f.k==="slots"?{akt:f.given.findIndex(x=>x==null)}:f.k==="col"?{mk:{}}:{});
  const om=i=>{const e=rot.querySelector(`[data-falt="${i}"]`);if(e)e.outerHTML=ritaFalt(q.fields[i],i,v[i],st[i])};
  q.fields.forEach((f,i)=>{if(["slots","line"].includes(f.k))om(i)});
  const satt=(i,x)=>{v[i]=x;andrat(i)};
  const steg=(f)=>f.step===2?1:f.step;
  const linX=(e,svg,f)=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*NL.W,s=steg(f);return Math.min(f.max,Math.max(f.min,Math.round(((x-30)/450*(f.max-f.min))/s)*s+f.min))};
  rot.onclick=e=>{
    const sida=e.target.closest("[data-sida]");if(sida){const[x,y,a]=sida.dataset.sida.split(","),g=sida.closest("svg").querySelector(".lin");g.removeAttribute("hidden");g.setAttribute("transform",`translate(${x} ${y}) rotate(${a})`);g.classList.toggle("upp",Math.abs(a)>91);return}
    const el=e.target.closest("[data-falt]");if(!el||el.querySelector(":disabled")&&el.dataset.las)return;const i=+el.dataset.falt,f=q.fields[i],s=st[i],b=e.target.closest("button,[data-p]");
    if(!b||b.disabled)return;const d=b.dataset;
    if(d.mc!=null){satt(i,+d.mc);el.querySelectorAll("[data-mc]").forEach(x=>x.setAttribute("aria-checked",x===b));return}
    if(d.mu!=null){const a=new Set(v[i]||[]),k=+d.mu;a.has(k)?a.delete(k):a.add(k);satt(i,[...a].sort((x,y)=>x-y));b.setAttribute("aria-checked",a.has(k));return}
    if(d.c!=null){s.akt=+d.c;om(i);return}
    if(d.pal!=null){const a=f.a.map((_,k)=>(v[i]||[])[k]??null);if(s.akt<0)return;a[s.akt]=d.pal==="x"?null:f.pal[d.pal];
      /* i "para ihop" används varje svar bara en gång */
      if(f.form==="para"&&!f.fler&&d.pal!=="x")a.forEach((x,k)=>{if(k!==s.akt&&x===f.pal[d.pal])a[k]=null});
      satt(i,a);if(d.pal!=="x"){const n=a.length;for(let k=1;k<=n;k++){const j=(s.akt+k)%n;if(f.given[j]==null&&a[j]==null){s.akt=j;break}}}om(i);return}
    if(d.verk!=null){s.verk=+d.verk;om(i);return}
    if(d.r!=null){let a=[...(v[i]||[])];const k=s.verk||0,ny=d.r+","+f.pal[k],fanns=a.includes(ny);a=a.filter(x=>!x.startsWith(d.r+",")&&!(f.pal.length>1&&x.endsWith(","+f.pal[k])));if(!fanns)a.push(ny);
      satt(i,a.length?a:null);if(!fanns&&f.pal.length>1){const n=f.pal.findIndex(t=>!a.some(x=>x.endsWith(","+t)));if(n>=0)s.verk=n}om(i);const c=rot.querySelector(`[data-falt="${i}"] [data-r="${d.r}"]`);c&&c.focus({preventScroll:true});return}
    if(d.vrid!=null){satt(i,((v[i]==null?45:+v[i])+ +d.vrid+180)%180);om(i);const c=rot.querySelector(`[data-falt="${i}"] [data-vrid="${d.vrid}"]`);c&&c.focus();return}
    if(d.par!=null){const k=+d.par,a=f.items.map((_,j)=>(v[i]||[])[j]??null);if(a[k]!=null){a[a[k]]=null;a[k]=null;s.vald=null}else if(s.vald==null)s.vald=k;else{if(s.vald!==k){a[k]=s.vald;a[s.vald]=k}s.vald=null}satt(i,a);om(i);return}
    if(d.sten!=null){const[k,n]=d.sten.split(",").map(Number),a=[...(v[i]||[0,0,0])];a[k]=Math.max(0,Math.min(9,a[k]+n));satt(i,a);om(i);const c=rot.querySelector(`[data-falt="${i}"] [data-sten="${d.sten}"]`);c&&c.focus();return}
    if(d.stap!=null){const[k,n]=d.stap.split(",").map(Number),a=f.a.map((_,j)=>(v[i]||[])[j]??null);a[k]=Math.max(0,Math.min(f.max,(a[k]||0)+n*f.snap));satt(i,a);om(i);const c=rot.querySelector(`[data-falt="${i}"] [data-stap="${d.stap}"]`);c&&c.focus();return}
    if(d.p!=null){if(["0,0","1,0","2,0"].includes(d.p))return;let a=[...(v[i]||[])];a=a.includes(d.p)?a.filter(x=>x!==d.p):[...a,d.p].slice(-2);satt(i,a);om(i);return}
    if(d.tal!=null){s.vald=s.vald===+d.tal?null:+d.tal;om(i);return}
    if(d.knuff!=null){if(s.vald==null)return;const a=f.tal.map((_,j)=>(v[i]||[])[j]??null);a[s.vald]=Math.max(f.min,Math.min(f.max,(a[s.vald]??f.min)+d.knuff*steg(f)));satt(i,a);om(i);const c=rot.querySelector(`[data-falt="${i}"] [data-knuff="${d.knuff}"]`);c&&c.focus();return}
    if(d.stryk!=null){s.mk["s"+d.stryk]=!s.mk["s"+d.stryk];b.classList.toggle("pa")}
  };
  /* dra: tal på tallinjen och staplar */
  rot.onpointerdown=e=>{
    const el=e.target.closest("[data-falt]");if(!el)return;const i=+el.dataset.falt,f=q.fields[i],s=st[i];if(!f||el.dataset.las)return;
    if(f.k==="line"){
      const br=e.target.closest("[data-tal]"),nal=e.target.closest("[data-t]"),yta=e.target.closest(".lyta");let t=br?+br.dataset.tal:nal?+nal.dataset.t:s.vald;if(t==null||!(br||yta))return;
      const a=f.tal.map((_,j)=>(v[i]||[])[j]??null);let flytt=!br&&!nal;const x0=e.clientX,y0=e.clientY;
      const g=ev=>{if(!flytt&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<7)return;flytt=true;ev.preventDefault&&ev.preventDefault();const svg=rot.querySelector(`[data-falt="${i}"] svg`);a[t]=linX(ev,svg,f);s.vald=t;v[i]=a;svg.outerHTML=linjeSVG(f,a,t)};
      if(flytt)g(e);if(!br)e.preventDefault();
      const slut=()=>{removeEventListener("pointermove",g);removeEventListener("pointerup",slut);removeEventListener("pointercancel",slut);if(flytt){satt(i,a);const vakt=ev=>{ev.stopPropagation()};addEventListener("click",vakt,{capture:true,once:true});setTimeout(()=>removeEventListener("click",vakt,true),60);om(i)}else if(nal){s.vald=t;om(i)}};
      addEventListener("pointermove",g);addEventListener("pointerup",slut);addEventListener("pointercancel",slut);
    }else if(f.k==="stap"){
      const g0=e.target.closest("[data-s]");if(!g0)return;e.preventDefault();const k=+g0.dataset.s,a=f.a.map((_,j)=>(v[i]||[])[j]??null);
      const g=ev=>{const svg=rot.querySelector(`[data-falt="${i}"] svg`),r=svg.getBoundingClientRect(),y=(ev.clientY-r.top)/r.height*300;a[k]=Math.max(0,Math.min(f.max,Math.round((250-y)/230*f.max/f.snap)*f.snap));v[i]=a;svg.outerHTML=stapSVG(f,a)};g(e);
      const slut=()=>{removeEventListener("pointermove",g);removeEventListener("pointerup",slut);removeEventListener("pointercancel",slut);satt(i,a)};
      addEventListener("pointermove",g);addEventListener("pointerup",slut);addEventListener("pointercancel",slut);
    }
  };
  rot.oninput=e=>{const t=e.target,i=+t.dataset.f;if(!q.fields[i])return;const f=q.fields[i];
    if(t.dataset.mk!=null){t.value=t.value.replace(/\D/g,"");st[i].mk[t.dataset.mk]=t.value;return}
    if(t.dataset.sv!=null){t.value=t.value.replace(/\D/g,"").slice(-1);const c=[...rot.querySelectorAll(`[data-f="${i}"][data-sv]`)];const s=c.map(x=>x.value||" ").join("");satt(i,s.trim()?s:"");if(t.value){const n=c[+t.dataset.sv-1];n&&!n.value&&n.focus()}return}
    if(f.k==="num"||f.k==="free"){const r=t.value.replace(/[^\d\s]/g,"");if(r!==t.value)t.value=r}
    satt(i,t.value)};
  rot.onchange=e=>{if(e.target.tagName==="SELECT"){const x=e.target.value;satt(+e.target.dataset.f,x===""?null:+x)}};
}

/* ---------- på papper ---------- */
const streck=w=>`<span class="pstreck" style="width:${w}em"></span>`;
function pappersFalt(f){
  switch(f.k){
    case"num":case"free":case"time":case"txt":return streck(Math.max(3,f.w*.8));
    case"sel":return tecken(f)?'<span class="pruta"></span>':streck(6);
    case"mc":case"multi":return`<div class="pval ${f.layout==="col"?"col":""}">${f.opts.map(x=>`<span><i class="pkryss"></i>${x}</span>`).join("")}</div>`;
    case"slots":{const g={...f,given:f.given};return slotsHTML(g,0,[],-1,true)+`<p class="pval">Välj bland: ${f.pal.map(x=>`<span>${arFarg(x)?x.toLowerCase():x}</span>`).join("")}</p>`}
    case"line":return`<p>Tal: <b>${f.tal.join(", ")}</b></p>`+linjeSVG(f,[]);
    case"stap":return stapSVG(f,[]).replace(/<rect[^>]*fill="#FFD84D"[^>]*>/g,"");
    case"sten":return tab(["Hundratal","Tiotal","Ental"],[["","",""]],"hte");
    case"par":return`<div class="parrut">${f.items.map(x=>`<span>${x}</span>`).join("")}</div>`;
    case"kval":return kvalSVG([]);
    case"rut":return rutHTML(f,[],-1,true);
    case"vrid":return vridHTML(f,null,"papper");
    case"col":return'<div class="prakna"></div><p>Svar: '+streck(5)+"</p>";
    default:return'<div class="prader"></div>';
  }
}
const pappersUppgift=q=>q.html.replace(/@@(\d+)@@/g,(_,i)=>pappersFalt(q.fields[i])).replace(/<p class="tips">.*?<\/p>/g,"").replace(/Dra staplarna till rätt höjd/g,"Rita staplarna till rätt höjd").replace("Vrid den röda linjen","Vrid linjen").replace("Vrid linjen så att den blir","Rita en linje som blir").replace("Lägg glasskulorna.","Rita glasskulorna.").replace("Lägg en penna","Rita en penna").replace(/Lägg ett (hjärta|kryss)/g,"Rita ett $1").replace(" Tryck där de två andra hörnen ska vara.","")+(q.calc?'<div class="prakna"></div>':q.visa?'<div class="prakna hog2"></div>':"");
