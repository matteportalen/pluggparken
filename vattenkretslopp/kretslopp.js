/* Vattnets kretslopp: följ droppen, styr vädret, gräv en brunn och fritt landskap. Vädret räknas i vader.js, bilden i land.js */
import {labb,$,ljud,lugn,tal,runda,stjarnor} from "../labb.js?v=2";
import {vader,grund,KUST} from "./vader.js?v=1";
import {land,hojd,fram,berg,kurva,FZ,BAS,T} from "./land.js?v=1";
const P=$("panel"),host=$("glob");
const A=labb({nyckel:"mattespel-vattenkretslopp-v1",niv:[{n:"Följ droppen",t:"Hjälp en droppe från havet till brunnen, bergstoppen eller trädet.",b:"droppen"},{n:"Styr vädret",t:"Ställ in sol, vind och kyla så att vattnet hamnar rätt.",b:"vadret"},{n:"Gräv en brunn",t:"Hitta vattnet som finns under marken.",b:"brunn"},{n:"Fritt landskap",t:"Styr allt själv och se hur vattnet flyttar sig.",b:"fritt",fri:1}],starta:l=>starta(l),stopp:()=>stoppa()});
let G=null,R=null,stada=null,W=vader(),fart=.4;
const vanta=ms=>new Promise(r=>setTimeout(r,ms)),hog=()=>innerWidth<innerHeight,sum=a=>a.reduce((x,y)=>x+y,0);
const S0=KUST+.2; // strandens x i framkanten
/* grundvattnets nivå i framkanten när hela landskapet visas */
const gvyta=w=>x=>{const u=Math.max(0,x-S0),k=Math.min(1.35,.35+w.gv/38);return Math.min(fram(x)-.12,k*.0118*(21*u-u*u/2))};
function stoppa(){if(stada){stada();stada=null}if(R){R.stang();R=null}if(G){G.stopp();G.vidBild=G.vidRita=G.vidTryck=null}$("namn").innerHTML="";skyltar=[]}
async function starta(l){stoppa();P.innerHTML="";$("era").innerHTML="";A.visa("game");
  if(!G){await vanta(30);try{G=land(host)}catch(e){console.warn(e);$("laddar").hidden=false;$("laddar").textContent="Din webbläsare kan inte visa 3D, som behövs här.";return}$("laddar").hidden=true;window.__vk.G=G}
  G.vidRita=ritaSkyltar;[0,droppen,vadret,brunnen,fritt][l]()}
const klar=l=>(n,av)=>A.slut(l,stjarnor(n,av),`Du klarade ${n} av ${av} uppdrag på första försöket.`);
let skyltar=[];const skylt=(t,p,kl="")=>{const e=document.createElement("span");e.className=kl;e.style.setProperty("--f","#0f6d9c");e.innerHTML=`<i></i><b>${t}</b>`;$("namn").append(e);const s={e,p,b:e.lastChild,text(x){if(s.t!==x){s.t=x;s.b.textContent=x}},bort(){e.remove();skyltar=skyltar.filter(q=>q!==s)}};skyltar.push(s);return s};
const ritaSkyltar=()=>{const w=host.clientWidth;for(const s of skyltar){const p=typeof s.p==="function"?s.p():s.p,[x,y,f]=G.punkt(p);s.e.hidden=!f;s.e.style.transform=`translate(${x}px,${y}px)`;s.e.classList.toggle("v",x>w*.6)}};
let gvt=0;const visaGv=(dt,f)=>{gvt-=dt;if(gvt<0){gvt=.12;G.vatten(f)}};
const vaderbild=dt=>{const n=Math.max(1,Math.ceil(dt*fart/.02));for(let i=0;i<n;i++)W.steg(dt*fart/n);W.maxFlode=Math.max(W.maxFlode||0,W.flode)};

