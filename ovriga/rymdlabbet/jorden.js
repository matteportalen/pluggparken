/* Dag och natt, Årstiderna och Förmörkelser: helskärm med 3D (jorden3d.js) och ett fönster som visar hur det ser ut hemma.
   Varje övning har två lägen: Utforska och Uppdrag. Solen räknas i sol.js. Inget sparas. */
import {DEG,LUT,CITIES,doyOf,now,YEAR,dateOf,dateTxt,tzOf,solarOf,clockOf,sunPos,dayInfo,hhmm,durTxt,mix} from './sol.js?v=1';
const $=s=>rot.querySelector(s),lugn=matchMedia('(prefers-reduced-motion:reduce)').matches,kl=(x,a,b)=>Math.max(a,Math.min(b,x));
let api,rot,G=null,ram,cv,el={},id='',lage='',oppen=false,raf=0,sist=0,tid=0,yta={x:0,y:0,w:1,h:1},ytaMal=null,etik={},txtT=0,drar=false,smal=false;
export let stad=CITIES[1];
/* tillståndet i de tre övningarna */
const D={doy:doyOf(now),kl:now.getHours()+now.getMinutes()/60,el:50,az:0,spel:0,fri:false,prick:null};
const A={doy:doyOf(now),lut:LUT,nara:0,naraMal:0,spel:false,h:12,flik:'langd',rort:false};
const M={a:-1.05,nod:0,luta:20*DEG,spel:false,mal:null};
const TITEL={dag:'Dag och natt',arstid:'Årstiderna',morker:'Förmörkelser'};
const VARLD=[['Tokyo',35.7,139.7,'Asia/Tokyo'],['Peking',39.9,116.4,'Asia/Shanghai'],['Delhi',28.6,77.2,'Asia/Kolkata'],['Bangkok',13.8,100.5,'Asia/Bangkok'],['Sydney',-33.9,151.2,'Australia/Sydney'],['Perth',-31.9,115.9,'Australia/Perth'],['Auckland',-36.8,174.8,'Pacific/Auckland'],['Kairo',30,31.2,'Africa/Cairo'],['Nairobi',-1.3,36.8,'Africa/Nairobi'],['Kapstaden',-33.9,18.4,'Africa/Johannesburg'],['Lagos',6.5,3.4,'Africa/Lagos'],['London',51.5,-.1,'Europe/London'],['New York',40.7,-74,'America/New_York'],['Chicago',41.9,-87.6,'America/Chicago'],['Los Angeles',34,-118.2,'America/Los_Angeles'],['Mexico City',19.4,-99.1,'America/Mexico_City'],['Lima',-12,-77,'America/Lima'],['Rio de Janeiro',-22.9,-43.2,'America/Sao_Paulo'],['Reykjavik',64.1,-21.9,'Atlantic/Reykjavik'],['Dubai',25.2,55.3,'Asia/Dubai'],['Novosibirsk',55,82.9,'Asia/Novosibirsk'],['Honolulu',21.3,-157.9,'Pacific/Honolulu'],['Anchorage',61.2,-149.9,'America/Anchorage'],['Vancouver',49.3,-123.1,'America/Vancouver']].map(([n,lat,lon,z])=>({n,lat,lon,z}));
const lokalTid=(o,doy,kl)=>{try{return new Intl.DateTimeFormat('sv-SE',{hour:'2-digit',minute:'2-digit',timeZone:o.z}).format(new Date(Date.UTC(YEAR,0,doy)+(kl-tzOf(doy))*36e5)).replace(':','.');}catch(e){return'';}};
const vinkel=(a,b)=>Math.acos(kl(Math.sin(a.lat*DEG)*Math.sin(b.lat*DEG)+Math.cos(a.lat*DEG)*Math.cos(b.lat*DEG)*Math.cos((a.lon-b.lon)*DEG),-1,1))/DEG;
const hojd=(o,doy,k)=>sunPos(o,doy,solarOf(k,doy,o)).alt;

/* ---------- Texterna ---------- */
const solD=()=>solarOf(D.kl,D.doy,stad),nuD=()=>sunPos(stad,D.doy,solD());
function lageDag(){const a=nuD().alt,s=((solD()%24)+24)%24;return a<-6?'natt':a<3?(s<12?'gryning':'skymning'):Math.abs(s-12)<1.2?'mitt på dagen':s<12?'förmiddag':'eftermiddag';}
function textDag(){const di=dayInfo(stad,D.doy),n=stad.n,l=lageDag();let h,t;
  if(l==='natt'){h=`Natt i ${n}`;t=`${n} är på jordens mörka sida, bortvänd från solen. Jorden snurrar vidare, och om några timmar kommer ${n} in i ljuset igen.`;}
  else if(l==='gryning'){h=`Gryning i ${n}`;t=`Jorden snurrar in ${n} i solljuset. Därför ser det ut som att solen stiger i öster.`;}
  else if(l==='skymning'){h=`Skymning i ${n}`;t=`Jorden snurrar ${n} bort från solen. Därför ser det ut som att solen sjunker i väster.`;}
  else if(l==='mitt på dagen'){h=`Mitt på dagen i ${n}`;t=`Nu är ${n} vänd mot solen. Solen står som högst, i söder.`;}
  else if(l==='förmiddag'){h=`Förmiddag i ${n}`;t=`Solen kom upp i öster och klättrar högre, eftersom jorden snurrar ${n} mot solen.`;}
  else{h=`Eftermiddag i ${n}`;t=`Solen går mot väster. Jorden snurrar ${n} bort från solen, och snart blir det kväll.`;}
  t+=di.mid?' I dag går solen inte ner alls: midnattssol!':di.polar?' I dag kommer solen inte upp alls: mörkertid!':` Solen går upp kl ${hhmm(clockOf(di.rise,D.doy,stad))} och ner kl ${hhmm(clockOf(di.set,D.doy,stad))}.`;
  return[h,t];}
const ARSTID=d=>d>=80&&d<172?'vår':d>=172&&d<266?'sommar':d>=266&&d<355?'höst':'vinter';
function textArs(){const d=Math.round(A.doy),di=dayInfo(stad,d,A.lut),n=stad.n,L=Math.round(A.lut),noon=sunPos(stad,d,12,A.lut).alt;
  const dl=di.mid?`Midnattssol i ${n}: solen går inte ner alls.`:di.polar?`Mörkertid i ${n}: solen kommer inte upp alls.`:'',hog=noon>0&&A.flik==='himmel'?` Som högst står solen ${Math.round(noon)}° över horisonten.`:'';
  if(L<=2)return['Inga årstider',`Utan lutning får alla platser lika mycket sol hela året. Dagen är ungefär 12 timmar överallt, både i juni och i december.`];
  if(L>=60)return[L>=85?'Jorden ligger ner!':'Extrema årstider',`Halva året blir ljust och halva året mörkt på stora delar av jorden. ${L>=85?'Planeten Uranus ligger nästan så här på riktigt. ':''}${dl}`.trim()];
  const dekl=Math.asin(Math.sin(A.lut*DEG)*Math.cos(2*Math.PI*(d-172)/365.25))/DEG,m=dateOf(d).m;let h,t;
  if(Math.abs(dekl)<Math.min(4,A.lut*.17)){h=m<6?'Vår i Sverige':'Höst i Sverige';t='Jorden lutar varken mot solen eller från den. Dag och natt är nästan lika långa överallt.';}
  else if(dekl>0){h=ARSTID(d)==='sommar'?'Sommar i Sverige':'Vår i Sverige';t='Sverige lutar mot solen. Solen står högt och är uppe länge. Då blir det varmt.';if(m>=7)t='Sverige lutar fortfarande mot solen, men mindre för varje dag. Dagarna blir kortare.';}
  else{h=ARSTID(d)==='vinter'?'Vinter i Sverige':'Höst i Sverige';t='Sverige lutar bort från solen. Solen står lågt och är uppe en kort stund. Då blir det kallt.';if(m<=2)t='Sverige lutar fortfarande bort från solen, men mindre för varje dag. Dagarna blir längre.';}
  return[h,`${t} ${dl}${hog}`.trim()];}
