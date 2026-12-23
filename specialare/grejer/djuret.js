/* Hitta djuret: riktiga foton av djur som gömmer sig. Zooma och leta, och se sedan vilket knep djuret använder.
   m är djurets mitt och r radien runt det, i bildens egna pixlar. Fotona ska vara svåra (se docs/specialare-filmer.md). */
(function(){
const {lugn,ram,glid,pling}=GX,kl=(v,a,b)=>Math.max(a,Math.min(b,v)),P2=Math.PI*2;
const B=[
 {src:"snoleopard1.jpg",w:1280,h:960,m:[618,458],r:46,d:"snöleoparden",tips:"Den tittar fram ur en glipa under berget.",knep:"Fläckar som bryter upp kroppen",f:"Snöleoparden bor högt upp i bergen i Asien. De grå fläckarna liknar stenar och skuggor, så ögat ser inte var kroppen börjar och slutar.",ant:"Foto: Ksuryawanshi · CC BY-SA 4.0 · Wikimedia Commons",l:""},
 {src:"djur-gecko.jpg",w:960,h:568,m:[450,280],r:190,d:"geckoödlan",tips:"Det som ser ut som en gren med lav är djuret.",knep:"Ingen skugga",f:"Mossgeckon bor på Madagaskar. Hudflikar längs kroppen ligger platt mot grenen och tar bort skuggan, som annars skulle avslöja den.",ant:"Foto: Charles J. Sharp · CC BY-SA 4.0 · Wikimedia Commons",l:""},
{src:"djur-fisk.jpg",w:1920,h:1258,m:[1485,872],r:150,d:"fisken",tips:"Leta bland de gamla bladen på havsbotten.",knep:"Samma form som bladen",f:"Fisken är lång och smal som ett blad. Den ligger stilla åt samma håll som bladen runt den, och de ljusa fläckarna liknar sandkornen.",ant:"Foto: Paolo Gamba · CC BY 2.0 · Wikimedia Commons",l:"https://commons.wikimedia.org/wiki/File:Spot_the_fish!!_(48705719481).jpg"}];
MPGrej.djuret=function(host){
  let i=0,z=1,cx=0,cy=0,bild=null,klar=false,sjalv=0,led=0,fel=null,ljus=0,av=null,slut=false,fall=0;const alla=[B[0],...B.slice(1).sort(()=>Math.random()-.5)];
  const R=ram(host,{label:"Foto av ett djur som gömmer sig. Zooma med plus och minus, flytta med piltangenterna.",rita}),d=()=>alla[i];
  R.scen.insertAdjacentHTML("beforeend",`<div class="dj-zoom"><button class="b" data-z="1" aria-label="Zooma in">+</button><button class="b" data-z="-1" aria-label="Zooma ut">−</button></div>`);
  const S0=()=>Math.min(R.W/d().w,R.H/d().h),skala=()=>S0()*z,maxz=()=>Math.max(4,2.4/S0());
  const till=(x,y)=>{const s=skala();return[(x-cx)*s+R.W/2,(y-cy)*s+R.H/2]},fran=(X,Y)=>{const s=skala();return[(X-R.W/2)/s+cx,(Y-R.H/2)/s+cy]};
  function hall(){const o=d(),s=skala(),a=R.W/s/2,b=R.H/s/2;cx=a*2>=o.w?o.w/2:kl(cx,a,o.w-a);cy=b*2>=o.h?o.h/2:kl(cy,b,o.h-b)}
  function zooma(nz,X=R.W/2,Y=R.H/2){const[a,b]=fran(X,Y);z=kl(nz,1,maxz());const s=skala();cx=a-(X-R.W/2)/s;cy=b-(Y-R.H/2)/s;hall();R.nu()}
  function rita(x,W,H,dt){x.fillStyle="#07090d";x.fillRect(0,0,W,H);if(!bild){x.fillStyle="rgba(255,255,255,.8)";x.font="600 17px Inter,sans-serif";x.textAlign="center";x.fillText(fall?"Fotot kunde inte laddas":"Hämtar fotot",W/2,H/2);return}
    hall();const o=d(),s=skala(),[a,b]=till(0,0),w=o.w*s,h=o.h*s;x.imageSmoothingQuality="high";x.drawImage(bild,a,b,w,h);
    /* ljuset runt djuret när det är hittat, eller den ring som ledtråden lämnar kvar */
    const mork=(X,Y,r,k)=>{x.save();x.beginPath();x.rect(a,b,w,h);x.clip();const g=x.createRadialGradient(X,Y,r*.92,X,Y,r*1.12);g.addColorStop(0,"rgba(4,6,10,0)");g.addColorStop(1,`rgba(4,6,10,${k})`);x.fillStyle=g;x.fillRect(a,b,w,h);x.restore()};
    if(klar){const[X,Y]=till(...o.m);mork(X,Y,o.r*s*1.25,.62*ljus);x.strokeStyle=`rgba(255,216,107,${ljus})`;x.lineWidth=4;x.beginPath();x.arc(X,Y,o.r*s*1.25,0,P2);x.stroke()}
    else if(led>1){const q=Math.max(o.r*2.2,Math.min(o.w,o.h)*.24),[X,Y]=till(o.m[0]+q*.45*o.v[0],o.m[1]+q*.45*o.v[1]);mork(X,Y,q*s,.72)}
    if(fel){const t=(performance.now()-fel.t)/700;if(t<1){const[X,Y]=till(fel.x,fel.y);x.strokeStyle=`rgba(255,175,180,${1-t})`;x.lineWidth=5;x.beginPath();x.arc(X,Y,lugn()?30:20+22*t,0,P2);x.stroke();R.nu()}}}
  function gissa(X,Y){if(klar||!bild)return;const o=d(),[a,b]=fran(X,Y);if(a<0||b<0||a>o.w||b>o.h)return;const nara=Math.max(o.r*1.15,26/skala());
    if(Math.hypot(a-o.m[0],b-o.m[1])<nara){sjalv++;hittad(true)}else{fel={x:a,y:b,t:performance.now()};pling(false);const q=Math.hypot(a-o.m[0],b-o.m[1])/Math.hypot(o.w,o.h);panel("fel",z<1.5&&o.r*skala()<30?"Inte där. Prova att zooma in och leta bit för bit.":q<.16?"Inte där, men du är nära.":"Inte där. Djuret är längre bort.");R.nu()}}
  function hittad(egen){klar=true;ljus=0;if(egen)pling();panel(egen?"ok":"",egen?"Där var den!":"Där sitter den.");const o=d(),z1=kl(Math.min(R.W,R.H)/(o.r*2*2.1)/S0(),1,maxz()),a=z,b=cx,c=cy;if(av)av();av=glid(0,1,1100,t=>{ljus=t;z=a+(z1-a)*t;cx=b+(o.m[0]-b)*t;cy=c+(o.m[1]-c)*t;R.nu()})}
  function ladda(){if(av)av();const o=d();if(!o.v){const a=Math.random()*P2;o.v=[Math.cos(a),Math.sin(a)]}klar=false;led=0;z=1;cx=o.w/2;cy=o.h/2;bild=null;fall=0;fel=null;const im=new Image();im.onload=()=>{if(o===d()&&!slut){bild=im;R.nu()}};im.onerror=()=>{if(o===d()){fall=1;R.nu()}};im.src="bilder/"+o.src;panel();R.nu();const n=alla[i+1];if(n)new Image().src="bilder/"+n.src}
  function panel(k,t){const o=d(),sist=i===alla.length-1;
    if(slut){R.p.innerHTML=`<h2>Du hittade ${sjalv} av ${alla.length} djur själv</h2><div class="gx-t"><p>Djuren använder några få knep: samma färg som underlaget, mönster som bryter upp kroppen, en form som liknar något annat, och att sitta helt stilla.</p><p>Rör de sig är det kört. Ögat är bra på att se rörelse.</p></div><div class="gx-kn ner"><button class="b vit" data-k="om">Börja om</button></div>`}
    else R.p.innerHTML=`<p class="gx-kick">Bild ${i+1} av ${alla.length}</p><h2>${klar?o.knep:`Hitta ${o.d}`}</h2><div class="gx-ruta ${k||""}" role="status" ${t?"":"hidden"}>${t||""}</div><div class="gx-t">${klar?o.f:led?o.tips:"Zooma in, flytta runt och tryck på djuret."}</div>
      <div class="gx-kn ner">${klar?`<button class="b vit" data-k="nasta">${sist?"Se hur det gick":"Nästa bild"}</button><button class="b" data-k="hela">Se hela bilden</button>`:`<button class="b" data-k="led" ${led>1?"disabled":""}>${led?"En ledtråd till":"Ledtråd"}</button><button class="b" data-k="visa">Visa var</button>`}</div>
      <div class="gx-kalla">${o.l?`<a href="${o.l}" target="_blank" rel="noopener">${o.ant}</a>`:o.ant}</div>`}
  R.p.onclick=e=>{const b=e.target.closest("[data-k]");if(!b)return;const k=b.dataset.k;if(k==="led"){led++;panel();R.nu()}if(k==="visa")hittad(false);if(k==="hela"){if(av)av();const a=z;av=glid(0,1,700,t=>{z=a+(1-a)*t;R.nu()})}
    if(k==="nasta"){if(i<alla.length-1){i++;ladda()}else{slut=true;panel()}}if(k==="om"){slut=false;sjalv=0;i=0;ladda()}};
  R.scen.querySelector(".dj-zoom").onclick=e=>{const b=e.target.closest("[data-z]");if(!b)return;if(av)av();const a=z,m=kl(z*(+b.dataset.z>0?1.7:1/1.7),1,maxz());av=glid(0,1,220,t=>zooma(a+(m-a)*t))};
  /* ett finger flyttar bilden, två zoomar, ett kort tryck gissar */
  const F=new Map();let g=null;const pos=e=>{const r=R.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  R.cv.addEventListener("pointerdown",e=>{if(av)av();try{R.cv.setPointerCapture(e.pointerId)}catch(_){}F.set(e.pointerId,pos(e));if(F.size===1)g={x:pos(e)[0],y:pos(e)[1],drog:0};else if(g)g.drog=99});
  R.cv.addEventListener("pointermove",e=>{if(!F.has(e.pointerId))return;const n=pos(e),f=F.get(e.pointerId);if(F.size===1){g.drog=Math.max(g.drog,Math.hypot(n[0]-g.x,n[1]-g.y));if(g.drog>9){const s=skala();cx-=(n[0]-f[0])/s;cy-=(n[1]-f[1])/s;hall();R.nu()}F.set(e.pointerId,n)}
    else{const o=[...F].find(q=>q[0]!==e.pointerId)[1],a=Math.hypot(f[0]-o[0],f[1]-o[1]),b=Math.hypot(n[0]-o[0],n[1]-o[1]);F.set(e.pointerId,n);if(a>5)zooma(z*b/a,(n[0]+o[0])/2,(n[1]+o[1])/2)}});
  const upp=e=>{if(!F.delete(e.pointerId))return;if(e.type==="pointerup"&&!F.size&&g&&g.drog<=9)gissa(g.x,g.y)};R.cv.addEventListener("pointerup",upp);R.cv.addEventListener("pointercancel",upp);
  R.cv.addEventListener("wheel",e=>{e.preventDefault();if(av)av();zooma(z*Math.exp(-e.deltaY*.0016),...pos(e))},{passive:false});
  R.cv.onkeydown=e=>{const q={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(q){e.preventDefault();e.stopPropagation();const s=60/skala();cx+=q[0]*s;cy+=q[1]*s;hall();R.nu()}else if(e.key==="+")zooma(z*1.4);else if(e.key==="-")zooma(z/1.4);else if(e.key==="Enter")gissa(R.W/2,R.H/2)};
  ladda();window.__djur={B,alla,visa(n){slut=false;i=n;ladda()},get i(){return i},get z(){return z},get klar(){return klar},get redo(){return!!bild},till,sjalv:()=>sjalv};
  return()=>{if(av)av();slut=true;R.stang();delete window.__djur};
};
})();
