/* Mitt rum: elevens djur i 3D med alla kläder ur Garderoben (WARD i djur.js). Samma form som owlSVG: 60 bildpunkter = 1. Framsidan är +z, fötterna står på y = 0. */
import{T,form,mesh,M,BLANK,METALL,GLAS,LYS,stjarna,hjarta}from"./form.js?v=1";
const RX=.667,RY=.7,RZ=.6,CY=.735,INK="#1D2B53",VIT="#ffffff",GUL="#F2C230";
/* djupet på magen i punkten x,y, och lutningen utåt */
const zp=(x,y)=>RZ*Math.sqrt(Math.max(.02,1-(x/RX)**2-((y-CY)/RY)**2));
const lut=(x,y)=>{const n=new T.Vector3(x/RX**2,(y-CY)/RY**2,zp(x,y)/RZ**2).normalize();return[-Math.asin(n.y),Math.atan2(n.x,n.z)]};
const pa=(b,f,x,y,a,c,d=.05,ut=0,rz=0)=>{const[rx,ry]=lut(x,y);return b.k(f,x*(1+ut),y,zp(x,y)*(1+ut),a,c,d,rx,ry,rz)};
/* en båge på magen, t.ex. en mun eller en halsduk */
const bage=(b,f,pt,r,ut=.02)=>b.ror(f,pt.map(([x,y])=>[x*(1+ut),y,zp(x,y)*(1+ut)]),r,24,6);
const spegla=f=>{f(-1);f(1)};
const varv=(b,f,y,r,ut=1.03)=>{const k=Math.sqrt(1-((y-CY)/RY)**2)*ut;b.l(new T.TorusGeometry(1,r/(RX*k),8,40),f,0,y,0,RX*k,RZ*k,RX*k,Math.PI/2)};

function farger(c){const it=WARD.color.items.find(x=>x.id===c.color)||{};return it.c||NATUR[c.animal]||NATUR.uggla}

