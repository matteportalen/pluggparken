/* Vikingaresan: segla fritt på en riktig karta, köp och sälj i hamnarna, kom hem före vintern.
   Kartan: karta/karta.webp (skript/vikingakarta.py), 1 pixel = 1,25 km. karta/vatten.png säger var det är vatten (2,5 km per ruta). */
import{$,lugn,ljud,stj,konfetti,las}from"../labb.js?v=2";
import{VAROR,HAMNAR,RESOR,MATBILD,SILVER}from"./varor.js?v=1";
import{FLODER}from"./floder.js?v=1";
import{hamnbild,skeppSvg}from"./hamnbild.js?v=1";
const W=3520,H=2640,MW=1760,MH=1320,PLATS=10,VINTER=184,TAKT=.8;
const MAN=[["maj",31],["juni",30],["juli",31],["augusti",31],["september",30],["oktober",31],["november",30]];
export const datum=d=>{d=Math.floor(d);for(const[m,n]of MAN){if(d<n)return`${d+1} ${m}`;d-=n}return"vinter"};
const pl=(n,a,b)=>`${n} ${n===1?a:b}`,dagar=n=>pl(n,"dag","dagar");
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),vink=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* ---------- världen ---------- */
let karta=null,vatten=null;
const bildLadda=s=>new Promise((ok,nej)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=nej;i.src=s});
export async function ladda(){if(vatten)return;const[k,m]=await Promise.all([bildLadda("karta/karta.webp?v=1"),bildLadda("karta/vatten.png?v=1")]);
  const c=document.createElement("canvas");c.width=MW;c.height=MH;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(m,0,0);const d=x.getImageData(0,0,MW,MH).data,v=new Uint8Array(MW*MH);for(let i=0;i<v.length;i++)v[i]=d[i*4]>127?1:0;karta=k;vatten=v}
const blott=(x,y)=>{const i=x>>1,j=y>>1;return i>=4&&j>=4&&i<MW-4&&j<MH-4&&vatten[j*MW+i]===1};
const narVatten=(x,y)=>{if(blott(x,y))return[x,y];for(let r=2;r<90;r+=2)for(let a=0;a<6.28;a+=.25){const p=x+Math.cos(a)*r,q=y+Math.sin(a)*r;if(blott(p,q))return[p,q]}return[x,y]};
/* floder: längd längs varje */
const F={};for(const[k,p]of Object.entries(FLODER)){const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));F[k]={p,l,L:l[l.length-1]}}
const pa=(f,s)=>{const{p,l,L}=F[f];s=clamp(s,0,L);let a=0,b=l.length-1;while(b-a>1){const m=a+b>>1;l[m]<=s?a=m:b=m}const t=(s-l[a])/(l[b]-l[a]||1);return{x:p[a][0]+(p[b][0]-p[a][0])*t,y:p[a][1]+(p[b][1]-p[a][1])*t,v:Math.atan2(p[b][1]-p[a][1],p[b][0]-p[a][0])}};
const sVid=(f,x,y)=>{let b=1e9,s=0;F[f].p.forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<b){b=d;s=F[f].l[i]}});return s};
/* var floderna börjar och slutar: N = haven i norr och väster (och Ladoga), S = Svarta havet */
const ANDE={volchov:["N","holmgard"],lovat:["holmgard","gnezdovo"],dnepr:["gnezdovo","S"],volga:["N","bulgar"]};
const NOD={holmgard:[["volchov",1],["lovat",0]],gnezdovo:[["lovat",1],["dnepr",0]],bulgar:[["volga",1]]};
for(const[k,h]of Object.entries(HAMNAR)){h.id=k;if(h.flod){h.s=sVid(h.flod,h.x,h.y);const q=pa(h.flod,h.s);h.x=q.x;h.y=q.y}}
const zonAv=h=>h.id==="miklagard"?"S":"N";
/* avståndsfält över havet, räknas fram en gång per mål */
const falt=new Map;
function faltTill(x,y){[x,y]=narVatten(x,y);const k=`${x|0},${y|0}`;if(falt.has(k))return falt.get(k);
  const d=new Uint16Array(MW*MH).fill(65535),n=new Int32Array(MW*MH);let a=0,b=0;const s=(y>>1)*MW+(x>>1);d[s]=0;n[b++]=s;const g=[1,-1,MW,-MW,MW+1,MW-1,-MW+1,-MW-1];
  while(a<b){const i=n[a++],q=d[i]+1;const X=i%MW;if(X<5||X>MW-6)continue;for(const o of g){const j=i+o;if(j>=0&&j<d.length&&vatten[j]&&d[j]===65535){d[j]=q;n[b++]=j}}}
  falt.set(k,d);if(falt.size>5)falt.delete(falt.keys().next().value);return d}
/* ett ställe en bit fram på vägen till (x,y) över havet */
function framat(px,py,x,y,steg=26){const d=faltTill(x,y);[px,py]=narVatten(px,py);let i=(py>>1)*MW+(px>>1);if(d[i]===65535)return null;const g=[1,-1,MW,-MW,MW+1,MW-1,-MW+1,-MW-1];
  for(let n=0;n<steg&&d[i]>0;n++){let b=i;for(const o of g)if(d[i+o]<d[b])b=i+o;if(b===i)break;i=b}return{x:(i%MW)*2+1,y:((i/MW)|0)*2+1,kvar:d[i]}}
/* vägen till en hamn: nästa riktning från platsen P ({x,y} eller {f,s}) */
function rikt(P,mal){const h=HAMNAR[mal],mf=h.flod;
  const mynn=(f,z)=>ANDE[f][0]===z?0:F[f].L;
  /* graf mellan zonerna */
  const nb=z=>Object.entries(ANDE).filter(([,e])=>e.includes(z)).map(([f,e])=>[f,e[0]===z?e[1]:e[0]]);
  const mz=mf?null:zonAv(h);
  const kostTill=(z)=>{/* bredden först */const ko=[[z,null]],sett=new Set([z]);while(ko.length){const[n,forst]=ko.shift();if(mz?n===mz:ANDE[mf].includes(n)&&!(n==="N"||n==="S")||(!mz&&ANDE[mf].includes(n)))return{forst:forst||(mz?null:mf)};for(const[f,m]of nb(n))if(!sett.has(m)){sett.add(m);ko.push([m,forst||f])}}return null};
  if(P.f){if(P.f===mf)return{x:pa(P.f,h.s).x,y:pa(P.f,h.s).y,dir:Math.sign(h.s-P.s)};
    const[a,b]=ANDE[P.f],djup=(z,und)=>{const ko=[[z,0]],sett=new Set([z]);while(ko.length){const[n,k]=ko.shift();if(mz?n===mz:ANDE[mf].includes(n))return k;for(const[f,m]of nb(n))if(f!==und&&!sett.has(m)){sett.add(m);ko.push([m,k+1])}}return 99};
    const t=djup(a,P.f)<djup(b,P.f)?-1:1;return{dir:t}}
  const z=zon(P.x,P.y);if(mz&&z===mz)return framat(P.x,P.y,h.x,h.y);
  const k=kostTill(z);if(!k||!k.forst)return null;const q=pa(k.forst,mynn(k.forst,z));return Math.hypot(q.x-P.x,q.y-P.y)<16?{in:k.forst,...pa(k.forst,mynn(k.forst,z)?F[k.forst].L-30:30)}:framat(P.x,P.y,q.x,q.y)}