/* förmörkelsen räknas ur avståndet mellan månen och linjen genom solen och jorden */
function skugga(){const p=G?G.mane({a:M.a,nod:M.nod,luta:M.luta}):null;if(!p)return{typ:'',d:9};const d=Math.hypot(p.y,p.z);return p.x<0?{typ:d<.5?'sol':'',d,hel:d<.09,ny:d<1.7,p}:{typ:d<1.25?'man':'',d,hel:d<.74-.2,full:d<1.75,p};}
const alder=()=>(((M.a/Math.PI/2+.5)%1)+1)%1; // 0 = nymåne, 0,5 = fullmåne
function textMork(){const s=skugga();
  if(s.typ==='sol')return s.hel?['Total solförmörkelse','Månen står precis mellan solen och jorden. Mitt i den lilla skuggan på jorden blir det mörkt mitt på dagen.']:['Nästan solförmörkelse','Månen täcker en bit av solen. Flytta månen lite till, så att skuggan träffar mitt på jorden.'];
  if(s.typ==='man')return s.hel?['Total månförmörkelse','Månen är inne i jordens skugga. Lite rött ljus böjs runt jorden genom luften och lyser upp månen. Därför blir den röd.']:['Månen är på väg in i skuggan','En del av månen har blivit mörkare. Flytta den så att hela månen hamnar i jordens skugga.'];
  if(s.full)return['Fullmåne, men ingen förmörkelse',`Månen åker ${s.p.y>0?'ovanför':'nedanför'} jordens skugga. Så är det nästan varje månad, eftersom månens bana lutar.`];
  if(s.ny&&s.d<1.7)return['Nymåne, men ingen förmörkelse',`Månens skugga åker ${s.p.y>0?'ovanför':'nedanför'} jorden. Så är det nästan varje månad, eftersom månens bana lutar.`];
  const a=alder();return[Math.abs(a-.25)<.045||Math.abs(a-.75)<.045?'Halvmåne':a<.045||a>.955?'Nästan nymåne':a<.25||a>.75?'Månskära':'Nästan fullmåne','Dra månen runt jorden. Vad händer när solen, jorden och månen står på rad?'];}

/* ---------- Uppdragen ---------- */
const S=()=>CITIES[1],nuTxt=()=>`Nu är det ${lageDag()} i ${stad.n}.`;
const UPP={
 dag:[
  {q:'Snurra jorden så att det är morgon i Stockholm.',i:()=>{setDag(80,1)},ok:()=>{const s=(solD()+24)%24,a=nuD().alt;return s<11.2&&a>-3&&a<27;},fel:()=>`${nuTxt()} På morgonen är Stockholm precis på väg in i ljuset.`,r:'Så här blir det morgon: jorden har snurrat in Stockholm i solljuset.',tips:'Dra jorden åt höger. Titta när den röda nålen kommer in på den ljusa sidan.'},
  {q:'Klockan är 12 i Stockholm. Vrid dig runt jorden och tryck på en plats där det är natt.',tryck:1,i:()=>{setDag(80,12);D.fri=true;},ok:p=>p.sol<-.1,fel:p=>`${p.namn} Där är det ${p.sol>.1?'dag':'gryning eller skymning'} just nu. Leta på jordens mörka sida.`,r:p=>`${p.namn} Där är det natt, fast det är mitt på dagen hos oss.`,tips:'Dra i sidled för att se jorden från andra hållet.'},
  {q:'Ställ jorden så att solen går ner i Stockholm.',i:()=>{setDag(80,9)},ok:()=>{const s=(solD()+24)%24,a=nuD().alt;return s>12&&a>-6&&a<9;},fel:()=>`${nuTxt()} När solen går ner är Stockholm på gränsen, på väg in i mörkret.`,r:'Solen går ner i väster. Egentligen är det vi som snurrar bort från den.',tips:'Titta i fönstret. Solen ska nudda marken i väster.'},
  {q:'Det ska vara dag både i Stockholm och i New York. Hitta en tid som passar.',par:'New York',i:()=>{setDag(80,5)},ok:()=>nuD().alt>0&&hojd(VARLD.find(v=>v.n==='New York'),D.doy,D.kl)>0,fel:()=>{const n=hojd(VARLD.find(v=>v.n==='New York'),D.doy,D.kl)>0;return`${nuTxt()} I New York är det ${n?'dag':'fortfarande mörkt'}.`;},r:()=>`Nu är klockan ${hhmm(D.kl)} i Stockholm och ${lokalTid(VARLD.find(v=>v.n==='New York'),D.doy,D.kl)} i New York. Nu kan ni ringa varandra.`,tips:'New York är den gula pricken. Vänta tills båda är på den ljusa sidan.'},
  {q:'Ställ jorden så att det är mitt i natten i Stockholm.',i:()=>{setDag(80,16)},ok:()=>{const s=(solD()+24)%24;return s>21.5||s<2.5;},fel:()=>`${nuTxt()} Mitt i natten är Stockholm så långt bort från solen det går.`,r:'Rätt. Stockholm är vänd rakt bort från solen.',tips:'Den röda nålen ska vara på motsatt sida från solen.'}],
 arstid:[
  {q:'Gör midnattssol i Kiruna. Flytta jorden runt solen.',c:2,i:()=>{setArs(355,LUT)},las:1,ok:()=>!!dayInfo(stad,Math.round(A.doy),A.lut).mid,fel:()=>{const d=dayInfo(stad,Math.round(A.doy));return`${d.polar?'Nu går solen inte upp alls i Kiruna.':`Nu är solen uppe i ${durTxt(d.len)} i Kiruna.`} Den ska vara uppe hela dygnet.`;},r:'Kiruna lutar så mycket mot solen att den aldrig hinner gå ner.',tips:'Kiruna ska luta mot solen, inte bort från den.'},
  {q:'Ta bort årstiderna! Vad måste du ändra?',i:()=>{setArs(172,LUT)},ok:()=>A.lut<=2,fel:()=>'Det är fortfarande olika långa dagar på året. Titta på kurvan i fönstret: den ska bli platt.',r:'Utan lutning blir varje dag lika lång. Det är lutningen som ger årstiderna, inte avståndet till solen.',tips:'Dra i den gula kulan på jordens axel.'},
  {q:'Gör sommar i Australien. Vad blir det i Sverige?',i:()=>{setArs(172,LUT)},las:1,ok:()=>dek()<-15,fel:()=>'Nu är det inte sommar i Australien. Södra halvan av jorden ska luta mot solen.',r:'När det är sommar i Australien är det vinter i Sverige. Då lutar vi bort från solen.',tips:'Australien ligger på södra halvan av jorden, längst ner.'},
  {q:'Gör midnattssol i Stockholm. Där räcker inte jordens vanliga lutning.',c:1,i:()=>{setArs(80,LUT)},ok:()=>!!dayInfo(stad,Math.round(A.doy),A.lut).mid,fel:()=>`Nu är solen uppe i ${durTxt(dayInfo(stad,Math.round(A.doy),A.lut).len)} i Stockholm. Den ska vara uppe hela dygnet.`,r:()=>`Med ${Math.round(A.lut)} graders lutning får även Stockholm midnattssol. På riktigt lutar jorden 23 grader.`,tips:'Luta axeln mer, och flytta jorden dit där Sverige lutar mot solen.'},
  {q:'Ställ jorden där dag och natt är lika långa i Sverige.',c:1,i:()=>{setArs(172,LUT)},las:1,ok:()=>Math.abs(dek())<2.6,fel:()=>`Nu är dagen ${durTxt(dayInfo(stad,Math.round(A.doy)).len)} lång. Den ska vara ungefär 12 timmar.`,r:'Det händer två gånger om året: runt 20 mars och 23 september.',tips:'Leta mitt emellan sommar och vinter.'}],
 morker:[
  {q:'Gör det mörkt mitt på dagen på jorden.',i:()=>{setMan(1,0)},ok:()=>skugga().typ==='sol'&&skugga().hel,fel:()=>skugga().typ==='sol'?'Nästan! Månens mörka fläck ska träffa mitt på jorden.':'Månen skymmer inte solen nu. Var måste månen stå för att vara i vägen?',r:'Total solförmörkelse! Månen är precis i vägen för solen.',tips:'Månens skugga ska falla på jorden.'},
  {q:'Gör månen helt röd.',i:()=>{setMan(-1.2,0)},ok:()=>skugga().typ==='man'&&skugga().hel,fel:()=>skugga().typ==='man'?'Nästan! Hela månen ska in i den mörka skuggan.':'Månen är inte i jordens skugga nu. På vilken sida av jorden finns skuggan?',r:'Total månförmörkelse! Jorden är i vägen för solljuset.',tips:'Jordens skugga pekar alltid bort från solen.'},
  {q:'Gör en fullmåne som inte hamnar i jordens skugga.',i:()=>{setMan(-1.2,0)},ok:()=>{const s=skugga();return s.p.x>0&&!s.typ&&s.full;},fel:()=>skugga().typ==='man'?'Nu åker månen genom skuggan. Vrid månens bana, så att månen åker ovanför eller nedanför.':'Det är inte fullmåne nu. Månen ska vara bakom jorden, sett från solen.',r:'Så är det nästan varje månad. Månens bana lutar, och därför är förmörkelser ovanliga.',tips:'Dra i reglaget Månens bana och titta på linjen runt jorden.'},
  {q:'Gör en halvmåne.',i:()=>{setMan(.2,Math.PI/2)},ok:()=>Math.abs(alder()-.25)<.045||Math.abs(alder()-.75)<.045,fel:()=>'Titta i fönstret. Precis halva månen ska vara ljus.',r:'Vid halvmåne ser vi den ljusa sidan från sidan. Det är ingen skugga från jorden!',tips:'Månen ska vara åt sidan, varken framför eller bakom jorden.'}]};
