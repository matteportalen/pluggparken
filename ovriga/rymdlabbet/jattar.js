/* Jättarna i rymden: logiken. Fyra lägen: resan, gissa storleken, byt ut solen och jämför två.
   Grafiken ritas av jattar3d.js, namn och ringar ovanpå på en vanlig duk. Allt i en bild har samma skala.
   Storlek = radie i solradier. Svarta hål: händelsehorisonten. Banor: banans radie. l = ljudfilens nummer.
   Källor till storlekarna: docs/so-och-rymd.md */
export const GI=[
 {n:'Jorden',l:0,r:.00917,typ:'planet',p:'jorden',fb:'ett pepparkorn, 2 mm',typn:'Planet',avst:'Här bor vi',temp:'15 °C i snitt',tal:'Solen är 109 gånger bredare',t:'Vårt hem. Mot allt som kommer nu är jorden en liten prick.'},
 {n:'Jupiter',l:1,r:.1005,typ:'planet',p:'jupiter',fb:'en vindruva, 2 cm',typn:'Gasjätte',avst:'43 ljusminuter',temp:'−110 °C i molnen',tal:'11 gånger så bred som jorden',t:'Solsystemets största planet. Mer än tusen jordklot får plats inuti.'},
 {n:'Solen',l:2,r:1,typ:'star',col:[1,.66,.2],cell:7,fb:'en fotboll, 22 cm',typn:'Gul dvärgstjärna',avst:'8 ljusminuter',temp:'5 500 °C',tal:'109 gånger så bred som jorden',t:'En ganska vanlig stjärna. Den ser stor ut för att den är så nära.'},
 {n:'Sirius',l:3,r:1.71,typ:'star',col:[.62,.77,1],cell:7,mjuk:.55,fb:'en badboll, 38 cm',typn:'Vit stjärna',avst:'8,6 ljusår',temp:'9 700 °C',t:'Den stjärna som lyser starkast på natthimlen.'},
 {n:'Sagittarius A*',l:4,r:17,typ:'bh',vrid:-.16,kvasar:.1,ton:[1,.9,.8],fb:'ett rum, 4 meter',typn:'Svart hål i Vintergatan',avst:'26 000 ljusår',temp:'4 miljoner solar',t:'Det svarta hålet mitt i vår egen galax.'},
 {n:'Arcturus',l:5,r:25.4,typ:'star',col:[1,.5,.17],cell:4.6,fb:'en giraff, 5,6 meter',typn:'Orange jättestjärna',avst:'37 ljusår',temp:'4 000 °C',t:'En gammal stjärna som har svällt. Den syns högt på himlen på våren.'},
 {n:'Polstjärnan',l:6,r:46,typ:'star',col:[1,.82,.5],cell:5,mjuk:.2,fb:'ett trevåningshus, 10 meter',typn:'Gul superjätte',avst:'450 ljusår',temp:'6 000 °C',t:'Står nästan rakt över nordpolen och har visat sjöfarare vägen norrut.'},
 {n:'Rigel',l:7,r:78.9,typ:'star',col:[.47,.66,1],cell:6,mjuk:.45,sken:1.2,fb:'ett höghus med sex våningar, 17 meter',typn:'Blå superjätte',avst:'860 ljusår',temp:'12 000 °C',t:'Orions fot. Blå stjärnor är de hetaste.'},
 {n:'Jordens bana',l:8,r:215,typ:'bana',pl:'Jorden',pc:'#6fb1ff',fb:'en ring, 47 meter bred',typn:'Jordens väg runt solen',t:'Så här stort är jordens varv runt solen. Ett varv tar ett år.'},
 {n:'Betelgeuse',l:9,r:764,typ:'star',col:[1,.31,.09],cell:2,fb:'ett höghus med 50 våningar, 170 meter',typn:'Röd superjätte',avst:'550 ljusår',temp:'3 300 °C',t:'Orions axel. En dag kommer den att explodera som en supernova.'},
 {n:'UY Scuti',l:12,r:909,typ:'star',col:[1,.36,.13],cell:2.3,fb:'ett höghus med 60 våningar, 200 meter',typn:'Röd superjätte',avst:'5 900 ljusår',temp:'3 400 °C',t:'Räknades länge som störst av alla. Nya mätningar visar att den är nästan hälften så bred som man trodde.'},
 {n:'Jupiters bana',l:10,r:1118,typ:'bana',pl:'Jupiter',pc:'#e0b483',fb:'en ring, 250 meter bred',typn:'Jupiters väg runt solen',t:'Jupiters varv runt solen. Ett varv tar tolv år.'},
 {n:'VY Canis Majoris',l:11,r:1420,typ:'star',col:[1,.25,.07],cell:1.8,sken:1.3,fb:'nästan som Eiffeltornet, 310 meter',typn:'Röd hyperjätte',avst:'3 800 ljusår',temp:'3 500 °C',t:'En av de största stjärnorna. Den kastar ut stora moln av gas.'},
 {n:'Stephenson 2-18',l:13,r:1840,typ:'star',col:[1,.2,.05],cell:1.6,fb:'högre än Eiffeltornet, 400 meter',typn:'Röd superjätte',avst:'19 000 ljusår',temp:'3 200 °C',t:'Kanske den största stjärna vi känner till. Den är så långt bort att mätningen är osäker.'},
 {n:'Neptunus bana',l:14,r:6450,typ:'bana',pl:'Neptunus',pc:'#5f8cff',fb:'en ring, 1,4 km bred',typn:'Neptunus väg runt solen',t:'Alla åtta planeterna ryms innanför den här ringen.'},
 {n:'M87*',l:15,r:27500,typ:'bh',vrid:.3,strale:1,kvasar:.35,fb:'en liten stad, 6 km',typn:'Svart hål i galaxen M87',avst:'55 miljoner ljusår',temp:'6,5 miljarder solar',t:'Det första svarta hål som någon har tagit en bild av, år 2019. Det skjuter ut en stråle av gas.'},
 {n:'TON 618',l:16,r:172000,typ:'bh',vrid:-.1,kvasar:1,ton:[1.1,1.02,1],fb:'nästan ett maratonlopp, 38 km',typn:'Ett av de största svarta hålen',avst:'10 miljarder ljusår',temp:'40 miljarder solar',t:'Gasen runt det lyser starkare än en hel galax.'}];