/* ---------- 1. Följ droppen ---------- */
const V=(x,y,z)=>new T.Vector3(x,y,z),mk=(x,z,d=.16)=>V(x,hojd(x,z)+d,z);
/* platser i kretsloppet. val: [ikon, vad som händer, nästa plats eller förklaring] */
export const PL={
 hav:{n:"Havet",val:[["☀️","Solen värmer","anga"],["🌬️","Det blåser","Vinden gör vågor, men droppen är kvar i havet."],["❄️","Det blir kallare","Då stannar droppen i havet. Något måste värma vattnet."]]},
 anga:{n:"Vattenånga",val:[["⬆️","Luften stiger och blir kall","molnH"],["☀️","Solen värmer mer","Droppen är redan osynlig ånga. Den behöver bli kall för att bli ett moln."]]},
 molnH:{n:"Moln över havet",val:[["🌬️","Det blåser in mot land","molnB"],["🌧️","Dropparna blir tunga","regnH"]]},
 molnB:{n:"Moln över berget",val:[["🌧️","Dropparna blir tunga","berg"],["❄️","Det blir minusgrader","sno"]]},
 sno:{n:"Snö på toppen",val:[["☀️","Solen värmer","berg"],["❄️","Det blir ännu kallare","Snön ligger kvar. Den kan ligga där hela vintern."]]},
 berg:{n:"Bergssidan",val:[["🏞️","Rinner ner i bäcken","back"],["🟤","Sipprar ner i marken","mark"]]},
 back:{n:"Bäcken",val:[["⬇️","Rinner neråt","hav"],["☀️","Solen värmer","angaL"]]},
 mark:{n:"Jorden",val:[["⬇️","Sjunker djupare","gv"],["🌳","Trädets rötter suger","trad"]]},
 gv:{n:"Grundvattnet",val:[["🪣","Någon pumpar i brunnen","brunn"],["➡️","Rinner sakta under marken","hav"]]},
 trad:{n:"Trädet",val:[["🍃","Bladen släpper ut vatten","angaL"],["🌙","Det blir natt","Trädet vilar. Droppen väntar i ett blad till dagen."]]},
 angaL:{n:"Vattenånga",val:[["⬆️","Luften stiger och blir kall","molnB"],["🌬️","Det blåser","Ångan flyttar sig, men den syns inte förrän den blir kall."]]},
 brunn:{n:"Brunnen",val:[]}};
export const RES=[
 {q:"Ett helt varv",h:"Ta droppen från havet, in över land och tillbaka till havet genom bäcken.",via:["back","hav"],kort:6,ratt:"Vattnet avdunstar, blir moln, faller som regn och rinner tillbaka. Det kallas vattnets kretslopp."},
 {q:"Till brunnen",h:"Någon är törstig. Hur kommer droppen ner till vattnet under marken?",via:["brunn"],kort:7,ratt:"Regnet sipprar ner genom jorden. Vattnet där nere kallas grundvatten. Det är det man pumpar upp ur en brunn."},
 {q:"Bli snö och kom hem",h:"Låt droppen landa som snö på toppen. Ta den sedan tillbaka till havet.",via:["sno","hav"],kort:7,ratt:"Snön kan ligga kvar länge. När det blir varmt smälter den, och då fylls bäcken."},
 {q:"Genom ett träd",h:"Ta droppen genom ett träd och upp i ett moln igen.",via:["trad","molnB"],kort:8,ratt:"Träd suger upp vatten med rötterna och släpper ut det genom bladen. En skog gör att det bildas fler moln."}];
