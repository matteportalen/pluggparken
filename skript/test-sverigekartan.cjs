/* Sverigekartan: hemmet ryms på första skärmen, kartan är meny, och Öva går att spela tills en landsdel sitter. Kräver server på 8765.
   BILD=mapp sparar skärmbilder. */
const{chromium}=require('playwright');let fel=0;const ok=(v,t)=>{if(!v)fel++;console.log((v?'  ok  ':'  FEL ')+t)};
const U='http://localhost:8765/ovriga/sverigekartan/',KEY='mattespel-sverigekartan-v1',BILD=process.env.BILD;
(async()=>{const b=await chromium.launch();
const sida=async(w,h,data,amne)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<500,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>ok(false,'skriptfel: '+e.message));
  await p.addInitScript(([k,d,a])=>{const st=window.setTimeout;window.setTimeout=(f,t,...r)=>st(f,t>=1500&&t<3000?60:t,...r);if(d&&!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(d));if(a&&!sessionStorage.getItem('mp-sverige-amne'))sessionStorage.setItem('mp-sverige-amne',a);},[KEY,data,amne]);
  await p.goto(U);await p.waitForSelector('#ovaB');return p;};
const bild=(p,n)=>BILD?p.screenshot({path:`${BILD}/${n}.png`}):0;
/* ett svar på frågan som visas */
const svara=(p,ratt)=>p.evaluate(ratt=>{const G=SV.G(),st=G.ova==='st',t=G.t,svg=document.getElementById('gMap');
  const klick=(x,y)=>{const q=svg.createSVGPoint();q.x=x;q.y=y;const s=q.matrixTransform(svg.getScreenCTM());svg.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:s.x,clientY:s.y}));};
  if(['vilket','vilkenstad'].includes(G.mode)){const r=st?G.answer:t.id;[...document.querySelectorAll('#opts button')].find(b=>(b.dataset.id===r)===ratt).click();}
  else{const o=ratt?t:G.pool.find(x=>x!==t&&(!st||Math.hypot(x.x-t.x,x.y-t.y)>30));if(st)klick(o.x,o.y);else klick(...labelPos(G.paths[o.id]));}
  const nx=document.getElementById('next'),R=e=>e.getBoundingClientRect().bottom<=innerHeight+1;
  return{syns:ratt||(R(nx)&&R(document.getElementById('fb'))),mode:G.mode,namn:t.n,klass:document.getElementById('task').className,fb:document.getElementById('fb').textContent,opts:document.querySelectorAll('#opts button').length};},ratt);
async function runda(p,felPa=[]){const logg=[];for(let i=0;i<40;i++){if(await p.locator('#result').isVisible())break;const r=!felPa.includes(i),inne=await p.evaluate(()=>[...document.querySelectorAll('#opts button')].every(b=>b.getBoundingClientRect().bottom<=innerHeight+1)),s=await svara(p,r);if(!inne||!s.syns)ok(false,'utanför skärmen: '+JSON.stringify(s));if(!r)await bild(p,'fel');s.r=r;logg.push(s);if(s.klass!==(r?'task ok':'task bad'))ok(false,'fel färg: '+JSON.stringify(s));if(!r)await p.click('#next');else await p.waitForFunction(()=>!SV.G().busy||!document.getElementById('result').hidden);}return logg;}
await Promise.all([
(async()=>{for(const[w,h]of[[390,664],[360,640],[390,844],[768,1024],[1024,768],[1366,650]]){const p=await sida(w,h);for(const t of['ls','st','alv']){await p.click(`#topic [data-t=${t}]`);const r=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect();return{ner:R(ovaKn).bottom<=innerHeight,bred:document.documentElement.scrollWidth<=innerWidth,smal:[...document.querySelectorAll('#home button:not(.linkbtn)')].filter(e=>e.offsetParent&&R(e).height<47.5).length,klippt:[...document.querySelectorAll('#home button,.alvn')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth).length}});ok(r.ner&&r.bred&&!r.smal&&!r.klippt,`${w}×${h} ${t}: Öva syns utan att skrolla, inget klipps ${JSON.stringify(r)}`);}await p.context().close();}})(),
(async()=>{const p=await sida(390,664);ok(await p.textContent('#ovaB')==='Öva Götaland','börjar med Götaland');
  const q=await p.evaluate(()=>{const s=homeMap,m=s.createSVGPoint(),[x,y]=labelPos(s.querySelector('#Lappland'));m.x=x;m.y=y;const r=m.matrixTransform(s.getScreenCTM());return[r.x,r.y]});await p.mouse.click(...q);ok(await p.textContent('#ovaB')==='Öva Norrland','tryck på Lappland väljer Norrland');
  await p.click('#parts [data-p=g]');await p.click('#ovaKn');const l=await runda(p,[1,4]);await bild(p,'resultat');
  ok(l.filter(x=>x.r).length>=10,'rundan har minst tio rätta svar: '+l.length+' frågor');const m=l.filter(x=>!x.r).map(x=>x.namn);ok(m.every(n=>{const i=l.findIndex(x=>!x.r&&x.namn===n);return l.slice(i+1).some(x=>x.namn===n&&x.r)}),'missade kommer tillbaka: '+m);
  ok(l.every((x,i)=>!i||x.namn!==l[i-1].namn),'aldrig samma två gånger i rad');ok(new Set(l.map(x=>x.mode)).size===2,'blandar vad och var');
  let n=1;while(n<9&&!(await p.textContent('#rAgain')).startsWith('Vidare')){await p.click('#rAgain');await runda(p);n++;}
  ok((await p.textContent('#rAgain'))==='Vidare: Svealand','Götaland sitter efter '+n+' rundor');await bild(p,'klar');
  const d=await p.evaluate(()=>SV.data());ok((d.klar.g&3)===3&&d.stars.g===2,'två stjärnor för Götaland');await p.click('#rHome');ok(await p.textContent('#ovaB')==='Öva Svealand','startsidan går vidare till Svealand');await bild(p,'hem');
  await p.reload();ok((await p.textContent('#parts [data-p=g]')).includes('Alla 10 sitter'),'finns kvar efter omladdning');})(),