const PLAN=[['Merkurius',83.2,'#b9aa9a'],['Venus',155.5,'#e9c98a'],['Jorden',215,'#6fb1ff'],['Mars',327.6,'#e0764a'],['Jupiter',1118,'#e0b483'],['Saturnus',2055,'#ecd9a4'],['Uranus',4130,'#9fe3e8'],['Neptunus',6450,'#5f8cff']];
const N=GI.length,SOL=2,IX=n=>GI.findIndex(o=>o.n===n),kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mjuk=x=>x*x*(3-2*x);
const fmt=(x,d=0)=>x.toLocaleString('sv-SE',{maximumFractionDigits:d});
const nm=o=>o.n==='Solen'?'solen':o.n==='Jorden'?'jorden':o.n==='Jordens bana'?'jordens bana':o.n;
const ord=x=>{for(const[v,s]of[[1e15,' biljarder'],[1e12,' biljoner'],[1e9,' miljarder'],[1e6,' miljoner']])if(x>=v)return fmt(x/v,x/v<10?1:0)+s;const k=x<10?1:x<1000?0:null;return k!=null?fmt(x,k):fmt(+x.toPrecision(2));};
const brett=x=>fmt(x>=1000?+x.toPrecision(3):x,x<10?1:0);
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' och '+a[a.length-1];
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)');

/* på rad, med ett mellanrum som växer med storleken. W = hur "långt" det är dit: lika mycket för varje fördubbling */
const POS=[],WG=[];{let x=0,w=0;GI.forEach((o,i)=>{x+=(i?o.r*.3:0)+o.r;POS.push(x);x+=o.r;if(i)w+=.7+Math.abs(Math.log2(o.r/GI[i-1].r));WG.push(w);});}
const uW=u=>{const i=Math.min(N-2,Math.floor(u));return WG[i]+(WG[i+1]-WG[i])*(u-i);},Wu=w=>{let i=0;while(i<N-2&&WG[i+1]<w)i++;return i+kl((w-WG[i])/(WG[i+1]-WG[i]));};

let rot=null,G=null,ram,cv,c2,glcv,el={},api={},oppen=false,raf=0,lage='resa',yta={},fakta=false;
let u=0,flyg=null,tur=null,ljud=null,lid=0,vald=0;            // resan
let gi=null,by=null,ja=null;                                 // gissa, byt, jämför
const $=s=>rot.querySelector(s);

/* ---------- rösten ---------- */
const FARTER=[1,1.25,1.5,2],fart=()=>{try{const v=+localStorage.getItem('pluggparken-resa-fart');if(FARTER.includes(v))return v;}catch(e){}return 1;};
function tyst(){lid++;if(ljud){ljud.onended=ljud.onerror=null;ljud.pause();ljud=null;}if('speechSynthesis'in window)speechSynthesis.cancel();}
function rost(nr,medTur,klar){tyst();const id=++lid;let slut=false;const fin=()=>{if(slut||id!==lid)return;slut=true;ljud=null;if(klar)klar();};
  if(!(window.Ljud&&Ljud.on)){if(!medTur)return;let kvar=6500/fart(),f=performance.now();const tk=()=>{if(id!==lid)return;const n=performance.now();if(!(tur&&tur.paus))kvar-=n-f;f=n;kvar>0?setTimeout(tk,120):fin();};tk();return;}
  const a=new Audio('../../ljud/jattar/s'+nr+'-1.mp3?v=5');a._tur=medTur;a.playbackRate=fart();a.preservesPitch=true;ljud=a;a.onended=fin;a.onerror=()=>setTimeout(fin,4000);a.play().catch(()=>setTimeout(fin,4000));}
const pip=k=>{try{window.Ljud&&Ljud[k]&&Ljud[k]();}catch(e){}};

/* ---------- resan ---------- */
function flygTill(k,lugnt){const a=uW(u),b=WG[k],d=Math.abs(b-a);if(d<.001){flyg=null;u=k;return;}
  flyg={a,b,t0:performance.now(),d:REDUCE.matches?1:Math.min(lugnt?14000:7000,(900+d*(lugnt?1050:430))/(lugnt?fart():1)),k};}
function pausaTur(){if(tur&&!tur.paus){tur.paus=true;tur.steg=null;tyst();}resaKn();}
function turSteg(){if(!tur||tur.paus)return;const k=tur.k;rost(GI[k].l,true,()=>{if(!tur||tur.paus)return;if(k>=N-1){rost(17,true,()=>{tur=null;resaKn();});return;}tur.k=k+1;tur.steg='flyg';flygTill(k+1,true);});tur.steg='prat';}
function turKnapp(){if(!tur){tyst();let k=Math.round(u);if(k>=N-1){k=0;}tur={k,paus:false,steg:'flyg'};if(Math.abs(u-k)>N/2){u=0;flyg=null;}else flygTill(k,true);if(!flyg)turSteg();}
  else if(!tur.paus){tur.paus=true;if(ljud&&ljud._tur)ljud.pause();if(flyg){tur.k=flyg.k;flyg=null;}}
  else{tur.paus=false;if(tur.steg==='prat'){if(ljud)ljud.play();}else{tur.k=Math.round(u);tur.steg='flyg';flygTill(tur.k,true);if(!flyg)turSteg();}}resaKn();}
function gaTill(k){pausaTur();if(tur)tur=null;tyst();flygTill(kl(k,0,N-1));resaKn();}
function resaKn(){if(lage!=='resa'||!el.tur)return;el.tur.textContent=tur?(tur.paus?'▶ Fortsätt resan':'⏸ Pausa resan'):vald>0&&vald<N-1?'▶ Res härifrån':'▶ Res genom jättarna';el.for.disabled=vald<=0;el.nas.disabled=vald>=N-1;}