export function figur(cfg){
  const an=cfg.animal||"uggla",[c1,c2]=farger(cfg),g=new T.Group,inre=new T.Group;g.add(inre);
  const mork=cfg.color==="rymd"||((cfg.color||"natur")==="natur"&&an==="pingvin");
  const dl={kropp:form(()=>{}),blank:form(()=>{}),met:form(()=>{}),lys:form(()=>{}),glas:form(()=>{})},b=dl.kropp;
  /* ---------- kroppen ---------- */
  if(an==="spoke"){b.k(c1,0,.8,0,.67,.64,.6,0,0,0,36).l(new T.CylinderGeometry(.665,.76,.62,36,1,true),c1,0,.46,0,1,1,.9);for(let i=0;i<9;i++){const a=i/9*6.283;b.k(c1,Math.sin(a)*.62,.16,Math.cos(a)*.55,.19,.15,.18)}}
  else if(an==="robot"){b.r(c1,0,.1,0,1.25,1.33,1.02,.28);dl.blank.r("#1D2B53",0,.86,.42,1,.4,.12,.1);b.r("#E8EDF7",0,.24,.44,.74,.36,.12,.08);["#FF6B6B","#FFC93C","#2BB673"].forEach((f,i)=>dl.blank.k(f,(i-1)*.2,.42,.56,.06));
    b.cyl("#6B7894",0,1.4,0,.03,.03,.24);dl.blank.k("#FF6B6B",0,1.68,0,.08);spegla(s=>b.cyl(c2,0,0,0,.001,.001,.001).l(new T.CylinderGeometry(.17,.17,.12,16),c2,s*.67,1.02,0,1,1,1,0,0,Math.PI/2));bage(b,"#E8EDF7",[[-.16,.8],[.16,.8]],.001)}
  else b.k(c1,0,CY,0,RX,RY,RZ,0,0,0,40);
  const mage=(f,y,a,c,ut=.012)=>b.k(f,0,y,RZ*.27,a,c,RZ*.77+ut,0,0,0,32);
  if(an==="uggla"){mage(mork?"#DDE3F5":"#F3E8FF",.56,.44,.47);[[-.17,.62],[.03,.49],[.23,.62],[-.07,.33],[.14,.33]].forEach(([x,y])=>bage(b,mork?"#b9c2de":"#d2c2e6",[[x-.09,y+.03],[x-.03,y-.02],[x+.03,y+.03]],.013,.065))}
  else if(an==="pingvin")mage(VIT,.6,.47,.54);
  else if(an==="drake"){mage("#FFE58A",.52,.4,.43);[.4,.55,.7].forEach(y=>bage(b,"#d9bd5e",[[-.27,y],[0,y-.02],[.27,y]],.013,.075))}
  else if(an==="panda")mage("#F3F5FA",.47,.4,.4);
  else if(an==="nisse"||an==="tomte"){b.k("#FFE0C2",0,.99,.1,.57,.4,.53,0,0,0,30);varv(b,INK,.52,.075,1.02);dl.met.r(GUL,0,.42,.56,.26,.2,.06,.03);b.r(INK,0,.47,.575,.14,.1,.06,.02);
    if(an==="nisse")varv(b,VIT,.68,.04,1.02);
    else{b.k(VIT,0,.62,.4,.42,.36,.25,.15,0,0,24);b.k(VIT,-.2,.86,.52,.2,.08,.1,0,0,-.2).k(VIT,.2,.86,.52,.2,.08,.1,0,0,.2)}}
  else if(an==="spoke"){}
  else if(an==="nyckelpiga"){b.k("#1D2B53",0,.99,.045,.6,.445,.565,-.12,0,0,32);b.ror("#1D2B53",[[0,1.4,-.2],[0,1.1,-.54],[0,.7,-.62],[0,.25,-.45]],.022,20,6);[[-.5,.55,1],[-.34,.28,1],[.5,.55,1],[.34,.28,1],[-.2,.5,1],[.2,.5,1],[-.3,.85,-1],[.3,.85,-1],[-.35,.42,-1],[.35,.42,-1]].forEach(([x,y,d])=>{const[rx,ry]=lut(x,y);b.k("#1D2B53",x,y,d*zp(x,y)*1.0,.1,.1,.035,d*rx,d*ry)})}
  else if(an==="snogubbe")[.52,.36,.2].forEach(y=>pa(b,INK,0,y,.055,.055,.04,.01));
  else if(an!=="robot"&&an!=="spoke")mage(T.MathUtils?"#"+new T.Color(c1).lerp(new T.Color(VIT),.72).getHexString():VIT,.47,.4,.4);
  /* ---------- öron, horn, mönster ---------- */
  const inne=f=>"#"+new T.Color(f).lerp(new T.Color("#FFB9C9"),.7).getHexString();
  if(an==="uggla")spegla(s=>b.l(new T.ConeGeometry(.2,.5,14),c2,s*.43,1.34,-.02,1,1,.7,0,0,-s*.38));
  if(an==="katt"||an==="rav")spegla(s=>{const h=an==="rav"?.56:.46;b.l(new T.ConeGeometry(.23,h,16),c1,s*.4,1.37,0,1,1,.6,0,0,-s*.32).l(new T.ConeGeometry(.14,h*.7,12),an==="rav"?INK:inne(c1),s*.4,1.36,.09,1,1,.5,0,0,-s*.32)});
  if(an==="enhorning"){spegla(s=>b.l(new T.ConeGeometry(.17,.4,14),c1,s*.4,1.37,0,1,1,.6,0,0,-s*.3).l(new T.ConeGeometry(.1,.27,12),"#FFB9D5",s*.4,1.36,.07,1,1,.5,0,0,-s*.3));
    dl.met.kon(GUL,0,1.38,.12,.1,.46,14);["#FF7EB6","#FFC93C","#7B61FF","#58C4F0"].forEach((f,i)=>b.ror(f,[[.12+i*.03,1.43-i*.02,-.08],[.4+i*.04,1.3-i*.03,-.16-i*.03],[.6+i*.02,1-i*.02,-.22-i*.03],[.62,.66,-.3-i*.03]],.085,18,8))}
  if(an==="kanin")spegla(s=>b.k(c1,s*.25,1.72,-.02,.13,.42,.09,0,0,-s*.14).k("#FFB9C9",s*.25,1.72,.05,.075,.32,.05,0,0,-s*.14));
  if(an==="isbjorn")spegla(s=>b.k(c1,s*.46,1.32,0,.19,.19,.12).k("#FFC9D9",s*.46,1.32,.08,.1,.1,.05));
  if(an==="kyckling")b.k(c2,0,1.5,0,.06,.17,.07).k(c2,.1,1.46,0,.05,.13,.06,0,0,-.5).k(c2,-.1,1.46,0,.05,.13,.06,0,0,.5);
  if(an==="nyckelpiga")spegla(s=>b.ror("#1D2B53",[[s*.18,1.36,.05],[s*.26,1.58,.08],[s*.42,1.7,.1]],.028,10,6).k("#1D2B53",s*.43,1.71,.1,.075));
  if(an==="panda"||an==="bjorn")spegla(s=>{b.k(an==="panda"?c2:c1,s*.47,1.33,0,.2,.2,.12);if(an==="bjorn")b.k(c2,s*.47,1.33,.08,.11,.11,.06)});
  if(an==="groda")spegla(s=>b.k(c1,s*.3,1.27,.08,.28,.26,.26));
  if(an==="hund")spegla(s=>b.k(c2,s*.62,1.02,.02,.13,.36,.22,0,0,s*.14));
  if(an==="ren"){const rh=s=>{b.ror("#6E4420",[[s*.3,1.32,0],[s*.45,1.6,-.02],[s*.66,1.86,0]],.045,12,7).ror("#6E4420",[[s*.46,1.62,-.02],[s*.6,1.66,.04],[s*.7,1.72,.06]],.035,8,6).ror("#6E4420",[[s*.55,1.74,0],[s*.5,1.88,0],[s*.54,1.98,0]],.035,8,6)};spegla(s=>{rh(s);b.k(c1,s*.62,1.18,0,.2,.1,.08,0,0,s*.4).k("#F2C8A8",s*.62,1.18,.05,.11,.05,.05,0,0,s*.4)})}
  if(an==="nisse")spegla(s=>b.k("#FFE0C2",s*.72,1,0,.2,.09,.07,0,0,s*.35));
  if(an==="drake"){spegla(s=>dl.blank.l(new T.ConeGeometry(.08,.34,12),"#FFC93C",s*.36,1.44,0,1,1,1,0,0,-s*.3));for(let i=0;i<6;i++){const a=.2+i*.36;b.l(new T.ConeGeometry(.09,.2,4),c2,0,CY+Math.cos(a)*RY*1.05,-Math.sin(a)*RZ*1.08,.5,1,1,-a)}}
  if(an==="katt")[-.12,0,.12].forEach(x=>bage(b,c2,[[x,1.4],[x*.9,1.26]],.022,.004));
  /* svansar */
  if(an==="katt")b.ror(c1,[[.3,.3,-.45],[.62,.28,-.6],[.82,.5,-.55],[.8,.8,-.5]],.085,18,8).k(c2,.8,.82,-.5,.09,.1,.09);
  if(an==="rav")b.k(c1,.55,.42,-.6,.2,.4,.2,-.4,0,-.7).k(VIT,.78,.68,-.72,.13,.18,.13,-.4,0,-.7);
  if(an==="hund")b.ror(c2,[[.25,.35,-.45],[.5,.55,-.62],[.55,.82,-.6]],.07,14,8);
  if(an==="kanin")b.k(VIT,0,.36,-.62,.16);
  if(an==="drake")b.ror(c1,[[.2,.22,-.4],[.6,.14,-.62],[.92,.32,-.5]],.1,16,8).l(new T.ConeGeometry(.15,.26,4),c2,.98,.44,-.48,1,1,.5,0,0,-.6);
  if(an==="enhorning")["#FF7EB6","#7B61FF","#58C4F0"].forEach((f,i)=>b.ror(f,[[.15,.4,-.52],[.5+i*.05,.42-i*.05,-.72],[.75+i*.03,.16+i*.05,-.7]],.07,14,7));
  /* ---------- ansiktet ---------- */
  if(an==="nyckelpiga")spegla(s=>bage(b,VIT,[[0,.75],[s*.07,.77],[s*.12,.82]],.016,.06));if(an==="spoke"){pa(b,INK,0,.76,.085,.1,.04,.09);pa(b,"#FF7EA5",0,.715,.05,.04,.03,.13)}
  if(an==="uggla"||an==="pingvin"||an==="kyckling")b.l(new T.ConeGeometry(.1,.2,12),"#FFA24C",0,.86,zp(0,.86)+.06,1,1,.8,Math.PI/2+.35);
  if(an==="katt"||an==="kanin"||an==="rav"||an==="hund"||an==="bjorn"||an==="isbjorn"||an==="panda"){const nos=an==="katt"||an==="kanin"?"#FF7EA5":INK;
    if(an==="hund"||an==="bjorn"||an==="isbjorn")pa(b,an==="hund"?"#F5DDBB":an==="isbjorn"?"#E1EBF8":"#E7C9A0",0,.82,.2,.15,.1);if(an==="rav")spegla(s=>pa(b,VIT,s*.2,.8,.24,.15,.06,0,s*.3));
    pa(b,nos,0,.88,.075,.055,.06,an==="hund"||an==="bjorn"||an==="isbjorn"?.17:.05);const u=an==="hund"||an==="bjorn"||an==="isbjorn"?.16:.07;spegla(s=>bage(b,INK,[[0,.82],[s*.05,.775],[s*.12,.8]],.013,u));
    if(an==="kanin")pa(b,VIT,0,.74,.05,.06,.03,.06);if(an==="katt")spegla(s=>[.86,.79].forEach((y,i)=>b.ror("#6d4a2a",[[s*.3,y,zp(.3,y)+.02],[s*.62,y+.04-i*.05,zp(.3,y)+.1]],.009,4,5)))}
  if(an==="enhorning"){pa(b,"#FFC2DA",0,.8,.24,.15,.12);spegla(s=>pa(b,"#D9729F",s*.09,.82,.03,.04,.03,.2))}
  if(an==="drake"){pa(b,c2,0,.8,.23,.14,.14);spegla(s=>pa(b,INK,s*.08,.84,.03,.03,.03,.22))}
  if(an==="groda"){bage(b,INK,[[-.34,.84],[-.18,.75],[0,.72],[.18,.75],[.34,.84]],.02,.03)}
  if(an==="ren"){dl.blank.k("#E5484D",0,.87,zp(0,.87)+.06,.11);spegla(s=>bage(b,INK,[[0,.76],[s*.07,.73],[s*.13,.76]],.013,.06))}
  if(an==="snogubbe"){b.l(new T.ConeGeometry(.075,.42,12),"#FF8A1F",0,.87,zp(0,.87)+.18,1,1,1,Math.PI/2);[-.24,-.13,0,.13,.24].forEach(x=>pa(b,INK,x,.68+x*x*1.3,.028,.028,.02,.01))}
  if(an==="nisse"||an==="tomte"){b.k("#F2A98A",0,.9,.66,.08,.07,.07);if(an==="nisse")bage(b,INK,[[-.14,.79],[0,.74],[.14,.79]],.015,.07)}
  if(an!=="robot"&&an!=="pingvin"&&an!=="nyckelpiga")spegla(s=>pa(b,"#"+new T.Color(an==="panda"||["snogubbe","enhorning","spoke","isbjorn"].includes(an)?VIT:c1).lerp(new T.Color("#FF7E9E"),.45).getHexString(),s*.47,.83,.09,.06,.02,.005));
  /* ögonen är en egen grupp så att de kan blinka och sova */
  const ogon=new T.Group,lock=new T.Group;inre.add(ogon,lock);const oy=an==="groda"?1.27:1.02,ox=.3,oz=an==="groda"?.3:zp(ox,oy)-.03,R0=an==="uggla"||an==="groda"?.25:.22;
  if(an==="panda")spegla(s=>pa(b,c2,s*.31,1,.27,.29,.05,0,s*.35));
  if(an==="robot"){ogon.add(mesh(form(q=>spegla(s=>q.k("#7CF0B1",s*.26,1.06,.55,.13,.13,.05))),LYS,false));lock.add(mesh(form(q=>spegla(s=>q.r("#7CF0B1",s*.26,1.04,.55,.26,.035,.03,.015))),LYS,false))}
  else{const[rx,ry]=lut(ox,an==="groda"?.95:oy);ogon.position.y=oy;
    ogon.add(mesh(form(q=>spegla(s=>q.k(VIT,s*ox,0,oz,R0,R0,.11,rx*.6,s*ry*.7))),BLANK,false),mesh(form(q=>spegla(s=>{q.k("#16224a",s*ox-s*.035,-.015,oz+.075,R0*.6,R0*.62,.055,rx*.6,s*ry*.6);q.k(VIT,s*ox-s*.035+.05,.06,oz+.125,.05,.05,.02).k(VIT,s*ox-s*.035-.045,-.06,oz+.12,.025,.025,.015)})),BLANK,false));
    lock.add(mesh(form(q=>spegla(s=>q.ror(INK,[[s*ox-.15,oy+.02,oz+.05],[s*ox,oy-.05,oz+.1],[s*ox+.15,oy+.02,oz+.05]],.022,10,6))),M,false));
    if(an==="panda")lock.children[0].material=new T.MeshBasicMaterial({color:VIT})}
  lock.visible=false;
  /* ---------- armar och fötter ---------- */
  const arm={},fot={},af=an==="nisse"||an==="tomte"?c1:c2;
  for(const[s,n]of[[-1,"v"],[1,"h"]]){const a=new T.Group;a.position.set(s*(an==="robot"?.68:.6),.86,.05);
    a.add(mesh(form(q=>{if(an==="snogubbe")q.ror("#7D4E24",[[0,0,0],[s*.2,-.02,.05],[s*.4,.12,.1]],.028,8,6).ror("#7D4E24",[[s*.3,.04,.08],[s*.4,.0,.14]],.02,4,5);
      else if(an==="drake"){q.k(c1,s*.04,-.2,.06,.1,.24,.12,0,0,s*.3);q.pl(c2,[[0,0],[.62,.42],[.56,.12],[.72,-.02],[.5,-.12],[.5,-.32],[.2,-.22]],.03,s*.02,.12,-.32,1,0,s<0?Math.PI:0,0)}
      else{const p=an==="uggla"||an==="pingvin"||an==="kyckling";q.k(an==="spoke"||an==="isbjorn"?c1:af,s*.05,p?-.24:-.18,.06,p?.1:.11,p?.36:.26,p?.24:.14,0,0,s*(p?.18:.35));if(an==="nisse"||an==="tomte")q.k(an==="tomte"?VIT:"#FFE0C2",s*.15,-.4,.1,.1)}})));inre.add(a);arm[n]=a;
    const f=new T.Group;f.position.set(s*.25,.08,.2);f.add(mesh(form(q=>{if(an==="spoke"){q.k(c1,0,0,-.12,.02);return}const ff=an==="uggla"||an==="pingvin"||an==="kyckling"?"#FFA24C":an==="nisse"||an==="tomte"?INK:c2;if(an==="uggla"||an==="kyckling")[-.07,0,.07].forEach(x=>q.k(ff,x,-.02,.08+(x?0:.04),.045,.05,.13));else q.k(ff,0,0,.06,.17,.09,.22)})));g.add(f);fot[n]=f}
  /* ---------- kläder ---------- */
  const hat=cfg.hat,L=dl.blank,m=dl.met;
  const kulle=(f,y,r,h,kant)=>{b.sv(f,0,y,-.02,[[r,0],[r*.97,h*.35],[r*.8,h*.68],[r*.45,h*.92],[0.001,h]],28,1,.92);if(kant)varvH(kant,y+.03,r+.02,.05)};
  const varvH=(f,y,r,t)=>b.l(new T.TorusGeometry(1,t/r,8,36),f,0,y,-.02,r,r*.92,r,Math.PI/2);
  if(hat==="keps"){kulle("#E5484D",1.17,.52,.36);b.k("#C73238",.0,1.19,.52,.36,.04,.32,.12).k("#C73238",0,1.54,-.02,.05,.04,.05)}
  if(hat==="mossa"){kulle("#2BB673",1.17,.53,.42);varvH("#1F9A5E",1.2,.52,.085);b.k(VIT,0,1.64,-.02,.12)}
  if(hat==="party"){b.kon("#FFC93C",0,1.32,0,.3,.72,20);[.12,.32,.5].forEach(h=>b.l(new T.TorusGeometry(.3*(1-h/.72)+.01,.022,6,24),"#FF5FA2",0,1.32+h,0,1,1,1,Math.PI/2));b.k("#FF5FA2",0,2.05,0,.09)}
  const kon=(f,brim)=>{b.cyl(f,0,1.24,-.02,brim,brim,.05,32).ror(f,[[0,1.3,0],[0,1.55,-.01],[.02,1.8,-.03]],.001,2,3);b.sv(f,0,1.27,-.02,[[.42,0],[.3,.25],[.19,.52],[.08,.8],[.001,.95]],24)};
  if(hat==="toppluva"){b.sv("#3D5AFE",0,1.17,-.02,[[.53,0],[.51,.16]],28,1,.92).sv(VIT,0,1.17,-.02,[[.512,.155],[.45,.3]],28,1,.92).sv("#FF5FA2",0,1.17,-.02,[[.452,.295],[.34,.45]],28,1,.92).sv("#3D5AFE",0,1.17,-.02,[[.342,.445],[.16,.6],[.001,.64]],28,1,.92);varvH("#2A3DB8",1.2,.52,.085);b.k(VIT,0,1.86,-.02,.14)}
  if(hat==="paskhuckle"){b.l(new T.SphereGeometry(1,36,20,0,6.283,0,1.25),"#E5484D",0,CY+.02,-.05,RX*1.07,RY*1.07,RZ*1.08,-.42);for(let i=0;i<16;i++){const a=i*2.4,q=.25+i%4*.24,p=new T.Vector3(Math.sin(q)*Math.cos(a)*RX*1.08,Math.cos(q)*RY*1.08,Math.sin(q)*Math.sin(a)*RZ*1.09).applyAxisAngle(new T.Vector3(1,0,0),-.42);b.k(VIT,p.x,p.y+CY+.02,p.z-.05,.04,.04,.04,0,0,0,8)}const y=.58,z=zp(0,y)+.08;spegla(s=>b.l(new T.ConeGeometry(.1,.2,12),"#E5484D",s*.11,y,z,1,1,.5,0,0,s*Math.PI/2));b.k("#B8323A",0,y,z+.02,.05)}
  if(hat==="midsommarkrans"){varvH("#2BA35C",1.25,.49,.08);for(let i=0;i<22;i++){const a=i/22*6.283;b.k(i%2?"#3FB86E":"#238a4b",Math.sin(a)*.53,1.27+(i%3)*.05,Math.cos(a)*.49-.02,.08,.05,.05,0,a,i%2?.6:-.6,8)}for(let i=0;i<9;i++){const a=i/9*6.283,x=Math.sin(a)*.55,z=Math.cos(a)*.51-.02,f=[VIT,"#4F7DF5","#FFD84D"][i%3];for(let k=0;k<7;k++){const q=k/7*6.283;b.k(f,x+Math.cos(a)*Math.cos(q)*.075,1.29+Math.sin(q)*.075,z-Math.sin(a)*Math.cos(q)*.075,.036,.036,.036,0,0,0,8)}b.k(i%3===2?"#E08A1F":"#FFC93C",x*1.05,1.29,z*1.06,.04,.04,.04,0,0,0,8)}}
  if(hat==="troll"){kon("#3D5AFE",.62);[[0,.22,.33],[-.16,.45,.2],[.13,.55,.16]].forEach(([x,h,z])=>L.pl("#FFD84D",stjarna(.09,.04),.03,x,1.27+h,z-.02,1,-.3))}
  if(hat==="haxhatt"){kon("#3a2a63",.74);varvH("#FF9F43",1.34,.4,.05);m.r(GUL,0,1.29,.38,.17,.12,.04,.02)}
  if(hat==="krona"){m.l(new T.CylinderGeometry(.42,.38,.2,24,1,true),GUL,0,1.4,0);for(let i=0;i<8;i++){const a=i/8*6.283;m.l(new T.ConeGeometry(.13,.26,4),GUL,Math.sin(a)*.4,1.6,Math.cos(a)*.4,1,1,.35,0,a);L.k(["#E5484D","#3D8BFD","#2BB673"][i%3],Math.sin(a)*.42,1.41,Math.cos(a)*.42,.045)}}
  if(hat==="horlurar"){b.l(new T.TorusGeometry(.74,.05,8,30,Math.PI),INK,0,.98,0);spegla(s=>L.k("#E5484D",s*.74,.98,0,.13,.24,.22))}
  if(hat==="hjalm"){kulle("#3D8BFD",1.14,.57,.45);[-.24,0,.24].forEach(x=>b.k("#CFE4FF",x,1.44-Math.abs(x)*.25,-.02,.035,.12,.42))}
  if(hat==="blomkrans"){varvH("#2BB673",1.25,.48,.035);for(let i=0;i<11;i++){const a=i/11*6.283,x=Math.sin(a)*.5,z=Math.cos(a)*.46-.02,f=["#FF7EB6","#FFC93C","#7B61FF"][i%3];for(let k=0;k<5;k++){const q=k/5*6.283;b.k(f,x+Math.cos(a)*Math.cos(q)*.07,1.27+Math.sin(q)*.07,z-Math.sin(a)*Math.cos(q)*.07,.045,.045,.045,0,0,0,8)}b.k(VIT,x*1.07,1.27,z*1.09,.04,.04,.04,0,0,0,8)}}
  if(hat==="pirat"){b.k("#20253f",0,1.24,-.02,.76,.06,.5).k("#20253f",0,1.34,-.02,.55,.28,.4).ror("#F4F0E6",[[-.74,1.27,.02],[-.4,1.2,.42],[0,1.18,.52],[.4,1.2,.42],[.74,1.27,.02]],.022,24,6);L.k(VIT,0,1.44,.37,.1,.09,.05).r(VIT,0,1.33,.37,.1,.06,.05,.02);spegla(s=>L.k(INK,s*.04,1.45,.42,.025))}
  if(hat==="cowboy"){b.k("#A86B35",0,1.24,-.02,.82,.05,.56);spegla(s=>b.k("#A86B35",s*.7,1.31,-.02,.14,.05,.42,0,0,s*.7));b.sv("#8B5A2B",0,1.25,-.02,[[.4,0],[.36,.2],[.3,.36],[.12,.33],[.001,.3]],24);varvH("#5C3A1B",1.31,.39,.035)}
  if(hat==="solhatt"){b.k("#F2D58A",0,1.24,-.02,.86,.045,.7);b.sv("#F7E2A8",0,1.25,-.02,[[.4,0],[.37,.18],[.24,.32],[.001,.37]],24);varvH("#FF7EB6",1.31,.4,.045);b.k("#FFC93C",.3,1.32,.28,.09)}
  if(hat==="tomteluva"||an==="tomte"||an==="nisse"&&(!hat||hat==="ingen")){if(!hat||hat==="ingen"||hat==="tomteluva"){b.sv("#E5484D",0,1.2,-.02,[[.5,0],[.44,.2],[.3,.42],[.2,.52]],24,1,.92);b.ror("#E5484D",[[0,1.62,-.03],[.16,1.8,-.03],[.38,1.74,0],[.52,1.52,.02]],.15,14,10);varvH(VIT,1.2,.5,.1);b.k(VIT,.55,1.46,.02,.14)}}
  if(hat==="renhorn"||hat==="harora"||hat==="hjartband"){const f=hat==="renhorn"?"#C0392B":"#FF7EB6";b.ror(f,[[-.52,1.15,0],[-.32,1.38,.02],[0,1.47,.02],[.32,1.38,.02],[.52,1.15,0]],.045,20,8);spegla(s=>{if(hat==="renhorn")b.ror("#A8743F",[[s*.25,1.42,0],[s*.38,1.7,0],[s*.6,1.95,0]],.045,10,7).ror("#A8743F",[[s*.4,1.72,0],[s*.58,1.74,.03]],.035,5,6);
    if(hat==="harora")b.k(VIT,s*.24,1.76,0,.13,.38,.08,0,0,-s*.12).k("#FFB9D5",s*.24,1.76,.06,.075,.29,.04,0,0,-s*.12);if(hat==="hjartband")b.ror(INK,[[s*.18,1.45,0],[s*.26,1.7,0]],.014,4,5).pl("#E5484D",hjarta(.12),.07,s*.27,1.78,-.03)})}
  if(hat==="lucia"){varvH("#1F8A4C",1.27,.47,.07);for(let i=0;i<7;i++){const a=i/7*6.283,x=Math.sin(a)*.45,z=Math.cos(a)*.42;b.cyl(VIT,x,1.3,z,.04,.04,.3,10);dl.lys.k("#FFB52E",x,1.68,z,.045,.09,.045,0,0,0,10);b.k("#E5484D",Math.sin(a+.4)*.52,1.28,Math.cos(a+.4)*.48,.04,.04,.04,0,0,0,8)}}
  if(hat==="astronaut"){dl.glas.k("#cfeaff",0,1,0,.84,.8,.8,0,0,0,30);b.l(new T.TorusGeometry(.66,.07,8,36),"#AEB9CC",0,.36,0,1,1,1,Math.PI/2)}
  const gl=cfg.glasses,gz=zp(.3,1.02)+.13,gy=oy,G=(f,r)=>spegla(s=>b.ror(f,[[s*(.3+r),gy,gz-.03],[s*.66,gy+.02,.05]],.02,6,6));
  if(gl==="runda"){spegla(s=>m.ring(GUL,s*.3,gy,gz,.26,.032,0,s*.35));m.ror(GUL,[[-.06,gy,gz+.05],[.06,gy,gz+.05]],.025,3,6);G(GUL,.2)}
  if(gl==="stjarn"||gl==="hjarta"){const st=gl==="stjarn",f=st?"#FF5FA2":"#E5484D";spegla(s=>{const p=(st?stjarna(.34,.2):hjarta(.3)).map(([x,y])=>[x,y+(st?0:.03),0]);p.push(p[0]);const k=new T.CurvePath;for(let i=0;i<p.length-1;i++)k.add(new T.LineCurve3(new T.Vector3(...p[i]),new T.Vector3(...p[i+1])));L.l(new T.TubeGeometry(k,60,.032,6),f,s*.31,gy,gz+.02,1,1,1,0,s*.3)});G(f,.2)}
  if(gl==="sol"){spegla(s=>L.r(INK,s*.29,gy-.17,gz+.02,.46,.32,.07,.1,s*.3));L.r(INK,0,gy+.05,gz+.07,.2,.05,.05,.02);G(INK,.2)}
  if(gl==="cool"){spegla(s=>L.r("#2a1440",s*.29,gy-.17,gz+.02,.48,.3,.07,.07,s*.3).r("#FF5FA2",s*.29,gy+.11,gz+.03,.52,.055,.08,.02,s*.3));L.r("#FF5FA2",0,gy+.1,gz+.07,.16,.05,.06,.02);G("#FF5FA2",.2)}
  if(gl==="dyk"){dl.glas.r("#9ED8FF",0,gy-.2,gz-.02,1,.42,.14,.12);const p=[[-.52,-.1],[-.44,-.22],[.44,-.22],[.52,-.1],[.52,.12],[.44,.24],[-.44,.24],[-.52,.12],[-.52,-.1]];L.ror("#FF9F43",p.map(([x,y])=>[x,gy+y,gz+.05-Math.abs(x)*.16]),.045,50,8);spegla(s=>b.ror(INK,[[s*.52,gy,gz-.06],[s*.67,gy,0],[s*.5,gy,-.4]],.04,8,6))}
  if(gl==="skid"){const p=[[-.5,.02],[-.46,.2],[-.3,.25],[.3,.25],[.46,.2],[.5,.02],[.42,-.2],[.2,-.22],[.05,-.12],[-.05,-.12],[-.2,-.22],[-.42,-.2],[-.5,.02]];L.pl("#FF8A3D",p.map(([x,y])=>[x*.96,y*.92]),.05,0,gy,gz-.02);L.ror(VIT,p.map(([x,y])=>[x,gy+y,gz+.06-Math.abs(x)*.14]),.045,60,8);L.k("#FFD9B0",-.25,gy+.1,gz+.05,.1,.03,.02,0,0,.2);spegla(s=>b.ror(INK,[[s*.5,gy,gz-.04],[s*.68,gy,0],[s*.5,gy,-.42]],.06,8,6))}
  const nk=cfg.neck;
  if(nk==="rosett"){const y=.62,z=zp(0,y)+.09;spegla(s=>b.l(new T.ConeGeometry(.13,.24,12),"#E5484D",s*.14,y,z,1,1,.55,0,0,s*Math.PI/2));b.k("#B92E35",0,y,z+.02,.06)}
  if(nk==="halsduk"||nk==="julhalsduk"){const j=nk==="julhalsduk",f=j?"#E5484D":"#3D8BFD";varv(b,f,.62,.1,1.03);b.r(f,.33,.12,zp(.33,.5)+.09,.2,.46,.08,.03,.4,-.12,.12);if(j){[.18,.32].forEach(y=>b.r(VIT,.33+(.35-y)*.12,y,zp(.33,.5)+.1,.21,.06,.085,.02,.4,-.12,.12));L.k(GUL,0,.58,zp(0,.6)+.14,.07)}else for(let i=0;i<15;i++){const a=i/15*6.283;b.k(VIT,Math.sin(a)*.77,.62,Math.cos(a)*.7,.03,.03,.02,0,0,0,6)}}
  if(nk==="medalj"){spegla(s=>b.ror("#3D5AFE",[[s*.34,.84,zp(.34,.84)+.03],[s*.15,.62,zp(.15,.6)+.05],[0,.46,zp(0,.45)+.07]],.035,10,6));m.l(new T.CylinderGeometry(.13,.13,.04,24),GUL,0,.38,zp(0,.4)+.08,1,1,1,Math.PI/2);L.pl("#FFF4CC",stjarna(.08,.035),.02,0,.38,zp(0,.4)+.1)}
  if(nk==="tomteskagg"){b.k(VIT,0,.58,.42,.42,.36,.25,.15);b.k(VIT,-.17,.8,.58,.18,.07,.09,0,0,-.2).k(VIT,.17,.8,.58,.18,.07,.09,0,0,.2)}
  const bk=cfg.back;
  if(bk==="ryggsack"){b.r("#E5484D",0,.28,-.78,.86,.8,.42,.16).r("#C73238",0,.32,-.98,.6,.34,.16,.07);spegla(s=>{b.r("#C73238",s*.5,.34,-.72,.16,.36,.3,.07);bage(b,"#C73238",[[s*.42,1.2],[s*.5,.9],[s*.5,.5]],.04,.03)})}
  if(bk==="klappsack"){b.k("#B92E35",0,.72,-.8,.72,.66,.45).ring(GUL,0,1.28,-.72,.3,.05,Math.PI/2);[["#2BB673",-.28,1.42],["#3D8BFD",.26,1.45],["#FFC93C",0,1.52]].forEach(([f,x,y],i)=>b.r(f,x,y-.12,-.74,.27,.27,.27,.03,.4*i).r(VIT,x,y-.12,-.74,.07,.275,.275,.01,.4*i));spegla(s=>bage(b,"#8B5A2B",[[s*.42,1.2],[s*.5,.9],[s*.5,.5]],.035,.03))}
  if(bk==="snowboard"){L.pl("#7B61FF",Array.from({length:32},(_,i)=>{const a=i/32*6.283;return[Math.cos(a)*.24,Math.sin(a)*.24+(Math.sin(a)>0?.72:-.72)]}),.05,0,.85,-.86,1,0,0,.42);const c=Math.cos(.42),q=Math.sin(.42);[-.5,.5].forEach(y=>L.r("#FFC93C",-q*y,.85+c*y-.07,-.835,.47,.14,.075,.02,0,0,.42));spegla(s=>bage(b,"#4A35C0",[[s*.42,1.2],[s*.5,.9],[s*.5,.5]],.035,.03))}
  if(bk==="mantel"){const q=new T.CylinderGeometry(.7,1,.72,28,3,true,Math.PI*.42,Math.PI*1.16);b.l(q,"#7B61FF",0,.42,-.02,1,1,.88);varv(b,GUL,.76,.05,1.04);dl.met.k(GUL,0,.7,zp(0,.7)+.07,.08)}
  const vinge=new T.Group;let vingar=null;
  if(bk==="vingar"||bk==="fladder"){vingar=[];for(const s of[-1,1]){const v=new T.Group;v.position.set(s*.2,.8,-.56);v.add(mesh(form(q=>{if(bk==="vingar")q.k("#FF8FC4",s*.52,.34,0,.5,.36,.04,0,0,s*.5).k("#FFC93C",s*.62,.42,0,.22,.16,.055,0,0,s*.5).k("#FF8FC4",s*.42,-.24,0,.36,.28,.04,0,0,-s*.4).k("#7B61FF",s*.48,-.26,0,.16,.13,.055);
      else q.pl("#3a2a63",[[0,.1],[.35,.5],[.95,.62],[.86,.34],[1.02,.12],[.74,.1],[.72,-.16],[.5,-.06],[.36,-.3],[0,-.15]],.04,0,0,s<0?.04:0,1,0,s<0?Math.PI:0)})));inre.add(v);vingar.push([v,s])}}
  let flamma=null;
  if(bk==="jetpack"){spegla(s=>{m.cyl("#AEB9CC",s*.3,.42,-.74,.2,.2,.72,20);L.k("#E5484D",s*.3,1.14,-.74,.2,.2,.2);b.cyl("#56668F",s*.3,.28,-.74,.11,.17,.15,16);bage(b,"#56668F",[[s*.42,1.2],[s*.5,.9],[s*.5,.5]],.035,.03)});m.r("#8894ab",0,.62,-.72,.4,.3,.2,.05);flamma=mesh(form(q=>spegla(s=>q.l(new T.ConeGeometry(.12,.36,12),"#FF9F43",s*.3,.1,-.74,1,1,1,Math.PI).l(new T.ConeGeometry(.06,.24,10),"#FFE07A",s*.3,.15,-.68,1,1,1,Math.PI))),LYS,false);flamma.visible=false;inre.add(flamma)}
  /* saken i handen sitter på högra armen och följer med när den viftar */
  const h=cfg.hand;if(h&&h!=="ingen"){const q={b:form(()=>{}),l:form(()=>{}),y:form(()=>{})},B=q.b,x=.2,z=.22;
    if(h==="flagga")B.cyl("#8B5A2B",x,-.75,z,.025,.025,1.5,8).pl("#2BB673",[[0,0],[.42,-.04],[.32,-.16],[.42,-.3],[0,-.3]],.03,x,.72,z);
    if(h==="ballong"||h==="hjartballong"){B.ror("#8894ab",[[x,-.35,z],[x+.06,.2,z],[x,.72,z]],.01,10,4);h==="ballong"?q.l.k("#FF5FA2",x,1.02,z,.25,.31,.25):q.l.pl("#E5484D",hjarta(.3),.18,x,1.02,z-.09)}
    if(h==="glass"){B.l(new T.ConeGeometry(.13,.4,14),"#D9A05B",x,-.25,z,1,1,1,Math.PI);B.k("#FF9FC8",x-.08,.02,z,.12).k("#8FE3C8",x+.09,.02,z,.12).k("#FFF1A8",x,.16,z,.12)}
    if(h==="snoboll")B.k("#FFFFFF",x+.05,-.22,z+.06,.17).k("#E4EDF9",x+.1,-.28,z+.1,.12);
    if(h==="kvast"){B.cyl("#8B5A2B",x,-.75,z,.03,.03,1.25,8);for(let i=0;i<14;i++){const a=i*2.4,k=.03+i%4*.02;B.ror("#D9A24A",[[x,.45,z],[x+Math.cos(a)*k*1.8,.68,z+Math.sin(a)*k*1.8],[x+Math.cos(a)*k*3,.95+i%3*.04,z+Math.sin(a)*k*3]],.022,6,5)}B.ring("#E5484D",x,.52,z,.06,.025,Math.PI/2)}
    if(h==="jordgubbe"){B.l(new T.SphereGeometry(.17,18,14),"#E5383E",x+.05,-.2,z+.06,1,1.15,1).l(new T.ConeGeometry(.12,.2,16),"#E5383E",x+.05,-.36,z+.06,1,1,1,Math.PI);for(let i=0;i<10;i++){const a=i*2.4,y=-.32+i%4*.07;B.k("#FFE07A",x+.05+Math.cos(a)*.155,y,z+.06+Math.sin(a)*.155,.014,.02,.014,0,0,0,6)}for(let i=0;i<6;i++){const a=i/6*6.283;B.k("#2BA35C",x+.05+Math.cos(a)*.08,.0,z+.06+Math.sin(a)*.08,.08,.02,.035,0,-a,0,8)}}
    if(h==="pensel")B.cyl("#A86B35",x,-.6,z,.03,.03,.7,8).cyl("#AEB9CC",x,.1,z,.045,.04,.1,10).k("#3D8BFD",x,.27,z,.055,.12,.055);
    if(h==="mikrofon")B.cyl(INK,x,-.45,z,.06,.045,.42,14).k("#8894ab",x,.06,z,.12);
    if(h==="fiskespo")B.ror("#8B5A2B",[[x,-.55,z],[x+.05,.3,z],[x+.22,.95,z+.05]],.022,10,6).ror("#AEB9CC",[[x+.22,.95,z+.05],[x+.36,.4,z+.08]],.008,3,4).k("#FF9F43",x+.36,.32,z+.08,.06,.11,.04).l(new T.ConeGeometry(.06,.1,6),"#FF9F43",x+.36,.19,z+.08,1,1,.5);
    if(h==="svard")B.r("#D9A86C",x,-.12,z,.11,.95,.05,.03).r("#8B5A2B",x,-.2,z,.34,.08,.09,.03).cyl("#8B5A2B",x,-.42,z,.035,.035,.24,8);
    if(h==="trollstav"){B.cyl(INK,x,-.5,z,.025,.03,.75,8);q.y.pl("#FFD84D",stjarna(.17,.075),.06,x,.36,z-.03)}
    if(h==="polkagris"){const p=[[x,-.55,z],[x,.1,z],[x+.02,.34,z],[x+.14,.42,z],[x+.25,.32,z]];B.ror(VIT,p,.05,30,8);const k=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)));for(let i=0;i<8;i++){const v=k.getPoint(i/8+.05);B.k("#E5484D",v.x,v.y,v.z,.056,.03,.056,0,0,.5,10)}}
    if(h==="julklapp")B.r("#E5484D",x+.02,-.42,z+.06,.36,.34,.34,.03).r(GUL,x+.02,-.422,z+.06,.08,.35,.35,.01).k(GUL,x-.06,-.04,z+.06,.09,.05,.04,0,0,.4).k(GUL,x+.1,-.04,z+.06,.09,.05,.04,0,0,-.4);
    if(h==="pepparkaka"){B.k("#A8662E",x,.1,z,.12,.12,.04).k("#A8662E",x,-.13,z,.11,.15,.04);spegla(s=>{B.k("#A8662E",x+s*.13,-.06,z,.09,.05,.04,0,0,s*.4).k("#A8662E",x+s*.07,-.3,z,.055,.1,.04,0,0,s*.3).k(VIT,x+s*.04,.12,z+.04,.015,.015,.01,0,0,0,6)});B.k("#E5484D",x,-.1,z+.04,.02,.02,.01,0,0,0,6)}
    if(h==="pumpa"){for(let i=0;i<8;i++){const a=i/8*6.283;B.k("#FF8A1F",x+.05+Math.cos(a)*.09,-.24,z+.06+Math.sin(a)*.09,.12,.17,.12,0,0,0,10)}B.cyl("#2B7A4B",x+.05,-.1,z+.06,.02,.03,.12,8);spegla(s=>q.y.k("#FFE07A",x+.05+s*.07,-.2,z+.255,.03,.035,.02,0,0,0,8));q.y.k("#FFE07A",x+.05,-.3,z+.255,.08,.025,.02,0,0,0,8)}
    if(h==="pagg"){B.k("#FFD84D",x+.03,-.24,z+.04,.16,.21,.16);[-.3,-.17].forEach((y,i)=>B.ring(["#FF7EB6","#3D8BFD"][i],x+.03,y,z+.04,.153,.02,Math.PI/2))}
    if(h==="badboll")["#E5484D",VIT,"#3D8BFD",VIT,"#FFC93C",VIT].forEach((f,i)=>q.l.l(new T.SphereGeometry(.2,8,14,i/6*6.283,6.283/6),f,x+.05,-.2,z+.05,1,1,1,0,0,.4));
    const a=arm.h;if(!B.tom())a.add(mesh(B));if(!q.l.tom())a.add(mesh(q.l,BLANK));if(!q.y.tom())a.add(mesh(q.y,LYS,false))}
  for(const[k,mt]of[["kropp",M],["blank",BLANK],["met",METALL],["lys",LYS],["glas",GLAS]])if(!dl[k].tom())inre.add(mesh(dl[k],mt,k!=="glas"&&k!=="lys"));
  /* ---------- rörelser ---------- */
  const f={g,inre,arm,fot,ogon,lock,vingar,flamma,sover:false,blink:2,
    blunda(p){ogon.visible=!p;lock.visible=p},
    /* fart 0..1, tid i sekunder */
    ga(t,fart){const s=Math.sin(t*11);fot.v.position.set(-.25,.08+Math.max(0,s)*.16*fart,.2+Math.cos(t*11)*.16*fart);fot.h.position.set(.25,.08+Math.max(0,-s)*.16*fart,.2-Math.cos(t*11)*.16*fart);
      inre.rotation.z=s*.07*fart;inre.position.y=Math.abs(s)*.06*fart+(1-fart)*Math.sin(t*2.2)*.012;const an=1+(1-fart)*Math.sin(t*2.2)*.012;inre.scale.set(1/Math.sqrt(an),an,1/Math.sqrt(an));
      arm.v.rotation.x=s*.5*fart;arm.h.rotation.x=-s*.35*fart;arm.v.rotation.z=arm.h.rotation.z=0},
    tick(dt,t){if(vingar)for(const[v,s]of vingar)v.rotation.y=s*Math.sin(t*3)*.28;if(flamma&&flamma.visible)flamma.scale.y=.8+Math.random()*.5;if(!f.sover){f.blink-=dt;if(f.blink<.13)f.blunda(true);if(f.blink<0){f.blink=2.4+Math.random()*3;f.blunda(false)}}}};
  return f}