const zon=(x,y)=>x>2050&&y>1800?"S":"N";
/* riktningen mot (x,y) runt uddar och öar: så långt fram längs vägen som det är fritt vatten dit */
const fritt=(a,b,x,y)=>{const n=Math.ceil(Math.hypot(x-a,y-b)/2);for(let i=1;i<=n;i++)if(!blott(a+(x-a)*i/n,b+(y-b)*i/n))return false;return true};
const vagTill=(x,y,max=24)=>{let g=null;for(const n of[max,9,4,2]){g=framat(S.x,S.y,x,y,n);if(!g)return null;if(fritt(S.x,S.y,g.x,g.y))break}return Math.atan2(g.y-S.y,g.x-S.x)};
/* ---------- vinden ---------- */
const VADER=["nordan","nordost","ostan","sydost","sunnan","sydväst","västan","nordväst"];
/* fart i seglet: a = vinkeln mellan kursen och dit vinden blåser */
export const segelkraft=a=>{a=Math.abs(vink(a))*57.3;return a<70?1.05:a<100?.92:a<122?.6:.4};
export const seglar=a=>Math.abs(vink(a))*57.3<122;

let glid=1,fri=0,ov={x:0,y:0},drar=null,vaxla=()=>{},S=null,cv,cx,D=1,vw=0,vh=0,cam={x:0,y:0,z:1},oversikt=0,mal=null,tang={},raf=0,sist=0,kors=0,paus=true,vak=[],strak=[],kvar=null,upp=null,spelHem=()=>{},spelSlut=()=>{},tid=0,lagg=null,snabb=null,storm=0,nyckelpil=null,pilT=0;
const KEY="mattespel-vikingatiden-v1",lasData=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){return{}}};
/* varje resa sparas för sig, så att man kan fortsätta en annan dag */
const skriv=(id,v)=>{try{const d=lasData();d.resa=d.resa||{};if(v)d.resa[id]=v;else delete d.resa[id];localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
const spara=()=>{if(!S||S.dag<=0&&S.hamn&&!S.last.length&&S.besok.length<2)return;const lang=S.spar.length>1600;skriv(S.r,{...S,spar:S.spar.slice(-1600),fran:lang?null:S.fran})};
export const sparad=r=>{const v=(lasData().resa||{})[r];return v&&v.besok&&v.vind&&(!v.hamn||HAMNAR[v.hamn])?v:null};
const glom=()=>{const r=S.r;S=null;skriv(r,null)};
const djur=()=>{try{return owlSVG(lasDjur())}catch(e){return""}};
const plats=()=>S.f?pa(S.f,S.s):S;
/* maten: S.mat = dagar kvar. Varje tunna räcker 30 dagar och tar en plats. */
const matTunnor=()=>Math.ceil(S.mat/30);
const fulla=()=>S.last.length+matTunnor();

export function starta(r,h,s,forts){spelHem=h;spelSlut=s;upp=RESOR.find(x=>x.id===r);
  S=forts||{r,dag:0,mat:upp.mat,silver:upp.start,last:[],x:0,y:0,f:null,s:0,hamn:"birka",vind:{a:-.5,t:7},besok:["birka"],spar:[],resor:{},hand:{},over:0,ho:0};
  mal=null;oversikt=0;snabb=null;storm=0;cv=$("hav");cx=cv.getContext("2d");matt();$("ruta").hidden=true;if(vaxla)vaxla();const q=S.hamn?HAMNAR[S.hamn]:plats();cam={x:q.x,y:q.y,z:zoom()};
  $("uppdrag").innerHTML="";vak=[];strak=Array.from({length:22},()=>({x:Math.random(),y:Math.random(),l:Math.random()}));
  if(S.hamn&&!forts){const[x,y]=S.f?[0,0]:narVatten(q.x,q.y);if(!S.f){S.x=x;S.y=y}visaHamn(S.hamn,true)}else if(S.hamn)visaHamn(S.hamn);else{$("hamn").hidden=true;paus=false}
  hud();cancelAnimationFrame(raf);sist=0;raf=requestAnimationFrame(bild);
  if(forts)ruta("Välkommen tillbaka!",`Det är den ${datum(S.dag)} och ni är ${S.hamn?"i "+HAMNAR[S.hamn].n:"ute på resa"}. Vill du fortsätta där du slutade?`,[["Fortsätt",()=>{if(S.hamn)paus=true}],["Börja om",()=>{glom();starta(r,h,s)}]],"⛵")}
export function stopp(){cancelAnimationFrame(raf);raf=0;havsljud(0);las.tyst();if(S)spara();S=null;$("hamn")&&($("hamn").hidden=true);$("ruta")&&($("ruta").hidden=true)}
const matt=()=>{if(!cv||!cv.offsetWidth)return;D=Math.min(devicePixelRatio||1,2);vw=cv.clientWidth;vh=cv.clientHeight;cv.width=vw*D;cv.height=vh*D};
addEventListener("resize",()=>{if(S)matt()});
const zoom=()=>{const n=clamp(Math.min(vw,vh)/430,.95,1.5);if(!oversikt)return S&&S.f?n*1.15:n;return Math.max(.21,Math.min(vw/(W-60),vh/(H-60)))};

/* ---------- ljud: vågor ---------- */
let lj=null;function havsljud(v){try{if(!v||!window.Ljud||!Ljud.on){if(lj){lj.g.gain.setTargetAtTime(.0001,lj.c.currentTime,.3)}return}
  if(!lj){const C=window.AudioContext||window.webkitAudioContext,c=new C,b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<d.length;i++){q=q*.97+(Math.random()*2-1)*.03;d[i]=q*6}const n=c.createBufferSource();n.buffer=b;n.loop=true;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=620;const g=c.createGain();g.gain.value=.0001;const o=c.createOscillator(),og=c.createGain();o.frequency.value=.16;og.gain.value=260;o.connect(og).connect(f.frequency);o.start();n.connect(f).connect(g).connect(c.destination);n.start();lj={c,g}}
  if(lj.c.state==="suspended")lj.c.resume();lj.g.gain.setTargetAtTime(.05*v,lj.c.currentTime,.4)}catch(e){}}

/* ---------- tiden ---------- */
function gaTid(d){const f=Math.floor(S.dag);S.dag+=d;S.mat-=d;
  if(S.mat<=0){S.mat=10;S.dag+=6;ruta("Maten är slut",`Ni måste lägga till för att fiska och jaga. Det tar <b>6 dagar</b>, men nu har ni mat för 10 dagar till. Köp mer mat i nästa hamn!`,[["Fortsätt"]],MATBILD)}
  S.vind.t-=d;if(S.vind.t<=0)nyVind();
  if(S.dag>=VINTER){S.over++;S.dag=0;S.fran=null;overvintra();hud();return true}
  if(Math.floor(S.dag)!==f)hud()}
const nyVind=()=>{/* västliga och sydvästliga vindar är vanligast */const r=Math.random();S.vind={a:r<.5?-.6+Math.random()*1.2:Math.random()*6.283-3.1416,t:6+Math.random()*7};hud()};
function overvintra(){const P=plats();let b=null,bd=1e9;for(const h of Object.values(HAMNAR)){const d=Math.hypot(h.x-P.x,h.y-P.y);if(d<bd&&(S.f?h.flod||h.id==="holmgard":!h.flod)&&(S.f||zonAv(h)===zon(P.x,P.y))){bd=d;b=h}}b=b||HAMNAR.birka;
  mal=null;ruta("Vintern är här",`Vattnet fryser och stormarna är farliga. Ni får stanna i <b>${b.n}</b> tills isen smälter. Så gjorde många vikingar också. Nu är det vår igen, och ni kan segla hem.`,[["Vidare",()=>{S.mat=Math.max(S.mat,30);if(b.flod){S.f=b.flod;S.s=b.s}else{S.f=null;[S.x,S.y]=narVatten(b.x,b.y)}S.hamn=b.id;if(!S.besok.includes(b.id))S.besok.push(b.id);visaHamn(b.id)}]],"❄️")}

/* ---------- seglingen ---------- */
/* ett tryck på kartan: på en flod går resan via mynningen, annars till närmaste vatten */
function planera(){mal.v=1;let b=26;if(!blott(mal.x,mal.y)||S.f)for(const f in F){const s=sVid(f,mal.x,mal.y),q=pa(f,s),d=Math.hypot(q.x-mal.x,q.y-mal.y);if(d<b){b=d;mal.f=f;mal.s=s}}
  if(mal.f){const z=zon(S.x,S.y),i=ANDE[mal.f].indexOf(z);mal.m=i<0?null:pa(mal.f,i?F[mal.f].L:0)}else if(!S.f)[mal.x,mal.y]=narVatten(mal.x,mal.y)}
function onskad(){/* vinkel dit spelaren vill */const P=plats();const t=tang;let dx=(t.ArrowRight||t.d?1:0)-(t.ArrowLeft||t.a?1:0),dy=(t.ArrowDown||t.s?1:0)-(t.ArrowUp||t.w?1:0);if(dx||dy){mal=null;return Math.atan2(dy,dx)}
  if(!mal)return null;if(mal.hall){mal.x=cam.x+(mal.sx-vw/2)/cam.z;mal.y=cam.y+(mal.sy-vh/2)/cam.z}const d=Math.hypot(mal.x-P.x,mal.y-P.y);if(!mal.f&&d<(mal.hall?14:5)){if(!mal.hall)mal=null;return null}if(!mal.hall&&!mal.rak){if(!mal.v)planera();
    if(mal.f){if(S.f===mal.f){const u=mal.s-S.s;if(Math.abs(u)<3){mal=null;return null}return pa(S.f,S.s).v+(u<0?Math.PI:0)}if(!S.f&&mal.m){const v=vagTill(mal.m.x,mal.m.y);if(v!=null)return v}}
    else if(!S.f){const v=vagTill(mal.x,mal.y);if(v!=null)return v}}return Math.atan2(mal.y-P.y,mal.x-P.x)}
const last_=()=>1-.022*fulla();
function steg(dt){let a=onskad();S.gar=false;if(a==null){return}
  const P=plats();
  if(S.f){const f=S.f,c=Math.cos(vink(a-P.v)),r=Math.abs(c)<.12?0:Math.sign(c);if(!r)return;
    const medstroms=f==="dnepr"||f==="volga"?r>0:r<0;const v=(medstroms?78:66)*last_()*dt,g=S.s;S.s+=r*v;S.gar=true;S.ro=true;kors=vrid(kors,P.v+(r<0?Math.PI:0),dt*5);if(gaTid(dt*TAKT))return;handelser(g,dt);if(paus)return;
    const L=F[f].L;if(S.s<=0||S.s>=L){const e=S.s<=0?0:1,z=ANDE[f][e];if(z==="N"||z==="S"){const q=pa(f,e?L:0),u=q.v+(e?0:Math.PI);let ut=null;for(let d=22;d<70&&!ut;d+=2)for(const w of[0,.4,-.4,.8,-.8,1.3,-1.3]){const x=q.x+Math.cos(u+w)*d,y=q.y+Math.sin(u+w)*d;if(blott(x,y)){ut=[x,y];break}}[S.x,S.y]=ut||narVatten(q.x,q.y);S.f=null;S.s=0}
      else{S.s=clamp(S.s,0,L);/* vid en knutpunkt: fortsätt på nästa flod */for(const[n,en]of NOD[z])if(n!==f){S.f=n;S.s=en?F[n].L-3:3;break}}}
  }else{/* in i en flod? */
    for(const[f,e]of Object.entries(ANDE))for(const i of[0,1])if(e[i]==="N"||e[i]==="S"){const q=pa(f,i?F[f].L:0),inn=q.v+(i?Math.PI:0);if(Math.hypot(q.x-S.x,q.y-S.y)<17&&(mal&&mal.v?mal.f===f:Math.cos(vink(a-inn))>.25)){S.f=f;S.s=i?F[f].L-2:2;return}}
    const k=segelkraft(a-S.vind.a)*(storm?.8:1);S.ro=!seglar(a-S.vind.a);let v=96*TAKT*k*last_()*dt,ok=false;
    /* håller man åt ungefär rätt håll hjälper skepparen till runt uddarna */if((!mal||mal.hall||mal.rak)&&!fritt(S.x,S.y,S.x+Math.cos(a)*16,S.y+Math.sin(a)*16)){const h=malHamn();if(h){const g=rikt(S,h);if(g&&g.x!=null){const q=vagTill(g.x,g.y,10);if(q!=null&&Math.abs(vink(q-a))<1.5)a=q}}}
    const f=glid;for(const w of[0,.3*f,.6*f,.95*f,1.3*f,1.6*f,-.3*f,-.6*f,-.95*f,-1.3*f,-1.6*f,1.95*f,2.3*f]){const x=S.x+Math.cos(a+w)*v,y=S.y+Math.sin(a+w)*v;if(blott(x,y)&&blott(S.x+Math.cos(a+w)*Math.max(v,3),S.y+Math.sin(a+w)*Math.max(v,3))){S.x=x;S.y=y;kors=vrid(kors,a+w,dt*4);ok=true;/* glid åt samma håll längs kusten tills vägen är fri */if(w&&Math.sign(w)!==f)glid=-f;if(!w){fri+=dt;if(fri>.5)glid=Math.sin(kors-a)>0?1:-1}else fri=0;break}}
    if(!ok){if(mal&&!mal.hall)mal=null;return}S.gar=true;if(gaTid(dt*TAKT))return;handelser(null,dt)}
  const q=plats(),n=S.spar.length;if(!n||Math.hypot(S.spar[n-2]-q.x,S.spar[n-1]-q.y)>10)S.spar.push(Math.round(q.x),Math.round(q.y));}
const vrid=(a,b,m)=>a+clamp(vink(b-a),-m,m);
const nara=()=>{const P=plats();let b=null,bd=30;for(const h of Object.values(HAMNAR)){if(h.flod&&!S.f&&h.id!=="ladoga")continue;if(!h.flod&&S.f)continue;const d=Math.hypot(h.x-P.x,h.y-P.y);if(d<bd){bd=d;b=h}}return b};

/* ---------- händelser på resan ---------- */
function handelser(forr,dt){const P=plats(),H1=S.hand;
  if(S.f){const mellan=(p)=>(forr-p)*(S.s-p)<=0&&forr!==S.s;
    if(S.f==="lovat"&&mellan(F.lovat.L*.8)){dragning();return}
    if(S.f==="dnepr"&&mellan(F.dnepr.L*.715)){forsar(S.s<forr);return}return}
  if(!H1.korp&&P.x<640&&P.y<760&&!S.besok.includes("island")){H1.korp=1;korpar();return}
  if(S.r!=="r1"&&S.dag>12&&(H1.storm||0)<2&&S.dag-(H1.ss||0)>28&&Math.random()<dt*.09){H1.storm=(H1.storm||0)+1;H1.ss=S.dag;stormen();return}
  if(!H1.rov&&S.r!=="r1"&&S.last.length>1&&P.x>1500&&P.x<2300&&P.y>1050&&Math.random()<dt*.07){H1.rov=1;rovare()}}
function ruta(rub,t,val,ik=""){paus=true;mal=null;const R=$("ruta");R.hidden=false;R.innerHTML=`<div class="rk" role="dialog" aria-modal="true" aria-label="${rub}">${ik?`<div class="rik">${ik}</div>`:""}<h2>${rub}</h2><p>${t}</p><div class="rval">${val.map((v,i)=>`<button class="b${i?" vit":""}" data-i="${i}">${v[0]}</button>`).join("")}${las.kan?'<button class="hor" data-las aria-label="Läs upp">🔊</button>':""}</div></div>`;
  R.onclick=e=>{if(e.target.closest("[data-las]"))return las(rub+". "+R.querySelector("p").textContent);const b=e.target.closest("[data-i]");if(!b)return;las.tyst();R.hidden=true;paus=false;const f=val[+b.dataset.i][1];ljud("pop",1);f&&f();if(S)hud()};R.querySelector(".b").focus({preventScroll:true})}
const tappa=()=>{if(!S.last.length)return null;const i=Math.floor(Math.random()*S.last.length);return VAROR[S.last.splice(i,1)[0].v].n.toLowerCase()};
function stormen(){storm=1;ljud("fall");ruta("En storm kommer!","Himlen blir svart och vågorna växer. Vad gör ni?",[["Ta ner seglet",()=>{storm=0;gaTid(3);if(!$("ruta").hidden)return;ruta("Ni klarade er","Utan segel gungar skeppet lugnare. Ni drev omkring i <b>3 dagar</b>, men ingenting gick sönder.",[["Segla vidare"]],"🌤️")}],["Segla på",()=>{storm=0;if(Math.random()<.5&&S.last.length){const v=tappa();ruta("En våg slog in!",`Lådan med <b>${v}</b> spolades över bord. Vikingaskepp var låga och öppna, så stormar var farliga.`,[["Segla vidare"]],"🌊")}else ruta("Det gick bra!","Den här gången höll seglet, och skeppet flög fram över vågorna. Det var en risk.",[["Segla vidare"]],"💨")}]],"⛈️")}
function rovare(){ruta("Ett främmande skepp",`Ett skepp ror snabbt mot er. De vill ta er last! Ert skepp har <b>${fulla()} av ${PLATS}</b> platser fulla. Ett lätt skepp är snabbt.`,[["Ro för livet!",()=>{if(fulla()<=6||Math.random()<.35){ljud("ok");ruta("Ni kom undan!",fulla()<=6?"Ert skepp var lätt och ni rodde ifrån dem.":"Det var nära! Skeppet är tungt, men ni hade tur.",[["Segla vidare"]],"💨")}else{const v=tappa();ruta("De hann ikapp er",`Skeppet var för tungt. De tog en låda <b>${v}</b>. Många reste flera skepp tillsammans för att skydda varandra.`,[["Segla vidare"]],"😟")}}],["Ge dem 4 silver",()=>{const n=Math.min(4,S.silver);S.silver-=n;ruta("De seglade vidare",`Ni betalade ${n} silver och fick segla i fred.`,[["Segla vidare"]],SILVER)}]],"⚔️")}
function korpar(){ruta("Bara hav åt alla håll","Var ligger Island? Vikingarna hade ingen kompass. En gammal berättelse säger att Floke hade med sig korpar. Fågeln flyger högt upp och ser land långt borta.",[["Släpp en korp",()=>{ljud("flap");const h=HAMNAR.island,P=plats();korp={x:P.x,y:P.y,a:Math.atan2(h.y-P.y,h.x-P.x),t:0}}]],`<svg viewBox="0 0 100 60" style="background:#CFE6F5;border-radius:16px;width:120px">${KORP(0)}</svg>`)}
let korp=null;const KORP=t=>`<g fill="#1D2130"><path d="M18 40Q40 26 66 34L88 30L70 42Q50 52 30 46L10 52Z"/><path d="M40 36Q34 ${12+t*30} 8 ${8+t*44}Q24 ${30+t*8} 34 42Z"/><path d="M52 35Q60 ${8+t*34} 88 ${4+t*46}Q70 ${28+t*10} 62 40Z"/></g><circle cx="72" cy="35" r="1.600" fill="#fff"/><path d="M80 33L93 32L80 37Z" fill="#6B7280"/>`;
function forsar(upp){if(upp){ruta("Forsarna i Dnepr","Nu ska ni upp genom de sju forsarna. Mot strömmen går det inte att ro. Ni får bära lasten och dra båten längs stranden.",[["Bär och dra",()=>{ljud("clonk");gaTid(5);if($("ruta").hidden)ruta("Uppe igen","Det tog <b>5 dagar</b>. Vägen hem var ofta tyngre än vägen dit.",[["Vidare"]],"💪")}]],"🌊");return}ruta("Forsarna i Dnepr","Vattnet dånar! Här finns sju stora forsar efter varandra. De hade egna namn, till exempel Sov inte! Hur tar ni er förbi?",[["Bär lasten längs stranden",()=>{gaTid(4);if(S&&$("ruta").hidden)ruta("Säkert förbi","Ni bar lådorna och ledde båtarna längs stranden. Det tog <b>4 dagar</b>. Så brukade man göra, med vakter runt om, för här fanns rövare.",[["Vidare"]],"💪")}],["Åk rakt igenom",()=>{const v=S.last.length&&Math.random()<.65?tappa():null;ljud("whoosh");ruta(v?"Det tog i botten!":"Vilken tur!",v?`Båten slog i en sten och en låda <b>${v}</b> försvann i forsen.`:"Ni kom igenom hela. De flesta vågade inte ta den risken.",[["Vidare"]],"🌊")}]],"🌊")}
/* dra skeppet över land mellan floderna: dra (svep) eller tryck */
function dragning(){const smal=vw<600;paus=true;mal=null;const n=Math.round(8+fulla()*1.2),R=$("ruta");let g=0,x0=null;const natt=3+Math.round(fulla()/3);R.hidden=false;
  R.innerHTML=`<div class="rk bred" role="dialog" aria-modal="true" aria-label="Dra skeppet över land"><h2>Dra skeppet över land!</h2><p>Här tar floden slut. Ni lägger stockar på marken och drar båten till nästa flod. Ju mer last, desto tyngre.</p><div class="dragscen" id="drag"><svg viewBox="0 0 ${smal?560:800} 300"><rect width="800" height="300" fill="#BFE3F2"/><path d="M-10 170Q200 120 420 160T810 150V300H-10Z" fill="#79B07A"/>${Array.from({length:22},(_,i)=>{const h=70+((i*37)%5)*9,x=i*38+8,y=196+(i%3)*4;return`<g transform="translate(${x} ${y}) scale(${h/60})"><path d="M0 -62L13 -38H7L18 -20H9L21 -4H-21L-9 -20H-18L-7 -38H-13Z" fill="${i%2?"#2F7D5B":"#29704F"}"/><path d="M0 -62L13 -38H7L18 -20H9L21 -4H2Z" fill="#215F48"/></g>`}).join("")}<path d="M-10 210Q400 190 810 210V300H-10Z" fill="#8DBF6E"/><path d="M-10 250H810V300H-10Z" fill="#B08A56"/><g id="stock">${Array.from({length:22},(_,i)=>`<g transform="translate(${i*42} 254)"><circle r="10" fill="#8A5C2E"/><circle r="6.500" fill="#D9B07A"/><circle r="3" fill="none" stroke="#8A5C2E" stroke-width="1.200"/></g>`).join("")}</g><g id="dskepp" transform="translate(-60 212) scale(.72)">${skeppSvg({last:S.last.length,djur:djur()})}</g></svg><div class="dstapel"><i id="dst"></i></div></div><div class="rval"><button class="b" id="dra">Dra! 💪</button><button class="b vit" id="dhopp">Hoppa över</button></div></div>`;
  const sk=$("dskepp"),upd=()=>{const t=g/n;sk.setAttribute("transform",`translate(${-60+(smal?350:590)*t} ${212+Math.sin(g*2.1)*2}) scale(.72)`);$("dst").style.width=t*100+"%";$("stock").setAttribute("transform",`translate(${-(g*9)%42} 0)`)};
  const klart=()=>{R.hidden=true;R.onclick=null;paus=false;gaTid(natt);if(S&&$("ruta").hidden)ruta("Ni är över!",`Det tog <b>${dagar(natt)}</b>. Med mindre last hade det gått fortare. Så här kom man från Östersjön ända till Svarta havet.`,[["Vidare"]],"🪵")};
  const dra=()=>{if(R.hidden)return;g++;ljud("clonk");upd();if(g>=n){R.onclick=null;setTimeout(klart,350)}};
  R.onclick=e=>{if(e.target.closest("#dra"))dra();else if(e.target.closest("#dhopp"))klart()};const dr=$("drag");dr.onpointerdown=e=>{x0=e.clientX;dr.setPointerCapture(e.pointerId)};dr.onpointermove=e=>{if(x0!=null&&e.clientX-x0>46&&g<n){x0=e.clientX;dra()}};dr.onpointerup=()=>x0=null;$("dra").focus({preventScroll:true})}

/* ---------- ritningen ---------- */
function skeppOvan(c,x,y,a,seg,ro,t,st){c.save();c.translate(x,y);c.scale(st,st);c.save();c.rotate(a);
  c.fillStyle="rgba(10,40,70,.28)";c.beginPath();c.ellipse(2,4,32,11,0,0,7);c.fill();
  if(ro){const u=Math.sin(t*5);c.strokeStyle="#E8D3A8";c.lineWidth=1.700;c.lineCap="round";for(let i=-3;i<=3;i++)for(const s of[-1,1]){c.beginPath();c.moveTo(i*6,s*7);c.lineTo(i*6-u*5,s*19);c.stroke()}}
  const skrov=(l,b)=>{c.beginPath();c.moveTo(l,0);c.quadraticCurveTo(l*.5,-b*1.25,-l*.1,-b);c.quadraticCurveTo(-l*.7,-b*.9,-l,0);c.quadraticCurveTo(-l*.7,b*.9,-l*.1,b);c.quadraticCurveTo(l*.5,b*1.25,l,0);c.closePath()};
  skrov(33,9.500);c.fillStyle="#6E4322";c.fill();skrov(28,7);c.fillStyle="#B98A55";c.fill();c.strokeStyle="#8E6238";c.lineWidth=.8;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*6.500,-6.500);c.lineTo(i*6.500,6.500);c.stroke()}
  const L=Math.min(S.last.length,8);for(let i=0;i<L;i++){c.fillStyle=i%2?"#8A5C2E":"#A5713B";c.fillRect(-17+(i>>1)*8,i%2?.5:-5,6,5)}
  const f=["#D6336C","#F2B707","#2F7DE1","#F4F1E8","#1E9E5E"];for(let i=0;i<7;i++)for(const s of[-1,1]){c.fillStyle=f[(i+(s>0?2:0))%5];c.beginPath();c.arc(-19+i*6,s*8.200,2.500,0,7);c.fill()}
  c.restore();
  if(!ro){const v=seg;/* rån vrids mellan kursen och vinden */const m=a+vink(v-a)/2;c.rotate(m);const b=5+3*Math.sin(t*2.200);c.fillStyle="rgba(10,40,70,.2)";c.fillRect(0,-22,6,46);
    for(let i=0;i<7;i++){const y0=-21+i*6,y1=y0+6,u=q=>1-((q)/21)**2;c.fillStyle=i%2?"#F7EEDB":"#C8372F";c.beginPath();c.moveTo(-1,y0);c.lineTo(-1,y1);c.lineTo(3+(b+6)*u(y1),y1);c.lineTo(3+(b+6)*u(y0),y0);c.closePath();c.fill()}
    c.strokeStyle="#5B3A1E";c.lineWidth=2.600;c.lineCap="round";c.beginPath();c.moveTo(-1,-23);c.lineTo(-1,23);c.stroke()}
  c.fillStyle="#4A2F1B";c.beginPath();c.arc(0,0,2.600,0,7);c.fill();c.restore()}