/* ---------- texterna ---------- */
const talAv=o=>o.tal||(o.typ==='bana'?`${brett(o.r)} gånger så bred som solen`:`${o.n==='Stephenson 2-18'||o.n==='UY Scuti'?'Ungefär ':''}${brett(o.r)} gånger så bred som solen`);
function faktaRader(o){const dK=2*o.r*695700,tid=t=>t<60?fmt(t,t<10?1:0)+' sekunder':t<3600?fmt(t/60)+' minuter':t<86400*2?fmt(t/3600)+' timmar':t<86400*400?fmt(t/86400)+' dygn':fmt(+(t/31557600).toPrecision(2))+' år';
  return[['Typ',o.typn],o.avst&&['Avstånd',o.avst],o.temp&&[o.typ==='bh'?'Väger som':'Temperatur',o.temp],['Ljuset tar tvärs över',tid(dK/299792)],o.typ!=='bana'&&o.typ!=='bh'&&['Flygplan ett varv runt',tid(Math.PI*dK/900*3600)],['Om solen var en fotboll',o.fb]].filter(Boolean);}
function text(h,tal,p,extra=''){el.text.innerHTML=`<h3>${h}</h3>${tal?`<div class="j-tal">${tal}</div>`:''}${p?`<p>${p}</p>`:''}${extra}`;matt();}
function resaText(){const o=GI[vald];
  text(o.n,talAv(o),o.t,`<div class="j-kn topp"><button class="j-hog" data-g="ljud" aria-label="Lyssna">🔊</button><button class="j-hog" data-g="fakta" aria-label="Fakta" aria-expanded="${fakta}">ℹ️</button></div>${vald>SOL+1?`<div class="j-kn"><button data-g="solen">☀️ Zooma ut från solen</button></div>`:''}${fakta?`<dl>${faktaRader(o).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`:''}`);
  el.ner.querySelectorAll('.j-lista button').forEach((b,i)=>{const p=i===vald;b.setAttribute('aria-pressed',p);if(p){const L=b.parentElement;L.scrollTo({left:b.offsetLeft-L.clientWidth/2+b.offsetWidth/2,behavior:REDUCE.matches?'auto':'smooth'});}});resaKn();}

/* ---------- lägena ---------- */
const TIPS={resa:'Resan',gissa:'Gissa',byt:'Byt ut solen',jamfor:'Jämför'};
function setLage(l){tyst();tur=null;flyg=null;lage=l;el.lagen.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));el.ner.className='j-ner '+l;({resa:startResa,gissa:startGissa,byt:startByt,jamfor:startJamfor})[l]();matt();}
function startResa(){el.ner.innerHTML=`<input type="range" min="0" max="${N-1}" step="0.001" aria-label="Zooma från jorden till det största svarta hålet"><div class="j-rad"><button data-r="for" aria-label="Förra">‹</button><button class="vit" data-r="tur"></button><button data-r="nas" aria-label="Nästa">›</button><button data-r="fart" aria-label="Resans fart">${String(fart()).replace('.',',')}×</button></div><div class="j-lista">${GI.map((o,i)=>`<button data-i="${i}">${o.n}</button>`).join('')}</div>`;
  el.slid=el.ner.querySelector('input');['for','tur','nas'].forEach(k=>el[k]=el.ner.querySelector(`[data-r=${k}]`));vald=Math.round(u);el.slid.value=u;
  el.slid.oninput=()=>{if(tur)tur=null;tyst();flyg=null;u=+el.slid.value;resaKn();};resaText();}

const FRAGOR=['Sirius','Rigel','Betelgeuse','Sagittarius A*','Stephenson 2-18','M87*'];
const LED={'Sirius':'Den lyser starkast på hela natthimlen.','Rigel':'En blå superjätte i stjärnbilden Orion.','Betelgeuse':'En röd superjätte i stjärnbilden Orion.','Sagittarius A*':'Ett svart hål som väger lika mycket som 4 miljoner solar.','Stephenson 2-18':'Kanske den största stjärna vi känner till.','M87*':'Ett svart hål som väger lika mycket som 6,5 miljarder solar.'};
const GMAX=17.6;   // reglaget går i fördubblingar: 2^17,6 ≈ 200 000 solar
function startGissa(){gi={nr:0,svar:[],g:0,s:null};gissaNy();}
function gissaNy(){gi.g=0;gi.visa=0;gi.i=IX(FRAGOR[gi.nr]);gi.klar=false;const o=GI[gi.i];
  text(`Hur stor är ${o.n}?`,'',LED[o.n]+' Dra i reglaget tills ringen är så stor som du tror.',`<p class="j-not">Fråga ${gi.nr+1} av ${FRAGOR.length}</p>`);
  el.ner.innerHTML=`<div class="j-tal" style="text-align:center" aria-live="polite"></div><input type="range" min="0" max="${GMAX}" step="0.02" value="0" aria-label="Din gissning"><div class="j-rad"><button class="vit" data-r="visa" disabled>Visa rätt storlek</button></div>`;
  el.slid=el.ner.querySelector('input');el.tal=el.ner.querySelector('.j-tal');el.visa=el.ner.querySelector('[data-r=visa]');el.slid.oninput=()=>{gi.g=+el.slid.value;gissTal();};gissTal();matt();}
const gissat=()=>{const r=2**gi.g;return r<10?Math.round(r*10)/10:+r.toPrecision(2);};
function gissTal(){const r=gissat();el.tal.textContent=r<=1?'Lika stor som solen':`${fmt(r,1)} gånger så bred som solen`;el.slid.setAttribute('aria-valuetext',el.tal.textContent);el.visa.disabled=r<=1;}
function gissaVisa(){const o=GI[gi.i],r=gissat(),q=r/o.r,x=Math.max(q,1/q);gi.klar=true;gi.svar.push([o,r]);gi.t0=performance.now();
  const bra=x<=1.3?'Mitt i prick!':x<=2.2?'Väldigt nära!':x<=6?'På rätt väg!':q<1?'Den är mycket större!':'Så stor är den inte!';pip(x<=2.2?'fanfare':x<=6?'ok':'magic');
  const jmf=x<=1.3?'Din gissning stämmer nästan precis.':q<1?`Den är ungefär ${ord(x)} gånger bredare än din gissning.`:`Din gissning var ungefär ${ord(x)} gånger för bred.`;
  text(bra,`${o.n} är ${brett(o.r)} gånger så bred som solen`,`${jmf} ${o.t}`,`<div class="j-kn"><button class="j-hog" data-g="tts" aria-label="Lyssna">🔊</button></div>`);
  el.ner.innerHTML=`<div class="j-rad"><button class="vit" data-r="vidare">${gi.nr<FRAGOR.length-1?'Nästa ›':'Se dina gissningar'}</button></div>`;matt();el.ner.querySelector('button').focus({preventScroll:true});}
