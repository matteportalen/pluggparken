// Klockan: kontrollerar tusentals uppgifter och spelar igenom alla nivåer och lägen, även med fel svar.
// Kör: starta en server i roten (python3 -m http.server 8123) och sedan node skript/test-klockan.cjs
const {chromium}=require('playwright');
const BAS=process.env.BAS||'http://localhost:8123/';
(async()=>{
  const b=await chromium.launch(),fel=[];
  const ny=async(w,h,stars)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,reducedMotion:'reduce'});
    if(stars)await c.addInitScript(d=>{if(!localStorage.getItem('mattespel-klockan-v1'))localStorage.setItem('mattespel-klockan-v1',d);},JSON.stringify(stars));
    const p=await c.newPage();p.on('pageerror',e=>fel.push('sidfel: '+e.message));await p.goto(BAS+'klockan/');await p.waitForTimeout(300);return p;};
  // 1. uppgifterna
  const p0=await ny(390,844);
  fel.push(...await p0.evaluate(()=>{const F=new Set();
    for(const lv of LEVELS)for(let i=0;i<3000;i++){const t=genTask(lv,i%3===0),s=lv.id+' '+t.kind+' '+t.instr;
      if(/undefined|NaN|klockan klockan|på klockan (?!som)/.test(JSON.stringify(t)))F.add('text: '+s);
      if(t.kind==='opts'&&(new Set(t.options).size!==4||t.options.filter(o=>o===t.answer).length!==1))F.add('svarsval: '+s);
      if(t.kind==='clocks'&&(t.options.filter(o=>o.ok).length!==1||new Set(t.options.map(o=>o.svg)).size!==3))F.add('klockval: '+s);
      if(t.kind==='set'&&(t.target<0||t.target>=720||t.target%(t.step||5)))F.add('mål: '+s);
      if(t.kind==='keys'&&(t.boxes[0]>23||t.boxes[1]>59))F.add('rutor: '+s);
      if(t.kind==='blocks'&&t.e-t.s0!==t.d)F.add('block: '+s);
      const h=t.help();if(!h.fact||!h.tip||/undefined|NaN/.test(h.fact+h.tip+h.vis))F.add('hjälp: '+s);}
    return[...F].slice(0,20);}));
  // 2. spela: svara via knapparna. fel=true: första försöket på uppgift 1 är fel
  const svara=(p,ratt)=>p.evaluate(ratt=>{const t=G.t,q=s=>[...document.querySelectorAll(s)];
    const tryck=n=>{for(const k of String(n))q('#pad button').find(b=>b.dataset.k===k).click();};
    if(t.kind==='opts')q('.opts button').find(b=>(b.dataset.o===t.answer)===ratt).click();
    else if(t.kind==='clocks')q('.cpick button').find(b=>!!t.options[+b.dataset.i].ok===ratt).click();
    else if(t.kind==='yn')q('.tf button').find(b=>((b.dataset.v==='1')===t.truth)===ratt).click();
    else if(t.kind==='set'){const mal=ratt?t.target:(t.target+60)%720;let n=0;
      while(G.T!==mal&&n++<400){const d=((mal-G.T)%720+720)%720,v=d>=60?60:d>=5?5:1;q('.adj button').find(b=>+b.dataset.d===v).click();}
      document.querySelector('#setDone').click();}
    else{if(t.kind==='blocks'&&G.phase!=='keys'){let d=t.d;for(const v of[60,30,15,10,5,1])while(d>=v){q('.kb-pal button').find(b=>+b.dataset.v===v).click();d-=v;}
        const o=document.documentElement.scrollHeight-innerHeight;if(o>2)window.skroll=o;}
      t.boxes.forEach((v,i)=>{const x=ratt?v:(v+1)%60;G.slot=i;renderBoxes();tryck(x);});q('#pad button').find(b=>b.dataset.k==='ok').click();
      if(G.t===t&&!G.busy&&document.querySelector('#help').hidden)G.slot=t.boxes.length-1;}
  },ratt);
  const spela=async(w,h,id)=>{const p=await ny(w,h,{stars:{hel:1},race:{},blitz:{}});
    await p.click(`[data-l="${id}"]`);await p.click('[data-mode="practice"]');let forra=null;
    for(let i=0;i<40&&await p.isVisible('#game');i++){
      const o=await p.evaluate(()=>[G.t.kind,document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]);
      if(o[1]>2)fel.push(`${w} ${id} ${o[0]}: måste skrolla ${o[1]} px`);if(o[2]>0)fel.push(`${w} ${id} ${o[0]}: för bred`);
      const liten=await p.evaluate(()=>[...document.querySelectorAll('#game button')].filter(b=>b.offsetParent&&!b.closest('.kb')&&b.getBoundingClientRect().height<47.5).map(b=>b.textContent.trim()));if(liten.length)fel.push(`liten knapp: ${liten}`);
      if(i===0){await svara(p,false);if(!await p.isVisible('#help'))fel.push(id+': ingen hjälp vid fel');await p.click('#helpGo');continue;}
      await svara(p,true);
      if(!await p.evaluate(()=>G.busy)){fel.push(`${w} ${id}: rätt svar godkändes inte: ${await p.textContent('#instr')}`);break;}
      await p.waitForFunction(()=>!G.busy||G.over,null,{timeout:4000});}
    const sk=await p.evaluate(()=>window.skroll);if(sk)fel.push(`${w} ${id}: måste skrolla ${sk} px när blocken ligger`);
    const s=await p.evaluate(()=>({t:document.querySelector('#rSub').textContent,d:JSON.parse(localStorage.getItem('mattespel-klockan-v1'))}));
    if(!/^9 av 10/.test(s.t)||s.d.stars[id]!==2||!s.d.stars.hel)fel.push(`${w} ${id}: fel resultat ${s.t} ${JSON.stringify(s.d.stars)}`);
    await p.context().close();};
  const ids=await p0.evaluate(()=>LEVELS.map(l=>l.id));
  const jobb=ids.flatMap(id=>[()=>spela(390,844,id),()=>spela(1024,768,id)]);
  for(const m of['race','blitz'])jobb.push(async()=>{const p=await ny(390,844);await p.click('[data-l="mix"]');await p.click(`[data-mode="${m}"]`);await p.waitForFunction(()=>G&&G.t,null,{timeout:8000});await svara(p,false);
    for(let i=0;i<(m==='race'?30:12)&&await p.isVisible('#game');i++){await p.waitForFunction(()=>!G.busy||G.over);if(await p.isVisible('#game'))await svara(p,true);}
    if(m==='blitz'){if(await p.evaluate(()=>G.correct)<10)fel.push('blixtrundan räknar inte');await p.evaluate(()=>{G.start-=60000;});}
    await p.waitForSelector('#result:not([hidden])',{timeout:8000});await p.context().close();});
  await Promise.all(Array.from({length:4},async()=>{while(jobb.length)await jobb.shift()().catch(e=>fel.push(e.message.slice(0,200)));}));
  await b.close();console.log(fel.length?[...new Set(fel)].join('\n'):'Allt stämmer');process.exit(fel.length?1:0);
})();