const last=()=>!!(lage==='uppdrag'&&U.u&&U.u.las);
const dek=()=>Math.asin(Math.sin(A.lut*DEG)*Math.cos(2*Math.PI*(A.doy-172)/365.25))/DEG;
function setDag(doy,k){D.doy=doy;D.kl=k;D.spel=0;D.fri=false;D.az=0;D.el=50;D.prick=null;stad=S();}
function setArs(doy,l){A.doy=doy;A.lut=l;A.spel=false;A.naraMal=0;A.flik='langd';}
function setMan(a,n){M.a=a;M.nod=n;M.spel=false;M.mal=null;}
let U=null; // {ko:[uppdrag], u, klar, rad, provat}
function borjaUpp(){U={ko:[...UPP[id]],n:UPP[id].length,gjorda:0};nastaUpp();}
function nastaUpp(){U.u=U.ko.shift();U.klar=false;U.svar='';if(!U.u){U.slut=true;fira();text();knappar();return;}if(U.u.c!=null)stad=CITIES[U.u.c];else stad=S();U.u.i();text();knappar();}
function prova(p){const u=U.u;if(U.klar)return;const j=u.ok(p);if(j){U.klar=true;U.gjorda++;U.svar=typeof u.r==='function'?u.r(p):u.r;if(window.Ljud)Ljud.ok();}else{U.svar=u.fel(p);if(window.Ljud)Ljud.bad();}U.ratt=j;text();knappar();}
function fira(){if(window.Ljud)Ljud.fanfare();if(lugn)return;const f=['#ffd86b','#6fa8ff','#5fd07a','#ff8a3d','#fff'];for(let i=0;i<70;i++){const e=document.createElement('i');e.className='o-konf';e.style.cssText=`left:${50+(Math.random()-.5)*20}%;background:${f[i%5]}`;rot.appendChild(e);const x=(Math.random()-.5)*innerWidth*.9,y=innerHeight*(.3+Math.random()*.6);
  e.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${x*.7}px,${-innerHeight*.28*Math.random()}px) rotate(300deg)`,opacity:1,offset:.35,easing:'ease-in'},{transform:`translate(${x}px,${y}px) rotate(900deg)`,opacity:0}],{duration:1700+Math.random()*1300,easing:'ease-out'}).onfinish=()=>e.remove();}}

/* ---------- Text och knappar ---------- */
function text(){let h,t,k='';
  if(lage==='uppdrag'){if(U.slut){h='Alla uppdrag klara!';t=`Du klarade ${U.n} av ${U.n}. Utforska gärna vidare på egen hand.`;}
    else{h=U.u.q;t=U.svar||'';k=U.svar?(U.ratt?'ratt':'fel'):'';}}
  else[h,t]=id==='dag'?textDag():id==='arstid'?textArs():textMork();
  if(el.h.textContent!==h)el.h.textContent=h;if(el.p.textContent!==t)el.p.textContent=t;el.p.className=k;el.nr.textContent=lage==='uppdrag'&&!U.slut?`Uppdrag ${U.gjorda+(U.klar?0:1)} av ${U.n}`:'';el.text.classList.toggle('upp',lage==='uppdrag');}
const val=(namn,l,v,a)=>`<select data-val="${namn}" aria-label="${a}">${l.map(([k,t])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
function knappar(){const upp=lage==='uppdrag';let h='';
  if(id==='dag'){h=`<label class="o-sl"><span>Klockan</span><input type="range" data-r="kl" min="0" max="24" step=".05" aria-label="Klockan"><output data-o="kl"></output></label>`;
    if(!upp)h+=`<div class="o-rad"><button class="vit" data-k="dygn"></button>${val('datum',[[doyOf(now),'Idag'],[80,'21 mars'],[172,'Midsommar'],[347,'Lucia']],D.doy,'Vilken dag?')}</div>`;}
  if(id==='arstid'){h=`<label class="o-sl"><span>Datum</span><input type="range" data-r="doy" min="1" max="365" step="1" aria-label="Datum"><output data-o="doy"></output></label>`;
    if(!(upp&&U.u&&U.u.las))h+=`<label class="o-sl"><span>Lutning</span><input type="range" data-r="lut" min="0" max="90" step=".5" aria-label="Jordaxelns lutning i grader"><output data-o="lut"></output></label>`;
    h+=`<div class="o-rad">${upp?'':'<button class="vit" data-k="ar"></button>'}<button data-k="nara"></button>${upp?'':'<button data-k="riktig">Riktig lutning</button>'}</div>`;}
  if(id==='morker'){h=`<label class="o-sl"><span>Månens bana</span><input type="range" data-r="nod" min="0" max="180" step="1" aria-label="Vrid månens bana"><output data-o="nod"></output></label>`;
    if(!upp)h+=`<div class="o-rad"><button data-k="sol">Solförmörkelse</button><button data-k="man">Månförmörkelse</button><button class="vit" data-k="manad"></button></div>`;}
  if(upp){const r=U.slut?'<button class="vit" data-k="omupp">Gör om uppdragen</button><button data-l="utforska">Utforska själv</button>':U.klar?`<button class="vit" data-k="nasta">${U.ko.length?'Nästa uppdrag':'Klar'}</button>`:`${U.u.tryck?'':'<button class="vit" data-k="prova">Kolla</button>'}<button data-k="tips">Tips</button>${U.ko.length?'<button data-k="hoppa">Hoppa över</button>':''}`;
    h=h.includes('o-rad')?h.replace('<div class="o-rad">',`<div class="o-rad">${r}`):h+`<div class="o-rad">${r}</div>`;}
  el.ner.innerHTML=h;el.lagen.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lage));reglage();matt();}
function reglage(){const s=(k,v,t)=>{const r=$(`[data-r=${k}]`);if(!r)return;if(document.activeElement!==r||+r.value!==v)r.value=v;$(`[data-o=${k}]`).textContent=t;r.setAttribute('aria-valuetext',t);};
  const kn=(k,t)=>{const b=$(`[data-k=${k}]`);if(b&&b.textContent!==t)b.textContent=t;};
  if(id==='dag'){s('kl',D.kl,lage==='uppdrag'?'':'kl '+hhmm(D.kl));kn('dygn',D.spel?'Pausa':'▶ Spela ett dygn');}
  if(id==='arstid'){const d=Math.round(A.doy);s('doy',d,dateTxt(d));s('lut',A.lut,Math.round(A.lut)+'°');kn('ar',A.spel?'Pausa':'▶ Spela ett år');kn('nara',A.naraMal?'Hela banan':'Nära jorden');const b=$('[data-k=riktig]');if(b)b.disabled=Math.abs(A.lut-LUT)<.6;}
  if(id==='morker'){s('nod',M.nod/DEG,Math.abs(Math.sin(M.nod))<.12?'träffar':'missar');kn('manad',M.spel?'Pausa':'▶ Spela');}
  el.stad.value=stad.n;}
function stoppa(){D.spel=0;A.spel=false;M.spel=false;M.mal=null;}
function klick(e){const b=e.target.closest('button');if(!b||!rot.contains(b))return;const d=b.dataset;
  if(d.stang!=null)return api.stang();
  if(d.l)return setLage(d.l);
  if(d.tala!=null)return api.speak([el.h.textContent,el.p.textContent].filter(Boolean).join('. '));
  if(d.flik){A.flik=d.flik;flikar();if(lage!=='uppdrag')text();return;}
  const k=d.k;if(!k)return;
  if(k==='dygn')D.spel=D.spel?0:24;if(k==='ar')A.spel=!A.spel;if(k==='nara')A.naraMal=A.naraMal?0:1;if(k==='riktig'){A.lutMal=LUT;}
  if(k==='sol'){M.spel=false;M.nod=0;M.mal=Math.PI;}if(k==='man'){M.spel=false;M.nod=0;M.mal=0;}if(k==='manad'){M.spel=!M.spel;M.mal=null;}
  if(k==='prova')prova();if(k==='nasta')nastaUpp();if(k==='hoppa'){U.ko.push(U.u);nastaUpp();}if(k==='omupp')borjaUpp();
  if(k==='tips'){U.ratt=false;U.svar=U.u.tips;text();el.p.className='tips';matt();}
  if(lage!=='uppdrag')text();reglage();}
function setLage(l){lage=l;stoppa();D.fri=false;D.prick=null;D.az=0;D.el=50;U=null;if(l==='uppdrag')borjaUpp();else{A.lut=LUT;text();knappar();}}
function flikar(){el.fon.classList.toggle('flikar',id==='arstid');rot.querySelectorAll('[data-flik]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.flik===A.flik));}
function andra(e){const t=e.target;if(t.dataset.r){const v=+t.value,k=t.dataset.r;stoppa();if(k==='kl')D.kl=v>=24?23.99:v;if(k==='doy')A.doy=v;if(k==='lut'){A.lut=Math.abs(v-LUT)<1.2?LUT:v;A.lutMal=null;A.rort=true;}if(k==='nod')M.nod=v*DEG;}
  if(t.dataset.val==='datum'){D.doy=+t.value;}
  if(t===el.stad){stad=CITIES.find(c=>c.n===t.value);if(lage==='uppdrag'&&U.u&&!U.slut){stad=U.u.c!=null?CITIES[U.u.c]:S();}}
  nollaSvar();if(lage!=='uppdrag')text();reglage();}
/* när eleven ändrar något efter ett fel svar försvinner förklaringen */
function nollaSvar(){if(lage==='uppdrag'&&U.svar&&!U.klar){U.svar='';text();matt();}}

/* ---------- Fönstret: himlen hemma ---------- */
const HF=[[-18,'#04071a','#0b1230'],[-9,'#0a1236','#243061'],[-4,'#1c2a63','#c0607a'],[0,'#3f5fa8','#ff9a5a'],[5,'#4d86d8','#ffcf96'],[14,'#2f7fe6','#a8d6ff'],[60,'#1f6fe0','#9fd2ff']];
function himmelFarg(a){let i=0;while(i<HF.length-2&&a>HF[i+1][0])i++;const k=kl((a-HF[i][0])/(HF[i+1][0]-HF[i][0]),0,1);return[mix(HF[i][1],HF[i+1][1],k),mix(HF[i][2],HF[i+1][2],k)];}
const hx=s=>s; // färgerna från mix är redan rgb()
function duk(){const c=el.fcv,d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return[x,w,h];}
function himlen(doy,soltid,lut,banor){const[x,W,H]=duk(),hy=H*.76,s=sunPos(stad,doy,soltid,lut),max=lut>34?92:62,ay=a=>hy-a/max*(hy-12),ax=z=>z/360*W,[f1,f2]=himmelFarg(s.alt),ljus=kl((s.alt+7)/14,0,1);
  const g=x.createLinearGradient(0,0,0,hy);g.addColorStop(0,hx(f1));g.addColorStop(1,hx(f2));x.fillStyle=g;x.fillRect(0,0,W,H);
  const st=kl((-s.alt-3)/9,0,1);if(st>0)for(let i=0;i<110;i++){const a=(i*7919%997)/997,b=(i*104729%991)/991,r=.5+((i*31)%10)/11;x.fillStyle=`rgba(255,255,255,${st*(.35+r*.4)})`;x.beginPath();x.arc(((a+soltid*.008)%1)*W,b*hy*.94,r*.8,0,7);x.fill();}
  const bana=(dd,fa,w,da)=>{x.save();x.strokeStyle=fa;x.lineWidth=w;x.lineCap='round';x.setLineDash(da);x.beginPath();let lx=null;for(let i=0;i<=288;i++){const p=sunPos(stad,dd,i/12,lut);if(p.alt<-1){lx=null;continue;}const px=ax(p.az);if(lx!=null&&Math.abs(px-lx)<W/2)x.lineTo(px,ay(p.alt));else x.moveTo(px,ay(p.alt));lx=px;}x.stroke();x.restore();};
  if(banor){bana(172,'rgba(255,225,120,.75)',1.5,[4,5]);bana(355,'rgba(215,230,255,.8)',1.5,[4,5]);}bana(doy,'rgba(255,255,255,.75)',2,[.1,6]);
  if(s.alt>-14){const px=ax(s.az),py=ay(s.alt),r=H*.05,R=H*(s.alt<8?.85:.45),gg=x.createRadialGradient(px,py,0,px,py,R),low=kl(1-s.alt/12,0,1);gg.addColorStop(0,`rgba(255,${Math.round(236-60*low)},${Math.round(170-90*low)},${.85*kl((s.alt+14)/14,0,1)})`);gg.addColorStop(.3,`rgba(255,${Math.round(205-60*low)},${Math.round(120-60*low)},${.3*kl((s.alt+14)/14,0,1)})`);gg.addColorStop(1,'rgba(255,170,80,0)');x.fillStyle=gg;x.fillRect(0,0,W,hy);if(s.alt>-1){x.fillStyle=low>.4?'#ffe2a0':'#fff6d8';x.beginPath();x.arc(px,py,r,0,7);x.fill();}}
  /* landskapet: berg, skog och mark. Snö på vintern när jorden lutar som vanligt */
  const m=dateOf(Math.round(doy)).m,sno=lut>12&&(stad.lat>65?(m<=3||m>=9):stad.lat>57?(m<=1||m===11):(m<=1)),L=.10+.9*ljus,far=(r,g2,b)=>`rgb(${Math.round(r*L)},${Math.round(g2*L)},${Math.round(b*L+14*(1-ljus))})`;
  const kulle=(bas,am,fr,fa)=>{x.fillStyle=fa;x.beginPath();x.moveTo(0,H);for(let i=0;i<=60;i++){const u=i/60;x.lineTo(u*W,hy+bas-am*(Math.sin(u*fr+1)*.5+Math.sin(u*fr*2.3+4)*.3+.5));}x.lineTo(W,H);x.fill();};
  const hog=stad.lat>65?H*.13:stad.lat>57?H*.05:H*.025;kulle(2,hog,7,sno?far(190,205,228):far(94,128,150));
  x.fillStyle=far(28,62,52);x.beginPath();x.moveTo(0,H);for(let i=0;i<=W/5;i++){const u=i*5,h=H*(.028+.035*(((i*37)%11)/11));x.lineTo(u,hy+3);x.lineTo(u+2.5,hy+3-h);}x.lineTo(W,hy+4);x.lineTo(W,H);x.fill();
  kulle(H*.045,H*.02,9,sno?far(222,231,244):m>=8&&m<=10?far(150,128,66):far(84,142,78));
  x.font=`700 ${Math.max(12,H*.075)}px Inter,sans-serif`;x.textAlign='center';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.85)';x.shadowBlur=5;[[90,'Öster'],[180,'Söder'],[270,'Väster']].forEach(([a,t])=>x.fillText(t,ax(a),H-H*.055));
  if(s.alt>-.9&&banor!==0){x.fillText(Math.round(s.alt)+'°',kl(ax(s.az),18,W-18),Math.max(16,ay(s.alt)-H*.085));}x.shadowBlur=0;return s;}
/* dagens längd hemma under hela året */
function langdKurva(){const[x,W,H]=duk(),v=34,h=8,o=10,u=22,X=d=>v+(d-1)/364*(W-v-h),Yy=t=>H-u-t/24*(H-o-u),len=(d,l)=>dayInfo(stad,d,l).len;x.fillStyle='#0b1230';x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,o,0,H-u);g.addColorStop(0,'#17245c');g.addColorStop(1,'#101a44');x.fillStyle=g;x.fillRect(v,o,W-v-h,H-o-u);
  x.beginPath();x.moveTo(X(1),Yy(0));for(let d=1;d<=365;d+=2)x.lineTo(X(d),Yy(len(d,A.lut)));x.lineTo(X(365),Yy(0));x.closePath();const s=x.createLinearGradient(0,o,0,H-u);s.addColorStop(0,'#ffd24d');s.addColorStop(1,'#ff9b3d');x.fillStyle=s;x.fill();
  x.font='600 12px Inter,sans-serif';x.textAlign='right';x.textBaseline='middle';[0,6,12,18,24].forEach(t=>{x.strokeStyle='rgba(255,255,255,.2)';x.lineWidth=1;x.beginPath();x.moveTo(v,Yy(t));x.lineTo(W-h,Yy(t));x.stroke();x.fillStyle='rgba(255,255,255,.85)';x.fillText(t,v-6,Yy(t));});
  x.textAlign='center';x.textBaseline='alphabetic';'JFMAMJJASOND'.split('').forEach((b,i)=>{x.fillStyle='rgba(255,255,255,.8)';x.fillText(b,X(15+i*30.4),H-6);});
  if(Math.abs(A.lut-LUT)>1){x.setLineDash([5,4]);x.strokeStyle='#fff';x.lineWidth=1.6;x.beginPath();for(let d=1;d<=365;d+=2){const p=[X(d),Yy(len(d,LUT))];d===1?x.moveTo(...p):x.lineTo(...p);}x.stroke();x.setLineDash([]);}
  const d=A.doy,l=len(d,A.lut),px=X(d),py=Yy(l);x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(px,o);x.lineTo(px,H-u);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(px,py,6,0,7);x.fill();x.fillStyle='#ff3b30';x.beginPath();x.arc(px,py,3.5,0,7);x.fill();
  const t=Math.round(l)+' tim';x.font='700 14px Inter,sans-serif';const tw=x.measureText(t).width+14,tx=kl(px+(px>W*.6?-tw-10:10),v,W-h-tw),ty=kl(py-13,o+2,H-u-28);x.fillStyle='rgba(8,12,34,.92)';x.beginPath();x.roundRect?x.roundRect(tx,ty,tw,26,8):x.rect(tx,ty,tw,26);x.fill();x.fillStyle='#fff';x.fillText(t,tx+tw/2,ty+18);}
/* solen och månen sedda från jorden */
let mbild=null;
function manHimmel(){const[x,W,H]=duk(),s=skugga(),cx=W/2,cy=H*.5,r=H*.27;if(!mbild){mbild=new Image();mbild.src=api.IMG+'2k_moon.jpg';}
  const stj=(k)=>{for(let i=0;i<90;i++){const a=(i*7919%997)/997,b=(i*104729%991)/991;x.fillStyle=`rgba(255,255,255,${k*(.3+((i*31)%10)/14)})`;x.beginPath();x.arc(a*W,b*H,.5+((i*17)%10)/14,0,7);x.fill();}};
  if(s.typ==='sol'){const off=Math.max(0,s.d-.075)/.425*2.03,tack=kl(1-off/2.03,0,1),m=tack>.985?1:Math.pow(tack,5)*.75,sida=-(s.p.z||1e-6)/s.d,uppat=-s.p.y/s.d;
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,mix('#2f7fe6','#050817',m));g.addColorStop(1,mix('#a8d6ff','#2b2348',m));x.fillStyle=g;x.fillRect(0,0,W,H);if(m>.5)stj((m-.5)*2);
    if(m===1){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<72;i++){const a=i/72*6.283,l=r*(1.5+.75*Math.abs(Math.sin(i*2.7)*Math.cos(i*1.3))),gr=x.createRadialGradient(cx,cy,r*.95,cx,cy,l);gr.addColorStop(0,'rgba(235,240,255,.17)');gr.addColorStop(1,'rgba(180,200,255,0)');x.fillStyle=gr;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,l,a-.09,a+.09);x.fill();}const gl=x.createRadialGradient(cx,cy,r*.98,cx,cy,r*1.25);gl.addColorStop(0,'rgba(255,255,255,.95)');gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.beginPath();x.arc(cx,cy,r*1.25,0,7);x.fill();x.restore();}
    else{const gl=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*2);gl.addColorStop(0,'rgba(255,240,190,.85)');gl.addColorStop(1,'rgba(255,230,160,0)');x.fillStyle=gl;x.beginPath();x.arc(cx,cy,r*2,0,7);x.fill();x.fillStyle='#fff2b8';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
    x.fillStyle=mix('#6fa5e4','#06070f',Math.max(m,.25+tack*.75));if(m<1){x.save();x.beginPath();x.arc(cx,cy,r+.5,0,7);x.clip();}x.beginPath();x.arc(cx+sida*off*r,cy+uppat*off*r,r*1.015,0,7);x.fill();if(m<1)x.restore();return;}
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04071a');g.addColorStop(1,'#141c42');x.fillStyle=g;x.fillRect(0,0,W,H);stj(.9);
  const skiva=()=>{if(mbild.complete&&mbild.naturalWidth){x.drawImage(mbild,mbild.naturalWidth*.25,0,mbild.naturalWidth*.5,mbild.naturalHeight,cx-r,cy-r,2*r,2*r);}else{x.fillStyle='#d8d8d8';x.fillRect(cx-r,cy-r,2*r,2*r);}};
  const gl=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.7),rod=s.typ==='man'&&s.hel;gl.addColorStop(0,rod?'rgba(255,90,40,.22)':'rgba(220,230,255,.22)');gl.addColorStop(1,'rgba(220,230,255,0)');x.fillStyle=gl;x.fillRect(0,0,W,H);
  x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();skiva();
  if(s.typ==='man'){const q=r/.27,sx=cx+(s.p.z)*q*1,sy=cy+s.p.y*q,kr=.74*q; // jordens skugga i samma skala som månen
    x.globalCompositeOperation='multiply';const pe=x.createRadialGradient(sx,sy,kr*.96,sx,sy,1.25*q);pe.addColorStop(0,'rgba(95,80,90,1)');pe.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=pe;x.fillRect(cx-r,cy-r,2*r,2*r);const ka=x.createRadialGradient(sx,sy,0,sx,sy,kr);ka.addColorStop(0,'rgba(196,62,26,1)');ka.addColorStop(.7,'rgba(230,92,44,1)');ka.addColorStop(.97,'rgba(255,150,96,1)');ka.addColorStop(1,'rgba(255,150,96,0)');x.fillStyle=ka;x.beginPath();x.arc(sx,sy,kr,0,7);x.fill();x.globalCompositeOperation='source-over';}
  else{const a=alder(),c=Math.cos(a*2*Math.PI),h=a<.5; // skuggad del: vänster på väg mot fullmåne, höger efter
    x.fillStyle='rgba(6,9,26,.94)';x.beginPath();x.arc(cx,cy,r+1,-Math.PI/2,Math.PI/2,h);x.ellipse(cx,cy,(r+1)*Math.abs(c),r+1,0,Math.PI/2,-Math.PI/2,h?c>0:c<0);x.fill();}
  x.restore();}