function skylt(c,h,X,Y,stor){const b=S.besok.includes(h.id),m=!upp.fri&&(h.id===upp.mal&&!harMal()||h.id==="birka"&&harMal())||upp.fri&&h.id==="birka";
  c.font=`800 ${stor?15:13}px "Baloo 2",sans-serif`;const w=c.measureText(h.n).width+20,hh=stor?26:22;let y=Y-(oversikt?28:34),x=X-w/2;if(h.sk){y=Y-1;x=h.sk>0?X+15:X-15-w}x=clamp(x,4,vw-w-4);
  c.fillStyle="rgba(13,30,55,.25)";c.beginPath();c.ellipse(X,Y+7,10,3.500,0,0,7);c.fill();
  c.fillStyle="#7A4F29";c.fillRect(X-8,Y-5,16,11);c.fillStyle=b?"#C8372F":"#8A6A43";c.beginPath();c.moveTo(X-11,Y-4);c.lineTo(X,Y-13);c.lineTo(X+11,Y-4);c.closePath();c.fill();c.fillStyle="#3A2413";c.fillRect(X-2,Y,4,6);
  c.fillStyle=m?"#FFD33D":"rgba(255,255,255,.94)";c.beginPath();c.roundRect(x,y-hh/2,w,hh,9);c.fill();c.fillStyle="#1D2B53";c.textAlign="center";c.textBaseline="middle";c.fillText(h.n,x+w/2,y+1);const rx=Math.min(x,X-14),ry=Math.min(y-hh/2,Y-14);h._r=[rx-5,ry-5,Math.max(x+w,X+14)-rx+10,Math.max(y+hh/2,Y+12)-ry+10]}