function gissaVidare(){if(gi.nr<FRAGOR.length-1){gi.nr++;gissaNy();return;}gi.slut=true;const nara=gi.svar.filter(([o,r])=>Math.max(r/o.r,o.r/r)<=2.2).length;
  text('Dina gissningar',nara?`${nara} av ${gi.svar.length} var riktigt nära`:'Rymden är svår att gissa',nara>3?'Du har bra känsla för hur stort det är!':'Nästan alla gissar för litet. Så stora saker finns inte på jorden att jämföra med.',`<div class="j-res">${gi.svar.map(([o,r])=>`<div><span>${o.n}</span><small>du: ${fmt(r,1)}</small><b>${brett(o.r)}</b></div>`).join('')}</div>`);
  el.ner.innerHTML='<div class="j-rad"><button class="vit" data-r="om">Gissa igen</button></div>';matt();}

const BYTBARA=GI.map((o,i)=>i).filter(i=>i>=SOL&&GI[i].typ!=='bana');
function startByt(){by={i:SOL,r:1,fr:1,t0:0,s:null,at:-1,bl:[]};el.ner.innerHTML=`<div class="j-lista">${BYTBARA.map(i=>`<button data-byt="${i}">${GI[i].n}</button>`).join('')}</div>`;bytTill(SOL,true);}
function bytTill(i,direkt){by.fri=by.i;by.i=i;by.fr=by.r;by.t0=performance.now();by.d=direkt||REDUCE.matches?1:1400+Math.abs(Math.log2(GI[i].r/by.r))*170;const o=GI[i],ate=PLAN.filter(p=>p[1]<=o.r).map(p=>p[0]==='Jorden'?'jorden':p[0]),nast=PLAN.find(p=>p[1]>o.r);
  let h,p;if(i===SOL){h='Byt ut solen';p='Tänk dig att solen byts mot en jättestjärna. Vilka planeter skulle hamna inuti den? Välj en stjärna och se.';}
  else if(!ate.length){h=o.n;p=`Ingen planet hamnar inuti ${o.n}. ${o.typ==='bh'?`Men det väger som ${o.temp}, så planeterna skulle dras in mot hålet.`:o.r>70?'Men den når nästan ut till Merkurius, och jorden skulle bli glödhet.':o.r>20?'Men den skulle fylla en stor del av himlen, och jorden skulle bli alldeles för het.':'Men den lyser mycket starkare än solen, så jorden skulle bli alldeles för het.'}`;}
  else if(!nast){h=o.n;p=`Alla åtta planeterna hamnar inuti ${o.n}. Hela solsystemet försvinner i mörkret.`;}
  else{h=o.n;p=`${lista(ate)[0].toUpperCase()+lista(ate).slice(1)} hamnar inuti ${o.n}. Närmast utanför går ${nast[0]}.`;}
  text(h,i===SOL?'':ate.length?`Slukar ${ate.length} av 8 planeter`:'Slukar ingen planet',p,`<p class="j-not">Avstånden stämmer. Planeterna är ritade större än de är, annars skulle de inte synas.</p><div class="j-kn topp"><button class="j-hog" data-g="tts" aria-label="Lyssna">🔊</button></div>`);
  el.ner.querySelectorAll('[data-byt]').forEach(b=>{const p=+b.dataset.byt===i;b.setAttribute('aria-pressed',p);if(p){const L=b.parentElement;L.scrollTo({left:b.offsetLeft-L.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});}});matt();}

const JMF=GI.map((o,i)=>i).filter(i=>GI[i].typ!=='bana');
function startJamfor(){if(!ja)ja={a:SOL,b:IX('Betelgeuse')};ja.s=null;ja.da=[0,0];ja.db=[0,0];
  const v=k=>`<select data-j="${k}" aria-label="${k==='a'?'Första':'Andra'} himlakroppen">${JMF.map(i=>`<option value="${i}"${ja[k]===i?' selected':''}>${GI[i].n}</option>`).join('')}</select>`;
  el.ner.innerHTML=`<div class="j-rad">${v('a')}<span class="j-val">och</span>${v('b')}<button data-r="slump" aria-label="Slumpa två">🎲<span class="j-sl"> Slumpa</span></button></div>`;el.ner.querySelectorAll('select').forEach(s=>s.onchange=()=>{const k=s.dataset.j,an=k==='a'?'b':'a',v=+s.value;if(ja[an]===v){ja[an]=ja[k];el.ner.querySelector(`[data-j=${an}]`).value=ja[an];}ja[k]=v;jamforText();});jamforText();}
function jamforText(){ja.da=[0,0];ja.db=[0,0];let S=GI[ja.a],L=GI[ja.b];if(S.r>L.r)[S,L]=[L,S];const q=L.r/S.r,s=nm(S),l=L.n;
  text(`${l} och ${s}`,`${l} är ${ord(q)} gånger så bred`,`${ord(q**3)[0].toUpperCase()+ord(q**3).slice(1)} ${L.typ==='bh'?'klot stora som':'klot stora som'} ${s} får plats inuti ${nm(L)}.`,`<p class="j-not">Dra i dem om du vill lägga dem ovanpå varandra.</p><div class="j-kn topp"><button class="j-hog" data-g="tts" aria-label="Lyssna">🔊</button></div>`);}