const TX=6,TZ=8.2,BX=0;
function droppen(){W=vader({sol:.75,vind:.35,T:13});W.kor(40);fart=.35;G.flyg(hog()?[-2,15,47]:[-2.5,13,38],[.3,2.2,0],0);
  const dr=new T.Group(),pr=[];for(let i=0;i<=14;i++){const u=i/14;pr.push(new T.Vector2(.3*Math.sin(Math.PI*u)*Math.pow(1-u*.55,1.4)*1.25,-.3+u*.8))}
  const m=new T.Mesh(new T.LatheGeometry(pr,24),new T.MeshStandardMaterial({color:"#159be6",roughness:.12,metalness:.1,emissive:"#0a63b0",emissiveIntensity:.55}));m.castShadow=true;dr.add(m);
  const flinga=new T.Group();for(let i=0;i<3;i++){const a=new T.Mesh(new T.BoxGeometry(.9,.09,.09),new T.MeshStandardMaterial({color:"#ffffff",emissive:"#9fd4ff",emissiveIntensity:.5}));a.rotation.z=i*Math.PI/3;flinga.add(a);for(const s of[-1,1])for(const v of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(.24,.07,.07),a.material);const w=i*Math.PI/3;b.position.set(Math.cos(w)*s*.32,Math.sin(w)*s*.32,0);b.rotation.z=w+v*.8;flinga.add(b)}}flinga.visible=false;dr.add(flinga);G.S.add(dr);
  /* ett stort träd med rötter i genomskärningen, och en brunn med pump */
  const ex=new T.Group();G.S.add(ex);const st=new T.MeshStandardMaterial({color:"#6b4a30",roughness:1}),lo=new T.MeshStandardMaterial({color:"#6f9f3c",roughness:.9,flatShading:true}),ty=hojd(TX,TZ);const cyl=(a,b,r0,r1,ma)=>{const d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r1,r0,d.length(),8),ma);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=true;ex.add(o)};
  cyl(V(TX,ty-.2,TZ),V(TX,ty+1.5,TZ),.17,.1,st);[[0,2.3,0,.78],[.55,1.85,.1,.55],[-.55,1.9,.05,.56],[.05,1.75,.5,.5]].forEach(q=>{const o=new T.Mesh(new T.IcosahedronGeometry(q[3],2),lo);o.position.set(TX+q[0],ty+q[1],TZ+q[2]);o.castShadow=true;ex.add(o)});
  const fy=fram(TX);[[0,-1.25],[-.75,-.95],[.8,-1],[-.35,-1.15],[.4,-.75]].forEach(q=>{const a=V(TX,fy-.05,FZ+.03),b=V(TX+q[0]*.5,fy+q[1]*.45,FZ+.05),c=V(TX+q[0],fy+q[1],FZ+.04);cyl(a,b,.07,.045,st);cyl(b,c,.045,.015,st)});cyl(V(TX,ty,TZ),V(TX,fy-.05,FZ+.03),.12,.07,st);
  const br=brunnsbygge(ex);br.satt(BX,fram(BX)+1.3);
  const lager={anga:[V(-11,.3,2),V(-10.4,2,2.3),V(-10.6,3.6,2.4)],molnH:[V(-10,7.6,2.4)],molnB:[V(-5,8,1),V(2,8.4,-1.5),V(6.8,8.6,-2.6)],regnH:[V(-10,4,2.6),V(-10,.25,2.6)],sno:[V(7.6,8,-3.6),V(8,hojd(8,-4.2)+.4,-4.2)],berg:[V(6.6,5.4,-1.8),mk(6.4,-1.1,.3)],back:[.12,.3,.5,.68].map(u=>kurva.getPoint(u).add(V(0,.25,0))),hav:null,mark:[mk(5.6,1,.3),mk(4.9,4.5,.3),V(4.8,fram(4.8)+.2,FZ+.2),V(4.8,fram(4.8)-.55,FZ+.28)],gv:[V(4,1.1,FZ+.28),V(3.2,.35,FZ+.28)],trad:[V(TX-.3,fy-.8,FZ+.28),V(TX,fy+.2,FZ+.2),V(TX,ty+1.5,TZ+.5),V(TX,ty+2.1,TZ+.95)],angaL:null,brunn:[V(1.4,.2,FZ+.28),V(BX,.15,FZ+.3),V(BX,fram(BX)+.4,FZ+.3),V(BX+.42,fram(BX)+.75,FZ-.1)]};
  let plats="hav",u=null,i=0,steg=0,gang=null,vag=[],sk=skylt("",()=>dr.position.clone().add(V(0,.55,0)),"d");
  const bana=(fr,till)=>till==="hav"?(fr==="back"?[.8,.93,1].map(q=>kurva.getPoint(q).add(V(0,.25,0))).concat(V(-8,.25,3.4)):fr==="gv"?[V(0,.1,FZ+.28),V(-3,-.1,FZ+.28),V(-6,-.05,FZ+.25),V(-8,.25,7)]:[V(-9,.25,3)]):till==="angaL"?[dr.position.clone().add(V(.2,1.6,-.2)),dr.position.clone().add(V(-.2,3.4,-.6))]:lager[till];
  const visaPl=()=>{sk.text(PL[plats].n);const e=$("val");if(e)e.innerHTML=PL[plats].val.map((v,k)=>`<button data-v="${k}"><em>${v[0]}</em>${v[1]}</button>`).join("");const q=$("vag");if(q)q.innerHTML=vag.slice(-(hog()?3:6)).map(x=>`<span>${PL[x].n}</span>`).join("")};
  const ga=till=>new Promise(kl=>{P.querySelectorAll("#val button").forEach(b=>b.disabled=true);const pk=[dr.position.clone(),...bana(plats,till)],k=new T.CatmullRomCurve3(pk,false,"centripetal"),s=lugn()?.05:Math.min(3.4,.7+k.getLength()*.2);sk.text(till==="anga"||till==="angaL"?"Avdunstar":till==="regnH"||(till==="berg"&&plats==="molnB")?"Regnar":till==="sno"?"Snöar":till==="berg"?"Smälter":till.startsWith("moln")&&plats!=="molnH"?"Blir moln":PL[till]?.n||"");const g={k,t:0,s,kl};gang=g});
  async function valj(k){if(gang||R.klar||!u)return false;const v=PL[plats].val[k];if(!v)return false;if(!PL[v[2]]&&v[2]!=="regnH"){R.sag(v[2]);steg++;ljud("pip");return true}ljud("pip");steg++;const till=v[2];await ga(till);if(!G||!u)return false;plats=till==="regnH"?"hav":till;flinga.visible=plats==="sno";m.visible=!flinga.visible;vag.push(plats);if(till===u.via[i]){i++;ljud("pling")}visaPl();
    if(i>=u.via.length){$("val").innerHTML="";R.klart(true,steg<=u.kort+1);return true}
    R.sag(till==="regnH"?"Det regnade över havet, så droppen är tillbaka där den började. Prova en annan väg.":till==="hav"?"Droppen kom hem till havet utan att klara uppdraget. Börja ett nytt varv.":u.h);return true}
  const start=x=>{u=x;i=0;steg=0;gang=null;plats="hav";vag=["hav"];dr.position.set(-9,.25,3);flinga.visible=false;m.visible=true;visaPl();G.flyg(hog()?[-2,15,47]:[-2.5,13,38],[.3,2.2,0],600)};
  P.onclick=e=>{const b=e.target.closest("[data-v]");if(b)valj(+b.dataset.v)};
  G.vidBild=(dt,t)=>{vaderbild(dt);G.ritaVader(dt,t,W);visaGv(dt,gvyta(W));if(gang){const g=gang;g.t=Math.min(1,g.t+dt/g.s);const q=g.t*g.t*(3-2*g.t);dr.position.copy(g.k.getPoint(q));if(g.t>=1){gang=null;g.kl()}}else if(!lugn())dr.position.y+=Math.cos(t*2.4)*dt*.12;const c=G.C.position;dr.rotation.y=Math.atan2(c.x-dr.position.x,c.z-dr.position.z);const sk2=(plats.startsWith("anga")?.8:1)*(hog()?1.75:1.15);dr.scale.setScalar(sk2);m.material.opacity=plats.startsWith("anga")?.55:1;m.material.transparent=true};
  G.start();R=runda({P,upp:RES.map(x=>({...x,knapp:null,extra:'<div class="val" id="val"></div><p class="vag" id="vag"></p>',start:()=>start(x)})),slut:klar(1)});stada=()=>{u=null;gang=null;P.onclick=null;G.tom(dr);G.tom(ex)};window.__vk.n1={valj,get plats(){return plats},get steg(){return steg},get gang(){return!!gang}}}
