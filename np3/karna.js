/* Nationella prov: kärnan. Slump med frö, svarsfält, rättning och ritade figurer.
   En uppgift är {html, fields, facit, check?, calc?, bild?}. html har @@0@@, @@1@@ … där fälten ska stå. */
"use strict";
let _fro=Math.floor(Math.random()*2**31);
/* Samma frö ger samma uppgift igen, så att påbörjade omgångar kan sparas och öppnas. */
const fro=s=>{_fro=s>>>0};
function rnd(){_fro=(_fro+0x6D2B79F5)>>>0;let t=_fro;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const R=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const P=a=>a[Math.floor(rnd()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const until=(fn,ok)=>{let v,n=0;do{v=fn();n++}while(!ok(v)&&n<5000);return v};
const L="abcdefgh";
const norm=s=>String(s==null?"":s).trim().toLowerCase().replace(/[.!]+$/,"").replace(/\s+/g," ");
const toNum=v=>{const d=String(v==null?"":v).replace(/[^0-9]/g,"");return d===""?NaN:parseInt(d,10)};
const toTime=v=>{const t=String(v==null?"":v).trim();if(/^\d{1,2}$/.test(t)&&+t<=24)return(+t*60)%720;const m=t.match(/^(\d{1,2})\s*[.:,]?\s*(\d{2})$/);if(!m||+m[2]>59||+m[1]>24)return NaN;return(+m[1]*60+ +m[2])%720};
const fmtT=(h,m)=>`${String(h).padStart(2,"0")}.${String(m).padStart(2,"0")}`;
const frac=(a,b)=>`<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const svar=x=>`<div class="svar"><span>Svar:</span> ${x}</div>`;
const sub=(i,x)=>`<div class="sub"><span class="lbl">${typeof i==="number"?L[i]+")":i}</span><div class="sc">${x}</div></div>`;
const it=s=>`<i>${s}</i>`;
const GOR=it("Gör en beräkning och skriv svar."),VISA=it("Visa hur du löser uppgiften och skriv svar.");
const RINGA=it("Välj ditt svar.");

/* ---------- svarsfält ---------- */
const N=(a,w)=>({k:"num",a,w:w||Math.max(3,String(a).length+1)});
const T=(a,w)=>({k:"txt",a:[].concat(a).map(norm),w:w||8});
const TM=mins=>({k:"time",a:((mins%1440)+1440)%720,w:6});
const MC=(opts,a,layout)=>({k:"mc",opts,a,layout});
const MULTI=(opts,a)=>({k:"multi",opts,a});
const SEL=(opts,a)=>({k:"sel",opts,a});
const FREE=(w,num=true)=>({k:"free",w:w||3,num});
const COL=(x,y,op)=>({k:"col",a:op==="+"?x+y:x-y,x,y,op});
const SELF=(ph)=>({k:"self",ph:ph||"Skriv här eller på papper."});
const SF=["Sant","Falskt"];
const SANT=x=>MC(SF,x?0:1,"sf");
/* Fyll luckor med knappar. form: "rad" (grp = hur många per ruta), "ring", "para" (etiketter i lab). given[i] = förifyllt, annars null. */
const SLOTS=(pal,a,o)=>Object.assign({k:"slots",pal,a,form:"rad",given:a.map(()=>null)},o||{});
const LINE=(min,max,step,big,tal)=>({k:"line",min,max,step,big,tal});
const STAP=(lab,fast,a,max,rut,snap)=>({k:"stap",lab,fast,a,max,rut,snap});
const STEN=(h,t,e)=>({k:"sten",a:[h,t,e]});
const PAR=(items,a)=>({k:"par",items,a});
const KVAL=()=>({k:"kval"});
/* Rutnät att fylla i. a = ["x,y,tecken"] med y nedifrån. En sak i pal: tryck på och av. Flera: välj sak och tryck på en ruta.
   given = ["x,y"] som redan är ifyllda, ax = bokstäver och siffror på kanterna, lod/vag = symmetrilinje före den kolumnen/raden. */
const RUT=(w,h,pal,a,o)=>Object.assign({k:"rut",w,h,pal,a:[...a].sort(),given:[]},o||{});
/* Vrid en linje genom bildens mitt. a = godkända vinklar (0 = vågrät, 90 = lodrät), 15 grader i taget. */
const VRID=(bild,a)=>({k:"vrid",bild,a});

const tomt=v=>v==null||v===""||(Array.isArray(v)&&v.every(x=>x==null||x===""));
const lika=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function checkField(fd,v){
  switch(fd.k){
    case"num":return toNum(v)===fd.a;
    case"col":return String(v==null?"":v).trim()===String(fd.a);
    case"txt":return fd.a.includes(norm(v));
    case"time":return toTime(v)===fd.a;
    case"mc":case"sel":return v!=null&&v!==""&&+v===fd.a;
    case"multi":return Array.isArray(v)&&lika([...v].sort((a,b)=>a-b),fd.a);
    case"slots":return Array.isArray(v)&&fd.a.every((x,i)=>fd.given[i]!=null||v[i]===x);
    case"line":return Array.isArray(v)&&fd.tal.every((x,i)=>fd.step===2&&x%2?Math.abs(v[i]-x)<.6:v[i]===x);
    case"stap":return Array.isArray(v)&&fd.a.every((x,i)=>fd.fast[i]!=null||v[i]===x);
    case"sten":return Array.isArray(v)&&lika(v,fd.a);
    case"par":return Array.isArray(v)&&fd.a.every(([x,y])=>v[x]===y);
    case"rut":return Array.isArray(v)&&lika([...v].sort(),fd.a);
    case"vrid":return v!=null&&fd.a.includes(+v);
    case"kval":return Array.isArray(v)&&v.length===2&&["0,2|2,2","0,-2|2,-2"].includes([...v].sort().join("|"));
    default:return false;
  }
}
const rattas=fd=>fd.k!=="self";
function build(gen){const fields=[];const f=s=>{fields.push(s);return`@@${fields.length-1}@@`};const q=gen(f);q.fields=q.fields||fields;return q}
/* En bool per fält. q.check får svara för de fält den vill; undefined = vanlig kontroll. */
function gradeQ(q,vals){const r=q.check?(q.check(vals)||[]):[];return q.fields.map((fd,i)=>!rattas(fd)?null:tomt(vals[i])?false:r[i]!==undefined?!!r[i]:checkField(fd,vals[i]))}

/* ---------- ritade figurer ---------- */
const bild=(n,cls,alt)=>`<img class="${cls||"bild"}" src="bilder/${n}.webp" alt="${alt||""}" draggable="false">`;
const ikon=n=>bild(n,"ik");
const moln=n=>`<div class="moln">${n.map(x=>`<span>${x}</span>`).join("")}</div>`;
const kort=(d,cls)=>`<div class="kort ${cls||""}">${d.map((x,i)=>`<span style="--r:${[-6,3,-9,7][i%4]}deg">${x}</span>`).join("")}</div>`;
const tab=(h,rows,cls)=>`<div class="tabw"><table class="t ${cls||""}">${h?`<tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>`:""}${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
const lista=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const rutnat2=a=>`<div class="tva">${a.map((x,i)=>sub(i,x)).join("")}</div>`;
function nline({min,max,ticks,labels,arrow}){
  const W=480,x=v=>24+(v-min)/(max-min)*420;
  let s=`<svg class="fig nl" viewBox="0 0 ${W} ${arrow!=null?92:70}" role="img" aria-label="Tallinje">`;
  s+=`<line x1="10" y1="30" x2="464" y2="30" stroke="currentColor" stroke-width="2"/><path d="M464 24 L477 30 L464 36Z" fill="currentColor"/>`;
  ticks.forEach(v=>{const lb=labels.includes(v);s+=`<line x1="${x(v)}" y1="${lb?19:23}" x2="${x(v)}" y2="${lb?41:37}" stroke="currentColor" stroke-width="${lb?2.4:1.6}"/>`});
  labels.forEach(v=>s+=`<text x="${x(v)}" y="64" text-anchor="middle" font-size="21" fill="currentColor">${v}</text>`);
  if(arrow!=null){const X=x(arrow);s+=`<path d="M${X} 90V43M${X-7} 53L${X} 42L${X+7} 53" fill="none" stroke="#1D6FC2" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`}
  return s+"</svg>";
}
function tally(n){
  let s="",x=5;const g=Math.floor(n/5),r=n%5;
  for(let i=0;i<g;i++){for(let j=0;j<4;j++)s+=`<line x1="${x+j*6}" y1="4" x2="${x+j*6}" y2="22"/>`;s+=`<line x1="${x-4}" y1="19" x2="${x+22}" y2="7"/>`;x+=34}
  for(let j=0;j<r;j++)s+=`<line x1="${x+j*6}" y1="4" x2="${x+j*6}" y2="22"/>`;
  const w=x+r*6+4;
  return`<svg class="tally" viewBox="0 0 ${w} 26" width="${w}" height="26" stroke="currentColor" stroke-width="2" stroke-linecap="round" role="img" aria-label="Avprickning med streck">${s}</svg>`;
}
function clockSVG(h,m,dig){
  const ma=m/60*2*Math.PI,ha=((h%12)+m/60)/12*2*Math.PI;
  const hand=(a,l,w)=>`<line x1="60" y1="60" x2="${(60+l*Math.sin(a)).toFixed(1)}" y2="${(60-l*Math.cos(a)).toFixed(1)}" stroke="#1D2B53" stroke-width="${w}" stroke-linecap="round"/>`;
  let s=`<div class="klocka"><svg viewBox="0 0 120 120" role="img" aria-label="Klocka med visare"><circle cx="60" cy="60" r="55" fill="#FFE45C" stroke="#1D2B53" stroke-width="3"/>`;
  for(let i=0;i<60;i++){const a=i/60*2*Math.PI,r1=i%5?51:48;s+=`<line x1="${(60+r1*Math.sin(a)).toFixed(1)}" y1="${(60-r1*Math.cos(a)).toFixed(1)}" x2="${(60+54*Math.sin(a)).toFixed(1)}" y2="${(60-54*Math.cos(a)).toFixed(1)}" stroke="#1D2B53" stroke-width="${i%5?.8:1.8}"/>`}
  for(let i=1;i<=12;i++){const a=i/12*2*Math.PI;s+=`<text x="${(60+40*Math.sin(a)).toFixed(1)}" y="${(60-40*Math.cos(a)+4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#1D2B53">${i}</text>`}
  return s+hand(ha,26,5)+hand(ma,41,3)+`<circle cx="60" cy="60" r="3.8" fill="#1D2B53"/></svg>${dig?`<b>${dig}</b>`:""}</div>`;
}
/* Den dolda sidan med gamla prov (gamla-prov/) sätter NP3_GAMLA. Där ligger stenarna ur proven, annars egna brickor. */
const GAMLA=typeof NP3_GAMLA!=="undefined",ROT=GAMLA?NP3_ROT:"../",BRICKA=GAMLA?bild("sten","st1"):'<i class="bricka"></i>',BRICKORD=GAMLA?"sten":"bricka";
const stenar=n=>`<span class="stenar">${BRICKA.repeat(n)}</span>`;
const stentab=(h,t,e)=>tab(["Hundratal","Tiotal","Ental"],[[stenar(h),stenar(t),stenar(e)]],"hte");
/* Figurer på centimeterskala. Tryck på en sida så läggs linjalen där. figs: listor av [x,y] i cm. */
function linjal(figs,o){
  o=o||{};const C=44,pad=60;const all=figs.flat(),W=Math.max(...all.map(p=>p[0]))*C+2*pad,H=Math.max(...all.map(p=>p[1]))*C+2*pad;
  const pt=p=>[p[0]*C+pad,p[1]*C+pad];let s=`<div class="linj"><svg class="fig" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W*1.15)}px" role="img" aria-label="Figur att mäta">`;
  figs.forEach((f,i)=>{s+=`<polygon points="${f.map(p=>pt(p).join(",")).join(" ")}" fill="${o.farg||"#9CC9EC"}" stroke="#1D2B53" stroke-width="2" stroke-linejoin="round"/>`;
    if(o.namn){const b=Math.max(...f.map(p=>p[1])),m=f.reduce((a,p)=>a+p[0],0)/f.length;const q=pt([m,b]);s+=`<text x="${q[0]}" y="${q[1]-10}" text-anchor="middle" font-size="22" font-weight="700" fill="#1D2B53">${o.namn[i]}</text>`}});
  figs.forEach(f=>{const cx=f.reduce((a,p)=>a+p[0],0)/f.length,cy=f.reduce((a,p)=>a+p[1],0)/f.length;f.forEach((a,i)=>{let b=f[(i+1)%f.length],A=a,B=b;
    /* linjalen ska ligga utanför figuren, med nollan i sidans ena hörn */
    if((B[0]-A[0])*(cy-A[1])-(B[1]-A[1])*(cx-A[0])>0)[A,B]=[B,A];
    const p=pt(A),q=pt(B),v=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;
    s+=`<line data-sida="${p[0].toFixed(1)},${p[1].toFixed(1)},${v.toFixed(2)}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="transparent" stroke-width="30" tabindex="0" role="button" aria-label="Mät den här sidan"/>`})});
  s+=`<g class="lin" pointer-events="none" hidden><rect x="-8" y="0" width="${7*C+16}" height="34" rx="4" fill="#FFF3C4" fill-opacity=".93" stroke="#B48A00"/>`;
  for(let i=0;i<=70;i++){const x=i*C/10;s+=`<line x1="${x}" y1="0" x2="${x}" y2="${i%10?i%5?6:10:14}" stroke="#1D2B53" stroke-width="${i%10?.7:1.6}"/>`}
  for(let i=0;i<=7;i++)s+=`<text x="${i*C}" y="29" text-anchor="middle" font-size="15" font-weight="700" fill="#1D2B53">${i}</text>`;
  return s+`</g></svg><p class="tips">📏 Tryck på en sida för att mäta den.</p></div>`;
}
/* Figurer på rutor. figs: [punkter i rutor, färg, namn] */
function rutfig(w,h,figs){
  const S=30;let g=`<svg class="fig" viewBox="0 0 ${w*S} ${h*S}" style="max-width:${w*S*1.2}px" role="img" aria-label="Figurer på rutat papper">`;
  figs.forEach(([p,c])=>g+=`<polygon points="${p.map(q=>q.map(z=>z*S).join(",")).join(" ")}" fill="${c}"/>`);
  for(let x=0;x<=w;x++)g+=`<line x1="${x*S}" y1="0" x2="${x*S}" y2="${h*S}" stroke="#8FA3C4" stroke-opacity=".55"/>`;
  for(let y=0;y<=h;y++)g+=`<line x1="0" y1="${y*S}" x2="${w*S}" y2="${y*S}" stroke="#8FA3C4" stroke-opacity=".55"/>`;
  figs.forEach(([p,,n])=>{g+=`<polygon points="${p.map(q=>q.map(z=>z*S).join(",")).join(" ")}" fill="none" stroke="#1D2B53" stroke-width="2.2"/>`;
    if(n){const mx=p.reduce((a,q)=>a+q[0],0)/p.length,my=Math.max(...p.map(q=>q[1]));g+=`<text x="${mx*S}" y="${my*S-9}" text-anchor="middle" font-size="19" font-weight="700" fill="#1D2B53" stroke="#fff" stroke-width="4" paint-order="stroke">${n}</text>`}});
  return g+"</svg>";
}
const rekt=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

const FARG={"Röd":"#EA5547","Blå":"#356FBA","Gul":"#FFF04D","Svart":"#1D1D1B","Grön":"#4FA77B","Päron":"#A3CE6A","Choklad":"#7E4A0D","Hallon":"#E4004F"};
/* Klosstorn på ett bord. rader = antal klossar per rad nerifrån, f = färger nerifrån. */
function torn(rader,f){
  const W=170,H=rader.length*26+80;let y=H-80,i=0,s="";
  rader.forEach(n=>{const g=n===2?8:0,w=n*32+(n-1)*g;y-=26;for(let j=0;j<n;j++)s+=`<rect x="${85-w/2+j*(32+g)}" y="${y+1}" width="32" height="25" fill="${FARG[f[i++]]||"#fff"}" stroke="#1D1D1B" stroke-width="1.4"/>`});
  y=H-79;return`<svg class="fig" viewBox="0 0 ${W} ${H}" style="max-width:190px" role="img" aria-label="Torn av klossar på ett bord"><g fill="#A8742F" stroke="#1D1D1B"><rect x="42" y="${y}" width="7" height="68"/><rect x="121" y="${y}" width="7" height="68"/><rect x="15" y="${y}" width="140" height="12"/></g>${s}</svg>`;
}
const klossrad=f=>`<span class="klossrad">${f.map(x=>`<i style="background:${FARG[x]}"></i>`).join("")}</span>`;

const RFARG=["Röd","Blå","Gul","Svart"];

const kodruta=K=>`<div class="kodruta">${K.map(([c,b])=>`<div><span class="sym">${c}</span> betyder <b>${b}</b></div>`).join("")}</div>`;

/* ---------- uppställning (facit och tom) ---------- */
function digitsArr(n,w){return String(n).padStart(w," ").split("").map(c=>c===" "?null:+c)}
function colFormHTML(a,b,op,r){
  const cell=(d,cls)=>`<td class="dg${cls?" "+cls:""}">${d==null||d===""?"":d}</td>`;
  if(op==="+"){
    const w=String(r).length,ad=digitsArr(a,w),bd=digitsArr(b,w),res=new Array(w).fill(0),c2=new Array(w).fill(0);let c=0;
    for(let i=w-1;i>=0;i--){const s=(ad[i]||0)+(bd[i]||0)+c;res[i]=s%10;c=Math.floor(s/10);if(c>0&&i>0)c2[i-1]=c}
    return`<table class="calcgrid"><tr class="mkrow"><td class="opcell"></td>${c2.map(c=>cell(c||"","mk")).join("")}</tr><tr><td class="opcell"></td>${ad.map(d=>cell(d)).join("")}</tr><tr class="opline"><td class="opcell">+</td>${bd.map(d=>cell(d)).join("")}</tr><tr class="resrow"><td class="opcell">=</td>${res.map(d=>cell(d)).join("")}</tr></table>`;
  }
  const w=String(a).length,ad=digitsArr(a,w),bd=digitsArr(b,w),res=new Array(w).fill(0),nb=new Array(w+1).fill(false);let bo=0;
  for(let i=w-1;i>=0;i--){let t=(ad[i]||0)-bo;const u=bd[i]||0;if(t<u){t+=10;nb[i]=true}res[i]=t-u;bo=nb[i]?1:0}
  const eff=ad.map((d,i)=>(d||0)+(nb[i]?10:0)-(nb[i+1]?1:0));let lead=true;const rs=res.map((d,i)=>{if(lead&&d===0&&i<w-1)return"";lead=false;return d});
  return`<table class="calcgrid"><tr class="mkrow"><td class="opcell"></td>${eff.map((e,i)=>cell(e!==(ad[i]||0)?e:"","mk")).join("")}</tr><tr><td class="opcell"></td>${ad.map((d,i)=>cell(d,eff[i]!==(d||0)&&d!=null?"struck":"")).join("")}</tr><tr class="opline"><td class="opcell">−</td>${bd.map(d=>cell(d)).join("")}</tr><tr class="resrow"><td class="opcell">=</td>${rs.map(d=>cell(d)).join("")}</tr></table>`;
}
const OPS=["−","+","·","="];
/* a ? b ? c med två tecken, exakt ett likhetstecken */
function signOK(a,b,c,i1,i2){if(tomt(i1)&&i1!==0||tomt(i2)&&i2!==0)return false;const s1=OPS[i1],s2=OPS[i2],ap=(x,o,y)=>o==="+"?x+y:o==="−"?x-y:x*y;
  if(s1==="="&&s2!=="=")return a===ap(b,s2,c);if(s2==="="&&s1!=="=")return ap(a,s1,b)===c;return false}
