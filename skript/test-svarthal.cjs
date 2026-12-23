/* Svarta hål i Rymdlabbet: händelsehorisonten syns, sväljer det som når den och släpper det som vänder utanför. Kräver server på 8765. */
const{chromium}=require("playwright");let fel=0;const ok=(v,t)=>{if(!v)fel++;console.log((v?"  ok  ":"  FEL ")+t)};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:860}});p.on("pageerror",e=>ok(false,e.message));await p.goto("http://localhost:8765/ovriga/rymdlabbet/#hal");await p.waitForFunction("window.__hal");await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const H=__hal,o={};H.paus();for(const O of H.HOBJ){H.satt(O);let kvar=0;for(let i=0;i<40;i++){H.tom();document.getElementById("hPlanet").click();for(let t=0;t<1200&&H.b.length;t++)H.hStep(1/60);kvar+=H.b.length}
  const lj=y=>{H.tom();const l=H.ljus(y);for(let t=0;t<200&&!l.dead;t++)H.hStep(1/60);return l.dead?null:Math.abs(Math.atan2(l.vy,l.vx)*57.3)};
  /* rakt in mot mitten, och en snabb förbi på lagom avstånd */
  const kast=(x,y,vx,vy)=>{H.tom();H.hPlanet(x,y,vx,vy);const b=H.b[0];for(let t=0;t<900&&H.b.length;t++)H.hStep(1/60);return{slut:!!b.slut,min:b.min}};
  o[O.k]={kvar,nara:lj(2.3*O.bk),strax:lj(3*O.bk),langt:lj(.8),in:kast(.8,.01,-.2,0),ut:kast(1.2,O.rr*3+.12,-1.3,0),rs:O.rs}}H.tom();H.kor();return o});console.log(JSON.stringify(r));
ok(r.sol.kvar>=36,"runt solen stannar planeterna kvar: "+r.sol.kvar+" av 40");ok(r.hal.kvar>=36,"lika tungt hål, långt bort: "+r.hal.kvar+" av 40");ok(r.jatte.kvar>=15&&r.jatte.kvar<40,"jättehålet sväljer några: "+(40-r.jatte.kvar)+" av 40");
for(const k of["hal","jatte"]){ok(r[k].in.slut,k+": rakt in slukas");ok(!r[k].ut.slut&&r[k].ut.min>r[k].rs,k+": snabb förbi kommer undan");ok(r[k].nara===null,k+": ljus innanför 2,6 rs fångas");ok(r[k].strax!==null&&r[k].strax>30,k+": ljus strax utanför böjs kraftigt men kommer ut");ok(r[k].langt<25,k+": långt bort böjs det lite")}
await b.close();console.log(fel?fel+" FEL":"Allt gick bra");process.exit(fel?1:0)})();