const harMal=()=>!upp.fri&&S.last.filter(l=>l.v===upp.vara).length>=upp.antal;
const malHamn=()=>upp.fri?null:harMal()?"birka":upp.mal;
function bild(nu){raf=requestAnimationFrame(bild);if(!S)return;const dt=Math.min(.05,(nu-(sist||nu))/1000);sist=nu;tid+=dt;if(cv.clientWidth!==vw||cv.clientHeight!==vh)matt();
  if(snabb)snabbSteg(dt);else if(!paus&&!oversikt&&!S.hamn)steg(dt);if(!S)return;
  const P=snabb?{x:snabb.x,y:snabb.y}:plats();const z=snabb?zoom()*.62:zoom(),e=1-Math.exp(-dt*5);cam.z+=(z-cam.z)*e;let tx=P.x,ty=P.y;if(oversikt){tx=ov.x;ty=ov.y}
  const hx=vw/2/cam.z,hy=vh/2/cam.z,k=(a,h,m)=>h*2>=m?m/2:clamp(a,h,m-h);cam.x+=(k(tx,hx,W)-cam.x)*(oversikt||snabb?e:1-Math.exp(-dt*7));cam.y+=(k(ty,hy,H)-cam.y)*(oversikt||snabb?e:1-Math.exp(-dt*7));
  havsljud(!paus&&S.gar?1:paus?0:.35);
  const c=cx,X=x=>(x-cam.x)*cam.z+vw/2,Y=y=>(y-cam.y)*cam.z+vh/2;c.setTransform(D,0,0,D,0,0);c.fillStyle="#2E6FA3";c.fillRect(0,0,vw,vh);
  const x0=Math.max(0,cam.x-hx),y0=Math.max(0,cam.y-hy),x1=Math.min(W,cam.x+vw/2/cam.z),y1=Math.min(H,cam.y+vh/2/cam.z);c.imageSmoothingQuality="high";c.drawImage(karta,x0,y0,x1-x0,y1-y0,X(x0),Y(y0),(x1-x0)*cam.z,(y1-y0)*cam.z);
  /* vågor */
  if(!oversikt&&cam.z>.5){c.strokeStyle="rgba(255,255,255,.34)";c.lineWidth=1.600;c.lineCap="round";const g=46;for(let i=Math.floor(x0/g);i<=x1/g;i++)for(let j=Math.floor(y0/g);j<=y1/g;j++){const h=((i*73856093)^(j*19349663))>>>0,f=(tid*.22+(h%97)/97)%1,wx=(i+.2+(h%13)/20)*g+Math.cos(S.vind.a)*f*10,wy=(j+.2+(h%17)/26)*g+Math.sin(S.vind.a)*f*10;if(!blott(wx,wy)||!blott(wx+9,wy)||!blott(wx-9,wy))continue;c.globalAlpha=Math.sin(f*3.1416);const a=X(wx),b=Y(wy);c.beginPath();c.moveTo(a-8,b);c.quadraticCurveTo(a-4,b-4,a,b);c.quadraticCurveTo(a+4,b-4,a+8,b);c.stroke()}c.globalAlpha=1}
  /* resans spår */
  if(S.spar.length>3){c.strokeStyle=oversikt?"rgba(200,40,40,.85)":"rgba(255,255,255,.3)";c.lineWidth=oversikt?2.500:2;c.setLineDash(oversikt?[5,5]:[2,9]);c.beginPath();for(let i=0;i<S.spar.length;i+=2)i?c.lineTo(X(S.spar[i]),Y(S.spar[i+1])):c.moveTo(X(S.spar[0]),Y(S.spar[1]));c.stroke();c.setLineDash([])}
  /* kölvatten */
  if(S.gar&&!oversikt&&!lugn()){vak.push({x:P.x-Math.cos(kors)*20/cam.z,y:P.y-Math.sin(kors)*20/cam.z,t:0});if(vak.length>46)vak.shift()}c.fillStyle="#fff";vak=vak.filter(v=>(v.t+=dt)<1.500);if(!oversikt)for(const v of vak){c.globalAlpha=.3*(1-v.t/1.500);c.beginPath();c.arc(X(v.x),Y(v.y),2+v.t*6,0,7);c.fill()}c.globalAlpha=1;
  /* hamnar */
  for(const h of Object.values(HAMNAR)){h._r=null;const a=X(h.x),b=Y(h.y);if(a>-80&&b>-20&&a<vw+80&&b<vh+60)skylt(c,h,a,b)}
  /* mål dit man seglar */
  if(mal&&!mal.hall&&!oversikt){const u=(tid*1.500)%1;c.strokeStyle=`rgba(255,255,255,${1-u})`;c.lineWidth=3;c.beginPath();c.arc(X(mal.x),Y(mal.y),6+u*14,0,7);c.stroke()}
  /* vägvisaren */
  const mh=malHamn();if(mh&&!oversikt&&!snabb&&!paus){if((pilT-=dt)<=0){pilT=.25;let r=rikt(S.f?{f:S.f,s:S.s}:{x:S.x,y:S.y},mh);nyckelpil=!r?null:r.dir&&S.f?pa(S.f,S.s).v+(r.dir<0?Math.PI:0):Math.atan2(r.y-P.y,r.x-P.x)}
    if(nyckelpil!=null){const R=52+Math.sin(tid*4)*3;c.save();c.translate(X(P.x),Y(P.y));c.rotate(nyckelpil);c.translate(R,0);c.fillStyle="#FFD33D";c.strokeStyle="rgba(29,43,83,.75)";c.lineWidth=2.500;c.lineJoin="round";c.beginPath();c.moveTo(15,0);c.lineTo(-6,-11);c.lineTo(-1,0);c.lineTo(-6,11);c.closePath();c.fill();c.stroke();c.restore()}}
  /* skeppet */
  const ro=S.f?true:!seglar(kors-S.vind.a);skeppOvan(c,X(P.x),Y(P.y),kors,S.vind.a,S.gar||snabb?ro:S.f?true:false,S.gar||snabb?tid:0,oversikt?.55:snabb?.75:1);
  if(korp){korp.t+=dt;const d=korp.t*70;korp.x+=Math.cos(korp.a)*70*dt;korp.y+=Math.sin(korp.a)*70*dt;c.save();c.translate(X(korp.x),Y(korp.y)-14);const fl=Math.cos(korp.a)<0?-1:1;c.scale(fl*.6,.6);c.fillStyle="#1D2130";const u=Math.sin(korp.t*13)*16;c.beginPath();c.moveTo(-26,4);c.quadraticCurveTo(0,-8,20,-1);c.lineTo(34,1);c.quadraticCurveTo(10,12,-26,4);c.moveTo(-6,0);c.quadraticCurveTo(-14,-22+u,-32,-26+u*1.600);c.quadraticCurveTo(-18,-6,4,3);c.moveTo(2,0);c.quadraticCurveTo(10,-24+u,30,-28+u*1.600);c.quadraticCurveTo(18,-6,12,3);c.fill();c.restore();if(korp.t>6)korp=null}
  /* vindstråk */
  if(!oversikt&&!S.f){const va=S.vind.a,L=storm?90:54;c.lineCap="round";for(const s of strak){const v=(storm?.7:.22)*(.7+s.l*.6)*dt;s.x+=Math.cos(va)*v;s.y+=Math.sin(va)*v*vw/vh;if(s.x<-.15||s.x>1.150||s.y<-.15||s.y>1.150){s.x=Math.random();s.y=Math.random();s.a=0}s.a=Math.min(1,(s.a||0)+dt*1.200);const a=s.x*vw,b=s.y*vh,l=L*(.6+s.l*.7);const g=c.createLinearGradient(a-Math.cos(va)*l,b-Math.sin(va)*l,a,b);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,`rgba(255,255,255,${.5*s.a})`);c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(a-Math.cos(va)*l,b-Math.sin(va)*l);c.lineTo(a,b);c.stroke()}}
  if(storm){c.fillStyle="rgba(15,25,50,.45)";c.fillRect(0,0,vw,vh);c.strokeStyle="rgba(200,220,255,.45)";c.lineWidth=1.500;for(let i=0;i<90;i++){const a=((i*97+tid*380)%(vw+80))-40,b=((i*53+tid*900)%(vh+40))-20;c.beginPath();c.moveTo(a,b);c.lineTo(a-6,b+16);c.stroke()}}
  /* höstdis */
  const n=paus||oversikt||snabb||S.hamn?null:nara();if((n&&n.id)!==(lagg&&lagg.id)){lagg=n;const b=$("lagg");b.hidden=!n;if(n)b.innerHTML=`⚓ Gå i land i <b>${n.n}</b>`}
}
/* ---------- resa samma väg igen ---------- */
function snabbSteg(dt){const s=snabb;s.t+=dt/2.600;const n=s.v.length/2-1,q=clamp(s.t,0,1)*n,i=Math.min(n-1,Math.floor(q)),u=q-i,a=s.v[i*2],b=s.v[i*2+1],x=s.v[i*2+2],y=s.v[i*2+3];s.x=a+(x-a)*u;s.y=b+(y-b)*u;if(x!==a||y!==b)kors=vrid(kors,Math.atan2(y-b,x-a),dt*9);
  if(s.t>=1){snabb=null;const h=HAMNAR[s.till];if(h.flod){S.f=h.flod;S.s=h.s}else{S.f=null;[S.x,S.y]=narVatten(h.x,h.y)}S.spar.push(...s.v);if(gaTid(s.d))return;const oppna=()=>gaILand(s.till);if($("ruta").hidden)oppna();else{const o=$("ruta").onclick;$("ruta").onclick=e=>{o(e);if($("ruta").hidden&&S&&!S.hamn)oppna()}}}}
