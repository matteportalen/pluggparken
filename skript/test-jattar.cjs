/* Provar Jättarna i rymden (ovriga/rymdlabbet/#jattar). Kräver en webbserver i repots rot: python3 -m http.server 8765
   node skript/test-jattar.cjs */
const {chromium}=require('playwright');const URL='http://localhost:8765/ovriga/rymdlabbet/';let fel=0;
const ok=(n,v,x='')=>{console.log((v?'  ok  ':'  FEL ')+n+(v?'':' '+JSON.stringify(x)));if(!v)fel++;};
async function ny(b,o={},init){const c=await b.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce',...o});await c.addInitScript(()=>{window.__spelat=[];window.__sagt=[];
    HTMLMediaElement.prototype.play=function(){window.__spelat.push(this.src);window.__a=this;return Promise.resolve();};if(window.speechSynthesis)speechSynthesis.speak=u=>window.__sagt.push(u.text);});if(init)await c.addInitScript(init);
  const p=await c.newPage();p.fel=[];p.on('pageerror',e=>p.fel.push(e.message));p.on('response',r=>r.status()>=400&&p.fel.push(r.status()+' '+r.url()));await p.goto(URL+'#jattar');await p.waitForFunction(()=>window.__jattar&&document.querySelector('.j-lista'),null,{timeout:30000});await p.waitForTimeout(400);p.t=n=>p.evaluate(n);p.txt=()=>p.innerText('.j-text');return p;}
const vanta=(p,f,a)=>p.waitForFunction(f,a,{timeout:20000}).then(()=>true,()=>false);
const drag=(p,v)=>p.evaluate(v=>{const r=document.querySelector('.j-ner input');r.value=v;r.dispatchEvent(new Event('input'));},v);