/* ---------- ytan som är fri mellan texten och knapparna ---------- */
function matt(){if(!oppen)return;const w=rot.clientWidth,h=rot.clientHeight,st=w<=760&&h>w,nh=el.ner.offsetHeight;rot.style.setProperty('--ner',(nh+(st?8:0))+'px');const tb=el.topp.offsetHeight,T=el.text.getBoundingClientRect();rot.style.setProperty('--th',T.height+'px');const x0=st?0:Math.min(T.right+10,w*.5),y0=tb+(st?4:0),y1=st?Math.min(T.top-16,h-nh-170):h-nh;
  const m={x0,x1:w,y0,y1:Math.max(y0+150,y1),w,h,st};yta.mal=m;if(!yta.w||yta.w!==w||yta.h!==h||REDUCE.matches)Object.assign(yta,m);}
function glid(){const m=yta.mal;for(const k of['x0','x1','y0','y1'])yta[k]+=(m[k]-yta[k])*.12;yta.w=m.w;yta.h=m.h;yta.st=m.st;}

/* ---------- ritningen ---------- */
const FONT=(v,s)=>`${v} ${s}px Inter, system-ui, sans-serif`;
function namn(t,x,y,f='#fff',a=1,s=15,al='center'){c2.globalAlpha=a;c2.font=FONT(700,s);c2.textAlign=al;c2.lineJoin='round';c2.lineWidth=5;c2.strokeStyle='rgba(2,3,8,.8)';c2.strokeText(t,x,y);c2.fillStyle=f;c2.fillText(t,x,y);c2.globalAlpha=1;}
function ring(x,y,r,f,a,b=2,streck){if(r>40000||r<.5)return;c2.globalAlpha=a;c2.strokeStyle=f;c2.lineWidth=b;c2.setLineDash(streck||[]);c2.beginPath();c2.arc(x,y,r,0,7);c2.stroke();c2.setLineDash([]);c2.globalAlpha=1;}
function prick(x,y,r,f){const g=c2.createRadialGradient(x,y,0,x,y,r*3.2);g.addColorStop(0,f);g.addColorStop(.32,f);g.addColorStop(.36,'rgba(255,190,90,.35)');g.addColorStop(1,'rgba(255,170,60,0)');c2.fillStyle=g;c2.beginPath();c2.arc(x,y,r*3.2,0,7);c2.fill();}
/* solen i samma skala, med en nål så att den hittas när den är en prick */
function solNal(x,y,r,a,t,under){if(a<=.01)return;c2.globalAlpha=a;prick(x,y-r,Math.max(r,1.2),'#ffd070');const p=REDUCE.matches?.5:(t*.6)%1;ring(x,y-r,Math.max(r,1.2)+4+p*15,'#ffd86b',a*(1-p),1.6);c2.globalAlpha=a;c2.strokeStyle='#ffd86b';c2.lineWidth=1.5;c2.beginPath();c2.moveTo(x,y-2*r-7);c2.lineTo(x,y-2*r-40);c2.stroke();c2.globalAlpha=1;namn('Solen',x,y-2*r-47,'#ffd86b',a);if(under)namn(under,x,y-2*r-65,'#ffd86b',a*.9,13);}
const klotlista=[];   // det som går att trycka på

function ritaResa(t){const {x0,x1,y0,y1}=yta,aw=x1-x0,ah=y1-y0,Rp=Math.min((ah-64)*.44,aw*.33),cx=x0+aw*.47,bas=y0+(ah-34)/2+Rp;
  if(flyg){const k=kl((performance.now()-flyg.t0)/flyg.d),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;u=Wu(flyg.a+(flyg.b-flyg.a)*e);if(k>=1){u=flyg.k;flyg=null;if(tur&&!tur.paus&&tur.steg==='flyg')turSteg();}}if(document.activeElement!==el.slid||flyg)el.slid.value=u;
  const nv=Math.round(u);if(nv!==vald){vald=nv;resaText();}
  const i=Math.min(N-2,Math.floor(u)),f=u-i,sA=Rp/GI[i].r,sB=Rp/GI[i+1].r,s0=Math.exp(Math.log(sA)+(Math.log(sB)-Math.log(sA))*f);
  const k=Math.abs(sB-sA)<1e-12?f:kl((1/s0-1/sA)/(1/sB-1/sA)),fx=POS[i]+(POS[i+1]-POS[i])*k,s=s0*(REDUCE.matches||flyg?1:1+.012*Math.sin(t*.5));
  const it=[];klotlista.length=0;GI.forEach((o,j)=>{const R=o.r*s,x=cx+(POS[j]-fx)*s;if(R<.3||x+R*2<0||x-R*2>yta.w)return;it.push({i:j,x,y:bas-R,R,a:1-kl((x-R-yta.w)/(yta.w*.22))});klotlista.push({i:j,x,y:bas-R,R});});
  G3(it,{z:-Math.log2(s),mx:cx,my:bas-Rp});
  for(const q of it){const o=GI[q.i];if(o.typ!=='bana')continue;const a=kl((q.R-6)/20);ring(q.x,q.y,q.R,'#a9bcff',a*.16,9);ring(q.x,q.y,q.R,'#d5deff',a*.95,2.2);if(q.R>26&&q.R<yta.h*3){prick(q.x,q.y,Math.max(1.6,s),'#ffd070');const v=-.9+(REDUCE.matches?0:t*.05),px=q.x+Math.cos(v)*q.R,py=q.y+Math.sin(v)*q.R;c2.globalAlpha=a;c2.fillStyle=o.pc;c2.beginPath();c2.arc(px,py,6,0,7);c2.fill();c2.globalAlpha=1;if(q.R>70){namn(o.pl,px+13,py+5,'#fff',a,14,'left');namn('Solen',q.x,q.y+24,'#ffd86b',a,14);}}}
  // namn under varje himlakropp, de största först
  const pl=[];[...it].sort((a,b)=>b.R-a.R).forEach(q=>{if(q.R<9)return;let x=q.x,t2=GI[q.i].n;c2.font=FONT(700,15);const b=c2.measureText(t2).width/2;if(x>yta.w-b-12){if(q.x-q.R>yta.w-24)return;x=yta.w-b-20;t2+=' ›';}if(!yta.st&&x-b<x0-6&&x-b>-40&&bas+26>el.text.getBoundingClientRect().top&&bas+10<el.text.getBoundingClientRect().bottom)return;if(x<b+8||pl.some(p=>Math.abs(p[0]-x)<p[1]+b+12))return;pl.push([x,b]);namn(t2,x,bas+24,GI[q.i].typ==='bh'?'#ffc48a':GI[q.i].typ==='bana'?'#cdd8ff':'#fff',kl((q.R-9)/8));});
  // solen följer med i samma skala när den egna har hamnat utanför bilden eller blivit en prick
  const a=kl((u-SOL-2.2)/.6),bana=GI[vald].typ==='bana'&&Math.abs(u-vald)<.35;if(a>0&&!bana){const x=Math.max(34,cx-Rp*.96);solNal(x,bas,s,a,t,s<.45?'för liten för att synas':'');}
}
function ritaGissa(t){const {x0,x1,y0,y1}=yta,aw=x1-x0,ah=y1-y0,o=GI[gi.i],r=gi.klar?gissat():2**gi.g,Rp=Math.min((ah-60)*.46,aw*.36);let mal=Rp/Math.max(r,gi.klar?o.r:0,1.6);if(gi.s==null)gi.s=mal;gi.s*=Math.pow(mal/gi.s,REDUCE.matches?1:gi.klar?.045:.16);const s=gi.s,cx=x0+aw*.54,bas=y0+(ah-26)/2+Rp,it=[];
  const al=gi.klar?kl((performance.now()-gi.t0-250)/900):0,xs=cx-Math.max(r,gi.klar?o.r*al:0)*s*.98-Math.max(s,8)-6;
  if(s>9)it.push({i:SOL,x:xs,y:bas-s,R:s,a:1});if(al>0)it.push({i:gi.i,x:cx,y:bas-o.r*s,R:o.r*s,a:mjuk(al)});klotlista.length=0;G3(it,{z:-Math.log2(s),mx:cx,my:bas-Rp});
  if(!gi.klar&&!gi.slut){const g=c2.createRadialGradient(cx,bas-r*s,0,cx,bas-r*s,r*s);g.addColorStop(0,'rgba(120,150,255,.03)');g.addColorStop(1,'rgba(120,150,255,.2)');c2.fillStyle=g;c2.beginPath();c2.arc(cx,bas-r*s,r*s,0,7);c2.fill();namn('?',cx,bas-r*s+kl(r*s*.35,6,46),'rgba(255,255,255,.85)',1,kl(r*s,16,130));}
  if(!gi.slut){ring(cx,bas-r*s,r*s,'#9fb4ff',1,3,[9,8]);if(gi.klar)namn('Din gissning',cx,r*s>44?bas-2*r*s-(o.r>r*1.12?-22:12):bas+24,'#b9c8ff',al);}
  if(gi.klar&&o.r*s>20)namn(o.n,cx,(r*s<=44?bas-2*o.r*s-14>y0+14?bas-2*o.r*s-14:bas+46:bas+24),'#fff',al);
  if(s>9)namn('Solen',xs,bas+24,'#ffd86b');else solNal(xs,bas,s,1,t,s<.45?'för liten för att synas':'');}