/* brunn i framkanten: schakt ner genom jorden och en röd handpump ovanpå */
function brunnsbygge(ex){const g=new T.Group();ex.add(g);const m=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o}),ror=new T.Mesh(new T.PlaneGeometry(.62,1),m("#2b2723")),vt=new T.Mesh(new T.PlaneGeometry(.62,1),m("#2f9fe0",{roughness:.2,emissive:"#0c5f9e",emissiveIntensity:.5})),kan=[-1,1].map(()=>new T.Mesh(new T.BoxGeometry(.1,1,.12),m("#c9c2b6"))),bo=new T.Mesh(new T.BoxGeometry(.82,.1,.12),m("#c9c2b6"));g.add(ror,vt,...kan,bo);
  const pu=new T.Group();g.add(pu);const rod=m("#c8322b",{roughness:.45}),lagg=(ge,ma,x,y,z)=>{const o=new T.Mesh(ge,ma);o.position.set(x,y,z);o.castShadow=true;pu.add(o);return o};lagg(new T.BoxGeometry(1.15,.12,.8),m("#b9b2a6"),0,.05,-.45);lagg(new T.CylinderGeometry(.13,.15,.8,14),rod,0,.5,-.4);lagg(new T.CylinderGeometry(.17,.17,.12,14),rod,0,.94,-.4);lagg(new T.CylinderGeometry(.06,.06,.42,10).rotateZ(Math.PI/2-.35),rod,.26,.68,-.4);const arm=lagg(new T.BoxGeometry(.8,.07,.07),rod,-.32,1.06,-.4);arm.rotation.z=.35;
  return{g,arm,satt(x,dj,yta=null){const h=fram(x),b=h-dj;g.position.set(x,0,FZ);ror.scale.y=dj;ror.position.set(0,h-dj/2,.05);kan.forEach((k,i)=>{k.scale.y=dj;k.position.set((i?1:-1)*.36,h-dj/2,.06)});bo.position.set(0,b,.06);pu.position.y=h;const v=yta===null?.35:Math.max(0,Math.min(dj,yta-b));vt.visible=v>.02;vt.scale.y=Math.max(.01,v);vt.position.set(0,b+v/2,.07)}}}

