/* Specialares startsida: rader, sök, filmens ruta, film från rutan, gamla länkar och tillbakavägar.
   Kräver en server på port 8765 i roten. Kör: node skript/test-specialare.cjs */
const {chromium}=require("playwright");const U=(process.env.BAS||"http://localhost:8765")+"/specialare/";let fel=0;
const ok=(v,t)=>{console.log((v?"ok   ":"FEL  ")+t);if(!v)fel++};
(async()=>{const b=await chromium.launch();
const ny=async(o={})=>{const p=await(await b.newContext({viewport:{width:1280,height:800},...o})).newPage();p.on("pageerror",e=>ok(false,"skriptfel: "+e.message));p.on("response",r=>r.status()>=400&&ok(false,r.status()+" "+r.url()));return p};
const H=p=>p.evaluate(()=>location.hash),pa=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.classList.contains("on")},s);
await Promise.all([
(async()=>{const p=await ny();const req=[];p.on("request",r=>req.push(r.url()));await p.goto(U);await p.waitForSelector(".fk");
 ok(!req.some(u=>/film\/|filmlib|three|svarthal\.js/.test(u)),"ingen film laddas på startsidan");
 const m=await p.evaluate(()=>{const L=new Set([...document.querySelectorAll('.fk[href^="#v/"]')].map(a=>a.getAttribute("href").slice(3)));return{sak:LEKTIONER.filter(l=>!L.has(l.id)).map(l=>l.id),oms:[...new Set([...document.querySelectorAll(".fk img")].map(i=>i.src))]}});
 ok(!m.sak.length,"alla lektioner finns i en rad "+m.sak);const br=await p.evaluate(async L=>{const u=[];await Promise.all(L.map(async x=>{(await fetch(x,{method:"HEAD"})).ok||u.push(x)}));return u},m.oms);ok(!br.length,"alla "+m.oms.length+" omslag finns "+br);
 await p.focus('#rad-djur .fk >> nth=1');await p.keyboard.press("Enter");await p.waitForSelector("#info.on");ok(await H(p)==="#v/hajar","Enter på ett kort öppnar filmens ruta");
 await p.keyboard.press("Escape");await p.waitForTimeout(150);ok(!await pa(p,"#info")&&await H(p)==="","Esc stänger rutan");ok(await p.evaluate(()=>document.activeElement.getAttribute("href"))==="#v/hajar","fokus tillbaka på kortet");
 await p.click('#rad-djur .fk >> nth=1');await p.click('#infoR a[href="#l/hajar/q"]');await p.waitForTimeout(300);ok(await pa(p,"#vy"),"quizet öppnas från rutan");await p.click("#vyX");await p.waitForTimeout(200);ok(await H(p)==="#v/hajar"&&await pa(p,"#info"),"✕ går tillbaka till rutan");
 await p.click('#infoR .i-rad a >> nth=0');await p.waitForTimeout(300);ok(/^#l\/hajar\/\d/.test(await H(p))&&await pa(p,"#vy"),"bildspelet öppnas");await p.keyboard.press("ArrowRight");await p.waitForTimeout(150);await p.keyboard.press("Escape");await p.waitForTimeout(200);ok(await H(p)==="#v/hajar","Esc i bildspelet går tillbaka till rutan");
 await p.click("#info .tum button >> nth=1");await p.click("#infoX");await p.waitForTimeout(150);ok(await p.evaluate(()=>[...document.querySelectorAll('.fk[href="#v/hajar"]')].every(e=>e.classList.contains("nej"))),"tummen ner syns på kortet");
 await p.click('.chip[data-k="historia"]');ok(await p.locator(".fk").count()===14&&!await p.isVisible("#hjalte"),"ämnesknappen visar en rutnätsvy");await p.click('.chip[data-k="Alla"]');ok(await p.isVisible("#hjalte"),"Alla visar startsidan igen");
 await p.fill("#sok","blixt");ok(/blixt/.test(await p.locator(".fk").first().getAttribute("href")),"sökning hittar blixt");await p.fill("#sok","zzzz");ok(await p.isVisible(".tomt"),"ingen träff förklaras");await p.click('[data-q="rymden"]');ok(await p.locator(".fk").count()>8,"förslaget söker");await p.fill("#sok","");
 await p.click('#rad-rymden .pil.h');await p.waitForTimeout(900);ok(await p.evaluate(()=>document.querySelector("#rad-rymden .rad-l").scrollLeft)>300&&await p.isVisible("#rad-rymden .pil.v"),"pilen bläddrar i raden");
 await p.click('.hj-prick button >> nth=0');ok(await p.textContent("#hjalte h2")==="Svarta hål","man kan bläddra i stora rutan");
 await p.click("#slump");await p.waitForTimeout(200);ok(/^#v\//.test(await H(p)),"Överraska mig öppnar en film");await p.goBack();await p.waitForTimeout(200);ok(!await pa(p,"#info"),"webbläsarens bakåt stänger rutan");
 await p.click(".myst");await p.waitForSelector("#ledB");ok(await H(p)!=="","Dagens mysterium öppnar ledtrådarna");await p.click("#vyX");await p.waitForTimeout(150);ok(await H(p)==="","✕ från mysteriet går till startsidan")})(),
(async()=>{for(const [h,s] of [["#v/hajar","#iF"],["#v/svartahal","#iF"],["#v/titanic","#iF"]]){const p=await ny();await p.goto(U+h);await p.click(s);await p.waitForSelector(".sh",{timeout:25000});await p.waitForTimeout(1500);ok(!await p.$(".f-ladd"),"filmen startar "+h);await p.keyboard.press("Escape");await p.waitForTimeout(900);ok(!await p.$(".sh")&&await H(p)===h&&await pa(p,"#info"),"Esc stänger filmen, rutan är kvar "+h);await p.close()}})(),
(async()=>{let p=await ny();await p.goto(U+"#l/vikingar");await p.waitForTimeout(500);ok(await pa(p,"#vy"),"gammal länk #l/ fungerar");await p.goto(U+"#g/optiska");await p.waitForTimeout(500);ok(await pa(p,"#gv"),"gammal länk #g/ fungerar");await p.click("#gvX");await p.waitForTimeout(200);ok(await H(p)==="","✕ i Prova själv går hem");
 await p.goto(U+"#g/svarthal");await p.waitForSelector("#gvB .sh, .sh",{timeout:25000});ok(true,"#g/svarthal startar filmen");await p.close();
 p=await ny();await p.route("**/filmlib.js*",r=>r.abort());await p.goto(U+"#v/hajar");await p.click("#iF");await p.waitForTimeout(700);ok(/kunde inte laddas/.test(await p.textContent(".f-ladd")||""),"nätfel förklaras");await p.close();
 p=await ny({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:"reduce"});await p.goto(U);await p.waitForTimeout(500);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"ingen sidoskroll på mobil");
 const sma=await p.evaluate(()=>[...document.querySelectorAll("#hem button,#hem a")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<44||r.width<44)}).map(e=>e.className+e.textContent.slice(0,12)));ok(!sma.length,"tryckytor på mobil "+sma);
 ok(await p.evaluate(()=>getComputedStyle(document.querySelector(".hj-bild")).animationName)==="none","minskad rörelse respekteras");await p.close()})()]);
await b.close();console.log(fel?fel+" fel":"Allt klart");process.exit(fel?1:0)})();
