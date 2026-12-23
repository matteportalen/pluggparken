// Listade ämnessidor (lista.css, lista.js). Kör: node skript/test-lista.cjs matte   (kräver en server, BASE eller http://localhost:8765)
const{chromium}=require('playwright');const S=process.argv[2]||'matte',BAS=process.env.BASE||'http://localhost:8765';let fel=0;const ok=(v,t)=>{if(!v){fel++;console.log('FEL '+t)}};
(async()=>{const b=await chromium.launch();await Promise.all([[320,640],[390,844],[820,1180],[1280,800]].flatMap(([w,h])=>['ljus','mork'].map(async tema=>{
  const p=await b.newPage({viewport:{width:w,height:h}}),n=`${w} ${tema}`;p.on('pageerror',e=>ok(0,n+' '+e.message));p.on('response',r=>ok(r.status()<400,'saknas '+r.url()));
  await p.addInitScript(t=>{localStorage.setItem('pluggparken-tema',t);localStorage.setItem('mattespel-brak-v1',JSON.stringify({stars:{a:3,b:2}}));},tema);
  await p.goto(`${BAS}/${S}/`);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const k=[...document.querySelectorAll('.lista .card')];return{bred:document.documentElement.scrollWidth-innerWidth,hojd:document.documentElement.scrollHeight,laga:k.filter(c=>c.getBoundingClientRect().height<48).length,
    ut:k.filter(c=>{const g=c.closest('.lg').getBoundingClientRect();return[...c.querySelectorAll('b,.stj,.chev')].some(e=>{const q=e.getBoundingClientRect();return q.right>g.right||q.left<g.left||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display==='block'})}).map(c=>c.querySelector('b').textContent),
    delad:[...document.querySelectorAll('.lg')].filter(g=>g.getClientRects().length>1).length,stj:[...document.querySelectorAll('.stj')].map(e=>e.closest('a').getAttribute('href')+e.textContent),lapp:document.querySelectorAll('.mph-stj').length}});
  ok(r.bred<=0,n+' för bred');ok(!r.laga,n+' låga rader');ok(!r.ut.length,n+' text utanför: '+r.ut);ok(!r.delad,n+' grupp delad mellan spalter');ok(r.lapp===0,n+' gamla stjärnlappar');
  if(S==='matte')ok(r.stj.join()==='brak/⭐ 5',n+' stjärnor: '+r.stj);console.log(n,'höjd',r.hojd);
  if(w===390&&tema==='ljus'){const L=await p.$$eval('.lista .card',a=>a.map(x=>x.href));ok(new Set(L).size===L.length,'dubblett');for(const l of L)ok((await p.request.get(l)).ok(),'död länk '+l);console.log(L.length,'övningar');
    await p.click('.lista .card >> nth=3');await p.waitForURL(u=>!u.pathname.startsWith('/'+S+'/'));await p.click('.mph-bk');await p.waitForURL(`**/${S}/`);}
  if(process.env.BILD)await p.screenshot({path:`${process.env.BILD}/lista-${w}-${tema}.png`,fullPage:w>=820});await p.close();})));
await b.close();console.log(fel?fel+' FEL':'Allt gick bra');process.exit(fel?1:0)})();