const par=(a,b)=>[a,b].sort().join("|");
function gaILand(id){if(S.fran&&S.fran.h!==id){const d=Math.max(1,Math.round(S.dag-S.fran.d)),k=par(S.fran.h,id);let v=S.spar.slice(S.fran.i);if(v.length>240){const u=[],n=v.length/2;for(let i=0;i<120;i++){const j=Math.floor(i*(n-1)/119)*2;u.push(v[j],v[j+1])}v=u}
    if(d>0&&v.length>3&&(!S.resor[k]||S.resor[k].d>d)&&S.dag>=S.fran.d)S.resor[k]={d,v,fr:S.fran.h}}
  S.hamn=id;if(!S.besok.includes(id)){S.besok.push(id);ljud("chime")}else ljud("clonk");spara();visaHamn(id)}

/* ---------- hamnen ---------- */
const kr=n=>`<span class="kr">${SILVER}${n}</span>`;
let ord=null;
function visaHamn(id,forsta){paus=true;mal=null;oversikt=0;lagg=null;$("lagg").hidden=true;const h=HAMNAR[id],E=$("hamn");E.hidden=false;S.hamn=id;
  const klar=id==="birka"&&S.besok.length>1&&(upp.fri||harMal());
  E.innerHTML=`<div class="hin"><div class="hbild" id="hbild"></div><div class="htext"><div class="hrub"><h2>${h.n}</h2><span>${h.nu}</span>${las.kan?'<button class="hor" data-las aria-label="Läs upp">🔊</button>':""}</div><p id="hsag">${forsta?upp.hj:h.t}</p>${klar?`<button class="b hklar" data-klar>🏁 Avsluta resan</button>`:""}</div>
   <div class="hmark"><section class="kopa"><h3>Att köpa</h3><div class="hyll" id="hyll"></div></section><section class="salja"><h3>Ombord <small id="hful"></small></h3><div class="last" id="hlast"></div><p class="hvink" id="hvink" role="status"></p></section></div>
   <div class="hned"><div id="hsnabb"></div><button class="b vit" data-karta>🗺️ Karta</button><button class="b" data-ut>⛵ Kasta loss</button></div></div>`;
  E.scrollTop=0;$("hbild").innerHTML=hamnbild(h.scen,{last:fulla(),djur:djur(),fro:id.length*7+id.charCodeAt(1),titel:`Hamnen i ${h.n}`});vara();hud();
  E.onclick=e=>{const t=s=>e.target.closest(s);if(t("[data-las]"))return las(h.n+". "+$("hsag").textContent);if(t("[data-ut]"))return kastaLoss();if(t("[data-karta]")){E.hidden=true;paus=false;oversikt=1;vaxla();return}if(t("[data-klar]"))return slutfor();let b;
    if(b=t("[data-kop]"))kop(b.dataset.kop,b);else if(b=t("[data-salj]"))salj(+b.dataset.salj,b);else if(b=t("[data-mat]"))kopMat(b);else if(b=t("[data-till]")){const k=S.resor[par(id,b.dataset.till)];lossa();let v=k.v.slice();if(k.fr!==id){const u=[];for(let i=v.length-2;i>=0;i-=2)u.push(v[i],v[i+1]);v=u}snabb={t:0,v,d:k.d,till:b.dataset.till,x:v[0],y:v[1]};S.fran=null;ljud("whoosh")}}}