/* ---------- 2. Styr vädret ---------- */
const snoS=w=>sum(w.sno);
export const VAD=[
 {q:"Få regnet att falla på berget",h:"Nu regnar det mest över havet. Ställ om vädret och kör 20 dagar.",o:{vind:0,T:14,sol:.7},kor:40,test:w=>w.regnL>12&&w.regnL>w.regnH*3?0:w.vind<.3?"Luften står nästan still, så regnet faller över havet där molnen bildas. Hur flyttar man ett moln?":w.sol<.35?"Solen är för svag. Det avdunstar för lite vatten.":"Det kom för lite regn på land. Behövs det mer avdunstning?",los:{vind:.6},ratt:"Vinden för de fuktiga molnen in över land. När luften måste över berget blir den kall, och då regnar det."},
 {q:"Snö på toppen men regn i dalen",h:"Det är kallare högt upp än i dalen. Vilken temperatur passar?",o:{vind:.5,T:20,sol:.7},kor:40,test:w=>w.snoL>4.5&&w.regnL>4.5?0:w.T>11?"Det är för varmt. Allt blev regn, även på toppen.":w.T<3.5?"Det är för kallt. Nästan allt blev snö, även i dalen.":"Det kom för lite nederbörd. Kolla solen och vinden.",los:{T:6},ratt:"På ett berg sjunker temperaturen ungefär 6 grader för varje kilometer uppåt. Därför kan det snöa på toppen och regna i dalen."},
 {q:"Vårflod i bäcken",h:"Det har snöat hela vintern. Få bäcken att svämma över på 20 dagar.",o:{vind:.2,T:-5,sol:.4},kor:0,sno:1,test:w=>w.maxFlode>2.4?0:w.T<=0?"Det är minusgrader. Snön ligger kvar och bäcken är frusen.":"Snön smälter så sakta att bäcken hinner rinna undan. Hur får man den att smälta fort?",los:{T:16,sol:.8},ratt:"När mycket snö smälter på kort tid hinner inte bäcken med. Det kallas vårflod."},
 {q:"Fyll på grundvattnet",h:"Brunnarna håller på att sina. Grundvattnet måste stiga till det gula strecket.",o:{vind:.5,T:-6,sol:.6},kor:0,torr:1,test:w=>w.gv>=9?0:w.T<=0?"Marken är frusen och det snöar. Inget vatten kan sippra ner.":w.vind<.3?"Regnet föll mest över havet. Det måste falla på land.":"Det steg, men inte tillräckligt. Mer vatten måste avdunsta, så att det regnar mer.",los:{T:16,vind:.7,sol:.9},ratt:"Grundvatten fylls på när regn eller smält snö sipprar ner i marken. Är det frost i marken går det inte."},
 {q:"Stoppa hela kretsloppet",h:"Du får bara ändra ett reglage. Molnen ska försvinna och bäcken sina.",o:{vind:.5,T:14,sol:.7},kor:40,ett:1,test:w=>{const e=[["vind",.5],["T",14],["sol",.7]].filter(([k,v])=>Math.abs(w[k]-v)>.02).length;return e>1?"Du ändrade mer än ett reglage. Ställ tillbaka och prova bara ett.":w.avd<1.5?0:w.T<0?"Kylan gör kretsloppet långsammare, men vatten avdunstar fortfarande och det snöar.":w.vind<.2?"Utan vind regnar det ändå, fast över havet. Vad är det som lyfter upp vattnet?":"Vattnet snurrar fortfarande runt. Vad är det som lyfter upp vattnet från havet?"},los:{sol:0},ratt:"Solen driver kretsloppet. Utan solens värme avdunstar nästan inget vatten, och då blir det inga moln."}];