function fonster(){const al=id==='arstid'?(d=>`${dateTxt(Math.round(A.doy))}: ${d.mid?'solen är uppe hela dygnet':d.polar?'solen går inte upp':'solen är uppe i '+durTxt(d.len)} i ${stad.n}`)(dayInfo(stad,Math.round(A.doy),A.lut)):el.cap.textContent;if(el.fcv.getAttribute('aria-label')!==al)el.fcv.setAttribute('aria-label',al);if(id==='dag'){himlen(D.doy,solD(),LUT,0);el.cap.textContent=`Himlen i ${stad.n}${lage==='uppdrag'?'':` kl ${hhmm(D.kl)}`}`;}
  else if(id==='arstid'){if(A.flik==='langd'){langdKurva();el.cap.textContent=`Så länge är solen uppe i ${stad.n}`;}else{himlen(Math.round(A.doy),12,A.lut,1);el.cap.textContent=`Solens väg i ${stad.n} den ${dateTxt(Math.round(A.doy))}`;}}
  else{manHimmel();const s=skugga();el.cap.textContent=s.typ==='sol'?'Så ser solen ut från jorden':'Så ser månen ut från jorden';}}

/* ---------- Namn i bilden ---------- */
function namn(k,p,t,o={}){let e=etik[k];if(!p){if(e)e.hidden=true;return null;}if(!e){e=etik[k]=document.createElement('span');e.className='o-namn '+(o.c||'');el.namn.appendChild(e);}e.hidden=false;if(e.textContent!==t)e.textContent=t;const w=e.offsetWidth/2+6,x=kl(p.x+(o.dx||0),yta.x+w,Math.max(yta.x+w,yta.x+yta.w-w)),y=p.y+(o.dy||0);e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;return{x,y,w,e};}
function namnen(){if(id==='dag'){const pv=G.varld(G.D.j.pin.children[1]);namn('stad',G.synlig(pv,new G.THREE.Vector3())?G.pa(pv):null,stad.n,{dy:-20,c:'rod'});
    const o=lage==='uppdrag'&&U.u&&U.u.par?VARLD.find(v=>v.n===U.u.par):null,prick=D.prick;let q=null,t='';
    if(prick){q=G.platsVarld(prick.lokal);t=prick.kort;}else if(o){const a=o.lat*DEG,b=o.lon*DEG;q=G.platsVarld(new G.THREE.Vector3(Math.cos(b)*Math.cos(a),Math.sin(a),-Math.sin(b)*Math.cos(a)));t=o.n;}
    const syn=q&&G.synlig(q,new G.THREE.Vector3()),p=syn?G.pa(q):null;el.prick.hidden=!p;if(p)el.prick.style.transform=`translate(${p.x}px,${p.y}px)`;namn('par',p,t,{dy:-22,c:'gul'});
    const np=G.pa(G.varld(G.D.j.topp)),sp=G.pa(pv);namn('nord',Math.abs(np.x-sp.x)<85&&Math.abs(np.y-10-(sp.y-20))<26?null:np,'Nordpolen',{dy:-10,c:'liten'});}
  else if(id==='arstid'){const k=G.pa(G.varld(G.A.j.topp)),v=(d)=>{const a=G.A.psi(d);return G.pa(new G.THREE.Vector3(Math.cos(a)*6.6,0,-Math.sin(a)*6.6));},vis=A.nara<.4,jp=G.pa(G.A.j.g.position);
    if(k)k.y=Math.max(k.y,el.fon.offsetParent&&smal?el.fon.offsetTop+el.fon.offsetHeight+42:0);
    const ax=namn('axel',last()||(A.rort&&!vis)?null:k,A.rort?'Jordaxeln':'Dra här och luta jorden',{dy:-24,c:'gul'});
    [['var','Vår',126],['som','Sommar',219],['host','Höst',310],['vin','Vinter',400]].forEach(([i,t,d])=>{if(!vis){namn(i,null);return;}const p=v(d),r=namn(i,p,t,{dy:p.y>yta.y+yta.h/2?20:-18,c:'ars '+i});if(r){const nara=(ax&&Math.abs(r.x-ax.x)<r.w+ax.w&&Math.abs(r.y-ax.y)<26)||Math.hypot(p.x-jp.x,p.y-jp.y)<yta.pxJ*1.35;r.e.style.opacity=nara?0:1;}});}
  else{const p=G.pa(G.F.m.position),j=G.pa(new G.THREE.Vector3(0,-1.15,0));namn('mane',p,'Månen',{dy:-Math.max(20,yta.pxM+15)});namn('jorden',j,'Jorden',{dy:12});namn('ks',G.pa(new G.THREE.Vector3(3,-1.05,0)),'Jordens skugga',{dy:4,c:'liten'});}}