const vink_=(t,k="")=>{const e=$("hvink");e.innerHTML=t;e.className="hvink "+k};
function vara(){const h=HAMNAR[S.hamn],full=fulla()>=PLATS;
  $("hyll").innerHTML=h.salj.map(v=>`<button class="vk" data-kop="${v}" ${full||S.silver<h.p[v]?'data-nej="1"':""}>${VAROR[v].s}<b>${VAROR[v].n}</b>${kr(h.p[v])}</button>`).join("")+`<button class="vk mat" data-mat ${full&&S.mat%30===0||S.silver<1?'data-nej="1"':""}>${MATBILD}<b>Mat, 30 dagar</b>${kr(1)}</button>`;
  const tom=PLATS-fulla();$("hful").textContent=`${fulla()} av ${PLATS} platser`;
  $("hlast").innerHTML=S.last.map((l,i)=>{const p=h.p[l.v],d=p-l.p;return`<button class="lk ${d>0?"upp":d<0?"ner":""}" data-salj="${i}" aria-label="Sälj ${VAROR[l.v].n.toLowerCase()} för ${p} silver">${VAROR[l.v].s}<span>${d>0?"▲ ":d<0?"▼ ":""}${p}</span></button>`}).join("")+Array.from({length:matTunnor()},(_,i)=>`<span class="lk mt" title="Mat">${MATBILD}<span>${Math.round(i===matTunnor()-1&&S.mat%30?S.mat%30:30)} d</span></span>`).join("")+Array.from({length:Math.max(0,tom)},()=>'<span class="lk tom"></span>').join("");
  if(!$("hvink").textContent)vink_(S.last.length?"Tryck på en låda ombord för att sälja den. ▲ betyder att du får mer än du betalade.":"Tryck på en vara för att köpa den.");
  $("hsnabb").innerHTML=Object.entries(S.resor).filter(([k])=>k.split("|").includes(S.hamn)).map(([k,o])=>{const t=k.split("|").find(x=>x!==S.hamn);return`<button class="snabb" data-till="${t}">↩ ${HAMNAR[t].n} <small>${dagar(o.d)}</small></button>`}).join("")}
