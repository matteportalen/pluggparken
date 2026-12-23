/* Hitta den udda: egna ritade mönster. Skillnaden blir mindre för varje nivå, tre hjärtan. */
(function(){
const {lugn,ram,rr,pling}=GX,P2=Math.PI*2;
/* varje sort: rita(x,r,d,b) i en ruta med radien r; d är skillnaden (0 = som de andra), b slumpade grundvärden. s(n) är skillnaden på nivå n */
const S=[
 {id:"farg",n:"färg",b:()=>({h:Math.random()*360,t:Math.random()<.5?1:-1}),s:n=>34*Math.pow(.88,n)+3,e:d=>`${d.toFixed(0)} steg på färgcirkeln, som har 360`,rita(x,r,d,b){x.fillStyle=`hsl(${b.h+d*b.t},72%,60%)`;rr(x,-r*.72,-r*.72,r*1.44,r*1.44,r*.3);x.fill()}},
 {id:"ljus",n:"ljushet",b:()=>({h:Math.random()*360,t:Math.random()<.5?1:-1}),s:n=>19*Math.pow(.88,n)+1.8,e:d=>`${d.toFixed(0)} procent i ljushet`,rita(x,r,d,b){x.fillStyle=`hsl(${b.h},45%,${55+d*b.t}%)`;x.beginPath();x.arc(0,0,r*.74,0,P2);x.fill()}},
 {id:"vinkel",n:"lutning",b:()=>({v:Math.random()*180,t:Math.random()<.5?1:-1}),s:n=>32*Math.pow(.88,n)+2.5,e:d=>`${d.toFixed(0)} grader`,rita(x,r,d,b){x.save();x.beginPath();x.arc(0,0,r*.78,0,P2);x.fillStyle="#f4f1ea";x.fill();x.clip();x.rotate((b.v+d*b.t)*Math.PI/180);x.fillStyle="#26345f";for(let i=-4;i<=4;i++)x.fillRect(-r,i*r*.3-r*.075,r*2,r*.15);x.restore()}},
 {id:"storlek",n:"storlek",b:()=>({h:Math.random()*360,t:Math.random()<.5?1:-1}),s:n=>.32*Math.pow(.89,n)+.035,e:d=>`${(d*100).toFixed(0)} procent i storlek`,rita(x,r,d,b){x.fillStyle=`hsl(${b.h},70%,66%)`;x.beginPath();x.arc(0,0,r*.58*(1+d*b.t),0,P2);x.fill()}},
 {id:"form",n:"form",b:()=>({h:Math.random()*360,k:5+(Math.random()*3|0)}),s:n=>.5*Math.pow(.89,n)+.05,r:"Den hade inte lika djupa vågor.",rita(x,r,d,b){x.fillStyle=`hsl(${b.h},65%,64%)`;x.beginPath();for(let i=0;i<=90;i++){const a=i/90*P2,q=r*.62*(1+.17*(1-d)*Math.cos(a*b.k));i?x.lineTo(Math.cos(a)*q,Math.sin(a)*q):x.moveTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill()}},
 {id:"lucka",n:"öppning",b:()=>({h:Math.random()*360,v:Math.random()*360}),s:n=>1.1*Math.pow(.9,n)+.12,r:"Den hade en större öppning.",rita(x,r,d,b){x.strokeStyle=`hsl(${b.h},75%,68%)`;x.lineWidth=r*.26;x.lineCap="butt";const h=.42+d*.55;x.save();x.rotate(b.v*Math.PI/180);x.beginPath();x.arc(0,0,r*.56,h,P2-h);x.stroke();x.restore()}},
 {id:"antal",n:"antal",b:()=>({h:Math.random()*360,k:4+(Math.random()*5|0),v:Math.random()*6}),s:()=>1,r:"Den hade en prick för mycket.",rita(x,r,d,b){const k=b.k+(d>0?1:0);x.fillStyle=`hsl(${b.h},75%,70%)`;for(let i=0;i<k;i++){const a=b.v+i*P2/k;x.beginPath();x.arc(Math.cos(a)*r*.52,Math.sin(a)*r*.52,r*.13,0,P2);x.fill()}}}
];
MPGrej.udda=function(host){
  let niv=1,liv=3,bana=null,visa=null,slut=false,rek=0,gam=0,val=0,sist="",bast={},tim=0,vm=0;try{rek=+localStorage.getItem("sp-udda2")||0;gam=+localStorage.getItem("sp-udda")||0}catch(e){}
  const R=ram(host,{label:"Rutnät där en figur är annorlunda. Använd piltangenterna och Enter.",rita});
  function geo(){const N=bana.N,s=Math.min(R.W,R.H)*.94,c=s/N;return{N,c,x:(R.W-s)/2,y:(R.H-s)/2}}
  function rita(x,W,H,dt){x.fillStyle="#0e1424";x.fillRect(0,0,W,H);if(!bana)return;const g=geo(),r=g.c*.46;
    for(let i=0;i<g.N*g.N;i++){const X=g.x+(i%g.N+.5)*g.c,Y=g.y+(Math.floor(i/g.N)+.5)*g.c;x.save();x.translate(X,Y);if(visa!==null&&i!==bana.o)x.globalAlpha=.28;x.fillStyle="rgba(255,255,255,.05)";rr(x,-g.c*.47,-g.c*.47,g.c*.94,g.c*.94,g.c*.14);x.fill();
      if(fokus===i&&document.activeElement===R.cv&&tang){x.strokeStyle="#ffd86b";x.lineWidth=3;x.stroke()}bana.S.rita(x,r,i===bana.o?bana.d:0,bana.b);
      if(visa!==null&&i===bana.o){x.globalAlpha=1;x.strokeStyle=visa?"#6fe0a0":"#ff9aa0";x.lineWidth=4;rr(x,-g.c*.46,-g.c*.46,g.c*.92,g.c*.92,g.c*.14);x.stroke()}if(fel.has(i)&&visa===null){x.globalAlpha=1;x.fillStyle="rgba(255,154,160,.24)";rr(x,-g.c*.47,-g.c*.47,g.c*.94,g.c*.94,g.c*.14);x.fill()}x.restore()}}
  const skill=()=>bana.S.r||`Skillnaden var ${bana.S.e(bana.d)}.`;
  let fokus=0,tang=false,fel=new Set();
  function ny(){clearTimeout(tim);visa=null;fel=new Set();let Sx;do{Sx=S[Math.random()*(niv<4?4:S.length)|0]}while(Sx.id===sist);sist=Sx.id;const N=Math.min(6,2+Math.ceil(niv/3));bana={S:Sx,N,b:Sx.b(),d:Sx.s(niv-1),o:Math.random()*N*N|0};fokus=0;panel();R.nu()}
  function gissa(i){if(slut||visa!==null)return;if(i===bana.o){visa=true;pling();bast[bana.S.id]={d:bana.d,S:bana.S};if(niv>rek){rek=niv;try{localStorage.setItem("sp-udda2",rek)}catch(e){}}niv++;panel("ok",`Rätt! ${skill()}`);tim=setTimeout(ny,1300)}
    else{if(fel.has(i))return;fel.add(i);liv--;pling(false);if(liv<=0){visa=false;slut=true;panel()}else panel("fel",`Den ser ut som de andra. Leta efter en skillnad i ${bana.S.n}.`)}R.nu()}
  const hj=()=>`<span aria-label="${liv} försök kvar">${"♥".repeat(liv)}<span style="opacity:.3">${"♥".repeat(3-liv)}</span></span>`;
  function panel(k,t){const L=Object.values(bast).filter(o=>o.S.e);
    if(slut)R.p.innerHTML=`<h2>Du kom till nivå ${niv}</h2><div class="gx-ruta fel">Där var den! ${skill()}</div>${L.length?`<div class="gx-t"><p>De minsta skillnaderna du såg:</p><p>${L.map(o=>`${o.S.n[0].toUpperCase()+o.S.n.slice(1)}: ${o.S.e(o.d)}`).join("<br>")}</p></div>`:""}<div class="gx-t"><p>Ögat är olika bra på olika saker. De flesta märker en liten ändring i lutning lättare än en liten ändring i färg.</p></div><div class="gx-kn"><button class="b vit" data-k="om">Spela igen</button></div><div class="gx-kalla">Rekord: nivå ${rek}</div>`;
    else R.p.innerHTML=`<p class="gx-kick">Nivå ${niv} &nbsp; ${hj()}</p><h2>Vilken är annorlunda?</h2><div class="gx-ruta ${k||""}" role="status" ${t?"":"hidden"}>${t||""}</div><div class="gx-t" ${t?"hidden":""}>Alla är likadana utom en. Skillnaden blir mindre för varje nivå.</div><div class="gx-kalla">${rek?`Rekord: nivå ${rek}`:gam?`Ditt rekord i den gamla versionen: ${gam}`:""}</div>`;
    const b=R.$("[data-k=om]");if(b)b.onclick=()=>{niv=1;liv=3;slut=false;bast={};ny()}}
  R.cv.onclick=e=>{const g=geo(),r=R.cv.getBoundingClientRect(),a=Math.floor((e.clientX-r.left-g.x)/g.c),b=Math.floor((e.clientY-r.top-g.y)/g.c);tang=false;if(a>=0&&b>=0&&a<g.N&&b<g.N)gissa(b*g.N+a)};
  R.cv.onkeydown=e=>{const N=bana.N,m={ArrowRight:1,ArrowLeft:-1,ArrowDown:N,ArrowUp:-N}[e.key];if(m){e.preventDefault();tang=true;fokus=(fokus+m+N*N)%(N*N);R.nu()}else if(e.key==="Enter"||e.key===" "){e.preventDefault();tang=true;gissa(fokus)}};
  ny();window.__udda={S,get b(){return bana},get niv(){return niv},gissa,geo,satt(n,id){niv=n;ny();if(id){const s=S.find(q=>q.id===id);bana.S=s;bana.b=s.b();bana.d=s.s(n-1);R.nu()}}};
  return()=>{clearTimeout(tim);R.stang();delete window.__udda};
};
})();