/* ---------- Varvet ---------- */
function varv(n){if(!oppen)return;raf=requestAnimationFrame(varv);const dt=Math.min(.05,(n-sist)/1000||0);sist=n;if(!lugn)tid+=dt;let byt=false;
  if(ytaMal){const k=1-Math.exp(-dt*9);['x','y','w','h'].forEach(q=>yta[q]+=(ytaMal[q]-yta[q])*k);}
  if(id==='dag'&&D.spel>0){const s=Math.min(D.spel,dt*2.4);D.kl=(D.kl+s)%24;D.spel-=s;if(D.spel<.001)D.spel=0;byt=true;}
  if(id==='arstid'){if(A.spel){A.doy+=dt*16;if(A.doy>365.5)A.doy-=365;byt=true;}if(A.lutMal!=null){A.lut+=(A.lutMal-A.lut)*Math.min(1,dt*6);if(Math.abs(A.lut-A.lutMal)<.3){A.lut=A.lutMal;A.lutMal=null;}byt=true;}A.nara+=(A.naraMal-A.nara)*(lugn?1:Math.min(1,dt*3.2));if(!lugn)A.h=(A.h+dt*1.6)%24;}
  if(id==='morker'){if(M.spel){M.a+=dt*.55;byt=true;}if(M.mal!=null){let d=((M.mal-M.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;M.a+=d*(lugn?1:Math.min(1,dt*3));if(Math.abs(d)<.002){M.a=M.mal;M.mal=null;}byt=true;}}
  if(byt&&n-txtT>120){txtT=n;if(lage!=='uppdrag')text();reglage();}
  if(G){const px=innerHeight;if(id==='dag')G.dag({doy:D.doy,lut:LUT,h:solD(),stad,az:D.az,el:D.el},yta,tid);else if(id==='arstid')G.ars({doy:A.doy,lut:A.lut,h:A.h,stad,nara:A.nara,smal,las:last(),puls:A.rort||lugn?1:1+.18*Math.sin(tid*4)},yta,tid);else G.morker({a:M.a,nod:M.nod,luta:M.luta,stad:{lat:12,lon:12}},yta,tid);
    const hj=(p,r)=>{const a=G.pa(p),u=new G.THREE.Vector3(0,1,0).applyQuaternion(G.kam.quaternion);return Math.abs(G.pa(p.clone().addScaledVector(u,r)).y-a.y);};
    if(id==='arstid')yta.pxJ=hj(G.A.j.g.position,1.55*G.A.sk);if(id==='morker')yta.pxM=hj(G.F.m.position,.27);if(id==='dag')yta.pxJ=hj(new G.THREE.Vector3(),1);namnen();}
  fonster();}

/* ---------- Fingret ---------- */
function peka(){let p=null;
  ram.addEventListener('pointerdown',e=>{if(!G||p)return;p={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,vad:'',rort:false};drar=true;ytaMal=ytaMal&&{...yta};try{ram.setPointerCapture(e.pointerId);}catch(_){}
    if(id==='dag')p.vad='snurr';
    if(id==='arstid'){const k=G.pa(G.varld(G.A.j.topp)),j=G.pa(G.A.j.g.position),las=lage==='uppdrag'&&U.u&&U.u.las;const dk=Math.hypot(k.x-p.x,k.y-p.y),dj=Math.hypot(j.x-p.x,j.y-p.y);if(!las&&dk<34&&dk<=dj)p.vad='axel';else if(A.nara>.5)p.vad='nara';else{const g=G.golv(p.x,p.y),r=g?Math.hypot(g.x,g.z):0;p.vad=dj<Math.max(44,yta.pxJ*1.25)||(r>4.8&&r<8.6)?'bana':'';}}
    if(id==='morker'){const m=G.pa(G.F.m.position),g=G.golv(p.x,p.y),r=g?Math.hypot(g.x,g.z):0;if(Math.hypot(m.x-p.x,m.y-p.y)<46||(r>3.1&&r<5.4))p.vad='mane';}
    if(p.vad&&p.vad!=='snurr')stoppa();});
  ram.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!p.rort&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<6)return;if(!p.rort){p.rort=true;if(p.vad)nollaSvar();}p.x=e.clientX;p.y=e.clientY;
    if(U&&U.klar&&!U.u.tryck)return;
    if(p.vad==='snurr'){if(D.fri){D.az-=dx/(yta.pxJ||200)*62;D.el=kl(D.el+dy*.25,-60,78);}else{stoppa();D.kl=((D.kl+dx/(yta.pxJ||200)*6)%24+24)%24;D.el=kl(D.el+dy*.18,32,76);}}
    if(p.vad==='nara'){A.doy=(A.doy+dx*.35-1+365)%365+1;}
    if(p.vad==='bana'){const g=G.golv(p.x,p.y);if(g){A.doy=((172+Math.atan2(-g.z,g.x)/(2*Math.PI)*365.25-1)%365+365)%365+1;}}
    if(p.vad==='axel'){A.lutMal=null;A.rort=true;const j=G.A.j,l0=A.lut;let b=1e9,bl=l0;for(let l=0;l<=90;l+=.5){const v=new G.THREE.Vector3(-Math.sin(l*DEG),Math.cos(l*DEG),0).multiplyScalar(1.55*1.5*G.A.sk).add(j.g.position),q=G.pa(v),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<b){b=d;bl=l;}}A.lut=Math.abs(bl-LUT)<1.3?LUT:bl<1.5?0:bl;}
    if(p.vad==='mane'){const g=G.golv(p.x,p.y);if(g){let a=Math.atan2(-g.z,g.x);for(const m of[0,Math.PI,-Math.PI])if(Math.abs(a-m)<1.7*DEG)a=m;M.a=a;}}
    if(lage!=='uppdrag')text();reglage();});
  const slut=e=>{if(!p||e.pointerId!==p.id)return;const q=p;p=null;drar=false;matt();if(e.type!=='pointerup'||q.rort||id!=='dag')return;const t=G.trycktJord(e.clientX,e.clientY);if(!t){D.prick=null;return;}
    const n=VARLD.concat(CITIES.map(c=>({...c,z:'Europe/Stockholm'}))).map(o=>({o,v:vinkel(o,t)})).sort((a,b)=>a.v-b.v)[0],l=t.sol>.1?'dag':t.sol<-.1?'natt':'gryning eller skymning';if(n.v<14){t.kort=`${n.o.n} kl ${lokalTid(n.o,D.doy,D.kl)}`;t.namn=`Du tryckte nära ${n.o.n}.`;}else{t.kort=t.sol>.1?'Dag här':t.sol<-.1?'Natt här':'På gränsen';t.namn='';}
    D.prick=t;D.spel=0;if(lage==='uppdrag'&&U.u&&U.u.tryck&&!U.klar)prova(t);};
  ram.addEventListener('pointerup',slut);ram.addEventListener('pointercancel',slut);}