const skak=b=>{b.classList.remove("skak");void b.offsetWidth;b.classList.add("skak");ljud("bad")};
function kop(v,b){const h=HAMNAR[S.hamn],p=h.p[v];if(fulla()>=PLATS){skak(b);return vink_("Skeppet är fullt. Sälj något först.","fel")}if(S.silver<p){skak(b);return vink_("Silvret räcker inte.","fel")}S.silver-=p;S.last.push({v,p});ljud("pop",1);vink_(`<b>${VAROR[v].n}.</b> ${VAROR[v].f}`);andrad()}
function salj(i){const h=HAMNAR[S.hamn],l=S.last[i],p=h.p[l.v],d=p-l.p;S.last.splice(i,1);S.silver+=p;if(d>0&&(!S.basta||d>S.basta.d))S.basta={v:l.v,d,p,l:l.p,h:S.hamn};d>0?ljud("kaching"):ljud("pop",0);vink_(d>0?`Sålt för ${p} silver. Du köpte för ${l.p}, så du tjänade <b>${d} silver</b>!`:d<0?`Sålt för ${p} silver. Du köpte för ${l.p}, så du förlorade ${-d}.`:`Sålt för ${p} silver, lika mycket som du betalade.`,d>0?"bra":"");andrad()}
function kopMat(b){if(S.silver<1){skak(b);return vink_("Silvret räcker inte.","fel")}if(Math.ceil((S.mat+30)/30)+S.last.length>PLATS){skak(b);return vink_("Det finns ingen plats för en tunna till.","fel")}S.silver--;S.mat+=30;ljud("pop",1);vink_(`<b>Mat.</b> Torkad fisk, bröd och smör. Nu räcker maten i ${dagar(Math.round(S.mat))}.`);andrad()}
function andrad(){vara();hud();$("hbild").innerHTML=hamnbild(HAMNAR[S.hamn].scen,{last:fulla(),djur:djur(),fro:S.hamn.length*7+S.hamn.charCodeAt(1),titel:`Hamnen i ${HAMNAR[S.hamn].n}`});spara()}
function lossa(){S.fran={h:S.hamn,d:S.dag,i:S.spar.length};const h=HAMNAR[S.hamn];S.spar.push(Math.round(h.x),Math.round(h.y));S.hamn=null;$("hamn").hidden=true;paus=false;las.tyst();hud()}
function kastaLoss(){const ut=()=>{lossa();ljud("whoosh");if(!S.hand.tips){S.hand.tips=1;tips("Håll fingret på vattnet dit du vill segla. Den gula pilen visar vägen.")}};if(S.mat<12&&S.silver>0)return ruta("Lite mat ombord",`Maten räcker bara i ${dagar(Math.max(0,Math.round(S.mat)))}. En tunna kostar 1 silver och räcker i 30 dagar.`,[["Tillbaka",()=>{paus=true}],["Segla ändå",ut]],MATBILD);ut()}
let tt=0;function tips(t){const e=$("tips");e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,7000)}
/* ---------- rutorna överst ---------- */
function hud(){if(!S)return;const kv=Math.max(0,VINTER-Math.floor(S.dag));$("hdag").innerHTML=`<b>${datum(S.dag)}</b><small>${S.over?"andra året":kv<40?`${dagar(kv)} till vintern`:""}</small>`;$("hdag").classList.toggle("var",!S.over&&kv<25);
  $("hmat").innerHTML=`${MATBILD}<b>${Math.max(0,Math.round(S.mat))}</b><small>dagar</small>`;$("hmat").classList.toggle("var",S.mat<12);$("hsil").innerHTML=`${SILVER}<b>${S.silver}</b>`;
  const v=S.vind.a,i=Math.round(((v+Math.PI)*180/Math.PI+90)/45)%8;$("bvanta").hidden=!!S.f||!!oversikt;$("hvind").hidden=!!S.f||!!S.hamn;$("hvind").innerHTML=`<i style="transform:rotate(${v}rad)">➤</i><small>${VADER[(i+8)%8]}</small>`;
  $("uppdrag").innerHTML=upp.fri?`<b>Fri resa:</b> kom hem till Birka före vintern`:harMal()?`<b>Du har ${VAROR[upp.vara].n.toLowerCase()}!</b> Segla hem till Birka`:`${VAROR[upp.vara].s}<span>${S.last.filter(l=>l.v===upp.vara).length} av ${upp.antal}</span> <b>${VAROR[upp.vara].n.toLowerCase()}</b> från ${HAMNAR[upp.mal].n}`}