function ritaByt(t){const {x0,x1,y0,y1}=yta,aw=x1-x0,ah=y1-y0,cx=x0+aw*.5,cy=y0+ah*.5,LUT=.5,o=GI[by.i],k=kl((performance.now()-by.t0)/by.d),e=mjuk(k);by.r=Math.exp(Math.log(by.fr)+(Math.log(o.r)-Math.log(by.fr))*e);
  const nu=PLAN.findIndex(p=>p[1]>by.r),j=nu<0?8:Math.max(nu,3),vid=j<8?Math.max(PLAN[j][1]*1.12,by.r*1.3):Math.max(by.r*1.25,6450*1.12),mal=Math.min(aw*.47/vid,(ah*.5-14)/Math.max(vid*LUT,by.r*1.12));if(by.s==null)by.s=mal;by.s*=Math.pow(mal/by.s,REDUCE.matches?1:.07);const s=by.s,R=by.r*s;
  const gammal=k<.5&&by.fri!==by.i,ib=gammal?by.fri:by.i,it=[];if(R>2)it.push({i:ib,x:cx,y:cy,R,a:gammal?1-k*1.2:kl(k*2-.6)+(by.fri===by.i?1:0)});if(gammal&&R>2)it.push({i:by.i,x:cx,y:cy,R,a:kl(k*2),fram:1});G3(it,{z:-Math.log2(s),mx:cx,my:cy});
  const at=PLAN.filter(p=>p[1]<=by.r).length;if(at>by.at&&by.at>=0&&k<1){for(let q=by.at;q<at;q++)by.bl.push([q,performance.now()]);pip('bump');}by.at=at;
  const bak=(fr,till,p,a,utan)=>{const r=p[1]*s;if(r<4||r>9000)return;c2.save();if(utan){c2.beginPath();c2.rect(0,0,yta.w,yta.h);c2.arc(cx,cy,R,0,7);c2.clip('evenodd');}c2.globalAlpha=a;c2.strokeStyle=p[2];c2.lineWidth=1.7;c2.beginPath();c2.ellipse(cx,cy,r,r*LUT,0,fr,till);c2.stroke();c2.restore();};
  PLAN.forEach((p,q)=>{const inne=p[1]<=by.r;if(inne){c2.setLineDash([4,6]);bak(0,7,p,.38,false);c2.setLineDash([]);return;}bak(Math.PI,2*Math.PI,p,.75,true);bak(0,Math.PI,p,.75,false);});
  if(R<=9)prick(cx,cy,Math.max(1.7,R),by.i===SOL||by.r<1.4?'#ffd070':'#fff');
  klotlista.length=0;const lap=[];[...PLAN].map((p,q)=>[p,q]).reverse().forEach(([p,q])=>{const r=p[1]*s;if(p[1]<=by.r||r<9||r>aw*1.2)return;const v=[2.4,.5,-.55,3.5,.35,2.75,.9,2.25][q]+(REDUCE.matches?0:t*.16/Math.sqrt(p[1]/215)),x=cx+Math.cos(v)*r,y=cy+Math.sin(v)*r*LUT;if(Math.sin(v)<0&&Math.hypot(x-cx,y-cy)<R)return;const pr=q>3?8.5:6;const g=c2.createRadialGradient(x-(x-cx)/r*pr*.6,y-(y-cy)/r*pr*.6,0,x,y,pr*1.25);g.addColorStop(0,'#fff');g.addColorStop(.3,p[2]);g.addColorStop(1,'#10131f');c2.fillStyle=g;c2.beginPath();c2.arc(x,y,pr,0,7);c2.fill();if(q===5){c2.strokeStyle=p[2];c2.lineWidth=2;c2.beginPath();c2.ellipse(x,y,pr*2,pr*.7,-.35,0,7);c2.stroke();}
    const ly=y+pr+17;if(x>0&&x<yta.w&&!lap.some(l=>Math.abs(l[0]-x)<74&&Math.abs(l[1]-ly)<18)){lap.push([x,ly]);namn(p[0],x,ly,'#fff',kl((r-24)/14),14);}});
  const nw=performance.now();by.bl=by.bl.filter(([q,t0])=>{const d=(nw-t0)/900;if(d>1)return false;const r=PLAN[q][1]*s;c2.save();c2.globalAlpha=1-d;c2.strokeStyle='#fff';c2.lineWidth=5*(1-d)+1;c2.beginPath();c2.ellipse(cx,cy,r*(1+d*.06),r*LUT*(1+d*.06),0,0,7);c2.stroke();c2.restore();return true;});
  if(by.i===SOL&&k>=1)namn('Solen',cx,cy-13,'#ffd86b',.95,14);}
