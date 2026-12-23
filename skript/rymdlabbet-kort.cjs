/* Bilderna till korten på Rymdlabbets startsida, tagna ur övningarna. Kräver webbserver i roten (port 8765) och Pillow.
   node skript/rymdlabbet-kort.cjs [id …]   Skriver ovriga/rymdlabbet/kort/<id>.webp (800 × 450; hem.webp är 1600 × 900) */
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os');
const ROT=path.join(__dirname,'..'),UT=ROT+'/ovriga/rymdlabbet/kort/',TMP=fs.mkdtempSync(os.tmpdir()+'/rkort-'),B='http://localhost:8765/ovriga/';
/* [adress, det som fotas, x, y, bredd som andel av fotot, förberedelse, väntan] */
const klick=t=>`[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.includes(${JSON.stringify(t)}))?.click()`,drag=(id,v)=>`(()=>{const r=document.getElementById('${id}');r.value=${v};r.dispatchEvent(new Event('input'))})()`;
const V={
 hem:['rymdlabbet/','#rh',.5,.5,1,"document.querySelector('.rh-tx').style.visibility='hidden';document.head.insertAdjacentHTML('beforeend','<style>.rh::after{display:none}.rh{height:900px!important}</style>')",4000],
 dag:['rymdlabbet/#dag','#jorden3',.33,.46,.62,"__jorden.D.doy=80;__jorden.D.kl=9;document.head.insertAdjacentHTML('beforeend','<style>.o-topp,.o-sida,.o-ner,.o-namnen,.o-prick{visibility:hidden}</style>')",3000],
 arstid:['rymdlabbet/#arstid','#jorden3',.36,.42,.74,"__jorden.A.doy=172;__jorden.A.rort=true;document.head.insertAdjacentHTML('beforeend','<style>.o-topp,.o-sida,.o-ner,.o-namnen,.o-prick{visibility:hidden}</style>')",3000],
 manfas:['solsystemet/#jorden','body',.5,.46,.44,'',5000],
 morker:['rymdlabbet/#morker','#jorden3',.3,.42,.62,"__jorden.M.a=Math.PI;document.head.insertAdjacentHTML('beforeend','<style>.o-topp,.o-sida,.o-ner,.o-namnen,.o-prick{visibility:hidden}</style>')",3000],
 storlek:['rymdlabbet/#storlek','#sScroll',.42,.42,.62,klick('De små'),2500],
 ar:['rymdlabbet/#ar','#yCv',.5,.5,.72,klick('1 sekund = 10 dygn'),8200],
 vikt:['rymdlabbet/#vikt','.vikt .lanes',.5,1,1,"(e=>{e.style.transform='translateY(-120px)';e.classList.add('upp')})(document.querySelector('#laneB .pet'))",700],
 hal:['rymdlabbet/#hal','#hCv',.5,.5,.8,klick('Jättesvart')+';'+klick('Släpp en planet')+';'+klick('Skicka ljus'),1500],
 avstand:['rymdlabbet/','#rh',.5,.5,1,"document.querySelector('.rh-tx').style.visibility='hidden';document.head.insertAdjacentHTML('beforeend','<style>.rh::after{display:none}.rh{height:900px!important}</style>');setTimeout(()=>{const h=__hem;h.stopp();setTimeout(()=>{const s=h.P[5].m.position,k=h.K;k.clearViewOffset();k.fov=30;k.position.set(s.x*1.33+1.1,1.05,s.z*1.33+1.1);k.lookAt(s.x*.45-.4,-.1,s.z*.45);k.updateProjectionMatrix();h.rita();},300);},3000)",4200],
 himmel:['rymdlabbet/#himmel','#nCv',.47,.36,.8,'',2500],
 jattar:['rymdlabbet/#jattar','#jattar',.62,.42,.8,"document.head.insertAdjacentHTML('beforeend','<style>.j-topp,.j-text,.j-ner,#gCv{visibility:hidden}</style>');__jattar.u=9",5000]};
(async()=>{const ids=process.argv.length>2?process.argv.slice(2):Object.keys(V);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const id of ids){const[u,sel,x,y,w,js,vt]=V[id],p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:id==='hem'?1:1.5});await p.goto(B+u);await p.waitForTimeout(id==='jattar'?5000:3000);if(js)await p.evaluate(js);await p.waitForTimeout(vt);if(id==='avstand')await p.evaluate(()=>__hem.rita());const f=TMP+'/'+id+'.png';await p.locator(sel).first().screenshot({path:f,timeout:25000});await p.close();
  const W=id==='hem'?1600:800;execFileSync('python3',['-c',`import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB');b,h=im.size;x,y,w=map(float,sys.argv[3:6]);bw=min(b*w,h*16/9);bh=bw*9/16
x0=max(0,min(b*x-bw/2,b-bw));y0=max(0,min(h*y-bh/2,h-bh))
im.resize((${W},${W*9/16}),Image.LANCZOS,box=(x0,y0,x0+bw,y0+bh)).save(sys.argv[2],quality=80,method=6)`,f,UT+id+'.webp',x,y,w].map(String));console.log(id);}
 await b.close();fs.rmSync(TMP,{recursive:true});})();