/* ---------- resan är slut ---------- */
function slutfor(){const varde=S.last.reduce((a,l)=>a+HAMNAR.birka.p[l.v],0)+S.silver,vinst=varde-upp.start,krav=upp.fri?[]:[[`Hem med ${upp.antal} lådor ${VAROR[upp.vara].n.toLowerCase()}`,true],["Hemma före vintern",!S.over],[`Minst ${upp.vinst} silver i vinst`,vinst>=upp.vinst]];
  const r={id:S.r,upp,krav,vinst,varde,over:S.over,dagar:Math.floor(S.dag)+S.over*365,affar:S.basta||null,besok:S.besok.slice(),spar:S.spar.slice(),st:krav.filter(k=>k[1]).length};const f=spelSlut;$("hamn").hidden=true;cancelAnimationFrame(raf);havsljud(0);glom();f(r)}
export function sparkarta(c,spar,besok){const x=c.getContext("2d");let a=1e9,b=1e9,d=0,e=0;for(let i=0;i<spar.length;i+=2){a=Math.min(a,spar[i]);d=Math.max(d,spar[i]);b=Math.min(b,spar[i+1]);e=Math.max(e,spar[i+1])}const p=130;a-=p;b-=p;d+=p;e+=p;let w=d-a,h=e-b;const q=c.width/c.height;if(w/h<q){const n=h*q;a-=(n-w)/2;w=n}else{const n=w/q;b-=(n-h)/2;h=n}const z=Math.min(1,W/w,H/h);a+=w*(1-z)/2;b+=h*(1-z)/2;w*=z;h*=z;a=clamp(a,0,W-w);b=clamp(b,0,H-h);const k=c.width/w;x.imageSmoothingQuality="high";x.drawImage(karta,a,b,w,h,0,0,c.width,c.height);
  x.strokeStyle="#fff";x.lineWidth=9;x.lineJoin=x.lineCap="round";const v=()=>{x.beginPath();for(let i=0;i<spar.length;i+=2)x[i?"lineTo":"moveTo"]((spar[i]-a)*k,(spar[i+1]-b)*k);x.stroke()};v();x.strokeStyle="#D6303A";x.lineWidth=5;v();x.font='800 24px "Baloo 2",sans-serif';x.textAlign="center";
  for(const id of besok){const g=HAMNAR[id],X=(g.x-a)*k,Y=(g.y-b)*k;x.fillStyle="#1D2B53";x.beginPath();x.arc(X,Y,9,0,7);x.fill();x.fillStyle="#FFD33D";x.beginPath();x.arc(X,Y,6,0,7);x.fill();x.lineWidth=6;x.strokeStyle="rgba(255,255,255,.95)";x.strokeText(g.n,X,Y-16);x.fillStyle="#1D2B53";x.fillText(g.n,X,Y-16)}}
/* ---------- styrningen ---------- */
export function koppla(){const c=$("hav");const pt=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  c.addEventListener("pointerdown",e=>{if(!S||paus||snabb)return;const[x,y]=pt(e);
    if(oversikt){drar={x,y,ox:ov.x,oy:ov.y,l:0};c.setPointerCapture(e.pointerId);return}
    c.setPointerCapture(e.pointerId);$("tips").hidden=true;mal={hall:1,sx:x,sy:y,t:performance.now(),x:0,y:0}});
  const kartTryck=(x,y)=>{for(const h of Object.values(HAMNAR))if(h._r&&x>h._r[0]&&y>h._r[1]&&x<h._r[0]+h._r[2]&&y<h._r[1]+h._r[3]){kartkort(h);return}oversikt=0;knapp()};
  c.addEventListener("pointermove",e=>{if(drar){const[x,y]=pt(e);drar.l=Math.max(drar.l,Math.hypot(x-drar.x,y-drar.y));if(drar.l>8){ov.x=clamp(drar.ox-(x-drar.x)/cam.z,0,W);ov.y=clamp(drar.oy-(y-drar.y)/cam.z,0,H)}return}if(mal&&mal.hall){[mal.sx,mal.sy]=pt(e)}});
  const upp_=()=>{if(drar){const d=drar;drar=null;if(d.l<=8)kartTryck(d.x,d.y);return}if(mal&&mal.hall){if(performance.now()-mal.t<280){{const h=Object.values(HAMNAR).find(h=>h._r&&mal.sx>h._r[0]&&mal.sy>h._r[1]&&mal.sx<h._r[0]+h._r[2]&&mal.sy<h._r[1]+h._r[3]);mal=h?{x:h.x,y:h.y}:{x:cam.x+(mal.sx-vw/2)/cam.z,y:cam.y+(mal.sy-vh/2)/cam.z}}}else mal=null}};c.addEventListener("pointerup",upp_);c.addEventListener("pointercancel",()=>{mal=null;drar=null});
  addEventListener("keydown",e=>{if(!S||paus||e.ctrlKey||e.metaKey)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(/^(Arrow|[wasd]$)/.test(k)){tang[k]=1;e.preventDefault()}else if((k==="Enter"||k===" ")&&lagg&&document.activeElement===c){e.preventDefault();gaILand(lagg.id)}else if(k==="m"){oversikt^=1;knapp()}});addEventListener("keyup",e=>{tang[e.key.length===1?e.key.toLowerCase():e.key]=0});addEventListener("blur",()=>tang={});
  $("lagg").onclick=()=>{if(lagg&&!paus)gaILand(lagg.id)};const knapp=()=>{if(oversikt&&S){const P=plats();ov={x:P.x,y:P.y}}$("bkarta").setAttribute("aria-pressed",!!oversikt);$("bkarta").innerHTML=oversikt?"✕ <span>Stäng</span>":"🗺️ <span>Karta</span>";$("bvanta").hidden=!!oversikt||!!(S&&S.f);if(S&&S.hamn&&!oversikt){$("hamn").hidden=false;paus=true}};vaxla=knapp;$("bkarta").onclick=()=>{if(paus||snabb)return;oversikt^=1;mal=null;knapp()};
  $("bvanta").onclick=()=>{if(paus||snabb||!S||S.f||S.hamn)return;S.vind.t=0;gaTid(1);if($("ruta").hidden)tips("Ni väntade en dag. Nu blåser det åt ett annat håll.")};
  document.addEventListener("visibilitychange",()=>{if(document.hidden){mal=null;tang={};havsljud(0);if(S)spara()}})}
function kartkort(h){const k=S.besok.includes(h.id);ruta(h.n,k?`Här kan du köpa ${h.salj.map(v=>VAROR[v].n.toLowerCase()).join(" och ")}. Du har varit här, så du känner till priserna:</p><div class="prisl">${Object.entries(h.p).map(([v,p])=>`<span>${VAROR[v].s}<b>${p}</b></span>`).join("")}</div><p>`:`${h.nu[0].toUpperCase()+h.nu.slice(1)}. Du har inte varit här än. Segla dit, så får du veta vad de köper och säljer!`,[["Stäng"]])}
/* för testerna */
export const prov={get S(){return S},get paus(){return paus},get snabb(){return snabb},get lagg(){return lagg},get mal(){return mal},rikt:m=>rikt(S.f?{f:S.f,s:S.s}:{x:S.x,y:S.y},m),styr(x,y,rak){mal={x,y,rak}},plats,pa,steg(dt){steg(dt)},iland:gaILand,ut(){lossa()},HAMNAR,F,faltTill,narVatten,blott};