function matt(){if(!oppen)return;const W=rot.clientWidth,H=rot.clientHeight,st=W<=900&&H>W;smal=st;rot.style.setProperty('--ner',el.ner.offsetHeight+'px');if(G)G.storlek(W,H,Math.min(W*H>9e5?1.5:2,devicePixelRatio||1));
  const f=el.fon.getBoundingClientRect(),t=el.text.getBoundingClientRect(),n=el.ner.getBoundingClientRect(),o=el.topp.getBoundingClientRect(),y=st?{x:0,y:f.bottom,w:W,h:Math.max(120,t.top-f.bottom)}:{x:0,y:o.bottom,w:Math.max(200,f.left),h:Math.max(120,n.top-o.bottom)};
  if(id==='arstid'){const l=Math.max(0,Math.min(24,y.h-132));y.y+=l;y.h-=l;} /* plats för lappen vid jordaxeln */
  if(drar)return; /* bilden får inte flytta sig under fingret */if(!ytaMal||lugn)Object.assign(yta,y);ytaMal=y;}
function tangent(e){if(oppen&&e.key==='Escape'){e.preventDefault();api.stang();}}

export async function oppna(vad,a){api=a;id=vad;const ny=!rot;
  if(ny){rot=document.createElement('div');rot.id='jorden3';rot.innerHTML=`<div class="o-ram"><canvas class="o-gl"></canvas><div class="o-namnen" aria-hidden="true"></div><i class="o-prick" hidden></i></div>
   <div class="o-topp"><button class="o-till" data-stang aria-label="Tillbaka till Rymdlabbet">←</button><h2></h2><div class="o-lagen" role="group" aria-label="Välj vad du vill göra"><button data-l="utforska">Utforska</button><button data-l="uppdrag">Uppdrag</button></div></div>
   <div class="o-sida"><div class="o-fon"><canvas role="img"></canvas><div class="o-cap"><span></span><select aria-label="Var bor du?">${CITIES.map(c=>`<option>${c.n}</option>`).join('')}</select></div><div class="o-flik" role="group" aria-label="Vad ska fönstret visa?"><button data-flik="langd">Dagens längd</button><button data-flik="himmel">Solen på himlen</button></div></div>
   <div class="o-text" aria-live="polite"><button class="o-hog" data-tala aria-label="Läs upp">🔊</button><small></small><h3></h3><p></p></div></div><div class="o-ner"></div>`;}
  a.rot.appendChild(rot);if(a.rot.parentElement!==document.body)document.body.appendChild(a.rot);
  if(ny){ram=$('.o-ram');cv=$('.o-gl');el={namn:$('.o-namnen'),prick:$('.o-prick'),topp:$('.o-topp'),t:$('.o-topp h2'),lagen:[...rot.querySelectorAll('.o-lagen button')],fon:$('.o-fon'),fcv:$('.o-fon canvas'),cap:$('.o-cap span'),stad:$('.o-cap select'),text:$('.o-text'),nr:$('.o-text small'),h:$('.o-text h3'),p:$('.o-text p'),ner:$('.o-ner')};
    rot.addEventListener('click',klick);rot.addEventListener('input',andra);peka();addEventListener('keydown',tangent);addEventListener('resize',matt);if(window.ResizeObserver)new ResizeObserver(()=>matt()).observe(el.text);
    try{const m=await import('./jorden3d.js?v=1');G=m.init(cv,a.IMG);}catch(e){console.warn('3D gick inte att starta',e);cv.remove();G=null;const f=document.createElement('p');f.className='o-fel';f.textContent='Den här datorn kan inte visa 3D. Prova en annan webbläsare.';ram.appendChild(f);}}
  if(a.rot.hidden)return;oppen=true;Object.values(etik).forEach(e=>e.hidden=true);el.prick.hidden=true;rot.dataset.ov=id;el.t.textContent=TITEL[id];el.stad.hidden=id==='morker';document.documentElement.style.overflow='hidden';ytaMal=null;flikar();if(id==='dag'){const d=new Date();D.doy=doyOf(d);D.kl=d.getHours()+d.getMinutes()/60;}
  if(id==='arstid'){A.nara=A.naraMal=0;}setLage('utforska');cancelAnimationFrame(raf);sist=performance.now();raf=requestAnimationFrame(varv);}
export function stang(){if(!oppen)return;oppen=false;stoppa();cancelAnimationFrame(raf);document.documentElement.style.overflow='';}
export const test={D,A,M,skugga,alder,matt,knappar,text,get G(){return G},get U(){return U},get yta(){return yta},get lage(){return lage},get id(){return id},get stad(){return stad},set stad(n){stad=CITIES.find(c=>c.n===n);}};