const P={
async resan(b){const p=await ny(b);ok('börjar på jorden',/Jorden/.test(await p.txt()));
  await p.click('[data-r=nas]');ok('nästa går till Jupiter',await vanta(p,()=>__jattar.vald===1));
  await p.keyboard.press('ArrowRight');ok('piltangent',await vanta(p,()=>__jattar.vald===2));
  await p.click('.j-lista button:has-text("Betelgeuse")');ok('listan',await vanta(p,()=>__jattar.vald===9)&&/764 gånger/.test(await p.txt()),await p.txt());
  await p.click('[data-g=fakta]');ok('fakta fälls ut',/Ljuset tar tvärs över/i.test(await p.txt()));await p.click('[data-g=fakta]');
  await p.click('[data-g=ljud]');ok('rätt röstfil (UY Scuti har s12, Betelgeuse s9)',/jattar\/s9-1\.mp3/.test(await p.t(()=>__spelat.at(-1))));
  await drag(p,10);await p.waitForTimeout(200);await p.click('[data-g=ljud]');ok('UY Scuti spelar s12',/s12-1/.test(await p.t(()=>__spelat.at(-1))));
  await drag(p,16);ok('reglaget till TON 618',await vanta(p,()=>__jattar.vald===16)&&/172 000/.test((await p.txt()).replace(/\s/g,' ')));
  await p.click('[data-g=solen]');ok('zooma ut från solen landar rätt',await vanta(p,()=>__jattar.vald===16&&!__jattar.flyg));
  await p.click('[data-r=fart]');ok('farten sparas i gamla nyckeln',await p.t(()=>localStorage.getItem('pluggparken-resa-fart'))==='1.25');
  await p.keyboard.press('Escape');ok('Esc tillbaka till Rymdlabbet',await p.t(()=>document.getElementById('jattar').hidden&&!document.getElementById('home').hidden&&document.documentElement.style.overflow===''));ok('inga fel',!p.fel.length,p.fel);},
async guidad(b){const p=await ny(b);await p.click('[data-r=tur]');const F=[0,1,2,3,4,5,6,7,8,9,12,10,11,13,14,15,16,17];let bra=true;
  for(let i=0;i<F.length;i++){if(!await vanta(p,([n,f])=>__spelat.length===n+1&&__spelat[n].includes('/s'+f+'-1.mp3'),[i,F[i]])){bra=false;ok('replik '+i,false,await p.t(()=>__spelat));break;}
    if(i===3){await p.click('[data-r=tur]');ok('paus',await p.t(()=>__jattar.tur.paus));await p.click('[data-r=tur]');ok('fortsätt',await p.t(()=>!__jattar.tur.paus));await p.t(()=>__spelat.length=4);}
    await p.t(()=>window.__a.onended());}
  ok('hela resan spelar alla 18 repliker i rätt ordning',bra);ok('resan tar slut',await p.t(()=>!__jattar.tur));ok('inga fel',!p.fel.length,p.fel);},
async gissa(b){const p=await ny(b,{viewport:{width:390,height:844},hasTouch:true,isMobile:true});await p.click('[data-l=gissa]');ok('går inte att svara innan man gissat',await p.isDisabled('[data-r=visa]'));
  const G=[.8,15,9.6,1,10.8,3];for(let i=0;i<6;i++){await drag(p,G[i]);await p.click('[data-r=visa]');const t=await p.txt();ok('fråga '+(i+1)+': '+t.split('\n')[0],/gånger så bred som solen/.test(t)&&/[!]/.test(t),t);await p.click('.j-ner button');}
  const t=await p.txt();ok('sammanfattning med alla sex',/3 av 6/.test(t)&&['Sirius','Rigel','Betelgeuse','Sagittarius','Stephenson','M87'].every(x=>t.includes(x)),t);await p.click('[data-r=om]');ok('gissa igen',/Fråga 1 av 6/.test(await p.txt()));
  ok('inget sidledes skroll',await p.t(()=>document.documentElement.scrollWidth<=innerWidth));ok('inga fel',!p.fel.length,p.fel);},
async bytjamfor(b){const p=await ny(b);await p.click('[data-l=byt]');const V={'Sirius':/ingen planet/i,'Sagittarius A*':/dras in/,'Rigel':/Merkurius/,'Betelgeuse':/Slukar 4 av 8/,'UY Scuti':/Slukar 4 av 8/,'VY Canis Majoris':/Slukar 5 av 8/,'Stephenson 2-18':/Slukar 5 av 8[^]*Saturnus/,'TON 618':/Slukar 8 av 8/,'Solen':/Välj en stjärna/};
  for(const[k,r]of Object.entries(V)){await p.click(`[data-byt]:has-text("${k}")`);ok('byt till '+k,r.test(await p.txt()),await p.txt());}
  await p.click('[data-g=tts]');ok('uppläsning på begäran',await p.t(()=>__sagt.length)===1);
  await p.click('[data-l=jamfor]');ok('jämför Betelgeuse och solen',/764 gånger/.test(await p.txt()));await p.selectOption('[data-j=a]',{label:'Jorden'});await p.selectOption('[data-j=b]',{label:'Solen'});ok('solen och jorden: 109 och 1,3 miljoner',/109 gånger/.test(await p.txt())&&/1,3 miljoner/.test(await p.txt()),await p.txt());
  await p.selectOption('[data-j=a]',{label:'Solen'});ok('samma två gånger byter plats',await p.t(()=>__jattar.ja.a!==__jattar.ja.b));
  for(let i=0;i<12;i++)await p.click('[data-r=slump]');ok('slump ger alltid två olika',await p.t(()=>__jattar.ja.a!==__jattar.ja.b)&&!/NaN|undefined/.test(await p.txt()));
  await p.waitForTimeout(600);const q=await p.t(()=>{const k=[...__jattar.klot].sort((a,b)=>b.R-a.R)[0];return{x:k.x,y:k.y,k:k.k}});await p.mouse.move(q.x,q.y);await p.mouse.down();await p.mouse.move(q.x-80,q.y+20,{steps:5});await p.mouse.up();ok('går att dra',Math.abs((await p.t(k=>0,0))||(await p.evaluate(k=>__jattar.ja[k][0],q.k))+80)<12);ok('inga fel',!p.fel.length,p.fel);},
async reserv(b){const p=await ny(b,{},()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return/webgl/.test(t)?null:g.call(this,t,...a);};localStorage.setItem('pluggparken-resa-fart','2');});
  ok('sparad fart läses',/2×/.test(await p.innerText('[data-r=fart]')));await p.click('.j-lista button:has-text("Rigel")');ok('fungerar utan WebGL',await vanta(p,()=>__jattar.vald===7));await p.click('[data-l=byt]');await p.click('[data-byt="9"]');ok('byt utan WebGL',/Slukar 4/.test(await p.txt()));
  await p.click('[data-stang]');for(const id of ['dag','arstid','manfas','morker','storlek','avstand','ar','vikt','zoom','hal','himmel','liv']){const r=await p.evaluate(async id=>{if(!document.getElementById(id))return'saknas';LAB.show(id);await new Promise(r=>setTimeout(r,60));return document.getElementById(id).hidden?'dold':'ok';},id);if(r!=='saknas')ok('Rymdlabbet: '+id,r==='ok',r);}
  ok('inga fel',!p.fel.filter(x=>!/WebGL/i.test(x)).length,p.fel);}};
(async()=>{const vad=process.argv[2]?[process.argv[2]]:Object.keys(P);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});for(const k of vad){console.log(k);try{await P[k](b);}catch(e){ok(k+' avbröts',false,e.message.slice(0,300));}}await b.close();console.log(fel?fel+' fel':'Allt klart');process.exit(fel?1:0);})();
