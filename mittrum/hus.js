/* Mitt rum: själva huset. Ett dockhus med öppen framsida som växer när man bygger till. Rummens origo ligger mitt på golvet. */
import{T,Form,form,mesh,M,BLANK,LYS,GLAS}from"./form.js?v=1";
import{duk,slump}from"../labb3d.js?v=1";
export const B=9.6,H=3.9,D=6.6,FL=.22,MARK=-.34;const PI=Math.PI;export const NIO=2*(H+FL);
/* taket över hela huset: halva bredden, höjden på vinden, vindens bredd och knäväggarnas höjd */
export const TB=B+.2,TH=6,VB=10.4;const KNA=TH*(1-VB/2/TB);
/* taket i ett vindsrum vid x */
export const vindTak=x=>(TH-.15)*(1-Math.abs(x)/(TB-.2));
/* id: x, y, bredd, höjd, djup, inne/ute. Platserna är fasta, så att inget flyttar sig när man bygger till */
export const RUM={hem:{n:"Mitt rum",e:"🛏️",x:-B/2,y:0,w:B,h:H,d:D,inne:1,dorr:3.95},kok:{n:"Köket",e:"🍳",x:B/2,y:0,w:B,h:H,d:D,inne:1,dorr:3.95},
  lek:{n:"Lekrummet",e:"🎈",x:-B/2,y:H+FL,w:B,h:H,d:D,inne:1,dorr:3.95},sovrum:{n:"Extrarummet",e:"🛋️",x:B/2,y:H+FL,w:B,h:H,d:D,inne:1,dorr:3.95},
  vind:{n:"Vinden",e:"⭐",x:0,y:NIO,w:VB,h:3.4,d:D,inne:1,dorr:3.6,vind:1},veranda:{n:"Verandan",e:"🪴",x:-B-3.7,y:0,w:7,h:3.2,d:D,dorrP:[3.3,-1.7]},tradgard:{n:"Trädgården",e:"🌳",x:B+6.15,y:MARK,w:11.5,h:3.4,d:8,dorrP:[-5.5,-2.2]}};
export const FONST={x:-2.1,y:2.12,w:2,h:1.5};
const FARG={rod:"#B52E26",gul:"#EDB93A",bla:"#5E9BD3",gron:"#64A878",rosa:"#EE93B0",svart:"#394055"};