export const nyttVader=u=>{const w=vader(u.o);if(u.sno){for(let i=17;i<30;i++)w.sno[i]=3.2;w.linje=-.2;w.back=.4;w.hav=0;w.hav=100-w.summa()}if(u.torr){w.gv=4;w.hav=0;w.hav=100-w.summa()}w.kor(u.kor||4);w.nolla();return w};
const REG=[["sol","☀️ Sol",0,1,.05,v=>tal(v*100)+" %"],["vind","🌬️ Vind",0,1,.05,v=>v<.05?"stilla":v<.35?"svag":v<.7?"frisk":"hård"],["T","🌡️ Värme",-10,25,1,v=>tal(v)+" °C"]];
const reg=()=>`<div class="tid mat">${REG.map(r=>`<label for="r-${r[0]}">${r[1]}</label><input type="range" id="r-${r[0]}" min="${r[2]}" max="${r[3]}" step="${r[4]}"><b id="v-${r[0]}"></b>`).join("")}</div><div class="kort mt" id="mt"></div>`;
const satt=()=>REG.forEach(r=>{$("r-"+r[0]).value=W[r[0]];$("v-"+r[0]).textContent=r[5](W[r[0]])});
const matare=()=>{const e=$("mt");if(!e)return;const a=[["Moln",sum([...Array(32)].map((_,i)=>W.moln(i)))/24],["Regn och snö",sum(W.regn)/3],["Snö på marken",snoS(W)/42],["Bäcken",W.flode/2.6],["Grundvatten",W.gv/50]];if(!e.children.length)e.innerHTML=a.map(q=>`<div>${q[0]}<i><u></u></i></div>`).join("");a.forEach((q,i)=>e.children[i].querySelector("u").style.width=Math.min(100,q[1]*100)+"%")};
const dra=last=>e=>{const k=e.target.id?.slice(2);if(!REG.some(r=>r[0]===k))return;if(last()){satt();return}W[k]=+e.target.value;$("v-"+k).textContent=REG.find(r=>r[0]===k)[5](W[k])};
const kamV=()=>hog()?[-4,16,48]:[-4,14,39];
const vbild=(dt,t)=>{vaderbild(dt);G.ritaVader(dt,t,W);visaGv(dt,gvyta(W));if((G._m=(G._m||0)-dt)<0){G._m=.2;matare()}};
function vadret(){let u=null,kor=false,str=null;G.flyg(kamV(),[.3,2.2,0],0);
  const start=x=>{u=x;W=nyttVader(x);fart=0;satt();if(str){G.tom(str);str=null}if(x.torr){str=new T.Mesh(new T.BoxGeometry(5,.09,.06),new T.MeshBasicMaterial({color:"#ffc21a"}));const y=gvyta({gv:9})(5.5);str.position.set(5.5,y,FZ+.06);G.S.add(str)}};
  async function svar(){kor=true;const v={sol:W.sol,vind:W.vind,T:W.T};W=nyttVader(u);Object.assign(W,v);fart=lugn()?6:2.6;$("era").innerHTML="<b></b>";const b=$("era").firstChild;while(W.dag<20){b.textContent=`Dag ${Math.min(20,Math.ceil(W.dag))||1}`;await vanta(80);if(!stada)return null}fart=0;kor=false;$("era").innerHTML="";const t=u.test(W);fart=.25;return t?{t}:{ok:1}}
  P.oninput=dra(()=>kor||R.klar);G.vidBild=vbild;G.start();
  R=runda({P,upp:VAD.map(x=>({...x,extra:reg(),knapp:"Kör 20 dagar",start:()=>start(x),svar,facit(){W=nyttVader(x);Object.assign(W,x.los);satt();fart=.6}})),slut:klar(2)});stada=()=>{P.oninput=null;if(str)G.tom(str)};window.__vk.n2={stall:o=>{Object.assign(W,o);satt()},get u(){return u}}}
function fritt(){W=vader({});W.kor(30);fart=.6;G.flyg(kamV(),[.3,2.2,0],0);P.innerHTML=`<h2>Fritt landskap</h2><div class="kort">Ändra en sak i taget och vänta en stund. Dra i bilden för att snurra.</div>${reg()}<div class="knappar"><button class="b vit" data-f="vinter">Vinter</button><button class="b vit" data-f="var">Vår</button><button class="b vit" data-f="sommar">Sommar</button><button class="b vit" data-f="host">Höst</button></div>`;satt();P.oninput=dra(()=>false);
  const AR={vinter:{sol:.35,vind:.5,T:-4},var:{sol:.7,vind:.3,T:9},sommar:{sol:1,vind:.3,T:22},host:{sol:.45,vind:.8,T:8}};P.onclick=e=>{const b=e.target.closest("[data-f]");if(b){ljud("pip");Object.assign(W,AR[b.dataset.f]);satt()}};G.vidBild=vbild;G.start();stada=()=>{P.oninput=P.onclick=null}}

/* ---------- 3. Gräv en brunn ---------- */
export const M=3; // en ruta i bilden är tre meter
const ux=x=>x-S0;
export const BRU=[
 {q:"Gräv tills du når vatten",h:"Borren når bara 3 meter ner. Var ligger grundvattnet nära ytan? Akta dig för havet, där är vattnet salt.",max:3,dold:1,regn:1,los:[-.9,3],ratt:"Grundvattnet ligger ofta närmare ytan där marken är låg. Allra närmast havet kan saltvatten tränga in."},
 {q:"Klara en torr sommar",h:"Huset ligger på höjden. Gräv så djupt att det finns vatten även när det inte har regnat på länge. Du har råd med 9 meter.",max:12,djupt:9,minx:7,sommar:.45,regn:1,los:[8,7.5],ratt:"När det inte regnar sjunker grundvattnet. En brunn måste nå långt under ytan för att hålla hela sommaren."},
 {q:"Undvik den läckande tanken",h:"En gammal oljetank läcker. Grundvattnet rinner sakta mot havet. Var är det säkert att gräva?",max:12,tank:4,regn:1,los:[7.5,6],ratt:"Grundvattnet rinner neråt mot havet och tar oljan med sig. En brunn ovanför tanken är säker, men en nedanför blir förgiftad."},
 {q:"Pumpa lagom mycket",h:"Byn behöver minst 40 hinkar om dagen. Pumpar du för mycket sinar både din brunn och grannens.",fast:[5,6.6],pump:1,max:12,regn:1,granne:[2.2,4],los:[5,6.6,45],ratt:"När man pumpar sjunker vattnet runt brunnen. Tar man mer än regnet fyller på sinar brunnarna i närheten."}];