(async()=>{const p=await sida(1280,760,null,'st');await p.click('#ovaKn');await bild(p,'stad');const l=await runda(p,[0,9,10]);ok(l.length>=13&&new Set(l.map(x=>x.mode)).size===2,'städer: runda med fel i början och slutet, '+l.length+' frågor');await bild(p,'stadres');ok(await p.evaluate(()=>Object.keys(SV.data().stad).length>0),'städer sparas');})(),
(async()=>{const g={stars:{g:3,prov:1},klar:{g:7,prov:256},kan:{Skane:3,Blekinge:1},stad:{Malmö:2}},p=await sida(390,844,g);ok(await p.textContent('#ovaB')==='Fortsätt: Götaland','gamla framsteg läses');ok(await p.locator('#home .st.har').count()===4,'gamla stjärnor visas');
  for(const m of['vilket','hitta','pussel','provls']){await p.click(`[data-m=${m}]`);ok(await p.locator('#game').isVisible(),m+' startar');if(m==='vilket')await bild(p,'spel');await p.reload();}
  await p.click('#topic [data-t=st]');for(const m of['vilkenstad','hittastad','nal','provst']){await p.click(`[data-m=${m}]`);ok(await p.locator('#game').isVisible(),m+' startar');await p.reload();}
  await p.click('#topic [data-t=alv]');for(const m of['folj']){await p.click(`[data-m=${m}]`);ok(await p.locator('#game').isVisible(),m+' startar');await p.reload();}
  await p.click('#ovaKn');ok(await p.locator('#opts button').count()===4,'Öva älvarna startar');await p.reload();for(const[t,m]of[['ls','ex'],['st','exst'],['alv','exalv']]){await p.click(`#topic [data-t=${t}]`);await p.click(`[data-m=${m}]`);ok(await p.locator('#explore').isVisible(),m+' öppnas');await p.click('#exBack');}
  // vanligt spel genom hela, utan kartan från Öva på resultatet
  await p.click('#topic [data-t=ls]');await p.click('[data-m=hitta]');await runda(p);ok(await p.locator('#rMap').isHidden()&&await p.textContent('#rAgain')==='Spela igen','vanligt resultat som förut');await p.click('#rHome');
  for(const[n,s]of[['Europa','europa'],['Världen','varlden']]){await p.click('.kval a:text-is("'+n+'")');await p.waitForURL('**/'+s+'/');ok(await p.locator('.kval h1').textContent()===n,'byter till '+n);await bild(p,s);}await p.click('.kval a:text-is("Sverige")');await p.waitForURL('**/sverigekartan/');ok(true,'och tillbaka');})()
]);await b.close();console.log(fel?fel+' FEL':'Allt gick bra');process.exit(fel?1:0);})();
