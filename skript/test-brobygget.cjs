// Brobygget. Lokal server på port 8765; kräver Playwright.
const {chromium}=require('playwright');const assert=require('node:assert/strict');
const bild=process.env.BRO_BILDER;
(async()=>{const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await page.goto(process.env.BRO_URL||'http://127.0.0.1:8765/brobygget/');await page.waitForFunction(()=>window.__bro);assert.equal(await page.locator('#niv button').count(),10);
// Referensbroar: varje nivå går att klara, och tre stjärnor går att nå inom budgeten
const ref=await page.evaluate(()=>{const B=__bro,D=(g,st)=>{const o=[];for(let x=0;x<g;x+=st)o.push([x,0,x+st,0,'vag']);return o},mir=(g,a)=>a.concat(a.map(b=>[g-b[0],b[1],g-b[2],b[3],b[4]])),W=(g,m,y)=>{const o=[];for(let x=0;x<g;x+=2){o.push([x,0,x+1,y,m],[x+1,y,x+2,0,m]);if(x+2<g)o.push([x+1,y,x+3,y,m])}return o};
  const fall={1:{enkel:D(4,2),bast:[...D(4,1),[0,2,1,0,'tra'],[4,2,3,0,'tra']]},2:{enkel:D(6,2),bast:[...D(6,2),[0,2,2,0,'tra'],[6,2,4,0,'tra']]},
   3:{enkel:D(8,2),bast:[...D(8,2),[4,2,2,0,'tra'],[4,2,4,0,'tra'],[4,2,6,0,'tra'],...W(8,'tra',-2)]},4:{enkel:D(8,2),bast:[...D(8,2),...W(8,'tra',2),...W(8,'tra',-2)]},
   5:{enkel:D(10,2),bast:[...D(10,2),...W(10,'stal',-2),[0,2,2,0,'stal'],[10,2,8,0,'stal']]},6:{enkel:D(12,2),bast:[...D(12,2),...mir(12,[[0,-3,2,0,'rep'],[0,-3,4,0,'rep'],[0,-3,4,-2,'rep'],[4,-2,5,-2,'tra'],[4,-2,4,0,'tra']]),[4,0,5,-2,'tra'],[5,-2,6,0,'tra'],[6,0,7,-2,'tra'],[7,-2,8,0,'tra'],[5,-2,7,-2,'tra']]},
   7:{enkel:D(10,2),bast:[...D(10,2),...W(10,'stal',2),[0,2,1,2,'stal'],[9,2,10,2,'stal'],...mir(10,[[0,-3,2,0,'rep'],[0,-3,4,0,'rep']])]},
   8:{enkel:[[0,0,3,-1,'vag'],[3,-1,6,-2,'vag'],[6,-2,8,-2,'vag']],bast:[[0,0,3,-1,'vag'],[3,-1,6,-2,'vag'],[6,-2,8,-2,'vag'],[0,2,2,1,'stal'],[2,1,3,-1,'stal'],[0,0,2,1,'stal'],[2,1,3,1,'stal'],[0,2,3,1,'stal'],[3,1,3,-1,'stal'],[3,1,6,0,'stal'],[3,-1,6,0,'stal'],[6,0,6,-2,'stal'],[6,0,8,0,'stal'],[6,-2,8,0,'stal'],[6,0,8,-2,'stal'],[0,0,2,-2,'stal'],[2,-2,3,-1,'stal'],[2,-2,5,-3,'stal'],[5,-3,3,-1,'stal'],[5,-3,6,-2,'stal'],[5,-3,7,-3,'stal'],[7,-3,6,-2,'stal'],[7,-3,8,-2,'stal']]},
   9:{enkel:D(12,2),bast:[...D(12,2),[4,2,2,0,'stal'],[4,2,4,0,'stal'],[4,2,6,0,'stal'],[8,2,6,0,'stal'],[8,2,8,0,'stal'],[8,2,10,0,'stal'],...W(12,'tra',-2)]},
   10:{enkel:D(14,2),bast:[...D(14,2),[7,-4,3,-2,'rep'],[7,-4,5,-2,'rep'],[7,-4,9,-2,'rep'],[7,-4,11,-2,'rep'],[7,-4,4,0,'rep'],[7,-4,10,0,'rep'],[7,2,6,0,'stal'],[7,2,8,0,'stal'],[7,2,5,1,'stal'],[5,1,6,0,'stal'],[5,1,4,0,'stal'],[7,2,9,1,'stal'],[9,1,8,0,'stal'],[9,1,10,0,'stal'],...W(14,'stal',-2),...W(14,'tra',1)]}};
  const ut={};for(const l in fall){const n=B.NIV[l],f=fall[l];for(const b of f.bast){const L=Math.hypot(b[2]-b[0],b[3]-b[1]);if(L>B.MAT[b[4]].max+1e-6||!n.mat.includes(b[4]))throw Error('ogiltig balk nivå '+l+': '+b)}
    ut[l]={mal:n.mal,kr:n.kr,enkel:B.prov(n,f.enkel,n.mal).klarade,bast:B.prov(n,f.bast,n.mal).klarade,pris:B.kostnad(f.bast)}}
  // Trästöttor ska slå vägstöttor (asfalt är ingen stöttepelare)
  ut.traVsVag={tra:B.prov(B.NIV[2],[...D(6,2),[0,2,2,0,'tra'],[6,2,4,0,'tra']],0).klarade,vag:B.prov(B.NIV[2],[...D(6,2),[0,2,2,0,'vag'],[6,2,4,0,'vag']],0).klarade};
  return ut});
const {traVsVag,...nivRef}=ref;
assert(traVsVag.tra>traVsVag.vag,`trästöttor (${traVsVag.tra}) ska vara starkare än vägstöttor (${traVsVag.vag})`);
for(const l in nivRef){const r=nivRef[l];assert(r.pris<=r.kr,`nivå ${l}: referensbron kostar ${r.pris} av ${r.kr}`);assert(r.bast>=r.mal+2,`nivå ${l}: tre stjärnor går inte (${r.bast} mot ${r.mal+2})`);if(l>1)assert(r.enkel<r.mal,`nivå ${l}: bara väg ska inte räcka`)}
assert.equal(nivRef[1].enkel,2);console.log('alla sju nivåer: tre stjärnor går inom budget, bara väg räcker inte efter nivå 1, trä > asfalt OK',JSON.stringify(Object.values(nivRef).map(r=>r.pris+'/'+r.kr)));
// Bygga för hand på nivå 1
await page.locator('#niv button').first().click();await page.waitForFunction(()=>__bro.G&&__bro.V.s>10);
const pt=(x,y)=>page.evaluate(([x,y])=>{const c=document.querySelector('#cv'),r=c.getBoundingClientRect(),d=c.width/r.width;return{x:r.left+__bro.X(x)/d,y:r.top+__bro.Y(y)/d}},[x,y]);
const dra=async(a,b)=>{const p=await pt(...a),q=await pt(...b);await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move((p.x+q.x)/2,(p.y+q.y)/2,{steps:4});await page.mouse.move(q.x,q.y,{steps:4});await page.mouse.up()};
const bal=()=>page.evaluate(()=>__bro.G.bal.map(b=>b.join()));
await dra([0,0],[3,0]);await dra([3,0],[4,0]);assert.deepEqual(await bal(),['0,0,3,0,vag','3,0,4,0,vag']);assert.match(await page.locator('#kTxt').textContent(),/80 av 240/);console.log('dra väg mellan punkter, kostnad 80 kr OK');
await dra([0,0],[3,0]);assert.equal((await bal()).length,2);await dra([2,-2],[3,-2]);assert.equal((await bal()).length,2);console.log('dubbla balkar och start i tomma luften avvisas OK');
await page.locator('[data-v="tra"]').click();await dra([0,2],[1,0]);assert.deepEqual((await bal()).sort(),['0,0,1,0,vag','0,2,1,0,tra','1,0,3,0,vag','3,0,4,0,vag'],'stöttan mitt på vägen ska dela vägen');await dra([4,2],[3,0]);assert.equal((await bal()).length,5);
await page.locator('[data-v="sudda"]').click();const m=await pt(.5,1);await page.mouse.click(m.x,m.y);assert.equal((await bal()).length,4);await page.locator('[data-a="angra"]').click();assert.equal((await bal()).length,5);console.log('trä, sudda och ångra OK');
await page.locator('[data-v="vag"]').click();const foreBud=await bal();await page.evaluate(()=>{__bro.G.niv.kr=140});await dra([0,0],[0,-3]);assert.equal((await bal()).length,foreBud.length);assert.match(await page.locator('#expl').textContent(),/Pengarna räcker inte/);await page.evaluate(()=>{__bro.G.niv.kr=240});console.log('budgeten stoppar för dyra balkar OK');
const vantat=await page.evaluate(()=>__bro.prov(__bro.G.niv,__bro.G.bal,__bro.G.niv.mal).klarade);assert(vantat>=3);
if(bild)await page.locator('#game').screenshot({path:bild+'/bro-bygg.png'});
// Testa: däck + stöttor ska bära moped, bil och minibuss men inte elefanten
await page.click('#bTesta');await page.click('#bFort');if(bild){await page.waitForFunction(()=>__bro.G.W.ford&&__bro.G.W.ford.b.x>1.2);await page.locator('#game').screenshot({path:bild+'/bro-prov.png'})}
await page.waitForFunction(()=>__bro.G.pr&&__bro.G.pr.fas==='slut',null,{timeout:60000});const res=await page.evaluate(()=>({kl:__bro.G.pr.klarade,st:JSON.parse(localStorage.getItem('mattespel-brobygget-v1'))}));
assert.equal(res.kl,vantat);assert.equal(res.st.stars[1],3);assert.equal(res.st.rek[1],vantat);assert.equal(res.st.bro[1].length,5);assert.match(await page.locator('#pExpl').textContent(),/Din bro bar en .+ på \d+ ton/);assert(await page.locator('#bNasta').isVisible());console.log('provet i sidan stämmer med motorn, 3 stjärnor, rekord och bron sparade OK:',(await page.locator('#pExpl').textContent()).slice(3,90));
if(bild)await page.locator('#game').screenshot({path:bild+'/bro-klar.png'});
await page.click('#bBygg');assert(await page.locator('#byggUI').isVisible());assert(await page.evaluate(()=>__bro.G.mark&&__bro.G.mark.forst!=null));
// Bara en halv väg: fordonet faller, tydligt besked
await page.locator('[data-a="rensa"]').click();await page.locator('[data-a="rensa"]').click();assert.equal((await bal()).length,0);await page.locator('[data-v="vag"]').click();await dra([0,0],[2,0]);await page.click('#bTesta');await page.click('#bFort');await page.waitForFunction(()=>__bro.G.pr.fas==='slut',null,{timeout:60000});assert.match(await page.locator('#pExpl').textContent(),/föll i vattnet|brast/);assert(await page.locator('#bNasta').isHidden());console.log('halv bro ger tydligt besked OK:',(await page.locator('#pExpl').textContent()).slice(0,60));
// Byta material: dra eller tryck med ett annat material på en balk. Spegla: andra halvan byggs likadan, och Ångra tar bort allt på en gång
await page.click('#bBygg');await page.evaluate(()=>{__bro.starta(5);__bro.satt([])});await page.waitForFunction(()=>__bro.G.l===5);await page.locator('[data-v="vag"]').click();await dra([0,0],[2,0]);await dra([2,0],[4,0]);
await page.locator('[data-v="tra"]').click();await dra([0,2],[2,0]);await page.locator('[data-v="stal"]').click();await dra([0,2],[2,0]);assert.deepEqual((await bal()).sort(),['0,0,2,0,vag','0,2,2,0,stal','2,0,4,0,vag'],'stål över trä ska byta material');
await page.locator('[data-v="tra"]').click();{const q=await pt(1,1);await page.mouse.click(q.x,q.y)}assert((await bal()).includes('0,2,2,0,tra'),'tryck på en balk ska byta material');
await page.locator('[data-a="spegla"]').click();{const nu=(await bal()).map(q=>q.split(','));assert.equal(nu.length,6);for(const q of nu)assert(nu.some(o=>o[4]===q[4]&&((+o[0]===10-q[0]&&+o[2]===10-q[2]&&o[1]===q[1]&&o[3]===q[3])||(+o[0]===10-q[2]&&+o[2]===10-q[0]&&o[1]===q[3]&&o[3]===q[1]))),'spegelbild saknas: '+q)}
await page.locator('[data-a="angra"]').click();assert.equal((await bal()).length,3);await page.evaluate(()=>{__bro.starta(8)});assert.equal(await page.locator('[data-a="spegla"]').count(),0);console.log('byta material, spegla och ångra OK');
// Tryck och drag: på en rak trävägsbro med stöttor trycks stöttorna ihop, och en vajer kan bara dras
{const ty=await page.evaluate(()=>{const B=__bro,W=MPFack.nyVarld(B.NIV[2],[[0,0,2,0,'vag'],[2,0,4,0,'vag'],[4,0,6,0,'vag'],[0,2,2,0,'tra'],[6,2,4,0,'tra']]);for(let i=0;i<120;i++)MPFack.steg(W,6);const V=MPFack.nyVarld(B.NIV[6],[[0,0,2,0,'vag'],[0,-3,2,0,'rep']]);for(let i=0;i<120;i++)MPFack.steg(V,6);return{stotta:W.b[3].T,vajer:V.b[1].T}});assert(ty.stotta<0,'stöttan ska tryckas ihop');assert(ty.vajer>0,'vajern ska dras')}console.log('tryck och drag får rätt tecken OK');
// Hem: stjärnor och rekord syns, sparad bro finns kvar
await page.evaluate(()=>hem());assert.match(await page.locator('#niv button').first().textContent(),/Bar .+ ton/);await page.locator('#niv button').nth(5).click();await page.waitForFunction(()=>__bro.G&&__bro.G.l===6);assert.equal(await page.locator('#verk [data-v]').count(),5);if(bild){await page.locator('#game').screenshot({path:bild+'/bro-hang.png'});for(const [idx,nm] of [[7,'bro-back.png'],[8,'bro-tvao.png'],[9,'bro-sned.png']]){await page.evaluate(()=>hem());await page.locator('#niv button').nth(idx).click();await page.waitForFunction(l=>__bro.G&&__bro.G.l===l,idx+1);await page.locator('#game').screenshot({path:bild+'/'+nm})}}
for(const [w,h] of [[390,844],[375,667],[1024,768]]){await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);const o=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,w:innerWidth}));assert(o.doc<=o.w,'sidledsscroll vid '+w);if(bild&&w===390)await page.screenshot({path:bild+'/bro-mobil.png',fullPage:true})}console.log('390, 375 och 1024 px utan sidledsscroll OK');
await page.evaluate(()=>hem());if(bild)await page.screenshot({path:bild+'/bro-hem-mobil.png',fullPage:true});
assert.deepEqual(errors,[]);console.log('inga JS-fel');await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