export function provaBrunn(u,x,dj,hink=0){const g=grund({regn:u.regn});const b=()=>fram(x)-dj/M;
  if(u.pump){g.brunn=ux(x);g.pump=hink/700;for(let i=0;i<260;i++)g.steg(1);const e=(q,d)=>g.vid(ux(q))-(fram(q)-d/M);return{g,egen:e(x,dj)*M,granne:e(...u.granne)*M}}
  const nu=(g.vid(ux(x))-b())*M;let sen=nu;if(u.sommar){g.regn=u.sommar;for(let i=0;i<400;i++)g.steg(1);sen=(g.vid(ux(x))-b())*M}return{g,nu,sen}}
export function domBrunn(u,x,dj,hink=0){const r=provaBrunn(u,x,dj,hink);
  if(u.pump){if(hink<40)return`${hink} hinkar räcker inte. Byn behöver minst 40.`;if(r.egen<.3)return"Brunnen sinade. Vattnet hann inte rinna till lika fort som du pumpade.";if(r.granne<.2)return"Din brunn har vatten, men grannens sinade. Pumpa lite mindre.";return 0}
  if(ux(x)<1.9)return"Det är för nära havet. Vattnet i brunnen blev salt.";if(u.minx&&x<u.minx)return"Huset ligger högre upp. Brunnen måste vara nära huset.";if(u.djupt&&dj>u.djupt)return`${tal(dj,1)} meter är för dyrt. Du har råd med ${u.djupt} meter.`;if(r.nu<.3)return`Brunnen är torr. Det är ${tal(Math.max(.1,-r.nu),1)} meter kvar ner till vattnet.`;if(u.sommar&&r.sen<.3)return"Det fanns vatten först, men under den torra sommaren sjönk grundvattnet under brunnens botten.";if(u.tank!==undefined&&x<u.tank+.7)return"Oljan rann med grundvattnet rakt in i brunnen. Åt vilket håll rinner vattnet?";return 0}
