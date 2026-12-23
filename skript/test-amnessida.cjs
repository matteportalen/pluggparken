/* Ämnessidor med färgfält (amne.js): fälten, ← och historiken, länkar till ett område, stjärnor och Fortsätt. Kräver server på 8765.
   node skript/test-amnessida.cjs [matte] */
const{chromium}=require('playwright'),fs=require('fs');const S=process.argv[2]||'matte',U='http://localhost:8765/'+S+'/';let fel=0;const ok=(v,t)=>{if(!v)fel++;console.log((v?'  ok  ':'  FEL ')+t)};
(async()=>{const b=await chromium.launch();
const ny=async(w,h,lugn,sen)=>{const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:lugn?'reduce':'no-preference'}),p=await c.newPage();p.on('pageerror',e=>ok(false,'skriptfel: '+e.message));if(sen)await p.addInitScript(s=>{localStorage.setItem('mp-senast',JSON.stringify(s));localStorage.setItem('mattespel-brak-v1',JSON.stringify({stars:{a:3}}))},sen);return p;};
const nu=p=>p.evaluate(()=>{const s=document.querySelector('.omr.nu');return s?s.dataset.o:''});
ok(!/\ddvh/.test(fs.readFileSync('amne.css','utf8')),'ingen höjd följer adressfältet (dvh)');
ok(!/--f\b|class="(fk|ov)"[^>]*style/.test(fs.readFileSync('amne.css','utf8')+fs.readFileSync(S+'/index.html','utf8')),'inga färgade kort eller sidor');
await Promise.all([
(async()=>{for(const[w,h]of[[360,640],[390,844],[768,1024],[1024,768],[1366,650]]){const p=await ny(w,h,true);await p.goto(U);
  const r=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),k=[...document.querySelectorAll('.fk')],titta=()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.am b,.am h2,.am small')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).length===0;
    const u={falt:k.filter(e=>R(e).bottom<=innerHeight).length,av:k.length,hem:titta(),omr:[]};k.forEach(e=>{e.click();if(!titta()||!document.querySelector('.omr.nu .ov'))u.omr.push(e.dataset.o);});return u;});
  ok(r.falt>=(h<700&&w<700?6:r.av)&&r.hem&&!r.omr.length,`${w}×${h}: ${r.falt} av ${r.av} fält syns direkt, inget sticker ut ${r.omr}`);
  await p.goto(U);await p.click('.visa');ok(await p.locator('.omr .ov:visible').count()===await p.locator('.omr .ov').count(),`${w}: Visa alla`);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+': listan ryms');await p.context().close();}})(),
(async()=>{const p=await ny(390,844,false);await p.goto('http://localhost:8765/');await p.click(`a.amnek[href="${S}/"]`);const f=await p.locator('.fk').evaluateAll(e=>e.map(x=>x.dataset.o));
  await p.click(`.fk[data-o=${f[4]}]`);await p.waitForTimeout(500);ok(await nu(p)===f[4]&&p.url().endsWith('#'+f[4]),'tryck öppnar området, med animation');
  await p.click('.omr.nu .ov');await p.waitForURL(u=>!u.pathname.startsWith('/'+S));await p.waitForSelector('.mph-bk');await p.click('.mph-bk');await p.waitForURL('**/'+S+'/#*');await p.waitForTimeout(300);ok(await nu(p)===f[4],'← i övningen leder tillbaka till området');
  await p.click('.mph-bk');await p.waitForTimeout(500);ok(await nu(p)===''&&!p.url().includes('#'),'← i sidhuvudet leder till fälten');await p.goBack();ok(new URL(p.url()).pathname==='/','och sedan till startsidan');
  await p.goto(U+'#'+f[2]);await p.waitForTimeout(200);ok(await nu(p)===f[2],'länk direkt till ett område');await p.click(`.omr.nu .byt [data-o=${f[1]}]`);await p.waitForTimeout(200);ok(await nu(p)===f[1],'byt område');await p.click('.omr.nu .up');await p.waitForTimeout(600);ok(await nu(p)===''&&await p.evaluate(()=>location.hash===''),'‹ efter en direktlänk');
  await p.focus('.fk');await p.keyboard.press('Enter');await p.waitForTimeout(500);ok(await nu(p)===f[0],'tangentbord');await p.context().close();})(),
(async()=>{const p=await ny(1280,760,true,[{u:'ovriga/europa/',t:'Europa'},{u:'klockan/',t:'Klockan'}]);await p.goto(U);if(S==='matte'){ok(await p.textContent('.forts b')==='Klockan','Fortsätt visar den senaste matteövningen');ok(await p.locator('.fk .stj').count()===1&&(await p.textContent('.fk[data-o=brak] .stj'))==='⭐ 3','stjärnor visas bara där det finns några');await p.click('.forts');ok(p.url().endsWith('/klockan/'),'Fortsätt öppnar övningen');}
  const q=await ny(1280,760,true);await q.goto(U);ok(!await q.locator('.forts').isVisible(),'ny elev: ingen Fortsätt-knapp');const l=await q.locator('.ov').evaluateAll(e=>e.map(a=>a.getAttribute('href')));ok(new Set(l).size===l.length&&l.every(h=>fs.existsSync(h+'index.html')),l.length+' övningar, alla finns');})()
].map(x=>x.catch(e=>ok(false,'avbröts: '+e.message.slice(0,300)))));
// menyerna utan områden: allt ryms, stjärnor och spel som startar på samma sida
await Promise.all(['spel','verktyg'].map(async s=>{for(const[w,h]of[[360,640],[1280,760]]){const p=await ny(w,h,true);await p.addInitScript(()=>localStorage.setItem('mattespel-rutjakten-v1','{}'));await p.goto(`http://localhost:8765/${s}/`);
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ov b,.ov small')].every(e=>e.scrollWidth<=e.clientWidth+1)),s+' '+w+': allt ryms');
  const l=await p.locator('a.ov').evaluateAll(e=>e.map(a=>new URL(a.href).pathname));ok(l.every(h=>fs.existsSync('.'+h+'index.html')),s+': länkarna finns');
  if(s==='spel'){for(const id of['Bub','Tower','Mem','Tug','Frog']){await p.goto('http://localhost:8765/spel/');await p.click('#btn'+id);ok(!await p.locator('#menu').isVisible(),id+' öppnas');}}await p.context().close();}}));
await b.close();console.log(fel?fel+' FEL':'Allt gick bra');process.exit(fel?1:0);})();
