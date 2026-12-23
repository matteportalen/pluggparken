/* Hur lång är 10 sekunder? Tre försök: i lugn och ro, i stress och medan man gör något annat. Sedan jämförs de. */
(function(){
const {lugn,ram,rr,glid,pling}=GX,P2=Math.PI*2,kl=(v,a,b)=>Math.max(a,Math.min(b,v));
const D=[
 {id:"lugn",n:"I lugn och ro",q:s=>`Tryck på Stopp efter ${s} sekunder.`,t:"Räkna inte. Bara känn efter.",f:"#59d0b8"},
 {id:"stress",n:"I stress",q:s=>`Nu samma sak, men med mycket på gång. Stoppa efter ${s} sekunder.`,t:"Låt dig inte jagas av det som händer på skärmen.",f:"#ff8d5c"},
 {id:"upptagen",n:"Med en uppgift",q:s=>`Stoppa efter ${s} sekunder, men fånga bubblorna samtidigt.`,t:"Tryck på varje bubbla som dyker upp.",f:"#b79bff"}];
MPGrej.tid=function(host){
  let mal=10,i=0,kor=false,t0=0,res=[],bub=[],fang=0,nast=0,vis=0,tim=0;
  const R=ram(host,{label:"Här händer saker medan du känner efter hur tiden går",rita});
  const st=()=>(performance.now()-t0)/1000;
  function rita(x,W,H,dt){const d=D[i],t=kor?st():0,m=Math.min(W,H);x.fillStyle="#07131a";x.fillRect(0,0,W,H);
    if(res.length===3&&!kor&&vis>0){diagram(x,W,H);return}
    x.save();x.translate(W/2,H/2);
    if(!kor){x.strokeStyle=d.f;x.lineWidth=6;x.globalAlpha=.8;x.beginPath();x.arc(0,0,m*.24,0,P2);x.stroke();x.globalAlpha=1;x.fillStyle="#fff";x.textAlign="center";x.textBaseline="middle";x.font=`700 ${m*.15}px "Source Serif 4",Georgia,serif`;x.fillText(mal,0,-m*.012);x.font="600 16px Inter,sans-serif";x.fillText("sekunder",0,m*.1)}
    else if(d.id==="lugn"){const s=lugn()?1:1+.12*Math.sin(t*.9),g=x.createRadialGradient(0,0,0,0,0,m*.34*s);g.addColorStop(0,"rgba(89,208,184,.6)");g.addColorStop(1,"rgba(89,208,184,0)");x.fillStyle=g;x.beginPath();x.arc(0,0,m*.34*s,0,P2);x.fill()}
    else if(d.id==="stress"){const v=lugn()?.25:1;for(let k=0;k<7;k++){x.strokeStyle=["#ff8d5c","#ffd86b","#ff6b78"][k%3];x.lineWidth=5+k*2;const r=m*(.09+k*.055),a=t*v*(k%2?-2.6:2.2)*(1+k*.13);x.beginPath();x.arc(0,0,r,a,a+2.4);x.stroke();x.beginPath();x.arc(0,0,r,a+Math.PI,a+Math.PI+1.5);x.stroke()}
      if(!lugn()){x.strokeStyle="rgba(255,216,107,.55)";x.lineWidth=3;for(let k=0;k<26;k++){const a=k*2.399,q=((t*.9+k*.137)%1),r0=m*(.5+q*.5);x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);x.lineTo(Math.cos(a)*(r0+m*.1),Math.sin(a)*(r0+m*.1));x.stroke()}}}
    x.restore();
    if(kor&&d.id==="upptagen"){if(t>nast){nast=t+.75+Math.random()*.5;const r=Math.max(30,m*.075);bub.push({x:r+Math.random()*(W-2*r),y:r+Math.random()*(H-2*r),r,t,f:["#b79bff","#7fd1ff","#ffb38a"][Math.random()*3|0]})}
      bub=bub.filter(b=>t-b.t<2.6);bub.forEach(b=>{const s=lugn()?1:Math.min(1,(t-b.t)*6);x.fillStyle=b.f;x.beginPath();x.arc(b.x,b.y,b.r*s,0,P2);x.fill();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.arc(b.x-b.r*.3,b.y-b.r*.35,b.r*.2*s,0,P2);x.fill()})}
    if(kor)R.nu()}
  function diagram(x,W,H){const mx=Math.max(mal*1.3,...res)*1.08,x0=22,w=W-44,bh=Math.min(58,H*.13),g=Math.min(112,H/3.5),y0=H/2-g*1.05,X=s=>x0+s/mx*w;x.textBaseline="middle";
    res.forEach((s,k)=>{const y=y0+k*g+14;x.fillStyle="#fff";x.font="600 16px Inter,sans-serif";x.textAlign="left";x.fillText(D[k].n,x0,y-15);x.fillStyle="rgba(255,255,255,.09)";rr(x,x0,y,w,bh,9);x.fill();x.fillStyle=D[k].f;rr(x,x0,y,Math.max(20,s/mx*w*vis),bh,9);x.fill();const bred=Math.max(20,s/mx*w*vis),ut=bred<80;x.fillStyle=ut?"#fff":"#07131a";x.font="700 18px Inter,sans-serif";x.fillText(s.toFixed(1).replace(".",",")+" s",ut?x0+bred+10:x0+12,y+bh/2)});
    x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([6,6]);x.beginPath();x.moveTo(X(mal),y0-30);x.lineTo(X(mal),y0+2*g+bh+26);x.stroke();x.setLineDash([]);x.fillStyle="#fff";x.font="600 15px Inter,sans-serif";x.textAlign="center";x.fillText(mal+" sekunder på riktigt",kl(X(mal),90,W-90),y0-44)}
  const kom=(s)=>{const d=s-mal,a=Math.abs(d),v=a.toFixed(1).replace(".",",");return a<mal*.05?"Nästan exakt!":d>0?`Du stoppade ${v} sekunder för sent. Det kändes kortare än det var.`:`Du stoppade ${v} sekunder för tidigt. Det kändes längre än det var.`};
  function panel(){const d=D[i];
    if(res.length===3&&!kor){const[a,b,c]=res;const s=c-a;R.p.innerHTML=`<h2>Så gick din inre klocka</h2><div class="gx-t"><p>${Math.abs(s)<mal*.05?"Med en uppgift gick tiden ungefär som i lugn och ro för dig.":s>0?"När du hade en uppgift stoppade du senare. Tiden rusade i väg.":"När du hade en uppgift stoppade du tidigare än i lugn och ro."}${Math.abs(b-a)<mal*.05?" Stressen gjorde ingen stor skillnad.":b<a?" I stressen stoppade du tidigare.":" I stressen stoppade du senare."}</p><p>Många stoppar för sent när de är upptagna. Då hinner hjärnan inte hålla koll på tiden, och därför känns en rolig rast så kort. Men tre försök är få, så prova flera gånger.</p></div><div class="gx-kn"><button class="b vit" data-k="om">Gör om alla tre</button></div>${tider()}`}
    else R.p.innerHTML=`<p class="gx-kick">Försök ${i+1} av 3: ${d.n.toLowerCase()}</p><h2>${d.q(mal)}</h2><div class="gx-t">${res.length&&!kor?`<p>Förra: ${kom(res[res.length-1])}</p>`:""}<p>${d.t}</p></div><button class="b vit" data-k="${kor?"stopp":"start"}" style="min-height:72px;font-size:1.3rem">${kor?"Stopp":"Starta"}</button>${kor||res.length?"":tider()}`;
    const f=(k,g)=>{const b=R.$(`[data-k=${k}]`);if(b)b.onclick=g};f("start",()=>{kor=true;t0=performance.now();bub=[];fang=0;nast=.6;panel();R.$("[data-k=stopp]").focus({preventScroll:true});R.nu()});
    f("stopp",()=>{const s=st();if(s<.4)return;kor=false;res.push(s);if(i<2)i++;else{vis=.001;glid(0,1,900,v=>{vis=Math.max(.001,v);R.nu()})}panel();R.nu()});f("om",om);R.$$("[data-s]").forEach(b=>b.onclick=()=>{mal=+b.dataset.s;om()})}
  const tider=()=>`<div class="gx-sl"><span>Hur lång tid?</span></div><div class="gx-kn">${[5,10,20].map(s=>`<button class="b ${s===mal?"pa":""}" data-s="${s}" aria-pressed="${s===mal}">${s} sekunder</button>`).join("")}</div>`;
  function om(){i=0;res=[];vis=0;kor=false;panel();R.nu()}
  R.cv.addEventListener("pointerdown",e=>{if(!kor||D[i].id!=="upptagen")return;const r=R.cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top,k=bub.findIndex(b=>Math.hypot(b.x-X,b.y-Y)<b.r*1.25);if(k>=0){bub.splice(k,1);fang++;try{Ljud.pop(fang%8)}catch(_){}}});
  om();window.__tid={get res(){return res},get bub(){return bub},get i(){return i}};
  return()=>{kor=false;R.stang();delete window.__tid};
};
})();