function brunnen(){W=vader({sol:.7,vind:.35,T:14});W.kor(40);fart=.3;const kam=()=>hog()?[4.5,6,42]:[4.6,5.4,30];G.flyg(kam(),[4.3,.7,FZ],0);const ex=new T.Group();G.S.add(ex);
  let u=null,x=0,dj=1,hink=0,g=grund(),kor=false,extra=null,br=brunnsbygge(ex),olja=[],visaV=false,sk=skylt("",()=>V(x,fram(x)-dj/M,FZ+.1),"d");
  const oliv=new T.MeshBasicMaterial({color:"#1a120c"});
  const rita=()=>{br.satt(x,dj/M,visaV?g.vid(ux(x)):-99);sk.text(tal(dj,1)+" m")};
  const start=q=>{u=q;kor=false;visaV=!!q.pump;g=grund({regn:q.regn});[x,dj]=q.fast||[q.minx?9.5:7,2];hink=q.pump?20:0;if(extra){G.tom(extra);extra=null}olja.forEach(o=>G.tom(o.m));olja=[];skyltar.filter(s=>s!==sk).forEach(s=>s.bort());$("bx")&&($("bx").value=x);$("bd")&&($("bd").value=dj);$("bh")&&($("bh").value=hink);extra=new T.Group();ex.add(extra);
    if(q.tank!==undefined){const t=new T.Mesh(new T.CapsuleGeometry(.3,.8,8,16).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:"#8d5a35",roughness:.6,metalness:.3}));t.position.set(q.tank,fram(q.tank)-.42,FZ);extra.add(t);skylt("Oljetank",V(q.tank,fram(q.tank)-.2,FZ+.3),"d")}
    if(q.minx){const s=G.stuga(10.6,8,0,1.25);extra.add(s);skylt("Huset",V(10.6,fram(10.6)+1.3,8),"d")}if(q.granne){const b=brunnsbygge(extra);b.satt(q.granne[0],q.granne[1]/M);extra.userData.b=b;skylt("Grannens brunn",V(q.granne[0],fram(q.granne[0])+1.2,FZ),"d");skylt("Din brunn",()=>V(x,fram(x)+1.25,FZ),"d")}skylt("Saltvatten",V(-9,-.7,FZ),"d");vard();rita()};
  const vard=()=>{const a=$("v-x"),b=$("v-d"),c=$("v-h");if(b)b.textContent=tal(dj,1)+" m";if(c)c.textContent=hink;if(a)a.textContent=""};
  P.oninput=e=>{if(kor||R.klar)return;const v=+e.target.value;if(e.target.id==="bx")x=v;if(e.target.id==="bd")dj=v;if(e.target.id==="bh")hink=v;if(!u.pump)visaV=false;vard();rita()};
  const dragX=ev=>{if(!u||u.fast||kor||R.klar)return;const p=new T.Plane(V(0,0,1),-FZ),q=G.stral(ev).ray.intersectPlane(p,V(0,0,0));if(!q)return false;return q};
  let drar=false;const ned=ev=>{const q=dragX(ev);if(q&&Math.abs(q.x-x)<1.1&&q.y<fram(x)+1.6){drar=true;G.K.enabled=false}},flytt=ev=>{if(!drar)return;const q=dragX(ev);if(!q)return;x=Math.max(-3.6,Math.min(15,q.x));visaV=false;$("bx").value=x;vard();rita()},upp=()=>{drar=false;G.K.enabled=true};G.cv.addEventListener("pointerdown",ned,true);addEventListener("pointermove",flytt);addEventListener("pointerup",upp);
  async function svar(){kor=true;visaV=true;const dom=domBrunn(u,x,dj,hink),fr=lugn()?14:5;ljud("pip");
    if(u.pump){g=grund({regn:u.regn});g.brunn=ux(x);g.pump=hink/700;for(let i=0;i<260;i+=fr){for(let k=0;k<fr;k++)g.steg(1);rita();if(!lugn())br.arm.rotation.z=.35+Math.sin(i*.25)*.3;await vanta(40);if(!stada)return null}}
    else if(u.sommar&&provaBrunn(u,x,dj).nu>.3){g=grund({regn:u.regn});g.regn=u.sommar;$("era").innerHTML="<b>Torr sommar</b>";for(let i=0;i<400;i+=fr*1.5){for(let k=0;k<fr*1.5;k++)g.steg(1);rita();await vanta(40);if(!stada)return null}$("era").innerHTML=""}
    else if(u.tank!==undefined){rita();for(let i=0;i<(lugn()?14:46);i++){for(let k=0;k<2;k++){const m=new T.Mesh(new T.SphereGeometry(.05+Math.random()*.05,8,6),oliv);extra.add(m);olja.push({m,x:u.tank+(Math.random()-.5)*.9,d:-.35-Math.random()*.2,mal:-.1-Math.random()*.55})}await vanta(lugn()?20:90);if(!stada)return null}await vanta(lugn()?100:1200)}
    else{rita();await vanta(lugn()?100:900)}
    kor=false;if(!stada)return null;return dom?{t:dom}:{ok:1}}
  const facit=()=>{[x,dj]=u.los;if(u.pump){hink=u.los[2];$("bh").value=hink;g=provaBrunn(u,x,dj,hink).g}else{$("bx").value=x;$("bd").value=dj;g=grund({regn:u.regn})}visaV=true;vard();rita()};
  G.vidBild=(dt,t)=>{vaderbild(dt);G.ritaVader(dt,t,W);if(u){visaGv(dt,X=>{const q=ux(X);if(u.dold&&!visaV)return -99;return q<=0?0:Math.min(fram(X)-.06,g.vid(q))});if(u.granne&&extra.userData.b)extra.userData.b.satt(u.granne[0],u.granne[1]/M,g.vid(ux(u.granne[0])));if(u.pump)rita();
      const st=lugn()?6:1;for(const o of olja){const yt=fram(o.x);if(o.y===undefined)o.y=yt+o.d;const gy=g.vid(ux(o.x))+o.mal;if(o.y>gy)o.y-=dt*1.6*st;else{o.y=gy;o.x-=dt*(1+Math.random()*.7)*st}o.m.position.set(o.x,o.y,FZ+.09);o.m.visible=o.x>S0-.4}}};
  const ex2=u=>u.pump?`<div class="tid mat"><label for="bh">🪣 Hinkar</label><input type="range" id="bh" min="0" max="120" step="5"><b id="v-h"></b></div>`:`<div class="tid mat"><label for="bx">↔️ Plats</label><input type="range" id="bx" min="-3.6" max="15" step=".1"><b id="v-x"></b><label for="bd">↕️ Djup</label><input type="range" id="bd" min=".6" max="${u.max}" step=".3"><b id="v-d"></b></div>`;
  G.start();R=runda({P,upp:BRU.map(q=>({...q,extra:ex2(q),knapp:q.pump?"Pumpa i ett år":"Gräv",start:()=>start(q),svar,facit})),slut:klar(3)});
  stada=()=>{P.oninput=null;G.K.enabled=true;G.cv.removeEventListener("pointerdown",ned,true);removeEventListener("pointermove",flytt);removeEventListener("pointerup",upp);G.tom(ex)};window.__vk.n3={stall(a,b,c){x=a;dj=b;if(c!==undefined)hink=c;rita()},get u(){return u}}}
window.__vk={get R(){return R},get W(){return W},RES,VAD,BRU,PL,G:null};
A.hem();