function ritaJamfor(t){const {x0,x1,y0,y1}=yta,aw=x1-x0,ah=y1-y0,A=GI[ja.a],B=GI[ja.b],mx=Math.max(A.r,B.r),mal=Math.min((aw-40)/(2*(A.r+B.r)*1.12+mx*(A.typ==='bh'||B.typ==='bh'?.5:0)),(ah-70)/(2*mx));if(ja.s==null)ja.s=mal;ja.s*=Math.pow(mal/ja.s,REDUCE.matches?1:.08);const s=ja.s,ra=A.r*s,rb=B.r*s,gap=Math.max(26,Math.max(ra,rb)*.18),tot=2*ra+2*rb+gap,xa=x0+aw/2-tot/2+ra,xb=x0+aw/2+tot/2-rb,bas=y0+(ah-30)/2+Math.max(ra,rb);
  const P=[{i:ja.a,k:'da',x:xa+ja.da[0],y:bas-ra+ja.da[1],R:ra,a:1},{i:ja.b,k:'db',x:xb+ja.db[0],y:bas-rb+ja.db[1],R:rb,a:1}];klotlista.length=0;klotlista.push(...P);G3(P,{z:-Math.log2(s),mx:x0+aw/2,my:bas-Math.max(ra,rb)});
  P.forEach(q=>{const o=GI[q.i];if(q.R<9){const p=(t*.6)%1;c2.fillStyle='#fff';c2.beginPath();c2.arc(q.x,q.y,Math.max(1.3,q.R),0,7);c2.fill();ring(q.x,q.y,q.R+4+p*15,'#fff',1-p,1.6);c2.strokeStyle='#fff';c2.lineWidth=1.5;c2.beginPath();c2.moveTo(q.x,q.y-q.R-7);c2.lineTo(q.x,q.y-q.R-38);c2.stroke();namn(o.n,kl(q.x,60,yta.w-60),q.y-q.R-46);if(q.R<.45)namn('för liten för att synas',kl(q.x,84,yta.w-84),q.y-q.R-64,'#fff',.85,13);}else namn(o.n,q.x,q.y+q.R+24);});}

/* reserv utan WebGL: enkla klot på duken */
function G3(it,o){if(G){G.draw(it,{w:yta.w,h:yta.h,lugn:REDUCE.matches,...o});return;}
  [...it].sort((a,b)=>b.R-a.R).forEach(q=>{const b=GI[q.i];if(b.typ==='bana')return;const f=b.typ==='bh'?[0,0,0]:b.col?b.col.map(v=>v*255|0):b.p==='jorden'?[70,130,220]:[210,170,120];c2.globalAlpha=q.a;const g=c2.createRadialGradient(q.x,q.y,q.R*.2,q.x,q.y,q.R);g.addColorStop(0,`rgb(${f})`);g.addColorStop(1,`rgb(${f.map(v=>v*.6|0)})`);c2.fillStyle=g;c2.beginPath();c2.arc(q.x,q.y,q.R,0,7);c2.fill();if(b.typ==='bh')ring(q.x,q.y,q.R*1.04,'#ffb060',1,Math.max(3,q.R*.05));c2.globalAlpha=1;});}
function rita(){const w=yta.mal.w,h=yta.mal.h,d=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);}c2.setTransform(d,0,0,d,0,0);c2.clearRect(0,0,w,h);glid();const t=performance.now()/1000;({resa:ritaResa,gissa:ritaGissa,byt:ritaByt,jamfor:ritaJamfor})[lage](t);}
function varv(){if(!oppen)return;if(!document.hidden)rita();raf=requestAnimationFrame(varv);}

