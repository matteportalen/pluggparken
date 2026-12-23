/* byggrit.js – MPBygg: det som Brobygget och Tornverkstan ritar och läser upp likadant. Kräver ett <canvas id="fx"> för konfettin. */
(function(g){
const $=id=>document.getElementById(id),reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const blanda=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(",")})`};
const kraftFarg=(r,drag)=>drag?blanda("#93C5FD","#1D4ED8",Math.min(1,r*1.25)):blanda("#FDBA74","#DC2626",Math.min(1,r*1.25));
/* en balk från (a,b) till (d,e) i pixlar. s = pixlar per meter. kraft 0–1, drag = dras ut */
function balk(c,s,a,b,d,e,mat,kraft,alfa,drag){const L=(w,col,dash)=>{c.lineWidth=w*s;c.strokeStyle=col;c.setLineDash(dash?dash.map(v=>v*s):[]);c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()};
  c.save();c.globalAlpha=alfa==null?1:alfa;c.lineCap="round";
  if(mat==="vag"){L(.3,"#333A48");L(.22,"#4A5263");c.lineCap="butt";L(.035,"#F4F6FA",[.2,.2])}
  else if(mat==="pet"){L(.12,"#A8773C");L(.08,"#EFD3A2");L(.025,"#FFF1D2")}
  else if(mat==="tra"){L(.2,"#7A4E24");L(.13,"#C98B4E");L(.03,"#E0AB73")}
  else if(mat==="stal"){L(.17,"#4E5D70");L(.1,"#A9BACB");L(.025,"#DCE6F0")}
  else{L(.085,"#475569");c.lineCap="butt";L(.045,"#CBD5E1",[.08,.06])}
  if(kraft!=null&&kraft>.08){const k=Math.min(1,kraft),f=kraftFarg(k,drag);c.lineCap="round";c.globalAlpha=Math.min(1,.45+k);L((mat==="rep"?.07:.09)+k*.05,f);
    /* pilar: mot varandra = trycks ihop, från varandra = dras ut */
    const l=Math.hypot(d-a,e-b);if(k>.3&&l>s*.8){const v=Math.atan2(e-b,d-a),z=s*(.1+.06*k);c.globalAlpha=1;for(const m of [-1,1]){c.save();c.translate((a+d)/2+Math.cos(v)*m*Math.min(l*.24,s*.42),(b+e)/2+Math.sin(v)*m*Math.min(l*.24,s*.42));c.rotate(v+((m>0)===!!drag?0:Math.PI));c.beginPath();c.moveTo(z,0);c.lineTo(-z*.75,z*.85);c.lineTo(-z*.75,-z*.85);c.closePath();c.fillStyle="#fff";c.fill();c.lineWidth=Math.max(1,s*.03);c.strokeStyle=drag?"#1E3A8A":"#9A3412";c.stroke();c.restore()}}}
  c.setLineDash([]);c.restore()}
function lupp(c,x,y,D){const R=54*D,z=1.7,BW=c.canvas.width,mx=x<BW/2?BW-R-8*D:R+8*D,my=R+8*D;c.save();c.beginPath();c.arc(mx,my,R,0,7);c.clip();c.fillStyle="#CFE9FB";c.fillRect(mx-R,my-R,R*2,R*2);c.drawImage(c.canvas,x-R/z,y-R/z,2*R/z,2*R/z,mx-R,my-R,2*R,2*R);c.restore();c.lineWidth=4*D;c.strokeStyle="#fff";c.beginPath();c.arc(mx,my,R,0,7);c.stroke();c.lineWidth=1.5*D;c.strokeStyle="#1D2B53";c.stroke()}
function confetti(){if(reduced())return;const cols=["#3D8BFD","#FF9F43","#2BB673","#FFC93C","#7B61FF","#FF6B6B"],c=$("fx"),x=c.getContext("2d"),dpr=devicePixelRatio||1,Wd=innerWidth,Hh=innerHeight;c.width=Wd*dpr;c.height=Hh*dpr;x.setTransform(dpr,0,0,dpr,0,0);c.hidden=false;
  const PP=Array.from({length:150},()=>({x:Wd/2+(Math.random()-.5)*120,y:Hh*.3,vx:(Math.random()-.5)*16,vy:-Math.random()*15-4,r:Math.random()*7+5,c:cols[Math.floor(Math.random()*6)],a:Math.random()*6,va:(Math.random()-.5)*.4}));
  let t=0;(function f(){x.clearRect(0,0,Wd,Hh);PP.forEach(p=>{p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});if(++t<150)requestAnimationFrame(f);else c.hidden=true})()}
const RAD={drag:"Balken med rött kryss <b>drogs isär</b>. Välj ett starkare material och dra det rakt över balken, eller bygg en balk till som hjälper till.",tryck:"Balken med rött kryss <b>trycktes ihop</b>. Korta balkar tål tryck bäst: stötta den på mitten, eller dra ett starkare material rakt över den."};
/* uppläsning, bara när eleven trycker på 🔊 */
let svRost=null;const laddaRost=()=>{try{svRost=speechSynthesis.getVoices().find(v=>/^sv/i.test(v.lang))||null}catch(e){}};if("speechSynthesis" in window){laddaRost();speechSynthesis.onvoiceschanged=laddaRost}
function tyst(){try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function las(t){if(!("speechSynthesis" in window))return;tyst();const u=new SpeechSynthesisUtterance(t.replace(/\bkr\b/g,"kronor").replace(/[\p{Extended_Pictographic}\uFE0F★]/gu,""));u.lang="sv-SE";if(svRost)u.voice=svRost;u.rate=.9;speechSynthesis.speak(u)}
/* knapparna [data-hor] läser rutan de pekar på, och uppgiften före tipset */
function horKnappar(){document.querySelectorAll("[data-hor]").forEach(b=>b.onclick=()=>{const e=$(b.dataset.hor);las((b.dataset.hor==="expl"?$("uTxt").textContent+" ":"")+[...e.childNodes].filter(n=>!(n.classList&&n.classList.contains("stj"))).map(n=>n.textContent).join(" "))})}
g.MPBygg={balk,kraftFarg,lupp,confetti,RAD,las,tyst,horKnappar};
})(window);
