/* Testar övningarna som bygger på ovning.js: tusentals uppgifter per nivå (facit godkänns, tomt svar godkänns inte, inga konstiga texter)
   och en genomspelad runda per nivå med fel svar. Kör: python3 -m http.server 8123, sedan node skript/test-ovning.cjs [mapp] */
const {chromium}=require("playwright");
const BAS=process.env.BAS||"http://localhost:8123/",SID=process.argv[2]?[process.argv[2]]:["talverkstan","huvudrakning","raknehandelser","kalendern","chansen","kluringar"],BILD=process.env.BILD;
let fel=0;const ok=(v,t)=>{if(!v){fel++;console.log("FEL:",t);}};
async function sida(b,s){
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"}),p=await c.newPage();p.on("pageerror",e=>ok(0,s+" "+e.message));
  await p.addInitScript(()=>{let O;Object.defineProperty(window,"Ovning",{get:()=>O,set:v=>{O=v;const st=v.start;v.start=o=>{window._o=o;st(o);};}});});
  await p.goto(BAS+s+"/");await p.waitForSelector(".lv");
  const r=await p.evaluate(()=>{const ut=[],T=v=>typeof v==="function"?v(G):v||"";let G,antal=0;
    for(const L of _o.nivaer){const ids=new Set();for(let n=0;n<1500;n++){let u;try{u=L.ny(n%6);}catch(e){ut.push(L.id+" "+e.message);break;}ids.add(u.id);antal++;
      for(;u;u=typeof u.steg==="function"?u.steg(G):u.steg){G={u,v:(u.ratt||[]).map(()=>""),p:[],d:{},klar:false,forsok:0};if(u.init)u.init(G);
        const h=T(u.fraga)+T(u.html)+(u.brickor||[]).map(b=>b.h||b.v).join();if(/undefined|NaN|null|\[object/.test(h))ut.push(L.id+" text: "+h.slice(0,200));
        if(u.ratt&&u.ratt.some(x=>!Number.isInteger(x)||x<0||x>9999))ut.push(L.id+" svar "+u.ratt);
        if(u.ordning&&!u.flera&&u.ordning.some(o=>u.brickor.filter(b=>b.v===o).length<u.ordning.filter(x=>x===o).length))ut.push(L.id+" bricka saknas "+u.id);
        if(u.visa){const k0=!(u.tom&&u.tom(G))&&u.kolla(G);if(k0)ut.push(L.id+" rätt från början "+u.id);u.visa(G);if(!u.kolla(G))ut.push(L.id+" facit fel "+u.id);if(u.tom&&u.tom(G))ut.push(L.id+" facit tomt "+u.id);const f=T(u.forkl);if(/undefined|NaN/.test(f)||!f)ut.push(L.id+" förkl "+f);}
        else if(typeof u.forkl!=="function"&&(!u.forkl||/undefined|NaN/.test(u.forkl)))ut.push(L.id+" förkl "+u.forkl);
        if(ut.length>12)return{ut,antal};}}
      if(ids.size<10)ut.push(`${L.id} bara ${ids.size} olika uppgifter`);}
    return{ut,antal};});
  ok(!r.ut.length,s+"\n  "+r.ut.join("\n  "));
  const niv=await p.$$eval(".lv",x=>x.map(e=>e.dataset.l));
  for(const l of niv){await p.click(`.lv[data-l="${l}"]`);let v=0,forst=true;
    for(;;){if(await p.$("#result:not([hidden])"))break;if(++v>60){ok(0,s+l+" fastnar");break;}
      if(await p.$("#next:not([hidden])")){if(BILD&&v<4)await p.screenshot({path:`${BILD}/${s}${l}b.png`});await p.click("#next");continue;}
      const br=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(br<=0,`${s}${l} rinner över ${br}px`);
      const liten=await p.$$eval("#game button",x=>x.filter(e=>e.offsetParent&&e.offsetHeight<46&&!e.matches(".back")).map(e=>e.className+e.offsetHeight));ok(!liten.length,`${s}${l} små knappar ${liten.slice(0,2)}`);
      if(BILD&&v===1)await p.screenshot({path:`${BILD}/${s}${l}a.png`,fullPage:true});
      const felSvar=forst;forst=false;
      if(felSvar){ // ett fel svar som ger ledtråd
        await p.evaluate(()=>{const G=Ovning.G,u=G.u;if(u.ratt)G.v=u.ratt.map(x=>String(x+1));else if(u.flera)G.p=u.ordning.map((_,i)=>u.brickor.map((b,j)=>(b.till+1)%3===i?j:-1).filter(j=>j>=0));else if(u.platser){const n=u.brickor.length;G.p=Array.from({length:u.platser},(_,i)=>(i));const W=u.ordning.every((o,i)=>u.brickor[i].v===o);if(W)G.p.reverse();}else{const k=u.kolla;u.kolla=()=>{u.kolla=k;return false;};const t=u.tom,ti=u.tips;u.tom=null;u.tips=G=>{u.tom=t;u.tips=ti;return"Test";};}Ovning._test.kolla();});
        const fb=await p.$eval("#feedback",e=>e.className+"|"+e.textContent);ok(/fel\|.{4,}/.test(fb)||/ok/.test(fb),`${s}${l} ingen ledtråd: ${fb}`);ok(!/undefined|NaN/.test(fb),fb);
        if(BILD)await p.screenshot({path:`${BILD}/${s}${l}c.png`,fullPage:true});if(/ok/.test(fb))continue;}
      const typ=await p.evaluate(()=>{const u=Ovning.G.u;return u.ratt?"r":u.platser?"b":"t";});
      if(typ==="r"){const n=await p.evaluate(()=>Ovning.G.u.ratt.length);for(let i=0;i<n;i++){await p.click(`[data-r="${i}"]`);for(let k=0;k<4;k++)await p.click('[data-k="del"]');for(const t of await p.evaluate(i=>String(Ovning.G.u.ratt[i]),i))await p.click(`[data-k="${t}"]`);}await p.click('[data-k="ok"]');}
      else if(typ==="b"){await p.evaluate(()=>{const G=Ovning.G;G.p=G.p.map(x=>G.u.flera?[]:null);Ovning._test.rita();});
        const plan=await p.evaluate(()=>{const u=Ovning.G.u,t=new Set();return u.flera?u.brickor.map((b,j)=>[j,b.till]):u.ordning.map((o,i)=>{const j=u.brickor.findIndex((b,j)=>b.v===o&&!t.has(j));t.add(j);return[j,i];});}),auto=await p.evaluate(()=>!!Ovning.G.u.auto);
        for(const[j,i]of plan){await p.click(`#bricklada [data-b="${j}"]`);if(!auto)await p.click(`[data-p="${i}"]`,{position:{x:8,y:8}});}await p.click("#klar");}
      else{ // tryck fram läget som facit har, genom riktiga knappar
        const mal=await p.evaluate(()=>{const G=Ovning.G,g={d:JSON.parse(JSON.stringify(G.d)),u:G.u};G.u.visa(g);return g.d;});
        const d=await p.evaluate(()=>JSON.parse(JSON.stringify(Ovning.G.d))),tr=async x=>p.click(`#stage [data-d="${x}"]`,{force:true}),jmf=async(a,b)=>{for(let j=0;j<b.length;j++)for(let k=0;k<Math.abs(b[j]-a[j]);k++)await tr(j+(b[j]>a[j]?"+":"-"));};
        if(s==="kalendern")for(const x of mal.v){if(!d.v.includes(x))await tr(x);}
        else if(s==="chansen"&&mal.a)for(let j=0;j<mal.a.length;j++){await tr("f"+mal.a[j]);await p.locator(`[data-d="s${j}"]`).dispatchEvent("click");}
        else if(s==="kluringar"&&mal.b)for(const x of mal.b)await tr(x);
        else if(s==="kluringar"&&mal.f)for(const x of mal.f){const y=x.split(",").map(Number);if(await p.$('#stage [data-d="0+"]')){await jmf(await p.evaluate(()=>Ovning.G.d.v.slice()),y);}else for(let r=0;r<2;r++)await tr(r+""+y[r]);await tr("+");}
        else if(s==="kluringar"&&l==="5")for(let k=0;k<Math.abs(mal.k[0]-d.k[0]);k++)await tr(">");
        else{const f=Object.keys(mal).find(k=>Array.isArray(mal[k]));await jmf(d[f],mal[f]);}
        await p.click("#klar");}
      const kl=await p.$eval("#feedback",e=>e.className+"|"+e.textContent);ok(/ok\|/.test(kl),`${s}${l} rätt svar godkändes inte: ${kl} ${await p.evaluate(()=>Ovning.G&&Ovning.G.u.id)}`);if(!/ok\|/.test(kl)){await p.click("#quit");break;}
    }
    if(await p.$("#result:not([hidden])")){const st=await p.evaluate(l=>JSON.parse(localStorage.getItem(_o.nyckel)).stars[l],l);ok(st===2,`${s}${l} stjärnor ${st}, väntat 2`);await p.click("#rHome");}
    else if(await p.$("#game:not([hidden])"))await p.click("#quit");
  }
  if(BILD)await p.screenshot({path:`${BILD}/${s}0.png`,fullPage:true});
  console.log(s,r.antal,"uppgifter,",niv.length,"nivåer spelade");await c.close();
}
(async()=>{const b=await chromium.launch();await Promise.all(SID.map(s=>sida(b,s).catch(e=>ok(0,s+" "+e.message.slice(0,400)))));await b.close();console.log(fel?fel+" fel":"Allt stämmer");process.exit(fel?1:0);})();