/* ---------- mönster ---------- */
const rund=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
export const TAPET={slat:c=>{fyll(c,"#D6E6FB")},prickar:(c,w,h)=>{fyll(c,"#FFEFD9");for(let y=0;y<9;y++)for(let x=0;x<w/36+1;x++)rund(c,x*36+(y%2)*18+6,y*34+14,7,"#FFC078")},rander:(c,w,h)=>{fyll(c,"#E0F4E9");c.fillStyle="#BFE8D1";for(let x=0;x<w;x+=40)c.fillRect(x,0,20,h)},
  rutor:(c,w,h)=>{fyll(c,"#FCE6EF");c.fillStyle="rgba(240,150,190,.33)";for(let x=0;x<w;x+=44)c.fillRect(x,0,22,h);for(let y=0;y<h;y+=44)c.fillRect(0,y,w,22)},
  stjarnor:(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#25316b");g.addColorStop(1,"#5461a8");c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=i*137%w,y=i*61%h,r=i%4?3:8;c.fillStyle="#FFE48A";c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283-1.571,q=k%2?r*.45:r;c[k?"lineTo":"moveTo"](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}rund(c,w*.86,h*.2,20,"#FFF0B5");rund(c,w*.86+9,h*.2-6,17,"#2b3773")},
  regnbage:(c,w,h)=>["#FFB3B3","#FFD7A8","#FFF1A8","#C9F2C2","#BFE3FF","#D9CCFF"].forEach((f,i)=>{c.fillStyle=f;c.fillRect(0,i*h/6,w,h/6+1)})};
const fyll=(c,f)=>{c.fillStyle=f;c.fillRect(0,0,c.canvas.width,c.canvas.height)};
export const GOLV={tra:(c,w,h)=>{const F=["#DDAE74","#D6A468","#E2B67F","#D09C5F"];for(let y=0;y<8;y++)for(let x=-1;x<4;x++){c.fillStyle=F[(x*5+y*3+8)%4];const X=x*w/3+(y%2)*w/6;c.fillRect(X,y*h/8,w/3,h/8);c.fillStyle="rgba(110,65,25,.28)";c.fillRect(X,y*h/8,2,h/8);c.fillRect(X,y*h/8,w/3,2)}},
  rutigt:(c,w,h)=>{for(let y=0;y<6;y++)for(let x=0;x<6;x++){c.fillStyle=(x+y)%2?"#46507c":"#FBF8F0";c.fillRect(x*w/6,y*h/6,w/6+1,h/6+1)}},blatt:(c,w,h)=>{for(let y=0;y<8;y++){c.fillStyle=["#7FAAE6","#76A1DF","#88B2EB"][y%3];c.fillRect(0,y*h/8,w,h/8);c.fillStyle="rgba(30,60,120,.25)";c.fillRect(0,y*h/8,w,2)}},
  gras:(c,w,h)=>{fyll(c,"#7FCB70");const q=slump(5);for(let i=0;i<900;i++){c.fillStyle=["#6BBB5E","#8CD37C","#66B45A"][i%3];c.fillRect(q()*w,q()*h,3,7)}}};
export const GARDIN={rod:c=>fyll(c,"#EE5D62"),bla:c=>fyll(c,"#5B93F2"),randig:(c,w,h)=>{fyll(c,"#fff");c.fillStyle="#5B93F2";for(let x=0;x<w;x+=32)c.fillRect(x,0,16,h)},prickig:(c,w,h)=>{fyll(c,"#FFE3EE");for(let y=0;y<8;y++)for(let x=0;x<5;x++)rund(c,x*28+(y%2)*14+6,y*32+12,7,"#FF6FAC")},regnbage:(c,w,h)=>["#FF6B6B","#FF9F43","#FFC93C","#2BB673","#3D8BFD","#7B61FF"].forEach((f,i)=>{c.fillStyle=f;c.fillRect(0,i*h/6,w,h/6+1)})};
const grad=(c,w,h,...f)=>{const g=c.createLinearGradient(0,0,0,h);f.forEach((q,i)=>g.addColorStop(i/(f.length-1),q));c.fillStyle=g;c.fillRect(0,0,w,h)};
const stj=(c,w,h,n=50)=>{for(let i=0;i<n;i++)rund(c,i*73%w,i*41%h,i%5?1.6:3,"#fff")};
const kulle=(c,w,h,y,f,o=0)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(x/w*5+o)*h*.07);c.lineTo(w,h);c.fill()};
const gran=(c,x,y,s,f)=>{c.fillStyle=f;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x,y-s*(1.5-i*.4));c.lineTo(x-s*(.3+i*.13),y-s*(.75-i*.35));c.lineTo(x+s*(.3+i*.13),y-s*(.75-i*.35));c.fill()}};
export const UTSIKT={dag:(c,w,h)=>{grad(c,w,h,"#7EC4F5","#DDF2FF");rund(c,w*.78,h*.24,26,"#FFE07A");c.fillStyle="#fff";for(const[x,y,s]of[[.25,.25,1],[.55,.4,.7]])for(let i=0;i<4;i++)rund(c,w*x+i*18*s,h*y-(i%3?8:0)*s,17*s,"#fff");kulle(c,w,h,h*.68,"#8FD37F");kulle(c,w,h,h*.8,"#6DBE66",2)},
  dagvinter:(c,w,h)=>{grad(c,w,h,"#9CCBF0","#EAF5FF");kulle(c,w,h,h*.66,"#E3EEFA");gran(c,w*.2,h*.84,46,"#4a8a6a");gran(c,w*.72,h*.82,60,"#3f7d5e");gran(c,w*.86,h*.88,40,"#4a8a6a");kulle(c,w,h,h*.84,"#fff",2)},
  dagnatt:(c,w,h)=>{grad(c,w,h,"#141d4a","#3a4b8c");stj(c,w,h*.7,34);rund(c,w*.78,h*.25,22,"#FFF0B5");kulle(c,w,h,h*.7,"#2b4668");kulle(c,w,h,h*.82,"#223a55",2)},
  kvall:(c,w,h)=>{grad(c,w,h,"#7a5aa8","#FF8FA3","#FFC27A");rund(c,w*.5,h*.7,38,"#FFE48A");kulle(c,w,h,h*.76,"#8a4a7a");kulle(c,w,h,h*.86,"#5C3A6B",2)},natt:(c,w,h)=>{grad(c,w,h,"#0b1238","#27357a");stj(c,w,h,70);rund(c,w*.74,h*.3,32,"#FFF0B5");rund(c,w*.74+14,h*.3-10,28,"#141d52")},
  hav:(c,w,h)=>{grad(c,w,h,"#8FD4FB","#EAF8FF");c.fillStyle="#2F86D6";c.fillRect(0,h*.55,w,h);c.fillStyle="#4d9de3";for(let i=0;i<12;i++)c.fillRect(i*83%w,h*(.6+i%5*.07),46,4);c.fillStyle="#fff";c.beginPath();c.moveTo(w*.6,h*.2);c.lineTo(w*.6,h*.55);c.lineTo(w*.44,h*.55);c.fill();c.fillStyle="#FF9F43";c.beginPath();c.moveTo(w*.62,h*.27);c.lineTo(w*.62,h*.55);c.lineTo(w*.72,h*.55);c.fill();c.fillStyle="#C4473D";c.beginPath();c.moveTo(w*.4,h*.57);c.lineTo(w*.75,h*.57);c.lineTo(w*.69,h*.67);c.lineTo(w*.46,h*.67);c.fill()},
  rymd:(c,w,h)=>{grad(c,w,h,"#070b24","#1d1f55");stj(c,w,h,90);rund(c,w*.36,h*.52,46,"#F2A65A");c.strokeStyle="#FFE07A";c.lineWidth=9;c.beginPath();c.ellipse(w*.36,h*.52,84,18,-.25,0,7);c.stroke();rund(c,w*.8,h*.26,17,"#7FA8E8");rund(c,w*.84,h*.76,9,"#E57A5A")},
  sno:(c,w,h)=>{grad(c,w,h,"#2f4280","#7f92cc");kulle(c,w,h,h*.7,"#D6E2F5");gran(c,w*.75,h*.86,72,"#2c6a4d");gran(c,w*.2,h*.84,48,"#2c6a4d");kulle(c,w,h,h*.84,"#F5F9FF",2);for(let i=0;i<60;i++)rund(c,i*61%w,i*37%h,3,"#fff")},
  mars:(c,w,h)=>{grad(c,w,h,"#070b24","#241d4a");stj(c,w,h,60);rund(c,w*.5,h*.52,64,"#C95A32");rund(c,w*.41,h*.45,13,"#A84420");rund(c,w*.58,h*.64,10,"#A84420");rund(c,w*.5,h*.27,14,"#F3F7FF")},manen:(c,w,h)=>{grad(c,w,h,"#070b24","#1d2458");stj(c,w,h,60);rund(c,w*.5,h*.52,70,"#E8E6DC");for(const[x,y,r]of[[.42,.4,15],[.58,.55,20],[.47,.68,11],[.6,.36,8]])rund(c,w*x,h*y,r,"#CFCBBB")}};