/* ---------- fingrar, mus och tangenter ---------- */
function peka(){let p=null;const P=new Map();let nyp=0;
  ram.addEventListener('pointerdown',e=>{try{ram.setPointerCapture(e.pointerId);}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const[a,b]=[...P.values()];nyp=Math.hypot(a[0]-b[0],a[1]-b[1]);p=null;return;}
    p={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,w:uW(u),g:gi?gi.g:0,rort:false,q:null};if(lage==='jamfor')p.q=[...klotlista].sort((a,b)=>a.R-b.R).find(q=>Math.hypot(q.x-p.x,q.y-p.y)<Math.max(q.R,26));});
  ram.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2&&nyp){const[a,b]=[...P.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);zooma(Math.log2(nyp/n)*1.6);nyp=n;return;}if(!p)return;const dx=e.clientX-p.x0,dy=e.clientY-p.y0;if(!p.rort&&Math.hypot(dx,dy)<7)return;
    if(!p.rort){p.rort=true;if(lage==='resa'){tur=null;tyst();flyg=null;resaKn();}}
    if(lage==='resa'){u=Wu(kl(p.w-dx/Math.max(90,yta.w*.13),0,WG[N-1]));el.slid.value=u;}
    else if(lage==='gissa'&&!gi.klar){gi.g=kl(p.g+(dx-dy)/70,0,GMAX);el.slid.value=gi.g;gissTal();}
    else if(lage==='jamfor'&&p.q){const D=ja[p.q.k];D[0]+=e.clientX-p.x;D[1]+=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;}});
  const slut=e=>{P.delete(e.pointerId);if(P.size<2)nyp=0;if(p&&!p.rort&&e.type==='pointerup'&&lage==='resa'){const q=[...klotlista].sort((a,b)=>a.R-b.R).find(q=>Math.hypot(q.x-p.x,q.y-p.y)<Math.max(q.R,16));if(q&&q.i!==vald)gaTill(q.i);}
    else if(p&&p.rort&&lage==='resa'){const k=Math.round(u);if(Math.abs(u-k)<.5)flygTill(k);}p=null;};
  ram.addEventListener('pointerup',slut);ram.addEventListener('pointercancel',slut);
  let hj=0;ram.addEventListener('wheel',e=>{e.preventDefault();zooma(kl(e.deltaY,-120,120)/260);clearTimeout(hj);if(lage==='resa')hj=setTimeout(()=>oppen&&lage==='resa'&&!flyg&&!tur&&flygTill(Math.round(u)),350);},{passive:false});}
function zooma(d){if(lage==='resa'){tur=null;tyst();flyg=null;u=Wu(kl(uW(u)+d,0,WG[N-1]));el.slid.value=u;resaKn();}else if(lage==='gissa'&&!gi.klar){gi.g=kl(gi.g+d,0,GMAX);el.slid.value=gi.g;gissTal();}}
function tangent(e){if(!oppen)return;if(e.key==='Escape'){e.preventDefault();api.stang();return;}if(/INPUT|SELECT/.test(e.target.tagName)||lage!=='resa')return;if(e.key==='ArrowRight'){e.preventDefault();gaTill(Math.min(N-1,(flyg?flyg.k:vald)+1));}if(e.key==='ArrowLeft'){e.preventDefault();gaTill(Math.max(0,(flyg?flyg.k:vald)-1));}}
function klick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.l){if(d.l!==lage)setLage(d.l);}else if(d.i)gaTill(+d.i);else if(d.byt)bytTill(+d.byt);
  else if(d.r==='for')gaTill(Math.max(0,(flyg?flyg.k:vald)-1));else if(d.r==='nas')gaTill(Math.min(N-1,(flyg?flyg.k:vald)+1));else if(d.r==='tur')turKnapp();
  else if(d.r==='fart'){const n=FARTER[(FARTER.indexOf(fart())+1)%FARTER.length];try{localStorage.setItem('pluggparken-resa-fart',n);}catch(_){}b.textContent=String(n).replace('.',',')+'×';if(ljud)ljud.playbackRate=n;}
  else if(d.r==='visa')gissaVisa();else if(d.r==='vidare')gissaVidare();else if(d.r==='om')startGissa();
  else if(d.r==='slump'){do{ja.a=JMF[Math.random()*JMF.length|0];ja.b=JMF[Math.random()*JMF.length|0];}while(ja.a===ja.b);startJamfor();}
  else if(d.g==='fakta'){fakta=!fakta;resaText();$('[data-g=fakta]').focus({preventScroll:true});}
  else if(d.g==='ljud'){if(ljud&&!ljud._tur){tyst();return;}if(tur&&!tur.paus)return;tur=null;rost(GI[vald].l,false);resaKn();}
  else if(d.g==='tts'){api.speak&&api.speak([...el.text.querySelectorAll('h3,.j-tal,p:not(.j-not)')].map(x=>x.textContent).join('. ').replace(/([.!?])\./g,'$1'));}
  else if(d.g==='solen'){const k=vald;tur=null;tyst();u=SOL;flygTill(k);if(flyg)flyg.d=REDUCE.matches?1:Math.min(11000,2200+(WG[k]-WG[SOL])*520);resaKn();}}

/* a: {rot, IMG, speak, stang} */
export async function oppna(a){api=a;const ny=!rot;rot=a.rot;if(ny){document.body.appendChild(rot);rot.innerHTML=`<div class="j-ram"><canvas id="gGl"></canvas><canvas id="gCv"></canvas></div><div class="j-topp"><button class="j-till" data-stang aria-label="Tillbaka till Rymdlabbet">←</button><h2>Jättarna i rymden</h2><div class="j-lagen" role="group" aria-label="Välj vad du vill göra">${Object.entries(TIPS).map(([k,v])=>`<button data-l="${k}">${v}</button>`).join('')}</div></div><div class="j-text"></div><div class="j-ner"></div>`;
    ram=$('.j-ram');glcv=$('#gGl');cv=$('#gCv');c2=cv.getContext('2d');el={text:$('.j-text'),ner:$('.j-ner'),topp:$('.j-topp'),lagen:[...rot.querySelectorAll('[data-l]')]};$('[data-stang]').onclick=()=>api.stang();rot.addEventListener('click',klick);peka();addEventListener('keydown',tangent);addEventListener('resize',matt);
    try{const m=await import('./jattar3d.js?v=2');G=await m.init(glcv,{GI,IMG:a.IMG});}catch(e){console.warn('Jättarna i 3D gick inte att starta',e);glcv.remove();G=null;}}
  if(rot.hidden)return;oppen=true;yta={};document.documentElement.style.overflow='hidden';setLage('resa');cancelAnimationFrame(raf);varv();}
export function stang(){if(!oppen)return;oppen=false;tyst();tur=null;flyg=null;cancelAnimationFrame(raf);document.documentElement.style.overflow='';}
export const test={get lage(){return lage},get u(){return u},set u(v){flyg=null;u=v},get vald(){return vald},get flyg(){return flyg},get gi(){return gi},get by(){return by},get ja(){return ja},get tur(){return tur},get klot(){return klotlista},get takt(){return G&&G.takt}};
