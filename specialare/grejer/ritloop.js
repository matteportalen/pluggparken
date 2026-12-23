/* Ritloopen: rita med kugghjul för hand, låt spirografen rita för alltid eller rita med speglar. */
(function(){
const {lugn,ram,reglage}=GX,P2=Math.PI*2,sgd=(a,b)=>b?sgd(b,a%b):a,kl=(v,a,b)=>Math.max(a,Math.min(b,v)),BAK="#070a11";
const FARG=["#ff6b78","#ffb03a","#ffe45c","#6fe0a0","#5cc8ff","#8d8bff","#ff8ae2","#ffffff"];
MPGrej.ritloop=function(host){
  const RING=96;let lage="hjul",T=60,hal=.7,farg=4,regnb=false,v=0,auto=0,paus=false,sym=12,hue=200,borjan=0,sista=null,sp=null,klar=false;
  const bild=document.createElement("canvas"),b=bild.getContext("2d");
  const R=ram(host,{label:"Ritytan. Dra kugghjulet runt i ringen.",rita});
  const mitt=()=>({x:R.W/2,y:R.H/2,r:Math.min(R.W,R.H)*.47});
  R.vidMatt=()=>{const g=document.createElement("canvas");g.width=bild.width;g.height=bild.height;if(bild.width)g.getContext("2d").drawImage(bild,0,0);bild.width=R.cv.width;bild.height=R.cv.height;b.fillStyle=BAK;b.fillRect(0,0,bild.width,bild.height);if(g.width){const s=Math.min(bild.width/g.width,bild.height/g.height);b.drawImage(g,(bild.width-g.width*s)/2,(bild.height-g.height*s)/2,g.width*s,g.height*s)}sista=null;if(lage==="spiro")nyS()};R.vidMatt();
  const pen=(c,w,gl=8)=>{b.setTransform(R.dpr,0,0,R.dpr,0,0);b.lineCap="round";b.lineJoin="round";b.strokeStyle=c;b.lineWidth=w;b.shadowColor=c;b.shadowBlur=gl};
  /* hjulets mitt, vridning och pennans plats när hjulet rullat vinkeln a runt ringen */
  const lagen=a=>{const m=mitt(),R0=m.r*.93,r=R0*T/RING,cx=m.x+Math.cos(a)*(R0-r),cy=m.y+Math.sin(a)*(R0-r),q=-a*(RING-T)/T,d=r*.86*hal;return{cx,cy,q,r,R0,px:cx+Math.cos(q)*d,py:cy+Math.sin(q)*d}};
  const varvN=()=>T/sgd(RING,T),udd=()=>RING/sgd(RING,T);
  function rulla(till){const steg=Math.max(1,Math.ceil(Math.abs(till-v)/.03)),v0=v;pen(FARG[farg],2.4);for(let i=1;i<=steg;i++){const a=v0+(till-v0)*i/steg,l=lagen(a);if(sista){if(regnb){hue=(hue+.55)%360;b.strokeStyle=b.shadowColor=`hsl(${hue},95%,68%)`}b.beginPath();b.moveTo(...sista);b.lineTo(l.px,l.py);b.stroke()}sista=[l.px,l.py]}b.shadowBlur=0;v=till;const n=Math.abs(v-borjan)/P2;if(n>=varvN()-.001&&!klar){klar=true;auto=0;panel();try{Ljud.magic()}catch(e){}}status()}
  const kugg=(x,r,n,inat)=>{x.beginPath();for(let i=0;i<=n*4;i++){const a=i/(n*4)*P2,h=(i%4<2?1:-1)*Math.min(3.4,r*.035)*(inat?-1:1);x.lineTo(Math.cos(a)*(r+h),Math.sin(a)*(r+h))}x.closePath()};
  function rita(x,W,H,dt){x.setTransform(1,0,0,1,0,0);x.drawImage(bild,0,0);x.setTransform(R.dpr,0,0,R.dpr,0,0);
    if(lage==="hjul"){if(auto&&!paus&&dt){rulla(v+auto*dt*(lugn()?1.4:2.6))}const l=lagen(v),m=mitt();x.save();x.translate(m.x,m.y);x.strokeStyle="rgba(200,215,255,.75)";x.lineWidth=2;kugg(x,l.R0+2,RING,true);x.stroke();x.strokeStyle="rgba(200,215,255,.3)";x.beginPath();x.arc(0,0,l.R0+m.r*.06,0,P2);x.stroke();x.restore();
      x.save();x.translate(l.cx,l.cy);x.rotate(l.q);kugg(x,l.r-2,T);x.fillStyle="rgba(150,180,255,.13)";x.fill();x.strokeStyle="rgba(210,225,255,.9)";x.lineWidth=2;x.stroke();for(let i=1;i<=9;i++){const d=l.r*.86*i/10;x.fillStyle="rgba(210,225,255,.35)";x.beginPath();x.arc(d,0,Math.max(1.6,l.r*.018),0,P2);x.fill()}x.restore();
      x.fillStyle=regnb?`hsl(${hue},95%,68%)`:FARG[farg];x.beginPath();x.arc(l.px,l.py,7,0,P2);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.stroke();if(auto&&!paus)R.nu()}
    if(lage==="spiro"&&!paus){stegS();R.nu()}}
  /* den oändliga: ändras långsamt medan gamla linjer bleknar */
  function nyS(){const par=[[5,3],[7,3],[8,3],[9,4],[11,4],[7,2],[5,2],[8,5],[10,3],[13,5]],[A,r]=par[Math.random()*par.length|0],d=r*(1.1+Math.random()*1.3);sp={A,r,d,t:0,h:Math.random()*360,rot:0,k:.18+Math.random()*.25,f:Math.random()*6,hs:6+Math.random()*10,s:Math.min(R.W,R.H)*.47/((A-r)+d*1.35),n:0};rensa()}
  function stegS(){const o=sp,p=(t,d)=>{const X=(o.A-o.r)*Math.cos(t)+d*Math.cos((o.A-o.r)/o.r*t),Y=(o.A-o.r)*Math.sin(t)-d*Math.sin((o.A-o.r)/o.r*t),c=Math.cos(o.rot),s=Math.sin(o.rot);return[R.W/2+(X*c-Y*s)*o.s,R.H/2+(X*s+Y*c)*o.s]};pen("#fff",Math.max(1.2,Math.min(R.W,R.H)/420),9);
    for(let k=0;k<24;k++){const d=o.d*(1+o.k*Math.sin(o.t*.012+o.f)),c=`hsla(${(o.h+o.t*o.hs)%360},95%,66%,.85)`;b.strokeStyle=b.shadowColor=c;b.beginPath();b.moveTo(...p(o.t,d));o.t+=.028;b.lineTo(...p(o.t,d));b.stroke();o.rot+=.00045}b.shadowBlur=0;if(++o.n%12===0){b.fillStyle="rgba(7,10,17,.035)";b.fillRect(0,0,R.W,R.H)}if(o.t>7000)nyS()}
  function rensa(){b.setTransform(1,0,0,1,0,0);b.shadowBlur=0;b.fillStyle=BAK;b.fillRect(0,0,bild.width,bild.height);sista=null;borjan=v;klar=false;R.nu()}
  function spegla(a,c){hue=(hue+2.2)%360;pen(regnb?`hsl(${hue},95%,66%)`:FARG[farg],Math.max(2,Math.min(R.W,R.H)/200),12);const X=R.W/2,Y=R.H/2;for(let k=0;k<sym;k++){const g=k*P2/sym,co=Math.cos(g),s=Math.sin(g);for(const f of[1,-1]){b.beginPath();b.moveTo(X+a[0]*co-a[1]*f*s,Y+a[0]*s+a[1]*f*co);b.lineTo(X+c[0]*co-c[1]*f*s,Y+c[0]*s+c[1]*f*co);b.stroke()}}b.shadowBlur=0}
  let g0=null;GX.dra(R.cv,(X,Y,typ)=>{const dx=X-R.W/2,dy=Y-R.H/2;
    if(lage==="spegel"){if(typ==="ner"){g0=[dx,dy];spegla(g0,[dx+.01,dy+.01])}else if(typ==="dra"&&g0){spegla(g0,[dx,dy]);g0=[dx,dy]}else if(typ==="upp")g0=null;R.nu();return}
    if(lage==="spiro"){if(typ==="ner")nyS();return}
    const a=Math.atan2(dy,dx);if(typ==="ner"){g0=a;if(auto){auto=0;panel()}}else if(typ==="dra"&&g0!==null){let d=a-g0;d-=Math.round(d/P2)*P2;g0=a;if(Math.hypot(dx,dy)<18)return;rulla(v+d);R.nu()}else if(typ==="upp")g0=null});
  R.cv.onkeydown=e=>{const s={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(s&&lage==="hjul"){e.preventDefault();e.stopPropagation();rulla(v+s*.09);R.nu()}};
  const farger=()=>`<div class="gx-kn gx-farg" role="group" aria-label="Färg">${FARG.map((f,i)=>`<button class="b" data-f="${i}" aria-label="Färg ${i+1}" aria-pressed="${!regnb&&i===farg}" style="background:${f};width:48px;flex:none;padding:0;${!regnb&&i===farg?"box-shadow:0 0 0 3px #070a11,0 0 0 6px #fff":""}"></button>`).join("")}<button class="b ${regnb?"pa":""}" data-f="r" aria-pressed="${regnb}">Regnbåge</button></div>`;
  const status=()=>{const s=R.$("[data-s]");if(s){const n=Math.min(varvN(),Math.abs(v-borjan)/P2);s.textContent=klar?`Klart! Mönstret fick ${udd()} uddar.`:`${udd()} uddar när du är klar. Du har rullat ${n.toFixed(1).replace(".",",")} av ${varvN()} varv.`}};
  function panel(){const fl=[["hjul","Kugghjul"],["spiro","Ritar själv"],["spegel","Speglar"]];
    R.p.innerHTML=`<div class="gx-kn">${fl.map(([k,n])=>`<button class="b ${k===lage?"pa":""}" data-l="${k}" aria-pressed="${k===lage}">${n}</button>`).join("")}</div>`
     +(lage==="hjul"?`<h2>Dra hjulet runt i ringen</h2><div class="gx-ruta" data-s role="status"></div>${reglage("T","Kuggar på hjulet",18,84,1,T,true)}${reglage("hal","Pennans hål",.1,1,.1,hal)}${farger()}<div class="gx-kn ner"><button class="b vit" data-k="auto">${auto?"Stanna":"Rulla åt mig"}</button><button class="b" data-k="sudda">Sudda</button><button class="b" data-k="spara">Spara bild</button></div>
       <div class="gx-kalla">Ringen har ${RING} kuggar. Prova 24, 40 och 63 kuggar på hjulet. Vilket ger flest uddar?</div>`
      :lage==="spiro"?`<h2>Mönstret som aldrig tar slut</h2><div class="gx-t">Tryck på bilden för en ny figur.</div><div class="gx-kn ner"><button class="b vit" data-k="paus">${paus?"Fortsätt":"Pausa"}</button><button class="b" data-k="sudda">Ny figur</button><button class="b" data-k="spara">Spara bild</button></div>`
      :`<h2>Rita, så speglas allt</h2>${reglage("sym","Antal speglar",2,24,1,sym)}${farger()}<div class="gx-kn ner"><button class="b" data-k="sudda">Sudda</button><button class="b" data-k="spara">Spara bild</button></div>`);ut()}
  const ut=()=>{const s=(k,t)=>{const o=R.$(`[data-o=${k}]`);if(o)o.textContent=t};s("T",T);s("hal",Math.round(hal*10));s("sym",sym);status()};
  R.p.oninput=e=>{const k=e.target.dataset.r;if(!k)return;const n=+e.target.value;if(k==="T"){T=n;sista=null;borjan=v;klar=false}if(k==="hal"){hal=n;sista=null;borjan=v;klar=false}if(k==="sym")sym=n;ut();R.nu()};
  R.p.onclick=e=>{const q=e.target.closest("button");if(!q)return;const d=q.dataset;
    if(d.steg){T=kl(T+ +d.steg.split(":")[1],18,84);sista=null;borjan=v;klar=false;R.$("[data-r=T]").value=T;ut();R.nu();return}
    if(d.l){lage=d.l;auto=0;paus=false;v=0;rensa();if(lage==="spiro")nyS();if(lage==="spegel"){regnb=true}}
    if(d.f){regnb=d.f==="r";if(!regnb)farg=+d.f;if(klar){klar=false;borjan=v}}
    if(d.k==="auto"){auto=auto?0:1;if(klar){klar=false;borjan=v}}if(d.k==="paus")paus=!paus;if(d.k==="sudda")lage==="spiro"?nyS():rensa();
    if(d.k==="spara"){const a=document.createElement("a");a.download="min-ritning.png";a.href=bild.toDataURL("image/png");a.click();return}panel();R.nu()};
  panel();R.nu();window.__rit={rulla(a){rulla(a);R.nu()},get T(){return T},udd,varvN};
  return()=>{R.stang();delete window.__rit};
};
})();