export const tex=(b,h,f,rep)=>duk(b,h,f,rep);

const plan=(w,h,m,x,y,z,ry=0,rx=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0,"YXZ");o.receiveShadow=true;return o};
const std=(o)=>new T.MeshStandardMaterial({roughness:.85,...o});
/* väggar, golv och snö lyser svagt av sig själva på dagen, annars blir de grå i skuggan */
const GLOD=[];const glod=(m,k)=>{m.emissive.set("#fff");m.emissiveMap=m.map;m.userData.k=k;GLOD.push(m);return m};

export function hus(A,{arstid,lugn}){
  const S=A.S,rot=new T.Group;S.add(rot);const API={rot,rum:{},spoken:{},rok:null};
  const TRA="#D39A5F",VIT="#FFFDF7";
  /* ---------- omgivningen byggs en gång ---------- */
  const omg=new T.Group;S.add(omg);const vinter=arstid==="vinter",host=arstid==="host",gras=vinter?"#F2F7FF":host?"#A8C06A":"#83CB74";
  const mark=new T.Mesh(new T.CircleGeometry(75,64),glod(std({map:tex(256,256,(c,w,h)=>{fyll(c,gras);const q=slump(3);for(let i=0;i<650;i++){c.fillStyle=vinter?["#E9F1FC","#fff"][i%2]:host?["#9BB45F","#B3C876"][i%2]:["#79C26B","#8ED281"][i%2];c.fillRect(q()*w,q()*h,vinter?6:3,vinter?3:7)}},[26,26]),roughness:1}),vinter?.25:.08));mark.rotation.x=-PI/2;mark.position.y=MARK;mark.receiveShadow=true;omg.add(mark);
  const trad=(b,x,z,s,i)=>{const y=MARK;if(i%3===0||vinter&&i%3===1){b.cyl("#7a5230",x,y,z,.12*s,.18*s,.7*s,8);for(let k=0;k<3;k++){b.kon(vinter?"#4f8a70":"#3f8f5c",x,y+(.5+k*.75)*s,z,(1.15-k*.27)*s,1.25*s,14);if(vinter)b.kon("#fff",x,y+(1.08+k*.75)*s,z,(.62-k*.15)*s,.7*s,14)}}
    else{const f=vinter?["#EDF4FF","#DCE8F8"]:host?["#E8954A","#D9713F","#E9B949"]:["#62B75C","#7CCB6C","#55A855"];b.cyl("#8B5A2B",x,y,z,.13*s,.2*s,1.7*s,8);b.k(f[i%f.length],x,y+2.4*s,z,1.15*s,1.05*s,1.1*s,0,0,0,14).k(f[(i+1)%f.length],x+.6*s,y+2.05*s,z+.3*s,.75*s,.7*s,.7*s,0,0,0,12).k(f[(i+1)%f.length],x-.65*s,y+2.1*s,z+.1*s,.7*s,.65*s,.7*s,0,0,0,12)}};
  omg.add(mesh(form(b=>{for(let i=0;i<46;i++){const u=i/45,x=-46+u*92,z=-10-(i*37%11);trad(b,x+(i%3)*.7,z,1.1+(i*29%10)/11,i)}for(const[x,z,s,i]of[[-19.5,-4.6,1.3,1],[24.4,-5,1.4,2],[-22.5,2,1.2,3],[27,1.5,1.3,4]])trad(b,x,z,s,i);
    for(let i=0;i<9;i++)b.k(vinter?"#E4EDFA":host?"#B5B866":i%2?"#93CF85":"#7FC278",-48+i*12,MARK-2,-34-(i%3)*5,13,6+i%3*2,8,0,0,0,18)})));
  const stig=form(b=>{for(let i=0;i<7;i++)b.k(vinter?"#DCE4F0":"#D9CBB2",-B/2+Math.sin(i*1.3)*.3,MARK+.01,D/2+1.5+i*1.15,.75,.05,.42,0,i*.5,0,14);for(let i=0;i<26;i++){const x=-B+i*83%(B*20)/10,z=D/2+1.1+i*47%60/10;if(Math.abs(x+B/2)>1.3&&!vinter)for(let k=0;k<5;k++){const a=k/5*6.283;b.k(["#fff","#FFD84D","#FF9EC4","#B79CFF"][i%4],x+Math.cos(a)*.07,MARK+.12,z+Math.sin(a)*.07,.05,.03,.05,0,0,0,6)}}});omg.add(mesh(stig));
  /* moln, stjärnor och snö */
  const moln=mesh(form(b=>{for(const[x,y,z,s]of[[-17,15.5,-26,1.5],[9,19,-30,2],[24,13.5,-24,1.3],[-30,20,-32,1.8]])for(let i=0;i<5;i++)b.k("#fff",x+(i-2)*1.3*s,y+(i%2?.5:0)*s,z,1.3*s,(.85+(i%2)*.3)*s,.9*s,0,0,0,12)}),new T.MeshBasicMaterial({color:"#fff",vertexColors:true,toneMapped:false}),false);omg.add(moln);
  const pkt=(n,f)=>{const p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set(f(i),i*3);const g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(p,3));return g};
  const pr=duk(32,32,c=>{const g=c.createRadialGradient(16,16,2,16,16,15);g.addColorStop(0,"#fff");g.addColorStop(.6,"#ffffffdd");g.addColorStop(1,"#fff0");c.fillStyle=g;c.fillRect(0,0,32,32)});
  const stjarnor=new T.Points(pkt(170,i=>[-50+i*61%100,7+i*37%34,-40]),new T.PointsMaterial({map:pr,size:.5,transparent:true,depthWrite:false}));stjarnor.visible=false;omg.add(stjarnor);
  const mane=new T.Mesh(new T.CircleGeometry(2,40),new T.MeshBasicMaterial({color:"#FFF3C4"}));mane.position.set(15,19,-39);mane.visible=false;omg.add(mane);
  let sno=null;if(vinter){sno=new T.Points(pkt(260,i=>[-28+i*61%56,i*37%18,D/2+.9+i*29%80/10]),new T.PointsMaterial({map:pr,size:.16,transparent:true,depthWrite:false}));omg.add(sno)}

  /* ---------- husets delar ---------- */
  const panel=f=>std({map:tex(256,128,(c,w,h)=>{fyll(c,f);for(let x=0;x<w;x+=32){c.fillStyle="rgba(255,255,255,.12)";c.fillRect(x+6,0,20,h);c.fillStyle="rgba(0,0,0,.2)";c.fillRect(x,0,3,h)}})});
  const lada=(g,m,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  function rumInne(id,y,natt){const r=RUM[id],g=new T.Group;g.position.set(r.x,r.y,0);rot.add(g);const o={id,g,...r,ytor:{}};API.rum[id]=o;
    const tw=Math.round(r.w*73),td=Math.round(D*73),th=280,rit=TAPET[y.tapet]||TAPET.slat;const tb=glod(std({map:tex(tw,th,rit)}),.22),hh=r.vind?TH:r.h;
    if(r.vind){/* gavelrum: bakväggen är en triangel, knäväggar vid sidorna */const s=new T.Shape;s.moveTo(-TB,0);s.lineTo(TB,0);s.lineTo(0,TH+.05);const bg=new T.ShapeGeometry(s),uv=bg.attributes.uv,p=bg.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+VB/2)/VB,p.getY(i)/(TH+.1));tb.map.wrapS=tb.map.wrapT=T.RepeatWrapping;const b=new T.Mesh(bg,tb);b.position.z=-D/2+.02;b.receiveShadow=true;g.add(b);for(const k of[-1,1])g.add(plan(D,KNA-.2,glod(std({map:tex(td,180,rit)}),.2),k*r.w/2,(KNA-.2)/2,0,-k*PI/2))}
    else{g.add(plan(r.w-.1,r.h+.1,tb,0,r.h/2,-D/2+.02));for(const k of[-1,1])g.add(plan(D,r.h+.1,glod(std({map:tex(td,th,rit)}),.2),k*(r.w/2-.15),r.h/2,0,-k*PI/2))}
    g.add(plan(r.w-(r.vind?0:.2),D,glod(std({map:tex(256,256,GOLV[y.golv]||GOLV.tra,[r.w/3.5,D/3.5]),roughness:.6}),.16),0,.012,0,0,-PI/2));
    /* golvlist, dörr och fönster */
    const b=new Form,w2=r.w/2-(r.vind?.05:.15),F=r.vind?{...FONST,y:1.95,x:-1.6}:FONST;b.r(VIT,0,0,-D/2+.05,r.w-.2,.2,.08,.02);for(const k of[-1,1])b.r(VIT,k*(w2-.04),0,0,.08,.2,D,.02);
    const X=r.dorr;b.r(VIT,X-.68,0,-D/2+.07,.14,2.42,.14,.03).r(VIT,X+.68,0,-D/2+.07,.14,2.42,.14,.03).r(VIT,X,2.32,-D/2+.07,1.56,.16,.16,.03);
    b.r(VIT,F.x-F.w/2,F.y-F.h/2,-D/2+.08,.12,F.h,.14,.03).r(VIT,F.x+F.w/2,F.y-F.h/2,-D/2+.08,.12,F.h,.14,.03).r(VIT,F.x,F.y+F.h/2-.06,-D/2+.08,F.w+.12,.12,.14,.03).r(VIT,F.x,F.y-F.h/2-.09,-D/2+.14,F.w+.36,.11,.3,.03).r(VIT,F.x,F.y-F.h/2,-D/2+.07,.06,F.h,.07,.01).r(VIT,F.x,F.y-.03,-D/2+.07,F.w,.06,.07,.01).l(new T.CylinderGeometry(.035,.035,F.w+.9,10),TRA,F.x,F.y+F.h/2+.16,-D/2+.38,1,1,1,0,0,PI/2);for(const k of[-1,1])b.k(TRA,F.x+k*(F.w/2+.47),F.y+F.h/2+.16,-D/2+.38,.07);g.add(mesh(b));
    const ut=y.fonster==="dag"?(natt?"dagnatt":vinter?"dagvinter":"dag"):y.fonster;o.utsikt=new T.Mesh(new T.PlaneGeometry(F.w,F.h),new T.MeshBasicMaterial({map:tex(384,288,UTSIKT[ut]||UTSIKT.dag)}));o.utsikt.position.set(F.x,F.y,-D/2+.04);g.add(o.utsikt);o.utId=ut;
    const gm=std({map:tex(128,256,GARDIN[y.gardin]||GARDIN.rod),side:T.DoubleSide});o.gard=[-1,1].map(k=>{const q=new T.PlaneGeometry(.62,F.h+.42,16,1),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*32)*.05);q.computeVertexNormals();q.translate(-k*.31,0,0);const m=new T.Mesh(q,gm);m.position.set(F.x+k*(F.w/2+.4),F.y-.06,-D/2+.38);m.castShadow=true;g.add(m);m.userData.gardin=1;return m});o.gardinL=0;o.gardinM=0;
    const dg=new T.Group;dg.position.set(X-.6,0,-D/2+.07);dg.add(mesh(form(q=>q.r("#F3E3C8",.6,.02,0,1.2,2.3,.07,.03).r("#E6D2B0",.6,.25,.03,.84,.75,.03,.03).r("#E6D2B0",.6,1.18,.03,.84,.9,.03,.03).k("#D9A441",1.06,1.1,.08,.055))));g.add(dg);o.dorrG=dg;o.dorrP=[X,-D/2+.55];
    const mork=new T.Mesh(new T.PlaneGeometry(1.2,2.32),new T.MeshBasicMaterial({color:"#4a3b34"}));mork.position.set(X,1.16,-D/2+.035);g.add(mork);return o}
  const oppen=(id)=>{const r=RUM[id],g=new T.Group;g.position.set(r.x,r.y,0);rot.add(g);const o={id,g,...r,ytor:{},dorrP:r.dorrP};API.rum[id]=o;return o};

  API.bygg=(har,ytaFor,fasad,natt)=>{while(rot.children.length){const o=rot.children[0];o.traverse(q=>{q.geometry&&q.geometry.dispose();if(q.material&&!Array.isArray(q.material)&&q.material.map&&!q.material.vertexColors){q.material.map.dispose();q.material.dispose()}});rot.remove(o)}API.rum={};GLOD.length=1;/* marken ligger kvar, rummen byggs om */
    const f=FARG[fasad]||FARG.rod,pm=panel(f),vit=std({color:"#FFFDF7",roughness:.7}),tm=std({map:tex(256,256,(c,w,h)=>{fyll(c,vinter?"#F5F9FF":"#6E4B52");for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=x*32+(y%2)*16;c.fillStyle=vinter?["#fff","#EDF3FC"][(x+y)%2]:["#7a5560","#6a4750","#836069"][(x*3+y)%3];c.beginPath();c.roundRect(X-15,y*32-4,30,34,[0,0,12,12]);c.fill()}},[2,2])});
    for(const id of["hem","kok","lek","sovrum","vind"])if(har(id))rumInne(id,ytaFor(id),natt);
    const kol=(id,up)=>{if(!har(id))return 0;return har(up)?2:1},v=kol("hem","lek"),h=kol("kok","sovrum");
    /* stomme per kolumn: grund, ytterväggar, bjälklag */
    const sk=new T.Group;rot.add(sk);const b=new Form;
    [[-B/2,v],[B/2,h]].forEach(([x,n],i)=>{if(!n)return;const top=n*(H+FL),ytter=x+(i?1:-1)*(B/2+.02),inner=x-(i?1:-1)*(B/2-.02);lada(sk,std({color:"#B9B2A6"}),x,MARK-.02,0,B+.5,.3,D+.4);
      const y0=-.04;lada(sk,pm,ytter,y0,0,.24,top,D);/* innerväggen mot andra kolumnen är en ytterväg där grannen är lägre */lada(sk,pm,inner,y0,0,.2,top,D);lada(sk,pm,x,y0,-D/2-.1,B+.24,top,.2);
      for(let k=0;k<=n;k++)b.r(k?VIT:TRA,x,k*(H+FL)-FL,0,B+.1,FL,D+.06,.03);
      for(const X of[ytter,inner])b.r(VIT,X-Math.sign(X-x)*.06,y0,D/2+.03,.42,top,.1,.02)});
    /* taken */
    const sadel=(x,w,y,hh,oppet)=>{const g=new T.Group;g.position.set(x,y,0);sk.add(g);const L=Math.hypot(w/2,hh),a=Math.atan2(hh,w/2),ut=.55;for(const k of[-1,1]){const o=new T.Mesh(new T.BoxGeometry(L+ut,.18,D+1),[tm,vit,tm,vit,vit,vit]);o.geometry.attributes.uv.needsUpdate=true;o.position.set(k*(w/4+ut/2*Math.cos(a)),hh/2-ut/2*Math.sin(a)+.1,.1);o.rotation.z=-k*a;o.castShadow=o.receiveShadow=true;g.add(o)}
      const tri=(m,z)=>{const s=new T.Shape;s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,hh);const q=new T.ShapeGeometry(s),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/2.4,p.getY(i)/2.4);const o=new T.Mesh(q,m);o.position.z=z;o.castShadow=o.receiveShadow=true;g.add(o)};const pg=pm.clone();pg.map=pm.map.clone();pg.map.wrapS=pg.map.wrapT=T.RepeatWrapping;pg.map.needsUpdate=true;pg.side=T.DoubleSide;
      if(!oppet){tri(pg,D/2);const q=new Form;const yy=hh*.42;q.ring(VIT,0,yy,D/2+.04,.5,.09).r(VIT,0,yy-.5,D/2+.03,.06,1,.05,.01).r(VIT,0,yy-.03,D/2+.03,1,.06,.05,.01);g.add(mesh(q));const gl=new T.Mesh(new T.CircleGeometry(.5,32),new T.MeshBasicMaterial({color:natt?"#FFDF8A":"#BFE3F7"}));gl.position.set(0,yy,D/2+.02);g.add(gl)}
      else{/* knäväggarnas fram: små luckor i husets färg */for(const k of[-1,1]){const s=new T.Shape;s.moveTo(k*VB/2,0);s.lineTo(k*w/2,0);s.lineTo(k*VB/2,hh*(1-VB/w));const q=new T.ShapeGeometry(s),u=q.attributes.uv,p=q.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/2.4,p.getY(i)/2.4);const o=new T.Mesh(q,pg);o.position.z=D/2;o.castShadow=true;g.add(o)}
        const q=new Form;for(const k of[-1,1])q.r(VIT,k*VB/2,0,D/2+.03,.2,hh*(1-VB/w),.1,.02);g.add(mesh(q))}
      tri(pg,-D/2-.02);return g};
    let sk0=null;if(har("vind"))sk0=[0,TB*2,NIO,TH,true];else if(v===h&&v)sk0=[0,TB*2,v*(H+FL),4.3];
    if(sk0)sadel(...sk0);else{if(v)sadel(-B/2,B+.3,v*(H+FL),3.1);if(h)sadel(B/2,B+.3,h*(H+FL),3.1)}
    /* skorsten med rök */
    const sx=sk0?5.4:-2.8,sy=sk0?sk0[2]+sk0[3]*(1-5.4/TB)-.02:v*(H+FL)+1;if(sk0)/* foten i två steg, så att den inte syns inne på vinden */b.r("#A5563F",sx,sy+.27,-1.2,.8,1.63,.8,.03).r("#A5563F",sx+.21,sy+.01,-1.2,.38,.6,.8,.03);else b.r("#A5563F",sx,sy,-1.2,.8,1.9,.8,.03);b.r("#8a4532",sx,sy+1.8,-1.2,.96,.2,.96,.03);API.skorsten=[sx,sy+2.1,-1.2];sk.add(mesh(b));
    /* ---------- veranda ---------- */
    if(har("veranda")){const o=oppen("veranda"),b=new Form,w=o.w;for(let i=0;i<Math.round((w-.2)/.4)+1;i++)b.r(i%2?"#D9A76C":"#CF9A5D",-w/2+.2+i*.4,-.16,0,.39,.16,D,.02);b.r("#B9B2A6",0,MARK,0,w-.2,.2,D-.2,.02);
      for(const x of[-w/2+.12,w/2-.25])for(const z of[-D/2+.12,D/2-.12])b.r(VIT,x,0,z,.18,3.1,.18,.03);const rk=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.36),ry=Math.atan2(-(z1-z0),x1-x0);b.r(VIT,(x0+x1)/2,.86,(z0+z1)/2,L,.1,.12,.03,ry);for(let i=1;i<n;i++)b.r(VIT,x0+(x1-x0)*i/n,0,z0+(z1-z0)*i/n,.07,.88,.07,.02)};rk(-w/2+.12,-D/2+.12,w/2-.2,-D/2+.12);rk(-w/2+.12,-D/2+.12,-w/2+.12,D/2-.12);
      for(let i=0;i<11;i++)b.r(VIT,-w/2+.25+i*.65,3.1,.05,.12,.14,D+.5,.03);b.r(VIT,0,3,-D/2+.12,w,.16,.14,.03).r(VIT,0,3,D/2-.12,w,.16,.14,.03);if(!vinter)for(let i=0;i<43;i++){const x=-w/2+i*.165;b.k(i%3?"#4FA85B":"#6DBE66",x,3.24+Math.sin(i*2.1)*.07,-D/2+.2+(i*7%5)*.13,.2,.12,.2,0,0,0,8);if(i%4===0)b.k("#C59CFF",x,3.02,-D/2+.25,.08,.17,.08,0,0,0,8)}else for(let i=0;i<11;i++)b.k("#fff",-w/2+.25+i*.65,3.24,.05,.11,.05,D/2,0,0,0,8);
      for(let k=0;k<2;k++)b.r("#CF9A5D",0,-.3+k*0+(k?.0:-.02),D/2+.25+(k?0:.35),1.8,.14,.4,.02);o.g.add(mesh(b));const bul=mesh(form(q=>{for(let i=0;i<17;i++){const x=-w/2+.35+i*.39;q.k("#FFE9A0",x,2.86-Math.abs(Math.sin(i*.9))*.16,D/2-.12,.07,.09,.07,0,0,0,8)}}),LYS,false);o.g.add(bul)}
    /* ---------- trädgård ---------- */
    if(har("tradgard")){const o=oppen("tradgard"),b=new Form,w=o.w,d=o.d;const g=new T.Mesh(new T.PlaneGeometry(w,d),std({map:tex(256,256,vinter?(c,w,h)=>{fyll(c,"#FBFDFF");for(let i=0;i<200;i++){c.fillStyle="#E8F0FB";c.fillRect(i*67%w,i*131%h,8,3)}}:GOLV.gras,[4,3]),roughness:1}));g.rotation.x=-PI/2;g.position.y=.015;g.receiveShadow=true;o.g.add(g);
      const st=(x,z,ry=0)=>b.r(VIT,x,0,z,.2,.95,.07,.03,ry).k(VIT,x,.95,z,.1,.12,.035,0,ry,0,8);for(let i=0;i<=28;i++)st(-w/2+i*w/28,-d/2);for(let i=1;i<=19;i++)st(w/2,-d/2+i*d/19,PI/2);for(let i=1;i<=19;i++)if(i<4||i>9)st(-w/2,-d/2+i*d/19,PI/2);b.r(VIT,0,.28,-d/2-.05,w,.09,.05,.02).r(VIT,0,.66,-d/2-.05,w,.09,.05,.02).r(VIT,w/2+.05,.28,0,.05,.09,d,.02).r(VIT,w/2+.05,.66,0,.05,.09,d,.02);
      b.cyl("#8B5A2B",w/2-1.1,0,-d/2+1,.2,.3,1.9,12);const lf=vinter?["#F4F8FF","#E3EDFA"]:host?["#E8954A","#E9B949"]:["#62B75C","#7CCB6C"];b.k(lf[0],w/2-1.1,2.75,-d/2+1,1.15,.95,1).k(lf[1],w/2-1.8,2.3,-d/2+1.2,.7,.6,.65).k(lf[1],w/2-.4,2.4,-d/2+1.1,.7,.6,.65);if(!vinter)for(let i=0;i<8;i++)b.k("#E5484D",w/2-1.1+Math.cos(i*2.4)*.95,2.6+Math.sin(i*1.7)*.5,-d/2+1.9+Math.sin(i)*.1,.11,.11,.11,0,0,0,10);o.g.add(mesh(b));o.trad=[w/2-1.1,-d/2+1,.5]}
    /* ---------- platser man kan bygga på ---------- */
    API.spoken={};const REQ=MPRum.FORST;for(const id in RUM){if(har(id)||(REQ[id]||[]).some(x=>!har(x)))continue;const r=RUM[id],g=new T.Group;g.position.set(r.x,r.y,0);const hh=r.vind?4.4:r.h,q=id==="vind"?null:new T.BoxGeometry(r.w-.3,hh-.1,r.d-.2);
      const bm=new T.MeshBasicMaterial({color:"#3D5AFE",transparent:true,opacity:natt?.12:.05,depthWrite:false,side:T.DoubleSide});let ge=q;if(!q){const s=new T.Shape;s.moveTo(-TB+.8,.1);s.lineTo(TB-.8,.1);s.lineTo(0,TH-.7);ge=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false});g.position.y=r.y-.1;g.position.z=D/2+.3}
      const m=new T.Mesh(ge,bm),e=new T.LineSegments(new T.EdgesGeometry(ge),new T.LineDashedMaterial({color:natt?"#A9B8FF":"#3D5AFE",dashSize:.28,gapSize:.18}));e.computeLineDistances();if(q){m.position.y=e.position.y=hh/2}m.renderOrder=8;m.userData.bygg=id;g.add(m,e);rot.add(g);API.spoken[id]={g,m,mitt:new T.Vector3(r.x,r.y+(r.vind?1.7:hh/2),r.d/2),vind:r.vind};if(id==="vind"){m.visible=e.visible=false}}
    for(const m of GLOD)m.emissiveIntensity=m.userData.k*(API.glod??1);
  };
  /* rök ur skorstenen */
  const rok=[0,1,2,3,4].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.3,12,9),new T.MeshBasicMaterial({color:"#fff",transparent:true,opacity:.5,depthWrite:false}));omg.add(m);return m});
  /* ljuset */
  const lampa=new T.PointLight("#FFD9A0",0,21,1.4);S.add(lampa);const himlar={};
  const HIM={dag:vinter?["#a9cdec","#dcebf8","#f4f8fd"]:["#6db8ee","#bfe3fa","#e9f7ff"],kvall:["#6b5aa8","#f49aa6","#ffd9a6"],natt:["#0f1740","#2a3a7a","#4a5a9c"]};
  API.tid=(id)=>{if(!himlar[id])himlar[id]=duk(16,256,(c,b,h)=>{const g=c.createLinearGradient(0,0,0,h);HIM[id].forEach((f,i)=>g.addColorStop(i*.36,f));c.fillStyle=g;c.fillRect(0,0,b,h)});S.background=himlar[id];const n=id==="natt",k=id==="kvall";A.sol.intensity=n?.42:k?1.7:2.3;A.sol.color.set(n?"#9db4ff":k?"#ffc48a":"#fff2dc");S.environmentIntensity=n?.26:k?.6:.82;moln.material.color.set(n?"#3a4778":k?"#ffd2c4":"#fff");stjarnor.visible=mane.visible=n;API.natt=n;API.morkt=n||k;API.glod=n?.12:k?.6:1;for(const m of GLOD)m.emissiveIntensity=m.userData.k*API.glod};
  API.belys=(p,styrka)=>{if(p)lampa.position.set(...p);lampa.userData.m=styrka};
  API.bild=(dt,t)=>{lampa.intensity+=((lampa.userData.m||0)-lampa.intensity)*Math.min(1,dt*5);const p=API.skorsten;rok.forEach((m,i)=>{m.visible=!!p&&!lugn;if(!m.visible)return;const u=(t*.16+i/5)%1;m.position.set(p[0]+Math.sin(u*5+i)*.2+u*1.1,p[1]+u*2.6,p[2]);m.scale.setScalar(.5+u*1.5);m.material.opacity=.45*(1-u)*Math.min(1,u*8)});
    if(!lugn)moln.position.x=Math.sin(t*.02)*6;if(sno&&!lugn){const a=sno.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.7+i%5*.12);if(y<MARK)y=17;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.2)}a.needsUpdate=true}
    for(const id in API.rum){const r=API.rum[id];if(!r.gard)continue;r.gardinL+=((r.gardinM||0)-r.gardinL)*Math.min(1,dt*5);r.gard.forEach(m=>m.scale.x=1+r.gardinL*1.25);r.dorrV=Math.max(0,(r.dorrV||0)-dt);const v=r.dorrV>0?-1.5:0;r.dorrG.rotation.y+=(-v*-1-r.dorrG.rotation.y)*Math.min(1,dt*8)}};
  return API}
